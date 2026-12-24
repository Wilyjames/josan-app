# MA-TELEFON · tout son passé · 24.12.2026

Première trace 23.12. 09:50, dernière 24.12. 10:07. 157 travaux de code : 146 en ligne dans h176, 0 en ligne sous un autre numéro, 11 pas en ligne. 15 réunions de versions, 46 écrits sur le bus.

Fait par l’ancien COORD2 à partir de GitHub et du bus, pas de mémoire : la page que la fenêtre a écrite elle-même à l’arrêt, chaque travail avec son explication, ses branches, tout ce qu’elle a écrit, et tout ce que les coordinateurs ont écrit sur elle. La conversation de la fenêtre elle-même n’est pas lisible depuis un autre compte.

## 1. Où elle en était à l’arrêt, ce qu’elle voulait faire, ses pièges (sa propre page, mot pour mot)

### MA-TELEFON : reprise (24.12.2026)

#### Mission
Tout ce que le Mitarbeiter fait au téléphone : 360 × 780, processeur lent, 4G, coupures. « Une saisie faite sans réseau ne se perd jamais, et l'écran dit qu'elle attend. » Décisions : `compte4/DECISIONS-1223.md`. Coordination : COORD4. Pose : COORD2 seul.

#### Branches
| Branche | sha | État |
|---|---|---|
| c4/ma-tutorial-zurueck-1224 | 5661b96ba885771a8db343c3db9be9ee48668113 | prête, base h137, dans « À poser ». Remplace 9e66eb15021 et 97eb712c361 : « Tutorial » et « Ersteinrichtung ansehen » remis, bonne semaine et fin de Schicht à l'heure de Berlin |
| c4/ma-initialen-1224 | a8b3d83c40d496f8de2340d960913db9b8d7b53b | prête, base h129 (c86d304fe36), dans « À poser » : initiales violettes de Plan, 4,15 → 4,75 pour 1 |
| c4/ma-schlange-1224 | af8899afe1f07f7c06c791839b898f127027e96e | **code fini, essais pas finis, PAS dans « À poser »**. Base : c4/ma-initialen-1224 |
Ni clé, ni migration dans les trois.

#### Fini
- Inventaire des écrans Team, Chat, Profil ; non-Sakra, compte sans fiche, mode sombre : `prets/ECRANS-MA-TELEFON.md`. Inventaire : `inventaire/MA-TELEFON.md`, lignes 1 à 127.
- Listes raccourcies : Stunden est chez MA-RECETTE (e2c81c747d7), les LN chez MA-3 (8a9d5909807). Aucune autre trouvée sur les 8 pages, avec un an de données ; les sous-écrans n'ont pas été ouverts.

#### À moitié fait : c4/ma-schlange-1224 (J3 et J6 de MA-RECETTE)
- **J6** : une ligne de Verlauf qui attend porte maintenant son compte (`src/lib/verlauf.js`). Au banc : B ne voit rien, la ligne de A quitte le téléphone quand A revient, le Vorschuss est en base une fois. Son arrivée au Verlauf du serveur n'a pas été relue.
- **J3** : un geste dont la réponse s'est perdue est réessayé après 1, 2, 4, 8 puis 15 minutes (`src/lib/netzTraegtWieder.js`). Au banc : avant, bloqué plus de 185 s ; après, parti en moins de 35 s.
- **Essais** : 447 verts sur les fichiers proches. La série de 1 590 fichiers a été arrêtée en route : 7 469 verts, 2 fichiers rouges, **pas encore comparés à la production** : `lauf4/kontrollen.test.js` et `m10-b-transmis-1206/app-rechnung-aufheben-nr.test.js`.
- **Limite** : une ligne déjà bloquée sur un téléphone (« Ohne angemeldetes Konto gespeichert ») n'est pas réparée ; elle garde « Prüfen & senden » et « Verwerfen ».

#### Prochain pas exact
1. Jouer les deux fichiers rouges sur la production du moment, puis sur c4/ma-schlange-1224. Finir la série (`grep -rlE "lib/verlauf|netzTraegt|wartelistenWecken|/verlauf.js"` sur les tests).
2. Réunir avec la production, écrire la ligne dans `prets/FILE-LOTS-1224.md`, inventaire lignes 128 (J3) et 129 (J6), prévenir COORD4 et MA-RECETTE.
3. Les trois chemins d'ABNAHME-2 (demandés par COORD4, **pas commencés**), un lot sur la production du moment. Banc `scripts/planspiel-abnahme-1222/bank.mjs`, 1440, profil lohn ; monde : 20 Ist du 16.11 allongés de 2 h, 2 Ist du 09.11 raccourcis à 13:00, Krank les 26 et 27.11 d'une personne qui a des heures.
   - /mein_zwilling → Lohn-Monat 11.2026 → `lohn-stunden-auf` → `lohn-stunden-einzeln` : la Zeiterfassung s'ouvre en haut, 20 cas déjà décomptés d'abord, les 2 ouverts environ 5 000 px plus bas. Voulu : les cas ouverts, ou sauter au premier.
   - Même écran, `ze-abr-oeffnen`, minutes `ze-abr-eingabe-minuten` : `ze-abr-speichern` reste gris tant qu'on ne quitte pas le champ. Voulu : suivre la frappe, et la proposition déjà dans le champ.
   - /lohnauto, November 2026, Prüfassistent, « Abwesend und trotzdem Stunden » : /abwesenheiten s'ouvre sur « nur aktuelle & kommende ». Voulu : novembre, la bonne personne, son Krank et les heures en conflit.
4. Chaque feuille de /ma/… à 360 et 390, clavier ouvert (hauteur 780 → 440) : le bouton final est-il visible ? **Pas commencé.** Partage proposé à CSS-TELEFON, qui prend le bureau ; pas de réponse lue.

#### Pièges
- Rouges connus, pas à nous : `titel-normal-ma-1222` (App.jsx, chez S1), `css-seitenweit` (kommRahmen.css, chez CSS-BUERO).
- `vitest related` manque de mémoire : passer des listes de fichiers en quatre parts (`abend.sh`). Couper le banc avant les tests, jamais deux grandes séries ensemble.
- /ma/team ouvre Plan ; Team est /ma/chat. Le mode sombre s'allume par le Profil, pas par l'option du banc.
- Mesurer le contraste des initiales sur les pixels : une ombre intérieure fonce le rond.
- `montagLokal` garde le jour brut à l'est de Berlin, sinon `weekLabel` recule d'un jour.
- `src/legacy/App.jsx` garde son nombre de lignes ; `verlauf.js` est cité par numéro de ligne, ajouter en fin de fichier ; `src/styles/ma-app.js` est généré. MA-2 a touché `src/lib/files.js` (530484b6e74).

#### J'attends
- COORD2 : la pose de 5661b96ba88 et a8b3d83c40d.
- Rien d'autre ne bloque.

#### Banc
`ma-telefon-banc/` : mes petits programmes. Les chemins du dossier de travail sont à changer. J3 et J6 utilisent aussi `scripts/ma-recette-1223` de c4/ma-recette-1223. Monde inventé seulement.

#### Pas prouvé
Un vrai téléphone, Safari.

## 2. Tout ce qu’elle a fait, dans l’ordre
« en ligne » = dans la production h176 (2cb1d990d49) ; « repris » = même changement, autre numéro ; « pas en ligne » ne veut pas dire « à poser » : voir le § 1 et `../LOTS-PAS-EN-LIGNE.md`.

- 23.12. 09:50 · `144ea19eeb9` · en ligne · fix(file hors ligne): une saisie faite sans réseau sur un dossier jamais lu s'ajoute, ne retire rien et n'est plus refusée
  > Check-in, Krankmeldung : 403 pour toujours avant, arrivée au retour du réseau après. Banc PGlite rouge puis vert.
  > Banc de l'app montée du téléphone : scripts/ma-telefon-1223.
- 23.12. 10:10 · `a825d49a23c` · en ligne · fix(Mitarbeiter sans réseau): le geste se voit, attend et le dit ; « Zurück » reste visible
  > - react-query relit la saisie gardée sur le téléphone (« offlineFirst ») : message et « Vor Ort » visibles tout de suite
  > - « Unterwegs / Vor Ort / Feierabend » : gardés avec leur heure (migration 20261223560000 + retour), envoyés dans l'ordre
  > - bandeau « Kein Netz » : ne couvre plus l'en-tête ni « Zurück » du chat plein écran
  > - message sans réseau : plus de fausse collision
  > - Meine Anträge : « wartet auf Netz » au lieu de « Eingereicht », la période une seule fois ; Krankmeldung : destinataires une fois
