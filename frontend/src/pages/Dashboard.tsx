import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  MonitorCheck, Settings, Server, Download, RefreshCw,
  CheckCircle, XCircle, AlertTriangle, Cpu, HardDrive, Zap, MessageSquare, Loader
} from 'lucide-react'
import { api, EnvItem, SystemInfo, ServicesStatus } from '../api'

export default function Dashboard() {
  const navigate = useNavigate()
  const [env, setEnv] = useState<EnvItem[]>([])
  const [sys, setSys] = useState<SystemInfo | null>(null)
  const [services, setServices] = useState<ServicesStatus | null>(null)
  const [loading, setLoading] = useState(true)
  const [launching, setLaunching] = useState(false)
  const [launchMsg, setLaunchMsg] = useState('')

  useEffect(() => {
    load()
  }, [])

  async function load() {
    setLoading(true)
    try {
      const [envRes, sysRes, svcRes] = await Promise.all([
        api.envCheck(),
        api.systemInfo(),
        api.servicesStatus(),
      ])
      setEnv(envRes.items)
      setSys(sysRes)
      setServices(svcRes)
    } catch (e) {
      console.error(e)
    }
    setLoading(false)
  }

  const installed = env.filter(i => i.installed).length
  const total = env.length

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">仪表盘</h2>
          <p className="text-dark-200 text-sm mt-1">OpenHarness 环境概览</p>
        </div>
        <button
          onClick={load}
          className="flex items-center gap-2 px-4 py-2 bg-dark-600 hover:bg-dark-500 rounded-lg text-sm transition-colors"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          刷新
        </button>
      </div>

      {/* System Info */}
      {sys && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card icon={<Cpu size={20} />} title="操作系统" value={sys.os} sub={sys.arch} />
          <Card
            icon={<HardDrive size={20} />}
            title="内存"
            value={`${sys.ram_used_gb} / ${sys.ram_total_gb} GB`}
            sub={`使用率 ${sys.ram_percent}%`}
            color={sys.ram_percent > 85 ? 'danger' : sys.ram_percent > 70 ? 'warning' : 'success'}
          />
          <Card
            icon={<Zap size={20} />}
            title="环境状态"
            value={`${installed} / ${total} 已就绪`}
            sub={installed === total ? '所有组件已安装' : '部分组件缺失'}
            color={installed === total ? 'success' : 'warning'}
          />
        </div>
      )}

      {/* Environment Quick View */}
      <div className="bg-dark-700 rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-lg">环境检查</h3>
          <button
            onClick={() => navigate('/env')}
            className="text-accent-light text-sm hover:underline"
          >
            查看详情 →
          </button>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
          {env.map(item => (
            <div
              key={item.name}
              className={`flex flex-col items-center gap-2 p-3 rounded-lg ${
                item.installed ? 'bg-success/10' : 'bg-danger/10'
              }`}
            >
              {item.installed ? (
                <CheckCircle size={24} className="text-success" />
              ) : (
                <XCircle size={24} className="text-danger" />
              )}
              <span className="text-xs font-medium">{item.name}</span>
              <span className="text-[10px] text-dark-200">
                {item.version || '未安装'}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Services Status */}
      {services && (
        <div className="bg-dark-700 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-lg">端口状态</h3>
            <button
              onClick={() => navigate('/services')}
              className="text-accent-light text-sm hover:underline"
            >
              管理服务 →
            </button>
          </div>
          <div className="grid grid-cols-3 gap-4">
            {Object.entries(services.ports).map(([port, inUse]) => (
              <div key={port} className="flex items-center gap-3 p-3 bg-dark-600 rounded-lg">
                <div className={`w-3 h-3 rounded-full ${inUse ? 'bg-success' : 'bg-dark-400'}`} />
                <div>
                  <div className="text-sm font-medium">端口 {port}</div>
                  <div className="text-xs text-dark-200">
                    {port === '8080' && 'OpenHarness 后端'}
                    {port === '3000' && 'OpenHarness 前端'}
                    {port === '11434' && 'Ollama'}
                    {' · '}
                    {inUse ? '运行中' : '未占用'}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Launch OpenHarness */}
      <div className="bg-gradient-to-r from-accent/20 to-accent/5 rounded-xl p-6 border border-accent/30">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold flex items-center gap-2">
              <MessageSquare size={24} className="text-accent-light" />
              启动 OpenHarness 对话
            </h3>
            <p className="text-dark-200 text-sm mt-1">一键启动后端和前端，自动打开对话窗口</p>
            {launchMsg && <p className="text-sm mt-2 text-accent-light">{launchMsg}</p>}
          </div>
          <button
            onClick={async () => {
              setLaunching(true); setLaunchMsg('正在启动...')
              try {
                const res = await api.launch({ port: 8080, cwd: 'D:/\u9879\u76ee\u76f8\u5173/Harness' })
                setLaunchMsg(res.message || '已启动')
              } catch (e: any) { setLaunchMsg('启动失败: ' + e.message) }
              setLaunching(false)
            }}
            disabled={launching}
            className="flex items-center gap-2 px-6 py-3 bg-accent hover:bg-accent-hover text-white rounded-xl font-medium text-lg transition-colors disabled:opacity-50"
          >
            {launching ? <Loader size={20} className="animate-spin" /> : <MessageSquare size={20} />}
            {launching ? '启动中...' : '开始对话'}
          </button>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <QuickAction icon={<MonitorCheck size={20} />} label="环境检查" onClick={() => navigate('/env')} />
        <QuickAction icon={<Download size={20} />} label="安装向导" onClick={() => navigate('/install')} />
        <QuickAction icon={<Settings size={20} />} label="配置中心" onClick={() => navigate('/config')} />
        <QuickAction icon={<Server size={20} />} label="服务管理" onClick={() => navigate('/services')} />
      </div>
    </div>
  )
}

function Card({ icon, title, value, sub, color = 'default' }: {
  icon: React.ReactNode; title: string; value: string; sub: string; color?: string
}) {
  const border = color === 'success' ? 'border-success/30' : color === 'danger' ? 'border-danger/30' : color === 'warning' ? 'border-warning/30' : 'border-dark-600'
  return (
    <div className={`bg-dark-700 rounded-xl p-4 border ${border}`}>
      <div className="flex items-center gap-2 text-dark-200 mb-2">
        {icon}
        <span className="text-sm">{title}</span>
      </div>
      <div className="text-lg font-bold">{value}</div>
      <div className="text-xs text-dark-300 mt-1">{sub}</div>
    </div>
  )
}

function QuickAction({ icon, label, onClick }: {
  icon: React.ReactNode; label: string; onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className="flex flex-col items-center gap-2 p-4 bg-dark-700 hover:bg-dark-600 rounded-xl transition-colors border border-dark-600 hover:border-accent/30"
    >
      <div className="text-accent-light">{icon}</div>
      <span className="text-sm">{label}</span>
    </button>
  )
}
