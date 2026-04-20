"""
Harness Manager - 打包为 exe
步骤：1. 构建前端  2. PyInstaller 打包后端+前端为单文件 exe
"""
import subprocess
import sys
import os
import shutil

ROOT = os.path.dirname(os.path.abspath(__file__))
FRONTEND = os.path.join(ROOT, "frontend")
DIST_DIR = os.path.join(ROOT, "dist")


def step(msg):
    print(f"\n{'='*50}\n  {msg}\n{'='*50}")


def run(cmd, cwd=None):
    print(f"  > {cmd}")
    result = subprocess.run(cmd, shell=True, cwd=cwd or ROOT)
    if result.returncode != 0:
        print(f"  [错误] 命令失败: {cmd}")
        sys.exit(1)


def main():
    step("1/3 构建前端")
    run("npm run build", cwd=FRONTEND)

    frontend_dist = os.path.join(FRONTEND, "dist")
    if not os.path.exists(frontend_dist):
        print("  [错误] 前端构建产物不存在")
        sys.exit(1)
    print(f"  前端构建完成: {frontend_dist}")

    step("2/3 安装 PyInstaller")
    run(f"{sys.executable} -m pip install pyinstaller --quiet")

    step("3/3 PyInstaller 打包")
    run(
        f'{sys.executable} -m PyInstaller '
        f'--onefile '
        f'--name HarnessManager '
        f'--add-data "frontend/dist;frontend/dist" '
        f'--add-data "backend;backend" '
        f'--hidden-import backend '
        f'--hidden-import backend.main '
        f'--hidden-import backend.routes '
        f'--hidden-import backend.routes.env_check '
        f'--hidden-import backend.routes.config '
        f'--hidden-import backend.routes.services '
        f'--hidden-import backend.routes.install '
        f'--hidden-import backend.routes.updates '
        f'--hidden-import backend.utils '
        f'--hidden-import backend.utils.system '
        f'--hidden-import backend.utils.process '
        f'--hidden-import uvicorn.logging '
        f'--hidden-import uvicorn.loops '
        f'--hidden-import uvicorn.loops.auto '
        f'--hidden-import uvicorn.protocols '
        f'--hidden-import uvicorn.protocols.http '
        f'--hidden-import uvicorn.protocols.http.auto '
        f'--hidden-import uvicorn.protocols.websockets '
        f'--hidden-import uvicorn.protocols.websockets.auto '
        f'--hidden-import uvicorn.lifespan '
        f'--hidden-import uvicorn.lifespan.on '
        f'start.py'
    )

    exe_path = os.path.join(DIST_DIR, "HarnessManager.exe")
    if os.path.exists(exe_path):
        size_mb = os.path.getsize(exe_path) / (1024 * 1024)
        print(f"\n  打包成功！")
        print(f"  文件: {exe_path}")
        print(f"  大小: {size_mb:.1f} MB")
        print(f"\n  双击 HarnessManager.exe 即可启动！")
    else:
        print("\n  [错误] 打包失败，未找到 exe 文件")


if __name__ == "__main__":
    main()
