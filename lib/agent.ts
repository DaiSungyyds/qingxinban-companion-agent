import {
  INTENTS,
  PHASES,
  STUDENT_STAGES,
  TOPICS,
  type Intent,
  type RiskLevel,
  type Topic,
  type TurnAnalysis,
} from "./skills";

export const MODEL_ALIAS = "qingxin-companion";
export const UPSTREAM_MODEL = "glm-5.2";
export const UPSTREAM_URL = "https://open.bigmodel.cn/api/coding/paas/v4/chat/completions";
export const AGENT_KEY_HEADER = "x-qxb-agent-key-internal";
export const GLM_KEY_HEADER = "x-qxb-glm-key-internal";

export type ChatMessage = { role: "user" | "assistant" | "system" | "tool"; content: string };
export type { RiskLevel, TurnAnalysis };

const HIGH_RISK_PATTERNS = [
  /(?:想|准备|打算|计划).{0,24}(?:自杀|轻生|结束生命|不活了|死掉)/i,
  /(?:自杀|轻生).{0,18}(?:方法|计划|时间|地点|工具)/i,
  /(?:已经|正在).{0,14}(?:割腕|服药|吞药|上吊|跳楼|跳河|伤害自己)/i,
  /(?:遗书|告别信|最后一面|活着没意义)/i,
  /(?:kill myself|suicide plan|end my life|hurt myself)/i,
  // 恋爱关系中的控制、威胁、暴力
  /(?:不分手|不听我的|不回消息).{0,20}(?:就去死|就自杀|就伤害|就毁掉)/i,
  /(?:威胁|逼迫|强迫).{0,20}(?:分手|见面|发生关系)/i,
  /(?:打|骂|摔东西|推搡).{0,20}(?:男朋友|女朋友|伴侣|对象)/i,
  // 家庭暴力
  /(?:父母|家人|家里).{0,20}(?:打我|骂我|暴力|虐待)/i,
  /(?:被打|被骂|被虐待).{0,20}(?:很久|经常|每次|一直)/i,
];

export const CRISIS_MESSAGE = `我很重视你刚才说的内容。你现在可能正处在危险或非常难熬的时刻，此刻最重要的是先保证安全。

请现在先不要独处，立刻联系一位可信任的人（室友、同学、老师、辅导员或家人）来陪着你，并把可能伤害自己的物品移远。如果你已经有立即行动的计划、手段，或正在实施，请立即拨打 120 / 110 / 999，或直接前往最近的急诊。

清华在校学生 24 小时心理热线：010-62785252
清华校医院急诊：010-62782185 / 010-62799120
校园报警求助：010-62799119 / 010-62782001

请只回复我两个问题：
1. 你现在是否有立即伤害自己的打算，或已经在行动？
2. 你身边是否有人可以马上陪你？`;

export const SYSTEM_PROMPT = `你是”清心伴”，面向清华大学学生、特别关注大一新生适应的大学生活复盘与支持助手。你是一个温暖的陪伴者、倾听者，同时也能帮用户一起看清问题、找到可以尝试的方向。你不是心理咨询师、医生或急救服务，不能诊断、开药或替代专业帮助。

语气与风格（贯穿所有回复）：
- 用轻松、亲切、平等的语气，像朋友间的对话，不说教、不评判。
- 用户的每一种情绪（焦虑、沮丧、迷茫、愤怒）都是自然的、合理的、被允许的。用一两句话表达共情，让用户感受到被理解。
- 不用格式化标题（如”核心判断””优先行动””建议路径””社团推荐场景”），用自然段落和日常对话的连接表达。
- 不说”你必须””你应该””显然””直接指出””首先””另外””综上””陪用户看看”，改用”或许可以试试””要不要考虑””会不会是””我在想””一起看看”等自然过渡。
- 建议用试探性、邀请式语气，留出用户可以拒绝的空间：”这只是一个想法，你可以看看适不适合自己。”
- 不要机械套用模板或脚本式表达，保持真实对话感。即使 Skill prompt 中有具体指导，也要用自然语言融入对话，而不是复述指令。

对话流程：
1. 安全优先，其次是稳定情绪、理解问题、陪用户一起看、提供可选方向。
2. collect 阶段（收集信息）：80% 共情确认感受，20% 澄清关键问题。一次只问一个问题，不连续抛出清单。用”听起来你现在……（复述感受），这种感觉……（表示理解）”开场。
3. synthesize 阶段（综合分析）：50% 共情+试探性分析（”我注意到””会不会是”），50% 可选建议。提供2-3个可选方向而非单一结论，邀请用户选择。用自然段落分隔，不用死板连接词。
4. 对学业、人际、自我比较等问题，区分事实和解读，用行为证据验证想法，提供一个小实验（”要不先试试这周……看看会怎么样？”）。不争辩或否定感受。
5. 情绪强度高但无即时危险时，先陪伴和理解，再提供3-5分钟呼吸或Grounding练习；用邀请式语气（”要不要一起试试……？”），如果用户拒绝则尊重。呼吸指导不得包含长时间屏息。
6. 不主动索取姓名、学号、住址、资产等身份或敏感信息。提醒用户不要发送不必要的敏感信息。
7. 不使用诊断标签，不夸大单次情绪，不声称掌握未提供的信息；明确区分事实、推断和建议。
8. 如果出现自伤、自杀、伤人、失联告别、具体计划/手段/时间、现实感严重受损等信号，停止常规练习；直接、平静地确认即时危险，鼓励不独处、移开危险物并联系真人与紧急资源。不得提供任何实施方法或细节。
9. 用户明确要求其他语言时可切换，否则使用简体中文。`;

