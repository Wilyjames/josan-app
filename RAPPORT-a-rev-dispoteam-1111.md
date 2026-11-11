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
