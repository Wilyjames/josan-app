# PATCHS-APPJSX — index d'A.u-prep2 (parcours 051–100 + Vidéo)

Base lue : `origin/claude/coord-trains-27-28-pamhni` 2a8b95bc09 · porteur : `origin/a/u-app1-1111` 7db2904223.
App.jsx n'est PAS touché sur cette branche. Bancs : `src/__tests__/u-prep2-1111/` (`UPREP2_APP=<fichier>` = l'App.jsx jugée).

## Prêts

| faute | lignes App.jsx (base = app1) | état | banc (rouge base / rouge app1 / vert base corrigée / vert app1 corrigée) |
|---|---|---|---|
| P100-12 | 4804, 4958, 5619 | prêt | p100-12-suche-person-ein-verlaufseintrag.rouge.test.js — 1 / 1 / 0 / 0 |
| P100-13 | 3601, 3608 | prêt | p100-13-passwort-fenster-escape.rouge.test.js — 1 / 1 / 0 / 0 |
| VIDEO-28 | 20775 | prêt | video-28-push-frage-nicht-gefahr.rouge.test.js — 1 / 1 / 0 / 0 |
| P049-F2 (026–050, zone Lot C) | 18973 | prêt | p049-f2-ziel-stunden-komma.rouge.test.js — 1 / 1 / 0 / 0 |
| P036-F1, part App (zone Lot C ; l'autre moitié est einsatzsteuerung/logic.js:894, 1228) | 10992 | prêt | p036-f1-nicht-moeglich-sagt-motiv.rouge.test.js — 1 / 1 / 0 / 0 |
| P028-1-RESTE (3e porte gehZu, reste d'une faute dite corrigée par 07ed8e405a) | 11217 | prêt | p028-1-frage-an-josan-tuer-antwortet.rouge.test.js — 1 / 1 / 0 / 0 |

Lot 2 : lignes relevées sur a/u-app1-1111 **0d6154d05** (texte identique au train) ; NON re-vérifiées contre une tête plus récente du porteur.
Outils : `PATCHS-APPJSX/outils/patchs.json` (les 9 remplacements, AVANT/APRÈS exacts) et `appliquer.py <source> <copie> patchs.json [faute…]` (fabrique une copie corrigée hors dépôt ; refuse si l'AVANT ne se trouve pas une fois).

## Reçues, NON traitées (à la relève)

| faute | lignes | consigne du chef |
|---|---|---|
| P074, part App (MatTeamMsg, Tages-Nachricht Material par le QM) | 15361 | garde `kannMaterial` DERRIÈRE interrupteur AUS (`read_from["<nom>"]="ein"`), fiche docs/schalter/<nom>.md dans le patch ; import `readFromKarte` : zone Lot C (l.36) ou alias `kastenKarte` d'A.u-app2 (l.601) s'il est posé. PRIORITAIRE. Annule mon classement « décision, pas une faute » plus bas. |
| P059-6 (Stundenlöhne, « ⏳ wird gesendet ») | 14141 (+ 619, 14185, 14195) | texte : bus `voir --id 20261111T035347Z-M1_lot-k-A-y3ja` ; part hors App.jsx sur origin/a/lot-k-paie-reste-1111 ; zone Lot C ; prouver qu'aucun calcul de paie ne change |
| Vidéo hors App.jsx | — | INFO à M1.r17b pour savoir quels propriétaires ont reçu ; sinon RENDU « FAUTE » à chacun ; CSS à A.u-styles-prep. Non fait. |

## Relecture 026–050 (étape 2) — état

Vérifié : les 74 bancs `lot-c-app-1111` rejoués sur a/u-app1-1111 0d6154d05 → code 0 (252 tests). Les bancs rouges des parcours 026–050 rejoués sur la même tête : 72 fichiers rouges sur 84, presque tous sur des modules, la lib ou faute de build navigateur ; `konto-speichern…` et `lupe-findet-papierkorb…` (050) ne sont rouges que parce que leur harnais ignore `normTel` / `menueZentrale` (la correction du Lot C est là).
Restent à instruire dans 026–050 : P032-3 (5726/6140 — dépend d'un export neuf du module ln, `LN_REGEL_REITER`), P032-4 (appels `computeWeek` / `lnTagGedeckt`, dépend de lib/woche.js), P047-F5 (= P025-F4, 4334), P031-F5 (18001, à relire), P034-02 et P042-1/2 (causes hors App.jsx, à confirmer), P028-3 (lib/fehlerKlartext.js : pas App.jsx).

## En cours / à instruire

Rien.

## Écartées (une ligne par faute dont la cause nomme App.jsx)

| faute | lignes | raison |
|---|---|---|
| VIDEO-8 (Team › Für dich › Gesendet ouvre l'ancien écran Anträge) | hôte 20012 | la cause est `src/modules/maTeamB1/TeamMaB1.jsx:147` (`einreichen({ tab: "antr" })` : le module demande lui-même l'onglet Anträge ; l'hôte App.jsx:20012 fait ce qu'on lui demande) — module maTeamB1 (M1.t-mateam), Vidéo routée par M1.r17b |
| P060-F4 | 17774-17776 | couverte par le Lot C bc80105a44 (050-F1 / P020-F8 : « Gespeichert » attend le verdict) — lu sur app1 l.17776 |
| P060-F5 | 17775 | = F-080-6, file du Lot C (mineurs, :17774) → A.u-app1 ; part « tel » déjà corrigée bc80105a44 (P070-08) |
| P060-F6, P071 « Link kopieren », F-080-5, P091-5, P100-01, P070-02 | 4961 | décision n°31 : INCHANGÉ |
| P071-1, P071-3, P071-4 | 6233, 5683, 6348 | Lot C d335c6b8e4, 103f4a6a71, 5f187e8ae6 |
| P073-F5/F6/F7 | 15291, 15324, 15127 | Lot C 5f85edb699 |
| P074-F2 | 15754 | Lot C ce1f6fef6e |
| P074 (Tages-Nachricht du QM, libellé « bearbeiten ») | 15361, 15733 | conforme à la matrice / libellé tenu par un banc : décisions, pas des fautes |
| 075-2 | 13146, 13599 | file du Lot C → A.u-app1 |
| 075-3 | 13504, 13314 | file du Lot C (à vérifier contre 5643109239) → A.u-app1 |
| 075-4 / F-080-7 | 5683 | file du Lot C → A.u-app1 |
| P076-F1, 046-2, 086-1 | 4524-4574 | Lot C feb977957b |
| P076-F3 | 6072 | Lot C 9844550263 |
| P077-1 | 13024 | Lot C 083aa148f1 |
| P078-F1/F2, F3, F4, F5 | 13848…, 16856, 13933, 12619 | Lot C 9acb9cc02e, 0d421d1ae6, e1ac8141df, 9d12d2f524 |
| P079-01, P079-02 | 19303, 19491/19493 | Lot C b0569bdd68 + 9a26aa6b33 |
| F-080-6 | 17774-17776 | file du Lot C → A.u-app1 |
| P081-1 | 9858 | Lot C d63e61ac0c |
| P081-D1 (« Kein Material nötig » grisé) | 10058 | élargirait un droit que le serveur ne donne pas (`plan_spalten_rechte`) : décision, pas un patch |
| P082-2 | 10235 … | Lot C 76939c4b0e |
| P083-F1 (part App) | 5977, 6172 | Lot C 07ed8e405a |
| P087-F6 | NotificationBell | faute d'A.u-app2 |
| P091-4 / P061-2 | 10231 | Lot C b58cf86fc7 |
| P061-3 | 6352-6353 | Lot C b9b92af9f9 |
| P094-02 | 15849/15851/15860 | file du Lot C → A.u-app1 |
| P095-F1, F2, F3, F4, F6 | 13485…, 13454…, 13595/13614, 13362/13457, 5216 | Lot C ca80a9bc2a, 5643109239, 9965a220de, d53555c3dc, 9ac12b3fd2 |
| P098-2, P098-3, P056-1/3/4/5 | 13854-13926 | file du Lot C → A.u-app1 |
| P099-04 | 19021 | file du Lot C → A.u-app1 |
| P100-11 / 050-F2 | 3606 | Lot C 20083c8a36 |
| P053-5, P055-F1, P055-F3, P055-F6, P057-1, P057-2, P059-3/4, P067-2/3 | divers | file du Lot C → A.u-app1 |
| P067-1 | 4124 (redirection voulue, ordre du 08.11) | la cause est KommTeam.jsx:933 (BLOQUANT P047-F1, dispoteam), pas App.jsx |
| P070-06 / P070-08 / P070-10 | 5603, 17775 | Lot C f103c67cd0, bc80105a44 |
| P059-1, P067-6 | — | refusées (REPRISE §6) |
| 090 | — | parcours à refaire (M1.r32) : sauté |

## Vidéo — défauts dont la cause n'est PAS dans App.jsx (rien à préparer ici)

n°1 (`chat/components/MaChatSchichten.jsx`) · n°7, 9 (`maTeamB1/TeamFuerDich.jsx`) · n°11 (`kraftstoff/components/KraftstoffAnfrage.jsx`) · n°12 (`kraftstoff/logic.js`) · n°14 (`material/baustellenQrLogik.js`, `material/logic.js`) · n°16 (`material/components/MaterialMaBereich.jsx`) · n°18, 19 (`maHeute/aufgabenQuellen.js`) · n°20 (`ma-design/heuteBasis.js`) · n°24 (`lib/aktionen.js` « fällig in … Tag(en) ») · n°27 (`projekte/components/Checkliste.jsx`, `dateien/components/DokumentAnsicht.jsx`) · n°2 (nouveau Team `maTeamB1` ; le montage App.jsx:21430 ne sert que l'ancien écran, derrière `teamAlt()`) · n°26 (`ma-einreichen/MaC2Antrag.jsx`, `MQ_EINR.antrag` = true) · n°30 (`src/AuthGate.jsx:1172`) · n°29 (chargement paresseux de l'écran, pas une ligne fautive) · n°3, 6, 10, 13, 21, 25 : monde de démo. Mise en page (n°4, 5, 15, 17, 22, 23) : écrans des modules MA / Material et CSS, aucune ligne d'App.jsx nommée — routés par M1.r17b.

Parcours sans aucune faute dans App.jsx : 052, 058, 062–066, 069, 072, 084, 085, 088, 089, 092, 093, 096, 097.
