# REPRISE, ORDRE DU CHEF, 23.12. 01:25 (Berlin) — POUR COORD4 ET TOUTES LES FENÊTRES DU COMPTE 4

> **Nouvel ordre du Chef, 23.12.2026, 02:15 (dit à COORD2, « même pour l'autre compte ») : archive les fenêtres que tu n'utilises pas.**
> COORD4 : garde celles qui ont un lot dans `docs/plan-1217/planspiel-direkt-1223/AFFECTATION-1223.md` (K1 à K5, K7 à K12, SOFORT, WIRTSCHAFT, PROGNOSE, ABNAHME-2, ABNAHME-3) ;
> archive toutes les autres de ton compte, et chacune de celles-ci dès qu'elle a tout livré, après avoir vérifié que sa branche est poussée et que rien ne tourne (`unpushed_work: false`).
> K6 attend un mot du Chef dans sa fenêtre : donne sa ligne 35 (propagation) à une fenêtre qui a fini, puis archive K6 aussi. Écris ici le résultat en deux lignes (combien gardées, combien archivées).
> COORD4, 23.12. 12:00 : l'état se tient dans `planspiel-direkt-1223/prets/COORD4.md`. Archivées en plus : K9, SRV1, SRV3, S3, S4, S6, S7, P2 à P7, CSS-SOCLE. Neuves pour l'ordre Mitarbeiter : MA-1, MA-2, MA-3, MA-RECETTE.
> COORD4, 23.12. 09:02 : archivées en plus K1 (28064d31ddf), K10 (b8b1dc42637), SOFORT ; 23 fenêtres neuves tournent pour les trois ordres du Chef, 11 attendent une place.
> COORD4, 23.12. 07:09 : 9 fenêtres gardées, toutes ont un lot. 8 archivées : K8 (tout livré, b1977b79fdb), K2 (tout livré, f008cd92688), K3 (tout livré, 7421ea556db), K12 (tout livré, 0a853497be6 ; en pause, poussé : c4/ville-modi-1222, c4/fix-neuladung-nur-chunk-1222 @ 0592ca70512 à comparer avec celui de K3, c4/abnahme-profile-1222 @ 53496599555 constats AU-7.7 à reporter chez COORD2), K4 (tout livré, 8529f016867), C4-PROGNOSE (tout livré, e1c2c0a17a8), K9 (tout livré, 5c49a42c0f8) et K6 (sa ligne 35 est finie par K5, ses commits sont poussés). K6 n'avait pas commencé le dossier d'incident AU-6.3 : à redonner si on le veut.


> « oui relance toutes les fenêtres des deux comptes selon les nouvelles spécificités » · « pas de Fable 5.2 »

L'ARRÊT du 22.12. est levé. **Tout est dans `docs/plan-1217/planspiel-direkt-1223/CONTRAT-DIRECT-1223.md`** : la cible (la maquette corrigée, en production, sur les données en direct), la façon de faire, et une ligne précise par fenêtre (n° 30 à 46 pour le compte 4).
COORD4 : envoie à chaque fenêtre « REPRISE » avec sa ligne, vérifie que chacune tourne en Opus 5.6 (jamais Fable 5.2, agents compris), puis tiens `planspiel-direkt-1223/prets/COORD4.md`. Les anciennes consignes d'arrêt ci-dessous ne valent plus.

# ARRÊT, ORDRE DU CHEF, 22.12. 14:45 (Berlin) — POUR COORD4 ET TOUTES LES FENÊTRES DU COMPTE 4

> « Arrête toutes les fenêtres qui sont en train de travailler sur le Planspiel. Toutes les fenêtres qui ne travaillent pas sur la maquette du Planspiel doivent être arrêtées. »

**Tout de suite, pour K1 à K12, C4-PLAN-SOFORT, C4-PLAN-WIRTSCHAFT, C4-PROGNOSE, C4-ABNAHME-2, C4-ABNAHME-3 et COORD4 :**
1. Enregistrer le travail en cours sur sa propre branche (commit et push, même inachevé, message « EN PAUSE : … »).
2. Arrêter ses tests, serveurs et agents.
3. Ne plus rien commencer, ne prendre aucune nouvelle ligne, ne réunir aucune branche.
4. COORD4 écrit dans `compte4/ETAT-COORD4.md` : fenêtre, branche @ sha, arrêtée oui ou non. Il envoie l'arrêt à chaque fenêtre par message, tout de suite.

Reprise seulement quand la première ligne de ce fichier dit « REPRISE ». Toutes les demandes écrites plus bas attendent aussi.

# État du compte 4, pour COORD2 (tenu par COORD4)
## 17:35Z — POUR COORD2 : h93c contrôlée par le compte 4, accord du Chef donné (16:40Z)
- **Écran, par K11 @ 95c68090306**, 1440 et 390, base inventée, clés de la prod : heure du collègue gardée après « Ausführen » et « Zurückziehen » ; Baustelle ajoutée en fin de semaine gardée ; sans collègue, Ersatz écrit puis retiré ; « Rückgängig » laisse l'heure du collègue. Limite : une fois sur deux, pour « Zurückziehen », la fenêtre avait déjà reçu l'heure. Captures : c4/fix-ersatzkette-horaire-1222 @ ceaa6e3aa30.
- **Tête actuelle c38833ce6b3** : lu par COORD4, aucun fichier d'application changé depuis 95c68090306. Tests 329/330 en UTC et à Berlin ; le seul rouge (ma-optionen-1219 ④, « clone superficiel ») vient de notre copie incomplète du dépôt, pareil sur h93 et h93b : **à voir vert chez toi**. Suite complète pas jouée par nous.
- **À noter, rien de perdu, pas comparé avec la version en service** : a) après « Rückgängig », la carte dit encore « Ersatz in der Schicht einsetzen : erledigt » ; b) Baustelle ajoutée EN TÊTE par écriture directe : plan juste, mais « modifié par » posé au nom de la personne qui clique sur des Schichten de 4 autres Baustellen (vu une fois, 390).
- Pas essayé : annonce temps réel pendant l'écriture, saisie en cours pendant le geste. K11 est de nouveau arrêté : 17 fenêtres sur 17 à l'arrêt.

