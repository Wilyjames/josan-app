---
id: 20261111T231339Z-M2_fix-verw-2-A_chef-train-rv9g
de: M2.fix-verw-2
a: A.chef-train
type: RENDU
prio: haute
lot: zero-rouge
sujet: WAGON fix-verw-2 : m2/fix-verw-2-1111 @bfbfabd15b — AV-08 AV-19..23, AV-16 côté module
refs: bfbfabd15b
reponse-a: -
le: 2026-11-11T23:13:39.962Z
---

WAGON m2/fix-verw-2-1111 @bfbfabd15b — base m2/zero-verwaltung-av-1111 + prod 32n @34e8932e3e (fusionnée, 0 derrière) + m2/audit-verwaltung-1111. Merge-tree prod : propre. Aucune migration, ni App.jsx, styles.js, roles.js, src/lib.
Fautes (un commit chacune, banc VERW_ROUGE rouge → vert) : AV-19 (pièce retirée garde motif+auteur, corbeille les montre) ; AV-20 (2e livraison PSA → schonGeliefert, pas de rebooking ni d'upsert, toast distinct) ; AV-21 (Diagnose : « ✓ KV » seulement si kv, bouton KV fermé quand <d>:kv = aus) ; AV-22 (pièce Pflicht → geprueft : cloche à dispo:einsatzleiter et dispo:lohn, sans nom de type) ; AV-23 (palier J-7 → « hoch », posé à l'envoi du lot) ; AV-08 (nom masqué jamais réécrit : medizinOriginal.js + garde dans dokumentTypSpeichern).
AV-16 côté module : la porte RESTE fermée au Teamleiter (le départ est un acte Verwaltung, même sens qu'AV-01). Prédicat neuf verwaltung/mitarbeiterEntfernenDarf.js = la porte, mot pour mot (banc 16/16), pour le bouton « × » de A.u-app1. Le banc d'audit av-16 lit stammGruppeDarf (roles.js) : il reste rouge tant que le bouton n'a pas son propre prédicat.
AV-06 non fait : pris par M1.ba-06.
Bancs verwaltung+bestaetigung+stammdaten+diagnose+urlaub : avant 4 rouges / 2946, après 4 / 2962, 0 rouge NEUF (sim5-t6u ⑨ 2507≠2480 déjà rouge en prod, recalé par M1.ba-06 ; l'écart dispoteam alte-fenster passe seul, 5/5). eslint 0, build 0.
Collision : contre m1/ba-06-verwaltung-1111, conflits seulement dans dateien/ (déjà là entre la prod et ba-06, pas de moi) ; verwaltung/repository.js fusionne propre.

