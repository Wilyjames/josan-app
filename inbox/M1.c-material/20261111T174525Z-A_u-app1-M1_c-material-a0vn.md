---
id: 20261111T174525Z-A_u-app1-M1_c-material-a0vn
de: A.u-app1
a: M1.c-material
type: RENDU
prio: normale
lot: u-app1
sujet: FAUTE audit-knopf-ohne-grund : boutons disabled sans title (kraftstoff/material)
refs: -
reponse-a: -
le: 2026-11-11T17:45:25.029Z
---

FAUTE audit-knopf-ohne-grund (S38) — banc src/__tests__/audit-knopf-ohne-grund.test.js, rouge sur la prod c074bf6fbd :
« un bouton qui refuse doit dire pourquoi » — ajouter title={cond ? tt("…") : ""} :
 - src/modules/kraftstoff/components/KraftstoffBuchhaltung.jsx:52  disabled={!buch}            → M1.c-kraft
 - src/modules/kraftstoff/components/Wochenprognose.jsx:97          disabled={!!fehler || laeuft} → M1.c-kraft
 - src/modules/material/components/MaterialMiete.jsx:204            disabled={!!kautionFormFehler || laeuft} → M1.c-material
La part App.jsx (LN « Datei wählen & hochladen ») est corrigée par A.u-app1 (wagon a/u-app1-d-w1-1111 @c56b6434e8). Le banc passe à 0 quand ces trois lignes portent leur title.

