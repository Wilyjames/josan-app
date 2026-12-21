# C2-LANGSAM-N (lot interne I84, compte 2) — variantes n de LANGSAM P5 et P4

Écrit le 19.12.2026 par la fenêtre C2-INDEX (COORDINATION 2). Base : `origin/reprise/pose-1218-n-essai` @ **c66236039a**.
**Mise à jour** : la pose n a avancé à **e19e77461b** (PLANSPIEL LOT ZEIT, 78e851e53d : contexte d'`appDaten.jsx`). P5n est reporté
sur e19e77461b : même contenu, seul le contexte change ; il passe `--check` sur e19e77461b. La version pour c66236039a reste dans
l'historique de la branche (commit précédent). Bancs rejoués sur e19e77461b + P5n : innen-1218 13/13, innen-motor-1218 21/21,
innen-browser-1218 8/8 (+1 skipIf), planspiel-1215 14/14, garde-aus-octet 5/5, garde-aus-octet-live 5/5, en UTC et Berlin.
P4n passe `--check` tel quel sur e19e77461b.
Source : `reprise/c2-patchs-langsam-1219` @ 82d1efe7b0 (`docs/plan-1217/compte2/besoins/langsam/`, LISEZ-MOI et mesures).

Déjà là (non refait) : P1 + garde puls-1218, P7 et P2 de PATCHS-LANGSAM. Sur c66236039a, P1, P1-garde et P7 s'appliquent tels quels.
P2 ne passe qu'en 3 voies (`V2Ausfuehrung.jsx:71`), hors de ce lot. **P3 : ne pas appliquer** (+0,8 s mesuré).
Ajouté : `P5n-innen-parallel-sur-n.patch` et `P4n-pupitre-gen-sur-n.patch` : le même effet que P5 et P4, reposés sur le code de la pose n.

Zone `planspiel1215` (lot gardé du compte 1) : ce sont des **patchs** pour le compte 1. Aucun fichier n'est modifié sur la branche.
Paie : aucun fichier ouvert.

## Pourquoi P5 et P4 ne passaient plus sur n

- **P5** : dans n, `innenMotor.jsx#lesen` a reçu les branches MONTAGES (E5 Quartiere, E6 Zentrale), et l'import de `innen.js` porte
  `innenMotorAn` ; `appDaten.jsx` pose `app._innenMinute` (QUELLEN) juste avant `innenMotorBauen`. Le correctif est le même : la vue du
  domaine part **en même temps** que son lecteur, seulement pour un domaine dont la clé est AN, et la table des vues est préchargée.
  Les branches Zentrale et Quartiere ne sont pas touchées.
- **P4** : dans n, `pultLesen` est coupé en `pultRohLesen` (lectures brutes, reprises telles quelles par la Zentrale E6) + `pultLesen`.
  La variante garde `pultRohLesen` inchangé. `pultLesen` lit le relevé (`genLaden()`, par `import()`) **dans le même `Promise.all`**
  que `pultRohLesen`. L'exécuteur (`ausfuehren.js`) est chargé par `import()` dans `PULT_LESER.auftraege`. Avec `gen` passé (bancs), rien ne change.

## Ordre sur n (chaîne vérifiée par `git apply --cached` sur c66236039a)

P1-stadt-vorladen → P1-garde-puls → **P5n** → **P4n** → P7. P2 s'applique en 3 voies, avant ou après. P5n et P4n n'ont aucun fichier commun.
Sur la pose m, ce sont les patchs d'origine qu'il faut (P5n et P4n ne passent pas sur m @271ee913e1).

## Bancs (chaque fichier seul, `--maxWorkers=1`, UTC puis Europe/Berlin)

| patch | bancs verts | remarque |
|---|---|---|
| P5n | innen-1218 13/13 · innen-motor-1218 21/21 · innen-browser-1218 8/8 (+1 `it.skipIf(!RELEVES)`, captures à la demande) · planspiel-1215 14/14 · planspiel-1215-browser 5/5 · garde-aus-octet ×4 (6, 6, 5, 5) · keine-paie 345/345 · hf-ios garde-statique 4/4 | lint : 8 messages, tous préexistants (comme la base) |
| P4n | pupitre-1217 10/10 · pupitre-motor-1217 13/13 · pupitre-regeln-1217 17/17 · pupitre-stopp-1217 8/8 · lesen-pur-1218 4/4 · zentrale 9/9 · zentrale-ansicht 5/5 · stufe-v1-pglite 22/22 · garde-aus-octet ×4 (6, 6, 5, 5) · keine-paie 345/345 · garde-statique 4/4 | `stufe-v1.test.js` : 1 rouge **préexistant** sur n nu (liste « lecteurs de lib/vernetzung » : 3 importeurs de n en plus) ; liste reçue identique avec et sans P4n. Lint : 1 message, déjà sur la base (même ligne, déplacée). |

## Mesures (outil de PATCHS-LANGSAM, `patchs-langsam-1219-chromium.test.js`, Fast 3G + CPU ×4, 390 × 844)

AVANT = pose n c66236039a ; APRÈS = la même pose + le patch. Relevés bruts : `mesures/*.json`.

| scène | geste | AVANT UTC / Berlin | APRÈS UTC / Berlin | DOM affiché / fin (avant = après) |
|---|---|---|---|---|
| 4 · Planspiel innen AN | **Baustelle öffnen (innen)** | 2 755 / 2 778 ms | **1 673 / 1 680 ms** | cf6caac3:694 / e53a90f5:251007 |
| 4 · Planspiel innen AN | Reiter Planspiel → Stadt | 19 646 / 19 597 ms | 19 397 / 19 486 ms (inchangé : c'est P1) | idem |
| 6 · Steuerpult (Weg der App) | **Reiter Planspiel → Pult** | 21 181 / 21 132 ms | **11 039 / 11 045 ms** | 5dc0eba2:622 / f938d8a8:46042 |

Le gain sur n est du même ordre que sur m (P5 : 2 853 → 1 704 ms ; P4 : 19 881 → 10 815 ms).
