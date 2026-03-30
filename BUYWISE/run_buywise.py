#!/usr/bin/env python3

from __future__ import annotations

import os
import subprocess
import sys
from pathlib import Path


def _venv_python(venv_dir: Path) -> Path:
    if os.name == "nt":
        return venv_dir / "Scripts" / "python.exe"
    return venv_dir / "bin" / "python"


def main() -> int:
    project_dir = Path(__file__).resolve().parent
    venv_dir = project_dir / ".venv"
    vpy = _venv_python(venv_dir)

    if not vpy.exists():
        print("Creating virtual environment in .venv ...")
        subprocess.check_call([sys.executable, "-m", "venv", str(venv_dir)], cwd=str(project_dir))

    print("Installing/updating dependencies ...")
    subprocess.check_call([str(vpy), "-m", "pip", "install", "-r", "requirements.txt"], cwd=str(project_dir))

    env = os.environ.copy()
    env.setdefault("PORT", "5173")

    print("Starting BUYWISE server ...")
    print(f"Open: http://localhost:{env['PORT']}/")

    os.execve(str(vpy), [str(vpy), "app.py"], env)


if __name__ == "__main__":
    raise SystemExit(main())