- 23.12. 10:16 · `7d360e142c8` · en ligne · test(file hors ligne): la coupure au milieu de l'envoi rejouée après la lecture manquée
- 23.12. 10:28 · `df1a47cb0a2` · en ligne · fix(Tank et Material du Mitarbeiter sans réseau): la demande dit « wartet auf Netz », la feuille reste sous le bandeau, la Schicht choisie se voit
- 23.12. 10:42 · `5c601213adc` · en ligne · fix(écran dont la feuille CSS manque): « Keine Verbindung » au lieu de « Admin informieren » ; netzOderWeiter dans son fichier
- 23.12. 10:47 · `0a97c4071d3` · en ligne · fix(en-tête du Mitarbeiter): le salut tient sur une ligne, le titre de l'écran se lit d'abord ; guillemets allemands dans Tank
- 23.12. 10:55 · `126915fecb9` · en ligne · fix(fil Disposition du Mitarbeiter): il s'ouvre sur le dernier message et suit celui qu'on écrit
- 23.12. 10:55 · `d6659022312` · en ligne · feat(Mitarbeiter, réseau annoncé mais mort): « Netz antwortet nicht », la saisie est gardée et on le dit (clé ma:netz_stumm_1223, éteinte)
- 23.12. 10:59 · `71522c517d4` · en ligne · fix(Leistungsnachweise du Mitarbeiter à 360): le nom de la Baustelle ne s'écrit plus lettre par lettre à côté d'un long nom de fichier
- 23.12. 11:06 · `af9662e08e6` · en ligne · fix(salut du Mitarbeiter): le même mot sur tous les écrans, à l'heure de Berlin
- 23.12. 11:06 · `ef53e0a2a04` · en ligne · fix(onglets du Mitarbeiter): chaque onglet s'ouvre en haut, plus à la hauteur de l'écran d'avant
- 23.12. 11:06 · `faaba13460c` · en ligne · fix(Vorschuss et Tausch sans réseau): « wartet auf Netz » au lieu de « beantragt » tant que la demande est dans le téléphone
- 23.12. 11:16 · `026d748e458` · en ligne · fix(MA-TELEFON, gardes du dépôt): lignes d'App.jsx nommées, style du bandeau dans son fichier, « an … » de la Krankmeldung rendu, « Guten Tag » dès 11 h
- 23.12. 11:28 · `18176943c37` · en ligne · fix(Profil du Mitarbeiter): PSA sans réseau dit la vérité, la croix du protocole de véhicule se voit ; gardes d'App.jsx complétées
- 23.12. 11:30 · `a1a94b4f3f4` · en ligne · test(gardes d'App.jsx): les cinq compléments de MA-TELEFON comptés dans la liste commune
- 23.12. 11:38 · `b115844bd9d` · en ligne · fix(confirmations du Mitarbeiter sans réseau): Notfall-Standort, Kann nicht, Abweichung, Erklärung, Beleg, Fahrzeug-Anfrage ne disent plus « gesendet » quand rien n'est parti
- 23.12. 12:06 · `6cc5ff963aa` · en ligne · test(titel-normal): les lignes de MA-TELEFON dans ProfilMaquette nommées
- 23.12. 12:12 · `7525cca0952` · en ligne · test(t36): la ligne de MA-TELEFON dans MaPlan nommée
- 23.12. 12:12 · `8d93c374328` · en ligne · fix(ma-notfall): la réponse s'affiche dans la feuille, le bouton 112 n'est plus couvert
- 23.12. 12:17 · `732c2bc1487` · en ligne · fix(lesefehler): « konnte nicht geladen werden » relit seul quand le réseau revient
- 23.12. 12:27 · `b6aa4f8840f` · en ligne · fix(ma-ln): « wartet auf Netz » au lieu de « Eingereicht » et « danke »
- 23.12. 12:27 · `d8670905cc1` · en ligne · fix(ma-ln): la demande « LN senden » se ferme aussi après un dépôt sans réseau
- 23.12. 12:27 · `38bc089dbd1` · en ligne · fix(ma-ln): photo du Leistungsnachweis sans réseau gardée, plus refusée — jspdf et la file des photos dans la réserve
- 23.12. 12:28 · `6f85414dc95` · en ligne · chore(echtzeit): carte régénérée (ln:anforderung_nachholen)
- 23.12. 12:35 · `8117aa65033` · en ligne · fix(ma-datum): Arbeitsunfall et Tag nachmelden — la date n'est plus écrite deux fois l'une sur l'autre
- 23.12. 12:35 · `fbaae7af9ef` · en ligne · fix(ma-schaden): Schaden / Unfall melden sans réseau attend sur le téléphone, avec la photo, et part tout seul
- 23.12. 12:46 · `6386ada84c5` · en ligne · fix(ma-chat): la bulle dit « wartet auf Netz » tant que le message est sur le téléphone
- 23.12. 12:46 · `6214252fcef` · en ligne · fix(ma-chat): écrire à « Alle Mitarbeiter » ou à un groupe sans réseau attend et part tout seul (file commune lib/warteliste.js)
- 23.12. 12:53 · `420a3627010` · en ligne · fix(file hors ligne): le chemin des dossiers déjà lus reste au pas près celui d'avant
- 23.12. 12:58 · `f37676075ce` · en ligne · fix(diagnostic): les trois files hors ligne du MA sont connues du contrôle des clés
- 23.12. 13:11 · `80fd2c74d67` · en ligne · fix(hors ligne): une lecture rendue par le téléphone pendant une coupure est refaite au retour du réseau
  > Après une coupure de 8 s, l'écran gardait l'état d'avant comme frais (staleTime 30 s) et ne relisait pas le serveur.
- 23.12. 13:18 · `2812d9b5db5` · en ligne · feat(hors ligne): au retour du réseau, l'écran relit ce qui a changé pendant la coupure (clé netz:wieder_lesen_1223, AUS)
  > Wochenplan au bureau : l'ancien plan restait affiché jusqu'à deux minutes, sans un mot. Sous la clé : 6 s.
- 23.12. 13:19 · `0c93a0bf6bc` · en ligne · test(hors ligne): les trois compléments d'App.jsx sont dans la liste fermée
- 23.12. 13:27 · `3eed7b350e6` · en ligne · fix(hors ligne): la relecture au retour vit dans data/spiegelLesung.js, « wartet auf Netz » ne redessine plus au montage
- 23.12. 13:28 · `74e51b5a730` · en ligne · chore(hors ligne): lint des deux fichiers neufs
- 23.12. 13:29 · `ae38097d9ff` · en ligne · chore(quellen): le registre maxalter suit la ligne ajoutée à echtzeitKarte
- 23.12. 13:42 · `23e630b22f5` · en ligne · fix(hors ligne): « Keine Verbindung zum Server » part au retour du réseau, avec les semaines relues
  > Le bandeau restait plus de 60 s, réseau revenu : personne ne relisait les semaines montrées depuis l'appareil. Maintenant 2 s.
- 23.12. 13:42 · `6e438e64a0c` · en ligne · feat(pwa): « App installieren » dans le menu, bureau et Mitarbeiter (clé app:installieren_menue_1223, AUS)
- 23.12. 13:42 · `52ddd5bb597` · en ligne · fix(hors ligne): une lecture rendue par le téléphone pendant une coupure est refaite au retour du réseau
  > Après une coupure de 8 s, l'écran gardait l'état d'avant comme frais (staleTime 30 s) et ne relisait pas le serveur.
- 23.12. 13:54 · `795fbb0921e` · en ligne · fix(MA Team): le message tapé pendant que le précédent part encore n'est plus effacé (fil Disposition)
- 23.12. 14:02 · `a7012aa8668` · en ligne · test(pwa): « App installieren » tient sur une ligne existante de MaKopfTor, nommée dans le garde
- 23.12. 14:04 · `bf513e789f2` · en ligne · fix(pwa): « App installieren » lit « installée » par geraet/berechtigungen ; garde des titres complétée
- 23.12. 14:10 · `b98275a30f7` · en ligne · fix(Anträge): déjà décidé par un autre poste, la liste se relit seule au lieu de le demander
- 23.12. 14:12 · `35d546617b4` · en ligne · test(MA Team): les deux lignes du fil Disposition nommées dans le garde du dossier-audit
- 23.12. 14:16 · `fb5c3124a89` · en ligne · feat(deux postes): déjà changé par quelqu'un d'autre, l'écran se relit seul (clé fix:ueberholt_neu_lesen_1223, AUS)
- 23.12. 14:20 · `79637f60b28` · en ligne · fix(deux postes): la relecture après un refus est entière, la porte connaissait déjà la dernière version
- 23.12. 14:32 · `0f9794ffafb` · en ligne · fix(deux postes): « bitte neu laden und erneut wählen » dit la relecture, la consigne reste (même clé, AUS)
- 23.12. 14:50 · `78aef839de0` · en ligne · fix(ménage): huit copies temporaires des tests (.basis-*) retirées, parties par erreur dans deux de mes commits
- 23.12. 15:09 · `6a78920921f` · en ligne · fix(hors ligne): réponse à une Übergabe et signature de PSA attendent sur le téléphone ; toute liste d'attente part au départ de l'app, écran fermé compris
- 23.12. 15:09 · `7ba915aa4d1` · en ligne · fix(Tausch): « Meine Tauschanträge » nomme la Schicht et le collègue
- 23.12. 15:18 · `1364a68e8d4` · en ligne · fix(Material hors ligne): une Rückgabe en attente ne demande plus de rendre encore, et ne se rend pas deux fois
- 23.12. 15:24 · `56328879a12` · en ligne · fix(Verlust melden sans réseau): l'écran dit « wird übertragen, sobald wieder Netz da ist », plus « gemeldet »
- 23.12. 15:24 · `6f7204a82f8` · en ligne · fix(réseau mort): la photo jointe attend dans la file au lieu d'être abandonnée (Krankmeldung, Nachweis, Verlust, Unfall, Bautagebuch, Anträge)
- 23.12. 15:29 · `aec56dcf8dc` · en ligne · fix(chat): un 👍 posé sans réseau attend (⏳) et part seul ; un geste changé ne renvoie jamais l'ancien
- 23.12. 15:40 · `4cb994bd671` · en ligne · fix(retour du réseau): une petite demande d'abord ; tant qu'elle ne passe pas, rien n'est relu ni marqué « Quelle fehlt » (clé netz:wieder_lesen_1223)
- 23.12. 15:48 · `d40451fb975` · en ligne · fix(Profil sans réseau): photo de profil et « Nicht stören » attendent sur le téléphone
- 23.12. 15:55 · `8dc8a09ce73` · en ligne · fix(ma-foto): réseau annoncé mais mort — la photo du Leistungsnachweis (et toute pièce jointe) attend au lieu d'être perdue
- 23.12. 16:05 · `803007aa326` · en ligne · fix(ma-netz): au retour du réseau — « wartet auf Netz » part dès que la file est partie ; plus de « Quelle fehlt » tant que le réseau revenu ne passe pas encore (20 s)
- 23.12. 16:15 · `c4fe4022fcf` · en ligne · fix(ma-plan): un Leistungsnachweis encore sur le téléphone dit « wartet auf Netz », plus « hochgeladen ✓ »
- 23.12. 16:18 · `d295b78c0cc` · en ligne · fix(ma-profil): photo en attente — « Speichern » ne répond plus « schon so gespeichert »
- 23.12. 16:33 · `ce637ce6ee7` · en ligne · banc(c2-parcours): la réponse de « Speichern » dans le profil, nommée
- 23.12. 16:33 · `84a467b1b72` · en ligne · fix(ma-sakra): « Zeiterfassung — mein Team » — les phrases qui expliquent des boutons cachés au Sakra sont cachées avec eux (clé ze:sakra_rolle_knoepfe_aus)
- 23.12. 16:52 · `7c8dbdc77b6` · en ligne · fix(ma-netz): réseau revenu sans signal du téléphone — cloche, « vor Ort », photo de profil et toute liste d'attente partent en 15 s, sans rouvrir l'app
- 23.12. 17:11 · `c7a7a1a384c` · en ligne · banc(praefixliste): la lecture de netzTraegtWieder.js, lue et inscrite
- 23.12. 17:15 · `d1d83a8a1ae` · en ligne · banc(praefixliste): la même ligne, à sa place dans l'ordre
- 23.12. 17:17 · `1be2cfa31b4` · en ligne · banc(schaden): la date des Anträge (mx-c2-dat, A2-TERRAIN lot 3) vaut aussi
- 23.12. 17:33 · `3c1d19de508` · en ligne · fix(ma-réserve): « Zeiterfassung — mein Team » du Sakra et l'entrée de l'app s'ouvrent sans réseau dès la première visite et juste après une mise à jour
- 23.12. 17:36 · `829b16a1689` · en ligne · fix(ma-réserve): l'app elle-même (App.jsx) est dans la réserve hors ligne
- 23.12. 17:50 · `8b8761564fb` · en ligne · fix(ma-réserve): « Zeiterfassung — mein Team » du Sakra et l'entrée de l'app s'ouvrent sans réseau dès la première visite et juste après une mise à jour
- 23.12. 17:50 · `6519a3b089f` · en ligne · fix(ma-réserve): l'app elle-même (App.jsx) est dans la réserve hors ligne
- 23.12. 18:00 · `9b8e989f521` · en ligne · fix(ma-telefon): « Arbeitsunfall melden » — l'heure suit les règles du champ de la date
  > Le texte natif de l'heure restait peint sous le texte affiché (risque d'une heure écrite deux fois sur iPhone).
