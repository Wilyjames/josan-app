#!/usr/bin/env python3
# Recopie dans docs/plan-1217/REPRISE-PROMPT.md l'état de chaque fenêtre (docs/plan-1217/etat/<X>.md sur sa branche),
# avec le sha et l'heure. Usage : python3 refresh-reprise.py <worktree plan> <dépôt pour fetch> "<note coordination>"
import subprocess, sys, datetime
wt, repo, note = sys.argv[1], sys.argv[2], (sys.argv[3] if len(sys.argv) > 3 else "")
FEN = [("B", ["plan-1217", "b51-auto-max-1217", "ablaeufe-katalog-1217"]),
       ("V2", ["plan-1217", "c8-k8-alt-weg-1217", "c8-k7-trous-1217", "c8-k6h-signale-katalog-1217"]),
       ("C", ["plan-1217", "c24-garde-f-1217", "c25-hotfix-antraege-css-1217"]),
       ("P", ["plan-1217", "p1-pupitre-1217"])]
def g(*a):
    return subprocess.run(["git", "-C", repo, *a], capture_output=True, text=True)
refs = sorted({f"reprise/{b}" for _, bs in FEN for b in bs})
for r in refs:
    g("fetch", "-q", "origin", r)
jetzt = datetime.datetime.now().strftime("%d.%m.%Y %H:%M")
out = f"\n## ANNEXE — ÉTATS DES FENÊTRES (recopiés le {jetzt}, toutes les 10 min, ordre de la Chefin)\n\nCopie intégrale de `docs/plan-1217/etat/<X>.md`. Pour chaque fenêtre, c'est la branche la plus récente qui porte ce fichier.\n"
for n, bs in FEN:
    best = None
    for b in bs:
        t = g("show", f"origin/reprise/{b}:docs/plan-1217/etat/{n}.md")
        if t.returncode == 0:
            ts = int(g("log", "-1", "--format=%ct", f"origin/reprise/{b}", "--", f"docs/plan-1217/etat/{n}.md").stdout.strip() or 0)
            sha = g("rev-parse", "--short", f"origin/reprise/{b}").stdout.strip()
            if best is None or ts > best[0]:
                best = (ts, b, sha, t.stdout)
    if best:
        quand = datetime.datetime.fromtimestamp(best[0]).strftime("%d.%m %H:%M")
        corps = best[3].replace("\n# ", "\n#### ").replace("\n## ", "\n#### ")
        out += f"\n### Fenêtre {n} — origin/reprise/{best[1]} @ {best[2]} (état du {quand})\n\n{corps}\n"
    else:
        out += f"\n### Fenêtre {n} — AUCUN état poussé (branches cherchées : {', '.join(bs)})\n"
out += f"\n### Coordination — note du {jetzt}\n\n{note}\n"
for titre, f in [("Coordination : passé, présent, futur (etat/COORD.md)", "docs/plan-1217/etat/COORD.md"), ("PLAN.md intégral : toutes les poses, migrations, clés et décisions", "docs/plan-1217/PLAN.md")]:
    try:
        corps = open(f"{wt}/{f}").read().replace("\n# ", "\n#### ").replace("\n## ", "\n#### ")
        out += f"\n### {titre}\n\n{corps}\n"
    except FileNotFoundError:
        out += f"\n### {titre} : fichier absent\n"
p = f"{wt}/docs/plan-1217/REPRISE-PROMPT.md"
s = open(p).read()
m = "\n## ANNEXE — ÉTATS DES FENÊTRES"
if m in s:
    s = s[:s.index(m)]
s = s.rstrip("\n") + "\n" + out
open(p, "w").write(s)
print("ok", jetzt)
