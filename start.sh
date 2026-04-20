#!/bin/bash
# Harness Manager - macOS/Linux 启动脚本

set -e

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$SCRIPT_DIR"

echo "🚀 Harness Manager 启动中..."

# 检查 Python
if command -v python3 &>/dev/null; then
    PY=python3
elif command -v python &>/dev/null; then
    PY=python
else
    echo "❌ 未找到 Python，请先安装 Python 3.10+"
    exit 1
fi

# 检查依赖
if ! $PY -c "import fastapi" 2>/dev/null; then
    echo "📦 安装后端依赖..."
    $PY -m pip install -r requirements.txt --quiet
fi

# 检查前端依赖
if [ ! -d "frontend/node_modules" ]; then
    echo "📦 安装前端依赖..."
    cd frontend && npm install && cd ..
fi

# 检查前端是否已构建（生产模式）
if [ -d "frontend/dist" ]; then
    echo "📍 访问地址: http://localhost:9800"
    $PY start.py
else
    # 开发模式：同时启动后端和前端 dev server
    echo "📍 后端: http://localhost:9800"
    echo "📍 前端: http://localhost:5173"
    $PY start.py &
    BACKEND_PID=$!
    cd frontend && npm run dev &
    FRONTEND_PID=$!
    trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null" EXIT
    wait
fi
