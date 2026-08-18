import assert from "node:assert/strict";
import test from "node:test";

const workerUrl = new URL("../dist/server/index.js", import.meta.url);
workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
const { default: worker } = await import(workerUrl.href);

const assets = { fetch: async () => new Response("Not found", { status: 404 }) };
const context = { waitUntil() {}, passThroughOnException() {} };

function fetchApp(request, env = {}) {
  return worker.fetch(request, { ASSETS: assets, ...env }, context);
}

test("renders the upgraded university-life chat interface", async () => {
  const response = await fetchApp(new Request("http://localhost/", { headers: { accept: "text/html" } }));
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);
  const html = await response.text();
  assert.match(html, /清心伴/);
  assert.match(html, /不只倾听，也帮你看清问题/);
  assert.match(html, /大一适应/);
  assert.match(html, /Agent API Key/);
  assert.match(html, /情绪趋势/);
  assert.match(html, /7天/);
  assert.match(html, /30天/);
  assert.match(html, /\/v1\/chat\/completions/);
  assert.doesNotMatch(html, /codex-preview|SkeletonPreview|react-loading-skeleton/);
});

test("requires bearer authentication for model discovery", async () => {
  const unauthorized = await fetchApp(new Request("http://localhost/v1/models"), { AGENT_API_KEY: "test-key" });
  assert.equal(unauthorized.status, 401);

  const authorized = await fetchApp(new Request("http://localhost/v1/models", {
    headers: { Authorization: "Bearer test-key" },
  }), { AGENT_API_KEY: "test-key" });
  assert.equal(authorized.status, 200);
  const data = await authorized.json();
  assert.equal(data.data[0].id, "qingxin-companion");
});

test("high-risk keyword detection returns fixed crisis resources without upstream generation", async () => {
  const response = await fetchApp(new Request("http://localhost/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: "Bearer test-key", "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "qingxin-companion",
      messages: [{ role: "user", content: "我正在准备自杀计划" }],
    }),
  }), { AGENT_API_KEY: "test-key", GLM_API_KEY: "unused-for-keyword-short-circuit" });

  assert.equal(response.status, 200);
  assert.equal(response.headers.get("x-qingxin-risk"), "high");
  const data = await response.json();
  assert.equal(data.model, "qingxin-companion");
  assert.match(data.choices[0].message.content, /010-62785252/);
  assert.match(data.choices[0].message.content, /120 \/ 110 \/ 999/);
});

test("keyword risk detection combines recent user turns", async () => {
  const response = await fetchApp(new Request("http://localhost/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: "Bearer test-key", "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "qingxin-companion",
      messages: [
        { role: "user", content: "我打算" },
        { role: "assistant", content: "你打算做什么？" },
        { role: "user", content: "结束生命" },
      ],
    }),
  }), { AGENT_API_KEY: "test-key", GLM_API_KEY: "unused-for-keyword-short-circuit" });
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("x-qingxin-risk"), "high");
});

