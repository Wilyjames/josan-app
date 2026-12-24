# RÉUNION H97 : tout ce qui est prêt, en une seule version (COORD2, 23.12., 10:10)

**Qui réunit : C2-ROUGES-SUITE**, sur `reprise/c2-h97-tete-1223`. **Qui pose : COORD2.** Base : 3ad4ba9ac80 (h96d, en production). COORD2 pose avant elle une petite version h96e (la page du Planspiel refaite et quatre fichiers de l'app) ; elle sera à fusionner par-dessus dès que son sha est écrit ici.

Règle : le DERNIER sha poussé de chaque branche dont la fiche dit PRÊT. Un lot en conflit qu'on ne sait pas trancher reste dehors, avec sa raison ici : on ne retient pas les autres pour lui.

| # | Lot | Branche | Sha lu à 10:05 | Migrations | Fonctions Edge | Clés |
|---|---|---|---|---|---|---|
| 1 | C2-REGISTRE, oublis retrouvés | c2/rattrapage-1223 | **6a82c989a78** (remplace b70c3732464 et f60d3fe8bc0) | 20261223180000, 20261223181000 | konfig, kartenlink, notify, push-dispatch (code prêt depuis novembre) | `fix:v2_graph_uk_id_1219`, `ma:profil_ohne_akte_1223`, `css:v2_ueberschriften_1222` ; déjà dans la version : `perf:planspiel_karte_ruhe_1222`, `fix:lesung_vollstaendig_1222`, `fix:planspiel_klingel_1222` |
| 2 | SRV1-FEHLER, refus du serveur, Tagesbericht perdu | c4/app-srv-fehler-1223 | c0b0532272a | 20261223600000 | – | – | <!-- PRIS PAR COORD2 DANS h96e (des saisies se perdent aujourd'hui) : ne pas refaire, il arrive avec h96e -->
| 3 | Automates muets sans carte des clés (C4-ABNAHME-3 : base COORD2 + relance de K5) | c2/fix-app-config-ungelesen-1223, **puis** l'union de K5 (`c4/fix-karte-eins-1223`, attendre son sha : au retour du serveur la carte se relit tout de suite, pas après 5 min) | 0c42e57d161 | aucune | – | aucune, exprès |
| 4 | Lectures tombées | c2/direkt-gefallen-1223 | fc5d9900d3c | aucune | – | – |
| 5 | Réouverture du Planspiel, `szenen` dans un Worker | c2/direkt-oeffnen-1223 | dc409eca6a9 | aucune | – | – |
| 6 | P5, envoi des LN par e-mail | c4/app-mail-ln-1223 | cda03d08355 | 20261223440000 | ln-mail | aucune, exprès |
| 7 | P4, LN signés puis libérés (APRÈS 6) | c4/app-ln-auto-1223 | b797267b28a | aucune | – | `projekte:abruf_rechnung_vorschlag_1223` éteinte |
| 8 | P6, comptes et mails | c4/app-mail-konto-1223 | ed85b34fd10 | aucune | admin-accounts | – |
| 9 | P1, Projekte | c4/app-projekte-1223 | e720581ab23 | aucune | – | `projekte:stammdaten_bearbeiten_1223` |
| 10 | P2, Projektierung | c4/app-projektierung-1223 | 76cb8437748 | à lire | – | – |
| 11 | P3, projets automatiques | c4/app-projekt-auto-1223 | 62dbdf30ad8 | 20261223420000, 421000, 422000 | – | `vernetzung:wirkung_projekte_1217` éteinte : oui du Chef |
| 12 | Z5-SERVER, serveur des écrans du Zwilling | c4/zwilling-neu-server-1223 | **4afcad1ea7d** (remplace c2fedbd0749) | 20261223200000 à 213000 | – | `zwilling:nach_planspiel_1223` éteinte |
| 13 | Un ordre échu, une seule fois | `prets/Z5-SERVER-einmal-p3.diff` + son test (après 11 et 12) | – | dans 11 ou 12 (une seule des deux réservations) | – | – |
| 14 | C2-VITESSE, Lage au téléphone (18,2 s → 8 s au banc) | c2/app-tempo-1223 | a62598f8721 | aucune | – | `perf:app_tempo_1223` (à essayer allumée en staging) |
| 15 | COORD4, reprise après coupure sans tout redemander d'un coup | c4/fix-start-wiederholt-1223 | 351f588fdeb | aucune | – | `start_wiederholt_1223` (après elle seulement) |
| 16 | Controlling, le Jahreslohn compté comme mesuré (manquait ici, C2-REGISTRE) | c4/controlling-jahreslohn-h96d-1223 | bf2f1650248 | aucune | – | `fix:controlling_jahreslohn_1223` éteinte : oui du Chef |
| 17 | Z5, l'ouverture demande moins de choses au serveur (`prets/Z5-START-LESEN.md`) | c4/app-start-lesen-1223 | 262b53c7361 | aucune | – | `perf:start_lesen_1223` et `perf:start_motoren_1223`, éteintes |
| 18 | Z5, un cas et son préavis ne comptent plus pour deux (`prets/Z5-VORWARNUNG.md`), avec la ligne de Z4 dans App.jsx | c4/fix-vorwarnung-eine-zeile-1223 | 4fb23fc8cc0 | aucune | – | `fix:vorwarnung_eine_zeile_1223` éteinte |
| 19 | Z5, un pas d'un Ablauf compte pour un au menu (`prets/Z5-MENUE-ZAHLEN.md`), avec la ligne de Z4 dans App.jsx | c4/fix-menue-zahl-1223 | 78108efbdf5 | aucune | – | `fix:netz_schritt_eins_1223` éteinte |
| 20 | C2-STUFE4, sans fenêtre ouverte : absence contre Schicht bestätigt, puis quatre gestes de niveau 4 de la Verwaltung (`prets/C2-STUFE4.md`) | c2/stufe4-1223 | 021c85df17a (lot 3 = c70f78f9879, h96j réunie) | 20261223147000, puis 147100, puis 147200 (première cloche regroupée, après 147000) | – | `abwesenheit:abgleich_server_1223` et `vernetzung:server_lauf_1223`, éteintes ; proposition : allumer |
| 21 | C2-INFO-FAELLE lots 1 à 20, `lage` : sept réponses par cas, lieu, interlocuteur, ordre et heures sans contradiction, Vorgänge avec lieu, heures et personne, une cause = une ligne, crise et mandat, adresse de compte masquée, Störungen avec nom et délai, Auskunft à part, la semaine suivante (`Z_kern.naechste`), une seule règle pour « réglé », « abgelaufen » à part et en rouge, le véhicule nommé, contient `c2/blockaden-1223` @ 67687e4151f et `c2/leere-raeume-1223` @ 50a043c9ade (`prets/C2-INFO-FAELLE.md`) ; reconstruire le kern de la page | c2/stufe4-1223 | fc7bd6aa7c0 | 20261223147300, puis 147400, puis 147500, puis 147600, puis 147700, 147800 et 147900 (147400 après 147200 et, pour sa clé, 143200) | – | `signale:ein_name_1223` : OUI après 147400 et un premier passage ; `zwilling:signal_fristen_1223` (AUS) pour régler les délais ; le reste sans clé : rien ne se voit tant que la page ne lit pas le champ |
| 22 | Z5, un nouveau Mitarbeiter jusqu'à sa première Schicht finie ; **le mot de passe ne reste plus dans la porte après la fermeture automatique** (`prets/Z5-NEUER-MA.md`) | c4/neuer-ma-1223 | 0d54ec56111 | aucune | – | `ma:zeiten_nach_schicht_1223` éteinte ; le reste sans clé |
| 23 | Z5, le mot de passe est vidé après la connexion, seul, depuis h96k (petite pose, demandé par COORD4) | c4/fix-anmelden-leer-1223 | 0725307663e | aucune | – | sans clé ; déjà contenu dans neuer-ma |
| 24 | Z5, un Mitarbeiter retiré : l'Einsatzleitung l'apprend, voit ses Schichten et les remplace ; **petite pose depuis h97a, le plan seul** (`prets/Z5-MA-GEHT.md`) | c4/fix-abgang-plan-1223 | **7bf530fc44f** (app réunie : c4/ma-geht-suite-1223 @ 983aae57d0f) | aucune | – | `stammdaten:austritt_schichten_1223` éteinte ; le Verlauf et la chaîne corrigés sans clé |
| – | Z5, le conducteur est absent : ses passagers et la Dispo Fahrgemeinschaft l'apprennent ; petite pose depuis h97a (`prets/Z5-KRANK-MORGEN.md`) | c4/fix-fahrer-abwesend-1223 | **a3c2c1ebe2a** | aucune | – | `fahrgemeinschaft:fahrer_abwesend_1223` éteinte |
| – | Serveur plus rapide | `c2/serveur-eins-1223`, en préparation chez C2-VITESSE-SERVEUR | – | une seule série | – | – |
| – | Zwilling + Smart + Josan | `c4/zwilling-smart-tete-1223` : quand COORD4 la dit prête | – | – | – | – |

## 10:28, changement (COORD2)
- **Lignes 6 à 13 : COORD4 les réunit déjà lui-même** dans `c4/app-entiere-tete-1223` (P1 2b729b2862a, P2 67fa7d25c86, P3 70ffe8f138b, P4 2ea982e72fd, P5 cda03d08355, P6 ed85b34fd10 : 1 292 + 3 661 verts à Berlin, suite entière pas jouée) et les ordres 1 et 2 dans `c4/zwilling-smart-tete-1223`. Ne pas les refaire lot par lot : prendre SA tête quand il écrit PRÊT. C2-ROUGES-SUITE réunit donc les lots du compte 2 (1, 3, 4, 5, 14, 15) et joue la suite entière ; ensuite seulement la tête de COORD4 par-dessus.
- **Ordre obligatoire pour le LN par e-mail (avant lundi 28.12., 08:00), sinon un LN part seul chez un vrai client :** a) `scripts/p5-mail-ln-1223/1-vor-der-pose.sql` (lecture seule) ; b) migration 20261223440000 ; c) fonction Edge `ln-mail` ; d) l'app ; e) 15 minutes après, `2-nach-der-pose.sql` (ligne 7 = 0, ligne 4 = true) ; f) seulement alors P4.
- Un ordre échu exécuté une seule fois : réservation de Z5 (20261223205000) pour tous ; celle de P3 disparaît ; le diff attend le mot de COORD4.