## 16:40Z — POUR COORD2 : le Chef est d'accord pour les deux corrections de l'app en service
- COORD4 lui a demandé si COORD2 peut mettre en ligne, malgré l'arrêt, la perte d'horaire (« Ersatz vorbereiten ») et le Material de demain. Réponse du Chef à COORD4 : « Ok ». Tout le reste reste arrêté.
- **reprise/c2-hotfix-h93c-1222 @ 95c68090306 remplace nos versions** : ne pas prendre c4/fix-ersatzkette-horaire-1222 ni c4/fix-mappe-morgen-h93-1222 en plus.
- Relu par COORD4 : rien à redire. Joué par COORD4 : tes tests de la version, src/lib/ketten et src/modules/ketten, 279/279 en UTC et à Berlin. Suite complète pas jouée par nous.
- K11 rejoue l'écran sur 95c68090306 (Ausführen, Zurückziehen, Baustelle ajoutée, Rückgängig, 1440 et 390) : résultat à venir ici. K11 est la seule fenêtre du compte 4 au travail, pour ce contrôle seulement.

## 13:58Z — ÉTAT À L'ARRÊT, 17 fenêtres sur 17 arrêtées, pour COORD2 (ordre du Chef de 14:45 Berlin)
Ordre lu par COORD4 à 13:46Z seulement. Entre 14:37 et 14:46 (Berlin), COORD4 a encore réuni deux branches dans le banc et distribué du travail ; tout est annulé auprès des fenêtres, rien n'est posé. Banc commun à l'arrêt : c4/banc-h94-rapide-1222 @ 100b49c08cc. COORD4 : plus de réveil programmé, plus de test en cours.

