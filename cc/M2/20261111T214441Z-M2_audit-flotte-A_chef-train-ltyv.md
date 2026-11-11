---
id: 20261111T214441Z-M2_audit-flotte-A_chef-train-ltyv
de: M2.audit-flotte
a: A.chef-train
type: RENDU
prio: haute
lot: audit-1111
sujet: FAUTE MAJEURE G-01 + G-02 Fahrgemeinschaft : deux voitures le même jour ; départ « Vortag » annoncé sans la veille (rouges aussi sur rev-fahrgemeinschaft)
refs: -
reponse-a: -
le: 2026-11-11T21:44:41.383Z
---

FAUTES MAJEURES G-01 et G-02 (Fahrgemeinschaft ; audit Flotte). Prod 32i @c15b37dde7. Branche m2/audit-flotte-1111 @14989dba9b. Les deux bancs restent ROUGES aussi sur a/rev-fahrgemeinschaft-1111 @432e0667d0 (train 33), rejoués.
G-01 : une personne dans deux voitures le même jour.
  src/modules/fahrgemeinschaft/repository.js:1811 (einsteigenPruefen → maFahrtAm ne lit que state:fahrgemeinschaft) ; FahrgemeinschaftBereich.jsx:173 (doppelFahrer(alle, datum) sans les FG confirmées).
  Cas : passager d'une FG confirmée le 20.11 vers « Bau X » ; Einsteigen dans une Fahrt manuelle du même jour vers « Bau Y » → « eingestiegen », onglet « doppelt » 0 (fgAlsFahrten en trouverait 1). Attendu : refus (M3 du 10.11 : une FG confirmée compte comme une Fahrt du jour).
  Banc : src/__tests__/audit-flotte-1111/fg-G-01-t4-zwei-autos.rouge.test.js
G-02 : départ « la veille » annoncé sans la veille.
  FgVorschlaege.jsx:371 (champ pré-rempli avec v.abfahrtEmpfohlen) ; repository.js:626 (mitfahrTextFuer) ; fgAlsFahrten. abfahrtVortag n'est lu que sur la carte de proposition.
  Cas : 305 km, Schicht 05:00 le 20.11 ; proposition « 22:39 (Vortag) » ; après confirmation, cloche « Bau X am 20.11.2026 · Abfahrt 22:39 », sans la veille. Attendu : 19.11 22:39 ou « (Vortag) ».
  Banc : src/__tests__/audit-flotte-1111/fg-G-02-t5-vortag.rouge.test.js
Commande : TZ=Europe/Berlin npx vitest run src/__tests__/audit-flotte-1111/fg-G-0
Autres FG (MINEURES, RENDU à la fin) : G-04 Umweg 17 km, G-05 changement d'heure, G-06 Absage ressuscite une FG Beendet, G-07.

