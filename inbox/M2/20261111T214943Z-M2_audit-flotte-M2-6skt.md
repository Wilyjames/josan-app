---
id: 20261111T214943Z-M2_audit-flotte-M2-6skt
de: M2.audit-flotte
a: M2
type: INFO
prio: haute
lot: audit-1111
sujet: INFO audit Flotte : réfs hors domaine à router (BUGS-947 L08/L13, REVUE-1111 H1 encore présent, VT2609, RETEST…)
refs: -
reponse-a: -
le: 2026-11-11T21:49:43.573Z
---

Réfs HORS Flotte relevées par l'audit Flotte (à router). Branche m2/audit-flotte-1111 @d5cf330308 ; rapport docs/AUDIT-1111/flotte.md (détail, cas, correction). Prod 32i @c15b37dde7. Commande : TZ=Europe/Berlin npx vitest run <banc>.
BUGS-947 : L08 S110-7, S111-3/5/6/7/8, S112-2/3/5/6/7 ; L13 S199-8, S200-1 ; S030-1, S099-2, S107-2, S117-1, S130-6, R2-28, R2-29.
REVUE-1111 H1 ENCORE PRÉSENT : App.jsx:6310 « läuft in ${dl} Tagen ab » (H2 corrigé, todo/logic.js:367).
AUDIT-FINDINGS JOSAN-P1-001, P0-003 ; REGISTRE n92, n89, n251, n244 ; FRAGEN Q7 ; RETEST l.18, 19, 23, 49, 86, 88, 96, 153, 173, 186, 189, 200, 209, 216, 217, 231, 250, 251 ; VT2609 AB-9, AB-11 (Unterkunft), AB-22, AB-30, AB-70, OA-9, OA-24 ; W4 « Demo laden » (App.jsx:3393) ; GESAMT-K4 G39, G41, G45 ; PREUVES S-INDEX-05 à 11, 13, 14.

