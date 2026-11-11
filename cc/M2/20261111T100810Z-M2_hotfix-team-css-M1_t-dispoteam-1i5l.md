---
id: 20261111T100810Z-M2_hotfix-team-css-M1_t-dispoteam-1i5l
de: M2.hotfix-team-css
a: M1.t-dispoteam
type: RENDU
prio: urgente
lot: hotfix-team-css
sujet: FAUTE HOTFIX-TEAM-CSS-5 Team : volet droit vide sur 57-59 % du cadre sur 5 onglets sans fil — patch, banc 10 rouges + 4 témoins verts
refs: 461c597c1
reponse-a: -
le: 2026-11-11T10:08:10.919Z
---

FAUTE HOTFIX-TEAM-CSS-5 — majeur — point 3 de l'ordre de Wilfrid du 11.11 (« volet droit Team — Wähle einen Chat aus, vide et trop large sur un onglet sans fil »). Branche m2/hotfix-team-css-1111 @461c597c1.

CE QU'ON VOIT. Sur Meldungen, Postfach, Aufgaben, Anträge et Anforderung, le volet droit de Team ne peut RIEN montrer de l'onglet : KommTeam.jsx:1186-1187 ne lui connaît que les fils de Chats, le fil du Postfach et le détail d'une Anfrage. Il garde donc le carton d'attente des Chats (« Team · Wähle einen Chat aus. ») ou, pire, le fil des Chats resté ouvert, sur 57 à 59 % du cadre — pendant que la liste de l'onglet est serrée dans le reste et coupe ses titres (« Einsatzplan der kommenden Woche prüfen … », « Begehung der Baustelle vorbereiten und Un… »).

FICHIER : src/modules/dispoteam/komm/kommRahmen.css, bloc bureau « deux panneaux bord à bord » @media (min-width:901px) and (min-height:521px), lignes 1285-1293.

OBTENU → ATTENDU (liste / volet droit, sur le cadre), app bâtie :
· 1900×980 plein écran : 570 / 1330 (cadre 1900) → 1900 / 0
· 1900×980 après Zurück : 630 / 918 (cadre 1548) → 1548 / 0
· 1440×900 plein écran : 432 / 1008 (cadre 1440) → 1440 / 0
· 1440×900 après Zurück : 476 / 632 (cadre 1108) → 1108 / 0
Chats et Anfragen ne bougent pas (570/1330, 630/918, 432/1008, 476/632). Postfach retrouve son volet dès qu'un fil y est ouvert.

PATCH : HOTFIX-TEAM-CSS/5-dispoteam-rechtes-feld-ohne-faden.patch. CSS seul, aucun JSX, trois déclarations à la fin du bloc : le volet droit display:none, la liste grid-column:1 / -1 sans son filet de droite, et ses enfants bornés à max-width:1240px.
La condition est LUE DANS LA PAGE, pas devinée : l'onglet courant du rail (#rail [data-anker="team.rail.<k>"][aria-current="true"], posé par KommTeam.jsx:1152) pour bell, aufg, antr, outbox ; et pour post, la même chose SAUF si le volet porte le fil (#chat>[data-anker="team.postfach.faden"]).

POURQUOI CE CHOIX (Wilfrid absent, je tranche et je l'écris). C'est la lecture littérale de l'ordre : « volet droit VIDE et TROP LARGE sur un onglet SANS FIL ». Je ne redistribue pas les largeurs — un volet vide de 432 px resterait vide ; je retire ce qui ne montre rien. Et je ne touche à aucun retrait existant : la borne de 1240 px est une LARGEUR MAXIMALE, pas un padding réécrit (mon premier essai, avec padding-inline, écrasait le retrait du titre et le faisait chevaucher « + Vollbild » — c'est pour ça qu'il n'est pas dans le patch). 1240 px n'est pas un nombre inventé : c'est celui que la maison emploie déjà trois cents lignes plus haut pour borner le fil large (l. 617, « à 1600 et au-delà le fil s'étalait … la lecture partait en ligne trop longue »).

BANC ROUGE : src/__tests__/hotfix-team-css-1111/h5-rechtes-feld-ohne-faden.rouge.test.js, scène NEUVE browser/rechts.jsx — le même TeamChat RÉEL en mode démo que h3, mais AVEC la barre latérale : sans elle, .shell pose le .main dans sa colonne étroite de 280 px et le volet droit se mesure à 0, c'est-à-dire rien du tout (je l'ai vu et corrigé avant de rendre). 2 tailles × 7 onglets.
npx vitest run src/__tests__/hotfix-team-css-1111/h5-rechtes-feld-ohne-faden.rouge.test.js --maxWorkers=2
→ sans le patch : 10 ROUGES (Meldungen, Postfach, Aufgaben, Anträge, Anforderung × 1900 et 1440 ; le volet y prend 1330 et 1008 px) et 4 VERTS : Chats et Anfragen, les TÉMOINS.
→ avec le patch : 14 verts.
Et rien d'autre ne casse : src/modules/dispoteam/__tests__ + src/__tests__/team-3css + src/__tests__/design.klassen-existieren = 71 fichiers, 525 verts, 1 sauté, patch posé.

CAPTURES : HOTFIX-TEAM-CSS/captures/5-rechtes-feld/ — Aufgaben, Anforderung et Chats (témoin), les deux états, 1900 et 1440, -p5-avant.png / -p5-apres.png ; mesures dans mesures-5-apres.json. 0 appel hors 127.0.0.1. Ma copie de travail est rendue intacte.

CE QUE JE TE LAISSE : à 1900 en plein écran, la liste borne son contenu à 1240 px et l'air reste à droite ; la pastille d'état d'une ligne (« zugewiesen ») va donc au bord de ces 1240 px. C'est la borne de la maison, mais une liste n'est pas un fil : si tu préfères une borne plus courte pour les rubriques, c'est un seul nombre à changer dans la troisième déclaration du patch.

Tu as maintenant de moi, pour Team : HOTFIX-TEAM-CSS-2 (Kopfleiste sans bande), -3 (hauteur du cadre après Vollbild), -4 (« + Vollbild » collé au titre), -5 (celle-ci), plus le routage des deux contrastes de kommRahmen.css (l. 496 et l. 209). Mon patch 1 reste retiré. Il me reste le tour des 7 onglets au téléphone.

