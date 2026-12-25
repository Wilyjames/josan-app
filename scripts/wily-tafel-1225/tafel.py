# S2 25.12.2026 — die Tafel Auftrag × Profil × gelesene Wirkung : python3 tafel.py > ORDRES-TABLE-S2-1225.md ; liest auftraege.json (der Katalog, aus dem Code) und beweis.tsv (sammeln.py).
import json, os
H = os.path.dirname(os.path.abspath(__file__)); G = json.load(open(os.path.join(H, "auftraege.json"), encoding="utf-8")); B = [l.rstrip("\n").split("\t") for l in open(os.path.join(H, "beweis.tsv"), encoding="utf-8")][1:]
JE = {}; [JE.setdefault(b[0], []).append(b) for b in B if len(b) == 5]; ZEILE = {"zurueck": "fait, relu, rendu", "ja": "fait, relu", "antwort": "réponse", "karte": "carte arrêtée", "fehler": "pas de réponse"}
def stand(i):
    s = {b[3] for b in JE.get(i, [])}; return next((k for k in ("zurueck", "ja", "antwort", "karte", "fehler") if k in s), "offen")
S = {g["id"]: stand(g["id"]) for g in G}; n = lambda *k: sum(1 for v in S.values() if v in k); fertig, rest = n("zurueck", "ja", "antwort"), n("karte", "fehler", "offen"); paare = sum(len(g["darf"]) for g in G)
print(f"# TABLE ORDRE × PROFIL × EFFET RELU (S2, bureau)\n\nFaits **{fertig}** / {len(G)} ordres · restants **{rest}**. Dont faits puis rendus par « Rückgängig » {n('zurueck')}, faits sans retour {n('ja')}, réponses {n('antwort')}.\n{paare} paires ordre × profil autorisées ; joué dans {len({(b[0], b[1]) for b in B if len(b) == 5})} paires. La même porte sert à tous les profils : seul le droit change, et le serveur le juge.\n\nChaque ligne « fait » a été dite à Wily dans l'app montée (monde inventé), « Ja » appuyé, l'effet relu dans la base.\n\n## Restants\n\n| Ordre | Titre | Où ça s'arrête |\n|---|---|---|")
def r(b): return b.replace("|", "/")
for g in G:
    if S[g["id"]] in ("karte", "fehler", "offen"): b = next((x for x in JE.get(g["id"], [])), None); print(f"| {g['id']} | {r(g['titel'])} | {'pas encore joué' if not b else ZEILE[b[3]] + ' : ' + r(b[4])[:170]} |")
print("\n## Faits\n\n| Ordre | Titre | Phrase jouée | Profil | Effet | Profils qui ont le droit |\n|---|---|---|---|---|---|")
for g in G:
    if S[g["id"]] in ("zurueck", "ja", "antwort"): b = next(x for x in JE[g["id"]] if x[3] == S[g["id"]]); print(f"| {g['id']} | {r(g['titel'])} | {r(b[2])[:110]} | {', '.join(sorted({x[1] for x in JE[g['id']] if x[3] in ('zurueck', 'ja', 'antwort')}))} | {ZEILE[b[3]]} | {len(g['darf'])} |")
