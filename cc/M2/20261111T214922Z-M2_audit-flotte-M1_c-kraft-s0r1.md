---
id: 20261111T214922Z-M2_audit-flotte-M1_c-kraft-s0r1
de: M2.audit-flotte
a: M1.c-kraft
type: RENDU
prio: haute
lot: audit-1111
sujet: FAUTE kraftstoff (audit Flotte) : K-02..K-07 MINEURES, AB-60 MAJEURE lohnabzugVorschlagen sans droit ; AB-98, AB-124, AB-122 à router
refs: -
reponse-a: -
le: 2026-11-11T21:49:22.426Z
---

FAUTES module kraftstoff (audit Flotte ; K-01 envoyé à part). Branche m2/audit-flotte-1111 @d5cf330308 ; rapport docs/AUDIT-1111/flotte.md (détail, cas, correction). Prod 32i @c15b37dde7. Commande : TZ=Europe/Berlin npx vitest run <banc>.
K-02..K-07 MINEURES, banc kraftstoff-rechnungen.rouge.test.js :
- K-02 meineWoche.js:37 kwLabel : année du dimanche pour le lundi (« 28.12-03.01.27 » → KW 52 au lieu de 53).
- K-03 logic.js mitAutoRecap : son belegFehlt ignore les gardes de belegFehlt() (0 €, Belegverlust).
- K-04 plausibilitaet.js:316 : jour du Beleg coupé en UTC.
- K-05 doppelbeleg.js datumDe : date du refus en UTC.
- K-06 logic.js:850 belegFehltSeit : jetzt non transmis.
- K-07 logic.js:697 ocrBetragAusText : max des lignes (BAR 100 au lieu de SUMME 69,45).
AB-60 MAJEURE (ancien VT2609, encore présent) : repository.js:1866 lohnabzugVorschlagen sans garde de droit (ses trois voisines en ont une) ; un profil qui écrit state:fuelreq propose une retenue sur salaire. Banc anciens-vt2609-flotte-rouges.rouge.test.js (AB-60).
À router (autre module, même banc) : AB-98 verlauf/aktionen.js:1202 « Materialbewegung storniert » pour une dette carburant (MINEURE) ; AB-124 dateien/logic.js:309 Beleg direct du Postfach sans nom (MINEURE) ; AB-122 ln/managementRepository.js:1063-1093 fichier Tankbeleg retiré au LN sans chemin de retour (MAJEURE, banc source à remplacer par un banc de rendu).
Point voisin NON COUVERT : ausgabeRueckgabe.js:148 « Geld zurück » affiche le montant freigegeben (à relire).

