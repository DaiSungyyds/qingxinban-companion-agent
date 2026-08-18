import { UPSTREAM_MODEL, UPSTREAM_URL, type ChatMessage } from "./agent";
import { STUDENT_STAGES, TOPICS, type StudentStage, type Topic } from "./skills";

export type EmotionRecord = {
  label: string;
  intensity: number | null;
  evidence: string;
};

export type DailyReview = {
  date: string;
  studentStage: StudentStage;
  highlight: string | null;
  difficulty: string | null;
  emotions: EmotionRecord[];
  domains: Topic[];
  triggers: string[];
  patterns: string[];
  copingActions: string[];
  protectiveFactors: string[];
  nextAction: string | null;
};

function cleanText(value: unknown, max = 300): string | null {
  if (typeof value !== "string") return null;
  const cleaned = value.replace(/\s+/g, " ").trim();
  return cleaned ? cleaned.slice(0, max) : null;
}

function cleanList(value: unknown, maxItems = 5, maxChars = 180): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => cleanText(item, maxChars))
    .filter((item): item is string => Boolean(item))
    .slice(0, maxItems);
}

function parseJsonObject(raw: string): Record<string, unknown> {
  const match = raw.match(/\{[\s\S]*\}/);
  if (!match) throw new Error("memory extractor returned invalid JSON");
  const parsed = JSON.parse(match[0]) as unknown;
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("memory extractor returned invalid JSON");
  return parsed as Record<string, unknown>;
}

export function validateDailyReview(value: unknown, expectedDate?: string): DailyReview | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const input = value as Record<string, unknown>;
  const date = cleanText(input.date, 10);
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date) || (expectedDate && date !== expectedDate)) return null;

  const stage = typeof input.studentStage === "string" && (STUDENT_STAGES as readonly string[]).includes(input.studentStage)
    ? input.studentStage as StudentStage
    : "unknown";
  const domains = Array.isArray(input.domains)
    ? input.domains.filter((topic): topic is Topic => typeof topic === "string" && (TOPICS as readonly string[]).includes(topic)).slice(0, 4)
    : [];
  const emotions = Array.isArray(input.emotions)
    ? input.emotions.flatMap((item): EmotionRecord[] => {
      if (!item || typeof item !== "object") return [];
      const emotion = item as Record<string, unknown>;
      const label = cleanText(emotion.label, 24);
      if (!label) return [];
      const numeric = typeof emotion.intensity === "number" && Number.isFinite(emotion.intensity)
        ? Math.min(10, Math.max(0, Math.round(emotion.intensity)))
        : null;
      return [{ label, intensity: numeric, evidence: cleanText(emotion.evidence, 180) ?? "未记录具体证据" }];
    }).slice(0, 5)
    : [];

  return {
    date,
    studentStage: stage,
    highlight: cleanText(input.highlight),
    difficulty: cleanText(input.difficulty),
    emotions,
    domains,
    triggers: cleanList(input.triggers),
    patterns: cleanList(input.patterns),
    copingActions: cleanList(input.copingActions),
    protectiveFactors: cleanList(input.protectiveFactors),
    nextAction: cleanText(input.nextAction),
  };
}

export async function extractDailyReview(
  apiKey: string,
  date: string,
  messages: ChatMessage[],
  previous: DailyReview | null,
): Promise<DailyReview | null> {
  const recent = messages.slice(-16).map(({ role, content }) => ({ role, content: content.slice(0, 1400) }));
  const response = await fetch(UPSTREAM_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: UPSTREAM_MODEL,
      messages: [
        {
          role: "system",
          content: `你是大学生日常复盘的结构化记忆提取器。只输出JSON，不解释。把当天对话与previous合并成一条最小必要记录。
不得记录姓名、学号、电话、精确住址、账号、资产、诊断、自伤方法或其他身份信息。只记录用户明确表达或有清晰文本依据的信息；推断写入patterns时使用“可能”。不得根据单次对话推断稳定习惯、人格或长期倾向。highlight 只记录用户明确提到的积极、满足、连接或有意义的时刻；没有就保持 null，绝不能把困难改写成高光。一般寒暄且没有情绪或大学生活内容时输出{"shouldSave":false}。
输出：{"shouldSave":true,"entry":{"date":"YYYY-MM-DD","studentStage":"freshman|undergraduate|graduate|unknown","highlight":null,"difficulty":null,"emotions":[{"label":"焦虑","intensity":7,"evidence":"用户提到临近期中很紧张"}],"domains":["academic"],"triggers":[],"patterns":[],"copingActions":[],"protectiveFactors":[],"nextAction":null}}`,
        },
        {
          role: "user",
          content: JSON.stringify({ date, previous, conversation: recent }),
        },
      ],
      temperature: 0,
      thinking: { type: "disabled" },
      max_tokens: 1000,
      stream: false,
    }),
  });
  if (!response.ok) throw new Error(`memory extractor failed: ${response.status}`);
  const data = await response.json() as { choices?: Array<{ message?: { content?: string } }> };
  const parsed = parseJsonObject(data.choices?.[0]?.message?.content ?? "");
  if (parsed.shouldSave !== true) return null;
  const entry = validateDailyReview(parsed.entry, date);
  if (!entry) throw new Error("memory extractor returned invalid entry");
  return entry;
}
