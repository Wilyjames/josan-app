# RAPPORT · masque Kraftstoff de l'Einsatzleitung, en paire avec le cadre Kraftstoff du Wochenplan

12.11.2026 · M2.chef-serveur-2. Base : prod `ed7fbec01e`. Décision M2 (b), 13:45Z.

## Décision
- `kraftstoff:geld_einsatzleitung_maske` = "an" s'allume SEULEMENT en paire avec `kasten_kraftstoff_betrag` = "ein", en une seule instruction.
- L'extinction se fait dans l'ordre inverse. Fiche : `docs/schalter/kraftstoff-geld-einsatzleitung-maske.md` §4.
- Les patches App.jsx FuelSec et KraftstoffView de cette branche sont **EN RÉSERVE** et ne partent pas au 35.
  - Sous AN, ils retireraient les € de l'« Auswertung » à qm et teamleiter, qui voient les mêmes montants en clair dans le Leitstand.
  - **Masquer qm et teamleiter est une décision MÉTIER NON PRISE.**

## Profils : qui atteint quoi (roles.js, 15 profils Dispo)

| profil | vue « fuel » (Leitstand, KraftstoffView, FuelSec) | vue des montants (postfachBetraegeSichtbar) |
|---|---|---|
| chefin, kraftstoff, lohn, master | oui | oui |
| qm, teamleiter | oui | **non** : montants en clair dans le Leitstand, le serveur ne les retire pas |
| einsatzleiter | **non** | non : le serveur (422100) ne retire les montants qu'à elle |
| fahrgemeinschaft, lnb, material, projektmanager, unterkunft, verwaltung | non | non |
| fuhrpark, statistiker | non | oui |

Le Leitstand (7 composants `src/modules/kraftstoff/components/Leitstand*.jsx`, environ 80 `euro()`) n'a aucun masque. Pour qm et teamleiter, l'affichage est le même en AUS et en AN.

## Einsatzleitung, les deux clés allumées : reste-t-il un € Kraftstoff ? (audit en lecture seule)
La part serveur retire 33 champs de montant de `state:fuelreq` (anfragen, transaktionen, belege, bewegungen…, `konten`, `preisEurL`), sauf pour un profil qui porte `kraftstoff.bearbeiten` ou `lohn.betraege_lesen`. Tous les lecteurs du client passent par cette part.

| écran (vue de l'Einsatzleitung) | € visible ? |
|---|---|
| Wochenplan, cadre Kraftstoff (App.jsx l.11089-11111) | non : « ••• » (`kasten_kraftstoff_betrag`), et montants retirés par le serveur |
| Fuhrpark › Fahrten, FahrzeugBedarf (kfGeld.js) | non : « ••• » |
| Postfach (postfachGeld.js) | non |
| Datencenter (datencenter/logic.js:360-378) | non : `belegBetrag` retiré par le serveur |
| Todos (TodoEcke kostenAnomalie) | non : le titre ne porte pas d'€ |
| Dokumentation, Bücher Kraftstoff / Fuhrpark / Statistik | non : ce ne sont pas ses Abteilungen |
| Plan, bandeau « Kosten » (App.jsx l.11171-11208, `state:fuelwk.eur`) | **non par défaut** : derrière `sonder.plan_lohnschaetzung`, standard master/chefin (G40). **Oui si la GF lui donne ce droit** : `state:fuelwk` n'est PAS masqué par le serveur (fiche §5, S-FLOTTE-07) |
| Cockpit (Gewinn, fuelwk inclus) | non : `sonder.gewinn_sehen` (master, chefin), agrégat sans € Kraftstoff à part |
| Unterkunft, signal 🏠 du plan (unterkunft/tankgeld.js, entscheidung.js) | **incertain** : au plus un € ESTIMÉ (km × verbrauch × prix des Stammdaten), pas un montant enregistré. Le texte rendu n'a pas été vérifié |
| temps réel | non : `app_state` est sorti de la publication realtime (20261022000500) |

Deux points restent incertains, sans exposition des données des autres :
- ses PROPRES Anfragen et Belege : `app_state_eigen_lesen_pfade` garde peut-être leurs montants ;
- `transaktionen.belegBetrag` est hors des 33 chemins : le module ne l'écrit pas.

**Verdict : avec les deux clés, l'Einsatzleitung ne voit plus aucun montant Kraftstoff ENREGISTRÉ des autres dans ses vues.** Deux restes, hors du périmètre de la paire :
1. `state:fuelwk` n'est pas masqué au serveur. Il n'est caché que par le droit `sonder.plan_lohnschaetzung`.
2. Un € de Tankgeld ESTIMÉ dans le signal Unterkunft, non vérifié.

## Preuves locales (sans navigateur)
- `src/__tests__/m2-kf-wochenplan-1112/paire-kasten-maske-profile.test.js`, 18/18 sur la prod :
  - les 15 profils avec les deux clés : l'Einsatzleitung est sans €, les profils qui voient les montants n'ont pas de changement ;
  - la clé masque SEULE donne « 0,00 € » à l'Einsatzleitung : c'est le défaut que la paire évite ;
  - AUS : l'écran d'aujourd'hui pour tous.
- Côté serveur : `src/__tests__/m2-s-flotte/s-flotte-03-einsatzleitung-kraftstoff-geld-pglite.test.js` (existant).
- Le tour navigateur des 21 profils (méthode de chef-profils-2) n'a PAS été joué par moi : aucun banc navigateur de mon côté.

## En réserve sur cette branche
- `fuelsec-kraftstoff-geld-maske.test.js` : 2 rouges → 5/5, avec le patch FuelSec (`fuelsec-kf-geld-maske.diff`, 6 lignes).
- `kraftstoffview-verlauf-geld-maske.test.js` : 2 rouges → 4/4, avec le patch KraftstoffView. Il est dans le même diff, 18 lignes au total, App.jsx = 22520 lignes (`wc -l`) avant comme après.
- Voisins : 77 fichiers, filtre navigateur à 0. FuelSec seul : 21 voisins identiques. Avec ② : 76 identiques, 1 en conflit (voir plus bas).

**Conflit du patch ② (en réserve).** Avec lui, `src/__tests__/agenten-app-q21-zugang-entzug-und-wa-berichte.test.js` passe de 18/18 à 16/18. Ce banc fige mot pour mot le format des rapports WhatsApp de semaine et de mois. Les 76 autres voisins sont identiques.
Si ② sort un jour de réserve, il y a deux voies, les deux à décider :
- une réécriture DÉCLARÉE de ce banc, avec l'accord de son porteur ;
- ou ② réduit à l'écran, sans les rapports.
