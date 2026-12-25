# S2 25.12.2026 — die Tafel Auftrag × Profil × gelesene Wirkung : python3 tafel.py > ORDRES-TABLE-S2-1225.md ; liest auftraege.json (der Katalog, aus dem Code) und beweis.tsv (sammeln.py).
import json, os
H = os.path.dirname(os.path.abspath(__file__)); G = json.load(open(os.path.join(H, "auftraege.json"), encoding="utf-8")); B = [l.rstrip("\n").split("\t") for l in open(os.path.join(H, "beweis.tsv"), encoding="utf-8")][1:]
JE = {}; [JE.setdefault(b[0], []).append(b) for b in B if len(b) == 5]; ZEILE = {"zurueck": "fait, relu, rendu", "ja": "fait, relu", "antwort": "Wily répond, l'ordre ne part pas", "karte": "carte arrêtée", "fehler": "pas de réponse"}
def stand(i):
    s = {b[3] for b in JE.get(i, [])}; return next((k for k in ("zurueck", "ja", "antwort", "karte", "fehler") if k in s), "offen")
SCHIRM = {"pfaendung", "gibt_nicht", "kb_karte", "machbar", "fahrtunterkunft"}   # pfaendung : Entscheidung von COORD, Wily zeigt nur den Schirm ; gibt_nicht, kb_karte : die Karte sagt, dass die App das nicht führt ; machbar, fahrtunterkunft : die Antwort ist das Ziel
FRAGEN = {"regler_frage", "regler_stufe", "korb_zeigen", "gibt_nicht", "po_wer_frei", "zp_ziel", "abschlusssim", "schreiben"}   # eine Antwort ist hier das Ziel ; bei jedem anderen Auftrag ist sie ein Halt
E = dict(l.rstrip("\n").split("\t") for l in open(os.path.join(H, "essais.tsv"), encoding="utf-8") if "\t" in l)   # im Prüflauf mit den echten Türen : Karte, Ja, Wirkung gelesen (und Rückgängig)
S = {g["id"]: ("frage" if stand(g["id"]) == "antwort" and g["id"] in FRAGEN else stand(g["id"])) for g in G}; n = lambda *k: sum(1 for v in S.values() if v in k)
APP = lambda i: S[i] in ("zurueck", "ja", "frage") or i in SCHIRM; app = [g for g in G if APP(g["id"])]; test = [g for g in G if not APP(g["id"]) and g["id"] in E]; rest = [g for g in G if not APP(g["id"]) and g["id"] not in E]; paare = sum(len(g["darf"]) for g in G)
r = lambda b: b.replace("|", "/"); warum = lambda i: (lambda b: "pas encore joué" if not b else ZEILE[b[3]] + " : " + r(b[4])[:170])(next((x for x in JE.get(i, [])), None))
print(f"""# TABLE ORDRE × PROFIL × EFFET RELU (S2, bureau)

Faits **{len(app) + len(test)}** / {len(G)} ordres · restants **{len(rest)}**.
- **{len(app)}** dits à Wily dans l'app montée (carte, Ja, effet relu ; {n('zurueck')} rendus ensuite par « Rückgängig »).
- **{len(test)}** prouvés seulement par nos essais automatiques, avec les vraies portes de l'app : carte, Ja, effet relu. Dans l'app montée la carte s'arrête, le plus souvent parce que le monde inventé n'a pas la chose (aucun Vorfall, aucun Leistungsnachweis préparé). Pas encore vus à l'écran jusqu'au bout.
- Cinq de ces ordres finissent par une réponse ou un écran, c'est voulu : pfaendung (décision de COORD : Wily montre seulement l'écran), gibt_nicht et kb_karte (l'app ne le fait pas, Wily le dit), machbar et fahrtunterkunft (Wily répond).
- {paare} paires ordre × profil autorisées, {len({(b[0], b[1]) for b in B if len(b) == 5})} jouées. La même porte sert à tous les profils : seul le droit change, et le serveur le juge.

Monde inventé, aucun vrai nom. Refaire : `scripts/wily-tafel-1225/` (sammeln.py puis tafel.py).

## Restants

| Ordre | Titre | Ce que l'app a répondu |
|---|---|---|""")
for g in rest: print(f"| {g['id']} | {r(g['titel'])} | {warum(g['id'])} |")
print("\n## Prouvés par essai, à voir encore dans l'app\n\n| Ordre | Titre | Essai | Ce que l'app montée a répondu |\n|---|---|---|---|")
for g in test: print(f"| {g['id']} | {r(g['titel'])} | {'Ja puis Rückgängig' if E[g['id']] == 'zurueck' else 'Ja'} | {warum(g['id'])} |")
print("\n## Faits dans l'app montée\n\n| Ordre | Titre | Phrase jouée | Profil | Effet | Profils qui ont le droit |\n|---|---|---|---|---|---|")
for g in app: b = next(x for x in JE[g["id"]] if x[3] == ("antwort" if S[g["id"]] == "frage" else S[g["id"]])); print(f"| {g['id']} | {r(g['titel'])} | {r(b[2])[:110]} | {', '.join(sorted({x[1] for x in JE[g['id']] if x[3] in ('zurueck', 'ja', 'antwort')}))} | {ZEILE[b[3]] if b[3] != 'antwort' else 'question répondue'} | {len(g['darf'])} |")