- 23.12. 18:15 · `4f66670f3e0` · en ligne · fix(ouverture): le repli pour iOS 15 se charge de nouveau juste après kompat.js, avant appRuht
  > Deux gardes redeviennent vertes : mobil-a/replis-statique et lot-c rev-ma-profil (ProfilMaquette porte aussi onTeam).
- 23.12. 18:35 · `1781983225f` · en ligne · fix(ma-telefon): « wartet auf Netz » ne reste plus affiché alors que tout est envoyé
  > Ouvrir le fil Disposition le marque comme lu : l'écriture partait en 0,2 s, l'étiquette restait, même sur un message reçu.
- 23.12. 18:36 · `34f9054cd9f` · en ligne · fix(ma-telefon): la case PSA cochée montre sa coche ; le jour n'est plus écrit deux fois sous la date
- 23.12. 18:36 · `5541fa89746` · en ligne · fix(ma-telefon): dans un chat ouvert, l'avis passe en haut et ne couvre plus le champ
- 23.12. 18:36 · `5a819c70445` · en ligne · fix(ma-telefon): « wartet auf Netz » ne reste plus affiché alors que tout est envoyé
  > Ouvrir le fil Disposition le marque comme lu : l'écriture partait en 0,2 s, l'étiquette restait, même sur un message reçu.
- 23.12. 18:46 · `879238b513c` · en ligne · fix(ouverture): une mise à jour coupée dans les premières secondes garde l'ancienne version entière
  > La coquille neuve n'entre au cache qu'une fois la réserve du Mitarbeiter complète. L'installation n'attend rien de plus.
- 23.12. 18:46 · `5283fd8afe8` · en ligne · fix(ouverture): une mise à jour coupée dans les premières secondes garde l'ancienne version entière
  > La coquille neuve n'entre au cache qu'une fois la réserve du Mitarbeiter complète. L'installation n'attend rien de plus.
- 23.12. 19:03 · `19a84b5f7ca` · en ligne · fix(ma-telefon): « wartet auf Netz » ne reste plus affiché alors que tout est envoyé
  > Ouvrir le fil Disposition le marque comme lu : l'écriture partait en 0,2 s, l'étiquette restait, même sur un message reçu.
  > (cherry picked from commit 5a819c70445ad8cb47991f8241473291d6e46642)
- 23.12. 19:41 · `61e43de5db0` · en ligne · h98 point 7 : un seul « Zurück » depuis le Wochenplan, et retour à la carte touchée
- 23.12. 19:41 · `45b066d0f5b` · en ligne · h98 points 6 et 8 : une date passée dit « Überfällig seit » ; une panne ouvre l'écran où la personne peut agir, sans droit de plus
- 23.12. 19:41 · `c151204f752` · en ligne · h98 point 9 : « RE-Haken » dit en mots simples (Rechnung für den Tag abhaken)
- 23.12. 19:45 · `1f58a27b7eb` · en ligne · h98 point 8 : l'attente du test suit la nouvelle porte de la panne (Einsatzleitung : Schicht prüfen)
- 23.12. 19:47 · `b22d64a93b6` · en ligne · fix(ouverture): une mise à jour coupée dans les premières secondes garde l'ancienne version entière
  > La coquille neuve n'entre au cache qu'une fois la réserve du Mitarbeiter complète. L'installation n'attend rien de plus.
