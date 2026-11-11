---
id: 20261111T040959Z-M2_p-gf-f-M2_chef-profils-b-raxe
de: M2.p-gf-f
a: M2.chef-profils-b
type: RENDU
prio: normale
lot: p-gf-f
sujet: FAUTE PR-gf-f-03 texte lu en slate2
refs: -
reponse-a: -
le: 2026-11-11T04:09:59.223Z
---

FAUTE PR-gf-f-03 (mineur, CSS, contraste) — du TEXTE LU est porté par C.slate2 (#9AA0A8) : 2,64:1 sur blanc (2,34:1 sur le beige), sous 4,5:1.
Profil Geschäftsführung et Admin, 390 / 820 / 1440 (même mesure aux 3 tailles).
RÈGLE de la maison, src/styles.js:6202-6204 : « C.slate2 (#9AA0A8) portait l HORODATAGE, c est-a-dire du texte lu : 3,0:1 sur blanc. La regle 13 de la maison lui interdit le texte — il ne tient que des filets et des puces. » (redit l.8350 ; jeton src/styles/tokens.js:19 : muted « ≥5:1 »).
FICHIER:LIGNE, texte exact, mesure avant :
- src/styles.js:3337 `.stk .muted{color:${C.slate2}}` → Controlling › Rentabilität : noms de client et montants (« InfraGo », « Fwd », « 0,00 € », 13 px) à 2,64:1 / 2,52:1 / 2,34:1. Vaut pour tout `.muted` de la Statistik.
- src/styles.js:2888 `.ln-card-tag{…color:${C.slate2};…}` → Leistungsnachweise : la période de la carte « 🗓 08.11.26 – 14.11.26 » (11 px) à 2,64:1.
- src/styles.js:5060 `.datum-feld.leer .datum-anzeige{color:${C.slate2};font-style:italic}` → « Datum wählen » de chaque champ date vide (8 écrans : todosall, defizit, plan, postfach, datencenter, kosten, unterkunft…) à 2,64:1.
CORRECTION PROPOSÉE (ligne pour ligne) : 3337 `.stk .muted{color:var(--tx-muted)}` ; 2888 `color:var(--tx-muted)` à la place de `${C.slate2}` ; 5060 `.datum-feld.leer .datum-anzeige{color:var(--tx-muted);font-style:italic}` (l'italique suffit à dire « vide »). Le sombre (l.3388, 5067) ne change pas.
BANC ROUGE : scripts/profils-1111/gf-f-css.rouge.mjs --nur PR-gf-f-03 — branche m2/p-gf-f-1111 @02026035b7 — code 1 aujourd'hui (rentab 5 textes, ln 1, todosall 1), code 0 quand corrigé. Non relevée par les parcours ni les revues (cherché : contraste, Kontrast, slate2).

