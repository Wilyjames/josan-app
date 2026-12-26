import re,sys
# huelle.py datei fn [fn…] : « export function X(…) { » → Hülle mit merk
p=sys.argv[1]; s=open(p).read()
import os
rel=os.path.relpath("src/lib/assistent/lauf1226.js",os.path.dirname(p)); rel=rel if rel.startswith(".") else "./"+rel
for f in sys.argv[2:]:
    m=re.search(r'^(export )?function '+f+r'\(',s,re.M); assert m,(p,f)
    ex=m.group(1) or ""
    s=s[:m.start()]+f'{ex}function {f}(...a) {{ return merk("{f}", a, () => {f}Einmal(...a), true); }}   // Z2 26.12 : einmal je Lauf (lauf1226.js)\nfunction {f}Einmal('+s[m.end():]
if "lauf1226.js\"" not in s:
    m=re.search(r'^import ',s,re.M); s=s[:m.start()]+f'import {{ merk }} from "{rel}";\n'+s[m.start():]
open(p,"w").write(s)