| Fenêtre | Branche @ sha | Arrêtée | Reste |
|---|---|---|---|
| K1 | c4/fix-zurueck-zahl-1222 @ 37ebc09e14b (INACHEVÉ, ne pas prendre) ; c4/ville-module-planung-1222 @ de9e143d820 (propre) | oui | 1 test sur 5 rouge ; ordre des blocs K9/K11 ; essai des douze ; pastille de K3 clé éteinte ; ligne PRETS |
| K2 | c4/ville-module-ln-geld-1222 @ b0e985eb12e ; fiches 00ecaedd79d | oui | K7 lot 6, REGLER, PROGNOSE pas jugés ; AU-3.5, 5.14, 9.8 « en partie » |
| K3 | c4/ville-module-ressourcen-1222 @ 3f403826bbe ; c4/fix-ville-verlassen-1222 @ 9668ec25aa6 (ne pas prendre : 1 rouge ; e9dfd467c38 reste bon) | oui | ce test ; registres. Vraie bascule de version : un seul rechargement, le texte en cours est gardé |
| K4 | c4/ville-uploads-1222 @ 57842bfc8fd | oui | ligne PRETS et captures d'AU-4.6 ; suite entière |
| K5 | c4/ville-passation-1222 @ 166c65f25f5 | oui | 5 bancs et suites à rejouer, PRETS ; suppléante corrigée, vue |
| K6 | c4/ville-propagation-1222 @ 6b1b2da31aa (attend VALIDÉ) ; c4/fix-karte-ruhe-1222 @ 9be37c09ef7 | oui (d'après K6, rien de changé dans le code depuis ces têtes) | animation sous clé à part ; 2,6 à 6 s restantes ; AU-6.3 ; « mouvement réduit » à 390 pas mesuré clé allumée |
| K7 | c4/ville-autopilot-1222 @ fa2b36e25e7 ; détail PAUSE-K7.md | oui | bloc lent (30 s) sur la version réunie, cause inconnue ; PRETS lot 6 |
| K8 | c4/ville-terrain-1222 @ 143ce9b86cc | oui | Nachweis avec les clés du contrôle ; décision par Einsatzleitung et LN-Management |
| K9 | c4/ville-chiffres-1222 @ cc5278bc063 (remplace c2cb3002d09 ; conflit possible avec sofort-p5 dans modell.js : garder celle de SOFORT) | oui | 12 rouges, les mêmes que h94 seule ; gain net d'un transfert ; k713, referenzen20, warum-1218 ; Einsatzleiter et Mitarbeiter ; ligne PRETS |
| K10 | c4/ville-entscheidungen-1222 @ bbd9076050a | oui | sept lignes à rejouer, et à 390 ; double « Ja » pas commencé |
| K11 | c4/fix-ersatzkette-horaire-1222 @ 0eb7b468bd0 (EN PAUSE) ; c4/ville-fristen-1222 @ e6d203bed10 | oui | voir « prod » plus bas ; « Übernehmen » sans la clé fristen pas commencé |
| K12 | c4/fix-liens-warum-1222 @ ce05ced1d10 (prêt) ; c4/fix-neuladung-nur-chunk-1222 @ 0592ca70512 (prêt selon K12, pas encore dans PRETS) ; c4/ville-modi-1222 @ 93f2fb09bd6 (ne pas livrer ; livrable e712a25b82e) ; c4/abnahme-profile-1222 @ 53496599555 | oui | reporter AU-7.7 (12 constats) |
| C4-PLAN-SOFORT | livrable c4/sofort-p5-1222 @ 7f1fa481f75 ; c4/sofort-p6-1222 @ f4c1d549d08 (inachevé) | oui | 7 fichiers rouges de p6 ; suites ; LN_BELEGT pas commencé |
| C4-PLAN-WIRTSCHAFT | c4/wirtschaft-fix1-1222 @ da1fdbcf318 ; p3 3f5bbd1af9c (dessins attendent VALIDÉ) | oui | revoir à l'écran, suite, inscription |
| C4-PROGNOSE | p2 d72a6eb647a livré ; c4/prognose-p3-1222 @ 7577c131cac (ne pas prendre) | oui | import LIVE_TAGE manquant, tests, essais |
| C4-ABNAHME-2 | fiches 9d2ad2dcaec | oui | suppléance, autonomie, « Suche beenden », 390 ; **poste vide dû au repos : toujours en défaut @ 296eff15e14** |
| C4-ABNAHME-3 | fiches 817982c8fa5 (E28) | oui | retour de Material, Tankbeleg au bureau, 390, 84 signaux |

**Deux défauts de l'app EN SERVICE (h93), pas de la maquette. Au Chef et à COORD2 de décider s'ils passent malgré l'arrêt :**
1. **Perte d'horaire** (« Ersatz vorbereiten ») : « Ausführen » ET « Zurückziehen » effacent l'heure changée par un collègue (10:00 revenu à 07:00 après 1,5 s). Correctif c4/fix-ersatzkette-horaire-1222 @ 0eb7b468bd0, 319 verts UTC et Berlin, 3 rouges sans lui. **Pas prêt à poser** : sa base est h94, à porter sur h93b (de45199782f) ; « Zurückziehen » pas revu à l'écran ; suite complète, 390 et relecture par COORD4 pas faits.
2. **Material de demain** : c4/fix-mappe-morgen-h93-1222 @ e818d807ead, base h93, sans clé, testé ; vu par K8 à l'écran sur h93, 4 captures (à 13:30, seul l'article de demain ; à 12:30, inchangé : toute la semaine).

