import { useEffect, useState } from 'react'
import { CheckCircle, XCircle, RefreshCw, ExternalLink } from 'lucide-react'
import { api, EnvItem } from '../api'

export default function EnvCheck() {
  const [items, setItems] = useState<EnvItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { load() }, [])

  async function load() {
    setLoading(true)
    try {
      const res = await api.envCheck()
      setItems(res.items)
    } catch (e) {
      console.error(e)
    }
    setLoading(false)
  }

  const installed = items.filter(i => i.installed).length

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">环境检查</h2>
          <p className="text-dark-200 text-sm mt-1">
            检测系统中必要的软件和工具是否已安装
          </p>
        </div>
        <button
          onClick={load}
          className="flex items-center gap-2 px-4 py-2 bg-dark-600 hover:bg-dark-500 rounded-lg text-sm transition-colors"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          重新检测
        </button>
      </div>

      {/* Summary */}
      <div className="bg-dark-700 rounded-xl p-4 flex items-center gap-4">
        <div className={`text-4xl font-bold ${installed === items.length ? 'text-success' : 'text-warning'}`}>
          {installed}/{items.length}
        </div>
        <div>
          <div className="font-medium">
            {installed === items.length ? '所有环境组件已就绪！' : '部分组件缺失，请按提示安装'}
          </div>
          <div className="text-sm text-dark-200">
            已安装 {installed} 项，共 {items.length} 项
          </div>
        </div>
      </div>

      {/* Detail List */}
      <div className="space-y-3">
        {items.map(item => (
          <div
            key={item.name}
            className={`bg-dark-700 rounded-xl p-4 flex items-center gap-4 border ${
              item.installed ? 'border-success/20' : 'border-danger/20'
            }`}
          >
            <div className="flex-shrink-0">
              {item.installed ? (
                <CheckCircle size={28} className="text-success" />
              ) : (
                <XCircle size={28} className="text-danger" />
              )}
            </div>
            <div className="flex-1">
              <div className="font-medium text-lg">{item.name}</div>
              <div className="text-sm text-dark-200 mt-1">
                {item.installed ? (
                  <span>已安装 · 版本 <span className="text-success font-mono">{item.version}</span></span>
                ) : (
                  <span className="text-danger">未安装</span>
                )}
              </div>
              <div className="text-xs text-dark-300 mt-1">要求: {item.required}</div>
            </div>
            {!item.installed && item.help && (
              <a
                href={item.help.startsWith('http') ? item.help : undefined}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 px-3 py-1.5 bg-accent/15 text-accent-light rounded-lg text-sm hover:bg-accent/25 transition-colors"
              >
                {item.help.startsWith('http') ? (
                  <>
                    <ExternalLink size={14} />
                    安装指引
                  </>
                ) : (
                  <span>{item.help}</span>
                )}
              </a>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
