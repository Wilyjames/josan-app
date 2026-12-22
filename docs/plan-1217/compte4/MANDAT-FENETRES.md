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