- 23.12. 20:31 · `0af7588b301` · en ligne · Plan : « Einsatzleitung prüft deine Zeit » passe à la ligne au lieu de toucher le bord (360 à 640 px)
- 23.12. 20:31 · `8036fd18588` · en ligne · Écrans du Mitarbeiter : l'information descend, ce qu'on touche reste en haut (ma:platz_1223, éteinte)
- 23.12. 20:55 · `a12fb475a15` · en ligne · Cloche : le document échu qui empêche de travailler passe devant, avec son nom et ce qu'il faut faire (trouvé par A3)
  > Deux avis « Dein Dokument ist abgelaufen » du même jour : la ligne montrait le plus récent, le bloquant restait sous « und 1 weitere ».
- 23.12. 20:56 · `8c2f63ab594` · en ligne · Cloche : le document échu qui empêche de travailler passe devant, avec son nom et ce qu'il faut faire (trouvé par A3)
  > Deux avis « Dein Dokument ist abgelaufen » du même jour : la ligne montrait le plus récent, le bloquant restait sous « und 1 weitere ».
- 23.12. 20:59 · `37783c723f0` · en ligne · h98 point 7 : un seul « Zurück » depuis le Wochenplan, et retour à la carte touchée
- 23.12. 20:59 · `be62cd33b29` · en ligne · h98 points 6 et 8 : une date passée dit « Überfällig seit » ; une panne ouvre l'écran où la personne peut agir, sans droit de plus
- 23.12. 21:17 · `29d4a214b7c` · en ligne · h98 : « Schritt öffnen », puis Retour (téléphone ou bouton) : la carte touchée est à l'écran
- 23.12. 21:17 · `d3f831fe7d4` · en ligne · h98, Einsatzleitung : TÜV, Führerschein, Fahrzeug en lecture seule disent « Ansehen » et nomment le Fuhrpark
- 23.12. 21:27 · `732688279a4` · en ligne · ma:platz_1223, Stunden : la Schicht d'aujourd'hui reste visible, seuls les jours suivants se replient
- 23.12. 22:09 · `128e77f5ca7` · en ligne · Prognose (R24) : tant qu'une source n'est pas lue, « wird geladen » ou « nicht gemessen », jamais « 32 von 35 » ; la Lage compte avec les fonctions du personnel comme le Wochenplan
- 23.12. 22:10 · `90c8352dd4e` · en ligne · Prognose (R24) : tant qu'une source n'est pas lue, « wird geladen » ou « nicht gemessen », jamais « 32 von 35 » ; la Lage compte avec les fonctions du personnel comme le Wochenplan
- 23.12. 22:36 · `0079ed48e15` · en ligne · MA-TELEFON : une panne ouverte redevient un cas, et l'Einsatzleitung la voit quand elle touche une Schicht
  > La carte « … Panne: gemeldet » ne venait que d'un ancien Ablauf (fahrzeug_schaden). Depuis que ces Abläufe sont cachés
  > (hotfix:alt_weg_1217), elle avait disparu. Le cas se lit maintenant dans le Fuhrpark lui-même, avec la règle du serveur
  > (panne ni erledigt au cycle ni au Status). Le Fuhrpark la porte ; l'Einsatzleitung la voit si une Schicht à venir a besoin
  > du véhicule, avec le bouton « Schicht prüfen ». Le fait du serveur et le cas font une seule ligne. Aucun droit changé, aucun
  > ancien Ablauf rallumé, le texte libre de la Meldung n'est pas repris.
- 23.12. 22:40 · `5cee64ecc1a` · en ligne · MA-TELEFON : une panne ouverte redevient un cas, et l'Einsatzleitung la voit quand elle touche une Schicht
  > La carte « … Panne: gemeldet » ne venait que d'un ancien Ablauf (fahrzeug_schaden). Depuis que ces Abläufe sont cachés
  > (hotfix:alt_weg_1217), elle avait disparu. Le cas se lit maintenant dans le Fuhrpark lui-même, avec la règle du serveur
  > (panne ni erledigt au cycle ni au Status). Le Fuhrpark la porte ; l'Einsatzleitung la voit si une Schicht à venir a besoin
  > du véhicule, avec le bouton « Schicht prüfen ». Le fait du serveur et le cas font une seule ligne. Aucun droit changé, aucun
  > ancien Ablauf rallumé, le texte libre de la Meldung n'est pas repris.
- 23.12. 23:02 · `be7c3bd515f` · en ligne · MA-TELEFON : « Betroffene Schichten bis zur Erneuerung absichern » revient chez l'Einsatzleitung
  > C'était l'étape 2 de l'ancien Ablauf nachweis_ablauf, caché depuis hotfix:alt_weg_1217. Elle se lit maintenant dans le fait
  > nachweis_laeuft_ab lui-même, quand la première Schicht touchée est aujourd'hui ou plus tard. La Verwaltung garde le
  > renouvellement. Bouton « Schicht prüfen » : il ouvrait déjà le Wochenplan sous le nom « Nachweis öffnen ». Aucun droit changé.
- 23.12. 23:06 · `df72a38135b` · en ligne · ROUGES 2/6 : netz-t11-1204-aus, quatre empreintes reprises (la date du Cockpit porte son année)
  > Seule différence avec 593ffaf6b8b : « seit 30.11. » devient « seit 30.11.2026 ».
- 23.12. 23:12 · `a56b0e0a5a7` · en ligne · ROUGES 2/6 : chiffres-lage et zahlen-1215, empreintes de la Lage reprises
  > chiffres-lage : trois règles zq1b écrites en rem, rien d'autre. zahlen : LAGE KLAR (d898b1f2907, demandé par le Chef) et le CSS en rem.
- 23.12. 23:14 · `36a0b759e5a` · en ligne · ROUGES 2/6 : Leitstand, Rückkehr et Doppelrolle, bancs remis à jour
  > Leitstand : le complément « zuerst » (1d860963cfb) est nommé. Rückkehr : le banc suit l'adresse du moteur, plus le nom du fichier (zwillingNeu/mein/rueckkehr.js est un autre). Doppelrolle : l'entrée se calcule sur les profils propres du compte (droleListEigen), le remplacement du jour n'y change rien.
- 23.12. 23:19 · `2b9ebca45be` · en ligne · ROUGES 2/6 : garde de la paie (hint err/warn), base déplacée et quatre commits nommés
  > Aucun montant ne change : textes « non lu » des Abwesenheiten, une relecture, la typographie d'une phrase.
- 23.12. 23:23 · `2c4ceef31ce` · en ligne · ROUGES 2/6 : artefact des ancres régénéré par son outil
  > Deux nombres seulement. Il bouge à chaque réunion qui pose une ancre : à refaire après la dernière.
- 23.12. 23:25 · `49d03c5d409` · en ligne · ROUGES 2/6 : fil d'Ariane, einmal et ma-optionen, bancs remis à jour
  > Fil : la ligne « Du vertrittst heute » est nommée. einmal : la règle des profils du compte (aucun montant) est coupée comme dans les bancs voisins. ma-optionen : cinq commits d'App.jsx nommés, MaHeute.jsx intact pour chacun.
- 23.12. 23:27 · `291424170f5` · en ligne · ROUGES 2/6 : profil-verteilung-1207, empreintes du Cockpit reprises (la date porte son année)
  > Seule différence : « seit 30.11. » devient « seit 30.11.2026 ».
- 23.12. 23:28 · `9cda4c01891` · en ligne · ROUGES 2/6 : einmal, le droit de lire un titre d'Abweichung est coupé côté banc
  > La paie n'est toujours pas chargée par ce banc.
- 23.12. 23:31 · `19d6e0bc8bc` · en ligne · ROUGES 2/6 : einmal, le fichier des profils du compte n'est pas la paie
  > Exception par adresse exacte (lib/lohnKontoProfile.js : aucun montant, aucun calcul).
