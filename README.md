# Harness Manager

OpenHarness 可视化管理工具 —— 让非技术用户也能轻松安装、配置和管理 OpenHarness。

## 功能

- **仪表盘**：系统信息总览、环境状态、服务端口、一键启动对话
- **环境检查**：自动检测 Python / Node.js / Git / Ollama / GPU / OpenHarness
- **安装向导**：分步引导安装 OpenHarness（pip 或源码）
- **配置中心**：管理 Provider、选择 Ollama 模型、12+ 模型服务商 API 快速接入
- **服务管理**：一键启停后端 / 前端 / Ollama，实时日志查看
- **文档中心**：快速上手指南、常见问题
- **更新检查**：一键检查并升级 OpenHarness

## 快速开始

### Windows

```bash
# 方式 1：直接运行 exe（无需安装任何依赖）
双击 HarnessManager.exe

# 方式 2：源码运行
cd harness-manager
pip install -r requirements.txt
cd frontend && npm install && cd ..
python start.py
# 浏览器访问 http://localhost:9800
```

### macOS / Linux

```bash
git clone https://github.com/TaoDeepX/harness-manager.git
cd harness-manager

# 安装后端依赖
pip3 install -r requirements.txt

# 安装前端依赖并构建
cd frontend && npm install && cd ..

# 启动
python3 start.py
# 浏览器访问 http://localhost:9800
```

**macOS 快捷启动：**

```bash
chmod +x start.sh
./start.sh
```

## 技术栈

| 层 | 技术 |
|---|------|
| 后端 | Python 3.10+ · FastAPI · Uvicorn |
| 前端 | React 18 · TypeScript · Vite · TailwindCSS |
| 图标 | lucide-react |
| 打包 | PyInstaller (Windows exe) |

## 项目结构

```
harness-manager/
├── backend/              # FastAPI 后端
│   ├── main.py           # 应用入口
│   ├── routes/           # API 路由
│   │   ├── env_check.py  # 环境检查
│   │   ├── config.py     # 配置管理
│   │   ├── services.py   # 服务管理
│   │   ├── install.py    # 安装向导
│   │   └── updates.py    # 更新检查
│   └── utils/            # 工具函数
│       ├── system.py     # 系统检测
│       └── process.py    # 进程管理
├── frontend/             # React 前端
│   ├── src/
│   │   ├── App.tsx       # 主应用
│   │   ├── api.ts        # API 封装
│   │   └── pages/        # 页面组件
│   └── package.json
├── start.py              # 启动脚本
├── build.py              # exe 打包脚本
├── start.sh              # macOS/Linux 启动脚本
└── requirements.txt
```

## 支持的模型服务商

| 服务商 | 免费额度 | 获取 API Key |
|--------|---------|-------------|
| Ollama（本地） | ✅ | [ollama.com](https://ollama.com/library) |
| Anthropic (Claude) | ❌ | [console.anthropic.com](https://console.anthropic.com/settings/keys) |
| OpenAI | ❌ | [platform.openai.com](https://platform.openai.com/api-keys) |
| Google Gemini | ✅ | [aistudio.google.com](https://aistudio.google.com/apikey) |
| DeepSeek | ✅ | [platform.deepseek.com](https://platform.deepseek.com/api_keys) |
| OpenRouter | ✅ | [openrouter.ai](https://openrouter.ai/keys) |
| Groq | ✅ | [console.groq.com](https://console.groq.com/keys) |
| 硅基流动 | ✅ | [siliconflow.cn](https://cloud.siliconflow.cn/account/ak) |
| 智谱 AI (GLM) | ✅ | [open.bigmodel.cn](https://open.bigmodel.cn/usercenter/apikeys) |
| 月之暗面 (Kimi) | ✅ | [moonshot.cn](https://platform.moonshot.cn/console/api-keys) |
| 阿里云百炼 | ✅ | [bailian.console.aliyun.com](https://bailian.console.aliyun.com/?apiKey=1) |
| GitHub Models | ✅ | [github.com](https://github.com/settings/tokens) |

## License

MIT
