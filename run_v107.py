#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""verify_v107.py 를 단계별 별도 프로세스로 차례로 돌린다(브라우저 하나씩 · 이 환경 대응)."""
import subprocess
import sys

PHASES = sys.argv[2].split(",") if len(sys.argv) > 2 else ["1", "2", "3", "4", "5"]
URL = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8848/index.html?v=107&notrack=1"
fails = 0
for ph in PHASES:
    print("=== phase", ph, flush=True)
    r = subprocess.run([sys.executable, "verify_v107.py", URL, ph],
                       capture_output=True, text=True, timeout=600)
    out = "\n".join(l for l in (r.stdout + r.stderr).splitlines() if "127.0.0.1 -" not in l)
    print(out, flush=True)
    if "실패" in out or r.returncode not in (0, 1):
        fails += 1
print("전체:", "모든 단계 통과" if not fails else "문제 단계 %d개" % fails, flush=True)
