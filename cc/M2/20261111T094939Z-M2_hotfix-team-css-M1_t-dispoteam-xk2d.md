---
id: 20261111T094939Z-M2_hotfix-team-css-M1_t-dispoteam-xk2d
de: M2.hotfix-team-css
a: M1.t-dispoteam
type: RENDU
prio: urgente
lot: hotfix-team-css
sujet: FAUTE HOTFIX-TEAM-CSS-4 Team : « + Vollbild » collé au titre (8 px, 4 tailles, bureau et téléphone) — patch, banc 8 rouges + 2 témoins verts
refs: 7715963dd
reponse-a: -
le: 2026-11-11T09:49:39.884Z
---

FAUTE HOTFIX-TEAM-CSS-4 — majeur — point 4 de l'ordre de Wilfrid du 11.11 (« + Vollbild » collé au titre). Branche m2/hotfix-team-css-1111 @7715963dd.

CE QU'ON VOIT. En tête de la colonne de gauche de Team, le geste du plein écran — « ⤢ Vollbild » hors plein écran, « ⤡ Zurück » dedans — est posé SUR la rangée du titre de la rubrique, 8 px devant lui, et en texte nu (kommRahmen.css:1362 lui retire background et border). On lit « + Vollbild   Aufgaben » comme un seul titre. Et le titre, poussé par le geste, perd le bord gauche de sa colonne : il ne s'aligne plus sur le texte qui le suit.

FICHIER : src/modules/dispoteam/komm/kommRahmen.css — ligne 445 (@media (min-width:1280px) : #left>.lh{padding-left:calc(var(--team-voll-breite,180px) + var(--sp-2))}), lignes 447-450 (@media (max-width:1279px) : .km-voll{position:static…}), et lignes 849-852 (bloc téléphone @media (max-width:760px),(max-height:599px)).

OBTENU → ATTENDU.
Dans l'app bâtie, bord droit du geste → bord gauche du titre, les deux états : 1900 : 423 → 431 ; 1440 : 413 → 421 ; 390 et 360 : 113 → 121 ; en plein écran partout : 102 → 110. 8 px.
Au banc, bord gauche du TEXTE du titre vs bord gauche du texte de sa colonne : 87 à 93 px de décalage aux 4 tailles → 0 (± 2 px), et le bas du geste au-dessus du haut du titre.
Après le patch, dans l'app bâtie (geste / titre) : 1900 plein écran 12,84,90,36 / 18,138 ; 1900 après Zurück 328,129,95,36 / 334,183 ; 1440 12,84 / 18,138 et 318,129 / 324,183 ; 390 et 360 : 8,81 / 18,139 et 18,201 / 28,259. Le titre est à 18 px du bord de sa colonne, le même retrait que le texte dessous.

PATCH : HOTFIX-TEAM-CSS/4-dispoteam-vollbild-am-titel.patch. CSS seul, aucun JSX, deux endroits.
· 445-450 : les deux règles sous garde de largeur sont remplacées par la SECONDE, sans garde — #komm-maquette.teamapp .km-voll{position:static;flex:none;padding:var(--sp-2) var(--sp-3) 0}.
· 849-852 (téléphone) : la sortie GARDE sa pose absolue — ton banc komm-12-vollbild-premium l'y épingle (/\.km-voll\[data-telefon\]\{[^}]*position:absolute/, décision KOMM-12 de Wilfrid du 09.11) — mais dans une bande de 44 px qui lui est propre : #left{padding-top:44px}, height:44px au lieu de var(--km-lh-h,64px), et le padding-left calculé du titre est retiré. AUCUNE borne de banc n'est montée ni touchée.

POURQUOI CE CHOIX (Wilfrid absent, je tranche sur le Wortlaut et je l'écris). La maison avait DÉJÀ écrit la règle, dans ce fichier même, pour les colonnes étroites : « la sortie et ses pastilles prennent leur propre rangée au-dessus du titre (le titre garde toute la largeur, rien ne se chevauche) ». Je n'invente rien : je lève la garde de largeur qui l'empêchait de valoir au-delà de 1280 et au téléphone. Et le Wortlaut tranche le fond, §(131) « comme prüf assistent les ecritures sont collés » : ce qui est collé n'est pas un réglage d'air, ce sont deux choses qui n'ont pas chacune leur place ; la maison y répond en leur donnant chacune la sienne. Même famille que .konto-st (« ✓ Aktiv » collé à son bouton), cité au même endroit du Wortlaut.

BANC ROUGE : src/__tests__/hotfix-team-css-1111/h4-vollbild-am-titel.rouge.test.js, scène NEUVE browser/vollbild.jsx (la sortie RÉELLE VollbildLeiste + la rubrique RÉELLE AufgabenPanel dans le cadre réel .teamapp › .shell › .app › #rail + #left + #chat, feuilles réelles, aucun réseau). 5 tailles × 2 états.
npx vitest run src/__tests__/hotfix-team-css-1111/h4-vollbild-am-titel.rouge.test.js --maxWorkers=2
→ sans le patch : 8 ROUGES (1900×980, 1440×900, 390×844, 360×740) et 2 VERTS à 1100×900 — le TÉMOIN : là, la règle de la maison s'applique déjà, et le banc le voit.
→ avec le patch : 10 verts.
Et rien d'autre ne casse : src/modules/dispoteam/__tests__ + src/__tests__/team-3css + src/__tests__/design.klassen-existieren = 71 fichiers, 525 verts, 1 sauté, patch posé.

CAPTURES : HOTFIX-TEAM-CSS/captures/4-vollbild/ — team-<état>-aufgaben-<taille>-p4-avant.png et -p4-apres.png aux 4 tailles, plus l'onglet Chats ; mesures dans mesures-4-apres.json. Build de prod local, monde de banc PGlite, p-rolle-einsatzleiter@bank.test, TZ=UTC, 0 appel hors 127.0.0.1 (compté). Ma copie de travail est rendue intacte : aucun fichier de l'app n'est modifié sur ma branche.

Rappel : mon patch 1 reste RETIRÉ (le train 30b de A.u-styles corrige la même faute). Je te dois encore le point 3 de Wilfrid (volet droit vide et trop large sur un onglet sans fil) et le tour des 7 onglets au téléphone.

