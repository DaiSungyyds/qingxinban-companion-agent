# 清心伴 Agent

面向清华学生、尤其是大一新生的每日情绪复盘与大学生活支持 Agent。项目包含可直接运行的网页测试界面和 OpenAI-compatible Chat Completions API，底层模型固定为 GLM-5.2。

> 本项目仅用于一般性情绪支持、复盘与资源导航，不提供心理诊断，也不替代心理咨询、精神科、急诊或其他专业服务。

## 快速运行

要求：Node.js 22.13 或更高版本。

```bash
# 1. 安装锁定版本的依赖
npm ci

# 2. 复制环境变量模板
# Windows PowerShell
Copy-Item .env.example .env.local

# macOS / Linux
cp .env.example .env.local

# 3. 编辑 .env.local，填入 GLM Key 和自定义的 Agent Key

# 4. 启动开发环境
npm run dev
```

浏览终端输出的本地地址即可使用网页测试界面。生产构建与启动：

```bash
npm run build
npm run start
```

`.env.local` 示例：

```dotenv
GLM_API_KEY=你的智谱GLM_API_KEY
AGENT_API_KEY=自行生成的高强度随机字符串
```

不要把 `.env.local`、真实 API Key 或包含学生隐私的对话记录提交到 Git。

## Endpoints

- `POST /v1/chat/completions`
- `POST /v1/memory/extract`（网页内部使用的最小化结构化复盘提取）
- `GET /v1/models`
- `GET /healthz`

服务端强制使用 `glm-5.2`。调用方使用模型别名 `qingxin-companion`。

## API 调用

Base URL 为本地开发地址加 `/v1`。例如本地服务运行在 `http://localhost:3000` 时：

```bash
curl http://localhost:3000/v1/models \
  -H "Authorization: Bearer YOUR_AGENT_API_KEY"
```

非流式对话：

```bash
curl http://localhost:3000/v1/chat/completions \
  -H "Authorization: Bearer YOUR_AGENT_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "qingxin-companion",
    "stream": false,
    "messages": [
      {"role": "user", "content": "我是大一新生，最近有点不适应，帮我分析一下。"}
    ]
  }'
```

支持标准 SSE 流式响应，只需把 `stream` 改为 `true`。调用方必须在每次请求中传入所需的历史 `messages`；服务端默认不保存对话。

## Safety 与数据边界

- 最近多轮高风险关键词检测 + GLM-5.2 语义风险分类。
- 高风险信号直接返回固定转介话术，不继续普通生成。
- 默认无数据库、无日志正文、无对话持久化。
- 网页将原始对话和结构化复盘档案保存在用户本机，可一键删除。
- 本服务不提供诊断，不替代心理咨询、精神科或急诊。

## Runtime 架构

- Intent Router：每日复盘、周度回顾、即时支持、主题分析、资源导航和一般对话。
- Conversation Phase：`collect`、`synthesize`、`followup`。
- 按需 Skill：大一适应、学业、人际与宿舍、作息、比较与完美主义、专业与生涯、家庭与经济、校园资源、情绪调节。
- 主动综合：信息足够后停止追问，限制事实复述，直接输出核心判断、行动优先级和七天实验。
- 结构化记忆：按日期保存最小化 DailyReview，用于周报和月报。
- 情绪可视化：网页根据本机复盘生成 7 天/30 天强度柱状图、平均强度、主要标签和保守趋势判断。
- 校历感知：按北京时间注入当前学期阶段和临近节点；临时安排以清华官方通知为准。
- 校园资源 RAG：根据问题检索最多两个已核验渠道，包含适用场景、下一步、联系方式和官方来源；无匹配时不强行推荐。

## 记忆边界

- 网页测试界面把最近对话和结构化 DailyReview 保存在当前浏览器的 `localStorage`。
- Agent API 本身是 stateless；OpenAI-compatible 调用方需要回传历史 `messages`。
- 网页会把最近 31 天的最小化结构化复盘注入后续请求，用于周报和月报。
- 更换浏览器、设备或清理站点数据后，本地记录不会自动迁移。

## 代码结构

```text
app/
  ChatDemo.tsx                     网页对话、浏览器本地记忆、情绪图表
  v1/chat/completions/route.ts     OpenAI-compatible 对话入口
  v1/memory/extract/route.ts       最小化 DailyReview 提取
  v1/models/route.ts               模型列表
lib/
  agent.ts                         System Prompt、风险路由、上游调用
  skills.ts                        大学生活主题与输出策略
  memory.ts                        结构化复盘 Schema 与提取
  calendar.ts                      校历阶段提示
  resources.ts                     校园资源检索
tests/                             构建后页面检查
worker/                            Worker 入口
```

建议从 `lib/agent.ts` 的 `SYSTEM_PROMPT` 和 `app/v1/chat/completions/route.ts` 开始分析执行链路。

## 验证

```bash
npm run build
npm run lint
npm test
```

`npm test` 会先重新构建，再检查服务端渲染后的主要页面内容。

## 上线前检查

- 为 `AGENT_API_KEY` 使用至少 32 字节随机值，并定期轮换。
- 生产环境只通过 Secret/环境变量注入 Key，禁止硬编码。
- 对公网 API 增加 Rate Limit、调用监控和费用告警。
- 校园电话、网址、校历与转介资源需要定期人工复核。
- 心理危机识别不能只依赖关键词或单次模型判断，真实业务应配置人工复核与应急预案。
