#!/usr/bin/env python3
# Rejeu SUIVI-1219 contre une tête d'essai (git seulement, noms de fichiers ; aucune lecture de paie).
import re, subprocess, sys
E = sys.argv[1]; src = sys.argv[2]; dst = sys.argv[3]; heure = sys.argv[4]
def g(*a, ok=False):
    r = subprocess.run(["git", *a], capture_output=True, text=True)
    return (r.returncode, r.stdout.strip()) if ok else r.stdout.strip()
Es = g("rev-parse", "--short=10", E)
lines = open(src).read().split("\n")
rows = [(i, l) for i, l in enumerate(lines) if l.startswith("| ") and "`reprise/" in l]
br = sorted({re.search(r"`(reprise/[^`]+)`", l).group(1) for _, l in rows})
subprocess.run(["git", "fetch", "-q", "origin", *[f"+refs/heads/{b}:refs/remotes/origin/{b}" for b in br]], capture_output=True)
stats = {"DEDANS": 0, "ok": 0, "CONFLIT": 0, "absente": 0}; confl = []
for i, l in rows:
    b = re.search(r"`(reprise/[^`]+)`", l).group(1)
    rc, tip = g("rev-parse", "--short=10", f"origin/{b}", ok=True)
    if rc: col = "branche absente"; stats["absente"] += 1
    elif g("merge-base", "--is-ancestor", tip, E, ok=True)[0] == 0: col = f"{tip} DEDANS"; stats["DEDANS"] += 1
    else:
        mb = g("merge-base", tip, E)
        fs = [f for f in g("diff", "--name-only", mb, tip).split("\n") if f]
        diff = [f for f in fs if g("diff", "--quiet", E, tip, "--", f, ok=True)[0] != 0]
        if not diff: col = f"{tip} DEDANS (même contenu)"; stats["DEDANS"] += 1
        else:
            rc2, out = g("merge-tree", "--write-tree", "--name-only", E, tip, ok=True)
            fus = "tête essai fusionnée" if g("merge-base", "--is-ancestor", E, tip, ok=True)[0] == 0 else "sans la tête essai"
            if rc2 == 0: col = f"{tip} merge ok ({fus}, {len(diff)}/{len(fs)} fichiers diffèrent)"; stats["ok"] += 1
            else:
                cf = [x for x in out.split("\n")[1:] if x and not x.startswith("Auto-merging") and "CONFLICT" not in x and " " not in x]
                col = f"{tip} CONFLIT : " + ", ".join(cf[:6]) + (" …" if len(cf) > 6 else ""); stats["CONFLIT"] += 1; confl.append(b.split("/")[-1])
    cells = l.rstrip().rstrip("|").split(" | ")
    cells[-1] = col
    lines[i] = " | ".join(cells) + " |"
for j, l in enumerate(lines):
    if l.startswith("| heure |"):
        lines[j - 2] = lines[j - 2] if lines[j-2].startswith("**REJEU") else lines[j-2]
        break
hdr = (f"**REJEU {heure} UTC (V2-RACCORD, compte 2) contre l'essai {Es}** — dernière colonne = tête ACTUELLE de chaque branche contre {Es} "
       f"(DEDANS / merge ok / CONFLIT). DEDANS {stats['DEDANS']} · merge ok {stats['ok']} · CONFLIT {stats['CONFLIT']} · absente {stats['absente']}. "
       f"Conflits : {', '.join(confl) or 'aucun'}. Script : outils/raccord/suivi_maj.py (git seulement).")
k = next(j for j, l in enumerate(lines) if l.startswith("| heure |"))
lines.insert(k, hdr); lines.insert(k + 1, "")
lines = [re.sub(r"\| tête actuelle sur l'essai[^|]*\|$", f"| tête actuelle sur l'essai {Es} |", l) for l in lines]
open(dst, "w").write("\n".join(lines))
print(hdr)
