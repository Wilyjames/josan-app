# Les concepts donnés par le propriétaire le 30.09 à la fenêtre 1, et ce qu'ils sont devenus

Question de le propriétaire (01.10, vers 04h50) : « cite moi tous les concepts que je t'ai donnés sur cette fenêtre ». Dans l'ordre où ils ont été donnés. Règle qui s'applique à tous : les versions 1 font foi (Wortlaut 274) ; avant d'appliquer un concept, le propriétaire le lit en entier dans la fenêtre.

| # | Concept | Comment il a été donné | Fichier qui fait foi | État au 01.10 |
|---|---|---|---|---|
| 1 | LN digital et signature (Wortlaut 263) | Décrit en texte (le LN-Manager corrige le LN préparé, l'envoie à la Sakra ou à qui de droit, le Bauüberwacher signe au n° 12 sur les trois types de LN, la Sakra signe seulement sur l'InfraGO à la zone « Sachlich richtig durch SAKRA » de la capture, PDF signé téléchargeable et retourné au manager, le papier reste), capture enregistrée dans `docs/AUTOPILOT/PHASE-L/LN-infrago-zone-sakra-30-09.png` ; puis le chemin du fichier enrichi par une autre fenêtre : « lis et exécute le concept pour la signature des Leistungsnachweise » | `docs/KONZEPT-LN-DIGITAL-SIGNATUR-2026-09-30.md` (version 1, figée en 92a2d995) | Palier 1 livré : L2 (le manager corrige cellule par cellule, retour au manager) et M1 (la Sakra ouvre et signe depuis sa Mappe), en ligne depuis le 01.10 ; palier 2 = mission L4 écrite, jamais lancée ; L5 (mode client protégé) et palier 4 (hors ligne) à écrire |
| 2 | Leistungsnachweis-Postfach (Wortlaut 266) | « sort un concept pour ce nouveau module », puis « non pas seulement par Kalenderwoche… pro Tag, pro Woche, pro Monat ou pro Jahr », puis « complètement lié au Baustellen-Postfach… si le Zuordnung est fait dans l'un des deux modules, le Sortierung se fait automatiquement dans l'autre » ; puis le chemin du fichier enrichi : « lis et exécute » | `docs/KONZEPT-LEISTUNGSNACHWEIS-POSTFACH-2026-09-30.md` (version 1, figée en 92a2d995) | L3 en cours : paliers 1 et 2 commités, écran et banc de rendu en cours, agent coupé (WIP 51a21547), mission de reprise écrite |
| 3 | La lettre de la DB du 29.09 (Vergabesperre, déclaration due le 13.10.2026) | Le PDF `260929_DB_Aufforderung_Verpflichtung_Josan.pdf` : « réfléchis au maximum dans quelle mesure l'app peut couvrir et répondre à tous ces points, propose-moi les réformes nécessaires » | `docs/KONZEPT-DB-VERPFLICHTUNGSERKLAERUNG-2026-09-30.md` (R1 à R17, phases G, H, I) | Concept écrit ; R16 (Nachweis-Paket) commencé par K0 ; phases G et H à exécuter (mission S5 : Audit-Probe, registre des non-conformités R13, Nachweis-Paket) ; texte de la déclaration à proposer ; l'ordre de la phase G et la date du Cockpit sont des décisions de le propriétaire |
| 4 | Le Datencenter source unique (Wortlaut 267) | « optimise également le datacenter de l'app, qui est la source de tous les documents de toutes les Abteilungen… chaque autre Abteilung pointe juste leur Zeiger… mieux programmé, mieux optimisé, modernisé, très très intelligent » | `docs/KONZEPT-DATENCENTER-2026-09-30.md` (version 3 de la fenêtre « Datencenter-Konzept Anpassung », que le propriétaire a fait exécuter : « ok execute ») | K0 livré et en ligne (lecteur pur `dokumentLeser`, empreinte SHA-256, première forme du Nachweis-Paket) ; K1 à K3 à construire ; bouton « Nachweis-Paket » dans l'AKTE annoncé par la fenêtre 3 |
| 5 | L'app smart, Mitdenken (Wortlaut 268) | « l'app entière doit être rendue smart… mitdenken… prévoir, réfléchir, proposer de façon proactive, prévenir… oriente l'application dans ce sens » ; puis « ok donne-moi les 3 concepts », « le 3 est bien mais peut être encore mieux et pousser à une autre dimension », « c'est trop top je garde les 7, mais ajoute d'autres » | `docs/KONZEPT-SMART-MITDENKEN-2026-09-30.md` (dix-sept dimensions : les sept gardées, les dix ajoutées sur ordre) | Concept écrit ; vagues 1 à 10 à lancer ; décision ouverte : garder les dix-sept ou revenir aux sept |
| 6 | Josan, une entreprise vivante | Le chemin du fichier (écrit par une autre fenêtre) : « optimise également ce concept », puis « adapte-le par rapport à l'app et ce qui se fait » | `docs/KONZEPT-JOSAN-ENTREPRISE-VIVANTE-2026-09-30.md` (version 1, rétablie en 138839bd ; la version 2 de la fenêtre 1 est refusée, Wortlaut 274) | Missions S1 (obligations et couverture, §4 §5), S2 (Vorschau, §8), S3 (chaînes, §10), S4 (Kompass, §9), S5 (§7, §12), S6 (§11), S7 (§8), S8 (§11) écrites ; aucune lancée |
| 7 | Les sept dimensions, concept concret | Le chemin du fichier (écrit par une autre fenêtre) : « voici un autre concept à adapter et verbessern » | `docs/KONZEPT-SMART-MITDENKEN-CONCRET-FR-2026-09-30.md` (version 1, rétablie en 138839bd ; version 2 refusée) | Missions S2 (§2), S3 (§6), S4 (§5), S5 (§7), S6 (§4), S7 (§1), S8 (§3) écrites sur ses scènes ; les trois premiers parcours du concept = S3, S2 et le parcours LN (L2, L3, L4, M1) |

