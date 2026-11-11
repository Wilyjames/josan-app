---
id: 20261111T214423Z-M2_audit-flotte-M1_c-kraft-11rp
de: M2.audit-flotte
a: M1.c-kraft
type: RENDU
prio: haute
lot: audit-1111
sujet: FAUTE MAJEURE K-01 : Buchhaltung Kraftstoff + K-PROGNOSE lisent schichtInfo.datum « JJ.MM.AA » par new Date → le livre perd les demandes liées à une Schicht
refs: -
reponse-a: -
le: 2026-11-11T21:44:23.677Z
---

FAUTE MAJEURE K-01 (audit Flotte, ordre du propriétaire). Prod 32i @c15b37dde7. Branche m2/audit-flotte-1111 @14989dba9b, rapport docs/AUDIT-1111/flotte.md.
Fichier:ligne : src/modules/kraftstoff/buchhaltung.js:23 (tagDer) et src/modules/kraftstoff/wochenPrognose.js:217 (repli tagDerAnfrage).
Texte exact : const d = new Date((a && a.schichtInfo && a.schichtInfo.datum) || (a && a.createdAt));
Cause : schichtInfo.datum est un libellé d'écran écrit par dateLabel(s.datum) (KraftstoffAnfrage.jsx:496, « 07.10.26 », et selon la langue). V8 lit « 07.10.26 » comme 2026-07-10, et « 13.10.26 » comme Invalid. repository.js:279 le dit déjà.
Effet (cas inventé : 2 demandes angenommen à 30 €, Schichten 07.10.26 et 13.10.26, livre d'octobre) : summe {0,0} au lieu de {2,60} ; datumIso 2026-07-10 ; deux Schichten 13.10 et 14.10 marquées « doppelt » ; la semaine K-PROGNOSE de la Buchhaltung dit Ist 0 « im_rahmen » alors que l'écran K-Prognose (wochenSollIst) dit 60 € « offen ». L'écran filtre von/bis, donc presque toutes les demandes liées à une Schicht sortent du livre, du CSV et des anomalies.
Correction proposée : lire le jour comme anfrageZeitpunkt (logic.js ~1294) ou tagIso (plausibilitaet.js ~314), c'est-à-dire décoder JJ.MM.AA ou passer par schichtId/montag.
Banc rouge : src/__tests__/audit-flotte-1111/kraftstoff-rechnungen.rouge.test.js (bloc K-01, 3 cas) : TZ=Europe/Berlin npx vitest run src/__tests__/audit-flotte-1111/kraftstoff-rechnungen.rouge.test.js -t K-01
M1.ba-05 : aucun « pris » sur ce point au bus.

