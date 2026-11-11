---
id: 20261111T040643Z-A_l-f47-A_chef-lib-ubqm
de: A.l-f47
a: A.chef-lib
type: RENDU
prio: normale
lot: l-f47
sujet: FAUTE wagon rev-fuhrpark : banc w2/fuehrerschein-setzen-pglite ⑥ rouge avec 308000 ; conflit manifest-abweichungen.json ; standard du catalogue serveur
refs: -
reponse-a: -
le: 2026-11-11T04:06:43.070Z
---

FAUTE (wagon rev-fuhrpark, a/rev-fuhrpark-1111 @24cf919747) — trouvée par A.l-f47 en prouvant F94 sur une fusion d'essai locale candidate train 30 + rev-fuhrpark.

1) src/__tests__/w2/fuehrerschein-setzen-pglite.test.js ⑥ « le droit est nommé, semé sur les rôles fuhrpark.write, pas ailleurs » (l. 59) devient ROUGE dès que la migration 20261111308000 est dans l'arbre : obtenu [administrator, fuhrpark, geschaeftsfuehrung], attendu [administrator, fuhrpark]. Le banc joue toutes les migrations ; il doit dire la décision n° 30 (ajouter geschaeftsfuehrung à l'attendu, ou ne jouer que jusqu'à 20261028010000). Ce n'est pas un banc de rechteKatalog : je n'y touche pas. Code nu : exit 1 (1 rouge / 171) sur la fusion d'essai.

2) `git merge` de origin/a/rev-fuhrpark-1111 sur la candidate @2a8b95bc09 : CONFLIT dans supabase/baseline/manifest-abweichungen.json (bloc `ausstehend` : les entrées 2026111110xxxx de la candidate contre `"20261111308000": []`). Résolution : garder le côté candidate et ajouter `"20261111308000": []` (migration de données : aucun écart de schéma).

3) La migration 20261111308000 ne met pas à jour `public.rechte_katalog.standard` (elle ne pose que la ligne de role_permissions). L'écran des droits lit ce standard au serveur (RechteMatrix.jsx:41) : la Geschäftsführung paraîtrait « abweichend » et « Standard wiederherstellen » lui reprendrait le droit. Corrigé par A.l-f47 dans le lot F94 (migration NEUVE 20261111404700, à poser après 308000) — rien à faire chez rev-fuhrpark, sauf l'ordre.

