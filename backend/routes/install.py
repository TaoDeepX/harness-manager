from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional
from backend.utils.system import run_cmd

router = APIRouter(prefix="/api/install", tags=["安装管理"])


class InstallRequest(BaseModel):
    method: str = "pip"  # pip | source
    gui: bool = True
    target_dir: Optional[str] = None


@router.post("/openharness")
async def install_openharness(req: InstallRequest):
    if req.method == "pip":
        code, out, err = await run_cmd("pip install openharness-ai", timeout=120)
        return {"success": code == 0, "output": out, "error": err}
    elif req.method == "source":
        target = req.target_dir or "."
        steps = []
        code, out, err = await run_cmd(
            f'git clone https://github.com/Shun-Calvin/OpenHarness-GUI.git "{target}/OpenHarness-GUI"',
            timeout=120,
        )
        steps.append({"step": "克隆仓库", "success": code == 0, "output": out, "error": err})
        if code == 0:
            code, out, err = await run_cmd(
                f'pip install "{target}/OpenHarness-GUI"',
                timeout=120,
            )
            steps.append({"step": "安装后端", "success": code == 0, "output": out, "error": err})
        return {"success": all(s["success"] for s in steps), "steps": steps}
    return {"success": False, "error": "未知安装方式"}


@router.post("/gui-deps")
async def install_gui_deps(req: InstallRequest):
    target = req.target_dir or "."
    gui_path = f"{target}/OpenHarness-GUI/frontend/web"
    code, out, err = await run_cmd(f'npm install --prefix "{gui_path}"', timeout=120)
    return {"success": code == 0, "output": out, "error": err}


@router.post("/verify")
async def verify_installation():
    code, out, _ = await run_cmd("openh --version")
    oh_ok = code == 0
    code2, out2, _ = await run_cmd("openh provider list")
    provider_ok = code2 == 0
    return {
        "openharness": {"installed": oh_ok, "version": out if oh_ok else None},
        "providers": {"available": provider_ok, "output": out2 if provider_ok else None},
    }
