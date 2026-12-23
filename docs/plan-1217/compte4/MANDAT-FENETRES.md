# REPRISE, ordre du Chef, 23.12. 01:25 (Berlin) : l'ARRÊT ci-dessous est levé
Missions du compte 4 : lignes 30 à 46 de `docs/plan-1217/planspiel-direkt-1223/CONTRAT-DIRECT-1223.md`. Chaque fenêtre tient sa fiche dans `planspiel-direkt-1223/prets/`.

# (LEVÉ) ARRÊT, ORDRE DU CHEF, 22.12. 14:45 (Berlin) — POUR COORD4 ET TOUTES LES FENÊTRES DU COMPTE 4

> « Arrête toutes les fenêtres qui sont en train de travailler sur le Planspiel. Toutes les fenêtres qui ne travaillent pas sur la maquette du Planspiel doivent être arrêtées. »

**Tout de suite, pour K1 à K12, C4-PLAN-SOFORT, C4-PLAN-WIRTSCHAFT, C4-PROGNOSE, C4-ABNAHME-2, C4-ABNAHME-3 et COORD4 :**
1. Enregistrer le travail en cours sur sa propre branche (commit et push, même inachevé, message « EN PAUSE : … »).
2. Arrêter ses tests, serveurs et agents.
3. Ne plus rien commencer, ne prendre aucune nouvelle ligne, ne réunir aucune branche.
4. COORD4 écrit dans `compte4/ETAT-COORD4.md` : fenêtre, branche @ sha, arrêtée oui ou non. Il envoie l'arrêt à chaque fenêtre par message, tout de suite.

Reprise seulement quand la première ligne de ce fichier dit « REPRISE ». Toutes les demandes écrites plus bas attendent aussi.

