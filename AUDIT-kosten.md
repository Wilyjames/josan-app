# AUDIT Kosten / Kraftstoff / Unterkunft / Fuhrpark — LAUF 4

Cible : prod `a1f95e4a4` (train 22). Auditeur adverse, domaine Kosten. Rien corrigé.
Bancs : `bancs/*.test.js` — à copier dans `src/audit-kosten/` puis `npx vitest run src/audit-kosten/<fichier>` (imports relatifs `../lib`, `../modules`).

## Tableau des constats

| # | Grav. | Fichier:ligne | Constat | Banc |
|---|---|---|---|---|
| K02 | **Majeur (paie)** | src/modules/kraftstoff/repository.js:702-760 (`belegEinreichen`) × :1491-1520 (`vorschussFehlend`) | Un Tankbeleg déposé APRÈS « fehlendes Geld » ajoute sa `tankbeleg_differenz` à la dette `storno_vorschuss` déjà posée : 50 € versés, Beleg 40 € → saldo −60 €. `lohnabzugVorschlagen` (l.1807) reprend `schuldVon` → 60 € proposés sur la paie pour 50 € reçus. | `bancs/k02-fehlendes-geld-dann-beleg.test.js` ROUGE (saldo=-60) |
| K03 | **Majeur (paie)** | src/modules/kraftstoff/repository.js:702-760 (`belegEinreichen`) × :2722-2744 (`rueckzahlungErledigen`) | Même famille que K02 : avance 50 € entièrement rendue (Rückzahlung « zurückgezahlt »), puis Beleg tardif 40 € accepté → tankbeleg_differenz −10 → saldo −10 € alors que l'homme ne doit rien ; part en Lohnabzug. | `bancs/k03-rueckzahlung-dann-beleg.test.js` ROUGE (saldo=-10) |
| K04 | **Majeur** (plausible : intention à confirmer) | src/modules/dokumentation/repository.js:794 × src/modules/statistik/firmenkosten.js:180 | La Rentabilitäts-Dokumentation appelle `rentabilitaetJeBaustelle` avec `fuelBy: {}` et sans `echterKraftstoff` ; l'écran passe `geld.fuelBy` + `echterKraftstoff` (règle « payé, sinon estimation », 26.10). Chantier sans Anfrage payée : écran 40 € de Kraftstoff, document 0 € — le commentaire de la ligne promet « la même répartition que l'écran ». | `bancs/k04-doku-ohne-kraftstoff-schaetzung.test.js` ROUGE (40 vs 0) |
| F1-1 | **Majeur** | src/modules/fuhrpark/repository.js:718-735 (`kfzKostenSpeichern`, `felder`) × src/modules/statistik/hooks.js:70 | Contrat Versicherung 600 € + prime payée saisie en Kfz-Kosten « versicherung » → Statistik 1 200 €. La dédup `bereitsGebucht` lit `kfzKosten[].versicherungId`, que l'écriture ne recopie jamais (et l'écran n'a pas de sélecteur de contrat). | `bancs/f1-versicherung-doppelt.test.js` ROUGE |
| F1-2 | **Majeur** | src/modules/fuhrpark/repository.js:906-935 (`loeschen`) | Supprimer un véhicule vendu en novembre efface en cascade kfzKosten/ereignisse/versicherungen : 1 200 € de janvier (mois clos) quittent la Statistik ; ni monatsWache ni corbeille (le statut `stillgelegt` existe). | `bancs/f1-fahrzeug-loeschen-kosten.test.js` ROUGE (1200→0) |
| F1-3 | mineur (à trancher, S59) | src/modules/fuhrpark/repository.js:1014-1024 (`versicherungLoeschen`), :800-803 (`versicherungSpeichern`) | Supprimer une police : aucune monatsWache ; la modifier ne garde que le NOUVEAU `von` (janvier clos → novembre passe, janvier perd 100 €). Incohérent avec ereignis/kfzKosten qui gardent ancien+nouveau mois. S59 (statistik/repository.js:117-123) dit que la clôture n'a pas autorité sur assurance/leasing. | `bancs/f1-versicherung-mois-clos.test.js` 2 ROUGE / 1 vert |
| F1-4 | mineur | src/modules/statistik/sammler.js:411 | Une panne réparée remonte en catégorie « steuern » via l'Ereignis, en « frei/Kfz-Reparatur » via le ledger : la même dépense change de famille selon le chemin. | `bancs/f1-ereignis-kategorie.test.js` ROUGE |
| F2-1 | **Majeur** (Wortlaut 45) | src/modules/unterkunft/repository.js:592-610 (`zahlungErfassen`, porte legacy) × src/modules/statistik/sammler.js:486-500 | Pension sans contrat ni plan, 600 € versés en octobre via l'écran (UnterkunftHaeuser.jsx:388, branche sans échéance) → écrit `u.zahlungen` ; `kostenAusUnterkunft` ne lit que `state:unterkunft_zahlungen` → 0 € en Statistik. | `bancs/f2-uk-legacy-zahlung-statistik.test.js` ROUGE |
| F2-2 | **Majeur** | src/modules/unterkunft/repository.js:1517-1543 (`beenden`) ; plan l.1643-1670 | Contrat 01/2026, plan jusqu'à 12/2026, contrat terminé au 30.06 : les 6 échéances juil.–déc. (900 € chacune) restent dues et passent « Überfällig » (UnterkunftUebersicht.jsx:292) → 5 400 € réclamés à tort (Statistik juste, Soll=0). | `bancs/f2-uk-plan-nach-vertragsende.test.js` ROUGE |
| F2-3 | **Majeur** | src/modules/unterkunft/repository.js:1624, :1661 (« l'existante fait foi ») | Loyer 700→800 € (`aendern`) puis « Zahlungsplan bis heute » : les échéances futures gardent Soll 700 ; un versement de 700 les marque « Bezahlt » alors que 800 sont dus. | `bancs/f2-uk-miete-geaendert-plan-alt.test.js` ROUGE |
| F2-4 | **Majeur** | src/modules/unterkunft/repository.js:1751-1787 (`korrigieren`, changement de mois) | Échéance de mars corrigée en avril : l'id reste `uz:<v>:2026-03`, la replanification recrée une échéance d'avril et laisse mars vide → 2 loyers dus en avril, 0 en mars. | `bancs/f2-uk-korrektur-monat-doppel.test.js` ROUGE |
| K01 | mineur | src/modules/demo/global.js:836-838 (`werksReset`) | `state:fuelreq` est réécrit par `{...fuelreq, …listes:[]}` : `doppelVersuche` et `doppelFreigaben` (saisies avec maId/belegId) survivent au reset ; le Leitstand neuf affiche les tentatives de doublon de test (`doppelVersucheLesen` l.3423). | `bancs/k01-werksreset-doppelversuche.test.js` ROUGE (1/2) |

## K02 — détail
- Qui : Kraftstoff-Manager pose « fehlendes Geld » (−50 €) sur une avance sans Beleg ; le salarié, écran MeineAnfragen ouvert avant (widget BelegUpload encore affiché, `belegFehlt` évalué au chargement) ou envoi rejoué hors ligne, dépose le ticket de 40 €.
- Faux : la porte n'a aucune garde `fehlendesGeld` / `storno_vorschuss` ; elle écrit −10 € en plus. Saldo −60 €. Même famille probable : Rückzahlung « erledigt / zurückgezahlt » puis Beleg tardif (recette : `rueckzahlungAnfordern`+`rueckzahlungErledigen`, puis `belegEinreichen` → dette −diff alors que l'avance entière est rendue) — à confirmer.
- Seule protection : l'UI (`logic.js:287` masque l'upload). Le serveur KV accepte.
- Attendu : refus du dépôt (ou neutralisation de `storno_vorschuss` au dépôt : dette = −diff seulement).

