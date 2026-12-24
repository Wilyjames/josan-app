# MA-TELEFON : reprise (24.12.2026)

## Mission
Tout ce que le Mitarbeiter fait au téléphone : 360 × 780, processeur lent, 4G, coupures. « Une saisie faite sans réseau ne se perd jamais, et l'écran dit qu'elle attend. » Décisions : `compte4/DECISIONS-1223.md`. Coordination : COORD4. Pose : COORD2 seul.

## Branches
| Branche | sha | État |
|---|---|---|
| c4/ma-tutorial-zurueck-1224 | 5661b96ba885771a8db343c3db9be9ee48668113 | prête, base h137, dans « À poser ». Remplace 9e66eb15021 et 97eb712c361 : « Tutorial » et « Ersteinrichtung ansehen » remis, bonne semaine et fin de Schicht à l'heure de Berlin |
| c4/ma-initialen-1224 | a8b3d83c40d496f8de2340d960913db9b8d7b53b | prête, base h129 (c86d304fe36), dans « À poser » : initiales violettes de Plan, 4,15 → 4,75 pour 1 |
| c4/ma-schlange-1224 | af8899afe1f07f7c06c791839b898f127027e96e | **code fini, essais pas finis, PAS dans « À poser »**. Base : c4/ma-initialen-1224 |
Ni clé, ni migration dans les trois.

## Fini
- Inventaire des écrans Team, Chat, Profil ; non-Sakra, compte sans fiche, mode sombre : `prets/ECRANS-MA-TELEFON.md`. Inventaire : `inventaire/MA-TELEFON.md`, lignes 1 à 127.
- Listes raccourcies : Stunden est chez MA-RECETTE (e2c81c747d7), les LN chez MA-3 (8a9d5909807). Aucune autre trouvée sur les 8 pages, avec un an de données ; les sous-écrans n'ont pas été ouverts.

## À moitié fait : c4/ma-schlange-1224 (J3 et J6 de MA-RECETTE)
- **J6** : une ligne de Verlauf qui attend porte maintenant son compte (`src/lib/verlauf.js`). Au banc : B ne voit rien, la ligne de A quitte le téléphone quand A revient, le Vorschuss est en base une fois. Son arrivée au Verlauf du serveur n'a pas été relue.
- **J3** : un geste dont la réponse s'est perdue est réessayé après 1, 2, 4, 8 puis 15 minutes (`src/lib/netzTraegtWieder.js`). Au banc : avant, bloqué plus de 185 s ; après, parti en moins de 35 s.
- **Essais** : 447 verts sur les fichiers proches. La série de 1 590 fichiers a été arrêtée en route : 7 469 verts, 2 fichiers rouges, **pas encore comparés à la production** : `lauf4/kontrollen.test.js` et `m10-b-transmis-1206/app-rechnung-aufheben-nr.test.js`.
- **Limite** : une ligne déjà bloquée sur un téléphone (« Ohne angemeldetes Konto gespeichert ») n'est pas réparée ; elle garde « Prüfen & senden » et « Verwerfen ».

## Prochain pas exact
1. Jouer les deux fichiers rouges sur la production du moment, puis sur c4/ma-schlange-1224. Finir la série (`grep -rlE "lib/verlauf|netzTraegt|wartelistenWecken|/verlauf.js"` sur les tests).
2. Réunir avec la production, écrire la ligne dans `prets/FILE-LOTS-1224.md`, inventaire lignes 128 (J3) et 129 (J6), prévenir COORD4 et MA-RECETTE.
3. Les trois chemins d'ABNAHME-2 (demandés par COORD4, **pas commencés**), un lot sur la production du moment. Banc `scripts/planspiel-abnahme-1222/bank.mjs`, 1440, profil lohn ; monde : 20 Ist du 16.11 allongés de 2 h, 2 Ist du 09.11 raccourcis à 13:00, Krank les 26 et 27.11 d'une personne qui a des heures.
   - /mein_zwilling → Lohn-Monat 11.2026 → `lohn-stunden-auf` → `lohn-stunden-einzeln` : la Zeiterfassung s'ouvre en haut, 20 cas déjà décomptés d'abord, les 2 ouverts environ 5 000 px plus bas. Voulu : les cas ouverts, ou sauter au premier.
   - Même écran, `ze-abr-oeffnen`, minutes `ze-abr-eingabe-minuten` : `ze-abr-speichern` reste gris tant qu'on ne quitte pas le champ. Voulu : suivre la frappe, et la proposition déjà dans le champ.
   - /lohnauto, November 2026, Prüfassistent, « Abwesend und trotzdem Stunden » : /abwesenheiten s'ouvre sur « nur aktuelle & kommende ». Voulu : novembre, la bonne personne, son Krank et les heures en conflit.
4. Chaque feuille de /ma/… à 360 et 390, clavier ouvert (hauteur 780 → 440) : le bouton final est-il visible ? **Pas commencé.** Partage proposé à CSS-TELEFON, qui prend le bureau ; pas de réponse lue.

## Pièges
- Rouges connus, pas à nous : `titel-normal-ma-1222` (App.jsx, chez S1), `css-seitenweit` (kommRahmen.css, chez CSS-BUERO).
- `vitest related` manque de mémoire : passer des listes de fichiers en quatre parts (`abend.sh`). Couper le banc avant les tests, jamais deux grandes séries ensemble.
- /ma/team ouvre Plan ; Team est /ma/chat. Le mode sombre s'allume par le Profil, pas par l'option du banc.
- Mesurer le contraste des initiales sur les pixels : une ombre intérieure fonce le rond.
- `montagLokal` garde le jour brut à l'est de Berlin, sinon `weekLabel` recule d'un jour.
- `src/legacy/App.jsx` garde son nombre de lignes ; `verlauf.js` est cité par numéro de ligne, ajouter en fin de fichier ; `src/styles/ma-app.js` est généré. MA-2 a touché `src/lib/files.js` (530484b6e74).

## J'attends
- COORD2 : la pose de 5661b96ba88 et a8b3d83c40d.
- Rien d'autre ne bloque.

## Banc
`ma-telefon-banc/` : mes petits programmes. Les chemins du dossier de travail sont à changer. J3 et J6 utilisent aussi `scripts/ma-recette-1223` de c4/ma-recette-1223. Monde inventé seulement.

## Pas prouvé
Un vrai téléphone, Safari.