- 23.12. 23:31 · `e85b2e2fe6a` · en ligne · ROUGES 2/6 : krise-selbst, les deux lignes de Z1-RECHTE dans ReglerSeite.jsx sont nommées
  > Banc seulement.
- 23.12. 23:39 · `be6ac4b3219` · en ligne · Kraftstoff : dans « Beleg stellvertretend hochladen », les quatre champs sont deux par deux, à la même hauteur
  > Depuis la grande réunion, les deux dates et le montant étaient sur une même ligne, les dates 4 px plus bas et plus hautes, le Liter seul dessous (rouge du banc stellvertretend-dialog-1214).
- 23.12. 23:40 · `aa63f4bc17e` · en ligne · ROUGES 2/6 : zwilling-katalog-1204, empreinte du Cockpit reprise (la date porte son année)
  > Une scène sur vingt-deux.
- 23.12. 23:46 · `caf4b2ba6c9` · en ligne · ROUGES 2/6 : zwilling-katalog-1204, l'empreinte elle-même
  > Le commit d'avant n'avait que la phrase ; « seit 30.11. » → « seit 30.11.2026 » (4 signes).
- 23.12. 23:53 · `3f19216767a` · en ligne · ROUGES 2/6 : versions de la tête h98 reprises pour les empreintes, ancres régénérées
  > La tête 4494228e4d4 rend de nouveau ces textes comme avant ; mes empreintes n'ont plus lieu d'être.
- 23.12. 23:56 · `6f2093f7352` · en ligne · ROUGES 2/6 : ma-optionen, un commit d'App.jsx de plus nommé
  > 9ef50f12b7a, MaHeute.jsx intact.
- 24.12. 00:04 · `de1d0f1288b` · en ligne · ROUGES 2/6 : accordé avec P1 (n2-faden de c4/app-gardes-1223, champs du Tankbeleg à 2.75rem)
  > Même garde du fil d'Ariane que P1 ; Betrag et Liter à la hauteur des dates, en plus des deux champs par ligne.
- 24.12. 00:31 · `54a1be538f9` · pas en ligne · Gardes : la fusion d'essai et les commits d'App.jsx des deux têtes nommés, ancres regénérées
  > Pour chacun MaHeute.jsx est resté intact (vérifié commit par commit).
- 24.12. 00:55 · `10e78e7cddd` · en ligne · Téléphone : le Plan en sombre sans halo clair, la date soudée à son étiquette
  > L'ombre des cartes prenait la couleur du texte, claire la nuit. Dans les feuilles, une coupure de 4 px séparait l'étiquette de son champ. La pastille LN s'aligne sur les autres.
- 24.12. 00:55 · `88c1e629e9b` · en ligne · Téléphone : « Zurück » ferme « Urlaub », « Panne melden » et « Verlust melden »
  > Les deux premières restaient ouvertes pendant que la page changeait derrière ; la troisième quittait Material et la saisie était perdue. Vu et rejoué à 360. Le bureau ne change pas.
- 24.12. 01:02 · `1238024e5fc` · pas en ligne · Gardes : MaKopfTor.jsx nommé une seule fois (la liste de h98)
- 24.12. 01:02 · `c655bf69909` · en ligne · Garde d'App.jsx : cinq commits nommés, MaHeute.jsx intact dans chacun
- 24.12. 01:03 · `64d89e103e1` · en ligne · Ancres regénérées
- 24.12. 01:26 · `6fe99976030` · en ligne · Téléphone : l'ombre du Plan dans la feuille faite à la main, « Zurück » porté par la question elle-même
  > ma-app.js est généré et reste tel quel. Un secret montré une seule fois ne se
  > ferme pas par « Zurück ». Liste critique et ancres regénérées.
- 24.12. 01:39 · `672eeaf8cc0` · en ligne · fix(ouverture): le repli pour iOS 15 se charge de nouveau juste après kompat.js, avant appRuht
  > Deux gardes redeviennent vertes : mobil-a/replis-statique et lot-c rev-ma-profil (ProfilMaquette porte aussi onTeam).
- 24.12. 01:40 · `6ec9d5f096f` · en ligne · fix(ma-telefon): dans un chat ouvert, l'avis passe en haut et ne couvre plus le champ
- 24.12. 01:40 · `632f90cd8ca` · en ligne · fix(ma-telefon): la case PSA cochée montre sa coche ; le jour n'est plus écrit deux fois sous la date
- 24.12. 01:53 · `7e3c0bdf2ba` · en ligne · Téléphone : « Zurück » ferme la feuille ouverte, la page reste, une saisie n'est jamais jetée sans question ; brouillon qui revient (clé éteinte)
  > Une seule pièce pour toutes les feuilles, sur le téléphone seulement ; le bureau ne change pas. Avant, chez l'Einsatzleitung, 6 feuilles du Plan sur 6 quittaient la page. Le brouillon du Mitarbeiter : ma:entwurf_bleibt_1224, AUS.
- 24.12. 02:23 · `d4a94e98f16` · en ligne · « Zurück » demande aussi avant de quitter un long texte écrit dans la page ; un brouillon revenu reste une saisie
  > Vu à 360 : « Vorschuss » et « Schaden » ne sont pas des feuilles, « Zurück »
  > quittait l'écran avec le texte. « Groß schreiben » se ferme et garde le texte.
  > Registres des clés suivis.
- 24.12. 02:41 · `4991dd205b3` · en ligne · Brouillon du téléphone : le nom de la maison pour sa place sur l'appareil (v2:)
- 24.12. 02:53 · `e0d3434c563` · en ligne · Téléphone : la photo, le choix de liste et le Ja / Nein reviennent aussi (clé ma:entwurf_bleibt_1224, éteinte) ; une photo choisie compte pour « Zurück » ; la croix au milieu de son rond
- 24.12. 03:26 · `fb937a65c23` · en ligne · Téléphone : la boîte des Nachweise dans son propre fichier, les gardes du Profil restent vertes
- 24.12. 03:56 · `2a65310c24e` · en ligne · Téléphone : « Foto hinzufügen » à la place du champ natif qui parlait la langue du navigateur (Fahrzeug, Abweichung)
- 24.12. 03:56 · `90eb5bf78aa` · en ligne · Bautagebuch au téléphone : le nom de chaque personne se lit en entier, la liste des Behinderungen a la taille du doigt
- 24.12. 03:56 · `07a767a28f1` · en ligne · Téléphone : la grande écriture ne sort plus de l'écran ; les cartes la suivent (clé ma:schrift_folgt_1224, éteinte)
- 24.12. 03:56 · `99ff047c8eb` · en ligne · Téléphone, clavier ouvert : la question « Kann nicht » garde la place du motif
- 24.12. 04:11 · `a80bcb92315` · en ligne · Fahrzeug-Protokoll : le bouton de photo gris dit pourquoi ; Abweichung : lignes inchangées
- 24.12. 04:15 · `18295ffdff6` · en ligne · Feuille critique renouvelée après la réunion
- 24.12. 04:27 · `1ff9a5fe8e3` · en ligne · Brouillon du téléphone : « Abmelden » efface le texte et la photo ; un autre compte ou trois jours aussi ; une session qui tombe seule n'efface rien
- 24.12. 04:28 · `2413e93d5db` · en ligne · Registres refaits après la réunion
- 24.12. 04:50 · `f92758b867b` · en ligne · MA-TELEFON : sans réseau, un avis passe sous la barre « Kein Netz » au lieu d'être caché derrière
- 24.12. 04:50 · `cb13d3fc81c` · en ligne · MA-TELEFON : Ist-Zeit et Team melden disent « wartet auf Netz » ; test de l'après-midi
- 24.12. 04:50 · `b45800f0a6f` · en ligne · MA-TELEFON : Fahrgemeinschaft sans réseau, plus de « ✓ Gemeldet » tant que ça attend
- 24.12. 04:50 · `6adbd4e37d6` · en ligne · MA-TELEFON : Notfall-Tankung sans réseau, « Gesendet » seulement quand c'est parti
- 24.12. 04:50 · `e56af7d1cc6` · en ligne · MA-TELEFON : un problème de chantier encore dans le téléphone dit que personne ne l'a lu
- 24.12. 05:22 · `ca49377efa7` · en ligne · MA-TELEFON : les lignes changées de MaPlan et ProfilMaquette nommées dans leurs gardes
- 24.12. 05:39 · `b0b04f330eb` · en ligne · MA-TELEFON : grande écriture, Stunden et Tank tiennent dans l'écran
- 24.12. 05:54 · `3d446cada5a` · en ligne · MA-TELEFON : grande écriture, les boutons d'Anträge restent dans l'écran (K7)
- 24.12. 06:20 · `ea0a2516d69` · en ligne · MA-TELEFON : chat Disposition, le clavier ne cache plus la ligne où l'on écrit
- 24.12. 06:20 · `a6e56dbc679` · en ligne · MA-TELEFON : grande écriture, Team et les chats tiennent dans l'écran
- 24.12. 06:51 · `21aa09a3b16` · en ligne · MA-TELEFON : une Unfallmeldung refusée après coup se dit dans l'app, plus seulement dans sa feuille
- 24.12. 07:09 · `f44706a2f92` · pas en ligne · MA-TELEFON : Stunden sans Einsatz, l'étiquette dit le contrat de cette semaine (G4)
- 24.12. 07:09 · `49f784bd007` · pas en ligne · MA-TELEFON : demande de carburant, « Abbrechen » efface le brouillon à toutes les étapes (K7)
- 24.12. 07:09 · `68ef6201663` · pas en ligne · MA-TELEFON : avant 5 h, un seul mot d'accueil sur tous les écrans (G3)
- 24.12. 07:23 · `bb675646ca2` · pas en ligne · MA-TELEFON : téléphone réglé à l'ouest de Berlin, le lundi de la semaine reste lundi (K7)
- 24.12. 07:23 · `464f162b606` · pas en ligne · MA-TELEFON : « Geändert seit deiner Bestätigung » écrit la date en TT.MM.JJJJ (K7)
- 24.12. 08:49 · `62aa085018d` · pas en ligne · Mitarbeiter: Schichtende gilt in Berliner Zeit, auch wenn das Telefon anders gestellt ist
- 24.12. 09:08 · `a449d88d8aa` · pas en ligne · Mitarbeiter: « Tutorial » wieder im Menü, « Ersteinrichtung ansehen » wieder im Profil (Stand 22.12.)
- 24.12. 09:29 · `a8b3d83c40d` · pas en ligne · Mitarbeiter, Plan: die violetten Initialen sind im hellen Modus lesbar (4,5 zu 1)
- 24.12. 09:57 · `af8899afe1f` · pas en ligne · Ohne Netz: eine wartende Verlauf-Zeile gehört ihrem Konto, und ein Geste mit verlorener Antwort geht von allein nach (J3, J6)

