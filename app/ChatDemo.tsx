"use client";

import { FormEvent, KeyboardEvent, useEffect, useMemo, useRef, useState } from "react";

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: number;
};

type DailyReview = {
  date: string;
  studentStage: "freshman" | "undergraduate" | "graduate" | "unknown";
  highlight: string | null;
  difficulty: string | null;
  emotions: Array<{ label: string; intensity: number | null; evidence: string }>;
  domains: string[];
  triggers: string[];
  patterns: string[];
  copingActions: string[];
  protectiveFactors: string[];
  nextAction: string | null;
};

const HISTORY_STORAGE_KEY = "qingxin_chat_history_v2";
const REVIEW_STORAGE_KEY = "qingxin_daily_reviews_v1";
const HISTORY_LIMIT = 120;
const REVIEW_LIMIT = 90;
const CONTEXT_LIMIT = 28;
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

function createMessage(role: Message["role"], content: string): Message {
  return { id: crypto.randomUUID(), role, content, createdAt: Date.now() };
}

function welcomeMessage(): Message {
  return createMessage(
    "assistant",
    "晚上好，我是清心伴。除了陪你梳理情绪，我也可以和你一起分析学业、人际、作息、同伴比较、专业选择等大学生活问题。\n\n如果你是大一新生，也可以直接告诉我最近最不适应的一件事。",
  );
}

const STARTERS = [
  "开始今天的睡前复盘",
  "我是大一新生，最近有点不适应",
  "帮我分析一下最近的学业压力",
  "我想回顾这周的情绪变化",
];

function loadHistory(): Message[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(HISTORY_STORAGE_KEY) ?? "[]") as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is Message => {
      if (!item || typeof item !== "object") return false;
      const value = item as Partial<Message>;
      return typeof value.id === "string" &&
        (value.role === "user" || value.role === "assistant") &&
        typeof value.content === "string" && value.content.length > 0 && value.content.length <= 8000 &&
        typeof value.createdAt === "number" && Number.isFinite(value.createdAt);
    }).slice(-HISTORY_LIMIT);
  } catch {
    return [];
  }
}

function loadReviews(): DailyReview[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(REVIEW_STORAGE_KEY) ?? "[]") as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is DailyReview => {
      if (!item || typeof item !== "object") return false;
      const value = item as Partial<DailyReview>;
      return typeof value.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value.date) && Array.isArray(value.emotions);
    }).slice(-REVIEW_LIMIT);
  } catch {
    return [];
  }
}

function localDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function fitRecentContext(messages: Message[], maxChars = 16000): Message[] {
  const result: Message[] = [];
  let chars = 0;
  for (let index = messages.length - 1; index >= 0 && result.length < CONTEXT_LIMIT; index -= 1) {
    const message = messages[index];
    if (result.length > 0 && chars + message.content.length > maxChars) break;
    result.unshift(message);
    chars += message.content.length;
  }
  return result;
}

