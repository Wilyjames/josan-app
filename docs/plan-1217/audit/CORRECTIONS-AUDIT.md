# Corrections issues de l’audit final V2 — file COORD

Règle : chaque correction derrière une clé AUS (AUS = octet), un banc sur le chemin réel, PRÊT au COORD, entre dans la pose n suivante.

| id | source | correction | à qui | état |
|---|---|---|---|---|
| A1 | C §10.4 | E-1/E-2 « Heute zuerst » : mitAudit104 sans appelant → monter à l'écran | V2 | donné 00:53 |
| A2 | DOSSIER T2 (1) | aucun écran ne crée/décide un dossier (dossierSpeichern/entscheiden/vorpruefen sans appelant .jsx) | DOSSIER | FAIT 0bc4298ac0 (pose n 77) |
| A3 | DOSSIER 16-38 | banc Rückweg 16.6 à mettre sur le chemin réel (pas ausfuehren.js isolé) | DOSSIER | FAIT 81487c2748 (pose n 73) |
| A4 | DOSSIER 16-52 | exclusivité lit/véhicule/article entre deux demandes | TERRAIN (après preuve noms) | file |
| A5 | DOSSIER (4) | cadre de réponse Josan (rahmen) calculé jamais affiché — AssistentFrage.jsx ÉPINGLÉ : passer par un hôte hors épingle | RACCORD | file |
| A6 | DOSSIER (5) | « Personal einstellen? » : folgewochen null en dur assistent.js:88 → déficit réel | RACCORD | file |
| A7 | DOSSIER (6) | 5/6 questions 15.3 sans calcul (nachEntscheidungAntworten sans appelant) | RACCORD | file |
| A8 | DOSSIER (7) | Ergebniskontrolle sur copie seulement | V2 | file |
| A9 | DOSSIER (8) | rueckkehr.js / slotBelegung sans appelant | V2 | file |
| A10 | DOSSIER 16-49 | deux moteurs 16.8 divergents (vertraege.js:120 vs neuberechnen.js) — voir aussi C2 168-purete 1e0c4e75f3 | V2 | file |
| A11 | DOSSIER 15-26 | en-tête assistent.js annonce anwendungPruefen jamais appelé | RACCORD | file |
| A12 | DOSSIER T6 | audit_14_15_1219, audit16_1218, perf:lauf_worker_1218, g7_vorpruefung_1218, neuberechnen_1219 absentes des allumage-pose-*.md | C | donné 00:55 |
| A13 | DOSSIER 12-05/12-18 | « Ausfall » et « schwere Warnung » adressés au profil chefin en dur (ereignisse.js:31-32, benachrichtigung.js:58) : l'escalade ne part jamais → destinataires depuis le catalogue/role_permissions | P (après H6 : AVANT H6) | donné 00:56 |
| A14 | DOSSIER 14-40/14-50 | Projekte : zulaessigkeit.js:38-40 « für alle Bereiche » contredit niveau4.js et le plafond 2 (600000). Projets = jamais automatiques | B | FAIT b6ba18d476 (80) |
| A15 | DOSSIER 12-33 | L3 520000 : réponse sur version dépassée compte comme répondue (limite connue, clé AUS, même juge que le tick existant → PAS une régression, ne bloque pas la pose m) | QUELLEN ① FAIT b77d58951f (99) ; ②③ avec TERRAIN |
| A16 | DOSSIER 13-21 | source périmée → décision « attend » au lieu d'être invalidée ; schluesseNachQuellen sans appelant | QUELLEN | FAIT fd2eaef39e (83) |
| A17 | DOSSIER 12-04 | id auftrag_geaendert ≠ serveur sperrpause (double compte) ; geldAuftrag.js sans importeur (Geld = paie ? lire la fiche, NE PAS toucher la paie) | compte 2 | FAIT 6aa6923afe (85) |
| A18 | DOSSIER 12-27 | notification « was » = ids internes (benachrichtigung.js:69) → libellés allemands | P | FAIT 82b9389adb (100) |
| A19 | DOSSIER T6 | 21 clés de correction absentes des allumage-pose-*.md + ETAT chat_ereignis_1219 | C | donné 00:56 |
| A20 | DOSSIER 13-22 | aucun détecteur de sources contradictoires | QUELLEN | FAIT moteur fd2eaef39e (83) ; écran → A42 |
| A21 | DOSSIER | Vernetzung plafonne à 4 (ausfuehren.js:49, niveau 5 = 4) | B | DOCUMENTÉ voulu (A21-STUFE5-VERNETZUNG.md) |
| A22 | DOSSIER | anschluss/signale.js:45 force domaene "personal" (véhicule/lit/matériel/bureau jamais) | P | FAIT 82b9389adb (100) |
| A23 | DOSSIER | selbst.js:44-45 « 661/104/765 » périmé après AUTO-MAX → compter, pas écrire en dur | SELBST (après VITESSE 4) | donné 00:56 |
| A24 | DOSSIER | 4 LANGUE d'AUDIT-14-15 (« Tür », « Geste ») | C | FAIT 0a0caa03ae |
| A25 | V2 défaut 2 | Begründung Plan@390 : Kennung au lieu du nom pour BUERO (v2/personal/motor.js:102, personenLesen.js:100 hors namenRegel) — règle « le bureau voit tous les noms » | V2 (trouve la clé) puis RACCORD | FAIT TERRAIN 3d28389c20 (97) |
| A26 | DOSSIER 17.3f | population pilote à profil inconnu reste valide et s'élargit (pilot/population.js:58-60,70) | PLANSPIEL-3 | FAIT d08329d8d9 (pose n 76) |
| A27 | DOSSIER 17.4d | abweichungAnlegen (plan.js:233-243) accepte une correction sans rejeu | PLANSPIEL-3 | FAIT 1fcba352ae (pose n 76) |
| A28 | DOSSIER T3-2 | 7 clés hors allumage : vergleich_1219, messen_1219, ecran_nutzen_1219, niveau4_1219, ecran_zeit_1219, k1_zweiter_1218, g7_vorpruefung_1218 | C (avec A19) | donné 00:57 |
| A29 | DOSSIER 19.1d | « indivisible par défaut » (kern/vertrag.js:10) : TRANCHÉ COORD — la décision R-A (ADAPTATION ch.19) vaut ; pas une erreur ; ajouter le renvoi R-A dans le concept §19.1 | C | FAIT 0a0caa03ae |
| A30 | DOSSIER 19.2 | glossaire : Projektierung et Netz pointent faux ; glossaire affiché nulle part | DOSSIER | FAIT 9855818ce0 (92) |
| A31 | DOSSIER | V2Pilot.jsx:42/126 sans befunde/uebergang/abweichungen/vergleich ; vergleichEcht sans appelant | PLANSPIEL-3 | FAIT 490baa21b3 (pose n 76) |
| A32 | DOSSIER | K1 second responsable sans écran | PLANSPIEL-3 | FAIT be1e8b1155 (88) |
| A33 | DOSSIER §18 | RECETTE.md R01-R60 pas rejouée sur pose n | RECETTE (après PRÊT pose m) | file |
| A34 | DOSSIER §20 | REGISTRE-LIVRAISON l.4 prod = pose-1217-l → régénéré au moment de la pose | COORD | à la pose |
| A35 | PLANSPIEL-3 01:02 | rollen-inventar-wache sur pose n : 24 Stellen restantes, toutes src/modules/v2/** (inverse/schalter, nutzen/schalter, pilot, propagation/geldAuftrag, szenario/arbeit11, vergleich/jeProfil, ziel/rahmen) → classer ou passer par role_permissions ; wache 13/13 obligatoire pour la pose n | QUELLEN | FAIT bd80407ab4 (pose n 75) |
| A36 | C 01:07 | fiches sans Empfehlung : audit16 (RACCORD), terrain_l1 (TERRAIN), selbst_rueckgaengig (SELBST), vernetzung_rueckgaengig (B) → chaque propriétaire écrit « Empfehlung: an/aus » + raison dans sa fiche ; C les ajoute ensuite à allumage-pose-n | RACCORD, TERRAIN, SELBST, B | donné 01:08 |
| A37 | C 01:07 | neuberechnen_1219 sans fiche (signalPlan.js l.365) ; zwilling:chat_ereignis_1219 absente d'ETAT-CIBLE.json (= F55) | compte 2 | FAIT ⑤ 1e0c4e75f3 + 2fd7bb83ec (84, 86) |
| A38 | PLANSPIEL-3 01:09 | rouges de base e1a1bffb40 : pilot-173-174 2/17 (fiches concept-v2-* ↔ plan ; signal d arrêt BESOIN COMPTE 1) + fuhrpark/diag-1119-fuhrpark-pdf (ROUGES 403) | B diag / ROUGES | donné |
| A39 | TERRAIN 01:28 | Planspiel innen.js:217 : droit aux noms `namen: PLANSPIEL_PROFILE.includes(profil)` (liste à la main schalter.js:10) → doit venir de role_permissions (même résultat attendu : les 15 BUERO), clé AUS | QUELLEN | FAIT 663250e52f (82) |
| A40 | TERRAIN 01:28 | la Liste (planspiel:liste_1218) n'est montée nulle part ; listeSchichtSetzen sans appelant → c'est H6 de P | P (H6) | en file chez P |
| A41 | PLANSPIEL-3 01:18 | REGLER_SICHT liste en dur dans lib/fixProfileSicht1216.js (+ PILOT_SICHT sur le chemin AUS, inchangeable sans casser AUS=octet) → classer dans rollen-inventar ou passer par role_permissions sous clé | QUELLEN | CLASSÉ : déjà « tor », miroir du serveur zwilling_regler_leitung ; pas de migration |
| A42 | QUELLEN 01:22 | widersprueche()/mitWiderspruch sans appelant → brancher dans la Lage (bandeau « Widerspruch · … · Abgleich nötig ») sous clé AUS | QUELLEN | FAIT 40ade67b36 (83) |
| A43 | QUELLEN 01:22 | rouges de base e1a1bffb40 : zeit.test.js (2 imports src/hooks/useC2Quellen.js → kanal/*) ; sicht-1218 (ansicht/zwilling/echt.js et vergleich/echt.js hors LAUF_LESER) | compte 2 (useC2Quellen) / B diag (sicht) | donné 01:23 |
| A44 | compte 2 403-RELANCE-N2 258c99bea4 | 4 refus serveur latents (clés AUS) : zwilling_auftrag_rueckgaengig_reservieren/_abschliessen (ausfuehren.js:32-33, 581000 : sans profil + MA) → RACCORD ; zwilling_entscheidung_reservieren (dossier/speicher.js:141, 590000) → DOSSIER ; zwilling_selbststaendigkeit_zuruecknehmen (selbst.js:69, 580000 : tous sauf chefin) → SELBST. Client : même garde que le RPC frère AVANT allumage | RACCORD, DOSSIER, SELBST | RACCORD FAIT d2211dd0b6 ; DOSSIER, SELBST en file |
| A45 | compte 2 RELECTURE-DELTA-N | D-1 PilotBranche.jsx:94 vergleichEcht(stand,{heute}) ancienne signature → V1/V2 « nicht gemessen » ; D-2 graph.js uk:${name} homonymes ; D-3 Kontinuitaet key double | compte 2 I70 (D-2/D-3) ; D-1 patch c2 à venir, à vérifier contre A31 PLANSPIEL-3 | suivi |
| A46 | C fermeture | DÉCISION COORD : prix réels (grave 7) — aucun prix inventé ; tant qu'aucune source de prix n'est lue, afficher « Preis: nicht gelesen » | C (texte) | donné 01:50 |
| A47 | C fermeture | DÉCISION COORD : périmètre par chantier (grave 9, §10.1 n°9) — défaut = toute l'entreprise, filtre par Baustelle proposé à l'écran, jamais imposé | V2 (après A8/A9) | file |
| A48 | C fermeture | DÉCISION COORD : préférences véhicule/matériel/projet/bureau — donnée absente → non utilisée, « nicht gelesen », jamais devinée | C (texte) | donné 01:50 |
| A49 | C fermeture | 1.2b : 4ᵉ groupe « zu prüfen » manquant dans lage/modell.js GRUPPEN (ERREUR à l'écran) | C | donné 01:50 |
| A50 | C fermeture | 2.3b : zeit/lage.js:72 condition erronée | C | donné 01:50 |
| A51 | C fermeture | 2.2d bannière + 3 gestes ; T12 LvWaechter relié | TERRAIN (après NAMEN) | file |
| A52 | C fermeture | T08 banc de largeur de la bande premium ; §11 n°25 les quatre listes sur données réelles | RACCORD (après E-1/E-2) | file |
| A53 | C fermeture | LN fallLink échéance+retour ; tuile → dossier + période + retour ; E-9 filtre « für mein Profil » ; §11 n°28 résumé des décisions au retour | MZ (après mz-schnell) | file |
| A54 | C fermeture | 5.3 un seul vocabulaire beziehung/vertraege (ERREUR) ; A06-5 rouge avec date + responsable ; A06-6 même périmètre ; 7.5 n°2 priorité contractuelle | compte 2 | REPONSES 01:50 |
| A55 | C fermeture | E-6 échéance portée par la lecture serveur des alertes | B (après vague 8) | file |
| A56 | C fermeture | §11 n°29/30 fin réelle de la suppléance | SELBST (après A44/A23) | file |
| A57 | C fermeture | rejouer la phrase « 72 h » ; bancs §10.1 n°11/12 (fin de suppléance, historique) | RECETTE (après A33) | file |
| A58 | C fermeture | 30 lignes « moteur seul » §00-§11 (= T3) : à câbler écran par écran | V2 (après A8/A9/A47) | file |
| A59 | QUELLEN 01:50 | V2TerrainMa.jsx:16/18 importe bestaetigung/hooks.js + bestaetigung/logic.js (règle : jamais logic.js dans v2/**) — déjà en prod (04754feca4), écran derrière concept:v2_ecran_terrain (AUS en prod) → passer alleSchichtenVon/selbstAntwortErlaubt/useBestaetigung par l hôte hors V2 (MaHeute) | TERRAIN (après NAMEN, AVANT allumage de v2_ecran_terrain) | donné 01:51 |
| A60 | QUELLEN 01:53 | keine-paie ROUGE pose n : v2/ansicht/zweiter/zweiterStand.js tire 72 fichiers lohn* (be1e8b1155, #88 a32) | PLANSPIEL-3 (urgent après audit visuel) ; #88 bloqué pour la prod | donné 01:56 |
| A15③-bureau | QUELLEN 01:54 | ligne « Version der Bestätigung » au bureau : seul hôte bureau hors V2 = App.jsx (épinglé) → non fait en pose n, côté MA seulement | reporté à la levée des épingles | décidé 01:56 |
| A61 | QUELLEN 02:01 | GARDE TROUÉE : keine-paie ne contrôle que les .js ; SignalMarken.jsx (v2/anschluss) atteint 72 fichiers lohn* transitivement dès la base 712e099b4b | QUELLEN : étendre keine-paie aux .jsx de v2/**, couper chaque chaîne trouvée (sans ouvrir la paie) | donné 02:03 |
| A62 | TERRAIN 02:05 | Planspiel ville : un clic souris sur un bâtiment tombe sur le bâtiment VOISIN (zone de clic SVG décalée) | PLANSPIEL-3 (avec le correctif visuel, forme sans clé) | donné 02:06 |
| A63 | DOSSIER 02:11 | speicher.js : F50 nichtBuero (non-mitarbeiter) et A44 ohneRecht (zwilling_buero_profile) gardées ensemble, sans contradiction ; F50 plus faible (laisse sakra/profil inconnu/sans acteur, que le serveur refuse) | DOSSIER : nichtBuero reprend la règle zwillingBuero injectée (speicher.js pur), en même temps que l allumage de fix:v2_dossier_garde_1219 | décidé 02:12, après lot6 + A61 |
