import { useEffect, useState } from 'react'
import { RefreshCw, Check, Play, Plus, Wifi, WifiOff, ExternalLink } from 'lucide-react'
import { api, Provider, OllamaModel } from '../api'

export default function Config() {
  const [providers, setProviders] = useState<Provider[]>([])
  const [current, setCurrent] = useState<string | null>(null)
  const [models, setModels] = useState<OllamaModel[]>([])
  const [loading, setLoading] = useState(true)
  const [testing, setTesting] = useState(false)
  const [testResult, setTestResult] = useState<{ ok: boolean; msg: string } | null>(null)
  const [showAdd, setShowAdd] = useState(false)
  const [form, setForm] = useState({ name: '', base_url: 'http://localhost:11434/v1', api_key: 'ollama', model: '' })
  const [selectedModel, setSelectedModel] = useState<string | null>(null)

  useEffect(() => { load() }, [])

  async function load() {
    setLoading(true)
    try {
      const [pRes, mRes] = await Promise.all([api.providers(), api.ollamaModels()])
      setProviders(pRes.providers)
      setCurrent(pRes.current)
      setModels(mRes.models)
    } catch (e) { console.error(e) }
    setLoading(false)
  }

  async function switchProvider(name: string) {
    await api.useProvider(name)
    await load()
  }

  async function testOllama() {
    setTesting(true)
    setTestResult(null)
    try {
      const res = await api.testConnection({ name: 'test', base_url: 'http://localhost:11434/v1' })
      setTestResult({ ok: res.success, msg: res.message })
    } catch (e) {
      setTestResult({ ok: false, msg: '连接失败' })
    }
    setTesting(false)
  }

  async function addProvider() {
    const res = await api.addProvider({
      name: form.name,
      provider: 'openai',
      api_format: 'openai',
      base_url: form.base_url,
      api_key: form.api_key,
      model: form.model,
    })
    if (res.success) {
      setShowAdd(false)
      await load()
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">配置中心</h2>
          <p className="text-dark-200 text-sm mt-1">管理 Provider 和模型配置</p>
        </div>
        <div className="flex gap-2">
          <button onClick={testOllama} className="flex items-center gap-2 px-4 py-2 bg-dark-600 hover:bg-dark-500 rounded-lg text-sm transition-colors">
            {testing ? <RefreshCw size={16} className="animate-spin" /> : <Wifi size={16} />}
            测试 Ollama 连接
          </button>
          <button onClick={load} className="flex items-center gap-2 px-4 py-2 bg-dark-600 hover:bg-dark-500 rounded-lg text-sm transition-colors">
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            刷新
          </button>
        </div>
      </div>

      {testResult && (
        <div className={`p-3 rounded-lg text-sm flex items-center gap-2 ${testResult.ok ? 'bg-success/15 text-success' : 'bg-danger/15 text-danger'}`}>
          {testResult.ok ? <Wifi size={16} /> : <WifiOff size={16} />}
          {testResult.msg}
        </div>
      )}

      {/* Selected Model Banner */}
      {selectedModel && (
        <div className="p-3 rounded-lg text-sm flex items-center gap-2 bg-accent/15 text-accent-light">
          <Check size={16} />
          当前已选模型：<span className="font-mono font-bold">{selectedModel}</span>
        </div>
      )}

      {/* Ollama Models */}
      <div className="bg-dark-700 rounded-xl p-5">
        <h3 className="font-semibold text-lg mb-4">Ollama 本地模型</h3>
        {models.length === 0 ? (
          <p className="text-dark-300 text-sm">未检测到 Ollama 模型，请确保 Ollama 正在运行</p>
        ) : (
          <div className="space-y-2">
            {models.map(m => (
              <div key={m.name} className={`flex items-center justify-between p-3 rounded-lg border transition-colors ${
                selectedModel === m.name ? 'bg-accent/10 border-accent/30' : 'bg-dark-600 border-transparent'
              }`}>
                <div className="flex items-center gap-2">
                  {selectedModel === m.name && <Check size={16} className="text-accent-light" />}
                  <div>
                    <div className="font-mono text-sm">{m.name}</div>
                    <div className="text-xs text-dark-300">{m.size}</div>
                  </div>
                </div>
                <button
                  onClick={() => { setSelectedModel(m.name); setForm(f => ({ ...f, model: m.name })) }}
                  className={`text-xs px-3 py-1 rounded transition-colors ${
                    selectedModel === m.name
                      ? 'bg-success/15 text-success'
                      : 'bg-accent/15 text-accent-light hover:bg-accent/25'
                  }`}
                >
                  {selectedModel === m.name ? '已选择 ✓' : '选择'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Providers */}
      <div className="bg-dark-700 rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-lg">Provider 列表</h3>
          <button onClick={() => setShowAdd(!showAdd)} className="flex items-center gap-1 px-3 py-1.5 bg-accent/15 text-accent-light rounded-lg text-sm hover:bg-accent/25 transition-colors">
            <Plus size={14} />
            添加 Provider
          </button>
        </div>

        {showAdd && (
          <div className="mb-4 p-4 bg-dark-600 rounded-lg space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="名称 (如: ollama-local)" className="bg-dark-500 rounded-lg px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-accent" />
              <input value={form.base_url} onChange={e => setForm(f => ({ ...f, base_url: e.target.value }))} placeholder="Base URL" className="bg-dark-500 rounded-lg px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-accent" />
              <input value={form.api_key} onChange={e => setForm(f => ({ ...f, api_key: e.target.value }))} placeholder="API Key" className="bg-dark-500 rounded-lg px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-accent" />
              <input value={form.model} onChange={e => setForm(f => ({ ...f, model: e.target.value }))} placeholder="模型名称" className="bg-dark-500 rounded-lg px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-accent" />
            </div>
            <button onClick={addProvider} className="px-4 py-2 bg-accent hover:bg-accent-hover text-white rounded-lg text-sm transition-colors">
              确认添加
            </button>
          </div>
        )}

        <div className="space-y-2">
          {providers.map(p => (
            <div key={p.name} className={`flex items-center justify-between p-3 rounded-lg border ${p.active ? 'bg-accent/10 border-accent/30' : 'bg-dark-600 border-transparent'}`}>
              <div className="flex items-center gap-3">
                {p.active && <Check size={16} className="text-accent-light" />}
                <div>
                  <div className="font-medium text-sm">{p.name}</div>
                  <div className="text-xs text-dark-300">{p.description} · {p.details}</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`text-xs px-2 py-0.5 rounded ${p.status === 'ready' ? 'bg-success/15 text-success' : 'bg-warning/15 text-warning'}`}>
                  {p.status === 'ready' ? '就绪' : '未配置'}
                </span>
                {!p.active && (
                  <button onClick={() => switchProvider(p.name)} className="text-xs px-3 py-1 bg-dark-500 hover:bg-dark-400 rounded transition-colors">
                    切换
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Supported Providers Guide */}
      <div className="bg-dark-700 rounded-xl p-5">
        <h3 className="font-semibold text-lg mb-2">支持的模型服务商</h3>
        <p className="text-dark-300 text-sm mb-4">点击「获取 API Key」注册后，回到上方「添加 Provider」填入信息即可使用</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {SUPPORTED_PROVIDERS.map(sp => (
            <div key={sp.name} className="flex items-center justify-between p-3 bg-dark-600 rounded-lg">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">{sp.name}</span>
                  {sp.free && <span className="text-[10px] px-1.5 py-0.5 bg-success/15 text-success rounded">有免费额度</span>}
                  {sp.local && <span className="text-[10px] px-1.5 py-0.5 bg-accent/15 text-accent-light rounded">本地运行</span>}
                </div>
                <div className="text-xs text-dark-300 mt-0.5">{sp.models}</div>
                <div className="text-xs text-dark-400 mt-0.5">
                  Base URL: <code className="text-dark-200">{sp.baseUrl}</code>
                </div>
              </div>
              <div className="flex flex-col gap-1.5 ml-3">
                <a
                  href={sp.apiLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 px-3 py-1 bg-accent/15 text-accent-light rounded text-xs hover:bg-accent/25 transition-colors whitespace-nowrap"
                >
                  <ExternalLink size={12} />
                  获取 API Key
                </a>
                {!sp.local && (
                  <button
                    onClick={() => {
                      setForm(f => ({ ...f, name: sp.name.split(' ')[0].toLowerCase().replace(/[（(]/g, ''), base_url: sp.baseUrl, model: '' }))
                      setShowAdd(true)
                    }}
                    className="flex items-center gap-1 px-3 py-1 bg-dark-500 text-dark-100 rounded text-xs hover:bg-dark-400 transition-colors whitespace-nowrap"
                  >
                    <Plus size={12} />
                    一键填入
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

const SUPPORTED_PROVIDERS = [
  {
    name: 'Ollama（本地）',
    models: 'Qwen、Llama、DeepSeek、Mistral 等所有 Ollama 模型',
    baseUrl: 'http://localhost:11434/v1',
    apiLink: 'https://ollama.com/library',
    free: true,
    local: true,
  },
  {
    name: 'Anthropic (Claude)',
    models: 'Claude 4 Sonnet, Claude 3.5 Sonnet, Claude 3 Opus/Haiku',
    baseUrl: 'https://api.anthropic.com',
    apiLink: 'https://console.anthropic.com/settings/keys',
    free: false,
    local: false,
  },
  {
    name: 'OpenAI',
    models: 'GPT-4o, GPT-4 Turbo, GPT-3.5 Turbo, o1, o3',
    baseUrl: 'https://api.openai.com/v1',
    apiLink: 'https://platform.openai.com/api-keys',
    free: false,
    local: false,
  },
  {
    name: 'Google Gemini',
    models: 'Gemini 2.5 Pro/Flash, Gemini 1.5 Pro/Flash',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
    apiLink: 'https://aistudio.google.com/apikey',
    free: true,
    local: false,
  },
  {
    name: 'DeepSeek',
    models: 'DeepSeek-V3, DeepSeek-R1, DeepSeek-Coder',
    baseUrl: 'https://api.deepseek.com/v1',
    apiLink: 'https://platform.deepseek.com/api_keys',
    free: true,
    local: false,
  },
  {
    name: 'OpenRouter',
    models: '聚合平台：Claude/GPT/Gemini/Llama/Mistral 等 200+ 模型',
    baseUrl: 'https://openrouter.ai/api/v1',
    apiLink: 'https://openrouter.ai/keys',
    free: true,
    local: false,
  },
  {
    name: 'Groq',
    models: 'Llama 3.3 70B, Mixtral, Gemma2（超快推理）',
    baseUrl: 'https://api.groq.com/openai/v1',
    apiLink: 'https://console.groq.com/keys',
    free: true,
    local: false,
  },
  {
    name: '硅基流动 SiliconFlow',
    models: 'Qwen、DeepSeek、GLM、Llama 等国产+开源模型',
    baseUrl: 'https://api.siliconflow.cn/v1',
    apiLink: 'https://cloud.siliconflow.cn/account/ak',
    free: true,
    local: false,
  },
  {
    name: '智谱 AI (GLM)',
    models: 'GLM-4, GLM-4-Plus, GLM-4V (多模态)',
    baseUrl: 'https://open.bigmodel.cn/api/paas/v4',
    apiLink: 'https://open.bigmodel.cn/usercenter/apikeys',
    free: true,
    local: false,
  },
  {
    name: '月之暗面 Moonshot (Kimi)',
    models: 'Moonshot-v1-8k/32k/128k',
    baseUrl: 'https://api.moonshot.cn/v1',
    apiLink: 'https://platform.moonshot.cn/console/api-keys',
    free: true,
    local: false,
  },
  {
    name: '阿里云百炼 DashScope',
    models: 'Qwen-Max, Qwen-Plus, Qwen-Turbo, Qwen-VL',
    baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    apiLink: 'https://bailian.console.aliyun.com/?apiKey=1',
    free: true,
    local: false,
  },
  {
    name: 'GitHub Models',
    models: 'GPT-4o, Llama, Mistral 等（GitHub 账号免费用）',
    baseUrl: 'https://models.inference.ai.azure.com',
    apiLink: 'https://github.com/settings/tokens',
    free: true,
    local: false,
  },
]