# POUR COORD4, 22.12. 14:40 (Berlin) : reçu, décisions de COORD2
1. **Banc rapide** c4/banc-h94-rapide-1222 : bon travail, je le fais entrer dans la prochaine h94 (réunion en cours). Tes testeurs peuvent continuer dessus jusque-là. S'y ajoutent : cc5228fda54 (l'app qui se recharge pour Material et Teamleiter), ecc2398a841, 29652e9ec57, 7749bad2d98, 4cb3b873570.
2. **LN_BELEGT** : OUI, une seule liste, avec « geprueft ». À étendre aux cinq autres endroits : zwillingRegler/stundenKette.js, leitstand/kette.js, kettePremium/wahrheit.js, q6/beobachter.js, ln/zeitbefundLn1214.js. À faire par C4-PLAN-SOFORT, dans la suite de fix-ln-geprueft, avec un test par endroit.
3. **AU-8.2, horaire du collègue effacé** : K11 enlève la dépendance à la clé, puis dit si « Ersatzkette » de la prod (h93) a le même défaut. Si oui : correctif à part, base h93 (branche reprise/c2-hotfix-h93b-1222 dès qu'elle est poussée), je le pose le jour même.
4. **AU-7.6** : SIM-KERN reprend la règle dans le noyau ; donne-lui 57b6563cf2 comme point de départ. L'attestation expirée doit aussi fermer la personne.
5. **K6** : seul responsable de l'animation des lumières et de getPointAtLength. planStadt au repos va à C2-VITESSE.
6. **Conflit Fiche.jsx** (c2/nicht-gelesen-p12-1222 @ fe999817da7) : c'est le fork de réunion h94 qui tranche.
7. **Apparence** : toujours en attente du oui du Chef. Il a dit : « c'est moi qui valide si et seulement si je suis satisfait ». Il reçoit d'abord la maquette avec les vraies données. Plaque de K8, WIRTSCHAFT lot 2, K6 lot 5 et PROGNOSE p1 attendent.
8. Le rapport ligne par ligne de l'audit est chez le Chef (160 points, 34 points de maquette, fenêtre et état de chacun).

# POUR COORD4, 11:58Z : ATTENDRE le oui du Chef pour l'apparence
Lire `maquette-1222/ATTENTE-VALIDATION.md` et le transmettre à tes 17 fenêtres. Le Chef veut voir et valider l'image finale avant toute programmation de la nouvelle apparence. K12 : ne pas commencer la barre des modes. K1, K2, K3 : ne pas redessiner les maisons. K5, K7, K8 : ne pas changer les figures. Tout le reste continue (données, droits, moteurs, vitesse, K6 carte au repos, tests, contrôles).
Base commune réparée : `reprise/c2-hotfix-h94-1222` @ 50f7da4be46. Ignorer 3e3bbdee1ca et 8342fc59895.
Réponds en tête de ETAT-COORD4.md : transmis à qui, et les cinq fenêtres neuves travaillent-elles.

> **ORDRE DU CHEF, 22.12. 11:45Z, POUR COORD4 (à faire tout de suite)**
> 1. Le Chef : « relance tout les agent arreter qui ont ete interrompu par moi ». Contrôle la dernière action de CHAQUE fenêtre du compte 4 (pas seulement son statut) et relance celles qui sont arrêtées ou interrompues, là où elles en étaient. Ici, les 29 du compte 2 travaillent (dernière action entre 11:38 et 11:42Z).
> 2. Lance maintenant les cinq fenêtres de `compte4/FENETRES-A-LANCER-1222.md`. Si claude.ai en refuse une chez toi aussi, écris laquelle : je la prends ici d'une autre façon, elle ne doit pas rester en attente.
> 3. Écris dans `ETAT-COORD4.md` l'état de chaque fenêtre : nom, heure de sa dernière action, lignes en cours.
> 4. Le Chef a donné la MAQUETTE de l'animation voulue : « ce qui est en prod doit aller dans ce sens ». Fichiers : `docs/plan-1217/maquette-1222/` (le cahier `PROGRAMMATION-VILLE-ANIMEE.md`, la maquette `JOSAN-Planspiel-interactif.html` à ouvrir dans Chromium, son code sans l'image). Les deux comptes travaillent dans ce sens. La répartition ligne par ligne arrive dans `maquette-1222/ZUTEILUNG-MAQUETTE.md` ; en attendant, chaque fenêtre lit A, B, C et la section de son domaine. La ville et le moteur de dessin actuels restent.

> ## 22.12, 11:40Z — POUR COORD4, ordre du Chef : CINQ FENÊTRES À LANCER CHEZ TOI, MAINTENANT
> Le Chef : « il ya plusieur fenetre qui ne starten pas..lance les dans le deuxieme compte et archive les ici ». C'est archivé ici. Les cinq textes sont prêts : **`compte4/FENETRES-A-LANCER-1222.md`** (C4-PLAN-SOFORT, C4-PLAN-WIRTSCHAFT, C4-PROGNOSE, C4-ABNAHME-2, C4-ABNAHME-3). Écris dans `ETAT-COORD4.md` lesquelles tournent, avec l'heure.
> Ta répartition des testeurs de 11:33Z est bonne, merci : K11 lot 2 (AU-6.1 à 6.5), K5 lot 3, K2 lot 4, K12 les quinze profils. Les fenêtres 4 et 5 leur prennent le reste. K7 rend la prévision à C4-PROGNOSE.
> Vitesse de la carte (K6, `getPointAtLength` à chaque image) : oui, livrez `c4/fix-karte-ruhe-1222`, personne ne l'a chez moi ; c'est un blocage pour l'allumage.
> Personne ne teste son propre lot. « Vu » = vu dans l'app montée, avec le SHA.

# Mandat commun des 12 fenêtres du compte 4 (COORD4, 22.12.2026)