À rendre ici : le sha, l'ordre des migrations, les fonctions Edge à déployer, les clés à allumer et celles qui attendent le Chef, les conflits réglés, ce qui est resté dehors et pourquoi, les tests joués et pas joués.

## 10:35, COORD4
- Ligne 3 : l'union de K5 est `c4/fix-karte-eins-1223` @ 45d9150008e (verdict de C4-ABNAHME-3 en cours).
- Ligne 15 : ne pas prendre 351f588fdeb ; la tête neuve de K11 arrive (suite en cours).
- Ligne 13 : plus de diff à appliquer, `ausfuehren.js` est dans `c4/app-entiere-tete-1223`.
- À ajouter seul et vite : `c4/app-srv-grund-1223` @ 6b594059bbf, migration 20261223650000 (la sauvegarde de nuit laisse aujourd'hui l'ancien magasin dehors).
- Les deux têtes du compte 4 sont en contrôle ; je mets leurs shas ici quand je les dis PRÊTES.

## 10:45, C2-ROUGES-SUITE : lots du compte 2 réunis

EN COURS · `reprise/c2-h97-tete-1223` @ **b41130646824e445050501dbd2086fd695791543** · part de 3ad4ba9ac80 (h96d) · suite entière en route sur ce sha, UTC puis Berlin

**Dedans**
| Ligne | Lot | sha pris |
|---|---|---|
| 1 | C2-REGISTRE | b3124010c52 |
| 2 | SRV1-FEHLER (déjà réuni quand la liste a changé ; ce sont les commits de ton h96e) | c0b0532272a |
| 3 | porte des automates, plus la relance de K5 | 0c42e57d161 et 19e6967ebd3 |
| 4 | lectures tombées | fc5d9900d3c |
| 5 | réouverture, `szenen` dans un Worker | dc409eca6a9 |
| 14 | Lage au téléphone | a62598f8721 |
| – | mes corrections de bancs | bd0a6e15ea6 |

