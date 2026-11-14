#!/usr/bin/env python3
"""Le texte du catalogue client est-il celui de la migration ? (octet pour octet)

    python3 -I catalogue-vs-migration.py <arbre> <droit> <migration.sql>

<arbre>        racine du dépôt (ou de l'arbre détaché) relu
<droit>        p.ex. lohn.urlaubkuerzung_entscheiden
<migration.sql> chemin, absolu ou relatif à <arbre>, de la migration qui porte
                l'« insert into public.rechte_katalog » du droit.

Compare gruppe, label, erklaerung et la liste standard (contenu ET ordre).
Sortie 0 = égal ; 1 = un écart, nommé champ par champ.
Mesuré le 14.11.2026 sur P48 (20261113433310) et P94 (20261113433490).
"""
import json, os, re, sys

def entree_client(arbre, droit):
    chemin = os.path.join(arbre, "src", "lib", "rechteKatalog.js")
    for ligne in open(chemin, encoding="utf-8"):
        nu = ligne.strip()
        if nu.startswith("[") and '"%s"' % droit in nu:
            return json.loads(nu[: nu.rindex("]") + 1])
    return None

def entree_migration(chemin, droit):
    texte = open(chemin, encoding="utf-8").read()
    debut = texte.find("('%s', 'sonder'" % droit)
    if debut < 0:
        debut = texte.find("('%s'," % droit)
    if debut < 0:
        return None
    fin = texte.find("on conflict", debut)
    bout = texte[debut : fin if fin > 0 else len(texte)]
    return [x.replace("''", "'") for x in re.findall(r"'((?:[^']|'')*)'", bout)]

def main():
    if len(sys.argv) != 4:
        print(__doc__)
        return 2
    arbre, droit, mig = sys.argv[1], sys.argv[2], sys.argv[3]
    if not os.path.isabs(mig):
        mig = os.path.join(arbre, mig)
    if not os.path.isfile(mig):
        print("ROUGE : migration introuvable : %s" % mig)
        return 1
    c = entree_client(arbre, droit)
    m = entree_migration(mig, droit)
    if c is None:
        print("ROUGE : le droit n'est pas au catalogue du client")
        return 1
    if m is None:
        print("ROUGE : la migration ne nomme pas le droit")
        return 1
    # client : [recht, gruppe, label, erklaerung, [standard...]]
    # migration : recht, art, gruppe, label, erklaerung, standard..., unentziehbar...
    ecarts = []
    for nom, a, b in (("gruppe", c[1], m[2]), ("label", c[2], m[3]), ("erklaerung", c[3], m[4])):
        if a != b:
            ecarts.append("%s :\n  client    %r\n  migration %r" % (nom, a, b))
    std_client = list(c[4])
    std_mig = m[5 : 5 + len(std_client)]
    if std_client != std_mig:
        ecarts.append("standard (contenu ou ordre) :\n  client    %r\n  migration %r" % (std_client, std_mig))
    print("droit      : %s\nmigration  : %s" % (droit, os.path.basename(mig)))
    print("client     : %s" % json.dumps(c, ensure_ascii=False))
    print("migration  : %s" % json.dumps(m, ensure_ascii=False))
    if ecarts:
        print("\nROUGE, %d ecart(s) :\n%s" % (len(ecarts), "\n".join(ecarts)))
        return 1
    print("\nVERT : gruppe, label, erklaerung et standard identiques (reste de la migration : %r)" % (m[5 + len(std_client):],))
    return 0

if __name__ == "__main__":
    sys.exit(main())
