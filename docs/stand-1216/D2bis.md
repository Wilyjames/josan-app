# DISSECTION-2bis — état au 16.12.2026 (arrêt ordonné)

Branche `reprise/ablaeufe-dissection-2-1216`. Périmètre : src/modules/tagesbericht, projektierung, projekte, ln, anschlaege, bautagebuch, dokumentation, notation (hors tests). Exclus comme paie, non ouverts : `src/modules/dokumentation/buecher/lohn.js` et `src/modules/tagesbericht/vertretungQuelle.js` (ce dernier ajouté le 16.12).

## Lecture

**LECTURE INTÉGRALE PROUVÉE** : 687 fichiers, 137 076 lignes.
- Commande : `node scripts/lecture/registre-pruefen.mjs docs/ablaeufe-1216/dissection/registre-lecture.json $(cat docs/ablaeufe-1216/dissection/perimetre-d2.txt)`
- Méthode : Read ligne par ligne, en tranches de 300 lignes au plus, avec un constat par tranche.
- Les 14 lots sont conformes (`node docs/ablaeufe-1216/dissection/d2-lot-pruefen.mjs <lot>` → « LOT CONFORME »).
- Aucun lot partiel, aucun lot pas commencé.

| lot | fichiers | lignes | commit de conformité |
|---|---|---|---|
| projektierung2 | 69 | 12 310 | 71ab0d6c16 |
| ln1, tagesbericht1 | 62 / 64 | 12 012 / 11 272 | 419b32167b |
| projekte1 | 64 | 11 670 | b61ef60596 |
| projektierung1 | 68 | 12 234 | 3cde32365a |
| ln2 | 42 | 8 378 | d26d114e30 |
| ln3 | 34 | 7 233 | 66ecf53418 |
| projekte2 | 36 | 5 278 | 310cfc9c39 |
| tagesbericht2 | 53 | 12 732 | a879d2db77 |
| projektierung3 | 50 | 14 152 | 89824d8d2c |
| tagesbericht3 | 47 | 8 423 | 10b1db1b24 |
| anschlaege1 | 46 | 10 417 | ab9fe96a8c |
| tagesbericht4 | 44 | 7 725 | b8cf42df0a |
| notation1 | 8 | 3 240 | 4d59a255eb |

Sept tranches de plus de 300 lignes ont été recoupées après relecture par la coordination (7bf0b9bc8d). Le contrôleur les refuse désormais.

## Format et contrôleur (ajouts D2bis)

- `d2-consigne-autonomie.md` : champs par geste :
  - `ereignis` (art, was, erkannt | brancher), `signal_aus` ;
  - `auto.klasse` : automatisch, avec `beleg` ; automatisierbar, avec `regel` {akteur, liest, schwelle, sichtbar, zurueck, brancher} ; ou Lohn ;
  - `stufen` {ref, regler, 1–5 : tut, pfad | « Regler ohne Wirkung »}.
- Champs par Ablauf : `ereignis`, `endSignal`, `weiter_ausloesung`, `stufe_kette`, `trous`.
- Champs à la racine : `regler_ohne_wirkung`, `schutz`, `stufen_befunde`.
- `d2-stufen-referenz.json` : référence commune des niveaux (domaines ln, projekte, netz, terrain, keiner) et des plafonds (Schutz), lignes citées.
- `d2-lot-pruefen.mjs` : contrôle ces champs et les tranches de 300 lignes au plus.
- `d2-zusammenfuehren.mjs` : fusionne les lots, les gestes hors extracteur (`gestes_hors_extracteur`, `gestes_sans_ligne_extracteur`, `ausloeser_fremd`) et les corrections `d2-korrekturen.json` (droit `nachtrag`, roles.js:1139).
- Banc : `node --test tests/ablaeufe-1216/d2-banc.test.mjs`. 9 tests passent, 1 échoue : l'Ablauf `D2.tagesbericht.fristUmziehen`, créé par l'assemblage autour d'un geste qui n'était dans aucun Ablauf, n'a ni endSignal ni stufe_kette. Il est à rattacher à `D2.tagesbericht.fristenPflegen`.