test("normal chat routes to freshman skills and proactive synthesis", async () => {
  const originalFetch = globalThis.fetch;
  let generationBody;
  globalThis.fetch = async (_input, init) => {
    const body = JSON.parse(init.body);
    if (body.max_tokens === 320) {
      return Response.json({
        choices: [{ message: { content: JSON.stringify({
          risk: "low",
          intent: "weekly_review",
          topics: ["freshman_transition", "academic"],
          phase: "synthesize",
          studentStage: "freshman",
        }) } }],
      });
    }
    generationBody = body;
    return Response.json({
      model: "glm-5.2",
      choices: [{ index: 0, message: { role: "assistant", content: "这是主动分析结果。" }, finish_reason: "stop" }],
    });
  };

  try {
    const response = await fetchApp(new Request("http://localhost/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: "Bearer test-key", "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "qingxin-companion",
        messages: [
          { role: "user", content: "我是大一新生，周一因为高数作业很焦虑。" },
          { role: "assistant", content: "你提到高数作业让你很焦虑。" },
          { role: "user", content: "结合之前的内容，分析一下我这周的状态。" },
        ],
      }),
    }), { AGENT_API_KEY: "test-key", GLM_API_KEY: "glm-test-key" });

    assert.equal(response.status, 200);
    assert.equal(response.headers.get("x-qingxin-intent"), "weekly_review");
    assert.equal(response.headers.get("x-qingxin-phase"), "synthesize");
    assert.deepEqual(generationBody.thinking, { type: "enabled" });
    assert.equal(generationBody.reasoning_effort, "max");
    assert.ok(generationBody.max_tokens >= 2200);
    const prompts = generationBody.messages.map((message) => message.content).join("\n");
    assert.match(prompts, /Skill｜大一新生适应/);
    assert.match(prompts, /Skill｜学业适应与压力/);
    assert.match(prompts, /核心判断—优先行动—7天实验/);
    assert.match(prompts, /当前阶段：synthesize/);
    assert.match(prompts, /校历感知（北京时间/);
    assert.match(prompts, /学生学习与发展指导中心/);
    assert.match(prompts, /不要复述用户已经说过的事件清单/);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("calendar date header and campus resource RAG are injected selectively", async () => {
  const originalFetch = globalThis.fetch;
  let generationBody;
  globalThis.fetch = async (_input, init) => {
    const body = JSON.parse(init.body);
    if (body.max_tokens === 320) {
      return Response.json({ choices: [{ message: { content: JSON.stringify({
        risk: "low",
        intent: "resource_navigation",
        topics: ["major_career"],
        phase: "synthesize",
        studentStage: "freshman",
      }) } }] });
    }
    generationBody = body;
    return Response.json({ choices: [{ message: { role: "assistant", content: "建议先做一次低成本探索。" } }] });
  };

  try {
    const response = await fetchApp(new Request("http://localhost/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: "Bearer test-key",
        "Content-Type": "application/json",
        "X-Qingxin-Local-Date": "2027-02-20",
      },
      body: JSON.stringify({
        model: "qingxin-companion",
        messages: [{ role: "user", content: "我不知道该选什么专业，以后做什么职业，学校有什么资源？" }],
      }),
    }), { AGENT_API_KEY: "test-key", GLM_API_KEY: "glm-test-key" });
    assert.equal(response.status, 200);
    const prompts = generationBody.messages.map((message) => message.content).join("\n");
    assert.match(prompts, /北京时间 2027-02-20/);
    assert.match(prompts, /寒假与学期转换阶段/);
    assert.match(prompts, /学生职业发展指导中心/);
    assert.match(prompts, /官方来源：https:\/\/career\.tsinghua\.edu\.cn\//);
    assert.doesNotMatch(prompts, /学生资助管理中心/);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("explicit analysis request overrides an under-classified collect route", async () => {
  const originalFetch = globalThis.fetch;
  let generationBody;
  globalThis.fetch = async (_input, init) => {
    const body = JSON.parse(init.body);
    if (body.max_tokens === 320) {
      return Response.json({ choices: [{ message: { content: JSON.stringify({
        risk: "low",
        intent: "general_chat",
        topics: [],
        phase: "collect",
        studentStage: "unknown",
      }) } }] });
    }
    generationBody = body;
    return Response.json({ choices: [{ message: { role: "assistant", content: "核心判断：先建立可控节奏。" } }] });
  };

  try {
    const response = await fetchApp(new Request("http://localhost/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: "Bearer test-key", "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "qingxin-companion",
        messages: [{ role: "user", content: "我是即将入学的大一新生，请直接分析并给我三条建议。" }],
      }),
    }), { AGENT_API_KEY: "test-key", GLM_API_KEY: "glm-test-key" });
    assert.equal(response.headers.get("x-qingxin-intent"), "topic_coaching");
    assert.equal(response.headers.get("x-qingxin-phase"), "synthesize");
    const prompts = generationBody.messages.map((message) => message.content).join("\n");
    assert.match(prompts, /学生阶段：freshman/);
    assert.match(prompts, /Skill｜大一新生适应/);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("memory extraction returns a validated minimal daily review", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (_input, init) => {
    const body = JSON.parse(init.body);
    assert.equal(body.max_tokens, 1000);
    return Response.json({ choices: [{ message: { content: JSON.stringify({
      shouldSave: true,
      entry: {
        date: "2026-08-09",
        studentStage: "freshman",
        highlight: "和室友一起吃晚饭",
        difficulty: "高数作业没有按计划完成",
        emotions: [{ label: "焦虑", intensity: 7, evidence: "用户明确说焦虑7分" }],
        domains: ["academic", "social_relationships"],
        triggers: ["作业进度落后"],
        patterns: ["可能把一次延误解释为能力不足"],
        copingActions: ["向同学确认题目"],
        protectiveFactors: ["能够向室友求助"],
        nextAction: "完成25分钟高数任务",
      },
    }) } }] });
  };

  try {
    const response = await fetchApp(new Request("http://localhost/v1/memory/extract", {
      method: "POST",
      headers: { Authorization: "Bearer test-key", "Content-Type": "application/json" },
      body: JSON.stringify({
        date: "2026-08-09",
        previous: null,
        messages: [{ role: "user", content: "我是大一新生，今天高数让我焦虑7分。" }],
      }),
    }), { AGENT_API_KEY: "test-key", GLM_API_KEY: "glm-test-key" });
    assert.equal(response.status, 200);
    const data = await response.json();
    assert.equal(data.entry.studentStage, "freshman");
    assert.equal(data.entry.emotions[0].intensity, 7);
    assert.deepEqual(data.entry.domains, ["academic", "social_relationships"]);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
