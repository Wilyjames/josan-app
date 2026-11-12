# RAPPORT — a/rev-dispoteam-1111 — reprise M1.t-dispoteam (campagne 1111, 11.11.2026)

## POINT D'ARRÊT (M1.t-dispoteam) — ARRÊTÉ à 08:50Z sur SAUVEGARDE §8 (relève de M1.chef-modules)
- FAIT et poussé (tête 4a4332ba0e) : train 29 fusionné ; P047-F1 (①) vert ; P047-F2 (②) corrigée ; bancs verts (voir plus bas).
- PAS FAIT : le RENDU du wagon 1 à A n'est PAS envoyé sur le bus (interrompu par l'urgent « hotfix Team CSS », puis par l'arrêt).
- VERDICT reçu de A.file (bus 20261111T040531Z-A_file-M1_t-dispoteam-3r0q), NON TRAITÉ : a8927acd0e sort du train 31 → 33, conflit avec
  lot-m sur AlleMitarbeiterKanal.jsx. À lire, puis fusionner la tête du train et résoudre avant de rendre.
- Hotfix Team CSS : autre branche, m1/t-dispoteam-hotfix-1111 @b8531bcfd9, RIEN de corrigé (RAPPORT-m1-t-dispoteam-hotfix-1111.md).
- Messages du bus NON TRAITÉS, NON acquittés (boîte M1.t-dispoteam) : …034551Z-M2…05oy et …034708Z-A…49lr (hotfix, lus) ;
  …040656Z-M2_hotfix-team-css…n2g0 (patch CSS prêt, non lu) ; …040123Z-A_u-styles-prep…ed8j (rectificatif mesure E, non lu) ;
  …035705Z-M1_t-serveur…e8tj (CONTRAT serveur Team point 1, 20261111410000, non lu) ; …040530Z-A_q-f22b…5xhj (FAUTE F22b eslint
  dispoteam : 1 erreur, non lu) ; …084517Z-M1_r16a…0bgk (FAUTE P037-F2..F5, non lu) ; le VERDICT ci-dessus.
- FAUTES À ENVOYER, pas encore envoyées : P047-F3 (③, src/legacy/App.jsx:4335, `unread` ne compte pas le Postfach d'Abteilung ; banc
  origin/a/parcours-047-1111 p047-team-schirm.rouge ③) → A ; ancre de src/modules/chat/__tests__/komm-12-team-zitate.test.js:43 →
  M1.t-chat, remplacement proposé : `expect(k).toContain("zitat && zitat.id ? zitat.id : null, gruppeDringendOk(");`.
- ENSUITE : Team points 1, 8, 10 (origin/claude/komm-12-b:RAPPORT-claude-komm-12-b.md §4), puis revue en profondeur. Rien de commencé.
- Les commits 16ee59ade (fusion) et 4a4332ba0 portent une ligne « Co-Authored-By » avec un nom de modèle (posée par défaut par le
  harnais, avant la règle reçue) : laissés tels quels, aucun force-push.

