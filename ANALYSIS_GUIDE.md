# 清心伴代码分析指南

## 1. 一次请求的执行链

```text
OpenAI-compatible client
        │ Authorization: Bearer AGENT_API_KEY
        ▼
Worker 注入服务端 Secrets
        ▼
/v1/chat/completions
        ├─ 请求校验与长度限制
        ├─ 最近三轮关键词风险预筛
        ├─ GLM-5.2 语义风险、意图、主题与阶段分类
        ├─ 高风险：返回固定安全话术，不调用普通生成链
        └─ 非高风险
             ├─ 选择大学生活 Skill
             ├─ 注入 Workflow 与主动综合规则
             ├─ 注入校历上下文
             ├─ 检索最多两个校园资源
             └─ 调用 GLM-5.2，透传 JSON 或 SSE
```

主要入口：`app/v1/chat/completions/route.ts`。

## 2. Prompt 组成

Prompt 不是一整段不可维护的字符串，而是按职责组合：

1. `lib/agent.ts / SYSTEM_PROMPT`：角色、安全边界和总体行为。
2. `HISTORY_CONTEXT_RULE`：如何使用调用方传入的历史和结构化复盘。
3. `lib/skills.ts / PROACTIVE_SYNTHESIS_RULE`：减少事实复述，主动输出分析和行动。
4. `buildWorkflowPrompt()`：根据 intent 与 conversation phase 决定当前步骤。
5. `selectSkillPrompts()`：最多加载三个大学生活主题 Skill。
6. `buildAcademicCalendarContext()`：注入当前学期阶段和临近节点。
7. `buildResourceRagContext()`：注入确定性检索得到的校园资源。

## 3. 路由与 Skill

意图：每日复盘、周度回顾、即时支持、主题分析、资源导航、一般对话。

阶段：

- `collect`：一次只补一个关键问题。
- `synthesize`：停止追问，直接输出核心判断、优先行动和七天实验。
- `followup`：根据用户执行反馈调整建议。

大学生活主题覆盖：大一适应、学业、人际与宿舍、作息与拖延、自我比较与完美主义、专业与生涯、家庭与经济、校园资源、情绪调节。

## 4. 记忆设计

API 是 stateless：调用方必须在后续请求中继续传入历史 `messages`。

网页测试界面额外提供 device-local memory：

- 原始对话保存在浏览器 `localStorage`。
- `/v1/memory/extract` 将当天内容压缩为最小化 `DailyReview`。
- 最近 31 天记录会用于周报/月报和情绪图表。
- API Key 仅保存在当前 Tab 的 `sessionStorage`。

该设计没有账号级跨设备同步；若要在清小搭等宿主内实现长期记忆，需要宿主回传历史，或另建获得用户授权的服务端存储。

## 5. 安全链

- 输入限制：1–40 条消息，总计不超过 30,000 字符。
- 关键词预筛覆盖最近三条用户消息，避免把风险信号拆到多轮绕过。
- 语义分类不可用时 fail closed，返回 503，不跳过安全检查。
- 高风险命中后使用固定话术，不让生成模型自由发挥。
- 结构化记忆会清理姓名、学号、电话、精确住址、账号、资产、诊断和自伤方法。
- 内部 Secret Header 会先删除客户端伪造值，再由 Worker 注入。

## 6. 已知边界

- 校历和校园资源是人工核验的静态数据，需要定期更新。
- 资源检索当前是确定性关键词评分，不是向量数据库。
- 网页记忆只在本机浏览器有效。
- CORS 当前允许任意 Origin；Bearer Key 是主要访问控制。公网生产环境应增加 Rate Limit、费用告警并评估收紧 Origin。
- 心理危机识别可能出现漏判或误判，不能作为真实专业筛查的唯一依据。

## 7. 推荐分析顺序

1. 阅读 `app/v1/chat/completions/route.ts` 理解主链。
2. 阅读 `lib/agent.ts` 了解基础 Prompt、输入校验和风险分类。
3. 阅读 `lib/skills.ts` 了解 Workflow 与大学生活主题策略。
4. 阅读 `lib/memory.ts` 与 `app/ChatDemo.tsx` 了解本地结构化记忆。
5. 阅读 `lib/calendar.ts`、`lib/resources.ts` 了解上下文增强。
6. 运行 `npm test`，从测试用例验证每条关键路径。
