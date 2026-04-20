const BASE = '/api'

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json()
}

export const api = {
  health: () => request<{ status: string }>('/health'),

  envCheck: () => request<{ items: EnvItem[]; all_ok: boolean }>('/env/check'),
  systemInfo: () => request<SystemInfo>('/env/system'),

  providers: () => request<{ providers: Provider[]; current: string | null }>('/config/providers'),
  ollamaModels: () => request<{ models: OllamaModel[] }>('/config/ollama-models'),
  addProvider: (cfg: ProviderConfig) => request<ApiResult>('/config/provider/add', { method: 'POST', body: JSON.stringify(cfg) }),
  useProvider: (name: string) => request<ApiResult>(`/config/provider/use/${name}`, { method: 'POST' }),
  testConnection: (cfg: ProviderConfig) => request<{ success: boolean; message: string }>('/config/provider/test', { method: 'POST', body: JSON.stringify(cfg) }),

  servicesStatus: () => request<ServicesStatus>('/services/status'),
  startBackend: (req: StartReq) => request<ApiResult>('/services/backend/start', { method: 'POST', body: JSON.stringify(req) }),
  stopBackend: () => request<ApiResult>('/services/backend/stop', { method: 'POST' }),
  startFrontend: (req: StartReq) => request<ApiResult>('/services/frontend/start', { method: 'POST', body: JSON.stringify(req) }),
  stopFrontend: () => request<ApiResult>('/services/frontend/stop', { method: 'POST' }),
  startOllama: () => request<ApiResult>('/services/ollama/start', { method: 'POST' }),
  stopOllama: () => request<ApiResult>('/services/ollama/stop', { method: 'POST' }),
  logs: (service: string, n = 100) => request<{ logs: string[] }>(`/services/logs/${service}?last_n=${n}`),
  launch: (req: StartReq) => request<ApiResult>('/services/launch', { method: 'POST', body: JSON.stringify(req) }),

  installOH: (method: string, gui: boolean, dir?: string) =>
    request<ApiResult>('/install/openharness', { method: 'POST', body: JSON.stringify({ method, gui, target_dir: dir }) }),
  installGuiDeps: (dir?: string) =>
    request<ApiResult>('/install/gui-deps', { method: 'POST', body: JSON.stringify({ target_dir: dir }) }),
  verifyInstall: () => request<any>('/install/verify'),

  checkUpdates: () => request<UpdateInfo>('/updates/check'),
  upgrade: () => request<ApiResult>('/updates/upgrade', { method: 'POST' }),
}

export interface EnvItem {
  name: string
  installed: boolean
  version: string | null
  required: string
  help: string
}

export interface SystemInfo {
  os: string
  arch: string
  cpu: string
  ram_total_gb: number
  ram_used_gb: number
  ram_percent: number
}

export interface Provider {
  name: string
  description: string
  status: string
  active: boolean
  details: string
}

export interface OllamaModel {
  name: string
  size: string
  modified: string
}

export interface ProviderConfig {
  name: string
  provider?: string
  api_format?: string
  base_url?: string
  api_key?: string
  model?: string
}

export interface StartReq {
  port?: number
  model?: string
  cwd?: string
}

export interface ServicesStatus {
  services: { name: string; running: boolean; pid: number | null; log_count: number }[]
  ports: Record<string, boolean>
}

export interface UpdateInfo {
  local_version: string | null
  latest_version: string | null
  has_update: boolean
}

export interface ApiResult {
  success: boolean
  output?: string
  error?: string
  message?: string
}
