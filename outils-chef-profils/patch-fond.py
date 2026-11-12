# Patch des harnais de profils (feu M2 06:25Z) : coupe les services de fond de Chromium ; garde le proxy (le piège doit tout voir).
# Dans scripts/profils-1111/*.mjs : après chaque "--no-sandbox" d'un chromium.launch, ajoute les 4 drapeaux s'ils manquent ;
# retire executablePath (headless-shell par défaut : le chrome complet sort vers Google) ; retire "--no-proxy-server" (sinon le piège ne voit rien). Idempotent. Affiche les fichiers changés.
import sys,glob,re
F=["--disable-background-networking","--disable-component-update","--disable-sync","--disable-default-apps"]
for p in sorted(glob.glob(sys.argv[1]+"/scripts/profils-1111/*.mjs")+glob.glob(sys.argv[1]+"/src/__tests__/profils-1111/*.test.*")):
    s=open(p).read(); o=s
    s=re.sub(r'"--no-proxy-server",\s*','',s); s=re.sub(r',\s*"--no-proxy-server"','',s)
    def add(m):
        seg=m.group(0); manque=[f for f in F if f not in seg]
        return seg if not manque else seg.replace('"--no-sandbox"','"--no-sandbox", '+", ".join('"%s"'%f for f in manque),1)
    s=re.sub(r'chromium\.launch\(\w+ \? \{ executablePath: \w+ \} : \{\}\)', 'chromium.launch({})', s)
    s=re.sub(r'(chromium\.launch\(\{\s*)\.\.\.\(\w+ \? \{ executablePath: \w+ \} : \{\}\),\s*', r'\1', s)
    s=re.sub(r'(chromium\.launch\(\{\s*)executablePath: [^,]+?,\s*', r'\1', s)
    s=re.sub(r'chromium\.launch\([^;]*?"--no-sandbox"[^;]*?\)', add, s, flags=re.S)
    if s!=o: open(p,'w').write(s); print("patché", p.split("/")[-1])