## POINT D'ARRÊT (relève M1.t-dispoteam, 11.11 ~09:30Z)
- Wagon hotfix Team CSS (m1/t-dispoteam-hotfix-1111 @d0165db0cd) RENDU à A à part (train 30b) ; rien de lui ici.
- Fautes en attente ENVOYÉES : P047-F3 → A et A.u-app2 (bus duz2, wuka) ; ancre komm-12-team-zitate.test.js:43 → M1.t-chat (f0fy).
- P037-F2, F4, F5 CORRIGÉES (KommTeam.jsx) : « Anheften » seulement avec schreiben.chat_anheften (le serveur 20261108240000
  l'exige pour groupe ET DM : bouton retiré là où le serveur répond 42501, aucun droit retiré) ; nom du Profil (Dispo-Gruppe) dans
  MaFaden `von` et EinstellungenPanel ; « Im Browser blockiert » sur sa ligne. Banc p037-f2-f5-team.test.js : 1 avant (3 rouges), 0 après.
- Rejoué : vitest src/modules/dispoteam src/modules/chat → 1 (1035 verts ; seul rouge : komm-12-team-zitate.test.js:43, préexistant, FAUTE envoyée).
- 11.11 ~09:50Z : train 30 (@b8f4157fed) fusionné (da4d77ed0 ; seul conflit : manifest-abweichungen.json — 106200 du train ET
  20261111208000 de la branche gardés, les deux migrations sont dans l'arbre).
- PR-dispo-c-07 MAJEUR (g8gh) CORRIGÉ côté dispoteam : MaFaden envoie `setMsgs(maAnhaengen(m))` et lit `setMsgs(maGelesenAuf(…))`
  (fonctions appliquées par l'app sur sa valeur fraîche, frischerWert ; un envoi rejoué n'ajoute pas deux fois) ; la saisie n'est vidée,
  et la cloche du Mitarbeiter n'est envoyée, qu'au verdict `true`. Banc pr-dispo-c-07-ma-faden-kollision.test.js : 1 avant (3 rouges), 0 après.
  Part App.jsx (setMsgs : CAS sans relecture ni nouvel essai, App.jsx:1965) → FAUTE à A.u-app2.
- Rejoué : dispoteam + chat + maTeamB1 → 1 (1286 verts ; seul rouge komm-12-team-zitate:43, FAUTE f0fy).
- PR-tl-c-04 MAJEUR (M2.p-tl-c, 7t57) CORRIGÉ : Gespraech (KommTeam.jsx) retient le texte envoyé ; au retour, le champ n'est vidé (et le mode
  remis à zéro) que s'il porte encore exactement ce texte — ce qui est tapé pendant un envoi lent reste. Banc pr-tl-c-04-folgetext 1 → 0.
  Rejoué dispoteam + chat + maTeamB1 → 1 (1287 verts ; seul rouge komm-12-team-zitate:43, FAUTE f0fy).
- RESTE, dans l'ordre : P037-F3 (components/DispoTeamKopf.jsx — fichier que lot C change lui-même : TRANCHÉ, appliqué APRÈS le merge du
  train 31 qui porte lot C, pour ne pas créer un second auteur concurrent) ;
  Team points 1, 8, 10 (RAPPORT-claude-komm-12-b §4 ; contrat M1.t-serveur e8tj, 20261111410000) ; F22b (5xhj) seulement après la fonte de
  a/q-f22b-1111 ; puis, après l'INFO « TRAIN 31 en prod », merge du train (lot-m d'abord), rejouer, RENDU pour le train 33.

## Wagon 1 — P047 (parcours 047, origin/a/parcours-047-1111)
| faute | état | ce qui change | où |
|---|---|---|---|
| P047-F1 BLOQUANT (① Schwarzes Brett) | VERT sans rien changer : déjà corrigée sur cette branche par P067-1 (d57a246b18, volet natif du Brett dans Team) ; le train ne l'avait pas parce que le wagon n'était pas fondu | — | KommTeam.jsx (cur === FIX.brett) |
| P047-F2 MAJEUR (② « Nachrichten beantworten ») | CORRIGÉE | une cible {view:"msgs"} ouvre Team › Chats › « Ungelesen » dès qu'un fil de Mitarbeiter a un non-lu (thèmes du profil, messages humains) ; sinon, comme avant (KOMM-11), Team › Anfragen | KommTeam.jsx (après `const maFaeden`), komm/maFaeden.js `msgsZielInChats` |
| P047-F3 MAJEUR (③ Lage) | PAS À MOI : App.jsx:4335 → FAUTE envoyée à A | — | — |

TRANCHÉ (PROTOCOLE §5) — F2 : le parcours proposait « toujours Chats ». J'ouvre Chats seulement s'il y a un non-lu de Mitarbeiter, sinon Anfragen :
la cible msgs vient aussi de la cloche, des liens et de l'URL (ordre du 08.11 23:52Z « toute cible msgs ouvre Team »), et l'ancien écran
« Mitteilungen » portait les deux contenus ; sans non-lu, le filtre « Ungelesen » montrerait une liste vide. Aucun droit ni calcul touché.

TRANCHÉ — règle des LOTS : `git diff origin/coord/train-ecrans-5...origin/a/lot-c-sid-1111` nomme presque tout src/modules/dispoteam parce que
le lot C a fusionné cette branche (son contenu y est identique au mien, sauf 9 fichiers). Je ne touche pas les fichiers que les lots C et J
changent EUX-MÊMES : bearbeitung.js, components/BearbeitetGerade.jsx, components/DispoTeamKopf.jsx, hooks.js, bancs lot-e-bearbeitet-*.

