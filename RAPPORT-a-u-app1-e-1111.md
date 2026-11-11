# RAPPORT a/u-app1-e-1111 — A.u-app1, wagon 3 « zéro rouge » (11.11.2026)

Base : prod 31q, origin/coord/train-ecrans-5 @ce9a01c266. Seul fichier de code touché : `src/legacy/App.jsx`, par remplacements
(il garde 22520 lignes ; styles.js reste à 21440 et roles.js à 1901). Aucune migration. Aucune ligne Co-Authored-By.

## Les 9 rouges de la prod (consigne zéro rouge, bus A …k1xn), plus le 10ᵉ trouvé en route
| fichier | cas | cause | classe | propriétaire |
|---|---|---|---|---|
| audit-schirm-rendu | KraftstoffAusgabeRueckgabe se peint / lecteur sans droit | `KraftstoffAusgabeRueckgabe.jsx` lit `ar.map` sans valeur par défaut et tombe quand les props manquent | module | M1.c-kraft (FAUTE …z9da) |
| wortlaut-459-keine-nativen-listen | `<select>` natif sans exception | `unterkunft/components/UnterkunftBuchhaltung.jsx` a un select natif (Wortlaut 459) | module | M1.r28 (FAUTE …2eua) |
| wortlaut-477-notifikationen ⑦ | fusion des faits éventaillés | `faecherZusammenfassen` (modules/notifications/repository.js, revert 3e77ab7be1) fusionne des ids dont le suffixe n'est pas en queue | module | M1, à router (FAUTE …338y) |
| parcours-015 tl-antraege-schirm F5/F6 | navigation par la Lage | rouge à cause de MA branche (P015-F3 : la Lage du Teamleiter dit « Offene Anträge »), révélé par un build en cache rejoué sur un autre arbre. **Verte sur la prod avec un build neuf** | lecteur figé + banc à cache | moi : sélecteur transposé sur a/u-app1-d-w1-1111 @94df9d999d ; cache → M1.c-antraege (FAUTE …rjs0) |
| r3638 pult-antwort-empfaenger (f) | `send` passe d'abord par le fil ; N1 | le comportement est en prod ; le banc cherche `const send=()=>`, mais `send` est async depuis PR-gf-c-11 (7d0b5d6f4d) | lecteur figé (App.jsx) | moi : clef transposée, assertions inchangées |
| u-prep1 p026-1.rouge | fin de la Nachtschicht | la faute App.jsx était ouverte : la porte ne recevait que le jour du début | App.jsx | moi : patch u-prep1 posé (les 4 remplacements), renommé .test.js |
| u-prep1 p037-f3.rouge | « (kein_profil) » | la faute App.jsx était ouverte : le refus de vue montrait l'identifiant | App.jsx | moi : patch u-prep1 posé, renommé .test.js |
| diagnose praefixliste | clés hors ERLAUBTE_PREFIXE | `kf-ordnung:` (kraftstoff/ordnungMerken.js) et `team:entwurf:` (maTeamB1/teamEntwurf.js) manquent dans `diagnose/sammler.js:51` | module | M1.c-divers2 (FAUTE …dy3q) |
| verwaltung sim5-t6u-cascade-16 ⑨ | épingle de 2480 lignes | `unterkunft/repository.js` fait 2507 lignes (+27, r28 train 32) ; le banc verwaltung épingle le compte de lignes d'un fichier d'un autre module | banc figé sur un autre module | M1.r28 avec M1.r29 (FAUTE …2eua) |
| rev-smart r5-p001-2 (10ᵉ, hors liste) | « No QueryClient set » | `maHeute/components/HeuteHeld.jsx:24` appelle `useSonstigeAntraege` ; le banc rend LageMitarbeiter sans QueryClientProvider | module / banc | M1.c-ma1 avec M1.c-divers1 (FAUTE …338y) |

## Autres .rouge App.jsx ouverts, pris par la règle « un .rouge App.jsx est à toi »
- u-prep1 **p026-4.rouge** : la carte du Wochenplan marque ⛔ une personne que la porte refuse (patch u-prep1, affichage seul, aucun droit). Renommé .test.js. Lecteur transposé : unterkunft t7 (le wm-zusatz s'ouvre aussi pour ⛔).
- u-prep1 **p021-f4-3.rouge** (P021-F4 ③, laissé « à trancher » par u-app2) : **TRANCHÉ, posé sans interrupteur**.
  - Une Ist-Zeit dont la Schicht n'est plus au plan ne compte pas dans le Lohn : la paie se calcule sur les Schichten du plan.
  - « ablehnen » reste disponible et range la ligne. Le profil ne perd donc ni un geste utile ni un effet sur la paie.
  - Le « bestätigen ✓ » passait à côté du contrôle du mois clos : sans Schicht, le mois ne se juge pas.
  - La balise d'origine est gardée (S029-1 l'épingle). La fermeture passe par un spread posé après, et le geste refuse aussi sans Schicht.
  - Renommé .test.js.
- Les autres `*.rouge.test.*` de la prod (8 fichiers) sont déjà verts ou sautés : aucune faute ouverte.

## Lecteurs transposés (commits séparés, aucune borne montée, aucune assertion retirée)
- agenten-bau-app-ronde6 (le refus nomme « Kein Profil »)
- r3638 pult-antwort-empfaenger (clef `send=async`)
- unterkunft t7-unterkunft-sichtbar-am-plan (⛔ dans le wm-zusatz)
- parcours-015 tl-antraege-schirm (sur a/u-app1-d-w1-1111, fusionné dans a/u-app1-d-1111 @dba89a8990)

## Reste rouge après ce wagon, chez les propriétaires
audit-knopf-ohne-grund (kraftstoff ×2, material ×1 ; la part App.jsx est corrigée dans le wagon 1), audit-schirm-rendu, wortlaut-459, wortlaut-477,
praefixliste, sim5-t6u-cascade-16, rev-smart r5-p001-2. Aucun de ces rouges n'est dans App.jsx.

## En attente
P067-2 / P067-3 / P057-1 : M1.t-dispoteam a livré `postfachZahl.js` et le fokus de TeamChat sur m1/t-dispoteam-postfach-1111 @5f97a53a1a, mais ce n'est pas encore en prod.
Dès que c'est en prod, je pose les 2 remplacements App.jsx (la ligne `unread`, les props de `<TeamChat>`).

## POINT D'ARRÊT
Wagon 3 rendu. Je garde le jeton App.jsx pour P067-2/3 et P057-1.
