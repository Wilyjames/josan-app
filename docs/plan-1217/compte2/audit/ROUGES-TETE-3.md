# ROUGES-TETE-3 (I141) — les rouges des bancs c2 sur la tête

## Méthode
- Première passe sur **8eb5d3e2ae** : les 377 bancs c2 (355 dans `src/modules/v2/**/__tests__`, 22 dans `src/__tests__/c2-*`), chacun seul,
  avec `--maxWorkers=1`, en TZ=UTC puis en TZ=Europe/Berlin (3 bancs en parallèle, chacun dans son propre processus vitest). Le verdict vient du code
  de sortie nu et du grep `failed|skipped|:: *$`.
- La tête a ensuite avancé à **492ef8c0d9**, puis à **f6dfbfac68** (fusions 176 à 234). J'ai rejoué les 28 rouges sur chacune.
  **Ce rapport décrit f6dfbfac68.**
- Commit d'entrée : recherche binaire sur la ligne first-parent de la tête (120 à 160 fusions, jusqu'à da9b992082 = fusion 82),
  puis `git log -S` ou `git show --stat` pour nommer l'auteur. « Avant 82 » veut dire : déjà rouge à la fusion 82.
- Les rouges UTC et Berlin sont **identiques** : aucun rouge ne dépend du fuseau.
- Hors champ, déjà traités ailleurs : zweiterStand, keine-paie-jsx (I135), zeit.test hôtes (I140), chiffres-einsatz, vertretung NACH,
  architektur ⑤.

## Livré
| quoi | où | bancs |
|---|---|---|
| correctif seul (1 commit) | `reprise/c2-seul-rouges-tete-3-1219b` @ 870995f19e, sur f6dfbfac68 | audit-18-20 7/7, audit06 16/16, rahmen-audit08 10/10 (UTC = Berlin) |
| patch 01 V2Krise (C1, krise interdit) | `besoins/rouges-tete-3/01-…patch` | ecrans-172 24/25 → 25/25 ; krise-voll 24/24, krise-selbst 22/22 |
| patch 02 recette R33 (C1, recette interdit) | `besoins/rouges-tete-3/02-…patch` | recette 22/23 → 23/23 ; contre-épreuve rouge |
| délai rang (prioritaire, REPONSES 03:51) | `reprise/c2-seul-rang-delai-1219` @ f1e05aba45 | **déjà posé : fusion 199** |

Build factice de la branche corrective : toutes les VITE_SUPABASE_* à https://faux.supabase.co, **168 assets**, seul hôte faux.supabase.co.
La branche `reprise/c2-seul-rouges-tete-3-1219` @ 755c39bcbb (base 8eb5d3e2ae) est **périmée, à ne pas poser** : elle est remplacée par la branche « b ».

