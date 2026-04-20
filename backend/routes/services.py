from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional
from backend.utils.process import process_manager
from backend.utils.system import check_port_in_use

router = APIRouter(prefix="/api/services", tags=["服务管理"])


class StartRequest(BaseModel):
    port: int = 8080
    model: Optional[str] = None
    cwd: Optional[str] = None


@router.get("/status")
async def services_status():
    statuses = process_manager.status_all()
    port_8080 = await check_port_in_use(8080)
    port_3000 = await check_port_in_use(3000)
    port_11434 = await check_port_in_use(11434)
    return {
        "services": statuses,
        "ports": {
            "8080": port_8080,
            "3000": port_3000,
            "11434": port_11434,
        },
    }


@router.post("/backend/start")
async def start_backend(req: StartRequest):
    p = process_manager.get("backend")
    if p.running:
        return {"success": True, "message": "后端已在运行"}
    cmd = f'openh web --port {req.port}'
    if req.model:
        cmd += f' --model "{req.model}" --api-format openai --base-url "http://localhost:11434/v1"'
    cwd = req.cwd or "."
    ok = await p.start(cmd, cwd=cwd)
    return {"success": ok, "message": "后端启动中..." if ok else "启动失败"}


@router.post("/backend/stop")
async def stop_backend():
    p = process_manager.get("backend")
    ok = await p.stop()
    return {"success": ok}


@router.post("/frontend/start")
async def start_frontend(req: StartRequest):
    p = process_manager.get("frontend")
    if p.running:
        return {"success": True, "message": "前端已在运行"}
    cwd = req.cwd or "."
    ok = await p.start("npm run dev", cwd=cwd)
    return {"success": ok, "message": "前端启动中..." if ok else "启动失败"}


@router.post("/frontend/stop")
async def stop_frontend():
    p = process_manager.get("frontend")
    ok = await p.stop()
    return {"success": ok}


@router.post("/ollama/start")
async def start_ollama():
    p = process_manager.get("ollama")
    if p.running:
        return {"success": True, "message": "Ollama 已在运行"}
    ok = await p.start("ollama serve")
    return {"success": ok, "message": "Ollama 启动中..." if ok else "启动失败"}


@router.post("/ollama/stop")
async def stop_ollama():
    p = process_manager.get("ollama")
    ok = await p.stop()
    return {"success": ok}


@router.post("/launch")
async def launch_openharness(req: StartRequest):
    import webbrowser
    backend_p = process_manager.get("backend")
    if not backend_p.running:
        port = req.port or 8080
        cmd = f'openh web --port {port}'
        if req.model:
            cmd += f' --model "{req.model}" --api-format openai --base-url "http://localhost:11434/v1"'
        cwd = req.cwd or "."
        ok = await backend_p.start(cmd, cwd=cwd)
        if not ok:
            return {"success": False, "message": "后端启动失败"}
    frontend_p = process_manager.get("frontend")
    gui_path = req.cwd or "."
    if not frontend_p.running:
        await frontend_p.start("npm run dev", cwd=gui_path + "/OpenHarness-GUI/frontend/web")
    import asyncio
    await asyncio.sleep(2)
    webbrowser.open("http://localhost:3000")
    return {"success": True, "message": "OpenHarness 已启动，正在打开浏览器..."}


@router.get("/logs/{service}")
async def get_logs(service: str, last_n: int = 100):
    p = process_manager.get(service)
    if not p:
        return {"logs": [], "error": "未知服务"}
    return {"logs": p.get_logs(last_n)}