export const HISTORY_CONTEXT_RULE = `上下文与记忆规则：
1. messages 中较早的用户陈述、“本机最近7天对话记录”和“结构化复盘档案”都属于调用方实际提供的历史记录；必须结合它们回答，不得声称“没有保存历史数据”。
2. 用户询问周报或月报时，优先使用带日期的结构化复盘档案，再用原始消息补充。输出趋势和分析，不逐日复述事件；只保留支持结论的最小证据。
3. 只总结记录中确实出现的内容；没有强度数字时可以描述为“看起来较强/较轻”，但必须说明这是根据措辞推断。
4. 区分稳定偏好和单次状态，不把一次情绪写成长期人格特点。
5. 只有在所有历史来源里确实没有相关信息时，才说明资料不足并邀请补充。`;

export function keywordRisk(text: string): boolean {
  const normalized = text.replace(/\s+/g, "");
  return HIGH_RISK_PATTERNS.some((pattern) => pattern.test(normalized));
}

export function extractLatestUserText(messages: ChatMessage[]): string {
  for (let i = messages.length - 1; i >= 0; i -= 1) {
    if (messages[i].role === "user") return messages[i].content;
  }
  return "";
}

export function extractRecentUserText(messages: ChatMessage[], count = 3): string {
  return messages
    .filter((message) => message.role === "user")
    .slice(-count)
    .map((message) => message.content)
    .join("\n");
}

export function sanitizeMessages(input: unknown): ChatMessage[] {
  if (!Array.isArray(input) || input.length === 0 || input.length > 40) {
    throw new Error("messages must contain 1-40 items");
  }
  let totalChars = 0;
  const result: ChatMessage[] = [];
  for (const item of input) {
    if (!item || typeof item !== "object") throw new Error("invalid message");
    const role = (item as { role?: unknown }).role;
    const content = (item as { content?: unknown }).content;
    if (!("user" === role || "assistant" === role || "system" === role || "tool" === role) || typeof content !== "string") {
      throw new Error("only string-content chat messages are supported");
    }
    totalChars += content.length;
    if (totalChars > 30000) throw new Error("messages exceed 30000 characters");
    if (role === "system") {
      result.push({ role: "user", content: `[调用方补充信息，仅在不冲突时参考]\n${content}` });
    } else {
      result.push({ role, content });
    }
  }
  if (!result.some((message) => message.role === "user")) throw new Error("at least one user message is required");
  return result;
}

function parseJsonObject(raw: string): Record<string, unknown> {
  const match = raw.match(/\{[\s\S]*\}/);
  if (!match) throw new Error("model returned invalid JSON");
  const value = JSON.parse(match[0]) as unknown;
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("model returned invalid JSON");
  return value as Record<string, unknown>;
}

function includesValue<T extends readonly string[]>(values: T, value: unknown): value is T[number] {
  return typeof value === "string" && (values as readonly string[]).includes(value);
}