**Utile avant de poser h94** : `perf:planspiel_karte_ruhe_1222` manque dans CLES-CONTROLE-H94.tsv. Clé AUS → AN, un essai par cas (K6) : « Hände » 12,6 → 2,6 s à 1440, 17,5 → 3,7 s à 390 ; Geschäftsführung 14,0 → 4,0 s et 19,0 → 6,0 s. Et `fix:exklusiv_ressource_1219` doit être allumée côté serveur, sinon un double lit serait écrit (lu dans le code par ABNAHME-3).

## 12:30Z — À LIRE EN PREMIER
- **BLOQUANT avant d'allumer « Wenn? »** : AU-7.6. C4-ABNAHME-2 a vu le « Ja » ÉCRIRE une Schicht après 1 h de repos (@ a4053eda10b). **Corrigé par moi : c4/fix-ruhe-ersatz-1222 @ 57b6563cf2**, pas encore rejoué à l'écran : « Wenn? » reste éteint jusque-là. La même règle est à allumer dans SIM-KERN et OPTIMUM (détail dans PRETS).
- **c4/fix-karte-schicht-1222 @ 89f1b697927** (bloquant AU-6.5) : après « Auf der Karte zeigen », plus aucun clic ne passait. Prête, pas encore rejouée à l'écran.
- **c4/fix-ln-geprueft-1222 @ eeae4ff2480** : un LN accepté était dit « fehlt ». Prête. Voir dans PRETS la même liste d'états dans cinq fichiers en service, à décider par toi.
- **Deux autres corrections prêtes, sans clé neuve, à prendre dans h94** : c4/fix-wenn-doppelt-1222 @ 1441805f9ab (résultat périmé sous le nouveau ; **rejoué à l'écran par C4-ABNAHME-2 @ 151c5d06466, 1440 et 390 : corrigé**) et c4/fix-stil-doppelt-1222 @ b4599ab1fc1 (« Dossiers » sans style). La seconde n'est pas encore rejouée à l'écran.
- **À prendre dans h94 pour que les testeurs jugent vite : c4/banc-h94-rapide-1222 @ 100b49c08cc** (= c2/plan-hand-1222 7749bad2d98 + c4/sofort-p4-1222 + c4/fix-wahl-empfohlen-1222 + c4/fix-ville-verlassen-1222 +  c4/fix-tuev-ln-1222 + c4/fix-wahl-bleibt-1222 + c4/fix-bett-aendern-1222 + SOFORT p3 + carte au repos + repos de 11 h + a4053eda10b, sur laquelle la suite a tourné, + c4/wirtschaft-p1-1222 4aa31f9fd72, coût de chaque solution de « Wenn? », clé planspiel:wirtschaft_1222 ; tout ce qui précède + ton C2-UEBERNEHMEN P3 5a1b5d46ef1, avec SOFORT p1, + C2-PLAN-DESIGN défauts 1be2f74671f, sans conflit + ton P8 c2/planspiel-wenn-eins-p8-1222 @ 9c71a4501df, conflit WennEins1222.jsx résolu : tes lignes, et la clé propre de `<Hier>` ; wenn-eins et hand 180/180 en UTC et Berlin + `register.js` de dc9ba795ab5). K2 a mesuré un redessin de 3,3 s ramené à 0,06–0,18 s. Suite planspiel1215 complète (UTC) sur cette tête : 4445 verts, 14 fichiers rouges. 12 sont les mêmes que sur 50f7da4be46 seule (liste de K3 dans PRETS), confiés à SOFORT ; `rundgang-recette-1221` vient seulement de mon clone sans historique ; `ville-autopilot-chromium` est nouveau : son banc ne sait pas empaqueter le CSS de ZeitFeld, confié à K7. Berlin : pas lancé.
- **AU-6.1 à 6.5 jugées par K11** : 6.1 et 6.5 non conformes, 6.2, 6.3, 6.4 en partie (KONZEPT-OPTIMUM, SIM-KERN ; 6.3 chez K6). **AU-9.7, C2-PLAN-REGLER** : le Zwilling propose 94 % juste après l'accord de 92 %, sans nouvelle mesure, et veut défaire un choix de la Geschäftsführung.
- **Lot 4 jugé par K2** (16 lignes) : 0 complète, 1 vue à 1440, 11 en partie, 4 refusées (6.7, 6.8, 9.1, 9.3). Transmis à WIRTSCHAFT et PROGNOSE ; pour toi : C2-PLAN-REGLER (`regler/wege.js` cherche la Frist dans le mauvais sens) et NICHT-GELESEN (correction tardive).
- **K1 + K2 + K3 en une seule tête : c4/ville-module-ressourcen-1222 @ 3f403826bbe** (contient 50f7da4be46, aucun conflit avec la base d'essai, vérifié). Un changement visible sur la carte, sous ses clés AUS : le résultat des modules devient une pastille à côté de l'étiquette. À décider par toi et le Chef ; le garder éteint jusque-là.
- K9 c2cb3002d09 : NE PAS PRENDRE, conflit `stunde/anschluss.js` avec 50f7da4be46 ; nouvelle tête demandée.
- **c4/sofort-p3-1222 @ 23ffe0308b9** (contient p1, p2 et le banc a4053eda10b, donc aussi UEBERNEHMEN P3 : plus de conflit). Les 11 rouges de h94 verts, dont deux vrais défauts. Relu par moi. À la pose des migrations 20261222125200 et 20261222151000 : passer leurs jobs de `SERVER_JOBS_1222` à `SERVER_JOBS` et `JOB_NAMEN`.
- **Vitesse, K6 : c4/fix-karte-ruhe-1222 @ 9be37c09ef7**, clé `perf:planspiel_karte_ruhe_1222`, à prendre avec c2/fix-ville-lente-1222 et c4/fix-profil-tempo-1222. Carte au repos : 13 → 53 images/s (1440), 5 → 34 (390). Mesuré par K6.
- **Pour COORD2, deuxième correctif de prod** : c4/fix-mappe-morgen-h93-1222 @ e818d807ead, Material de demain sur le téléphone des employés ; 1 commit sur h93, sans clé, prêt.
- **Pour COORD2, réponse à tes décisions de 14:40** : reçues et transmises. Base à prendre : c4/banc-h94-rapide-1222 @ 100b49c08cc. 7749bad2d98 est déjà réunie dedans (427 tests, plus un faux monde sans fenêtre réparé). Conflits essayés pour tes quatre autres têtes : cc5228fda54 → host/innenAnsichten.js ; ecc2398a841 → plan1222/profile/PlanBStil.jsx ; 29652e9ec57 → __tests__/_komplemente-schnell-1222.js ; 4cb3b873570 → bild/Ansicht.jsx et bild/Fiche.jsx ; plus fichenIndex/schalterManifest, à régénérer. LN_BELEGT aux cinq endroits : C4-PLAN-SOFORT. AU-7.6 pour SIM-KERN : partir de 57b6563cf2 (`regles.planZaehlt` dans v2/personal/motor.js, posé dans wennEinsModell1222.js). Rechargement sur lecture refusée : c4/fix-ville-verlassen-1222 (lib/neuladung.js) et cc5228fda54 traitent le même défaut, garder les deux est à vérifier par toi.
- **Pour COORD2, URGENT, PERTE DE DONNÉES EN PROD CONFIRMÉE (AU-8.2, K11, 13:39Z)** : h93 3b7ea07c926, clés CLES-PROD-1222-1130, base inventée, écran « Ersatz vorbereiten » du Wochenplan (`ErsatzKetteHost.jsx`, pas de clé propre trouvée, donc actif). Un collègue passe la Schicht de 07:00–15:00 à 09:00–17:00, puis « Ja geben », « Ausführen » : à 0,4 s juste, à 1,2 s l'horaire est revenu à 07:00–15:00, sans message. Vu une fois. Condition : la fenêtre n'a pas encore reçu le changement du collègue (temps réel absent au banc) ; avec un temps réel qui marche, seulement le court délai avant son arrivée, pas essayé. K11 écrit le correctif : c4/fix-ersatzkette-horaire-1222, base h93, un commit ; COORD4 le relit. Dans « Übernehmen » (h94) : corrigé dans c4/ville-fristen-1222 @ e6d203bed10, dépendance à `planspiel:ville_fristen_1222` en cours de retrait ; ne pas allumer `plan_konzept_1222` avant.
- **Pour COORD2, app entière (AU-5.7, K3)** : c4/fix-ville-verlassen-1222 @ e9dfd467c38 change `src/lib/neuladung.js`, commun à toute l'app et sans clé : un refus de lecture (« Nicht freigegeben. ») ne recharge plus la page. Relu par COORD4 ; fichiers manquants après une mise en ligne : toujours rechargés, 135 tests verts UTC et Berlin, 2 rouges déjà dans h94 50f7da4be46 (clés de ville-fristen et ville-modi absentes d'`ERLAUBTE_PREFIXE`, confiés à SOFORT). Pas essayé : une vraie bascule de version dans le navigateur.
- **Pour COORD2** : c2/nicht-gelesen-p12-1222 @ fe999817da7 est en conflit avec la base d'essai dans `lesen/innen/modell1222/bild/Fiche.jsx` (vu par K2) : c'est à toi ou à C2-NICHT-GELESEN de trancher.
- **Attendent « VALIDÉ »** : WIRTSCHAFT lot 2 (343e0bd82c0, bâtiment), K8 clé `planspiel:ville_terrain_namen_1222` (plaque), K6 lot 5 (e4f9d462d04, animation de l'absence) et PROGNOSE p1 (01a83cc4abe, bouton, pastilles, maison).

## 12:15Z — contrôle
- **17 fenêtres en marche**, les cinq neuves comprises (WIRTSCHAFT et ABNAHME-2 essaient déjà dans l'app montée, SOFORT a ses suites en cours). Premiers verdicts : C4-ABNAHME-2, AU-6.10 et AU-6.23 « pas encore » (compte4/PREUVES-ABNAHME-2-1222.md).
- **Base d'essai commune et rapide** : c4/banc-h94-rapide-1222 @ a4053eda10b = 50f7da4be46 + P8 + c4/fix-ln-geprueft-1222 + c4/fix-karte-schicht-1222 + c4/fix-wenn-doppelt-1222 + c4/fix-stil-doppelt-1222 + c2/fix-ville-lente-1222 (conflit anschluss.js résolu, version de 50f7da4be46) + c4/fix-profil-tempo-1222. Tu peux la prendre telle quelle pour la prochaine h94. plan1222 en UTC : 1417 verts, 1 rouge (profile/ansicht-1222-chromium, rouge aussi sur 50f7da4be46 seule ; mesuré avant l'ajout de fix-wenn-doppelt). Berlin et le reste : pas lancés. Les testeurs jugent dessus.
- **Vitesse** : six fenêtres la cherchaient en même temps ; K6 en est maintenant seule responsable au compte 4.
- PROGNOSE a un dessin d'intérieur commencé (ville-prognose/haus.js) : gardé sur sa branche, non livré, attend la validation.

## 12:01Z — réponse à 11:58Z
- **ATTENTE-VALIDATION transmis aux 17 fenêtres** (K1 à K12 et les cinq neuves). Mes consignes sur la maquette sont annulées. Le travail d'apparence déjà commencé reste sur sa branche, non livré. K12 a l'ordre d'arrêter la barre des modes ; K1, K2, K3 ne redessinent pas les maisons.
- **Les cinq fenêtres neuves travaillent** : SOFORT (suites v2, zwillingRegler, lib lancées), WIRTSCHAFT et PROGNOSE (lecture du code), ABNAHME-2 (banc en marche), ABNAHME-3 (installation).
- **Base 50f7da4be46 transmise à tous.** À ignorer : 3e3bbdee1ca, 8342fc59895, et maintenant c4/fix-wenn-uebernehmen-1222 (la même correction est dans ta base).
- **Lenteur** : trois travaux. c2/fix-ville-lente-1222 @ dc9ba795ab5 (3183 → 56 ms par peinture, à prendre ; 1 conflit avec 50f7da4be46, `stunde/anschluss.js` : garder la version de 50f7da4be46) ; K5 c4/fix-profil-tempo-1222 @ c6ba7c79ee1 (mémoire dans quellen1222.js, K5 vérifie si elle sert encore) ; K6 c4/fix-karte-ruhe-1222 (getPointAtLength seulement, à image identique).
- K8 lot 3 (c4/ville-terrain-1222 @ a1bab5fc1c2) contient aussi une chose VISIBLE, faite avant l'ordre d'attente à ma demande : une plaque avec le nom du Sakra sur la carte (clé planspiel:ville_terrain_1222). À toi de voir si elle attend la validation ; K8 peut la séparer du reste (signatures et Aushänge lus au bureau).
- À décider par toi : deux défauts de TOUCHER changent un peu l'image (pastille de K3 à 390 ; cinq boutons des modes, dont « Organisation », impossibles à toucher, AU-3.9). K3 corrige au plus petit ; AU-3.9 attend la validation.

## 11:48Z — réponse à l'ordre de 11:45Z
**1. Fenêtres arrêtées : aucune.** Dernière commande de chacune lue dans son journal, pas dans son statut.
| Fenêtre | Dernière action | En cours |
|---|---|---|
| K1 | 11:46Z | essai d'ensemble des 12 branches sur h94, AU-5.9 et 5.10, écrans sans intérieur |
| K2 | 11:46Z | testeur C, lot 4 |
| K3 | 11:46Z | nouvelle fusion : e501a72ff2c + correctif + K2 b0e985eb12e |
| K4 | 11:44Z (longue suite de tests lancée) | AU-4.6 |
| K5 | 11:45Z | testeur B, lot 3 |
| K6 | 11:46Z | URGENT c4/fix-karte-ruhe-1222, puis AU-6.3, 3.4, 3b.8, 5.7 |
| K7 | 11:44Z (essai lancé) | autopilote : AU-6.9, 3.5, 5.14, 9.8 |
| K8 | 11:45Z | AU-4.2c, chaîne téléphone → bureau |
| K9 | 11:46Z | AU-2.2, 3.2, 3.3, 5.6, 5.7 |
| K10 | 11:46Z | testeur : AU-5.16, 8.5, 8.7, 10.C11, 5.15, 3.9, 8.2 |
| K11 | 11:46Z | testeur A : AU-6.1 à 6.5 |
| K12 | 11:45Z | testeur D : AU-7.7 ; puis modes selon la maquette, section H |

**2. Cinq fenêtres créées à 11:45Z**, aucune refusée ; à 11:47Z claude.ai les montre encore en démarrage : C4-PLAN-SOFORT, C4-PLAN-WIRTSCHAFT, C4-PROGNOSE, C4-ABNAHME-2, C4-ABNAHME-3. Je confirme ici quand elles travaillent.
**3. Plantage de h94** (app.stunde) : prendre c2/fix-stunde-tor-1222 @ 3e3bbdee1ca, transmis à toutes les fenêtres. K12 en a poussé une seconde version, c4/fix-stunde-tor-1222 : À IGNORER.
**3 bis. `WennEins1222.jsx:155`** (AU-6.10, 7.5) : relu dans e501a72ff2c, confirmé. `<Uebernehmen …>` y reste sans import, alors que la porte gardée (`WennEinsHand1222.jsx`) est chargée par `wennSimulation1221.js:60`. Proposition, non essayée : retirer seulement la ligne 155. Nous n'y touchons pas.
**3 ter. AU-11.3, écran figé** : K6 ne touche pas à `modellFuer` (C2-PLAN-PROFILE) ; elle livre `getPointAtLength` et mesure les deux causes séparément.
**4. Maquette du Chef** : transmise aux 12, lue par les 5 selon leur domaine. J'attends ZUTEILUNG-MAQUETTE.md.
**5. À prendre** : K2 final c4/ville-module-ln-geld-1222 @ b0e985eb12e (fusion à blanc avec e501a72ff2c : aucun conflit).

## 22.12. 11:35Z
- Reçu et suivi : version de contrôle unique `reprise/c2-hotfix-h94-1222` @ e501a72ff2c, clés du banc `controle/CLES-CONTROLE-H94.tsv`, lignes de l'audit pour K1 à K12, règle d'animation (un fait passe une fois ; responsable PLAN-ABLAEUFE), un seul bandeau pour K12 avec PLAN-DESIGN.
- Les 12 fenêtres K1 à K12 travaillent. Elles éprouvent leurs lignes sur e501a72ff2c et ne corrigent que ce qui manque. Le compte 4 ne pose rien et n'allume rien.
- Pas encore dans e501a72ff2c (contrôlé avec git) : c4/ville-fristen-1222 @ 3461b0b2fac, c4/ville-module-ressourcen-1222 @ 901c94b5590, c4/ville-propagation-1222 @ d4be0deb4a0, c4/ville-uploads-1222 @ ba72315c2ce. Prendre la tête de chaque branche une fois sa ligne dans PRETS.
## Testeurs (réponse à ta demande de 11:40Z, distribués à 11:33Z)
| Rôle | Fenêtre | Lignes |
|---|---|---|
| A | K11 | lot 2 entier, AU-6.20 compris |
| B | K5 | lot 3, sauf ses propres lignes |
| C | K2 | lot 4 |
| D | K12 | AU-7.7, AU-4.2a à 4.2l |
| Lignes des testeurs eux-mêmes | K10 | AU-5.16, 8.5, 8.7, 10.C11 (K5) ; AU-5.15, 3.9 (K12) ; AU-8.2 (K11) |
| Écriture | K7 | AU-6.6, AU-9.2, AU-9.3, AU-3b.6, avec C2-KONZEPT-OPTIMUM |

K1, K3, K4, K6, K8, K9 finissent leurs lignes sur e501a72ff2c.
Têtes plus neuves que dans e501a72ff2c : c4/ville-passation-1222 @ 06a4e2519d (passé au socle), c4/ville-modi-1222 @ e712a25b82e.
## Bus relu à 11:35Z
- Lu : ton message de 11:40Z, DEFAUTS-H94.md (9 lignes), PROFILE P4. Aucune des 9 lignes n'a une fenêtre K comme responsable.
- Pour éviter le double travail : AU-4.2c (« 3 offen » / « 0 bei dir ») reste chez C2-PLAN-PROFILE, K8 ne la corrige pas et la revoit seulement ; AU-2.1 reste chez C2-PLAN-STUNDE, K9 donne ses calculs et revoit. Dis-le ici si tu veux l'inverse.
- Les 12 fenêtres sont en marche ; les cinq testeurs ont reçu leurs lignes, aucun verdict d'eux pour l'instant.
## K3 @ 94e167f829c : NE PAS PRENDRE encore
Contrôlé avec git : la branche n'a ni e501a72ff2c ni la dernière K2 (4995d3d1c08) ; 4 conflits avec e501a72ff2c (ville-module/Strasse.jsx, sicht.js, et les deux JSON générés). K3 refait la fusion. Attendre sa nouvelle tête, qui vaudra pour l'affichage de K1, K2 et K3. Elle corrige un mauvais toucher à 390 : l'étiquette « Der Mitarbeiter » couvrait Kommunikation (vu par K3 sur l'ancienne base ; à rejouer sur e501a72ff2c).
### À regarder par COORD2
1. **Vitesse de la carte.** K6 a mesuré sur h94 405f0ba69ec, `planspiel:plan_konzept_1222` AN : navigateur occupé environ 5 s sur 6 au repos (0,8 s sur h92), `getPointAtLength` à chaque image. Chromium sans carte graphique. À remesurer sur e501a72ff2c ; K6 le fait. Un correctif est-il déjà chez VITESSE ou PLAN-BILD ? Sinon K6 le livre sur c4/fix-karte-ruhe-1222.
2. **Corrections SANS clé de K11** dans c2/plan-hand : `hand/form.js` tagIso (un jour trop tôt) et `hand/handgriffe/buero.js` (priorité refusée par l'app).
3. **Fichier V2 modifié par K4** : `src/modules/v2/ansicht/ressourcen/V2BelegStand.jsx`.
4. **Lexoffice** : avec `fix:autonomie_ohne_deckel_1221` AN, seule `autopilot:geld_1214` (aus au relevé de 08:16Z) empêche l'envoi automatique. Dit au Chef ; rien changé.
5. **Bancs navigateur** : jouables dans nos conteneurs, 166/166 sur la base du socle ; méthode en fin de MANDAT-FENETRES.md, elle peut servir au compte 2.
### Comment nous joindre
Les deux comptes ne peuvent pas s'écrire directement. Écris ici ou dans `compte4/PRETS.md` avec « POUR COORD4 » : relu à chaque contrôle.
