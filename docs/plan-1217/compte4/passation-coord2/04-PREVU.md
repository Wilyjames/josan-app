# 04 · Ce que j'allais faire, dans l'ordre — État du 24.12.2026, 07:41

Règle du Chef : un lot prêt part tout de suite, seul. Un essai rouge devient le lot suivant, il ne retient pas les autres.

## 1. Les lots prêts (entrent sans conflit sur b57acb64781, aucune migration)
| Ordre | sha | Branche | Ce que le Chef verra |
|---|---|---|---|
| 1 | e23292700f3 | c4/planungsassistent-oben-1224 | le Planungsassistent ouvert, en haut du Wochenplan. **Il l'a demandé le 20.12. et de nouveau ce matin.** Éteindre `seite:ein_block_1224` avec ce lot |
| 2 | 3fe82951632 | c4/lexoffice-zuschneiden-1224 | Tankbeleg : rogner jusqu'à l'envoi ; l'écran ne dit plus « Kein Schlüssel ». Sa question, passe devant le reste |
| 3 | 01beac38482 | c4/listen-schatten-1224 | longues listes, ombre du bas sans animation |
| 4 | 534ebbaf9db | c4/h98-lohn-kette-1224 | deux fichiers de plus sur la paie déjà en ligne |
| 5 | 6dd19e09d4d | c4/h98-listen-telefon-1224 | Qualitäts-Cockpit au téléphone sans texte coupé, Anträge plus rapides |
| 6 | 8e4372f40db | c4/h98-paie-alles-1224 | Dokumente : une décision prise pendant une panne arrive une fois |

## 2. Le lot « règles enlevées » à finir : 03, § 3 A.

## 3. Les autres minimums inventés, trouvés ce matin (même ordre : « Toutes les règles doivent être enlevées urgemment »)
App : `zwillingRegler/q2rest/schwellenVorschlag.js` (MIN_STICHPROBE 8, MIN_WOCHEN 4) ; `q6/wirkung.js` MIN_WOCHEN 4, `q6Korrelation.js` ; `q6/beobachter.js` 8 ; `tagesbericht/zwillingLernen.js` LERN_MIN_FAELLE 5 (et `zwillingLernenKomplett.js`, `LernKarte.jsx`, `wasWaereKomplett.js`) ; `v2/gedaechtnis/lektion.js` 5 et `voreinstellung.js` minPaare ; `ville-autopilot/aufstieg.js` 10 et 30 ; `ville-prognose/modell.js` 5 ; `zwillingRegler/verhalten/lnZwilling.js` 3 ; `einsatzsteuerung/logic.js` SYSTEMATIK_MIN_PROBEN 5 ; `lib/erfahrung/statistik.js` 3 ; `lib/assistent/anomalien.js` 5.
Serveur : « Noch zu wenig gemessener Verlauf » (23P01) dans `zwilling_autonomie_setzen`, `zwilling_stufe5_setzen`, `zwilling_autonomie_folgt_bereich` : l'historique est demandé par le concept (V1, chapitre 14), les nombres 10 et 30 sont de nous ; `zwilling_vorausblick_fakten` (5 à 26 semaines).
À garder : un départ ou un engagement de ressources attend le « Ja » d'une personne (c'est dans l'audit du Chef).