function buildRawWeeklyMemory(allMessages: Message[], recentIds: Set<string>) {
  const cutoff = Date.now() - WEEK_MS;
  const lines = allMessages
    .filter((message) => message.role === "user" && message.createdAt >= cutoff && !recentIds.has(message.id))
    .map((message) => {
      const date = new Date(message.createdAt).toLocaleString("zh-CN", { month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" });
      return `- ${date}：${message.content.slice(0, 700)}`;
    });
  if (lines.length === 0) return null;
  const memory = lines.join("\n").slice(-4000);
  return {
    role: "system" as const,
    content: `以下是用户保存在本机、最近7天内较早的原始对话摘录。可用于补充结构化档案，不要虚构：\n${memory}`,
  };
}

function buildStructuredMemory(reviews: DailyReview[]) {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - 31);
  let selected = reviews.filter((review) => new Date(`${review.date}T00:00:00`) >= cutoff).slice(-31);
  while (selected.length > 1 && JSON.stringify(selected).length > 6500) selected = selected.slice(1);
  if (selected.length === 0) return null;
  return {
    role: "system" as const,
    content: `以下是用户明确保存在本机的结构化复盘档案。周报/月报应优先使用这些带日期记录：\n${JSON.stringify(selected)}`,
  };
}

function dateDaysAgo(daysAgo: number): string {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() - daysAgo);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function reviewIntensity(review: DailyReview | undefined): number | null {
  const values = review?.emotions
    .map((emotion) => emotion.intensity)
    .filter((value): value is number => typeof value === "number") ?? [];
  if (values.length === 0) return null;
  return Math.round((values.reduce((sum, value) => sum + value, 0) / values.length) * 10) / 10;
}

function EmotionDashboard({ reviews }: { reviews: DailyReview[] }) {
  const [range, setRange] = useState<7 | 30>(7);
  const summary = useMemo(() => {
    const byDate = new Map(reviews.map((review) => [review.date, review]));
    const days = Array.from({ length: range }, (_, index) => {
      const date = dateDaysAgo(range - 1 - index);
      const review = byDate.get(date);
      return { date, review, intensity: reviewIntensity(review) };
    });
    const recorded = days.filter((item) => item.intensity !== null);
    const average = recorded.length
      ? Math.round((recorded.reduce((sum, item) => sum + (item.intensity ?? 0), 0) / recorded.length) * 10) / 10
      : null;
    const counts = new Map<string, number>();
    recorded.forEach(({ review }) => review?.emotions.forEach(({ label }) => counts.set(label, (counts.get(label) ?? 0) + 1)));
    const labels = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([label]) => label);
    const scores = recorded.map((item) => item.intensity as number);
    let trend = "记录不足，暂不判断趋势";
    if (scores.length >= 4) {
      const split = Math.floor(scores.length / 2);
      const earlier = scores.slice(0, split).reduce((sum, value) => sum + value, 0) / split;
      const laterValues = scores.slice(split);
      const later = laterValues.reduce((sum, value) => sum + value, 0) / laterValues.length;
      const change = later - earlier;
      trend = change > 1 ? "近期强度上升，建议减少额外负荷" : change < -1 ? "近期强度回落，可复用有效做法" : "近期整体相对平稳";
    }
    return { days, recorded, average, labels, trend };
  }, [range, reviews]);

  return (
    <section className="emotion-dashboard" aria-labelledby="emotion-dashboard-title">
      <div className="emotion-dashboard-head">
        <div>
          <strong id="emotion-dashboard-title">情绪趋势</strong>
          <small>基于本机复盘记录，不作诊断</small>
        </div>
        <div className="range-switch" aria-label="趋势时间范围">
          <button type="button" className={range === 7 ? "active" : ""} onClick={() => setRange(7)}>7天</button>
          <button type="button" className={range === 30 ? "active" : ""} onClick={() => setRange(30)}>30天</button>
        </div>
      </div>
      {summary.recorded.length === 0 ? (
        <div className="emotion-empty">完成一次带有 0–10 强度的复盘后，这里会出现趋势。</div>
      ) : (
        <div className="emotion-dashboard-body">
          <div className="emotion-stats">
            <span><b>{summary.average}</b><small>平均强度 / 10</small></span>
            <span><b>{summary.recorded.length}</b><small>有记录天数</small></span>
            <p>{summary.trend}</p>
            {summary.labels.length > 0 && <div className="emotion-labels">{summary.labels.map((label) => <em key={label}>{label}</em>)}</div>}
          </div>
          <div className={`emotion-chart range-${range}`} role="img" aria-label={`最近${range}天情绪强度柱状图`}>
            {summary.days.map((item, index) => (
              <div className="emotion-day" key={item.date} title={`${item.date}：${item.intensity ?? "无记录"}`}>
                <div className="emotion-track">
                  {item.intensity !== null && <i style={{ height: `${Math.max(8, item.intensity * 10)}%` }} />}
                </div>
                <small>{range === 7 || index % 5 === 0 || index === range - 1 ? item.date.slice(5).replace("-", "/") : ""}</small>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

export function ChatDemo() {
  const [apiKey, setApiKey] = useState("");
  const [keyDraft, setKeyDraft] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [messages, setMessages] = useState<Message[]>(() => [welcomeMessage()]);
  const [dailyReviews, setDailyReviews] = useState<DailyReview[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [historyReady, setHistoryReady] = useState(false);
  const [error, setError] = useState("");
  const abortRef = useRef<AbortController | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    // Defer browser-storage hydration until after the first paint. This keeps
    // the server render deterministic and avoids a synchronous effect cascade.
    const frame = window.requestAnimationFrame(() => {
      const savedKey = sessionStorage.getItem("qingxin_agent_key") ?? "";
      setApiKey(savedKey);
      setKeyDraft(savedKey);
      const savedMessages = loadHistory();
      if (savedMessages.length > 0) setMessages(savedMessages);
      setDailyReviews(loadReviews());
      setHistoryReady(true);
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!historyReady) return;
    const timer = window.setTimeout(() => {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(messages.filter((message) => message.content).slice(-HISTORY_LIMIT)));
    }, 350);
    return () => window.clearTimeout(timer);
  }, [historyReady, messages]);

  useEffect(() => {
    if (!historyReady) return;
    localStorage.setItem(REVIEW_STORAGE_KEY, JSON.stringify(dailyReviews.slice(-REVIEW_LIMIT)));
  }, [dailyReviews, historyReady]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isLoading]);

  function saveKey() {
    const next = keyDraft.trim();
    setApiKey(next);
    if (next) sessionStorage.setItem("qingxin_agent_key", next);
    else sessionStorage.removeItem("qingxin_agent_key");
    setError(next ? "" : "请先填写 Agent API Key");
  }

  function clearHistory() {
    if (!window.confirm("这会删除当前设备上保存的全部对话和结构化复盘档案，是否继续？")) return;
    abortRef.current?.abort();
    localStorage.removeItem(HISTORY_STORAGE_KEY);
    localStorage.removeItem(REVIEW_STORAGE_KEY);
    setMessages([welcomeMessage()]);
    setDailyReviews([]);
    setInput("");
    setError("");
    setIsLoading(false);
    setIsThinking(false);
  }

  async function captureMemory(context: Array<{ role: "user" | "assistant"; content: string }>) {
    const date = localDate();
    const previous = dailyReviews.find((review) => review.date === date) ?? null;
    try {
      const response = await fetch("/v1/memory/extract", {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({ date, previous, messages: context.slice(-16) }),
      });
      if (!response.ok) return;
      const data = await response.json() as { entry?: DailyReview | null };
      if (!data.entry) return;
      setDailyReviews((current) => [...current.filter((review) => review.date !== date), data.entry as DailyReview]
        .sort((a, b) => a.date.localeCompare(b.date))
        .slice(-REVIEW_LIMIT));
    } catch {
      // Memory extraction is best-effort and must never interrupt the conversation.
    }
  }

  async function sendMessage(text: string) {
    const content = text.trim();
    if (!content || isLoading) return;
    if (!apiKey) {
      setError("请先在上方填写 Agent API Key，再开始对话");
      return;
    }

    const userMessage = createMessage("user", content);
    const completeHistory = [...messages.filter((message) => message.content), userMessage].slice(-HISTORY_LIMIT);
    const recentContext = fitRecentContext(completeHistory);
    const recentIds = new Set(recentContext.map((message) => message.id));
    const structuredMemory = buildStructuredMemory(dailyReviews);
    const rawWeeklyMemory = buildRawWeeklyMemory(completeHistory, recentIds);
    const requestMessages = [
      ...(structuredMemory ? [structuredMemory] : []),
      ...(rawWeeklyMemory ? [rawWeeklyMemory] : []),
      ...recentContext.map(({ role, content: messageContent }) => ({ role, content: messageContent })),
    ];
    const assistantMessage = createMessage("assistant", "");

    setMessages([...completeHistory, assistantMessage].slice(-HISTORY_LIMIT));
    setInput("");
    setError("");
    setIsLoading(true);
    setIsThinking(true);

    const controller = new AbortController();
    abortRef.current = controller;
    let assistantContent = "";
    let riskLevel = "low";

    try {
      const response = await fetch("/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "X-Qingxin-Local-Date": localDate(),
        },
        body: JSON.stringify({ model: "qingxin-companion", messages: requestMessages, stream: true }),
        signal: controller.signal,
      });
      riskLevel = response.headers.get("x-qingxin-risk") ?? "low";

      if (!response.ok) {
        if (response.status === 401) throw new Error("API Key 无效，请检查后重试");
        if (response.status === 503) throw new Error("安全分析或模型服务暂时繁忙，请稍后重试");
        throw new Error("请求失败，请稍后重试");
      }
      if (!response.body) throw new Error("没有收到模型响应");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed.startsWith("data:") || trimmed === "data: [DONE]") continue;
          try {
            const chunk = JSON.parse(trimmed.slice(5).trim()) as {
              choices?: Array<{ delta?: { content?: string; reasoning_content?: string } }>;
            };
            const delta = chunk.choices?.[0]?.delta;
            if (delta?.reasoning_content) setIsThinking(true);
            const contentDelta = delta?.content;
            if (!contentDelta) continue;
            assistantContent += contentDelta;
            setIsThinking(false);
            setMessages((current) => current.map((message) =>
              message.id === assistantMessage.id ? { ...message, content: message.content + contentDelta } : message));
          } catch {
            // Ignore malformed or provider-specific SSE fields.
          }
        }
      }

      if (assistantContent && riskLevel !== "high" && riskLevel !== "imminent") {
        void captureMemory([
          ...recentContext.map(({ role, content: messageContent }) => ({ role, content: messageContent })),
          { role: "assistant", content: assistantContent },
        ]);
      }
    } catch (caught) {
      if (caught instanceof DOMException && caught.name === "AbortError") {
        setMessages((current) => current.filter((message) => message.id !== assistantMessage.id || message.content));
        return;
      }
      const message = caught instanceof Error ? caught.message : "请求失败，请稍后重试";
      setError(message);
      setMessages((current) => current.filter((item) => item.id !== assistantMessage.id || item.content));
    } finally {
      setIsLoading(false);
      setIsThinking(false);
      abortRef.current = null;
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    void sendMessage(input);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void sendMessage(input);
    }
  }

  const savedCount = messages.filter((message) => message.content).length;

  return (
    <section className="chat-section" id="chat" aria-labelledby="chat-title">
      <div className="chat-intro">
        <p className="eyebrow">在线体验</p>
        <h2 id="chat-title">不只倾听，也帮你看清问题</h2>
        <p>聚焦大一适应、学业、人际、作息、自我比较与专业选择；在完成提问后主动给出分析、优先级和行动建议。</p>
      </div>

      <div className="chat-shell">
        <header className="chat-header">
          <div className="chat-agent">
            <span className="agent-avatar">清</span>
            <div><strong>清心伴</strong><small><i /> GLM-5.2 · 大学生活分析模式</small></div>
          </div>
          <button className="clear-button" type="button" onClick={clearHistory} disabled={isLoading}>清除本机记录</button>
        </header>

        <div className="key-panel">
          <label htmlFor="agent-key">Agent API Key</label>
          <div className="key-controls">
            <input id="agent-key" type={showKey ? "text" : "password"} value={keyDraft}
              onChange={(event) => setKeyDraft(event.target.value)} placeholder="粘贴 qxb_ 开头的 Key"
              autoComplete="off" spellCheck={false} />
            <button type="button" className="key-visibility" onClick={() => setShowKey((current) => !current)}>
              {showKey ? "隐藏" : "显示"}
            </button>
            <button type="button" className="key-save" onClick={saveKey}>保存</button>
          </div>
          <p>
            Key 仅保存在当前 Tab；原始对话和最小化复盘档案只保存在本机。
            {historyReady && savedCount > 0 ? ` 已保存 ${savedCount} 条消息、${dailyReviews.length} 天复盘。` : ""}
          </p>
        </div>

        <EmotionDashboard reviews={dailyReviews} />

        <div className="messages" aria-live="polite" aria-busy={isLoading}>
          {messages.map((message) => (
            <div className={`message-row ${message.role}`} key={message.id}>
              {message.role === "assistant" && <span className="message-avatar">清</span>}
              <div className="message-bubble">
                {message.content || (isThinking
                  ? <span className="thinking-label"><span className="typing"><i /><i /><i /></span>正在判断问题结构并结合历史梳理…</span>
                  : <span className="typing"><i /><i /><i /></span>)}
              </div>
            </div>
          ))}
          <div ref={endRef} />
        </div>

        {messages.length <= 1 && (
          <div className="starter-chips" aria-label="快捷开始">
            {STARTERS.map((starter) => (
              <button type="button" key={starter} onClick={() => void sendMessage(starter)}>{starter}</button>
            ))}
          </div>
        )}

        {error && <div className="chat-error" role="alert">{error}</div>}

        <form className="composer" onSubmit={submit}>
          <textarea value={input} onChange={(event) => setInput(event.target.value)} onKeyDown={handleKeyDown}
            placeholder={apiKey ? "输入你想说的话…" : "请先填写上方 API Key"} aria-label="对话消息"
            maxLength={4000} rows={1} disabled={isLoading || !apiKey} />
          {isLoading
            ? <button className="stop-button" type="button" onClick={() => abortRef.current?.abort()} aria-label="停止生成">■</button>
            : <button className="send-button" type="submit" disabled={!apiKey || !input.trim()} aria-label="发送消息">→</button>}
        </form>
        <p className="chat-disclaimer">AI 可能出错；本服务不替代心理咨询、医疗或急救。紧急危险请联系 120 / 110 / 999。</p>
      </div>
    </section>
  );
}