## L'ordre d'exécution (Wortlaut 276 : « dans le dossier de reprise tous ces concepts doivent être exécutés »)

Chaque concept a ses missions jusqu'à son dernier palier ; le script `workflows/workflow-reprise-01-10.js` les lance par vagues de deux agents, dans cet ordre. Après chaque vague : fusion par la fenêtre 1, bancs et instruments, chaîne, déploiement des deux mondes (265).

| Vague | Missions | Concepts couverts |
|---|---|---|
| A | L3 (reprise) + L4 | Postfach paliers 1 et 2 ; LN digital palier 2 |
| B | I1 + I2 (reprises) | les hôtes d'App.jsx des updates 10, 11, 12, 16 (concept de professionnalisation) |
| C | S1 + S2 | entreprise vivante §4 §5 (obligations et couverture) ; sept dimensions §2 (Vorschau) |
| D | S3 + S4 | sept dimensions §6 (chaîne absence) et §5 (Kompass) |
| E | S5 + S6 | sept dimensions §7 (Audit-Probe, Nachweis-Paket ; DB R13, R16) et §4 (leçons) |
| F | S7 + S8 | sept dimensions §1 (Machbarkeit prüfen) et §3 (Faktenraum) |
| G | L5 + L3b | LN digital §3.5 (mode client) ; Postfach §7 à §13 |
| H | K1 + G1 | Datencenter v3 phase K1 ; lettre DB : déclaration du 13.10 et phase G |
| I | L6 + S9 | LN digital palier 4 (hors ligne) ; smart dimensions 8 et 14 |
| J | S10 + S11 | smart dimensions 9, 10, 12 et 11, 13 |
| K | S12 | smart dimensions 15, 16, 17 |
| ensuite | K2, K3 (sur le rapport de K1), G2… (sur le rapport de G1), les vagues 1 à 10 du concept smart déjà couvertes par S1 à S12 se vérifient sur staging | Datencenter ; DB ; smart |

Ce qui n'entre dans aucune vague parce que c'est une décision de le propriétaire : la frontière des données de l'assistant (modèle externe, hébergé, aucun), la voix, le consentement et la durée de la position, les connexions externes nouvelles, le profil Qualitätsmanager, les durées de conservation, les horizons par défaut : liste dans `docs/AUTOPILOT/ENTSCHEIDUNGEN-OFFEN-30-09.md`.

## Deux concepts passés par la fenêtre 1 sans lui avoir été donnés par le propriétaire

| Concept | Fenêtre | Fichier | État |
|---|---|---|---|
| Unterkunft et Tankgeld (clauses 269, 271, 272, 273) | fenêtre 2 | `docs/KONZEPT-UNTERKUNFT-TANKGELD-2026-09-30.md` et `…-ABGLEICH.md` | exécuté par la fenêtre 2, fusionné par la fenêtre 1, en ligne ; WIP 15c37d97 à vérifier |
| Profil Qualitätsmanager | fenêtre 5 | `docs/KONZEPT-QUALITAETSMANAGER-2026-09-30.md` | concept écrit, commité tel quel ; création du profil = décision de le propriétaire |

## Antérieur à cette fenêtre, et toujours le cadre du travail

`docs/KONZEPT-PROFESSIONALISIERUNG-2026-09-28.md` (accepté le 28.09, clauses 218 à 220, phases A à F) : c'est le plan de travail que la boucle exécute ; son état est dans `FAIT-ETAT-DES-LIEUX.md` §3 et `UPDATES-18-ETAT.md`.
