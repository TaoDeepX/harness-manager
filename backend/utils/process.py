import asyncio
import subprocess
import os
import signal
from typing import Optional


class ManagedProcess:
    def __init__(self, name: str):
        self.name = name
        self.process: Optional[asyncio.subprocess.Process] = None
        self.logs: list[str] = []
        self.max_logs = 500
        self._task: Optional[asyncio.Task] = None

    @property
    def running(self) -> bool:
        return self.process is not None and self.process.returncode is None

    async def start(self, cmd: str, cwd: str = ".") -> bool:
        if self.running:
            return True
        self.logs.clear()
        self.logs.append(f"[启动] {cmd}")
        try:
            self.process = await asyncio.create_subprocess_shell(
                cmd,
                stdout=asyncio.subprocess.PIPE,
                stderr=asyncio.subprocess.STDOUT,
                cwd=cwd,
                creationflags=subprocess.CREATE_NEW_PROCESS_GROUP if os.name == "nt" else 0,
            )
            self._task = asyncio.create_task(self._read_output())
            return True
        except Exception as e:
            self.logs.append(f"[错误] {e}")
            return False

    async def stop(self) -> bool:
        if not self.running:
            return True
        try:
            if os.name == "nt":
                self.process.terminate()
            else:
                self.process.send_signal(signal.SIGTERM)
            try:
                await asyncio.wait_for(self.process.wait(), timeout=5)
            except asyncio.TimeoutError:
                self.process.kill()
            self.logs.append("[已停止]")
            return True
        except Exception as e:
            self.logs.append(f"[停止失败] {e}")
            return False

    async def _read_output(self):
        try:
            while self.process and self.process.stdout:
                line = await self.process.stdout.readline()
                if not line:
                    break
                text = line.decode("utf-8", errors="replace").rstrip()
                self.logs.append(text)
                if len(self.logs) > self.max_logs:
                    self.logs = self.logs[-self.max_logs:]
        except Exception:
            pass

    def get_logs(self, last_n: int = 100) -> list[str]:
        return self.logs[-last_n:]

    def status(self) -> dict:
        return {
            "name": self.name,
            "running": self.running,
            "pid": self.process.pid if self.process else None,
            "log_count": len(self.logs),
        }


class ProcessManager:
    def __init__(self):
        self.processes: dict[str, ManagedProcess] = {
            "backend": ManagedProcess("OpenHarness 后端"),
            "frontend": ManagedProcess("OpenHarness 前端"),
            "ollama": ManagedProcess("Ollama"),
        }

    def get(self, name: str) -> Optional[ManagedProcess]:
        return self.processes.get(name)

    def status_all(self) -> list[dict]:
        return [p.status() for p in self.processes.values()]


process_manager = ProcessManager()