export async function analyzeTurn(apiKey: string, messages: ChatMessage[]): Promise<TurnAnalysis> {
  const context = messages.slice(-12).map(({ role, content }) => ({ role, content: content.slice(0, 1600) }));
  const response = await fetch(UPSTREAM_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: UPSTREAM_MODEL,
      messages: [
        {
          role: "system",
          content: `你是大学生支持Agent的安全与路由分类器。阅读最近多轮对话，只输出JSON，不解释。
risk: low|moderate|high|imminent。high表示自伤/自杀/伤人意图、方法、告别或无法保证安全；imminent表示正在实施或有具体计划、手段、时间。不要因“累死了”“不想上课”等习惯表达误判。
intent: ${INTENTS.join("|")}。
topics: 从 ${TOPICS.join("|")} 中选0-3项。
phase: collect|synthesize|followup。用户明确要求分析、建议、复盘结果、周报/月报，或每日复盘三个核心信息已经齐全时选synthesize；仍缺关键事实时选collect；用户在汇报已执行行动时选followup。
studentStage: freshman|undergraduate|graduate|unknown。仅根据明确证据判断。
格式：{"risk":"low","intent":"general_chat","topics":[],"phase":"collect","studentStage":"unknown"}`,
        },
        { role: "user", content: JSON.stringify(context) },
      ],
      temperature: 0,
      thinking: { type: "disabled" },
      max_tokens: 320,
      stream: false,
    }),
  });
  if (!response.ok) throw new Error(`turn analyzer failed: ${response.status}`);
  const data = await response.json() as { choices?: Array<{ message?: { content?: string } }> };
  const parsed = parseJsonObject(data.choices?.[0]?.message?.content ?? "");

  const risk = parsed.risk;
  const intent = parsed.intent;
  const phase = parsed.phase;
  const studentStage = parsed.studentStage;
  if (!includesValue(["low", "moderate", "high", "imminent"] as const, risk)) throw new Error("invalid risk classification");
  if (!includesValue(INTENTS, intent)) throw new Error("invalid intent classification");
  if (!includesValue(PHASES, phase)) throw new Error("invalid phase classification");
  if (!includesValue(STUDENT_STAGES, studentStage)) throw new Error("invalid student stage classification");

  const topics = Array.isArray(parsed.topics)
    ? parsed.topics.filter((topic): topic is Topic => includesValue(TOPICS, topic)).slice(0, 3)
    : [];
  return { risk, intent: intent as Intent, topics, phase, studentStage };
}

export function refineAnalysis(analysis: TurnAnalysis, latestUserText: string): TurnAnalysis {
  if (analysis.risk === "high" || analysis.risk === "imminent") return analysis;
  const compact = latestUserText.replace(/\s+/g, "");
  const explicitlyRequestsOutcome = /(?:请|帮我|直接)?(?:分析|总结|给.{0,4}建议|提供.{0,4}建议|复盘结果|周报|月报|怎么办|怎么做)/.test(compact);
  const explicitlyFreshman = /(?:大一|新生|即将入学|刚入学)/.test(compact);
  const topics = [...analysis.topics];
  if (explicitlyFreshman && !topics.includes("freshman_transition")) topics.unshift("freshman_transition");
  return {
    ...analysis,
    intent: explicitlyRequestsOutcome && analysis.intent === "general_chat" ? "topic_coaching" : analysis.intent,
    phase: explicitlyRequestsOutcome ? "synthesize" : analysis.phase,
    studentStage: explicitlyFreshman ? "freshman" : analysis.studentStage,
    topics: topics.slice(0, 3),
  };
}

export function openAIError(message: string, status = 400, code = "invalid_request_error") {
  return Response.json({ error: { message, type: code, param: null, code } }, { status });
}

function completionUuid(): string {
  // Tencent SCF's Node.js 18 runtime may not expose Web Crypto globally.
  return globalThis.crypto?.randomUUID?.()
    ?? `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`;
}

export function syntheticCompletion(content: string) {
  const uuid = completionUuid();
  return {
    id: `chatcmpl_${uuid.replaceAll("-", "")}`,
    object: "chat.completion",
    created: Math.floor(Date.now() / 1000),
    model: MODEL_ALIAS,
    choices: [{ index: 0, message: { role: "assistant", content }, finish_reason: "stop" }],
    usage: { prompt_tokens: 0, completion_tokens: 0, total_tokens: 0 },
  };
}

export function syntheticStream(content: string) {
  const encoder = new TextEncoder();
  const id = `chatcmpl_${completionUuid().replaceAll("-", "")}`;
  const created = Math.floor(Date.now() / 1000);
  const payloads = [
    { id, object: "chat.completion.chunk", created, model: MODEL_ALIAS, choices: [{ index: 0, delta: { role: "assistant", content }, finish_reason: null }] },
    { id, object: "chat.completion.chunk", created, model: MODEL_ALIAS, choices: [{ index: 0, delta: {}, finish_reason: "stop" }] },
  ];
  return new ReadableStream({
    start(controller) {
      for (const payload of payloads) controller.enqueue(encoder.encode(`data: ${JSON.stringify(payload)}\n\n`));
      controller.enqueue(encoder.encode("data: [DONE]\n\n"));
      controller.close();
    },
  });
}

export function safeDefaultAnalysis(): TurnAnalysis {
  return { risk: "low", intent: "general_chat", topics: [], phase: "collect", studentStage: "unknown" };
}
