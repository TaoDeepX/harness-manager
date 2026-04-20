import { useEffect, useState, useRef } from 'react'
import { Play, Square, RefreshCw, Terminal } from 'lucide-react'
import { api, ServicesStatus } from '../api'

const SERVICE_MAP: Record<string, { label: string; port: string; desc: string }> = {
  backend: { label: 'OpenHarness 后端', port: '8080', desc: 'oh web --port 8080' },
  frontend: { label: 'OpenHarness 前端', port: '3000', desc: 'npm run dev' },
  ollama: { label: 'Ollama', port: '11434', desc: 'ollama serve' },
}

export default function Services() {
  const [status, setStatus] = useState<ServicesStatus | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeLog, setActiveLog] = useState<string | null>(null)
  const [logs, setLogs] = useState<string[]>([])
  const logRef = useRef<HTMLDivElement>(null)

  useEffect(() => { load() }, [])
  useEffect(() => {
    if (activeLog) {
      const interval = setInterval(async () => {
        const res = await api.logs(activeLog)
        setLogs(res.logs)
        if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight
      }, 2000)
      return () => clearInterval(interval)
    }
  }, [activeLog])

  async function load() {
    setLoading(true)
    try {
      setStatus(await api.servicesStatus())
    } catch (e) { console.error(e) }
    setLoading(false)
  }

  async function toggle(key: string, running: boolean) {
    if (key === 'backend') {
      running ? await api.stopBackend() : await api.startBackend({ port: 8080 })
    } else if (key === 'frontend') {
      running ? await api.stopFrontend() : await api.startFrontend({})
    } else if (key === 'ollama') {
      running ? await api.stopOllama() : await api.startOllama()
    }
    await load()
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">服务管理</h2>
          <p className="text-dark-200 text-sm mt-1">启动、停止和监控各项服务</p>
        </div>
        <button onClick={load} className="flex items-center gap-2 px-4 py-2 bg-dark-600 hover:bg-dark-500 rounded-lg text-sm transition-colors">
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          刷新
        </button>
      </div>

      {/* Service Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {Object.entries(SERVICE_MAP).map(([key, info]) => {
          const svc = status?.services.find(s => s.name.includes(info.label.split(' ')[0]))
          const portUp = status?.ports[info.port] || false
          const running = svc?.running || portUp

          return (
            <div key={key} className={`bg-dark-700 rounded-xl p-5 border ${running ? 'border-success/30' : 'border-dark-600'}`}>
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold">{info.label}</h3>
                <div className={`w-3 h-3 rounded-full ${running ? 'bg-success animate-pulse' : 'bg-dark-400'}`} />
              </div>
              <div className="text-xs text-dark-300 mb-1">端口: {info.port}</div>
              <div className="text-xs text-dark-300 font-mono mb-4">{info.desc}</div>
              <div className="flex gap-2">
                <button
                  onClick={() => toggle(key, running)}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm transition-colors ${
                    running
                      ? 'bg-danger/15 text-danger hover:bg-danger/25'
                      : 'bg-success/15 text-success hover:bg-success/25'
                  }`}
                >
                  {running ? <><Square size={14} /> 停止</> : <><Play size={14} /> 启动</>}
                </button>
                <button
                  onClick={() => { setActiveLog(activeLog === key ? null : key); setLogs([]) }}
                  className={`px-3 py-2 rounded-lg text-sm transition-colors ${
                    activeLog === key ? 'bg-accent/15 text-accent-light' : 'bg-dark-600 hover:bg-dark-500'
                  }`}
                >
                  <Terminal size={14} />
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {/* Log Viewer */}
      {activeLog && (
        <div className="bg-dark-900 rounded-xl border border-dark-600">
          <div className="flex items-center justify-between px-4 py-2 border-b border-dark-600">
            <span className="text-sm font-medium">日志 · {SERVICE_MAP[activeLog]?.label}</span>
            <button onClick={() => setActiveLog(null)} className="text-dark-300 hover:text-gray-100 text-sm">
              关闭
            </button>
          </div>
          <div ref={logRef} className="p-4 h-64 overflow-auto font-mono text-xs text-dark-200 space-y-0.5">
            {logs.length === 0 ? (
              <div className="text-dark-400">暂无日志</div>
            ) : (
              logs.map((line, i) => <div key={i}>{line}</div>)
            )}
          </div>
        </div>
      )}
    </div>
  )
}
