import { useState } from 'react'
import { Download, CheckCircle, Loader, AlertTriangle } from 'lucide-react'
import { api } from '../api'

type Step = 'method' | 'installing' | 'gui' | 'verify' | 'done'

export default function InstallWizard() {
  const [step, setStep] = useState<Step>('method')
  const [method, setMethod] = useState<'pip' | 'source'>('pip')
  const [log, setLog] = useState('')
  const [error, setError] = useState('')

  async function doInstall() {
    setStep('installing')
    setLog('正在安装 OpenHarness...')
    setError('')
    try {
      const res = await api.installOH(method, true)
      if (res.success) {
        setLog('OpenHarness 安装成功！正在安装 GUI 依赖...')
        setStep('gui')
        const guiRes = await api.installGuiDeps()
        if (guiRes.success) {
          setLog('GUI 依赖安装成功！')
          setStep('verify')
          const vRes = await api.verifyInstall()
          setLog(`验证完成：OpenHarness ${vRes.openharness?.version || '未知版本'}`)
          setStep('done')
        } else {
          setError(`GUI 依赖安装失败: ${guiRes.error || guiRes.output}`)
        }
      } else {
        setError(`安装失败: ${res.error || res.output}`)
      }
    } catch (e: any) {
      setError(`安装出错: ${e.message}`)
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h2 className="text-2xl font-bold">安装向导</h2>
        <p className="text-dark-200 text-sm mt-1">一步步安装 OpenHarness 及其 GUI</p>
      </div>

      {/* Progress */}
      <div className="flex items-center gap-2">
        {(['method', 'installing', 'gui', 'verify', 'done'] as Step[]).map((s, i) => {
          const labels = ['选择方式', '安装中', 'GUI 依赖', '验证', '完成']
          const isActive = s === step
          const isPast = ['method', 'installing', 'gui', 'verify', 'done'].indexOf(step) > i
          return (
            <div key={s} className="flex items-center gap-2">
              {i > 0 && <div className={`w-8 h-0.5 ${isPast ? 'bg-success' : 'bg-dark-500'}`} />}
              <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${
                isActive ? 'bg-accent/20 text-accent-light' : isPast ? 'bg-success/15 text-success' : 'bg-dark-600 text-dark-300'
              }`}>
                {isPast && <CheckCircle size={12} />}
                {labels[i]}
              </div>
            </div>
          )
        })}
      </div>

      {/* Step: Method Selection */}
      {step === 'method' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => setMethod('pip')}
              className={`p-5 rounded-xl border text-left transition-colors ${
                method === 'pip' ? 'border-accent bg-accent/10' : 'border-dark-600 bg-dark-700 hover:border-dark-400'
              }`}
            >
              <div className="font-semibold mb-1">pip 安装（推荐）</div>
              <div className="text-xs text-dark-200">从 PyPI 安装最新稳定版，简单快捷</div>
              <code className="block mt-2 text-xs text-accent-light">pip install openharness-ai</code>
            </button>
            <button
              onClick={() => setMethod('source')}
              className={`p-5 rounded-xl border text-left transition-colors ${
                method === 'source' ? 'border-accent bg-accent/10' : 'border-dark-600 bg-dark-700 hover:border-dark-400'
              }`}
            >
              <div className="font-semibold mb-1">源码安装</div>
              <div className="text-xs text-dark-200">从 GitHub 克隆完整源码，含 GUI</div>
              <code className="block mt-2 text-xs text-accent-light">git clone + pip install</code>
            </button>
          </div>
          <button
            onClick={doInstall}
            className="flex items-center gap-2 px-6 py-3 bg-accent hover:bg-accent-hover text-white rounded-lg transition-colors font-medium"
          >
            <Download size={18} />
            开始安装
          </button>
        </div>
      )}

      {/* Step: Installing / GUI / Verify */}
      {(step === 'installing' || step === 'gui' || step === 'verify') && (
        <div className="bg-dark-700 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <Loader size={20} className="animate-spin text-accent-light" />
            <span className="font-medium">{log}</span>
          </div>
          {error && (
            <div className="flex items-center gap-2 p-3 bg-danger/15 text-danger rounded-lg text-sm">
              <AlertTriangle size={16} />
              {error}
            </div>
          )}
        </div>
      )}

      {/* Step: Done */}
      {step === 'done' && (
        <div className="bg-success/10 border border-success/30 rounded-xl p-6 text-center">
          <CheckCircle size={48} className="text-success mx-auto mb-3" />
          <h3 className="text-xl font-bold mb-2">安装完成！</h3>
          <p className="text-dark-200 text-sm">{log}</p>
          <p className="text-dark-300 text-xs mt-2">现在可以前往「配置中心」配置模型，然后在「服务管理」启动服务</p>
        </div>
      )}
    </div>
  )
}
