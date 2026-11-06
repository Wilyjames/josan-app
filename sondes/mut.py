import subprocess, sys, json, os
W="/tmp/claude-0/-home-user-josan-app/1c5f12a4-4451-59cf-a6c7-6137ae9a0ca6/scratchpad/rv-dtm4"
D="src/modules/dispoteam/"
M=[
 ("M1 expéditeur se marque zugestellt", D+"modern.js", "m && m.id && !istVon(m, ich) && !geplant(m, jetzt)", "m && m.id && !geplant(m, jetzt)"),
 ("M2 tiers marque zugestellt", D+"modern.js", "&& empfaengerVon(m).some((x) => me.includes(x)) && !zugestelltAm(m, ich)", "&& !zugestelltAm(m, ich)"),
 ("M3 fusion zugestellt écrase", D+"logic.js", "zugestellt: zeitKartenVereinigen(m.zugestellt, mn.zugestellt),", "zugestellt: mn.zugestellt,"),
 ("M4 réactions sans serveur", D+"modern.js", "const l = [...new Set([...liste(s[e]).map(em).filter((x) => !minus.includes(x)), ...plus])].filter(Boolean);", "const l = [...new Set([...ln])].filter(Boolean);"),
 ("M5 statut écrit chez tous", D+"modern.js", "return { ...alle, [schluessel]: status ? { ...rest, status } : rest };", "return Object.fromEntries(Object.entries(alle).map(([k, v]) => [k, status ? { ...v, status } : v]));"),
 ("M6 statut expiré visible", D+"modern.js", "if (!Number.isFinite(b) || b <= jetzt) return null;", "if (!Number.isFinite(b)) return null;"),
 ("M7 schreibt sans throttle", D+"modern.js", "=> !letzte || jetzt - letzte >= SCHREIBT_TAKT_MS;", "=> true;"),
 ("M8 zustand toujours dans la charge", D+"logic.js", "if (zustand === \"abwesend\") { aus.zustand", "if (true) { aus.zustand"),
 ("M9 track sans dépendance zustand", D+"hooks.js", "[nutzlast.name, nutzlast.ansicht, nutzlast.zustand]", "[nutzlast.name, nutzlast.ansicht]"),
 ("M10 gelesenAm non posé", D+"logic.js", "gelesenAm: zeitKartenVereinigen(m.gelesenAm, am),", ""),
 ("M11 bleu dès zugestellt", D+"modern.js", "if (gelesen) return \"gelesen\";", "if (gelesen || zugestelltAm(m, kollege)) return \"gelesen\";"),
 ("M12 statut sans longueur max", D+"modern.js", "const t = clean(text).slice(0, STATUS_MAX), e = clean(emoji).slice(0, 16);\n  if (!t && !e) return null;\n  let bis", "const t = clean(text), e = clean(emoji);\n  if (!t && !e) return null;\n  let bis"),
 ("M13 zitat garde l'e-mail comme nom", D+"modern.js", "name: clean(z.name).includes(\"@\") ? \"\" : clean(z.name).slice(0, 80)", "name: clean(z.name).slice(0, 80)"),
 ("M14 Kopf zustellen sans garde (boucle)", D+"components/DispoTeamKopf.jsx", "if (!zuZustellen || zustellung.current) return;", "if (!zuZustellen) return;"),
 ("M15 réaction forgée au nom d'un autre", D+"modern.js", ": [...da, k];\n", ": [...da, k, \"k-fremd\"];\n"),
 ("M17 FadenListe non mémoïsé", D+"components/DispoTeamPanel.jsx", "const FadenListe = memo(function FadenListe(", "const FadenListe = (function FadenListe("),
 ("M18 griffes instables", D+"components/DispoTeamPanel.jsx", ".map((k) => [k, (...a) => griffe.current[k](...a)])), []);", ".map((k) => [k, (...a) => griffe.current[k](...a)])), [text]);"),
 ("M16 statut lu sans troncature", D+"modern.js", "const t = clean(s.text).slice(0, STATUS_MAX), e = clean(s.emoji).slice(0, 16);", "const t = clean(s.text), e = clean(s.emoji);"),
]
tests=sys.argv[1].split(",")
sel=sys.argv[2].split(",") if len(sys.argv)>2 else None
res=[]
for name,f,a,b in M:
    if sel and name.split()[0] not in sel: continue
    p=os.path.join(W,f); s=open(p).read()
    if s.count(a)!=1: res.append((name,"NON APPLIQUÉ (%d)"%s.count(a))); continue
    open(p,"w").write(s.replace(a,b))
    try:
        r=subprocess.run(["npx","vitest","run",*tests],cwd=W,capture_output=True,text=True,timeout=900)
        out=r.stdout+r.stderr
        line=[l for l in out.splitlines() if "Tests " in l]
        res.append((name,("TUÉ" if r.returncode!=0 else "SURVIT")+" | "+(line[-1].strip() if line else "?")))
    finally:
        open(p,"w").write(s)
    print(res[-1],flush=True)
subprocess.run(["git","diff","--stat"],cwd=W)