## Résultat (D2.json, assemblage des 14 lots)

- 241 gestes, 112 Abläufe, 48 techniques, 145 lectures.
- Classes : 25 automatisch, 216 automatisierbar, 0 Entscheidung. Paie : aucun pas, les appels vers la paie sont notés sans lecture.
- 139 trous et 43 « Regler ohne Wirkung » à la racine. Les niveaux 2–5 de la plupart des gestes sont marqués ainsi.
- 137 plafonds (Schutz) relevés.

## Constats principaux

1. Le niveau du bereich « leistung » (ln) est lu (autopilot_stufen_lesen), mais aucun `autopilotDarf('ln')` ni `autopilot_darf('ln')` ne l'applique : Regler ohne Wirkung.
2. Le niveau du bereich « projekte » démarre à 2 (20261214120200_autopilot_autonomie.sql:62) et n'est lu par aucun fichier de projekte, projektierung, dokumentation ou bautagebuch.
3. Il existe un seul exécuteur réel par ligne du catalogue : bandHandeln.js:132-135 → bandHandlungLn.js:60. Il couvre « Unterschrift anfordern » et « LN anfordern », dès le niveau 3, avec Rückgängig, et seulement si la clé zwilling:band_handeln_1213 est allumée (éteinte par défaut).
4. Le domaine komm a un exécuteur réel (komm_autopilot_1214), absent de la référence. Le Netz a deux échelles : la Steuerung 0–3 par Funktion et le curseur 1–5.
5. Trous typiques :
   - aucune détection de la réponse du client à un Nachtrag ;
   - le Wochenplan n'est pas lancé après la Prüfung de la Projektierung ;
   - une Frist überfällig n'a ni cron ni cloche ;
   - les cloches ne partent qu'avec un navigateur ouvert (Projektierung, Besetzung) ;
   - le tic du moteur du Netz n'a pas de cron versionné.
6. Notation : deux décisions de la propriétaire exigent un humain pour poser un point (Schuldfrage du 08.08, décision n° 20 sur la ponctualité). La notation reste donc à 2 au plus tant qu'elles tiennent. La Durchführung pose pourtant déjà un −5 seule (durchfuehrung/repository.js:428).

## Pas encore faits (arrêt ordonné)

- La correspondance des anciens ids (profilVerteilungV2/V3, katalogModelle, ablaeufeV2_1216, katalog-v2-1216) avec les Abläufe D2 n'est que préparée.
  - Proposés « périmé, aucun code ne le porte » : ausschreibung_angebot, altfall_klaerung, projekt_wochenstatus, fall_dossier.
  - « Remplacé par » : nachtrag → projekte.ablauf.nachtrag* ; ln_anforderung → D2.ln.anfordern ; einsatz_zur_rechnung → D2.ln.einreichung/pruefung/rechnung/zahlungseingang ; tagesbericht → D2.tagesbericht.tagesberichtSchreiben ; ziele_gespraech → zieleFuehren/zielgespraech ; vertretung → vertretungRegeln/uebergabe ; aufgabe_delegieren → auftragGeben/weitergabe ; sicherungsplan → D2.projektierung.planLesen/pruefung ; angebot_auftrag → projekte.ablauf.projektAnlegenMachbarkeit/machbarkeitGF ; projekt_controlling → lvVerbrauchAlarm/lvLoseFuehren ; qualitaet_baustelle → kontrolleVorbereiten/kontrolleErfassen/qmFreigabe.
  - Le fichier `d2-alt-zuordnung.json` reste à écrire.
- `d2-stufen-referenz.json` n'a pas encore reçu les `stufen_befunde` des lots (points 3 et 4 ci-dessus).
- D2.md n'est pas régénéré pour l'autonomie (`d2-md.mjs` à étendre).
- Le bilan à @parent n'est envoyé qu'en version courte (ce STAND).
