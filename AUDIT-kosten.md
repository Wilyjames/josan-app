# AUDIT Kosten / Kraftstoff / Unterkunft / Fuhrpark — LAUF 4

Cible : prod `a1f95e4a4` (train 22). Auditeur adverse, domaine Kosten. Rien corrigé.
Bancs : `bancs/*.test.js` — à copier dans `src/audit-kosten/` puis `npx vitest run src/audit-kosten/<fichier>` (imports relatifs `../lib`, `../modules`).

## Tableau des constats

| # | Grav. | Fichier:ligne | Constat | Banc |
|---|---|---|---|---|
| K02 | **Majeur (paie)** | src/modules/kraftstoff/repository.js:702-760 (`belegEinreichen`) × :1491-1520 (`vorschussFehlend`) | Un Tankbeleg déposé APRÈS « fehlendes Geld » ajoute sa `tankbeleg_differenz` à la dette `storno_vorschuss` déjà posée : 50 € versés, Beleg 40 € → saldo −60 €. `lohnabzugVorschlagen` (l.1807) reprend `schuldVon` → 60 € proposés sur la paie pour 50 € reçus. | `bancs/k02-fehlendes-geld-dann-beleg.test.js` ROUGE (saldo=-60) |
| K03 | **Majeur (paie)** | src/modules/kraftstoff/repository.js:702-760 (`belegEinreichen`) × :2722-2744 (`rueckzahlungErledigen`) | Même famille que K02 : avance 50 € entièrement rendue (Rückzahlung « zurückgezahlt »), puis Beleg tardif 40 € accepté → tankbeleg_differenz −10 → saldo −10 € alors que l'homme ne doit rien ; part en Lohnabzug. | `bancs/k03-rueckzahlung-dann-beleg.test.js` ROUGE (saldo=-10) |
| F1-1 | **Majeur** | src/modules/fuhrpark/repository.js:718-735 (`kfzKostenSpeichern`, `felder`) × src/modules/statistik/hooks.js:70 | Contrat Versicherung 600 € + prime payée saisie en Kfz-Kosten « versicherung » → Statistik 1 200 €. La dédup `bereitsGebucht` lit `kfzKosten[].versicherungId`, que l'écriture ne recopie jamais (et l'écran n'a pas de sélecteur de contrat). | `bancs/f1-versicherung-doppelt.test.js` ROUGE |
| F1-2 | **Majeur** | src/modules/fuhrpark/repository.js:906-935 (`loeschen`) | Supprimer un véhicule vendu en novembre efface en cascade kfzKosten/ereignisse/versicherungen : 1 200 € de janvier (mois clos) quittent la Statistik ; ni monatsWache ni corbeille (le statut `stillgelegt` existe). | `bancs/f1-fahrzeug-loeschen-kosten.test.js` ROUGE (1200→0) |
| F1-3 | mineur (à trancher, S59) | src/modules/fuhrpark/repository.js:1014-1024 (`versicherungLoeschen`), :800-803 (`versicherungSpeichern`) | Supprimer une police : aucune monatsWache ; la modifier ne garde que le NOUVEAU `von` (janvier clos → novembre passe, janvier perd 100 €). Incohérent avec ereignis/kfzKosten qui gardent ancien+nouveau mois. S59 (statistik/repository.js:117-123) dit que la clôture n'a pas autorité sur assurance/leasing. | `bancs/f1-versicherung-mois-clos.test.js` 2 ROUGE / 1 vert |
| F1-4 | mineur | src/modules/statistik/sammler.js:411 | Une panne réparée remonte en catégorie « steuern » via l'Ereignis, en « frei/Kfz-Reparatur » via le ledger : la même dépense change de famille selon le chemin. | `bancs/f1-ereignis-kategorie.test.js` ROUGE |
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
- Fuhrpark : toutes les portes d'écriture ont `fuhrparkRechtFehler` + `torWache("fuhrpark")` (repository.js:1689) ; idempotence `clientRequestId` sur ereignis/kfzKosten/versicherung ; Ereignis+Kfz-Kosten liés par `ereignisId` dédupliqués (sammler.js:403) ; monatsWache ancien+nouveau mois sur ereignis/kfzKosten/panneStatusSetzen ; arrondi mensuel Versicherung juste.
- Fahrgemeinschaft : ne produit aucun coût (rien à remonter).
- `lohnabzugBestaetigen/Ablehnen` sans paramètre `rolle` : gardés par `torWache("kraftstoff", {je: {…: "lohn_abzuege"}})` (repository.js:2893). OK.
- Rückzahlung + Belegdifferenz comptées deux fois au chantier : non, `rueckforderungBetrag` (logic.js:1826) ne réclame que le reste ; sammler plafonne (`Math.min`, sammler.js:829).
- Arrondi négatif `teileCt` (fuhrpark/kostenAnteil.js) : correct.

## Reste à lire
Fuhrpark : effizienz.js >l.60, hors ligne/chemin `tables`, notifications Panne (aucun état « refusé » : une estimation non validée compte déjà). Unterkunft (Zahlungen/monatsTore/tankgeld), Material (forks en cours) ; Kraftstoff : annehmen/Aufrechnung, belegverlust, LeitstandBelege ; écrans finanzen d'App.jsx.
