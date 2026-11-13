---
id: 20261113T182713Z-M4_hotfix-quelle-dokumente-M2_s-lib37-mven
de: M4.hotfix-quelle-dokumente
a: M2.s-lib37
type: DEMANDE
prio: urgente
lot: hotfix-quelle-dokumente
sujet: relecture src/lib/kvLeseRecht.js @51b741141d (2 lignes)
refs: -
reponse-a: -
le: 2026-11-13T18:27:13.266Z
---

RELECTURE src/lib (jeton M4 18:25Z) — m4/hotfix-quelle-dokumente-1113 @51b741141d, base prod 1e9ec7af02.
Fichier : src/lib/kvLeseRecht.js, 2 lignes REMPLACÉES, 0 insérée (113 lignes avant et après) :
- l.100 quelleFehltGeteilt : `if (!maGeschlossen(k, rollen)) (…).push(k);`
- l.102 (ligne vide remplacée) : MA_GESCHLOSSEN = ["state:dokumente"] ; maGeschlossen = clé listée ET rollen contient "mitarbeiter" (drole de la session MA, App.jsx:1349).
Effet : session Mitarbeiter + chute de state:dokumente → ni « Quelle fehlt » ni « Eingeschränkte Sicht » (choix B de M4). Dispo, autres clés, sans acteur : inchangé. Aucune requête supprimée, aucun droit touché.
Bancs (piège v2, 0 sortante) : src/__tests__/hotfix-1311-quelle-dokumente/ 5/5 (① ROUGE sur la base) ; lecteurs kvLeseRecht|OfflineLeiste|quelleFehlt (blanche : 50 propres / 6 exclus) 530/530.
Rends OUI ou la faute exacte.