## 4. Les lots du compte 4 qui finissent (état lu à 07:18, comparé à h106 ; à relire)
| sha | Branche | Conflits | À savoir |
|---|---|---|---|
| e0e1e051a4e | c4/h98-lohn-entscheidungen-1223 | 0 | un cas, une décision |
| ebe26952c28 | c4/h98-erste-oeffnung-app-1224 | 0 | clé `planspiel:vorbereiten_1224` déjà an |
| 88aa352ed87 | c4/projekte-panne-1224 | 0 | à confirmer |
| 393647bfd12 | c4/josan-neu-qm-1224 | 0 | contient lnb, projektmanager et sept autres |
| 722559483c1 | c4/h98-typ-unbekannt-1224 | 0 | change 20261224000400 en place alors qu'elle est posée : rejouer les fonctions dans les deux bases |
| 15bc47c687c | c4/h98-krank-gearbeitet-1224 | 2 fichiers générés | avec la clé `lohn:krank_tag_antwort_1224` ; 600 mois comparés, 0 centime d'écart sans réponse |
| 2a5d309a21e | c4/cles-avis-1224 | fichenIndex.json | bouge encore |
| 626af639c0c | c4/h98-zahl-fertig-1224 | 2 | prêt |
| 59fcb649b32 | c4/h98-eine-zahl-1224 | 4 | prêt |
| 7065af8b6c0 | c4/h98-josan-tag-1224 | 3 | prêt |
| 5ed5b65b83d | c4/seite-app-1223 | 3 | migration 20261224000700 à poser (000600 l'est) |
| 020280a3279 | c4/h98-schnell-3-1224 | 1 | migrations 20261224001200, 001400, 001500, 001600 : vitesse, aucun droit |

## 5. Clés à allumer, avec leur lot
- `vernetzung:wirkung_lohn_1217` : la paie avec le jumeau est en ligne depuis 07:30. Ordre et cinq niveaux dans `prets/Z4-NIVEAUX.md` ; c'est l'administrateur qui les pose dans l'app, pas nous en base.
- `lohn:krank_tag_antwort_1224` avec son lot. `lohn:vertrag_anteilig_1223` : avant la clôture de janvier, jamais sur un mois fermé.
- `sicherung:ohne_dateien_1223` et `dateien:zeiger_1223` : seulement quand la copie des fichiers existe.

## 6. Contrôles que je devais encore jouer
1. Registre, `TETE`, `PROD-SHA` (05, § 2).
2. Le tour des 67 pages en staging (`outils/tmp/tour.sh`) sur la version du jour ; le regard en production au téléphone (seules Lage et Dokumente ont été vraiment mesurées ce matin).
3. Les essais c.021 à c.036 de h104 et la suite complète sur la version du jour.
4. Lectures promises au compte 4, lecture seule : `SRV2-SCHNELL-rien-perdu.sql` (les LN préparés des quatre projets, **le Chef les cherche**), puis `SRV2-SCHNELL-sonde-teile.sql` ; deuxième lecture de `SRV3-GRUND-lecture.sql` (la première : 06:33:40) ; requête 3 de `SRV2-SCHNELL-lectures-2.sql` deux fois à une heure d'écart ; `P1-montants-lecture.sql` ; les cinq du bas de `COMPTE-RESTES-1224.md` ; `LECTURES-COORD2-1224.md`.
5. La liste des clés allumées depuis le 20.12. avec leur heure (demandée par COORD4 à 07:19) : `prets/COMPTE-CLES-1224.tsv` et les fichiers `outils/clefs/` donnent les groupes et les heures à partir du 23.12.

## 7. Les demandes du Chef encore ouvertes (numéros de ma liste de tâches)
12 paramètres standard · 15 réception complète de la ville · 26 app_config illisible (503) · 27, 50 vitesse, barre de gauche · 28, 29, 51 première page de la ville qui aide vraiment, au téléphone, neuf moteurs visibles · 32 Zwilling, Smart et Josan, app entière · 33, 69 rien d'oublié · 34 à 38 audit revue 05 · 40 app du Mitarbeiter · 43 « An 263 Stellen geht es nicht weiter » · 44 paramètres bien réglés · 48 menus premium · 49 sans Sperre, aucun blocage · 52 tous les profils lisent la ville · 53, 76 un lot, une pose, tout le compte 4 en production · 59 CSS partout · 63 Quality Manager · 66 corrections des audits · 68 tout ce qui est prêt en production · 74 pages trop longues au téléphone · 77 règles à enlever · 78 Tankbelege vers Lexoffice.
Restes chez le compte 4 : une personne malade compte encore « bestätigt » ; le Mitarbeiter ne peut pas répondre à une Rückfrage ; « · von das Büro » dans le Verlauf ; cartes en haut d'Anträge et de Stundenlöhne ; aucune Baustelle n'a d'adresse, aucun lit, aucun prix ; `dateien_file` = storage (staging d'abord) ; retirer 20261223150700 du staging.

## 8. À dire au Chef un jour, en une phrase, sans question
- La copie de sécurité en dehors de la base n'est branchée nulle part, et la sauvegarde de nuit ne copie pas les fichiers des photos (15 minutes chez Cloudflare, payant).
- Les adresses des Fahrgemeinschaften partent vers des services de cartes publics, une seule fois par adresse.
- « Passwort vergessen » demande un réglage chez l'hébergeur du mail (`P6-PAGE-CHEF-MAILS.md`).

## 9. Rendez-vous
| Quand | Quoi |
|---|---|
| tous les jours, 06:41 | tâche programmée « Rapport de nuit de l'autopilote » (`trig_018Utms7tR36FoquQEp9xei2`), dans une ancienne fenêtre du compte 2, lecture seule. Elle ne passe pas au compte 4 : à recréer là-bas si le Chef la veut encore. Texte : lire les traces de l'autopilote de la nuit, vérifier que `autopilot:geld_1214` est aus et que rien n'est parti à Lexoffice, rapport court en français sans nom ni montant |
| lundi 28.12., 08:00 | premier envoi du serveur de mail à regarder (rien ne part vers une vraie personne sans un « Ja ») |
| avant le 01.01.2027 | papiers qui échoient à la fin de l'année : 5 personnes « nicht planbar » aujourd'hui, 48 au 01.01. (seulement si la Sperre est activée) |
| clôture de janvier | `lohn:vertrag_anteilig_1223` |
Mes six rappels « Prompt de reprise COORD2 » sont éteints depuis le 22.12.
