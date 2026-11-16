#!/usr/bin/env python3
# Reconstruit privat/ (NOMS-3e/3f) depuis l'historique git, sans réécrire l'historique.
# Usage, à la racine du dépôt : python3 privat-rebuild.py [COMMIT=4672bbf22b]
# Puis vérifier : (cd privat && find . -type f | sort | xargs md5sum) == md5 de NOMS-3ef-roles.txt
import ast, json, os, re, subprocess, sys
C = sys.argv[1] if len(sys.argv) > 1 else "4672bbf22b"
show = lambda p: subprocess.run(["git", "show", f"{C}:{p}"], capture_output=True, check=True).stdout
txt = lambda p: show(p).decode("utf8")
P = "privat"; os.makedirs(P + "/noms", exist_ok=True)
def put(name, obj): json.dump(obj, open(f"{P}/noms/{name}.json", "w", encoding="utf8"), ensure_ascii=False, indent=1)
def arr(t, rx): return json.loads("[" + re.search(rx, t).group(1) + "]")
# fern-teilnehmer : le tableau du module, tel quel (JSON.stringify(…, null, 1) + "\n")
t = txt("scripts/handbuch/inhalt/unterweisung/teilnehmer.mjs")
l = json.loads(re.sub(r",\s*\]$", "]", re.search(r"FERN_TEILNEHMER = (\[.*?\]);", t, re.S).group(1)))
open(f"{P}/noms/fern-teilnehmer.json", "w", encoding="utf8").write(json.dumps(l, ensure_ascii=False, indent=1) + "\n")
t = txt("scripts/build-schein-archive.py")
put("schein-aliases", ast.literal_eval(re.search(r"ALIASES: dict\[str, list\[str\]\] = (\{.*?\n\})\n", t, re.S).group(1)))
t = txt("scripts/stammdaten/fit-bereinigen.mjs")
m = re.search(r"export const ENTFERNT = Object\.freeze\(\[\n(.*?)\n\]", t, re.S)
put("fit-entfernt", [{"id": a, "name": b} for a, b in re.findall(r'\["([^"]+)", "([^"]+)"\]', m.group(1))])
d = re.search(r"log\(`\\n③ DOUBLON « ([^»]+) » → « ([^»]+) » \(", t)
k = re.search(r'dubletteZusammenfuehren\(eins\.stammdaten, "([^"]+)", "([^"]+)"\)', t)
put("fit-doublon", {"behalten": k.group(1), "weg": k.group(2), "wegName": d.group(1), "behaltenName": d.group(2)})
t = txt("scripts/handbuch/maskieren-im-fenster.js")
put("maske-namen", {"namen": arr(t, r"const NAMEN = \[(.*)\];"), "vornamen": arr(t, r"const VORNAMEN = \[(.*)\];")})
put("s66-stammdaten-zeugen", json.loads(re.search(r"      const noms = (\[.*\]);\n", txt("scripts/v10/schirm/proben/s66-registerimport-voie4.schirm.mjs")).group(1)))
put("s63-recon-hommes", json.loads(re.search(r"      const hommes = (\[.*?\])\.filter", txt("scripts/v10/schirm/proben/s63-65-recon-voie4.schirm.mjs")).group(1)))
z = {}
z["JOSAN_ZEUGE_R11"] = re.search(r'R\.clicAlex = await klick\("([^"]+)"', txt("scripts/v10/oeil/r11-l21-relance-dispo-vs-homme-probe.mjs")).group(1)
z["JOSAN_ZEUGE_R12"] = re.search(r'const FAHRER_TEXTE = "([^"]+)";', txt("scripts/v10/oeil/r12-periode-fuehrerschein-probe.mjs")).group(1)
z["JOSAN_ZEUGE_S38"] = re.search(r'setter\.call\(inp, "([^"]+)"\);', txt("scripts/v10/schirm/proben/s38-s39-konf2-voie3-suivi2.schirm.mjs")).group(1)
t = txt("docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/scripts/t15/t15-masquer.mjs")
ex = json.loads(re.search(r"for \(const \[n, p\] of (\[\[.*?\]\])\) table\.set", t).group(1))
mm = re.search(r's = s\.replace\(/(.+?)/g, "([^"]+)"\);', t)
put("t15-tiers", {"tiers": ex, "mails": [[mm.group(1).replace("\\.", "."), mm.group(2)]]})
put("zeugen", z)
for d in ["CLAUSE-377-FUSION-2026-10-07", "CLAUSE-377-FUSION-2026-10-07T19-45-04Z"]:
    os.makedirs(f"{P}/archiv/{d}", exist_ok=True)
    for f in ["bericht.json", "woche-05.10-11.10.26.json", "woche-12.10-18.10.26.json"]:
        open(f"{P}/archiv/{d}/{f}", "wb").write(show(f"docs/AUTOPILOT/{d}/{f}"))
os.makedirs(f"{P}/archiv/LISTEN-512", exist_ok=True)
for f in ["revue-avant.json", "revue-apres.json"]:
    open(f"{P}/archiv/LISTEN-512/{f}", "wb").write(show(f"docs/AUTOPILOT/LISTEN-512/{f}"))
print("privat/ reconstruit depuis", C)
# Vérification : les md5 doivent être ceux de la section E de NOMS-3ef-roles.txt (à côté de ce script).
import hashlib
roles = os.path.join(os.path.dirname(os.path.abspath(__file__)), "NOMS-3ef-roles.txt")
attendu = dict(re.findall(r"^   (privat/\S+) · ([0-9a-f]{32})$", open(roles, encoding="utf8").read(), re.M)) if os.path.exists(roles) else {}
faux = [p for p, m in attendu.items() if not os.path.exists(p) or hashlib.md5(open(p, "rb").read()).hexdigest() != m]
print(f"md5 : {len(attendu) - len(faux)}/{len(attendu)} identiques" + (f" — DIFFÉRENTS : {faux}" if faux else ""))
sys.exit(1 if faux or not attendu else 0)
