import {
  CRISIS_MESSAGE,
  AGENT_KEY_HEADER,
  GLM_KEY_HEADER,
  HISTORY_CONTEXT_RULE,
  MODEL_ALIAS,
  SYSTEM_PROMPT,
  UPSTREAM_MODEL,
  UPSTREAM_URL,
  analyzeTurn,
  extractRecentUserText,
  keywordRisk,
  openAIError,
  refineAnalysis,
  sanitizeMessages,
  syntheticCompletion,
  syntheticStream,
  type TurnAnalysis,
} from "../../../../lib/agent";
import {
  PROACTIVE_SYNTHESIS_RULE,
  buildWorkflowPrompt,
  selectSkillPrompts,
} from "../../../../lib/skills";
import { buildAcademicCalendarContext, resolveLocalDate } from "../../../../lib/calendar";
import { buildResourceRagContext, retrieveCampusResources } from "../../../../lib/resources";
import { buildClubRagContext, retrieveClubs } from "../../../../lib/clubs";

export const runtime = "edge";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Authorization, Content-Type, X-Qingxin-Local-Date",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Expose-Headers": "X-Qingxin-Risk, X-Qingxin-Intent, X-Qingxin-Phase",
  "Cache-Control": "no-store",
};

export function OPTIONS() {
  return new Response(null, { status: 204, headers: corsHeaders });
}

function authorized(request: Request, expected: string) {
  const header = request.headers.get("authorization") ?? "";
  return header.startsWith("Bearer ") && header.slice(7) === expected;
}

function analysisHeaders(analysis: Pick<TurnAnalysis, "risk" | "intent" | "phase">) {
  return {
    "X-Qingxin-Risk": analysis.risk,
    "X-Qingxin-Intent": analysis.intent,
    "X-Qingxin-Phase": analysis.phase,
  };
}

export async function POST(request: Request) {
  const clientKey = request.headers.get(AGENT_KEY_HEADER);
  const glmKey = request.headers.get(GLM_KEY_HEADER);
  if (!clientKey || !glmKey) return openAIError("service is not configured", 503, "service_unavailable");
  if (!authorized(request, clientKey)) return openAIError("invalid API key", 401, "invalid_api_key");

  let body: Record<string, unknown>;
  try {
    body = await request.json() as Record<string, unknown>;
  } catch {
    return openAIError("request body must be valid JSON");
  }

  let messages;
  try {
    messages = sanitizeMessages(body.messages);
  } catch (error) {
    return openAIError(error instanceof Error ? error.message : "invalid messages");
  }
  const wantsStream = body.stream === true;
  const recentUserText = extractRecentUserText(messages, 3);

  let analysis: TurnAnalysis;
  if (keywordRisk(recentUserText)) {
    analysis = {
      risk: "high",
      intent: "acute_support",
      topics: ["emotion_regulation"],
      phase: "collect",
      studentStage: "unknown",
    };
  } else {
    try {
      analysis = await analyzeTurn(glmKey, messages);
    } catch {
      return openAIError("safety and routing analysis is temporarily unavailable", 503, "service_unavailable");
    }
  }
  analysis = refineAnalysis(analysis, recentUserText.split("\n").at(-1) ?? recentUserText);

  const responseHeaders = { ...corsHeaders, ...analysisHeaders(analysis) };
  if (analysis.risk === "high" || analysis.risk === "imminent") {
    if (wantsStream) {
      return new Response(syntheticStream(CRISIS_MESSAGE), {
        headers: { ...responseHeaders, "Content-Type": "text/event-stream; charset=utf-8", Connection: "keep-alive" },
      });
    }
    return Response.json(syntheticCompletion(CRISIS_MESSAGE), { headers: responseHeaders });
  }

  const skillPrompts = selectSkillPrompts(analysis);
  const localDate = resolveLocalDate(request.headers.get("x-qingxin-local-date"));
  const resources = retrieveCampusResources(recentUserText, analysis);
  const clubs = retrieveClubs(recentUserText, analysis);
  const upstreamBody: Record<string, unknown> = {
    model: UPSTREAM_MODEL,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "system", content: HISTORY_CONTEXT_RULE },
      { role: "system", content: PROACTIVE_SYNTHESIS_RULE },
      { role: "system", content: buildWorkflowPrompt(analysis) },
      ...skillPrompts.map((content) => ({ role: "system", content })),
      { role: "system", content: buildAcademicCalendarContext(localDate) },
      { role: "system", content: buildResourceRagContext(resources) },
      { role: "system", content: buildClubRagContext(clubs) },
      { role: "system", content: `安全预筛查结果：${analysis.risk}。moderate 时减少追问、优先稳定情绪并建议真人支持。` },
      ...messages,
    ],
    stream: wantsStream,
    thinking: { type: "enabled" },
    reasoning_effort: "max",
    temperature: typeof body.temperature === "number" ? Math.min(Math.max(body.temperature, 0), 1.2) : 0.8,
    // GLM thinking tokens share this budget; a small non-probe limit can otherwise
    // consume the entire response before any user-visible content is produced.
    max_tokens: typeof body.max_tokens === "number" ? Math.min(Math.max(Math.floor(body.max_tokens), 768), 4096) : 2200,
  };
  if (typeof body.top_p === "number") upstreamBody.top_p = Math.min(Math.max(body.top_p, 0.05), 1);
  if (typeof body.stop === "string" || Array.isArray(body.stop)) upstreamBody.stop = body.stop;

  let upstream: Response;
  try {
    upstream = await fetch(UPSTREAM_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${glmKey}`, "Content-Type": "application/json" },
      body: JSON.stringify(upstreamBody),
    });
  } catch {
    return openAIError("upstream model is unavailable", 502, "upstream_error");
  }

  if (!upstream.ok) {
    const detail = await upstream.text();
    console.error("GLM upstream error", upstream.status, detail.slice(0, 500));
    return openAIError("upstream model request failed", 502, "upstream_error");
  }

  if (wantsStream) {
    return new Response(upstream.body, {
      status: 200,
      headers: { ...responseHeaders, "Content-Type": "text/event-stream; charset=utf-8", Connection: "keep-alive" },
    });
  }

  const result = await upstream.json() as Record<string, unknown>;
  result.model = MODEL_ALIAS;
  return Response.json(result, { headers: responseHeaders });
}