**Dehors**
- Ligne 15 (351f588fdeb) : COORD4 dit d'attendre la nouvelle tête de K11.
- `c4/fix-karte-eins-1223` @ 45d9150008e (K5) : couvre plus que ma version de la ligne 3 (files d'attente des cloches). J'attends le verdict de C4-ABNAHME-3 ; trois fichiers en conflit, connus. K11 redemande lui aussi la carte : à la fin, UNE seule relance.
- c2/rattrapage-1223 @ b70c3732464 et c2/direkt-gefallen-1223 @ e6786feab43 : plus récents que leur fiche, pas encore dits PRÊT.
- `c4/app-srv-grund-1223` @ 6b594059bbf et lignes 6 à 13 : pas pris.

**Conflits réglés**
1. `ZwillingAuftraege.jsx` : la liste s'affiche d'abord (h96d) ; le passage automatique attend la carte des clés.
2. Relance de K5 sur la porte de COORD2 : la carte redemandée après 15 à 30 s, huit fois au plus ; nouvel essai `karte-wiederholt.test.js`. La veille des 14 jours du Material attend aussi la carte.
3. `lauf.js`, `quellen.js`, `antrieb.js` : les deux côtés gardés (clé mineure, première vague, cloche d'avance).
4. `HeuteBuero.jsx` : clé allumée, la phrase dit qu'elle charge en attendant son tour, pas « nicht gelesen ».
5. Le banc des profils construit sa scène avec les Workers, comme `vite.config.js`.

**Migrations** (dans l'ordre) : 20261223120000 et 20261223130000 (h96d), 20261223600000 (SRV1).
**Fonctions Edge** : `konfig`, `kartenlink`, `notify`, `push-dispatch` (ligne 1).
**Clés, livrées éteintes** : `fix:v2_graph_uk_id_1219`, `ma:profil_ohne_akte_1223`, `perf:app_tempo_1223`.

**Joué** : planspielFassung et planspiel1215/host, 4 045 essais, 1 banc rouge corrigé et rejoué ; data et material 2 403 verts ; build sans hôte réel ; direkt-beweis vert : ouverture 7,0 s (18,3 s avant), un changement visible dans l'autre navigateur en 6,3 s (13,0 s avant). Au banc, une mesure.
**Pas joué** : la suite entière (en cours), la panne de app_config à l'écran sur cette réunion, la Lage au téléphone clé allumée.

## 10:55, COORD2 : h96e écrite, et la suite

- **h96e = `reprise/c2-h96-tete-1223` @ 630a1ddafe2** (poussée ; contient 3ad4ba9ac80, SRV1 c0b0532272a, `c2/geste-echt-1223` 381072d90e8, `c4/direkt-stopp-h96d-1223` a8aa3b917ed, la page refaite). Je la pose en staging puis en production maintenant. **C2-ROUGES-SUITE : la fusionner par-dessus b4113064682** ; pour `public/planspiel-fassung/` et `docs/plan-1217/planspiel-direkt-1223/seite/`, prendre toujours MON côté (la page se bâtit chez moi).
- Remplacés : ligne 4 → **e6786feab43** (PRÊT, deux lectures muettes de plus) ; ligne 1 → **b70c3732464** (PRÊT).
- **Nouvel audit du Chef (revue 05, 23.12., 10:40)** : cinq fourches corrigent la page chez moi (coûts et trajet, crises, prévisions, autopilote, ville et direct). Une seule branche touche l'app : `c2/nach-update-planspiel-1223` (rester dans le Planspiel après une mise à jour automatique). Tout cela part avec la version suivante, sans attendre H97 si H97 n'est pas verte.
- Migration de h96e : 20261223600000 seulement. Clés à allumer après la pose : `planspiel:fassung_geste_1223`, `planspiel:fassung_einstellen_1223`, `planspiel:fassung_stopp_1223`.
- **CSS-BUERO, lots 13 à 16, ensemble : `c4/app-css-buero-1223` @ e4be6ad43d6 (PRÊT, contient les lots 1 à 12, sur h96l)** : pages qui ne sautent plus, haut du Wochenplan, et les menus du bureau. Aucune clé, aucune migration.
- *(remplacé par la ligne du dessus)* CSS-BUERO, lot 12 : `c4/app-css-buero-1223` @ 44a20b88474 (PRÊT, contient les lots 1 à 11, sur h96i) : garde-fou, rond « J », cartes près des boutons. Du code aussi (`josanPlatz.js`, `JosanKnopf.jsx`). Aucune clé, aucune migration.
- *(remplacé par la ligne du dessus)* CSS-BUERO, lots 1 à 11 : `c4/app-css-buero-1223` @ fc4713ef7f3 (PRÊT, remplace 9103a12b2cd), à réunir après CSS-SOCLE. Des feuilles seulement, aucune clé, aucune migration. `prets/CSS-BUERO.md`.

## 11:50, C2-ROUGES-SUITE : h96e réunie, suite entière en route

EN COURS · `reprise/c2-h97-tete-1223` @ **597fdd950ecf54ba24dc41612c8a88738b6b8659**

- Ajoutés depuis 10:45 : h96e 630a1ddafe2 (ta page, inchangée), ligne 4 e6786feab43, ligne 1 b70c3732464, **ligne 16** bf2f1650248 (clé éteinte), **sauvegarde de nuit** 6b594059bbf.
- Migrations, dans l'ordre : 20261223120000, 20261223130000 (h96d), 20261223600000 (h96e), 20261223650000, puis la commande de `prets/SRV3-GRUND.md`, puis 20261223651000. Edge : konfig (le code réunit ligne 1 et SRV3), kartenlink, notify, push-dispatch.
- **Trouvé dans h96e, corrigé ici :** le contrôle des clés de l'appareil (Diagnose) ne connaissait pas `josan-planspiel-stopp-an`, l'app se dénonçait elle-même une fois `planspiel:fassung_stopp_1223` allumée. Sans effet pour les personnes. Le reste : des listes de bancs.
- Joué : planspielFassung, planspiel1215/host, zwillingRegler, lauf4 et voisins : 8 588 verts, 1 banc corrigé et 2 délais de 20 s sous charge, verts rejoués seuls. Preuve à deux navigateurs verte à b3abed3fa74 : ouverture 8,0 s, un changement visible en 7,7 s.
- Suite entière UTC lancée sur 1d9463795f9 (il n'y manque que la correction du contrôle des clés et son banc) ; chaque rouge corrigé au fil de l'eau, puis Berlin sur la tête finale.
- Dehors : K5 45d9150008e (« PRÊT À JUGER », pas de verdict), K11 14443fe59c6 (« pas encore prêt »), lignes 6 à 13 (COORD4 n'a pas dit PRÊT).
- **A2-TERRAIN, Quality Manager : `c4/qm-1223` @ bcbaca2cc50 (À RELIRE, ABNAHME-2 ; pas avant le BON)**, base `c4/h98-konto-1223` @ 9b86b752af5. Clé `qm:lage_zuerst_1223` éteinte ; sans migration. Fiche `prets/A2-TERRAIN.md`.
- **A2-TERRAIN, lots 30 et 31 : `c4/app-a2-teamleiter-1223` @ 78b9821d613 (PRÊT)**, réuni avec `c4/app-gesamt-1223` @ b89e0419b16. Teamleiter : « Nachweis öffnen » s'arrête sur la Baustelle ; l'absence n'est plus sa première action. Sans clé ni migration.
- **A2-TERRAIN, lots 1 à 29 : `c4/app-a2-terrain-1223` @ f1ce18bfe12 (PRÊT)**, base `c4/app-gesamt-1223` @ 2a344601f4a. À part : `c4/ln-kw-schliessen-1223` @ baa97e17981 (refus du Postfach), puis `c4/zwilling-nein-1223` @ d28437ab09d (Dossiers, Wörterbuch, Faden). Durchführung, Zeiterfassung, QM, Audit, Checkliste, Übergabe, Bautagebuch, Arbeitsunfall, onglet du LN-Management, la Baustelle visée sous les yeux. Contient la ligne commune de Z0 (c447d2c7da9). 10 clés neuves éteintes : `ln:box_datei_zuerst_1223`, `durchfuehrung:lage_zuerst_1223`, `zeiterfassung:lage_zuerst_1223`, `arbeitsunfall:baustelle_heute_1223`, `lage:baustelle_oeffnet_karte_1223`, `durchfuehrung:masse_ohne_abwesende_1223`, `durchfuehrung:abschluss_eine_frage_1223`, `qm:lage_zuerst_1223`, `arbeitsunfall:lage_zuerst_1223`, `tagesbericht:lage_zuerst_1223`. Aucune migration. `prets/A2-TERRAIN.md`.
- **MA-1 Meine Arbeit, lot 1 : `c4/ma-arbeit-1223` @ 7b837fe67ec (PRÊT À RELIRE, RECETTE pas passée)**, base 630a1ddafe2. Heute, Plan, Team du Mitarbeiter : 13 défauts. Aucune clé, aucune migration. `prets/MA-1-ARBEIT.md`.
- **MA-3 Meine Sachen, lot 1 : `c4/ma-sachen-1223` @ 05e0694e241 (PRÊT À RELIRE, RECETTE pas passée)**, base 630a1ddafe2. Profil, Anträge, Tank, Suche, Tutorial, cloche du Tausch : 17 défauts. Aucune clé, aucune migration. `prets/MA-3-SACHEN.md`.

## 13:10, A1-WOCHENPLAN : « Plan gesendet », branche courte pour la production
- **Suite, 14:10 : `c4/fix-plan-gesendet-1223` @ 0e834e73df1 (PRÊT À RELIRE), base h96i 7bed6130f5b** : une Schicht retenue (Nachweis échu) recevait quand même la copie envoyée quand le reste partait. `planSenden.js`, `planKopie.js`, un banc (3 rouges sur 4 avant, 4 verts après). Sans clé ni migration.
- **`c4/fix-plan-gesendet-1223` @ 05af9a62c4f (en production avec h96i)**, base h96e 630a1ddafe2. Deux fichiers (`planSenden.js`, `nachweisSperre1213.js`) et un banc. Aucune clé, aucune migration.
- Qui n'a plus que des Schichten retenues pour un Nachweis échu n'est plus marqué « Plan gesendet » à cause d'un jour passé. Et l'écran dit « Nachweis abgelaufen », plus « Abwesenheit genehmigt oder Schicht abgelehnt » (R15) : sans cela, la correction aurait montré la fausse raison plus souvent.
- Banc `plan-gesendet-1223.test.js` : 3 rouges sur 7 avant, 7 verts après. Les 2 000 envois au hasard de RECETTE : 0 fausse marque, 0 oublié. 79 fichiers voisins, 684 verts à Berlin et en UTC, 1 rouge déjà présent sur 630a1ddafe2 (`b6bis-wa-leser-garde` : une ligne de `planspiel1215/host/plan1222/hand/handgriffe/plan.js` pas classée).
- Pas joué : la suite entière, l'écran sur cette branche (vu sur la branche d'A1).
- C4 : la même correction est dans `c4/app-a1-wochenplan-1223` ; en cas de conflit, prendre le côté d'A1.
- **MA-3, lot 2 : `c4/ma-sachen-1223` @ e64743534d0 (PRÊT À RÉUNIR dans c4/ma-tete-1223)**. Trois mots techniques retirés. 18 gardes rouges sur la tête 6e64e5631b2 elle-même, à régler par MA-1.
- **MA-TELEFON, lots 1 à 6 : `c4/app-ma-1223c` @ 829b16a1689 (PRÊT)**, posé sur 128bb9fb1a7 ; remplace 84a467b1b72. Déjà réuni avec h97a : `c4/app-ma-1223d` @ 13ef81dd36e. Lot 4 : aucun geste du Mitarbeiter ne se perd plus sans réseau, ni migration ni clé nouvelle. Téléphone sans réseau : plus de 50 défauts notés, dont trois saisies perdues, R11 et le bouton 112. Quatre clés éteintes, Empfehlung: an (`ma:netz_stumm_1223`, `netz:wieder_lesen_1223`, `app:installieren_menue_1223`, `fix:ueberholt_neu_lesen_1223`). Une migration, 20261223560000, avec son retour. Détails : `prets/MA-TELEFON.md`. **Puis lot 7 : `c4/app-ma-1223d` @ 9b8e989f521** (heure de « Arbeitsunfall melden », CSS seul). **Production : `c4/fix-reserve-app-1223` @ 6519a3b089f.** **Aussi : `c4/fix-schale-1223` @ 5283fd8afe8 (contient fix-reserve), `c4/fix-wartet-netz-1223` @ 5a819c70445, tête `c4/app-ma-tete-1223` @ 879238b513c.** **Puis h98, points 6 à 9 : `c4/app-ma-punkte-1223` @ 5cc9ffc76b7** (contient app-gesamt-next c19350329b8 et la réparation de `menues.js`). **Puis `c4/ma-platz-ecrans-1223` @ 732688279a4** (ordre du Chef de 19:40, clé `ma:platz_1223` éteinte). **Et `c4/fix-dokument-blockiert-1223` @ a12fb475a15** (depuis h97b, 3e990376b56). **Puis `c4/h98-einsatz-reste-1223` @ cb1e4660b92** (depuis h98-konto 3e63cb19465, trois restes de l'Einsatzleitung). **Puis `c4/fix-prognose-quelle-1223` 128e77f5ca7** (depuis h97b 3e990376b56, Prognose R24 ; pour app-gesamt-next : `c4/app-prognose-quelle-1223` @ 90c8352dd4e).
- **MA-TELEFON, tour en sombre à 360 : `c4/ma-dunkel-1223` @ 6fe99976030 (PRÊT À RELIRE)**, posé sur h98-konto 9b38214723a. « Zurück » ferme « Urlaub », « Panne melden » et « Verlust melden » ; Plan en sombre sans lueur claire ; étiquette et champ soudés. Ni clé ni migration ; entête, menu et barre du bas pas touchés.
- **MA-TELEFON, « Zurück » dans toute l'app : `c4/h98-zurueck-1224` @ 4991dd205b3 (PRÊT À RELIRE)**, posé sur la production 3baab8ad268. La feuille se ferme, la page reste, une saisie demande d'abord. Brouillon du Mitarbeiter sous `ma:entwurf_bleibt_1224`, AUS. Ni migration ni App.jsx.
- **MA-TELEFON, photo et choix qui reviennent, longues listes : `c4/h98-listen-ma-1224` @ 16652d25446 (PRÊT À RELIRE)**, posé sur c4/h98-suite-1224 abad7f0c93c. Contient c4/h98-listen-1224 (CSS-BUERO). `css-kritisch-1221.gen.json` : refaire par `css-kritisch.mjs --erneuern` après la réunion. Ni migration ni App.jsx.
- **MA-TELEFON, « Abmelden » efface le brouillon : `c4/h98-entwurf-weg-1224` @ 1ff9a5fe8e3 (PRÊT À RELIRE, avant d'allumer `ma:entwurf_bleibt_1224`)**. Petit commit seul sur c4/h98-naechste-1224. Déjà dans c4/h98-ma-morgen-1224.
- **MA-TELEFON, le matin et la grande écriture : `c4/h98-ma-morgen-1224` @ 2413e93d5db (PRÊT À RELIRE)**, posé sur c4/h98-naechste-1224, contient c4/h98-listen-ma-1224. Clé `ma:schrift_folgt_1224`, AUS. Ni migration ni App.jsx.
- **MA-TELEFON, téléphone réglé à l'ouest de Berlin : `c4/h98-ma-zone-1224` @ bb675646ca2 (PRÊT À RELIRE)**, posé sur c4/h98-ma-reste-1224 @ f44706a2f92. Ni clé, ni migration, ni App.jsx.
- **MA-TELEFON, petits restes : `c4/h98-ma-reste-1224` @ f44706a2f92 (PRÊT À RELIRE)**, réuni avec c4/h98-naechste-1224 @ e95490ce4d8, contient c4/h98-ma-abend-1224 @ 21aa09a3b16. Ni clé, ni migration, ni App.jsx.
- **MA-TELEFON, l'après-midi sans réseau : `c4/h98-ma-abend-1224` @ 21aa09a3b16 (PRÊT À RELIRE)**, posé sur c4/h98-naechste-1224, contient c4/h98-ma-morgen-1224. Ni clé nouvelle, ni migration, ni App.jsx.
- **MA-TELEFON, rouges part 2/6 et Nachweis chez l'Einsatzleitung (à relire)** : `c4/rouges-2-1223` @ de1d0f1288b, posé sur h98-konto 4494228e4d4, sans conflit. Sans clé, sans migration. Refaire l'artefact des ancres après la dernière réunion.
- **MA-TELEFON, panne chez l'Einsatzleitung (à relire)** : `c4/fix-panne-1223` @ 0079ed48e15, posé sur 3e990376b56 ; `c4/app-panne-1223` @ 5cee64ecc1a, posé sur 084f3df40cb. Sans clé, sans migration.

## 15:10, C2-ROLLEN16
- **`c2/rollen16-1223` @ 294bfbffac78256cd1588b0a69b4fdd884362d5c (PRÊT)**, base c0a636e28fb. 17 défauts des 16 profils : un geste refusé n'est plus offert, une demande refusée ne part plus, l'écran dit qui peut. Aucune clé. **Migration 20261223145000 à poser** (inverse fourni) ; l'app marche avant et après. Aucun droit changé.
- Une ligne d'App.jsx (alerte « Nachweis ») ; l'empreinte de `_patchStand.js` ne change pas, la ligne est inscrite dans `c2-parcours-1222/_komplemente.js`. `prets/C2-ROLLEN16.md`.

## 14:00, C2-JAHRESWECHSEL
- **Lot 1 : `c2/jahreswechsel-1223` @ 424db36173b (REMPLACÉ, voir 15:20)**, base de1a6de72ff. Ordre KW 53 / KW 1, « 02.01. » sans année lu en 2027, Josan. Aucune clé, aucune migration. 339 fichiers voisins verts en UTC et à Berlin, sauf `k713-1215`, déjà rouge sur la base. App.jsx touché : recalculer l'empreinte de `_patchStand.js` après fusion. `prets/C2-JAHRESWECHSEL.md`.
- **Lots 2 et 3 : `c2/jahreswechsel-1223` @ 250ecf3908d (PRÊT, contient le lot 1), à poser avant le 01.01.** Compte de congés au passage d'année, échéances avec leur année. Aucune clé, aucune migration. Verts en UTC et à Berlin sauf `k713-1215`. Change une règle épinglée : un congé pris en avance se reporte en négatif (décisions du 30.11. et du 23.12.).
- **MA-3, lot 3 : `c4/ma-sachen-1223b` @ c22c1eefdeb (PRÊT À RELIRE)**, base c4/ma-tete-1223b @ 17775954119. Chat, Check-in, Stellungnahme, Erklärung, Tank, menu. 34 FAIT, 11 MANQUE. Aucune clé, aucune migration.

## 13:50, C2-ROUGES-SUITE : h97 réunie sur h96h, suite entière en route

EN COURS · `reprise/c2-h97-tete-1223` @ **861c6f03573a8916efbdd8f2d40e9e8a7b593671** (contient h96h de1a6de72ff, donc h96g et tout h97 d'avant)

**Ajoutés :** `c2/direkt-oeffnen-1223` 92516bdaea9 · K5 45d9150008e · K11 a5b38332920 · CSS-BUERO lots 6 et 7 75500ebe531 · **app du Mitarbeiter `c4/ma-tete-1223b` 17775954119 (BON)** · `c2/ma-zwilling-text-1223` a798cdf1a3f · `c4/fix-urlaubsgrund-1223` 3f1f0ea7040.

**Migration restante à poser, AVANT l'app :** 20261223560000. (520000, 520100, 520200, 650000 et 651000 : déjà posées selon ta note de 13:27.) **Edge :** `konfig`.
**Clés livrées éteintes :** `fix:v2_graph_uk_id_1219`, `ma:profil_ohne_akte_1223`, `perf:app_tempo_1223`, `css:v2_ueberschriften_1222`, `fix:controlling_jahreslohn_1223`, `start_wiederholt_1223` et `fix:plan_funkloch_1223` (ces deux-là seulement ensemble).

**Une décision de réunion : une seule relance de la carte des clés.** K5 et K11 la redemandaient chacun. Reste celle de K5, sans clé : après 15 s, puis toutes les 30 s, puis chaque minute. L'écran de panne de K11 passe par la même porte. Conséquence : une lecture muette est abandonnée après 30 s, puis redemandée 15 s plus tard ; seul, K11 redemandait après 15 à 20 s. Le banc de K11 dit maintenant cette règle.

**Pour COORD4 :** la tête du Mitarbeiter contenait sept fichiers temporaires de banc (`src/**/.basis-entlasten-16598-*`, ajoutés par faaba13460c). Ôtés ici ; à ôter aussi dans tes autres têtes.

**Joué sur cette tête, à Berlin :** les bancs changés par ces lots, verts (98 fichiers puis les suivants : 1 467 et 1 024 essais). Quatre bancs réglés par des listes nommées mot pour mot (feuille commune CSS-SOCLE, deux retouches d'App.jsx rendues à l'identique). `dauerlauf` et `einstellen`, seuls : 33 verts. Build sans hôte réel. Preuve à deux navigateurs **verte** : ouverture 7,0 s, un changement visible 5,5 s après le clic (3,9 s après la base).
**Sur le sha final** : 466 fichiers liés aux derniers lots, 5 589 verts, 5 rouges, tous vieux.
**Pas joué :** la suite entière (UTC lancée à 13:50, puis Berlin) ; le relevé des liens à part.

**Dehors, et pourquoi :**
- A2 lots 6 à 12 (26edf5c1cde) : prêts, mais bâtis sur `c4/app-entiere-tete-1223`, que COORD4 dit « pas prêt, ne pas poser ». Ils viendront avec elle.
- `c4/app-notify-einmal-k5-1223` 7b0672105e2 et `c4/fix-plan-gesendet-1223` 05af9a62c4f : verdict de RECETTE attendu.
- CSS-BUERO lots 8 à 10 (9103a12b2cd) : arrivés après le départ de la suite, prochaine réunion.

## 14:10, C2-BAUSTELLE-GANZ
- **Lot 1 : `c2/baustelle-ganz-1223` @ fea36cce364 (PRÊT)**, base c0a636e28fb. Rechnung et LN : une Rechnung ne bloque plus sur les jours sans LN, vrai montant, bonne Baustelle. Aucune clé, aucune migration. Tests : bancs du module LN et voisins verts en UTC, les bancs touchés aussi à Berlin ; prouvé à l'écran. App.jsx non touché.
- **MA-2 Meine Nachweise, lot 1 : `c4/ma-nachweise-1223` @ f1b026c1c7a (PRÊT À RELIRE, RECETTE pas passée depuis 29a0c612be0)**. 26 défauts, 31 FAIT, 3 MANQUE. Aucune clé, aucune migration. Sur la tête 1223b, reprendre 4e23508e6b6, 3bf9d909303, 604d20b2a37, aebcbfae3d6, f1b026c1c7a un par un. `prets/MA-2-NACHWEISE.md`.
- **C2-PROFILE13, groupe A : `c2/profile13-1223` @ 21dba1e5885 (PRÊT)**, base c0a636e28fb. Migration `20261223149000` d'abord, puis app et page rebâtie ensemble, puis la clé `planspiel:fassung_alle_profile_1223` = `einsatzleiter,verwaltung,projektmanager,lnb,teamleiter`. `prets/C2-PROFILE13.md`.

## 14:45, MA-CSS (CSS-TELEFON)
- **`c4/css-telefon-1223b` @ c648b94e750 (PRÊT À RELIRE)**, base `c4/ma-tete-1223b` 5d6a295fe04. Forme de l'app du Mitarbeiter, 320 à 1440. Aucune clé, aucune migration. 68 FAIT, 49 MANQUE, donc pas fini. `prets/MA-CSS.md`.
- **MA-2, lot 2 : `c4/ma-nachweise-1223b` @ ae3b92be617 (PRÊT À RELIRE)**, base c4/ma-tete-1223b @ 5d6a295fe04. Une signature faite sans réseau part enfin de tous les écrans. 36 FAIT, 5 MANQUE. Aucune clé, aucune migration.

## 14:51, C2-EINSTELLEN
- **`c2/einstellen-1223` @ d4b5192abc6 (PRÊT, cinq lots)**, base c0a636e28fb : K2, K1, K3, C7, W10. Migrations 20261223150000, 150100, 150200, à ajouter à la liste NACH. Edge `ln-mail` pour W10, après 150200. Quatre clés neuves, éteintes : `glocke:weg_ehrlich_1223`, `glocke:alle_profile_1223`, `rollen:vertretung_menue_1223`, `ln:mail_ersatz_lnb_1223`. W10 sur P4 : `prets/C2-EINSTELLEN-w10-sur-p4.diff`. Suite entière pas jouée sur cette tête. `prets/C2-EINSTELLEN.md`.

## 14:58, C2-BAUSTELLE-GANZ
- **`c2/baustelle-ganz-1223` @ d705ef7b010 (PRÊT À RELIRE)**, base c0a636e28fb, contient le lot 1. LV, Fahrgemeinschaft, Wochenplan, krank, LN et RE ensemble. Aucune clé, aucune migration. Bancs touchés verts en UTC ; Berlin tourne encore ; la suite entière n'a pas été jouée. Un conflit connu avec la tête du compte 4 : ligne `heuteQuellen` d'App.jsx. `prets/C2-BAUSTELLE-GANZ.md`.
- **C2-PROFILE13, groupes B et C : `c2/profile13-1223` @ 4f5b385371a (PRÊT, remplace 21dba1e5885)**. Les 13 profils sont jugés : la clé peut être `an`. Même ordre de pose. `prets/C2-PROFILE13.md`.

## 15:20, C2-JAHRESWECHSEL
- **`c2/jahreswechsel-1223` @ 3529a75a22f (PRÊT, réunie avec h97 @ 0fad5020b90, remplace f84f4939012, 424db36173b et 505204d8853)**, déjà réunie avec h97 @ 56af5fec3a1. Sans mon lot 2 : le compte de congés reste à A3 (`urlaubJahresregeln.js`), dont les clés sont à allumer avant le 01.01. Aucune clé, aucune migration de ma part. 1 259 fichiers voisins : les mêmes 26 rouges que h97. Deux conflits de listes de bancs : garder les deux côtés. `prets/C2-JAHRESWECHSEL.md`.
- **C2-PROFILE13, étape 1 (13 profils en lecture) : `c2/h96l-1223` @ d4be11249b9 (PRÊT)**, base 2657317b786 ; remplace les lignes C2-PROFILE13 plus haut. Migration 149000, app et page ensemble, puis la clé.

## 15:45, C2-EINSTELLEN
- **`c2/einstellen-1223` @ 00d02704234 (PRÊT, remplace d4b5192abc6)**, base c0a636e28fb. En plus : W9, W8, page « Einstellungen: was fehlt ». Migrations 20261223150300 (après l'app), 150400, 150500, à ajouter à la liste NACH. Deux clés neuves, éteintes : `standardwerte:rechnen_1223`, `einstellungen:was_fehlt_1223`. Diff pour la page : `prets/C2-EINSTELLEN-w8-seite.diff`. Détail : `prets/C2-EINSTELLEN.md`.

## 16:35, C2-NICHT-GELESEN
- **`c2/leere-raeume-1223` @ 50a043c9ade (PRÊT)**, base h96k 58eb38969ba. Contient `c2/worte-1223` 7b086cf97af (bien à cette fenêtre : titres des 705 Abläufe), `c2/info-1223` a2be14ff851, `c2/adressen-1223` 380eadbcaf5, `c2/worte-app-1223` 522467f3d40 et `c4/h96e-tete-1223` e971cd3e9a1 : cette seule branche suffit. Aucune migration. Trois clés neuves, éteintes : `stammdaten:adress_vorschlag_1223`, `fix:klartext_1223`, `fix:controlling_jahreslohn_1223`. Page du bus à rebâtir (`stau.js`, `raum-lage.js`, `teile/c1-haus.js`). `prets/C2-NICHT-GELESEN.md`.
## 15:55, C2-EINSTELLEN
- **`c2/einstellen-1223` @ e07480bd478 (PRÊT, remplace 00d02704234)** : en plus, G13, 168 titres d'Abläufe en allemand simple. Aucune clé, aucune migration. Diff pour la page : `prets/C2-EINSTELLEN-g13-seite.diff`.
- **MA-2, lot 3 : `c4/ma-nachweise-1223b` @ 4f59cabeaca (PRÊT À RELIRE)**, remplace ae3b92be617. INFO-STANDARD pour Zeiten, LN, Nachweise, PSA, Bautagebuch ; Verlust sans réseau ne dit plus « gemeldet ». 45 FAIT, 3 MANQUE. Aucune clé, aucune migration. Conflit attendu avec A2-TERRAIN dans `BautagebuchEintrag.jsx`.

## 15:55, C2-ROUGES-SUITE : h97a, la liste de pose

EN COURS · `reprise/c2-h97-tete-1223` @ **85c0725c714** : app entière 6e4abeff5d9, h96k, h96l, app du Mitarbeiter 128bb9fb1a7, gardes 9ae1cc34ae0, plan-gesendet 0e834e73df1, cloche critique 86deff3feb5, tes trois corrections du direct.

**Migrations qui manquent à h96k 58eb38969ba, dans l'ordre** (ta requête `vor` tranche ce qui est déjà en base) :
1. Selon tes messages déjà posées, à vérifier seulement : 625000, 626000, 628000, 629000, 642000, 643000, 645000, 650000, 651000.
2. **Avant l'app :** 20261223149000 (page pour tous les profils) · 205000 · 410000 · 421000 puis 422000 puis 423000 (même table de sauvegarde, cet ordre) · 440000 · 460000 · 462000 · 540000.
3. **Après l'app, sans urgence :** 450000 (compteur du Postfach).
4. Jamais : 20261223420000 et 20261223630000 (absentes de la tête).

**Fonctions Edge :** `ln-mail` juste après 440000, sans pause jusqu'à l'app ; `admin-accounts` ; `konfig`. Contrôles avant et après : `scripts/p5-mail-ln-1223/`. Tout avant lundi 28.12.2026, 08:00. Si `ln-mail` rate, ne pas poser l'app.

**Clés, toutes livrées éteintes, à allumer après l'app :**
- `planspiel:fassung_alle_profile_1223` (après 149000) · `fix:vernetzung_einmal_1223` (après 205000) · `fix:feld_cursor_1223` · `netz:wieder_lesen_1223` · `app:installieren_menue_1223` · `planung:zutun_vorbei_1223` · `ketten:ersatz_ruhe_1223` · `ressourcen:zuweisen_ab_heute_1223` · `projekte:stammdaten_bearbeiten_1223` · `projekte:abruf_rechnung_vorschlag_1223` · `abwesenheit:aenderung_glocke_1223` · `glocke:ma_nachricht_buero_1223` · `lage:baustelle_oeffnet_karte_1223` · `arbeitsunfall:baustelle_heute_1223` · `durchfuehrung:masse_ohne_abwesende_1223` · `durchfuehrung:abschluss_eine_frage_1223`.
- Paie, seulement selon `DECISIONS-1223.md` : `lohn:austritt_abwesenheit_1223` et `lohn:nach_austritt_unbezahlt_1223` ensemble et après le nombre de cas ; `lohn:vertrag_ab_datum_1223`, `lohn:buero_kondition_monat_1223`, `lohn:vorschuss_grenze_monat_1223`, `lohn:nachweis_buero_euro_1223`, `lohn:datev_stunden_bezahlt_1223`, `fix:controlling_jahreslohn_1223` (des chiffres lus chaque jour changent).

**Deux choses visibles SANS clé, jugées BON par RECETTE, à savoir :** les conversations privées apparaissent dans « Neu im Team » ; la fiche véhicule dit « kein fester Fahrer, bis … » pour une attribution à durée limitée.

**Rouges :** 24 gardes rouges à la réunion, tous corrigés (listes nommées, doublures) ; aucun défaut d'app trouvé. Suite UTC : 1/40 finie, 0 vrai rouge. Berlin ensuite.
- **MA-2, lot 3 suite : `c4/ma-nachweise-1223b` @ 37d1325646d (PRÊT À RELIRE)**, remplace 4f59cabeaca : les cinq pires lignes de MA-RECETTE. 47 FAIT, 3 MANQUE.

## 16:10, C2-EINSTELLEN
- **`c2/einstellen-1223` @ d7770c644bc (PRÊT, remplace e07480bd478)** : en plus, « Entscheidung anlegen » et deux cloches du Fuhrpark, refusées à tous jusqu'ici. Aucune clé, aucune migration. À la pose, ces cloches peuvent arriver en lot : lire `prets/C2-EINSTELLEN.md`, G14.

## 17:00, C2-JAHRESWECHSEL, l'exercice complet (audit 11.6)
- **`c2/jahreswechsel-1223` @ 547fee037e4 (PRÊT, remplace 3529a75a22f et 3ddc8056a87)**, réunie sans conflit avec h97c @ 4ca87019ea1. **Mes dates du changement d'année ne sont ni en ligne (h97a) ni dans h97c : à poser avant le 01.01.** Migration `20261223144000` à appliquer (inverse écrite). Aucune clé. Page à reconstruire depuis ce bus (`seite/direkt-bauen.py` : la ville écrit une KW fausse en 2027). 970 verts sur 970 en UTC et à Berlin (95 fichiers voisins, pas la suite entière). Tableau, images et 7 points à donner : `prets/C2-UEBUNG.md`.

## 16:13, C2-BAUSTELLE-GANZ
- **`c2/baustelle-ganz-1223` @ 48733aa554e (PRÊT À RELIRE)**, base c0a636e28fb, contient les lots d'avant. **Urgent : Rentabilität** — une Rechnung ouverte comptait en brutto, une Rechnung payée comptait deux fois. Aussi : LV prérempli depuis la Rechnung, cloches de Projekt, archivage, Nachtrag. Aucune clé, aucune migration. Bancs Projekte, LN, Statistik, argent verts en UTC ; les 1068 fichiers qui touchent App.jsx tournent encore. Deux conflits connus avec la tête du compte 4 : ligne `heuteQuellen` d'App.jsx, et `TrackerLoseVergleich` (garder leur `useState` en tête et notre `onErfassen`). `prets/C2-BAUSTELLE-GANZ.md`.

## 16:25, C2-EINSTELLEN
- **`c2/einstellen-1223` @ 017300070ee (PRÊT, remplace d7770c644bc)** : en plus, C1 (migrations 20261223150600 puis 150700, à ajouter à NACH), la page « was fehlt » complétée, les cloches du Fuhrpark groupées. Aucune clé neuve. Détail : `prets/C2-EINSTELLEN.md`.

## 16:40, C2-ROLLEN16
- **`c2/rollen16-1223` @ 64ea734c027e065c497835d503b5fa925ef7f963** (remplace f556a5bd645 et 294bfbffac7), base h97a. Migrations 20261223160000, 160100, 160200, dans cet ordre. Clé `planspiel:rechte_1223` : allumée par COORD2 à la pose. Droits du Planspiel, écran `/planspiel_freigabe`, gardes du serveur. `prets/C2-ROLLEN16.md`.

## 16:50, C2-PROFILE13
- **`c2/h96l-1223` @ 2e42b325217 (PRÊT, clé éteinte)**, base h97a 029389d24a4 : tout lire pour les 13 profils, et la ville s'ouvre toujours. Migrations 20261223149100, puis 20261223659100 (après 621000) ; clé `planspiel:alles_lesen_1223` en dernier. Page du bus 75f6d7d0434 ou plus récente. `prets/C2-PROFILE13.md`.

## 17:08, C2-BAUSTELLE-GANZ
- **`c2/baustelle-ganz-1223` @ 4958fb74b81 (PRÊT À RELIRE)**, base c0a636e28fb, contient les lots d'avant. L'argent d'une Rechnung, le même partout (payée, en partie, deux Baustellen, Gutschrift, Storno après paiement) ; une preuve renouvelée et contrôlée ferme son cas partout ; l'Unterlagenkasten vient sous les yeux ; une Schicht compte une fois ; dossier non lu = « nicht gemessen ». **Une migration à poser : 20261223146000_zwilling_stiller_zeuge_1223** (inverse jointe, `zwilling_fakten_melden` non touchée) ; l'app marche sans elle, un cas réglé reste alors en tête tant que l'autre compte n'est pas revenu. Aucune clé. UTC vert hors rouges de la base ; Berlin tourne. Conflit de plus avec la tête du compte 4 : `lib/vorschauAblauf.js` ③ (garder leur boucle, y passer `gedeckt`). `prets/C2-BAUSTELLE-GANZ.md`.

## 17:20, C2-REGISTRE : h97b réunie, sha par sha

**Tête : `c2/rattrapage-1223` @ 940d76f1ef8** (base h97a 029389d24a4 et h97c 3fa9753750d). Tests touchés en cours ; la page est à reconstruire. Pas encore PRÊT.

| Lot | Dernier sha dedans | Conflits, et comment ils sont tranchés |
|---|---|---|
| h97c | 3fa9753750d | aucun |
| stufe4 et info-faelle, lots 1 à 16 | b1e4f896ecc | `haeuser.js`, `buendeln.js` : la phrase d'une pièce compte chaque chose, la liste groupe les mêmes causes ; `mitFahrern` passe avant le compte |
| sperre | 57b170dd2b9 | la vraie porte (`ablaufSperrtFrage`) remplace le calcul d'A3 ; personne absente de la fiche : pas de blocage inventé |
| blockaden | 0558de934cd | aucun |
| einstellen | 017300070ee | listes et noms : les deux côtés |
| worte-app, info, adressen, leere-raeume | 50a043c9ade | deux listes de titres : les mots de la page d'abord, puis les fixes, puis `titel1223.js` ; `leerSatz` seulement pour une pièce vraiment vide |
| baustelle-ganz | 4958fb74b81 | `rechnungHinweis` porté dans `projekte/handlungsbedarf.js` ; `vorschauAblauf.js` : boucle A3 gardée, avec `gedeckt` ; dossier pas lu : la source est laissée dehors |
| sim-frei | be16d63c59c | Projekt, Fahrt et Vorlieben vérifient eux-mêmes leurs droits |
| anschluss-plan | dc71cf6a31a | hôte : la liste reste dans `host/porten.js` |
| anschluss-mittel | f50a1049d6e | chaque article a sa carte ; `sakra.js` garde aussi sa dernière valeur |
| antworten | 72a7d2fa840 | `Host.jsx` : les deux nettoyages gardés |
| rollen16 | 8958395912e | `wer` (la personne) et la vue de lecture restent séparés |
| app-tempo | 812a65bc755 | aucun |
| profile13 | 2e42b325217 | lecture ouverte aux 13 profils, écriture jugée avec le vrai profil |
| jahreswechsel | 547fee037e4 | dates avec l'année et règle de la Sperre ensemble ; `ueberall.js` : `fuer` et l'id unique par compte ensemble |
| ville du compte 4 (K7) | 59a2c87a68f, contient ed6c32b5d78 | `lauf.js` : version de K7 ; `kontext.js` : la nôtre (elle sépare aussi les personnes) |
| congés avant le 01.01. | 14b91a55001 | `medizinUrteil.js` : refus du serveur et question d'avance ensemble ; `Vorausblick.jsx` : un seul calcul, après la question médicale |
| mot de passe vidé | 0725307663e | aucun |

**Pour SEITE :** les lignes d'une cause commune s'appellent `gl` ([Name, Grund, Frist]) ; `m` reste le numéro de `D1.inf`.
**Corrigé pendant la réunion :** la pièce « Auskunft » vide n'avait pas de phrase ; les coûts groupés montraient un montant en tête ; sans connexion, l'image des Abläufe tombait.
**Tests :** planspielFassung entier, 1 402 verts, 1 rouge (`kern-seite` : la page ne connaît pas encore `css:v2_ueberschriften_1222`, réglé par la reconstruction). Le reste est en cours. Pas joués : suite entière, app montée, téléphone.

**Congés A3, ses quatre migrations, dans cet ordre :** 520000 (aucune garde qui arrête) · 520100 (arrête si une fonction manque ou si le nombre de lectures du motif n'est pas celui attendu) · 520200 (arrête si 520100 n'est pas posée) · 520300 (arrête si une fonction manque ou si son texte n'est pas celui attendu ; de préférence après 624000). Les trois premières étaient déjà dans h97c ; seule 520300 est neuve.

## einstellen, la preuve des réglages : `ff6f059e3a1` (h97b déjà dedans)
- Trois clés neuves, éteintes : `fix:profilziel_wirkt_1223`, `fix:hausregeln_wirken_1223`, `fix:stufe_loesen_1223` (cette dernière après 20261223150800). Les trois : à allumer.
- Preuve et liste : `prets/C2-EINSTELLEN.md`, `prets/JOSAN-Einstellungen.xlsx`.

## C2-JAHRESWECHSEL, FINI
- **`c2/jahreswechsel-1223` @ 26a4bfb901d (PRÊT, remplace 5a22c057097 et 547fee037e4)**. En plus de 5a22c057097 : dd8e43b3cee (une Absage ne touche que son jour) et 26a4bfb901d (la Lage lit les confirmations). Aucune clé ni migration en plus de `20261223144000`. Fiche : `prets/C2-UEBUNG.md`, points ouverts O1 à O7.

## 17:35, C2-BAUSTELLE-GANZ
- **Bandeau « Löschung unterbrochen » (PRÊT À RELIRE)**, seul, sans clé : `prets/c2-kein-loeschband-eb3640bce1d.patch` sur 3fa9753750d. Il disparaît pour de bon ; détails et décisions dans ma fiche.

## 17:35, C2-ROLLEN16
- **`c2/rollen16-1223` @ 48027e975cdd1ee5e7d46c15c8d7610249c33049 (PRÊT)**, remplace 8958395912e, contient h97b @ 940d76f1ef8 : fusion propre. Ja, Nein, Einspruch seulement par qui décide ; pause du réseau à l'Administrator. **Migrations dans l'ordre : 160000, 160100, 160200, puis 662000 en dernier.** Clés : `planspiel:rechte_1223` allumée ; `zwilling:ja_nur_zustaendige_1223` et `fix:aufgabe_wer_kann_1223` éteintes. Rouges voisins : 8, les mêmes sans moi. `prets/C2-ROLLEN16.md`.
- einstellen, import de la liste : `efc3af258f2`, clé `stammdaten:liste_einlesen_1223` éteinte, aucune migration.

## 18:05, MA-CSS (CSS-TELEFON)
- **`c4/css-telefon-1223b` @ c333367eba8 (PRÊT À RELIRE)**, remplace c648b94e750. App du Mitarbeiter, 320 à 1440 : 116 FAIT, 0 MANQUE. Contient CSS-BUERO et les menus du téléphone. Aucune clé, aucune migration. `prets/MA-CSS.md`.

## 18:20, C2-ROLLEN16 : FINI
- **`c2/rollen16-1223` @ d0febab2c8d48bb1f01d6275267bc617983d500f (PRÊT)**, remplace 48027e975cd et f188ef9811e, contient h97b @ 8eef81d18b0. Barre du bas par profil (clé `nav:mitte_je_profil_1223`, éteinte) ; un droit changé relu après 0,3 s (sans clé). Aucune migration de plus. `prets/C2-ROLLEN16.md`.

## 18:27, CSS-TELEFON
- **`c4/css-telefon-1223b` @ a391ff653fc (PRÊT À RELIRE)**, remplace c333367eba8, contient app-gesamt @ c638ec8f1d7. Menu du téléphone, version B : tout écran du menu à deux touches, 15 profils. Aucune clé, aucune migration. `inventaire/TEL-ZWEI-TIPPS.md`.
- **`c4/app-css-buero-1223` @ 9dd0f065cac (lot 17, PRÊT)** : base `c4/app-gesamt-1223` @ dd285ea2ae1, contient tout CSS-BUERO. Aucune clé, aucune migration. `prets/CSS-BUERO.md`.
## 18:35, C2-BAUSTELLE-GANZ
- **`c2/baustelle-ganz-1223` : 59164982bc0 puis 877dea0c7bb (PRÊT À RELIRE)**, base h98. Migrations 146000 et 146100 avec inverses ; messages que l’app montre d’elle-même. Détail et reste ouvert : `prets/C2-BAUSTELLE-GANZ.md`. Attention : les lots 2 à 5 (4958fb74b81) ne sont pas dans h98.

## 18:50, C2-NICHT-GELESEN
- **`c2/lage-klar-1223` @ 81dc765cf204cc2df33fa524fdc4bfcecaf13360**, base reprise/c2-h98-1223 @ dd54a2380d2, pour h98. La Lage sans « nicht gemessen », sans clé. Dernier lot de cette fenêtre.
- **MA-2, lot 4 : `c4/ma-nachweise-suite2-1223` @ 997b3f596a1 (PRÊT À RELIRE)**, base app-gesamt @ 58e6160136e déjà fusionnée. M6, Bautagebuch et « Material erhalten » sans réseau (réponse perdue), cadre après « Öffnen » sur la vraie ligne. Aucune clé, aucune migration. Fiche `prets/MA-2-LAGE-KNOEPFE-DUNKEL.md` : 8 défauts de la Lage, 7 de Josan pour S5 et S1.

## 19:15, C2-REGISTRE : h97b et h98 réunies, la suite sha par sha

**Tête : `c2/rattrapage-1223`** @ `f7a83dfb2cd43fcfd28c04daf893ef00d1ddab41`. Base : h98 `d585120c16f` (h98a : la production, la navigation d'avant et les menus réparés), tous les lots du compte 2.

| Lot | Sha dedans | Conflits, et comment ils sont tranchés |
|---|---|---|
| page de SEITE pour h97b | cc6d009ed1c | remplacée : la page de h98 est gardée telle quelle, COORD2 la refait à la pose depuis cet arbre |
| h97d | 78127e36b35 | `verlauf.js` : le découpage de h97d (`VERLAUFROH`) avec notre « garde la dernière valeur » ; `vorrat.gen.js` : le sien ; import perdu d'`OfflineLeiste.jsx` remis |
| h98 | d585120c16f | 62 puis 28 fichiers, fusion mot par mot ; tranché à la main : voir dessous |
| stufe4 | fc7bd6aa7c0 | `SERVER_JOBS` : l'union ; la semaine suivante (e2fbae40ca0) est dedans |
| blockaden | f8dc3b94719 | aucun |
| einstellen | efc3af258f2 | aucun |
| jahreswechsel | 26a4bfb901d | `haeuser.js` : les Baustellen rouges d'abord, puis nos lectures (Plus, QM) |
| rollen16 | d0febab2c8d | `PruefassistentPanel.jsx` : `offen` devient `hin`, le nom était déjà pris |
| sim-frei | 47c2ed794f0 | `ZwillingAuftraege.jsx` : phrase claire si la clé est allumée, sinon les valeurs |
| baustelle-ganz | 3dad81cdc20 | `OfflineLeiste.jsx` : une seule barre à la fois, la plus grave d'abord |
| anschluss-plan et anschluss-mittel | 10fda7fab91, f5c5955a6a2 | aucun ; migration 156000 |
| profile13 et vitesse | 552264c3b9c | `lauf.js` : garder l'ancienne valeur (nous) ET remettre un long calcul à plus tard (lui) ; un calcul remis n'est jamais « nicht gelesen » |
| antworten | 0e4f70da8b4 | l'exécuteur unique pour Ja, Nein, défaire |
| sperre | 71a5699146f | `GesteEmpfang.jsx` : les deux |
| catalogue V2, renvois | 4346db44196 | aucun |
| rouges-h98, h97b-rouges | f991cd1fe5b | aucun |
| lage-klar | 81dc765cf20 | aucun |
| vitesse du serveur | ad36f6fc75a, 7e76dac2c77, fe5ecf58985, f7cfd7cbae9 | aucun ; migrations 654000 à 657000 |

**Tranché à la main avec h98 :**
- Josan (`josan/antwort.js`, `josan/gefahr.js` et leurs bancs) : la version du compte 4.
- `wochenVorschlag.js` : sans la clé du juge, seul un nom sans titre NI fonction est écarté ; avec elle, personne, et le titre qui manque est dit.
- `faelle_a.js` : les heures d'un Fall Fahrzeug viennent de la perte calculée, sinon des heures entières lues (`stundenDer(e).ganz`).
- Unterweisung passée : orange, « gesperrt ist die Person dadurch nicht ».
- `ZwillingAuftraege.jsx` : un ordre retenu par un Stopp se dit ; seul qui décide voit les boutons.
- `woche.js` : la lecture par semaine (nous) avec l'identité stricte de la fiche (lui).

**Trouvé et corrigé :** l'app dépassait la limite de fichiers (417 pour 400). Les Teile du moteur, toujours demandés ensemble, sont dans un seul fichier : 358 fichiers, démarrage de même taille.

**Aussi corrigé :** « austritt_schichten_offen » (compte 4) n'avait pas de nom dans la cloche ; il l'a, dans l'app et sur le serveur.

**Migrations, dans l'ordre** (toutes ont leur inverse). D'abord celles de h98, 200000 à 213000 comprises.
1. 20261222180700 : attend le mot de COORD4.
2. 140000, 141000, 142000, 143000, 143100, 143200, 144000, 144100, 144200, 145000 (145000 rend 631000 sans effet : sans danger).
3. 147000, 147100, 147200, 147300, 147400, 147500, 147600, 147700, 147800, 147900. **147600 a changé après la préproduction** (un nom de plus) : la rejouer là-bas.
4. 150000, 150100, 150200, 150400, 150500, 150600, 150700, 150800. 150300 après l'app. 150100 se rejoue après 147900 là où elle est entrée avant.
5. 152000, 152100, 154000, 156000, 158000, 158100, 158200, 158300, 158400.
6. 181000, 654000, 655000, 656000, 657000.
7. 149100 puis 659100 (après 621000) : leur code est déjà en production avec h98, mais elles n'y sont pas posées (état lu à 18:55).
8. **661000, 661100, 661200** (hier 160000, 160100, 160200 : même contenu, textes « Leitwerk »), toujours après 213000, puis **662000 en dernier**. En préproduction, 160000 à 160200 sont déjà là : rejouer 661000 et 661100 pour les nouveaux textes, et inscrire les trois numéros.
Edge : `ln-mail` change aussi, à poser après 150200.

**Rouges qui restent :**
| Banc | De qui | Cause |
|---|---|---|
| `start-ma-leicht-1223` | vieux (h98 aussi) | la réserve hors ligne du Mitarbeiter contient un gros morceau du bureau ; compte 4 |
| `entlasten-1215` | vieux (h98a aussi) | MaKopfTor.jsx a 7 lignes de plus que sa base |
| `ma-optionen-1219` ④ | vieux (h98 aussi) | sa liste de commits d'App.jsx ne connaît pas les réunions |
| `hint-err-warn-paie-chromium` ⑥, 2 épreuves | vieux (h98 aussi) | AbwesenheitenView a changé depuis sa base ; aucun calcul de paie relu ici |
| `ma-karten-1222` ④, `titel-normal-ma-1222` ③ | vieux (h98a aussi) | même cause : MaKopfTor.jsx |
| `ma-telefon-netz-zurueck-1223` ② | vieux (h98a aussi) | le banc lui-même tombe (`useRef` de null) ; pas cherché plus loin |
| `wochen-vorrat` ⑤ | de nous, durée seulement | dépasse son délai de 20 s ; vert avec un délai plus long ; h98 tient encore dans les 20 s |

**Joué :** 913 fichiers de tests sur d06d18899e7 (9 891 verts, 17 rouges et un fichier arrêté, corrigés sauf la liste ci-dessus), puis les bancs des sept derniers commits (2 389 verts, 1 rouge, le premier de la liste) et la construction (351 fichiers pour 460), rejouée sur le sha final. ESLint : aucun nom non défini.
**Pas joué :** suite entière, app montée, téléphone, bancs PGlite hors suite (dont ceux de 654000, 656000, 657000).

## 19:40, C4-CSS-TOUT (CSS-TELEFON)
- **`c4/css-tout-1223` @ 2489afd0931 (PRÊT À RELIRE)**, contient h98 @ d585120c16f. Lot 1 des défauts de CSS, navigation comme avant. Remplace `c4/css-telefon-1223b` et `c4/css-telefon-zwei-tipps-1223`, à ne plus prendre. Aucune clé, aucune migration. `prets/C4-CSS-TOUT.md`.
- h98 @ 81700f278a8 ne démarrait plus (accents graves dans `menues.js`) : déjà réparé par COORD2, 77d4d83ed4f, repris ici.
## C4-CSS-BUERO, lot 18
- `c4/app-css-buero-1223` @ b3fe9d72945 (PRÊT), base `c4/app-gesamt-1223` @ 83ebbf8eac0. Remplace 9dd0f065cac. Aucune clé, aucune migration, navigation intacte.
- 23.12, C4-CSS-TOUT, lot 2 : `c4/css-tout-1223` @ 5ed679b3262 (longs noms, 768 et 1440 ; app-gesamt @ 725577be7f3 et h98 dedans ; navigation inchangée). Détail : prets/C4-CSS-TOUT.md
## C4-CSS-BUERO, lot 19
- `c4/app-css-buero-1223` @ ea4f4c271bf (PRÊT), base `c4/app-gesamt-1223` @ f5824bffbae. Remplace b3fe9d72945. Clé neuve éteinte `css:info_unten_1223`, aucune migration.
- **MA-2, lot 5 : `c4/ma2-lage-1223` @ c502f477c8d (PRÊT À RELIRE)**, base app-gesamt-next @ ab3cbbd9952 déjà fusionnée. Lage : les factures étrangères plus chez Kraftstoff, Material, Fuhrpark, Lohn, Unterkunft, Fahrgemeinschaft ; chaque bouton s'arrête sur la chose de sa carte (L3 à L8) ; « Ursprung » en mots (L9). Aucune clé, aucune migration, aucun droit. Fiche `prets/MA-2-LAGE-KNOEPFE-DUNKEL.md`, partie 5.
- C4-CSS-BUERO, lot 20 : `c4/app-css-buero-1223` @ 1938f3ba2f1 (PRÊT), base `c4/app-gesamt-1223` @ 1c4424d65ad. Remplace ea4f4c271bf. Clé `css:info_unten_1223` éteinte, aucune migration.
- 23.12, C4-CSS-TOUT, lot 3 : `c4/css-tout-1223` @ 75b9bb27277 (l'écran ne saute plus au chargement sur 8 écrans). Détail : prets/C4-CSS-TOUT.md
- 23.12, C4-CSS-TOUT, lot 4 : `c4/css-tout-1223` @ f8cf8cd816a (fenêtres et longs noms ; app-gesamt h99 @ 493e00334e5 dedans ; retire deux lignes du menu refusé restées dans app-gesamt). Détail : prets/C4-CSS-TOUT.md
- 23.12, C4-CSS-TOUT, lot 5 : `c4/css-tout-1223` @ 68ba1a11afb (Datencenter entier au bureau, recherche au téléphone, 768). Remplace f8cf8cd816a. Et `c4/qm-reste-1223` @ 8a97dc434f7 (deux restes du Quality Manager, base c4/h98-konto-1223). Détail : prets/C4-CSS-TOUT.md
- 24.12, C4-RENTAB : `c4/h98-rentab-gelesen-1224` @ 2d0b4152b45 (PRÊT, à rejuger par ABNAHME-3), base c4/h98-essai-1224 @ 9ed1a0987f6. Une source de coûts pas lue n'est plus un 0. Aucune clé, aucune migration. Détail : prets/C4-RENTAB-GELESEN.md
- 24.12, C4-CSS-TOUT, lot 6 : `c4/css-spruenge-tel-1223` @ 3c6d20e3a64 (contient c4/css-tout-1223 et c4/app-css-buero-1223 @ b9c19b9046b). Et `c4/qm-reste-1223` @ 8d7553b9e5e remplace 8a97dc434f7. Détail : prets/C4-CSS-TOUT.md
- 24.12, C4-CSS-TOUT, pour la tête A : `c4/h98-css-inhalt-1223` @ 35f6cf5a591 (PRÊT), avec c4/h98-essai-1224 @ 9ed1a0987f6 dedans. L'intérieur des pages seulement. Aucune clé, aucune migration. Détail : prets/C4-CSS-TOUT.md
- C4-CSS-BUERO, lot 21 : `c4/app-css-buero-1223` @ 7a288d54bcb (PRÊT), base `c4/next-tout-1223` @ f21b0020aca. Donné à Z2.
- **MA-2, lot 6 : `c4/ma2-reste-1223` @ 8d1f01db53d (PRÊT À RELIRE)**, base app-gesamt-next @ 084f3df40cb. b0aac7bec8f « Als Nächstes » : Führerschein et voiture avant la PSA ; a2cdaf5854b un thème déplie sa liste ; 8d1f01db53d la bonne rôle sous « Alle Rechte », la semaine d'une facture en retard. Aucune clé, aucune migration, aucun droit. Fiche `prets/MA-2-LAGE-KNOEPFE-DUNKEL.md`, partie 6.
- C4-CSS-BUERO, lot 22 : `c4/app-css-buero-1223` @ b9c19b9046b (PRÊT), base `c4/next-tout-1223` @ f21b0020aca. Sauts au chargement du bureau. Remplace 7a288d54bcb.
- **MA-2, rouges 6/6 : `c4/rouges-6-1223` @ 999dee351f1 (PRÊT À RELIRE)**, réunie avec h98-konto @ 951edcbcf66. Tableau dans ROUGES-C4-1223.md. Et `c4/ma2-reste-1223` @ **2872ad19eb2** (un commit de plus que 8d1f01db53d) : « Noch kein Fahrzeug » avant la PSA, en orange ; déjà dans `c4/next-tout-1223`. **À ne pas réunir seul dans h98-konto** : sa base (app-gesamt-next) y apporterait 166 commits. Ni clé, ni migration, ni droit, ni paie.
- C4-CSS-BUERO, lot 23 : `c4/h98-karten-unten-1223` @ f93b62e2b54 (PRÊT), base `c4/h98-konto-1223` @ 9b38214723a. Les cartes des clés tout en bas, fermées.
- C4-CSS-BUERO, lot 23, suite : `c4/h98-karten-unten-1223` @ 8468de69424 (PRÊT), remplace f93b62e2b54.
- C4-CSS-BUERO, lot 24 : `c4/h98-css-inhalt-buero-1224` @ 84adb20f3af (PRÊT), base `c4/h98-konto-1223` @ 7b6a26c8463. L'intérieur des pages du bureau, sans en-tête, menu ni barre.
- C4-CSS-BUERO, lot 25 : `c4/h98-listen-1224` @ deb58c3c22d (PRÊT), base production `ffbd151726d`. Les longues listes défilent dans leur boîte, téléphone et bureau.
- C4-CSS-BUERO : `c4/h98-karten-unten-1223` @ cced250b8ec (PRÊT), le même nombre de Fahrtage sur les trois pages. Remplace 8468de69424.
- C4-CSS-BUERO, lot 26 : `c4/h98-listen-1224` @ e30e8ca0805 (PRÊT), base `c4/h98-naechste-1224` @ d50031850de. Zahlen-Cockpit et Baustellen-Postfach plus courts, correction de css-seitenweit.
- C4-CSS-BUERO : `c4/ecrans-remis-buero-1224` @ 3f80f62895e (PRÊT), base `c4/planungsassistent-oben-1224` @ e23292700f3. Les outils que mes feuilles descendaient ou fermaient sont revenus.
- MA-TELEFON : `c4/ma-tutorial-zurueck-1224` @ 5661b96ba88 (PRÊT), base h137. « Tutorial » et « Ersteinrichtung ansehen » remis, bonne semaine et fin de Schicht à l'heure de Berlin. Remplace 9e66eb15021 et 97eb712c361.
