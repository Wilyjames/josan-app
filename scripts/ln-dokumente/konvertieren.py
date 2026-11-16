"""Aufruf : python3 -I konvertieren.py <eingang> <konv>  — .xls -> .xlsx (LibreOffice), nur wenn kein .xlsx daneben liegt."""
import os, subprocess, sys
EIN, KONV = sys.argv[1], sys.argv[2]
os.makedirs(KONV, exist_ok=True)
todo = [os.path.join(w, f) for w, _, ns in os.walk(EIN) for f in sorted(ns) if f.endswith(".xls") and not os.path.exists(os.path.join(w, f + "x"))]
for i in range(0, len(todo), 20):
    subprocess.run(["soffice", "--headless", "--convert-to", "xlsx", "--outdir", KONV] + todo[i:i + 20], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=550)
print(len(todo), "xls ->", len(os.listdir(KONV)), "xlsx")
