set -u
S=/tmp/claude-0/-home-user-josan-app/d9a7b3ad-5c38-5490-b6c3-0c7a6c15d138/scratchpad
cd /root/wt-kontroll
git checkout --detach f7b74b10ed >/dev/null 2>&1 || exit 1
echo "### tête 41 du moment : $(git log --oneline -1 | cut -c1-60)"
echo "### A · le générateur, tel quel :"
timeout 600 node $S/sonde-generateur.mjs 2>&1 | head -12
echo "### B · les mêmes 5 bancs, registre AMPUTÉ des portes sans fiche (mesure jetable)"
python3 - <<'PY'
import json, io
p = "/root/wt-kontroll/src/diagnose/gate-sweep.json"
d = json.load(io.open(p, encoding="utf-8"))
SANS = {"rechnungRepository.zuruecksetzen", "urlaubKuerzungRepository.entscheiden", "urlaubKuerzungRepository.zuruecknehmen"}
avant = len(d["tore"])
d["tore"] = [t for t in d["tore"] if t["porte"] not in SANS]
json.dump(d, io.open(p, "w", encoding="utf-8"), ensure_ascii=False)
print(f"   registre : {avant} -> {len(d['tore'])} portes (3 retirees, mesure jetable)")
PY
timeout 600 node $S/sonde-generateur.mjs 2>&1 | head -8
timeout 1800 npx vitest run src/__tests__/lauf4/ecran-leseplan.test.js src/__tests__/lauf4/befunde-01-auszug-monat-geschlossen.test.js src/__tests__/lauf4/banc-kraftstoff-erinnern-zweites-onglet.test.js src/__tests__/lauf4/banc-kraftstoff-erinnern-veraltet.test.js src/__tests__/lauf4/g-reihe-vie-de-l-objet.test.js 2>&1 | grep -E "^ (❯|×)|Test Files|Tests |AssertionError|to have a length" | sed 's/^/   /' | head -24
git checkout -f m4/t41-codewiderspruch-uk-1114 >/dev/null 2>&1 && echo "### retour $(git log --oneline -1|cut -c1-40) / $(git status --porcelain|wc -l) sale(s)"
