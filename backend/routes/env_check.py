from fastapi import APIRouter
from backend.utils.system import check_all_env, get_system_info

router = APIRouter(prefix="/api/env", tags=["环境检查"])


@router.get("/check")
async def env_check():
    results = await check_all_env()
    all_ok = all(r["installed"] for r in results if r["name"] in ("Python", "Node.js", "OpenHarness"))
    return {"items": results, "all_ok": all_ok}


@router.get("/system")
async def system_info():
    return await get_system_info()
