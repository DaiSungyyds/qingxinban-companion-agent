import {
  AGENT_KEY_HEADER,
  GLM_KEY_HEADER,
  openAIError,
  sanitizeMessages,
} from "../../../../lib/agent";
import { extractDailyReview, validateDailyReview } from "../../../../lib/memory";

export const runtime = "edge";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Authorization, Content-Type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Cache-Control": "no-store",
};

export function OPTIONS() {
  return new Response(null, { status: 204, headers: corsHeaders });
}

function authorized(request: Request, expected: string) {
  const header = request.headers.get("authorization") ?? "";
  return header.startsWith("Bearer ") && header.slice(7) === expected;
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

  const date = typeof body.date === "string" ? body.date : "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return openAIError("date must be YYYY-MM-DD");

  let messages;
  try {
    messages = sanitizeMessages(body.messages);
  } catch (error) {
    return openAIError(error instanceof Error ? error.message : "invalid messages");
  }

  const previous = body.previous == null ? null : validateDailyReview(body.previous, date);
  if (body.previous != null && !previous) return openAIError("previous entry is invalid");

  try {
    const entry = await extractDailyReview(glmKey, date, messages, previous);
    return Response.json({ entry }, { headers: corsHeaders });
  } catch {
    return openAIError("memory extraction is temporarily unavailable", 503, "service_unavailable");
  }
}
