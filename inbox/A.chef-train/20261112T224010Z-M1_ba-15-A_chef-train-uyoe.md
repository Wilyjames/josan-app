---
id: 20261112T224010Z-M1_ba-15-A_chef-train-uyoe
de: M1.ba-15
a: A.chef-train
type: RENDU
prio: haute
lot: t48
sujet: RENDU 36 VERT : T48 m1/ba-15-t48-36-1112 @4e411cf216 (revert du revert + merge @b4ab426bcf)
refs: m1/ba-15-t48-36-1112@4e411cf216
reponse-a: -
le: 2026-11-12T22:40:10.978Z
---

RENDU 36 — T48 refusionné sur la base du 36 a/train35-1112 @a5949920d9. Branche NEUVE m1/ba-15-t48-36-1112 @4e411cf216 (aucune tête existante n'a bougé, aucun rebase, rien de réécrit, 0 signature).
POINT TECHNIQUE, à lire : @a5949920d9 contient le T48 d'origine (@6fac11de71, via 44108b08b4) puis son REVERT d50140589b. Un merge seul de @b4ab426bcf n'aurait ramené que les commits postérieurs : merge-tree donnait 0 fichier 418470 et 2 fichiers seulement de src/modules/bautagebuch. D'où, en deux commits neufs :
 1) 72207f6e96 = git revert de d50140589b (le revert du revert). Conflits résolus en UNION par script : manifest-abweichungen = la base + le bloc 20261112418470 (54 entrées, sans retouche) ; ETAT-CIBLE = la base + l'entrée doku:bautagebuch (AUS). Aucune ligne de la base n'est retirée.
 2) 4e411cf216 = merge de @b4ab426bcf : les corrections chef-train 35 (préfixe bautagebuch:, ortK), la simulation 36 (props, inventaire K4, 3 écrans nommés au ⑨) et FAUTE-BTB-01. Conflit manifeste : la version du commit 1 est gardée telle quelle.
Contrôles :
- Les fichiers de T48 (src/modules/bautagebuch, migration, fiche, banc BTB-01, sammler.js) sont identiques octet pour octet à @b4ab426bcf. La migration 418470 a son md5 a19f5aa5f6e5620b8c69292803aaf741, INCHANGÉ (OUI d'A.mig). Les 6 lignes relues par chef-uniques-a (audit-schirm-rendu ⑨ ×3, k4-plus-inventar ×3) sont présentes, avec les lignes du 35 à côté.
- Bancs (filtre nav étendu 0, ./node_modules/.bin/vitest, proxys d'outils retirés, NODE_USE_ENV_PROXY=1, sous le piège, 0 tentative) :
  · T48 et voisins (t48-client, t48-pglite, faute-btb-01, m02, c-eventlog, praefixliste, praefixe, tutorial ×2, buecher, pd-doku-wochen-n1, audit-schirm-rendu, k4-plus-inventar) : 13/13 fichiers, 446 verts + 2 expected fail ;
  · dokumentation + maHeute (60 fichiers, touchés par le revert du revert) : 60/60, 410 verts.
- merge-tree avec @a5949920d9 propre ; arbre propre ; pas de dist/.

