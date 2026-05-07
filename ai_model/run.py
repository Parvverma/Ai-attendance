"""Entry point that runs the app with the current interpreter.

On macOS, `python` may not exist on PATH (only `python3`).
This file lets you reliably start the project by running:

    python3 run.py

or by using the workspace venv interpreter.
"""

from __future__ import annotations

import runpy


def main() -> None:
    runpy.run_module("main", run_name="__main__")


if __name__ == "__main__":
    main()