Fusion du train (ac82d59cc9) : un conflit, supabase/baseline/manifest-abweichungen.json → version du train 29 (112000/120000/121000 retirées
de l'attente) + 20261111208000 (chat, non posée) gardée.

### Bancs du wagon 1 (codes nus)
- AVANT (source d'avant) : banc du parcours `p047-team-schirm.rouge.test.js` → 1 (① vert, ② rouge, ③ rouge) ; `p047-f2-msgs-ziel.test.js` → 1 (5 rouges).
- APRÈS : `npx vitest run src/modules/dispoteam --maxWorkers=4` → 0 (70 fichiers ; avec gemeinsam/komm-team-ersetzt : 71 fichiers, 573 verts, 1 sauté) ;
  `npx eslint src/modules/dispoteam` → 0 ; banc du parcours rejoué tel quel (copie non commitée) → ① ② verts, ③ rouge (App.jsx, compte A).
- Bancs neufs : `src/modules/dispoteam/__tests__/p047-team-schirm-browser.test.js` (① ② du banc du parcours, mot pour mot, vrai Chromium + build + PGlite),
  `src/modules/dispoteam/__tests__/p047-f2-msgs-ziel.test.js`.
- Les 32 bancs hors module qui lisent KommTeam.jsx : 31 verts, 1 ROUGE DÉJÀ AVANT MOI : `src/modules/chat/__tests__/komm-12-team-zitate.test.js:43`
  ancre `zitat && zitat.id ? zitat.id : null);` ; depuis rev-dispoteam 10 (0a7da4798d, « Dringend » en groupe) la ligne continue par
  `, gruppeDringendOk(…) && !!dringend);`. Le code est juste, l'ancre est vieille → FAUTE à M1.t-chat.
- Le dossier entier n'a pas été rejoué AVANT la correction sur la tête fusionnée (seulement après).

Migrations : aucune. Interrupteur : aucun de plus.

---

# RAPPORT — a/rev-dispoteam-1111 (revue 12, domaine dispoteam) — 11.11.2026

Détail complet : `src/__tests__/rev-dispoteam-1111/RAPPORT.md`. Base : claude/coord-trains-27-28-pamhni.
Fusionnés : a/mod-dispoteam-1111 @d0a79ea8ac (audit, mod-dispoteam 1-18, relu commit par commit), a/rev-chat-1111 @61524bbb84.

## Fini
| sujet | ce qui change | commit |
|---|---|---|
| H1 Anfragen | source en panne : « Nicht gelesen: … — Erneut versuchen » au lieu de « Wird geladen » sans fin | 04c64d6e0f |
| H1 Alle | une panne ne vide plus « Alle Mitarbeiter » | 903198d819 |
| H2/D6 (TRANCHÉ) | arrêt raté : « Aufnahme konnte nicht beendet werden » | 08cf7d024a |
| H3 | « Dringend » du Verwalter dans un groupe Team, bulle marquée | 0a7da4798d |
| P077-2 = P097-2 | téléphone : Retour ferme le fil, reste dans Team (correction de l'audit gardée, la mienne retirée) | d99b412503, 11c9a7ccc3 |
| B2 B5 B8 B13 | ancienne fenêtre : envoi raté gardé, citation retirée masquée, barre de réactions refermée, pas de défilement forcé | 8e0a0ff530 |
| B5 Team | citation d'un message retiré : « Nachricht zurückgezogen » | dd8051551c |
| Banc de temps ① | cause du rouge sous charge : 3 mises en page du fil par touche → 1 (banc 45,6 s → 18,8 s ; borne 16 ms intacte) | 88db81c986 |
| P067-1 (TRANCHÉ) | « Schwarzes Brett » s'ouvre dans Team, même sans brettProps d'App (règle d'App.jsx:13765) | d57a246b18 |
| P067-2/3 (part Team) | fokusKonvId/onFokusVerbraucht ; compteur unique postfachZahl.js | d57a246b18 |
| P067-4, P067-5=P085-4=P087-F5=P057-4, P085-5, P087-F2 | aperçu DM retiré, bandeau Push, « Abwesenheit », texte trop long refusé (saisie gardée, maxLength retiré) | d57a246b18 |
| P085-1 = P087-F1 | rubrique Anträge cachée sans vue antr — DERRIÈRE INTERRUPTEUR AUS | d57a246b18 |
| P097-1 (TRANCHÉ), P097-5 | brouillon par chat en mémoire ; Entrée sur saisie vide : rien | 251f01348d |
| P057-5 | initiales du Postfach « DH » | bdbb31caba |

## Inachevé / ce qui reste (hors périmètre)
- Lot C, App.jsx:6139 : `fokusKonvId={chatZiel} onFokusVerbraucht={()=>setChatZiel(null)}` à TeamChat (P067-2).
- Lot C, App.jsx:4335 : la Lage ajoute `usePostfachUngelesen(drole, lesId)` (src/modules/dispoteam/komm/postfachZahl.js) (P067-3, P057-1, 057 ②).
- Revue smart : src/lib/smart/startTag.js:134 (ligne Nachrichten → Team › Postfach).
- Styles globaux : ancienne fenêtre, 1000 messages, ~67 ms de recalcul de style par touche (texte du textarea réécrit par React) ; aucune règle :has() seule n'en est la cause.
- Au prochain passage : `git fetch origin a/mod-dispoteam-1111` et relire tout commit après d0a79ea8ac.

## Migrations
Aucune.

## Interrupteurs
- `read_from["komm:antraege_ansicht"]` = AUS (Standard). POUR LE PROPRIÉTAIRE : cache la rubrique Anträge aux profils sans vue `antr`.
  Bascule : `update public.app_config set value = value || '{"komm:antraege_ansicht": "an"}'::jsonb where key = 'read_from';`
  Retour : `value - 'komm:antraege_ansicht'`. Runbook : docs/schalter/komm-antraege-ansicht.md.

## Décisions
TRANCHÉ (délégation du 10.11) : D6, P067-1, P097-1 ; C6 et D4 conservés comme l'audit. Pour le propriétaire : l'interrupteur ci-dessus.
Ordre de fusion conseillé : a/rev-chat-1111 → a/rev-mitteilungen-1111 (champ fehler de useAnfragen pour H1) → cette branche → Lot C.

## Bancs (codes nus)
vitest src/modules/dispoteam + src/__tests__/mod-dispoteam-1111 + src/__tests__/rev-dispoteam-1111 + v10.ladewache-echter-geste
+ ma-chat-sprache-ui + src/__tests__/rev-chat-1111 (--maxWorkers=4) → 0 (122 fichiers, 756 tests) ; npx eslint → 0 ;
vite build → 0 (dist/assets 133) ; numstat App.jsx / styles.js / roles.js : vide.

## POINT D'ARRÊT — TRANSMISSION À M2 (ordre de le propriétaire 09:50Z, PROTOCOLE §9) — 11.11 ~09:56Z
- Tête : a/rev-dispoteam-1111 (voir le commit de ce rapport) ; arbre propre, rien en cours. Contient le train 30 (b8f4157fed) et fddbebab1.
- FAIT (wagon pour le train 33) : P047-F2 (4a4332ba0), P037-F2/F4/F5 (baadfc43d), PR-dispo-c-07 part dispoteam (3d5e170b0),
  PR-tl-c-04 (55cf4cfeb). P047-F1 vert sans rien changer (P067-1).
- Bancs : dispoteam + chat + maTeamB1 → 1 (1287 verts ; seul rouge src/modules/chat/__tests__/komm-12-team-zitate.test.js:43, préexistant).
- RESTE À FAIRE, dans l'ordre :
  1. Fusion du train 31 dès « TRAIN 31 en prod », résolution contre lot-m (décision de A : lot-m d'abord ; VERDICT 3r0q, conflit
     chat/components/AlleMitarbeiterKanal.jsx — ne pas l'écrire, c'est lot-m), rejouer dispoteam + chat + maTeamB1 + maTeamB2 + design* + komm*, RENDU train 33.
  2. P037-F3 (après train 31) : components/DispoTeamKopf.jsx:73 `if (!email) return null;` → `if (!email || !ansichtenVon(drole).includes(TEAM_KOPF)) return null;`
     + `import { ansichtenVon } from "../../../lib/roles.js";` ; banc a/parcours-037-1111 @0478baea0c src/__tests__/parcours-037-1111/dispo-team-kopf-ohne-profil.rouge.test.js.
  3. F22b (5xhj) APRÈS la fonte de a/q-f22b-1111 seulement : dispoteam-modern-browser.test.js:1 remplacer `/* global process */`
     par `// process : globale Node, eslint.config.js bloc des bancs`.
  4. Team point 1 (pièces jointes dans les groupes) : contrat M1.t-serveur e8tj (rpc team_anhang_senden / team_anhaenge_lesen / team_anhang_lesen,
     migration 20261111410000 non posée → garder GRUPPE_ANHANG_SERVER=false ou repli « kommen bald » sur PGRST202/42883 ; garde lue mot pour mot par komm-rubriken).
     Team point 8 (photos de groupe en data URL dans team_gruppen.bild) et point 10 (émojis : recherche, liste plus large) — RAPPORT-claude-komm-12-b §4.
- FAUTES ENVOYÉES, en attente chez leurs propriétaires : P047-F3 → A + A.u-app2 (duz2, wuka) ; ancre komm-12-team-zitate → M1.t-chat (f0fy) ;
  PR-dispo-c-07 part App.jsx (setMsgs:1965 sans relecture ni nouvel essai) → A.u-app2 (wpgr).
- BUS NON TRAITÉS : iqho (M2.p-tl-l, PR-tl-l-02 : 18 portes rpc relues à chaque ouverture, KommTeam.jsx:568/571/646) ; e8tj (contrat, voir 4) ;
  5xhj (voir 3) ; 3r0q (VERDICT, voir 1).
