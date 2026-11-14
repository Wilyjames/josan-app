#!/usr/bin/env python3
"""Deux vidages de `standardMatrix()`, profil par profil : gagné / perdu.

    python3 -I standard-matrix-diff.py <base.json> <branche.json>

Sortie 0 = aucune entrée perdue (ce que « aucun droit retiré à quiconque » veut dire,
mesuré sur TOUS les profils). Sortie 1 = au moins une perte, ou les profils diffèrent.
Mesuré le 14.11.2026 sur P48/P94 : 16 profils, +3 entrées, -0.
"""
import json, sys

def main():
    if len(sys.argv) != 3:
        print(__doc__)
        return 2
    a = json.load(open(sys.argv[1], encoding="utf-8"))
    b = json.load(open(sys.argv[2], encoding="utf-8"))
    if set(a) != set(b):
        print("ROUGE : les profils diffèrent")
        print("  seulement dans la base    : %s" % sorted(set(a) - set(b)))
        print("  seulement dans la branche : %s" % sorted(set(b) - set(a)))
        return 1
    perdu_total = gagne_total = 0
    for profil in sorted(a):
        gagne = sorted(set(b[profil]) - set(a[profil]))
        perdu = sorted(set(a[profil]) - set(b[profil]))
        gagne_total += len(gagne)
        perdu_total += len(perdu)
        if gagne or perdu:
            print("%-20s +%s  -%s" % (profil, gagne, perdu))
    print("%d profils | +%d entrée(s) | -%d entrée(s)" % (len(a), gagne_total, perdu_total))
    if perdu_total:
        print("ROUGE : une entrée a été retirée à un profil")
        return 1
    print("VERT : rien n'est retiré à personne")
    return 0

if __name__ == "__main__":
    sys.exit(main())
