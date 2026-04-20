import { useEffect, useState } from 'react'
import { RefreshCw, ArrowUpCircle, CheckCircle } from 'lucide-react'
import { api, UpdateInfo } from '../api'

export default function Updates() {
  const [info, setInfo] = useState<UpdateInfo | null>(null)
  const [loading, setLoading] = useState(true)
  const [upgrading, setUpgrading] = useState(false)
  const [upgradeResult, setUpgradeResult] = useState<string | null>(null)

  useEffect(() => { load() }, [])

  async function load() {
    setLoading(true)
    try {
      setInfo(await api.checkUpdates())
    } catch (e) { console.error(e) }
    setLoading(false)
  }

  async function doUpgrade() {
    setUpgrading(true)
    setUpgradeResult(null)
    try {
      const res = await api.upgrade()
      setUpgradeResult(res.success ? '更新成功！请重启 Harness Manager 使更新生效。' : `更新失败: ${res.error}`)
      if (res.success) await load()
    } catch (e: any) {
      setUpgradeResult(`更新出错: ${e.message}`)
    }
    setUpgrading(false)
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">更新检查</h2>
          <p className="text-dark-200 text-sm mt-1">检查 OpenHarness 是否有新版本</p>
        </div>
        <button onClick={load} className="flex items-center gap-2 px-4 py-2 bg-dark-600 hover:bg-dark-500 rounded-lg text-sm transition-colors">
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          重新检查
        </button>
      </div>

      {info && (
        <div className="bg-dark-700 rounded-xl p-6">
          <div className="grid grid-cols-2 gap-6 mb-6">
            <div className="p-4 bg-dark-600 rounded-lg">
              <div className="text-sm text-dark-300 mb-1">本地版本</div>
              <div className="text-2xl font-bold font-mono">{info.local_version || '未安装'}</div>
            </div>
            <div className="p-4 bg-dark-600 rounded-lg">
              <div className="text-sm text-dark-300 mb-1">最新版本</div>
              <div className="text-2xl font-bold font-mono">{info.latest_version || '无法获取'}</div>
            </div>
          </div>

          {info.has_update ? (
            <div className="flex items-center justify-between p-4 bg-accent/10 border border-accent/30 rounded-lg">
              <div className="flex items-center gap-3">
                <ArrowUpCircle size={24} className="text-accent-light" />
                <div>
                  <div className="font-medium">有新版本可用！</div>
                  <div className="text-sm text-dark-200">{info.local_version} → {info.latest_version}</div>
                </div>
              </div>
              <button
                onClick={doUpgrade}
                disabled={upgrading}
                className="flex items-center gap-2 px-5 py-2 bg-accent hover:bg-accent-hover text-white rounded-lg transition-colors disabled:opacity-50"
              >
                {upgrading ? <RefreshCw size={16} className="animate-spin" /> : <ArrowUpCircle size={16} />}
                {upgrading ? '更新中...' : '一键更新'}
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3 p-4 bg-success/10 border border-success/30 rounded-lg">
              <CheckCircle size={24} className="text-success" />
              <div>
                <div className="font-medium text-success">已是最新版本</div>
                <div className="text-sm text-dark-200">当前版本 {info.local_version} 是最新的</div>
              </div>
            </div>
          )}
        </div>
      )}

      {upgradeResult && (
        <div className={`p-3 rounded-lg text-sm ${upgradeResult.includes('成功') ? 'bg-success/15 text-success' : 'bg-danger/15 text-danger'}`}>
          {upgradeResult}
        </div>
      )}
    </div>
  )
}
