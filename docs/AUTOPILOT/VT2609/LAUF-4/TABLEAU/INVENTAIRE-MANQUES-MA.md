# INVENTAIRE DES MANQUES — app Mitarbeiter (MA) · 08.11.2026 ~10:10Z

Fenêtre INVENTAIRE-MA (LAUF 4). Lecture seule : rien n'est corrigé ici. Suite de `maquettes/INVENTAIRE-MA.md` (A, prod 6683a75aa),
remis à jour contre la **palette** (`maquettes/palette/`, coord/uebergabe) et l'**état futur assemblé**.

**ÉTAT : COMPLET** (sondes de clics finies sur les 6 onglets). Info de A : Plan ACCEPTÉ FINAL (bc90757f45) ; Heute + coque acceptés par k4 et css (69ae164319).

## Base mesurée

Assemblage LOCAL jetable (jamais poussé) : `coord/hotfix-accueil` fcb152fd5a
+ `claude/ma-design` **c6ced59223** (tête plus récente que 859be73b36 ; contient déjà `claude/ma-design-2` bc90757f45)
+ `claude/ma-design-b1` 65143e8c32 + `claude/ma-design-b3` c7374d0bbd
+ `claude/ma-design-c1` b607703c43 (contient 4dae28375a) + `claude/ma-design-c2` 3d5025a947 (contient d466fed75c)
+ `coord/ma-design-b2-fix` ad00a999b4.

Mesure : vite local, `?dev=ma&welt=palette&mid=ma-13`, harnais `scripts/maquette/coque-schirm.cjs`, écart `ecart-bandes.cjs`
(bandes 120 + tol 3, seuil 5 %). Horloges : vor lun. 09.11 06:40 · läuft 10:00 · nach 17:30 · frei dim. 08.11 10:00 (Berlin).
Sonde de clics : chaque bouton visible de l'onglet est cliqué ; « mort » = aucune mutation DOM, aucune URL, aucune requête.
Captures côte à côte (image à gauche, app à droite) : `RAPPORTS/INVENTAIRE-MA/`.

**Réserve de mesure** : l'horloge figée empêche l'avis passager « Neue Benachrichtigung · Fahrzeug zugeordnet » de se fermer : il
couvre l'en-tête dans mes captures et gonfle mes chiffres de 1 à 3 points. Les chiffres qui font foi restent ceux de C.rel-k4.
Mes chiffres bruts servent à repérer, pas à juger une porte.

