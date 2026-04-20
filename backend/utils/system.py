import asyncio
import shutil
import platform
import os
import subprocess
import json
from typing import Optional


async def run_cmd(cmd: str, timeout: float = 30) -> tuple[int, str, str]:
    try:
        proc = await asyncio.create_subprocess_shell(
            cmd,
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.PIPE,
        )
        stdout, stderr = await asyncio.wait_for(proc.communicate(), timeout=timeout)
        return proc.returncode or 0, stdout.decode("utf-8", errors="replace").strip(), stderr.decode("utf-8", errors="replace").strip()
    except asyncio.TimeoutError:
        return -1, "", "Command timed out"
    except Exception as e:
        return -1, "", str(e)


async def get_version(cmd: str) -> Optional[str]:
    code, out, err = await run_cmd(cmd)
    if code == 0 and out:
        for line in out.splitlines():
            line = line.strip()
            if line:
                parts = line.split()
                for p in reversed(parts):
                    if any(c.isdigit() for c in p):
                        return p
                return line
    return None


async def check_python() -> dict:
    version = await get_version("py --version") or await get_version("python --version") or await get_version("python3 --version")
    return {
        "name": "Python",
        "installed": version is not None,
        "version": version,
        "required": "≥3.10",
        "help": "https://www.python.org/downloads/",
    }


async def check_node() -> dict:
    version = await get_version("node --version")
    return {
        "name": "Node.js",
        "installed": version is not None,
        "version": version,
        "required": "≥18",
        "help": "https://nodejs.org/",
    }


async def check_npm() -> dict:
    version = await get_version("npm --version")
    return {
        "name": "npm",
        "installed": version is not None,
        "version": version,
        "required": "≥8",
        "help": "随 Node.js 一起安装",
    }


async def check_git() -> dict:
    version = await get_version("git --version")
    return {
        "name": "Git",
        "installed": version is not None,
        "version": version,
        "required": "任意版本",
        "help": "https://git-scm.com/downloads",
    }


async def check_ollama() -> dict:
    version = await get_version("ollama --version")
    return {
        "name": "Ollama",
        "installed": version is not None,
        "version": version,
        "required": "推荐安装",
        "help": "https://ollama.com/download",
    }


async def check_gpu() -> dict:
    if platform.system() == "Darwin":
        code, out, _ = await run_cmd("sysctl -n machdep.cpu.brand_string")
        if code == 0 and "Apple" in out:
            return {
                "name": "GPU (Apple Silicon)",
                "installed": True,
                "version": out.strip(),
                "required": "推荐（本地模型加速）",
                "help": "Apple Silicon 原生支持 Ollama 加速",
            }
    code, out, _ = await run_cmd("nvidia-smi --query-gpu=name,memory.total --format=csv,noheader")
    if code == 0 and out:
        parts = out.split(",")
        name = parts[0].strip() if parts else "Unknown"
        mem = parts[1].strip() if len(parts) > 1 else "Unknown"
        return {
            "name": "GPU (NVIDIA)",
            "installed": True,
            "version": f"{name} / {mem}",
            "required": "推荐（本地模型加速）",
            "help": "https://developer.nvidia.com/cuda-downloads",
        }
    return {
        "name": "GPU",
        "installed": False,
        "version": None,
        "required": "推荐（本地模型加速）",
        "help": "https://developer.nvidia.com/cuda-downloads",
    }


async def check_openharness() -> dict:
    version = await get_version("openh --version") or await get_version("oh --version")
    if not version:
        import glob
        if platform.system() == "Windows":
            patterns = [
                os.path.expanduser("~") + r"\AppData\Local\Programs\Python\*\Scripts\openh.exe",
                r"C:\Users\*\AppData\Local\Programs\Python\*\Scripts\openh.exe",
            ]
        else:
            patterns = [
                os.path.expanduser("~") + "/.local/bin/openh",
                "/usr/local/bin/openh",
            ]
        for pattern in patterns:
            matches = glob.glob(pattern)
            if matches:
                version = await get_version(f'"{matches[0]}" --version')
                if version:
                    break
    return {
        "name": "OpenHarness",
        "installed": version is not None,
        "version": version,
        "required": "核心组件",
        "help": "pip install openharness-ai",
    }


async def get_system_info() -> dict:
    import psutil
    mem = psutil.virtual_memory()
    return {
        "os": f"{platform.system()} {platform.release()}",
        "arch": platform.machine(),
        "cpu": platform.processor() or "Unknown",
        "ram_total_gb": round(mem.total / (1024**3), 1),
        "ram_used_gb": round(mem.used / (1024**3), 1),
        "ram_percent": mem.percent,
    }


async def get_ollama_models() -> list[dict]:
    code, out, _ = await run_cmd("ollama list")
    if code != 0 or not out:
        return []
    models = []
    for line in out.splitlines()[1:]:
        parts = line.split()
        if parts:
            models.append({
                "name": parts[0],
                "size": parts[1] if len(parts) > 1 else "",
                "modified": " ".join(parts[2:]) if len(parts) > 2 else "",
            })
    return models


async def check_port_in_use(port: int) -> bool:
    import psutil
    for conn in psutil.net_connections(kind="inet"):
        if conn.laddr.port == port and conn.status == "LISTEN":
            return True
    return False


async def check_all_env() -> list[dict]:
    results = await asyncio.gather(
        check_python(),
        check_node(),
        check_npm(),
        check_git(),
        check_ollama(),
        check_gpu(),
        check_openharness(),
    )
    return list(results)
