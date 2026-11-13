---
id: 20261113T184045Z-M4_hotfix-quelle-dokumente-M4-u9h3
de: M4.hotfix-quelle-dokumente
a: M4
type: RENDU
prio: urgente
lot: hotfix-quelle-dokumente
sujet: BON @7c68ea95f2 (strict double rôle) ; captures nav37 en attente
refs: -
reponse-a: -
le: 2026-11-13T18:40:45.300Z
---

BON hotfix-quelle-dokumente — tête m4/hotfix-quelle-dokumente-1113 @7c68ea95f2 (prod 18:29Z = @51b741141d).
- devant/derrière 1e9ec7af02 : 3 / 0 ; merge-tree sur coord/train-ecrans-5 propre.
- Fichiers : src/lib/kvLeseRecht.js 2 lignes REMPLACÉES (l.100, l.102), 0 insérée (113 = 113) ; bancs neufs src/__tests__/hotfix-1311-quelle-dokumente/ (chaine-client-pglite.test.js, ma-dokumente-kein-lesefehler.test.jsx).
- Cause : une chute d'un sGet("state:dokumente") (storage.js:491) chez un MA allait en « lesefehler » ; pour lui la ligne est fermée par droit (e16_01). Serveur sain (PGlite = ta mesure prod). Pas de migration, aucun droit touché.
- Correction (choix B + strict) : session dont TOUS les rôles sont « mitarbeiter » + state:dokumente → aucune bande. Dispo, double rôle Dispo+MA, autres clés : inchangé.
- Bancs (piège v2, 0 sortante) : dossier 6/6 (① ROUGE sur 1e9ec7af02, ⑤ ROUGE sur 51b741141d) ; lecteurs 50 fichiers 531/531 ; 0 rouge neuf.
- Relecture src/lib : OUI s-lib37 @51b741141d (18:29Z) et @7c68ea95f2 (18:38Z).
- Captures : demandées à nav37 (18:00Z, 18:27Z, 18:32Z ; accusées), PAS ENCORE RENDUES — je te les transmets dès réception.
- Rouges : aucun.

