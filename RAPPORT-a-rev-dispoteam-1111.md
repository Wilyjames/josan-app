# RAPPORT — a/rev-dispoteam-1111 — reprise M1.t-dispoteam (campagne 1111, 11.11.2026)

## POINT D'ARRÊT (M1.t-dispoteam)
- FAIT, wagon 1 rendu : P047-F1 (①) et P047-F2 (②) verts ; train fusionné.
- EN COURS : Team points 1, 8, 10 (RAPPORT-claude-komm-12-b §4), puis revue en profondeur.
- ATTEND D'AUTRES : P047-F3 (③, App.jsx:4335) → A ; ancre du banc chat komm-12-team-zitate.test.js:43 → M1.t-chat.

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
- `read_from["komm:antraege_ansicht"]` = AUS (Standard). POUR WILFRID : cache la rubrique Anträge aux profils sans vue `antr`.
  Bascule : `update public.app_config set value = value || '{"komm:antraege_ansicht": "an"}'::jsonb where key = 'read_from';`
  Retour : `value - 'komm:antraege_ansicht'`. Runbook : docs/schalter/komm-antraege-ansicht.md.

## Décisions
TRANCHÉ (délégation du 10.11) : D6, P067-1, P097-1 ; C6 et D4 conservés comme l'audit. Pour Wilfrid : l'interrupteur ci-dessus.
Ordre de fusion conseillé : a/rev-chat-1111 → a/rev-mitteilungen-1111 (champ fehler de useAnfragen pour H1) → cette branche → Lot C.

## Bancs (codes nus)
vitest src/modules/dispoteam + src/__tests__/mod-dispoteam-1111 + src/__tests__/rev-dispoteam-1111 + v10.ladewache-echter-geste
+ ma-chat-sprache-ui + src/__tests__/rev-chat-1111 (--maxWorkers=4) → 0 (122 fichiers, 756 tests) ; npx eslint → 0 ;
vite build → 0 (dist/assets 133) ; numstat App.jsx / styles.js / roles.js : vide.