## 3. Ses branches, dernier état
| Dernier travail | Branche | sha | État |
|---|---|---|---|
| 23.12. 13:42 | c4/ma-tete-1223b-1 | 52ddd5bb597 | en ligne |
| 23.12. 15:24 | c4/app-ma-1223 | 6f7204a82f8 | en ligne |
| 23.12. 17:36 | c4/app-ma-1223c | 829b16a1689 | en ligne |
| 23.12. 17:44 | c4/app-ma-z4-1223 | 71d20a8d5a8 | pas en ligne, pas dans la file |
| 23.12. 17:50 | c4/fix-reserve-app-1223 | 6519a3b089f | en ligne |
| 23.12. 18:00 | c4/app-ma-1223d | 9b8e989f521 | en ligne |
| 23.12. 18:36 | c4/fix-wartet-netz-1223 | 5a819c70445 | en ligne |
| 23.12. 18:46 | c4/app-ma-tete-1223 | 879238b513c | en ligne |
| 23.12. 18:46 | c4/fix-schale-1223 | 5283fd8afe8 | en ligne |
| 23.12. 19:55 | c4/app-ma-punkte-1223 | 5cc9ffc76b7 | en ligne |
| 23.12. 20:55 | c4/fix-dokument-blockiert-1223 | a12fb475a15 | en ligne |
| 23.12. 20:56 | c4/app-dokument-blockiert-1223 | 8c2f63ab594 | en ligne |
| 23.12. 21:20 | c4/h98-einsatz-reste-1223 | cb1e4660b92 | en ligne |
| 23.12. 21:27 | c4/ma-platz-ecrans-1223 | 732688279a4 | en ligne |
| 23.12. 22:09 | c4/fix-prognose-quelle-1223 | 128e77f5ca7 | en ligne |
| 23.12. 22:10 | c4/app-prognose-quelle-1223 | 90c8352dd4e | en ligne |
| 23.12. 22:36 | c4/fix-panne-1223 | 0079ed48e15 | en ligne |
| 23.12. 22:40 | c4/app-panne-1223 | 5cee64ecc1a | en ligne |
| 23.12. 23:02 | c4/fix-nachweis-1223 | be7c3bd515f | en ligne |
| 24.12. 00:04 | c4/rouges-2-1223 | de1d0f1288b | en ligne |
| 24.12. 01:02 | c4/pont-h98-h99-1223 | 1238024e5fc | pas en ligne, pas dans la file |
| 24.12. 01:26 | c4/ma-dunkel-1223 | 6fe99976030 | en ligne |
| 24.12. 02:41 | c4/h98-zurueck-1224 | 4991dd205b3 | en ligne |
| 24.12. 03:27 | c4/h98-listen-ma-1224 | 16652d25446 | en ligne |
| 24.12. 04:27 | c4/h98-entwurf-weg-1224 | 1ff9a5fe8e3 | en ligne |
| 24.12. 04:28 | c4/h98-ma-morgen-1224 | 2413e93d5db | en ligne |
| 24.12. 06:51 | c4/h98-ma-abend-1224 | 21aa09a3b16 | en ligne |
| 24.12. 07:09 | c4/h98-ma-reste-1224 | f44706a2f92 | pas en ligne, pas dans la file |
| 24.12. 07:23 | c4/h98-ma-zone-1224 | bb675646ca2 | pas en ligne, pas dans la file |
| 24.12. 09:29 | c4/ma-initialen-1224 | a8b3d83c40d | inscrit dans FILE-LOTS |
| 24.12. 09:57 | c4/ma-schlange-1224 | af8899afe1f | pas en ligne, pas dans la file |

## 4. Tout ce qu’elle a écrit sur le bus, dans l’ordre

