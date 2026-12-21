# Planspiel 1215 — tout ce qu'il faut lire avant de coder (ordre conseillé)

## 0. Les décisions de la Chefin (elles priment sur tout)
- 15.12 : dessin de la ville validé (« c'est parfait … branche le moteur et tout »), puis maquette branchée validée (« bon je valide », « mets dans l app »).
- Elle a ensuite rouvert le fond : « la repartition des ablaufe dans la maquette n est pas juste … les ablaufe, les signaux … corrige toute la maquette en profondeur … il ya des manquements tres graves … la forme est excellente … le fond est tres insuffisant ». La V23 corrige ce fond. **La forme (la ville) ne change plus.**
- Droits : « chaque profil doit pouvoir voir … sauf l admin et le gf qui peut einstellen ». Tous voient ; seuls Administrator et GF règlent, toujours en plus du droit du geste existant.
- Chaque profil voit les Abläufe qu'il porte et quand c'est son tour (« Du bist dran »).
- Elle est épuisée par les chiffres faux : « je suis fatiguer des chiffres faux ». **Chaque chiffre doit être recalculé contre la vraie source de l'app et contrôlé par un banc.** Valeur inconnue → « nicht gemessen », jamais 0.
- Elle ne veut pas qu'on lui pose de question : tranche selon ta meilleure proposition et écris-la dans ton rapport.

## 1. Le concept (dans ce dossier, `docs/planspiel-1215/konzept/`)
1. `1-KONZEPT.md` : LE concept du Planspiel (Voir / Jouer / Retenir, une seule boucle Soll → écart → régulateur → actionneurs → Ist). C'est la référence n° 1.
2. `2-KONZEPT-EXISTANT.md` : ce qui existe déjà dans l'app pour chaque partie du concept.
3. `3-GRAPHIQUE-VIVANT.md` : le schéma vivant, ce qui bouge et pourquoi.
4. `4-BILD-DES-ZWILLINGS.md` : l'image du Zwilling, la ville.
5. `5-GESAMTBILD-LEICHT.md` : la vue d'ensemble en version simple.
Les sources du concept sont déjà dans le dépôt : `docs/ZWILLING-1213/KONZEPT-ZWILLING-1213.md`, `docs/KONZEPT-JOSAN-NETZ-2026-11-28.md`, `docs/KONZEPT-JOSAN-ENTREPRISE-VIVANTE-2026-09-30.md`, `docs/zwilling/FAEHIGKEITEN-1213.md`, `docs/z1-audits/konzept-A-1213.md`.

## 2. La maquette validée (branche `reprise/planspiel-maquette-1215`, V23)
Lis-les avec `git show origin/reprise/planspiel-maquette-1215:<chemin>`.
- **Inventaire de l'app** : `docs/planspiel-1215/inventar/` (INVENTAR.md, 1-regelkreis, 2-kette, 3-netz, 4-profile, 5-checkliste, 6-assistenten, 7-ebenen-phasen, inventar.json). C'est la carte de tout ce que l'app fait.
- **Le moteur de la ville** : `docs/planspiel-1215/stadt/` :
  - kern.js et les schicht-*.js (essenz, kern, kette, netz, stell, verbindung, wechsel, zeit) ;
  - motor-*.json (kern, kette, netz, wechsel, zeit) ;
  - signale-app.json (signaux de l'app) ;
  - mitarbeiter-app.json ;
  - einstellungen-1/2/3.json (les réglages) ;
  - namen.gen.json (les noms techniques remplacés par des mots allemands simples) ;
  - schluessel.gen.json (les clés) ;
  - kapitel-A à E.md, MOTOR-ECHT.md, LUECKEN-BILD.md, PRUEFUNG.md.
- **Les données** : `docs/planspiel-1215/daten.json`, `katalog-1213.json` (le catalogue de 1535 lignes), `element-motor.json`, `zahlen-register.json` (le registre des chiffres et leurs valeurs attendues), `couverture.json`.
- **Le banc de la maquette** : `docs/planspiel-1215/plan/PRUEFUNG.md` et `scripts/planspiel-1215/plan-pruefen.cjs`.
- **Les écarts connus** : `docs/planspiel-1215/ECARTS.md`, `COUVERTURE.md`.
- **Voir la maquette** : la Chefin a le lien (artifact « Planspiel », version 23).

## 3. Le fond corrigé en V23 (à respecter dans les lecteurs)
- **Abläufe** :
  - 53 Abläufe et 252 pas, chacun porté par un profil ou des teile ;
  - les 9 pas Lohn vont au détenteur de la fonction ;
  - Kraftstoff = 13 pas sur 10 Abläufe ;
  - la source est `src/modules/tagesbericht/profilVerteilungV2.json`, avec les clés netz:profil_verteilung_1207 et netz:profil_empfang_1206 « an ».
  - Ne jamais utiliser l'ancien `katalogModelle-1204.gen.json#funktionen` (fonction → 1 profil), qui a causé l'erreur.
- **Signaux** : destinataires = REGEL_ANKER → ligne du catalogue → profils (42). Les 4 signaux protégés vont aux profils de l'écran cible.
- **Événements** :
  - destinataires du catalogue (Etappe 8) ;
  - ce que la porte démarre : `n3_ereignis_start` ;
  - Krankmeldung → « Ausfall » ;
  - Planänderung et LN abgelehnt ne démarrent rien.
- **Escalade et règles** :
  - escalade : catalogue, étapes 2 et 4 ;
  - Drähte : 160 décidés, 23 ouverts ;
  - 52 règles ;
  - starters Lohn ;
  - Soll refusé sur une condition.
- **Mitarbeiter** (hors étape 1) :
  - « Dein Stand » ;
  - Bautagebuch → candidat Nachtrag ;
  - Lohn-Prüfassistent ;
  - Autopilot Terrain : GF seulement si son interrupteur est allumé, et il est éteint ;
  - Auslagen sans Antragsart ;
  - K6 non monté ;
  - KS5 Geld aus.
- **Interdits** : Machbarkeit jamais jouée, « Soll » de paie jamais affiché.

## 4. La prod (base de code)
- Commit **6346443653** = la prod du 15.12 au soir. Toutes les branches partent de là.
- Pour les chiffres et les clés déjà allumées en prod, ne te fie qu'au code de la prod et au registre des chiffres. Ne suppose rien.

## 5. Le canal de communication (autre compte → REPRISE)
- Il passe UNIQUEMENT par GitHub, dans ce même dépôt. REPRISE relève les branches `reprise/planspiel-o*-1215` régulièrement.
- Ton rapport va dans le fichier `docs/planspiel-1215/rapports/<LOT>.md` de TA branche (O1.md, O2.md, O3.md, O4.md), commité et poussé. Il commence par la ligne `STATUT: EN COURS`, puis `STATUT: PRÊT À FUSIONNER` ou `STATUT: BLOQUÉ <raison>`.
- Mets-le à jour et pousse à chaque étape importante : REPRISE le lit sans te le demander.
- Une question pour un autre lot : écris-la dans ton rapport sous « QUESTIONS », sans attendre de réponse. Tranche et avance.
- La Chefin peut aussi copier ton rapport à REPRISE.