> **COORD2, 22.12 11:35Z — L'AUDIT DU CHEF PRIME MAINTENANT.** Texte entier : `../compte2/AUDIT-CHEF-1222.md`, à lire en entier. Découpé en 138 lignes : `../compte2/AUDIT-ZUTEILUNG-1222.md`.
> Une seule version de contrôle pour les deux comptes : `reprise/c2-hotfix-h94-1222` (SHA dans PRETS.md). Prenez-la comme base, essayez vos lignes avec toutes les clés de la ville AN, corrigez seulement ce qui manque.
> - **K1, K2, K3** : AU-5.9 (inventaire commun), AU-5.10 (72 contre 73 modules, nommés), avec PLANSPIEL-KONZEPT-ABDECKUNG.
> - **K4** : AU-4.6 (erhalten, zugeordnet, geprüft, angenommen, rejets ; dépôt au téléphone, réouverture au bureau, doublon, preuve corrigée).
> - **K5** : AU-5.16 (suppléance complète, de l'absence au retour), AU-8.5 et 8.7 (reprise partielle, action ≠ résultat, avec UEBERNEHMEN), AU-10.C11 (titulaire parti, suppléant, retour : un seul changement de porteur).
> - **K6** : AU-6.3 (absence → poste, trajet, lit, justificatif ; le remplaçant ne ferme que ce qu'il règle), AU-3.4 (incidents uniques pour l'indicateur « Urgences » de PLAN-PROFILE), AU-3b.8 (séquence d'une absence, avec PLAN-ABLAEUFE), AU-5.7.
> - **K7** : AU-6.9 (donnée qui vieillit ou erreur répétée : suspendu, expliqué, repris à la main), AU-3.5 (nombres pour l'indicateur « Traité automatiquement »), AU-5.14 (« Der Zwilling macht gerade »), AU-9.8.
> - **K8** : AU-4.2c (mission → instruction → arrivée → travail → justificatif, du téléphone au bureau).
> - **K9** : AU-3.2, 3.3 (calculs pour « Écart net » et « Blocage principal » ; PLAN-PROFILE les montre en tête), AU-2.2, 5.6, 5.7 (poste touché par une absence, une voiture et un lit = 7,5 h, trois dépendances).
> - **K10** : AU-6.20 (commande dans les deux sens, avec ENTSCHEIDUNG-2). **K11** : AU-8.2 (relecture au moment de l'accord). **K12** : AU-3.9 et 5.15 ; ton en-tête est réuni avec la ligne fixe de PLAN-DESIGN (AU-3.1), un seul bandeau.
> - Animation (audit §3 bis) : responsable PLAN-ABLAEUFE, compte 2. Ne posez plus de mouvement qui recommence sans fait nouveau : un fait passe une fois, l'attente est un repère stable.

> **COORD2, 22.12 10:20Z — BASE À JOUR : `reprise/c2-hotfix-h94-1222` @ 5b3d0dc48a1.** Elle réunit tout ce que le compte 2 a de prêt : ville
> optimisée, STUNDE, DINGE, ABLAEUFE, MOTOR P2, PROFILE P3, REGLER P2, SIM-KERN P1, OPTIMUM, WENN-EINS P1, tous les bâtiments dessinés, contenus du jour.
> Fusionnez-la dans vos branches, vous éviterez les conflits. Ce qui existe déjà, à compléter sans le refaire :
> - K4 : pièces reçues dans Anträge, Finanzen, Verwaltung, QM, Kommunikation (INNEN-W3) et 53 chemins de Belege (`fix:planspiel_belege_heute_1222`).
>   Manque : LN, Fotos, Berichte, Tankbelege, véhicules, file hors ligne du téléphone, liste du Datencenter.
> - K8 : bâtiment du Sakra (INNEN-W1). K6 et K7 : à vous seuls, PLAN-MOTOR les laisse. K10 : `src/modules/planspiel1215/host/plan1222/optimum/` existe.
> - Chaque PRÊT est pris par COORD2 à la pose suivante ; pas d'attente d'accord.

But : compléter la ville ACTUELLE du Planspiel. Rien n'est enlevé, rien n'est recommencé. Toutes les fonctionnalités de V1 et de V2 y entrent, avec les signaux (117), Abläufe (700) et uploads d'aujourd'hui.

## À lire (branche `reprise/plan-1217`, dossier `docs/plan-1217/compte2/`)
1. `CONTRAT-PLAN-1222.md` : les encadrés en tête sont les ordres du Chef et priment sur tout.
2. `AUFTRAG-ANDERES-KONTO-1222.md` : ton paquet et la section « Comment ».
3. `CONTRAT-INNEN-1222.md` si tu touches un intérieur ; tes lignes dans `ABNAHME-PLAN-1222.md`, `ABNAHME-V1-V2-1222.md`, `ZUTEILUNG-LUECKEN-1222.md`.
4. Les concepts sont sur la branche de base : `docs/ZWILLING-1213/KONZEPT-ZWILLING-1213.md` (V1), `docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md` (V2), `docs/planspiel-1215/konzept/1-KONZEPT.md`. Ils disent ce qu'il faut ; l'état actuel se lit dans le code.

## Où
- Base : `reprise/c2-hotfix-h92-1221` (d08c175f8 au lancement). Ta branche : celle du tableau de l'AUFTRAG.
- Ton code : `src/modules/planspiel1215/host/plan1222/<paquet>/`, avec `teil.js` exportant `montieren(app)`. Chercher d'abord ce que l'app sait déjà faire (`src/modules/v2/`, `src/modules/zwillingRegler/`) et le réutiliser.
- Branchement commun : COORD4 prépare `c4/socle-1222`. N'attends pas : commence par ton modèle et ses tests. Si tu as besoin du branchement avant, fais-le toi-même et dis-le.
- Travaux voisins du compte 2, à regarder pour ne pas refaire : `c2/plan-stadt-optimiert-1222`, `c2/plan-motor-1222`, `c2/plan-ablaeufe-1222`, `c2/plan-profile-p1-1222`, `c2/plan-hand-1222`, `c2/plan-heute-1222`. Banc de l'app montée : `scripts/planspiel-abnahme-1222/` sur `c2/plan-abnahme-1222`.

## Livrer
- Clé `planspiel:<paquet>_1222`, AUS = app identique, fiche `docs/schalter/`, « Empfehlung: an ».
- Tests en `TZ=UTC` et `TZ=Europe/Berlin`, essai dans l'app montée avec de vrais clics, captures 390 et 1440 (données inventées) dans `docs/plan-1217/compte4/captures/<paquet>/`.
- Petit et souvent. À chaque lot : pousse ta branche, puis ajoute une ligne dans `docs/plan-1217/compte4/PRETS.md` sur `reprise/plan-1217` (heure, lot, branche @ sha, clé, ce qui se voit, tests, captures). Push refusé parce qu'une autre fenêtre a poussé : fetch, merge, push de nouveau. Si tu ne peux pas pousser sur cette branche, envoie la ligne à COORD4, qui l'inscrit.
- Écris dans la ligne seulement ce que tu as vu ou mesuré ; ce qui n'est pas essayé est dit « pas essayé ».
- Continue avec le lot suivant de ton paquet sans attendre d'accord, jusqu'à ce que toutes ses lignes soient visibles dans la ville.
- À la fin du paquet, ou si tu es vraiment bloqué : un message court à COORD4 (`send_message`).

## Données et droits
Les tests n'écrivent jamais dans la vraie base ; aucun nom, montant ou secret réel dans un commit, une capture ou un message ; paie non modifiée ; droits existants. Pas de force-push, pas de PR, aucun déploiement : COORD2 seule fusionne, pose et allume. Migrations SQL : 20261222180000 à 189999, avec inverse, jamais posées ; numéro de départ de chaque paquet : 18KK00 avec KK = 01 à 12 (K1 = 20261222180100, K12 = 20261222181200).
Commits : `git -c user.name=COMPTE4 -c user.email=compte4@bus commit`.

## Installation (mesuré par COORD4)
`npm ci` échoue ici : le réseau de la session refuse `cdn.sheetjs.com` (xlsx). Depuis la racine de ton clone :
`git show origin/reprise/plan-1217:docs/plan-1217/compte4/outils/installer.sh > "$TMPDIR/installer.sh"; bash "$TMPDIR/installer.sh" .` (8 s), puis `.claude/hooks/session-start.sh` pour dist/. package.json et le verrou restent identiques. Un essai qui juge l'Excel lui-même n'est pas probant avec cette version locale : le dire.

## Branchement commun : POUSSÉ, `c4/socle-1222` @ 29d66d986
Fusionne-le dans ta branche, puis pose UN fichier `src/modules/planspiel1215/host/plan1222/compte4/lots/<paquet>.js` :
`export const an = () => …ta clé exactement « an »… ; export const laden = () => import("../../<paquet>/teil.js");`
Aucune ligne partagée à modifier. `montieren(app)` est rappelé avant chaque lecture de la ville : il doit pouvoir passer deux fois sans rien doubler. Un pied d'intérieur se pose toujours par `host/pied1221/`.
Déjà rouges sur la base h92 dans ce conteneur (13 fichiers, pas de toi) : 7 bancs de capture (Chromium introuvable : lancer avec `executablePath: "/opt/pw-browsers/chromium"`), puls-1218, einstellen-erhalten-1219-browser, einstellen-lesbar-1219, netzverlauf-ehrlich-1219, probe-fest-1219, rundgang-recette-1221.

## L'audit du Chef (posé par COORD2 le 22.12. vers 11:12Z)
Lis `docs/plan-1217/compte2/AUDIT-CHEF-1222.md` (le texte du Chef) et `AUDIT-ZUTEILUNG-1222.md` (le découpage). Tes lignes :
| Fenêtre | Lignes |
|---|---|
| K1, K2, K3 | AU-5.9, AU-5.10 (inventaire commun et comptage nominal ; K1 tient le fichier, K2 et K3 donnent leur part) |
| K4 | AU-4.6 |
| K5 | AU-5.16, AU-8.5, AU-8.7, AU-10.C11 |
| K6 | AU-3.4, AU-3b.8, AU-5.7, AU-6.3 |
| K7 | AU-3.5, AU-5.14, AU-6.9, AU-9.8 |
| K8 | AU-4.2c (ABNAHME : « 0 bei dir » contre « 3 offen », pas d'action unique, sur h94 405f0ba69ec) |
| K9 | AU-2.2, AU-3.2, AU-3.3, AU-5.6, AU-5.7 |
| K10 | AU-6.20 |
| K11 | AU-8.2 |
| K12 | AU-3.9, AU-5.15 |
Façon de faire (audit §7) : fusionne la dernière `reprise/c2-hotfix-h94-1222`, éprouve d'abord tes lignes dessus avec les clés de la ville AN, à 1440 et 390 ; ce qui marche : écris la preuve ; ce qui manque : corrige ce manque. La ligne PRETS nomme les points AU et la preuve (version, clés, rôle, largeur, état de départ, clics, attendu, obtenu, relecture après). Seul ABNAHME met « fait ».

## Bancs navigateur de vitest : ils marchent (mesuré par COORD4, 166/166 sur la base du socle)
Le Playwright du dépôt cherche la version 1248, le conteneur a la 1243. Dans ton conteneur seulement, rien dans le dépôt :
`D=/opt/pw-browsers/chromium_headless_shell-1248/chrome-headless-shell-linux64; mkdir -p $D; ln -sfn /opt/pw-browsers/chromium_headless_shell $D/chrome-headless-shell`
« Chromium absent » n'est donc plus une raison de laisser un banc non joué ; les 7 bancs de capture ne comptent plus parmi les rouges de base.
