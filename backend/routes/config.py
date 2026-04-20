from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional
from backend.utils.system import run_cmd, get_ollama_models

router = APIRouter(prefix="/api/config", tags=["配置管理"])


class ProviderConfig(BaseModel):
    name: str
    provider: str = "openai"
    api_format: str = "openai"
    base_url: str = ""
    api_key: str = ""
    model: str = ""


@router.get("/providers")
async def list_providers():
    code, out, _ = await run_cmd("openh provider list")
    if code != 0:
        return {"providers": [], "error": "OpenHarness 未安装或无法执行"}
    providers = []
    current = None
    for line in out.splitlines():
        line = line.strip()
        if not line:
            continue
        is_active = line.startswith("*")
        line = line.lstrip("* ")
        if ":" in line and not line.startswith("auth="):
            parts = line.split(":", 1)
            name = parts[0].strip()
            desc_status = parts[1].strip()
            status = "ready" if "[ready]" in desc_status else "missing"
            desc = desc_status.replace("[ready]", "").replace("[missing auth]", "").strip()
            current_provider = {"name": name, "description": desc, "status": status, "active": is_active, "details": ""}
            providers.append(current_provider)
            if is_active:
                current = name
        elif line.startswith("auth=") and providers:
            providers[-1]["details"] = line
    return {"providers": providers, "current": current}


@router.get("/ollama-models")
async def ollama_models():
    models = await get_ollama_models()
    return {"models": models}


@router.post("/provider/add")
async def add_provider(cfg: ProviderConfig):
    cmd = f'openh provider add {cfg.name} --provider {cfg.provider} --api-format {cfg.api_format} --base-url "{cfg.base_url}" --model "{cfg.model}"'
    if cfg.api_key:
        import os
        os.environ["OPENAI_API_KEY"] = cfg.api_key
    code, out, err = await run_cmd(cmd)
    return {"success": code == 0, "output": out, "error": err}


@router.post("/provider/use/{name}")
async def use_provider(name: str):
    code, out, err = await run_cmd(f"openh provider use {name}")
    return {"success": code == 0, "output": out, "error": err}


@router.post("/provider/test")
async def test_connection(cfg: ProviderConfig):
    base = cfg.base_url or "http://localhost:11434/v1"
    is_ollama = "11434" in base or "ollama" in base.lower()
    if is_ollama:
        import httpx
        api_url = base.split("/v1")[0] + "/api/tags"
        try:
            async with httpx.AsyncClient(timeout=5) as client:
                resp = await client.get(api_url)
                if resp.status_code == 200:
                    data = resp.json()
                    count = len(data.get("models", []))
                    return {"success": True, "message": f"Ollama 连接成功，已检测到 {count} 个模型"}
                return {"success": False, "message": f"Ollama 返回状态码 {resp.status_code}"}
        except Exception as e:
            return {"success": False, "message": f"连接失败: {e}"}
    if base:
        import httpx
        try:
            async with httpx.AsyncClient(timeout=5) as client:
                resp = await client.get(base + "/models")
                if resp.status_code == 200:
                    return {"success": True, "message": "API 连接成功"}
        except Exception:
            pass
    return {"success": False, "message": "连接失败，请检查 Base URL 是否正确"}