| Écran | 390 (mes chiffres) | Dernier chiffre C.rel-k4 / lot | Porte |
|---|---|---|---|
| Heute vor | 5,45 % | 3,85 % (c6ced59223, masques T1–T8) | ✓ chez 1b |
| Heute läuft | 11,01 % | 4,53 % | ✓ chez 1b |
| Heute nach | 15,14 % | 3,65 % masqué / 8,05 brut | ✓ masqué |
| Heute frei | 14,84 % | 3,43 % masqué / 6,45 brut | ✓ masqué |
| Plan | 15,54 % (s'ouvre sur KW 41, voir M1) | 4,68 % (harnais qui avance à KW 46) | ✓ seulement si on avance la semaine |
| Stunden | 4,25 % | 3,44 % | ✓ |
| Team | 14,39 % | 13,03 % (65143e8c32) | ✗ ROUGE |
| Material | 6,85 % | — (B3 : brut 10–19 % à a1c8c75621) | ✗ |
| Tank | 4,27 % | — | ✓ (à confirmer par C) |
| Bureau 1440 | Heute 11,7 · Plan 13,8 · Stunden 10,7 · Team 48,4 · Material 10,6 · Tank 8,9 % | Team 11,06 % (vue 1285×894) | à remesurer à 1374 (largeur des dk-*) |

## TABLEAU DES MANQUES (trié par gravité)

Gravité : **B** = bloquant (fonction, donnée fausse, structure, fusion) · **Bt** = beauté · **D** = dette.
Lot : 1b coque/Heute (claude/ma-design) · 2b Plan/Stunden · B1 Team · B3 Material/Tank · C1/C2 Profil/Einreichen · srv B · A = arbitrage.

| # | Grav. | Écran | Manque | Preuve | Lot |
|---|---|---|---|---|---|
| M1 | B | Plan (premier écran de l'app) | Au 09.11.2026, le Plan s'ouvre sur **KW 41 (05.–11. Okt.)** au lieu de KW 46. Heute dit « Diese Woche KW 46 ». Les bancs d'écart avancent la semaine à la main (`app-uhr.cjs`, param. `woche`), donc ils ne voient pas le défaut. À vérifier aussi hors monde palette (`wi` vient d'App.jsx). | `RAPPORTS/INVENTAIRE-MA/plan-390-kw41.jpg` ; Plan.jsx:162 (`wi`) ; observation C.rel-css 1l5g | 2b (seed/semaine d'ouverture), A (App.jsx `wi`) |
| M2 | B | Heute (×4) ↔ Profil | **Collision de seed C1 ↔ 1b** : `PROFIL_VERF` (seedPalette.profil.js:29) pose 3 jours de Verfügbarkeit pour ma-13 dans les 21 jours. `verfuegbarkeitOffen` (maHeute/logic.js:95) devient faux, et la ligne « Verfügbarkeit pflegen · kein Termin » des 4 images Heute disparaît après fusion de C1. vor : 9 offen au lieu de 10 ; nach : groupe SPÄTER absent ; frei : 2 au lieu de 3. | heute-nach-390.jpg, heute-frei-390.jpg, dk-heute-1440.jpg | A (arbitrage), 1b + C1 |
| M3 | B | Heute bureau | **« Neu in Team » n'est jamais monté dans l'app réelle** : `NeuInTeamKarte` (MaHeute.jsx:382) n'est rendu que si `neuInTeam` est fourni. MaHeuteTor.jsx:56 ne le passe pas ; seul l'aperçu `vorschau/heuteSeed.js:61` le fait. dk-heute.png l'a, en bas de la colonne droite (3 messages, « Team öffnen »). La source réelle existe (`maHeute/components/NeuInTeamQuellen.jsx`, `neuInTeamGemischt`). | dk-heute-1440.jpg | 1b |
| M4 | B | Stunden | Bouton « Urlaub beantragen » **désactivé** (Stunden.jsx:273, `disabled title="Kommt mit der Interaktionskarte"`). Le formulaire Urlaub existe chez C2 (`MaC2Einreichen.jsx`, `data-v="urlaub"`). | sonde : DISABLED ; `MQ2_MANQUE_STUNDEN` (Stunden.jsx:37) | 2b + C2 (câblage) |
| M5 | B | Stunden | Pastille « wird geprüft » toujours vide : Stunden ne reçoit pas `state:ist`. Le panneau « Zeiten erfassen » renvoie au Plan au lieu d'ouvrir un formulaire. | Stunden.jsx:38-40 | 2b |
| M6 | B | Plan | Semaine vide : le bouton « Meine Verfügbarkeit » n'a pas de cible (inerte). Il devrait ouvrir le Profil (C1). | Plan.jsx:38 (`MQ2_MANQUE_PLAN`) | 2b + C1 |
| M7 | B | Plan | Le check-in « 📍 Ich bin vor Ort » avec horodatage n'existe que dans Heute ; dans le Plan, seul le statut de présence est écrit. | Plan.jsx:37 | 2b / 1b (A1 : `checkinAusfuehren`) |
| M8 | B | Fusion | **Conflits d'assemblage réels** (hors docs) : `coord/ma-design-b2-fix` ↔ `claude/ma-design-b1` sur 15 fichiers de `src/modules/maTeamB1/*` (B2-fix porte une ancienne B1) et `scripts/maquette/vorschau.cjs` ; `claude/ma-design-b3` ↔ `ma-design-b1` sur `scripts/maquette/seed-prod-banc.mjs` (union des MARKEN, triviale) ; C1 sur `src/__tests__/design.klassen-existieren.test.js` ; C2 sur `scripts/maquette/klassen-mx.cjs`. | git merge local | A (ordre du train), B2/B1, B3, C1, C2 |
| M9 | B | Profil (après fusion) | `design.klassen-existieren` ROUGE sur l'assemblage : 10 classes `.mx-prof-*` de ProfilMaquette.jsx (foto, ac, soc, fr, add, dat, row, fg, fgh, foot) introuvables. Elles sont définies dans `ma-profil/profilStil.js`, mais la version de base du banc ne les lit pas. Le conflit M8 sur ce banc doit garder la ligne de C1. | vitest design.* : 84/85 | C1 (+ A au train) |
| M10 | B | Team | Porte ROUGE (13,03 % tél ; 11,06 % bureau) : réserve d'environ 150 px sous la liste, typographie du héros et des lignes, étiquette « HEUTE · 07:00–16:00 » en majuscules dorées, filigrane du héros absent, cloche cerclée en plus. Bureau : onglets sans icônes, colonne plus large, FAB absent, état vide, fond ivoire. | verdict C.rel-k4 vqvn ; team-390.jpg | B1, A1 (`.mx-hero`) — **déjà en cours** |
| M11 | B | Team bureau | La **page entière défile** (1702 px) alors que dk-team.png tient en 894 px : la liste doit défiler dans sa colonne, et la conversation à droite reste fixe. La porte C mesure une vue de 1285×894 et ne voit donc pas ce défaut. | dk-team-1440.jpg | B1 / 1b (coque bureau) |
| M12 | B | Material | Contenu « Noch bei mir » différent de l'image : ordre (image : Handlampe, Signalhorn, Funkgerät, Absperrgitter ; app : Absperrgitter en tête), catégories (Beleuchtung / Warnmittel / Kommunikation contre Werkzeug & Geräte / Signalmittel / Sonstiges), BS-007 au lieu de BS-014, pastille « zurück bis Fr., 13.11. » absente, kicker « MEIN MATERIAL » absent du héros. Le seed se corrige ; le Verlauf de 7 lignes est toléré. | material-390.jpg | B3 |
| M13 | B | Heute nach | « Noch offen » 5 au lieu de 8 : outre T1 (toléré), la ligne Unterweisung affiche « Schwarzes Brett · offen » au lieu de « Arbeiten im Gleisbereich · bis Di., 10.11. ». Le groupe SPÄTER manque (voir M2). | heute-nach-390.jpg ; verdict 9txm | 1b (aufgabenQuellen), B1 (Unterweisung) |
| M27 | B | Team | Le segment **« Mitteilungen 20 » est mort** : le clic ne change rien (DOM identique, vérifié deux fois). L'image montre 3 segments actifs. | sonde : MORT ; contre-essai t2 « INCHANGÉ » | B1 |
| M28 | B | Team | La ligne **« Archiviert 2 » est morte** : le clic ne change rien, alors que l'image en fait une entrée vers les chats archivés. | sonde : MORT ; contre-essai « INCHANGÉ » | B1 |
| M14 | B | Serveur | Migrations présentes mais **pas encore posées en prod** (manifest `ausstehend`) : 250500 ks-beleg-mahnung, 250600 antraege-garde, 250700 werkstattTermin, 250800 uk-bedarf, 251000 perf-b1, 260500 dispo_gruppe_senden, 260600 team_alle_erledigt, 260700 team_reaktionen, 260800 et 260900 team_alle_lesen, 260950 team_gruppen_gelesen, 260960 dispo_status_lesen, 260970 dispo_gruppe_erledigt (et 20261105030100 verlauf). Sans elles, Team (réactions, rôle, Erledigt, non-lus des groupes) et la relance des Tankbelege n'ont pas de données réelles. | supabase/baseline/manifest-abweichungen.json | A (poses), srv B |
| M15 | B | Serveur | 250900 `kraftstoff_anfrage_nummer` (numéros KA-<n>) n'est que sur `coord/ma-heute-srv-k5` f0ea33e2f5 : elle n'est ni dans l'assemblage ni dans le manifeste de base. Les libellés « KA-118 » de Heute et Tank l'attendent. | git ls-tree | srv B.k5 → A |
| M16 | Bt | Sombre MA | Petits textes sous 4,5:1. Heute : « Zum Plan » 3,2, codes de la bande semaine 3,5, « Im Profil ansehen » 3,1. Plan : « 150 SA » et « vorbei » 3,1. Team : compteurs des onglets 1,9, « Einschalten » 1,9, « HEUTE · 07:00 » 2,0, « Sakra · Gleis 3 » 3,7. B3 : liens or 3,2 (Verlauf ansehen, Foto ansehen, Antworten in Team, Ins Lager zurück). | verdicts C.rel-css hcj5, jbnn | A1 (jetons sombres), B1 |
| M17 | Bt | Coque, tous les onglets | La fin de page tombe à 39–40 px de la barre de 60 (c2 non résolu à la tête mesurée par C). | verdicts 1l5g, 6s0s | 1b |
| M18 | Bt | Plan | `.mx-ib` Vorherige / Nächste Woche : 40 × 44 en tactile (règle 44 px). | verdict 1l5g P2 | A1 (règle palette) ou 2b |
| M19 | Bt | Heute frei | Ordre de « Für dich » (Tankbeleg avant LN dans l'image) et groupe de « Verfügbarkeit » (voir M2). | sbs frei ; verdict 9txm | 1b |
| M20 | Bt | Team bureau / B3 bureau | Cibles sous 44 à la souris : Senden, « Verlauf ansehen », boutons de Material. | verdict 6s0s | A1 |
| M21 | D | Coque | `ma-design/ma-maquette.css` (1606 px bruts, 188 hex, préfixe `md-`) est importé par `ma-stil.js` (App.jsx:71) et part dans le CSS de prod : **1474 sélecteurs `.md-`** dans `dist/assets/App-*.css`. Il ne sert plus qu'à un seul `md-hi` (App.jsx:19794) et à `brut/HeuteBrut.jsx`, qui n'est plus monté (code mort). `ma-shell.css` : 182 px, 59 hex. | grep dist ; ma-stil.js:5-6 | 1b |
| M22 | D | Heute | `maHeute/stil.js` : 115 px bruts (marges, rayons) ; `ma-profil/profilStil.js` : 36 ; `maquette-tabbar.css` : 14 ; `ma-c2-host.css` : 12. Les tailles de police sont en jetons ; seules les marges et les rayons restent en px. | décompte par fichier | 1b, C1, C2 |
| M23 | D | Einreichen (C2) | 21 styles en ligne dans MaC2Einreichen.jsx (`--c`/`--c-s` de tuile, admis par INTEGRATION.md), 15 dans HeuteBrut.jsx (code mort, voir M21). | grep `style={{` | C2, 1b |
| M24 | D | Team (monde palette) | En `welt=palette`, Team appelle encore `team_alle_lesen` (journal vite : « JWT fehlt — lokal abgewiesen »). Le monde de démo ne devrait faire aucun appel serveur. | vite.log | B1 |
| M25 | D | Bancs | Les gestes B3 n'ont pas de banc de clic (logique pure couverte) : aucun test ne cite `data-a` chatOpen, mtScan, mtUeb, mtFoto, tkNew, tkKonto, tkBeleg, tkDet, tkWk. Les libellés « Frag Josan », « Im Profil ansehen », « Antworten in Team » et « Verlauf ansehen » n'apparaissent dans aucun banc. | grep __tests__ | B3, 1b |
| M26 | D | Bancs | Aucun banc ne croise les seeds de lots différents (M2) ni la semaine d'ouverture du Plan à la date du jour (M1) : les deux défauts passent tous les bancs verts. | — | A (banc d'assemblage) |

**Compte : 17 bloquants · 5 beauté · 6 dette = 28.**

## Contrôles verts sur l'assemblage

- `seed-prod-banc` : EXIT 0, « SEED ABSENT DU BUNDLE DE PROD (15 marques) » ; le morceau `palette.demodata-*.js` pèse 160 octets (garde DEV).
- Bancs de charte `src/__tests__/design.*` : 84/85, seul rouge M9.
- Toutes les RPC appelées par les modules MA existent dans `supabase/migrations` (aucune RPC absente).
- Sonde de clics, Heute : 38/38 boutons vivants. Plan : 12 vivants ; ‹ › semaine couverts par l'avis passager (réserve de mesure).
  Stunden : vivants, sauf « Urlaub beantragen » (M4) et un « Tag » sans Schicht sans action (normal).
  Tank : 23/23 vivants. Material : 22 vivants ; « Alles annehmen / Nur teilweise / Ablehnen » sont grisés tant que la photo
  n'est pas ouverte (règle n°310 ⑨, voulue, banc existant). Team : 21 vivants ; « Chats » est le segment déjà actif (normal) ;
  « Mitteilungen » et « Archiviert » sont morts (M27, M28).
- Ancien inventaire (6683a75aa) maintenant livré dans l'assemblage : check-in Heute, Route / Chat du héros, liste groupée Dringend / Heute & morgen / Später avec anneau, semaine lun.–dim., en-tête date/KW + « Nicht stören », pastilles de la barre (Plan, Team, Tank, Material), segments Team Chats / Für dich / Mitteilungen, Sakra, groupes, Unterweisung, Stunden (tuiles, flèches de mois, barres), Tank (héros, Neue Anfrage, compteurs, « Tankbeleg fehlt » et relances, lien Zurück corrigé et banc ④).

## Écarts tolérés par A (cités à part, ce ne sont pas des manques)

T1–T8 de Heute (TABLEAU MA-DESIGN) · TABLEAU de chaque lot · cibles 44 px · vrai QR dans Material · Verlauf de 7 lignes ·
Profil en 7 colonnes · rendu sous-pixel d'Inter · lignes de réponse du Plan · dernier px de la ligne KW · BS-014 à 3 non-lus (5rfs).

## Déjà en cours chez un lot (ne pas doubler)

- **1b (claude/ma-design c6ced59223)** : Heute + coque finale envoyée à C.rel-k4 (DEMANDE 10:11, 4 moments < 5 % masqués) ;
  constats ouverts : ordre de « Für dich » à frei, seed et libellés de « Noch offen » à nach (M13, M19), fin de page 39 px (M17),
  contrastes sombres (M16, A1).
- **2b (claude/ma-design-2 bc90757f45)** : Plan et Stunden ACCEPTÉS (153535077e, bba02f9b21) ; P1 PSA levé, P3 « A-2291 » replié
  (stil.js:54). Restent `MQ2_MANQUE_PLAN` / `MQ2_MANQUE_STUNDEN` (M4–M7) et la semaine d'ouverture (M1, non suivie).
- **B1 (claude/ma-design-b1 65143e8c32)** : porte ROUGE en baisse ; liste de C.rel-k4 vqvn (M10) en cours. M11 n'y figure pas.
- **B3 (claude/ma-design-b3 c7374d0bbd)** : B3-1/2/3 (320 px, cible Kraftstoff) corrigés ; liens or sombres (M16) chez A1. M12 n'est pas suivi.
- **srv (B.k5)** : 250900 ACCEPTÉE par les deux relecteurs, « prête pour le staging » ; 250500/600/700/800 acceptées, en attente de pose (M14, M15).
- **C1 / C2** : clos ou en relecture ; M2 et M9 sont nés de la fusion, pas de leur tête seule.
