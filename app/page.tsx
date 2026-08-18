const curlExample = `curl https://YOUR_DOMAIN/v1/chat/completions \\
  -H "Authorization: Bearer YOUR_AGENT_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "qingxin-companion",
    "messages": [{"role":"user","content":"开始今天的睡前复盘"}],
    "stream": false
  }'`;

const pythonExample = `from openai import OpenAI

client = OpenAI(
    api_key="YOUR_AGENT_API_KEY",
    base_url="https://YOUR_DOMAIN/v1",
)

response = client.chat.completions.create(
    model="qingxin-companion",
    messages=[{"role": "user", "content": "开始今天的睡前复盘"}],
)
print(response.choices[0].message.content)`;

export default function Home() {
  return (
    <main>
      <section className="hero">
        <nav>
          <a className="brand" href="#top" aria-label="清心伴首页">
            <span className="brand-mark">清</span>
            <span>清心伴</span>
          </a>
          <div className="nav-actions">
            <a className="nav-link" href="#chat">在线体验</a>
            <a className="nav-link" href="#api">API 接入</a>
          </div>
        </nav>

        <div className="hero-grid" id="top">
          <div>
            <p className="eyebrow">每日情绪保健 · 复盘助手 · 心理资源摆渡人</p>
            <h1>把一天轻轻放下，<br />再好好睡一觉。</h1>
            <p className="lead">
              面向清华学生的低门槛情绪复盘 Agent。用一段有边界的陪伴，
              帮你看见情绪、梳理困扰，并在需要时连接专业支持。
            </p>
            <div className="hero-actions">
              <a className="primary" href="#chat">立即体验</a>
              <a className="secondary" href="#safety">了解安全机制</a>
            </div>
          </div>

          <div className="review-card" aria-label="每日复盘流程示例">
            <div className="card-top">
              <span>今晚的三分钟</span>
              <span className="status"><i /> 安静陪伴中</span>
            </div>
            <div className="question">
              <span className="number">01</span>
              <div>
                <small>今日高光</small>
                <p>今天有没有一个瞬间，让你感到一点点轻松或满足？</p>
              </div>
            </div>
            <div className="question muted">
              <span className="number">02</span>
              <div>
                <small>今日困扰</small>
                <p>哪件事还留在心里，没有被好好安放？</p>
              </div>
            </div>
            <div className="meter">
              <div><span>情绪强度</span><strong>6 / 10</strong></div>
              <div className="bar"><span /></div>
              <p>焦虑 · 疲惫 · 仍有期待</p>
            </div>
          </div>
        </div>
      </section>

      <ChatDemo />

      <section className="features" aria-labelledby="features-title">
        <div className="section-heading">
          <p className="eyebrow">完整闭环</p>
          <h2 id="features-title">不是说教，是一次有结构的自我看见</h2>
        </div>
        <div className="feature-grid">
          <article><span>01</span><h3>睡前复盘</h3><p>依次梳理高光、困扰与情绪强度，一次只问一个问题。</p></article>
          <article><span>02</span><h3>情绪标签</h3><p>识别情绪与主题；历史数据由接入方或用户设备保存。</p></article>
          <article><span>03</span><h3>认知重构</h3><p>用温和的 Socratic questioning 区分事实、解释与可行动部分。</p></article>
          <article><span>04</span><h3>即时缓冲</h3><p>在情绪强烈时提供 3–5 分钟呼吸、grounding 与正念脚本。</p></article>
        </div>
      </section>

      <section className="safety" id="safety" aria-labelledby="safety-title">
        <div>
          <p className="eyebrow light">Safety by design</p>
          <h2 id="safety-title">高风险信号不交给“自由发挥”</h2>
          <p>
            关键词检测与 GLM-5.2 语义分类共同工作。命中高风险后停止常规陪伴，
            返回固定安全话术，优先确认即时危险、减少独处并连接真人支持。
          </p>
        </div>
        <div className="resource-card">
          <h3>紧急支持</h3>
          <dl>
            <div><dt>清华学生心理热线（24h）</dt><dd>010-62785252</dd></div>
            <div><dt>清华校医院急诊</dt><dd>010-62799120</dd></div>
            <div><dt>校园报警求助</dt><dd>010-62799119</dd></div>
            <div><dt>紧急情况</dt><dd>120 / 110 / 999</dd></div>
          </dl>
          <p>本 Agent 不提供诊断，不替代心理咨询、精神科或急诊服务。</p>
        </div>
      </section>

      <section className="api" id="api" aria-labelledby="api-title">
        <div className="section-heading">
          <p className="eyebrow">OpenAI-compatible</p>
          <h2 id="api-title">接入现有 OpenAI SDK</h2>
          <p>使用标准 Bearer authentication；公开页面不会展示 API Key。</p>
        </div>
        <div className="endpoint"><span>POST</span><code>/v1/chat/completions</code><em>stream ✓</em></div>
        <div className="code-grid">
          <article><div className="code-title">cURL</div><pre><code>{curlExample}</code></pre></article>
          <article><div className="code-title">Python</div><pre><code>{pythonExample}</code></pre></article>
        </div>
        <div className="api-notes">
          <span>模型别名 <code>qingxin-companion</code></span>
          <span>底层模型 <code>glm-5.2</code></span>
          <span>状态检查 <code>GET /healthz</code></span>
        </div>
      </section>

      <footer>
        <span>清心伴 · Tsinghua Daily Reflection Agent</span>
        <span>最小化收集 · 不默认持久化 · 专业资源优先</span>
      </footer>
    </main>
  );
}
import { ChatDemo } from "./ChatDemo";