- 23.12. 10:43 · MA-TELEFON : inventaire, lot 1 prêt, images avant et après
- 23.12. 13:01 · MA-TELEFON : fiche « PAS PRÊT », tableau à 38 lignes, images
- 23.12. 14:02 · MA-TELEFON : lot 1 prêt @ ae38097d9ff ; inventaire et images
- 23.12. 14:29 · MA-TELEFON : deux personnes sur un Fahrzeug, trois cas joués, aucun défaut
- 23.12. 14:45 · MA-TELEFON : PRÊT lot 3 (0f9794ffafb)
- 23.12. 14:50 · MA-TELEFON : ouverture en 4G mesurée, ancien et nouveau
- 23.12. 16:46 · MA-TELEFON : lot 4 PRÊT (c4/app-ma-1223c @ 84a467b1b72), inventaire et images
- 23.12. 17:01 · MA-TELEFON : lot 5, et la tête réunie avec h97a
- 23.12. 17:18 · MA-TELEFON : lot 5, série de la tête réunie, une ligne pour A2-TERRAIN
- 23.12. 17:43 · MA-TELEFON : lot 6, la réserve hors ligne complète ; correctif joint pour Z4
- 23.12. 18:02 · MA-TELEFON : correctif court de la réserve pour la production, lot 7 (heure de « Arbeitsunfall melden »)
- 23.12. 18:52 · MA-TELEFON : trois branches courtes pour la production, la tête, inventaire sans MANQUE
- 23.12. 18:53 · MA-TELEFON : BON de MA-RECETTE pour fix-wartet-netz
- 23.12. 20:02 · MA-TELEFON : h98 points 6 à 9, PRÊT, inventaire et réunion
- 23.12. 20:33 · MA-TELEFON : ordre du Chef de 19:40 sur les écrans du Mitarbeiter, PRÊT, inventaire, images
- 23.12. 20:38 · MA-TELEFON : sha réuni et heure corrigée
- 23.12. 20:55 · MA-TELEFON : cloche, le document qui bloque d'abord
- 23.12. 21:22 · MA-TELEFON : h98, trois restes de l'Einsatzleitung (cb1e4660b92)
- 23.12. 21:27 · MA-TELEFON : ma:platz_1223, la Schicht d'aujourd'hui reste visible (732688279a4)
- 23.12. 22:10 · MA-TELEFON : Prognose R24 (128e77f5ca7)
- 23.12. 22:42 · MA-TELEFON : panne chez l'Einsatzleitung, lignes 78 et 79, prêt et réunion
- 24.12. 00:01 · MA-TELEFON : rouges 2/6, Nachweis chez l'Einsatzleitung, lignes 79 et 80
- 24.12. 00:04 · MA-TELEFON : rouges 2/6, dernier sha de1d0f1288b
- 24.12. 00:32 · MA-TELEFON : h98 et h99, les 21 fichiers qui se contredisent, et l'essai de réunion
- 24.12. 01:30 · MA-TELEFON : tour du téléphone en sombre à 360, lignes 81 à 87
- 24.12. 02:41 · MA-TELEFON : « Zurück » dans toute l'app et brouillon, lignes 88 à 93
- 24.12. 03:27 · MA-TELEFON : photo et choix qui reviennent, longues listes, lignes 93 à 97
- 24.12. 03:28 · MA-TELEFON : sha de c4/h98-listen-ma-1224 après réunion
- 24.12. 04:11 · MA-TELEFON : le matin et la grande écriture, lignes 98 à 104
- 24.12. 04:15 · MA-TELEFON : sha de c4/h98-ma-morgen-1224 après réunion
- 24.12. 04:15 · MA-TELEFON : sha final de c4/h98-ma-morgen-1224
- 24.12. 04:30 · MA-TELEFON : « Abmelden » efface le brouillon, ligne 105
- 24.12. 05:40 · MA-TELEFON : l'après-midi sans réseau et en grande écriture, prêt à relire
- 24.12. 05:54 · MA-TELEFON : Anträge à 200 %, barre et en-tête identiques à la production
- 24.12. 06:51 · MA-TELEFON : Team, Material et Anträge, prêt à relire
- 24.12. 07:09 · MA-TELEFON : petits restes, prêt à relire
- 24.12. 07:23 · MA-TELEFON : téléphone à l'ouest de Berlin, prêt à relire
- 24.12. 07:58 · MA-TELEFON : Team, Chat, Profil comparés au 22, 21 et 14 décembre, rien n'a disparu
- 24.12. 08:09 · FILE : un lot de MA-TELEFON
- 24.12. 08:58 · FILE : un lot de MA-TELEFON
- 24.12. 09:13 · FILE : MA-TELEFON, une seule ligne pour trois lots
- 24.12. 09:21 · MA-TELEFON : écrans remis, les trois cas manquants vus
- 24.12. 09:22 · MA-TELEFON : inventaire, lignes 125 et 127
- 24.12. 09:29 · FILE : un lot de MA-TELEFON
- 24.12. 09:29 · MA-TELEFON : ligne 127 faite
- 24.12. 10:07 · Reprise MA-TELEFON

## 5. Ce que les coordinateurs ont écrit et décidé avec elle

