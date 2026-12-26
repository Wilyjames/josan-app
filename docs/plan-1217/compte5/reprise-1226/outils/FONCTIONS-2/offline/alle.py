import subprocess,concurrent.futures as c
L=[l.rstrip('\n').split('\t') for l in open('nm/werte.txt') if l.strip()]
def f(a): return subprocess.run(['bash','nm/tun.sh',*a],capture_output=True,text=True).stdout.strip()
with c.ThreadPoolExecutor(3) as x:
    for r in x.map(f,L): print(r,flush=True)
