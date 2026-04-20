export default function Docs() {
  return (
    <div className="p-6 space-y-6">
      <div>
        <h2 className="text-2xl font-bold">文档中心</h2>
        <p className="text-dark-200 text-sm mt-1">OpenHarness 使用指南</p>
      </div>

      <div className="space-y-4">
        <Section title="快速开始">
          <p>OpenHarness 是一个开源 AI Agent 框架，提供 Agent Loop、Tools、Memory、多 Agent 协调等能力。</p>
          <h4 className="font-semibold mt-3 mb-1">安装步骤：</h4>
          <ol className="list-decimal list-inside space-y-1 text-sm">
            <li>确保已安装 Python ≥ 3.10、Node.js ≥ 18</li>
            <li>运行 <code className="bg-dark-600 px-1.5 py-0.5 rounded text-accent-light">pip install openharness-ai</code></li>
            <li>运行 <code className="bg-dark-600 px-1.5 py-0.5 rounded text-accent-light">oh setup</code> 配置 Provider</li>
            <li>运行 <code className="bg-dark-600 px-1.5 py-0.5 rounded text-accent-light">oh</code> 进入交互模式</li>
          </ol>
        </Section>

        <Section title="使用本地模型（Ollama）">
          <ol className="list-decimal list-inside space-y-1 text-sm">
            <li>安装 Ollama: <a href="https://ollama.com/download" target="_blank" className="text-accent-light hover:underline">ollama.com/download</a></li>
            <li>拉取模型: <code className="bg-dark-600 px-1.5 py-0.5 rounded text-accent-light">ollama pull qwen2.5-coder:7b</code></li>
            <li>运行 <code className="bg-dark-600 px-1.5 py-0.5 rounded text-accent-light">oh setup</code>，选择 "Ollama Qwen Coder"</li>
            <li>API Key 随意填写（如 "ollama"），Base URL 默认 <code className="bg-dark-600 px-1.5 py-0.5 rounded text-accent-light">http://localhost:11434/v1</code></li>
          </ol>
        </Section>

        <Section title="Web GUI 使用">
          <ol className="list-decimal list-inside space-y-1 text-sm">
            <li>启动后端: <code className="bg-dark-600 px-1.5 py-0.5 rounded text-accent-light">oh web --port 8080</code></li>
            <li>启动前端: 在 <code className="bg-dark-600 px-1.5 py-0.5 rounded text-accent-light">frontend/web</code> 目录运行 <code className="bg-dark-600 px-1.5 py-0.5 rounded text-accent-light">npm run dev</code></li>
            <li>访问 <code className="bg-dark-600 px-1.5 py-0.5 rounded text-accent-light">http://localhost:3000</code></li>
          </ol>
        </Section>

        <Section title="常用命令">
          <div className="grid grid-cols-2 gap-2 text-sm">
            {[
              ['oh setup', '统一配置入口'],
              ['oh provider list', '查看已有 Provider'],
              ['oh provider use <name>', '切换 Provider'],
              ['oh auth status', '查看认证状态'],
              ['oh web --port 8080', '启动 Web 后端'],
              ['oh -p "提示内容"', '非交互模式'],
              ['ohmo init', '初始化个人 Agent'],
              ['ohmo', '启动个人 Agent'],
            ].map(([cmd, desc]) => (
              <div key={cmd} className="flex items-center gap-2 p-2 bg-dark-600 rounded-lg">
                <code className="text-accent-light text-xs flex-1">{cmd}</code>
                <span className="text-dark-300 text-xs">{desc}</span>
              </div>
            ))}
          </div>
        </Section>

        <Section title="常见问题">
          <div className="space-y-3 text-sm">
            <FAQ q="GUI 显示 'Failed to connect to backend'" a="需要先运行 oh web --port 8080 启动后端服务" />
            <FAQ q="Ollama 模型无响应" a="确保 Ollama 服务正在运行（ollama serve），并检查端口 11434 是否可访问" />
            <FAQ q="API Key 填什么？" a="使用 Ollama 时随便填（如 'ollama'），使用商业 API 时填真实 Key" />
            <FAQ q="支持哪些模型？" a="Ollama 上的任何模型、OpenAI、Anthropic、Google Gemini、DeepSeek 等" />
          </div>
        </Section>

        <Section title="相关链接">
          <div className="flex flex-wrap gap-2">
            {[
              ['GitHub 仓库', 'https://github.com/HKUDS/OpenHarness'],
              ['Ollama 下载', 'https://ollama.com/download'],
              ['OpenHarness GUI', 'https://github.com/Shun-Calvin/OpenHarness-GUI'],
            ].map(([label, url]) => (
              <a key={url} href={url} target="_blank" rel="noopener noreferrer"
                className="px-3 py-1.5 bg-dark-600 hover:bg-dark-500 rounded-lg text-sm text-accent-light transition-colors">
                {label} ↗
              </a>
            ))}
          </div>
        </Section>
      </div>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-dark-700 rounded-xl p-5">
      <h3 className="font-semibold text-lg mb-3">{title}</h3>
      <div className="text-dark-100">{children}</div>
    </div>
  )
}

function FAQ({ q, a }: { q: string; a: string }) {
  return (
    <div className="p-3 bg-dark-600 rounded-lg">
      <div className="font-medium text-sm">Q: {q}</div>
      <div className="text-dark-200 text-sm mt-1">A: {a}</div>
    </div>
  )
}