## Rouges NOUVEAUX (entrés depuis la fusion 82) — état sur f6dfbfac68
| banc | fusion d'entrée | commit cause | origine | état |
|---|---|---|---|---|
| ansicht/ecrans-172-1217 ⑤ | 151 (2cb70f40e7) | 85e604e10d (commentaire « src/supabase.js » dans V2Krise.jsx:15) | C1 | **patch 01** |
| recette R33 | 130 (910c98ab13) | 1eac85cb73 / ff1328994c, puis cead9902aa (déposants A61 de kern/appTor.js) | C1 | **patch 02** |
| kern « jede Datei des Kerns » | 130 (910c98ab13) | 1eac85cb73 (appTor.js, appFaul.js dans v2/kern) | C1 | **BESOIN COMPTE 1** : appFaul importe `react`, appTor expose `appSupabase`. Rien n'est sûr sans affaiblir la garde, voir le LISEZ-MOI |
| audit1820/audit-18-20 | 148 (b031bb4f52) | cf08a6bb0d (V2Nutzen importe bilanzKontext) | c2 | **corrigé (b)** : lecteur nommé, une ligne d'import exacte, carte sous nutzenBilanzAn |
| modell/audit06-1219 | 161 (fc707e78f7) | 502ebd7a4f (appel tafelBild avec umfang54) | c2 | **corrigé (b)** : chaîne attendue = l'appel actuel (luecke toujours passé) |
| ziel/rahmen-audit08 | 163 (838b40b6c2) | lot rang / InverseEcht réel (reelSchalter.js, reelWelt.js importent rahmen) | c2 | **corrigé (b)** : deux lecteurs nommés, masque des montants seulement |
| ansicht/fermeture-1219 ⑥ | 163 | 4de90cd5d8 (+2 lignes dans choixWelt.js) | c2 | vert sur 492ef8c0d9 (C1, #203) : mon correctif est abandonné |
| anschluss/registre-1217 | 152 (cf75df17d9) | dd4ff9a32e (3 clés hors V2 ajoutées à la main dans read_from.json) | C1 | vert sur 492ef8c0d9 : mon patch est retiré |
| ansicht/choix/rang-aus-empreinte | 149b (b861014973) | aa0c92d489 (choix-tor : carte Gewissheit absente si faisable AUS) | C1 | vert sur f6dfbfac68 |
| pilot/pilot-profil-1219 | 167 (9e98ea3d7a) | cead9902aa | C1 | vert sur 492ef8c0d9 |
| zeit/zeit-audit13-1219 | 83b (0cb768ea36) | 40ade67b36 (widerspruchLage importe audit13) | C1 | vert sur 492ef8c0d9 (I126/02) |
| anschluss/lot6-konvergenz | avant 82, puis A61 | ff1328994c, cead9902aa | C1 | vert (fusion 218) |

## Rouges ANCIENS (déjà rouges à la fusion 82) — non traités ici
| banc | cause vue | suivi connu |
|---|---|---|
| ansicht/montages-c2-1219 | V2LageKopf.jsx : 6 lignes changées pour 4 permises (fusion v2-mz-lotc 1891e2d3bf) | I107 ② 63cd7c2ead, pas posé |
| ansicht/tafel/tafel-1219 | V2LageKopf.jsx : 7 lignes changées pour 2 (même cause) | à joindre à I107 ② |
| anschluss/maxalter-band-1219 | QuellenBand 100 lignes pour 84 | I134 rouges-pose-n/01, pas posé |
| ansicht/maoptionen/ma-optionen-1219 | V2TerrainMa.jsx 131 lignes pour 130 | I107 ③ (ac14b73ca9 retenu) |
| ansicht/ergebnis/ergebnis-1218 | 3 bancs importent l'écran (aus-octet-global, rechte-v2-weitere, c2-zugang-chromium) | ergebnis est en zone interdite : à confier |
| ansicht/karte/liste-karte-1219 | Lage clé AUS ≠ V2LageVoll d'avant (bloc v2l-kopf) | V2LageKopf, même famille que montages |
| dossier/speicher-r6 | a53/rueckgabeLesen.js importe speicher.js | non suivi |
| pilot/pilot-173-174 | liste des fiches concept-v2-* ≠ clés du plan (~45 fiches sans clé) ; signal d'arrêt | non suivi (BESOIN COMPTE 1 déjà nommé dans le banc) |

## Chromium (sur f6dfbfac68)
- Verts : mz-1218-chromium, c2-maquette-nutzen, c2-maquette-pilot, liste-karte-chromium.
- Rouges, tous sur une attente de locateur (10 à 30 s) : c2-zugang-1219-chromium (4/19), zwilling-suite-1218-chromium (4/4),
  c2-maquette-tafel (4/5), c2-maquette-nachweis (4/5). Fusion d'entrée : voir ci-dessous.

| banc chromium | fusion d'entrée | origine | constat |
|---|---|---|---|
| ansicht/c2-zugang-1219-chromium | 130 (910c98ab13, 1eac85cb73 A61) | C1 | Lage·Tafel, Nachweis, Pilot, Nutzen : la zone n'est jamais attachée (page sans erreur, sans requête) |
| ansicht/zwilling/zwilling-suite-1218-chromium | 130 | C1 | même chose (attente de 20 s) |
| ansicht/c2-maquette-tafel | 130 | C1 | même chose (attente de 30 s) |
| ansicht/c2-maquette-nachweis | 130 | C1 | même chose |

**BESOIN COMPTE 1 (pas de patch)** : depuis A61, les hôtes `tafelHost`, `nachweisHost`, `pilotHost`, etc. chargent leur écran par
`kern/appFaul.js`, qui ne trouve le vrai `faul` dans la porte (`kern/appTor.js`) que si `components/FaulerBildschirm.jsx` l'y a
déposé. Dans les scènes assemblées des bancs (rolldown, un seul morceau), l'écran ne s'attache jamais. Essai fait : ajouter
`import "src/components/FaulerBildschirm.jsx"` à la scène de c2-zugang ne suffit pas (toujours 4/19 rouges, aucune erreur de page).
Il faut regarder ce que rend `faul` (React.lazy et import()) dans un morceau unique, et si l'app servie a le même défaut
(un smoke de prod passé n'ouvrait peut-être pas ces écrans). La correction relève de C1, qui est l'auteur d'A61.