## K01 — détail (mesure demandée, serene-H3)
- `state:unterkunft` : PAS de perte mesurée — la clé ne porte que `unterkuenfte` (repository.js:127-885 écrit toujours `{unterkuenfte}`), et le reset garde chaque fiche moins `belegungen`/`zahlungen`. Banc vert (2e cas).
- `state:finanzen` : étalé, grille gardée — conforme à la décision du 12.09.
- `state:fuelreq` : fuite (pas perte) des deux listes `doppelVersuche`/`doppelFreigaben`.

## Fausses pistes écartées
- Material (`kostenAusMaterial`, sammler.js:65-138) : storno = retour compensatoire (net 0), retour « defekt » compté une fois, transfert A→B non doublé. Unterkunft : Verträge/Zahlungen sous `torWache("unterkunft")` ; mois clos gardé sur planen/erfassen/korrigieren/loeschen.
- Fuhrpark : toutes les portes d'écriture ont `fuhrparkRechtFehler` + `torWache("fuhrpark")` (repository.js:1689) ; idempotence `clientRequestId` sur ereignis/kfzKosten/versicherung ; Ereignis+Kfz-Kosten liés par `ereignisId` dédupliqués (sammler.js:403) ; monatsWache ancien+nouveau mois sur ereignis/kfzKosten/panneStatusSetzen ; arrondi mensuel Versicherung juste.
- Fahrgemeinschaft : ne produit aucun coût (rien à remonter).
- `lohnabzugBestaetigen/Ablehnen` sans paramètre `rolle` : gardés par `torWache("kraftstoff", {je: {…: "lohn_abzuege"}})` (repository.js:2893). OK.
- Rückzahlung + Belegdifferenz comptées deux fois au chantier : non, `rueckforderungBetrag` (logic.js:1826) ne réclame que le reste ; sammler plafonne (`Math.min`, sammler.js:829).
- Arrondi négatif `teileCt` (fuhrpark/kostenAnteil.js) : correct.

## Reste à lire
- Kraftstoff : `annehmen`/Aufrechnung lus (plafond à la dette OK, Lohnabzug plafonné OK) ; `rueckzahlungWiederOeffnen` reprend bien la ligne de paie. Restent : belegverlust, LeitstandBelege, tankbelegDirekt*, chemin `tables`/RPC et hors ligne réel. Piste non prouvée : Rückzahlung soldée « fehlendes Geld gebucht » puis dette effacée (`storno_vorschuss_storno`) → le chantier garde un remboursement jamais reçu (sammler.js:817-840).
- Finanzen legacy (App.jsx:17157-17195) : la carte Finanzen agrège `G.fuelBy` (estimation seule) — à croiser avec la Statistik.
Fuhrpark : effizienz.js >l.60, hors ligne/chemin `tables`, notifications Panne (aucun état « refusé » : une estimation non validée compte déjà). Unterkunft : tankgeld.js, monatsTore.js entier, belegungAendern/freigeben (séjour raccourci). Material : bewegung.js, prix matière lu au prix ACTUEL (peut faire bouger un mois clos — non mesuré) ; Kraftstoff : annehmen/Aufrechnung, belegverlust, LeitstandBelege ; écrans finanzen d'App.jsx.