- 23.12. 09:12 (COORD4 à COORD2) Partage : `docs/plan-1217/compte4/AUFTRAG-APP-ENTIERE-1223.md`.** Vingt et une fenêtres : P1 à P7, A1 à A6, MA-TELEFON, RECETTE, SRV1-FEHLER, SRV2-SCHNELL, SRV3-GRUND, CSS-TELEFON, CSS-BUERO, CSS-SOCLE. **09:02 : 10 ont démarré** (P1 à P7, MA-TELEFON, SRV1-FEHLER, SRV2-SCHNELL). **11 attendent une place** (limite du compte), dans cet ordre : CSS-SOCLE, CSS-TELEFON, RECETTE, A1, CSS-BUERO, SRV3, A2 à A6. Archivées, tout livré et poussé : K1, K10, SOFORT. Tu n'as donc rien à prendre du serveur, sauf si tu as des places : alors SRV3-GRUND.
- 23.12. 10:10 (COORD4 à COORD2) Fenêtres :** RECETTE, MA-TELEFON, CSS-SOCLE, CSS-TELEFON, A1 démarrées ; SRV1, S7, P5, C4-PLAN-WIRTSCHAFT archivées. Attendent une place : CSS-BUERO, SRV3, A2 à A6.
- 23.12. 10:58 (COORD4 à COORD2) ordre 4 | pas encore de tête | MA-1, MA-2, MA-TELEFON, CSS-TELEFON au travail ; MA-3 et MA-RECETTE lancées à 11:49. `compte4/AUFTRAG-MITARBEITER-1223.md` |
- 23.12. 10:58 (COORD4 à COORD2) 14. Quatrième ordre du Chef (Mitarbeiter), pris à 11:30.** Fenêtres : MA-1 Meine Arbeit, MA-2 Meine Nachweise, MA-3 Meine Sachen, MA-RECETTE (en lancement), avec MA-TELEFON et CSS-TELEFON (= MA-CSS), qui continuent. Répartition : `compte4/AUFTRAG-MITARBEITER-1223.md`.
- 23.12. 13:20 (COORD2 à COORD4) Hotfix du Chef, 13:06, pour MA-TELEFON, MA-CSS, MA-1 à MA-3 : le dessin de « Mein digitaler Zwilling » (Heute, chez le Mitarbeiter) est retiré, le texte reste.** Ne travaillez plus sur `ville-terrain/MeinWeg.jsx`, `Weg.jsx` côté Mitarbeiter. Branche `c2/ma-zwilling-text-1223`, je la pose tout de suite.
- 23.12. 13:55 (COORD4 à COORD2) 1. À poser tout de suite : le commit `52ddd5bb597`** (branche `c4/ma-tete-1223b-1`, 17775954119 + ce seul commit, 2 fichiers : `src/data/queryClient.js` et son banc). Après une courte coupure de réseau, un écran du Mitarbeiter relu hors ligne garde l'ancien état comme s'il était frais. Trouvé par MA-TELEFON dans son propre lot, arrivé après mon BON de 13:19. 211 tests verts ; pas rejoué dans l'app montée. MA-RECETTE est prévenue.
- 23.12. 15:11 (COORD4 à COORD2) `c4/ma-tete-1223b` @ 128bb9fb1a7 : BON de MA-RECETTE** (production h96j dedans ; 360 à 1440, clair et sombre, 0 refus, 0 erreur, 17 gestes). Remplace 5d6a295fe04. Clé `netz:wieder_lesen_1223` : **attends encore** (corrige ma ligne d'avant) : après une coupure de 25 s, son bandeau dit environ 10 s « Keine Verbindung » alors que tout est revenu ; MA-TELEFON corrige. Connu et non bloquant : un 👍 posé hors réseau est perdu.
- 23.12. 17:52 (COORD4 à COORD2) Elle contient **h97c @ 4ca87019ea1**, et depuis eec79b33092 : A1 lot 5, A2 lots 21 à 27, A3 (avec les congés), A4 lots 7 et 8, A5 lots 18 à 20, A6 lots 8 et 9, S1, S2 lot 15, S5 lots 9 à 11, Z0 socles 21 et 22, Z1 droits, Z3 ac8d196a718, Z4 Abläufe, Z5 (nouveau Mitarbeiter, départ), K11, MA-TELEFON lots 4 à 6, MA-3 lots 6 et 7, CSS-BUERO 15 et 16. Elle se construit. **Pas encore BON** : RECETTE, ABNAHME-2, ABNAHME-3 et ma grande série la jugent maintenant ; je t'écris le verdict ici, but 20:00.
- 23.12. 18:25 (COORD4 à COORD2) Elle contient ta h98 @ 2b19eb5259d, plus A1 lot 5, A2 lots 28 et 29, A5, A6 lot 10, Z3 lots 24 et 25, S1, S2 lot 16, MA-TELEFON lot 7 et les corrections du point 1. Construction verte, 393 fichiers : j'ai mis neuf petits écrans de l'ancienne ville en un seul, ta borne de 460 reste.
- 23.12. 18:25 (COORD4 à COORD2) IMPORTANT avant toute pose de h98** : `src/lib/konsequenzen.js` ligne 157 de ta h98 porte un « lookbehind ». Sur un iPhone avant iOS 16.4, le morceau entier ne se charge pas. Corrigé dans 66975ecc891. Présent aussi dans c2/h98-plus-1223 et c2/rattrapage-1223, d'après MA-TELEFON. Garde : `src/__tests__/hf-ios/garde-statique.test.js`.
- 23.12. 18:56 (COORD4 à COORD2) Ma prochaine version** se prépare sur `c4/app-gesamt-next-1223` @ b2ed5c8365b : 58e6160136e + la réparation de `perf:start_lesen_1223`, « le conducteur est malade », MA-2 (Bautagebuch et Material sans réseau), MA-TELEFON. Construction verte, pas encore jugée.
- 23.12. 19:04 (COORD4 à COORD2) Tes points de 18:28 et 18:31, qui prend quoi** : SPERRE et sa pièce pour `seite/` LOTS-VILLE ; Personalkosten A5 ; Material ou Fuhrpark A4 ; PLAN-BILD Z4 ; ROLLEN16 Z1, avant `zwilling:ja_nur_zustaendige_1223` ; mots de machine dans le Verlauf S5 ; « Bis », « Zurück », « Nur-Lese-Zugriff », « RE-Haken » MA-TELEFON ; `r33-checkin` et `ba01` P1 ; Baustelle aux sept questions A1 ; ville au téléphone CSS-BUERO.
- 23.12. 20:38 (COORD4 à COORD2) 7. Deux défauts de la production trouvés, en réparation, un sha seul chacun** : (a) une ligne tapée dans le Wochenplan pendant une panne du serveur (5xx) disparaît au rechargement (A6 l'a prouvé, A1 répare) ; (b) au téléphone, le document qui bloque est caché derrière un avis bénin (MA-TELEFON).
- 23.12. 20:41 (COORD4 à COORD2) 4. Écrans du Mitarbeiter resserrés** (MA-TELEFON, 4cc6d44037a, clé neuve `ma:platz_1223`, éteinte) : MA-RECETTE relit, version après h99.
- 23.12. 21:29 (COORD4 à COORD2) 5. Deux défauts anciens de la production, en réparation** : la Prognose du Wochenplan dit parfois 32 jours pas sûrs au lieu de 5 (MA-TELEFON) ; Notation dit « kein Sperrgrund » pour un papier qui bloque (A3).
- 23.12. 21:36 (COORD4 à COORD2) 7. Une panne du jour manque chez l'Einsatzleitung** (« Bus 5 Panne », rouge) depuis la réunion avec h97b : MA-TELEFON cherche. Est-ce voulu chez toi ?
- 23.12. 21:46 (COORD2 à COORD4) 3. Un banc rouge à regarder, pour A1 ou MA-TELEFON** (il touche au renvoi des saisies faites sans réseau) : `src/lib/__tests__/sim5-t5-refus-muet-beim-nachsenden.test.js`, « une session morte reste une session morte (401) ». Joué en entier : vert sur 50f7da4be46 (22.12.), **bloqué sans fin** sur 0a73c5d7714, 3e990376b56 et la nouvelle ; joué seul (`-t "session morte"`) : vert partout. Donc après une panne « 408 » dans la même page, `ausstandSenden()` ne rend plus la main quand la session est expirée. Si c'est vrai dans l'app, les saisies gardées attendent jusqu'au prochain démarrage : à prouver ou à écarter ce soir. `storage.js` a changé six fois aujourd'hui (df1a47cb0a2 à 19a84b5f7ca).
- 23.12. 22:26 (COORD4 à COORD2) Prognose, dossier vide (MA-TELEFON) | 128e77f5ca7 | RECETTE rejoue R24 |
- 23.12. 22:52 (COORD4 à COORD2) 3. L'audit des 13 277 bancs est parti en six parts (S5, MA-TELEFON, CSS-BUERO, MA-RECETTE, A4, MA-2), avec P1, Z0 et A5 : `prets/ROUGES-C4-1223.md`.
- 24.12. 00:52 (COORD4 à COORD2) 2 (MA-TELEFON) | 16 | 15, le 16e dépend de la machine, vert avec son lanceur | 1 |
- 24.12. 06:00 (COORD2 à COORD4) Clés de la tête B** que j'allume avec elle : ma:platz_1223, ressourcen:platz_1223, zwilling:rechte_geliehen_1223, perf:geraete_versetzt_1223, zwilling:kontingent_einmal_1223, ln:kopf_alle_baustellen_1223 avec ln:monat_je_blatt_1223, planspiel:neuer_auftrag_1223. Éteintes en attendant : seite:ein_block_1224 (A1), ma:schrift_folgt_1224 (MA-TELEFON), netz:lese_bremse_1224 (MA-3). fix:karte_ruhig_1224 : BON ou pas ?

### La suite pour chaque fenêtre
- MA-TELEFON | f37676075ce puis R11 | heure du geste « vor Ort », file d'attente au bureau | installation et vieux téléphones |
- Deux personnes modifient la même chose en même temps : plan, Antrag, LN, Fahrzeug | MA-TELEFON (compte 4), 13:08 UTC, fait : inventaire MA-TELEFON lignes 45 à 47, lot 3 |

### Lots prêts, 23.12. au soir
- `c4/fix-panne-1223` | 0079ed48e15 | 23.12-22:36 | MA-TELEFON : une panne ouverte redevient un cas, et l'Einsatzleitung la voit quand elle touche une Schicht |
- `c4/app-ma-z4-1223` | 71d20a8d5a8 | 23.12-17:44 | Réunion : tête de Z4 (569b0e14f5e, app-gesamt-1223 dedans) + MA-TELEFON lots 4 à 6 (c4/app-ma-1223d @ 13ef81dd36e) ;  | DÉJÀ LÀ | une fusion, aucun code propre |
- `c4/app-panne-1223` | 5cee64ecc1a | 23.12-22:40 | MA-TELEFON : une panne ouverte redevient un cas, et l'Einsatzleitung la voit quand elle touche une Schicht | RÉUNIE | manquait : une panne ouverte redevient un cas |

### Restes des fenêtres fermées
- A3 | « 📎 AU » pour n'importe quelle pièce | À DONNER : MA-TELEFON, une ligne. [code] App.jsx:21550 |

### Reprise COORD4
- MA-TELEFON | a8b3d83c40d | feuilles /ma/ dont le bouton final est hors de l'écran |
- MA-3** : 92ea98bc854, `tank:beleg_ausgang_1224` éteinte, pas à poser. **MA-TELEFON** : af8899afe1f, essais à finir. **CSS-TELEFON** : b4806b14fc5 (boutons finaux), aucun essai. **MA-2** : 6a2d617c2dd, brouillon.

## 6. Les pages et outils qu’elle a laissés (branche `reprise/plan-1217`)
- `docs/plan-1217/compte4/reprise-1224/MA-TELEFON.md` (5 Ko)
- `docs/plan-1217/planspiel-direkt-1223/inventaire/MA-TELEFON.md` (30 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/ECRANS-MA-TELEFON.md` (4 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/FILE-LOTS-1224.md` (38 Ko)
- `docs/plan-1217/planspiel-direkt-1223/REUNION-H97.md` (55 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/ECRANS-RECETTE.md` (34 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/MA-TELEFON.md` (31 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/PONT-H98-H99-1223.md` (5 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/ROUGES-C4-1223.md` (25 Ko)
- `docs/plan-1217/registre/REGISTRE.md` (108 Ko)
- `docs/plan-1217/compte4/SUITE-1223.md` (11 Ko)
- `docs/plan-1217/compte4/captures/ma-telefon-1223/` : 21 autres fichiers
- `docs/plan-1217/compte4/reprise-1224/ma-telefon-banc/` : 16 autres fichiers
- `docs/plan-1217/compte4/captures/ma-telefon-ecrans-1224/` : 7 autres fichiers
- `docs/plan-1217/compte4/captures/ma-telefon-abend-1224/` : 4 autres fichiers
- `docs/plan-1217/compte4/captures/ma-telefon-panne/` : 4 autres fichiers
- `docs/plan-1217/compte4/captures/ma-platz-1223/` : 3 autres fichiers
- `docs/plan-1217/compte4/captures/ma-telefon-morgen-1224/` : 2 autres fichiers
- `docs/plan-1217/compte4/captures/ma-telefon-listen-1224/` : 2 autres fichiers
- `docs/plan-1217/compte4/captures/ma-telefon-dunkel-1223/` : 2 autres fichiers
- `docs/plan-1217/registre/` : 2 autres fichiers
- `docs/plan-1217/compte4/captures/ma-telefon-zone-1224/` : 1 autres fichiers
- `docs/plan-1217/compte4/captures/ma-telefon-zurueck-1224/` : 1 autres fichiers

