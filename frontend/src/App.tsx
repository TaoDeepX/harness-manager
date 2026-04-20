import { Routes, Route, NavLink } from 'react-router-dom'
import {
  LayoutDashboard, MonitorCheck, Settings, Server,
  Download, FileText, RefreshCw
} from 'lucide-react'
import Dashboard from './pages/Dashboard'
import EnvCheck from './pages/EnvCheck'
import Config from './pages/Config'
import Services from './pages/Services'
import InstallWizard from './pages/InstallWizard'
import Docs from './pages/Docs'
import Updates from './pages/Updates'

const NAV = [
  { to: '/', icon: LayoutDashboard, label: '仪表盘' },
  { to: '/env', icon: MonitorCheck, label: '环境检查' },
  { to: '/install', icon: Download, label: '安装向导' },
  { to: '/config', icon: Settings, label: '配置中心' },
  { to: '/services', icon: Server, label: '服务管理' },
  { to: '/docs', icon: FileText, label: '文档中心' },
  { to: '/updates', icon: RefreshCw, label: '更新检查' },
]

export default function App() {
  return (
    <div className="flex h-screen bg-dark-800">
      {/* Sidebar */}
      <aside className="w-56 bg-dark-900 border-r border-dark-600 flex flex-col">
        <div className="p-4 border-b border-dark-600">
          <h1 className="text-lg font-bold text-accent-light flex items-center gap-2">
            <span className="text-2xl">⚡</span>
            Harness Manager
          </h1>
          <p className="text-xs text-dark-200 mt-1">OpenHarness 管理工具</p>
        </div>
        <nav className="flex-1 py-2">
          {NAV.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-2.5 mx-2 rounded-lg text-sm transition-colors ${
                  isActive
                    ? 'bg-accent/15 text-accent-light font-medium'
                    : 'text-dark-200 hover:bg-dark-700 hover:text-gray-100'
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="p-3 border-t border-dark-600 text-xs text-dark-300 text-center">
          v1.0.0
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-auto">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/env" element={<EnvCheck />} />
          <Route path="/install" element={<InstallWizard />} />
          <Route path="/config" element={<Config />} />
          <Route path="/services" element={<Services />} />
          <Route path="/docs" element={<Docs />} />
          <Route path="/updates" element={<Updates />} />
        </Routes>
      </main>
    </div>
  )
}
