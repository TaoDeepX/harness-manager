from fastapi import APIRouter
from backend.utils.system import run_cmd
import httpx

router = APIRouter(prefix="/api/updates", tags=["更新检查"])


@router.get("/check")
async def check_updates():
    code, out, _ = await run_cmd("openh --version")
    local_version = out.strip().split()[-1] if code == 0 and out else None

    latest_version = None
    try:
        async with httpx.AsyncClient(timeout=10) as client:
            resp = await client.get("https://pypi.org/pypi/openharness-ai/json")
            if resp.status_code == 200:
                data = resp.json()
                latest_version = data.get("info", {}).get("version")
    except Exception:
        pass

    has_update = False
    if local_version and latest_version:
        has_update = local_version != latest_version

    return {
        "local_version": local_version,
        "latest_version": latest_version,
        "has_update": has_update,
    }


@router.post("/upgrade")
async def upgrade():
    code, out, err = await run_cmd("pip install --upgrade openharness-ai", timeout=120)
    return {"success": code == 0, "output": out, "error": err}
