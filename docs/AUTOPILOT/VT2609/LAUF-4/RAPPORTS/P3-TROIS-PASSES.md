# Les trois passes de la porte 3, jouées au cloud

**21 écrans prouvés sur 42**, une abstention tenue, et chaque dossier passé au
juge de M3 — qui rend **zéro DIVERGENT et zéro NON_VÉRIFIABLE** sur les trois.

| passe | prouvés | formes | reste |
|---|---|---|---|
| `einsatzleiter` | **7 sur 20** | 4 par le pas · 3 à l'arrivée | 1 abstention · 12 non prouvés |
| `master` | **11 sur 16** | 4 par le pas · 2 par navigation · 5 à l'arrivée | 5 non prouvés |
| portail du salarié | **3 sur 6** | 3 à l'arrivée | 3 non prouvés |
| **total** | **21 sur 42** | **8 par le pas · 2 par navigation · 11 à l'arrivée** | 1 abstention · 20 non prouvés |

> **Les formes sont celles de la règle du train 14** : *la forme compte le
> GESTE, jamais son effet.* `OUVERT_PAR_NAVIGATION` est réservé aux portes dont
> le geste **est** un acte de navigation — entrée de menu, onglet, adresse
> tapée — et un clic ordinaire qui change l'adresse reste `OUVERT_PAR_LE_PAS`,
> le changement étant porté par l'attribut `adresse_changee`.
>
> Une seule de mes lignes a été reclassée sous cette règle, **sans remesurer** :
> l'observation ne change pas, seule l'étiquette change. `datencenter-fiche`
> passe de navigation à **pas**, parce que son geste est le bouton « Details »
> et non un onglet ; `datencenter-zu-klaeren` et `datencenter-dossiers` tiennent
> leur forme, parce que leur geste **est** un onglet (`BlickTab` porte
> `role="tab"`). Les trois portent `adresse_changee: true`. Le juge officiel
> accepte le dossier reclassé à l'identique.

Le mot et le dénominateur, comme la coordination l'a tranché : ces 21 sont
**JOUÉS à l'écran** sur les 42 du registre. « JOUABLE » dirait tenu au banc
*et* à l'écran, et ce n'est pas ce que je mesure ici.

Et le cadrage avait raison : **onze des vingt et un sont `OUVERTE_A_L_ARRIVEE`**,
la forme que l'ancienne version du vérificateur comptait en échec.

## Le sol, daté avant chaque passe

| | |
|---|---|
| arbre **JOUÉ** | `ae71918fa` — ma fusion du socle `5f81b9dcb` (train 10) et de la branche de M3 `020615f29` |
| serveur | `node node_modules/vite/bin/vite.js --port 5199 --strictPort` depuis **mon** arbre, ouvert **par URL** — jamais `preview_start` par nom |
| garde de provenance | **`ok: true`, sortie 0 lue sans redirection** · `serveur: "vite-dev"` · barre ① nommée par la garde · 4 marqueurs vus sur 7 · 194 morceaux · `zero_fiable: true` |
| référence | `4fb68befc`, l'arbre même du piège, matérialisé par `git worktree add` |
| marqueurs barre ①, relevés AVANT | `kastenFortsetzen` **2** · `WOCHENPLAN_DICHTE_KEY` **3** · `uebersetzungenLaden` **3** · `zeilenOrdnen` **2** |
| ancres de porte relues | **52 vivantes, 0 morte, 0 composée** |
| horloge | **aucune injection** : la date du conteneur (13.10.2026) tombe dans KW42, la semaine peuplée. L'app a rendu `/plan/kw42-2026`. |
| densité du Wochenplan | posée à `detail` par `addInitScript` — écriture dans le **navigateur**, pas en base, pour que la mesure ne dépende pas de ce qu'un navigateur traîne |
| fautes de page | **0** sur les trois passes |

**L'instrument est le mien, par la route du harnais**, et la note le dit :
l'officiel refuse faute d'états de session, qui portent des jetons et ne
voyagent pas — c'est sa propre phrase de refus qui renvoie au harnais. Pour les
six écrans du portail, la route est écrite dans chaque ligne :
`?dev=ma&mid=dorian-hellmann`, **qui n'est pas une vraie session de salarié**.
Le brief a raison de préférer une vraie session ; l'écart est écrit, il n'est
pas comblé par un secret qui voyage.

## Ce que le juge officiel en dit

Les trois dossiers sont au format que `p5-juger-les-mesures.mjs` lit, et
jugés par lui :

- **portail** : « aucun constat : rien à remonter ».
- **master** : un seul A_LIRE — `datencenter.suche.volltext` n'est pas une
  ancre de porte du registre. C'est vrai, et c'est la **chaîne corrigée que la
  coordination m'a donnée** parce que celle du registre était creuse : le
  registre est en retard, je n'ai pas deviné.
- **einsatzleiter** : six A_LIRE, qui sont deux constats répétés —
  `wochenplan.karte` hors registre (c'est le **préalable** que la chaîne omet,
  voir plus bas) et un `ARRIVEE_AVEC_DES_PAS` sur `wochenplan-zelle-zusatz`,
  juste lui aussi : le pas joué est le préalable, pas un maillon de la chaîne,
  et le dossier le dit maintenant dans la donnée.

**Aucun verbe d'exécution n'a été cliqué, aucune des six ancres-panneaux non
plus, et l'abstention de `kontrolle-vorbereiten` est tenue.** Le juge le
vérifie mécaniquement sur chaque pas et ne relève rien.

---

## Les 21 prouvés

**einsatzleiter (7)** — `schicht-detail` (pas) · `wochenplan-zelle-zusatz`
(arrivée) · `unterkunft-entscheidung` (arrivée) · `unterkunft-uebersicht`
(pas) · `nk-register` (arrivée) · `josan-tiroir` (pas) · `assistent-heute`
(pas).

**master (11)** — `stammdaten-kombinationen` (arrivée) ·
`kraftstoff-verbrauch-woche` (pas) · `unterkunft-haeuser` (pas) ·
`datencenter-nachweis-paket` (arrivée) · `datencenter-blicke-suche` (pas, par
la chaîne corrigée) · `datencenter-zu-klaeren` (navigation) ·
`datencenter-dossiers` (navigation) · `datencenter-fiche` (navigation) ·
`qm-uebersicht` (arrivée) · `audit-mappe` (arrivée) · `bilanz-listen`
(arrivée).

**portail (3)** — `sakra-mappe` (arrivée) · `ln-unterwegs` (arrivée) ·
`ma-abweichung` (arrivée).

Trois remarques sur ces 21 :

- **`bilanz-listen` tombe bien en `OUVERTE_A_L_ARRIVEE`**, la forme que le
  brief annonçait, et sous master — le profil qui porte `BILANZ_PROFILE`.
- **`datencenter-fiche` est un PAS**, et la question que cette mesure avait
  posée est tranchée. Mon instrument l'avait d'abord classé
  `OUVERT_PAR_NAVIGATION` parce que l'adresse change
  (`/datencenter/dc-dok-<id>`), alors que M3 avait corrigé sa propre forme en
  « un PAS, non une navigation » : les deux lectures étaient vraies à la fois,
  et deux fenêtres honnêtes rendaient donc deux formes pour une même
  observation. La coordination a tranché au train 14 — **la forme compte le
  geste, jamais son effet**, parce que le geste est reproductible et l'adresse
  en découle. La ligne est reclassée en **pas**, avec `adresse_changee`.
- **`datencenter-blicke-suche` est prouvé par la chaîne corrigée**, et par elle
  seule : `datencenter.suche.stand` naît du bascule
  `datencenter.suche.volltext`. La correction de la coordination était juste.

## Les 20 non prouvés, par cause nommée

Jamais « échec » seul.

**`PORTE_PAS_NEE` — aucun maillon de la chaîne n'était jouable à l'arrivée
(13 écrans).** C'est la cause dominante, et elle dit presque toujours la même
chose : *la chaîne du registre commence à l'intérieur de quelque chose qui
n'est pas encore ouvert.* `baustellen-checkliste`, `import-vorschau`,
`nachweis-panel`, `nav-favoriten`, `nav-tasten`, `telefon-hochformat-474`,
`buero-kalender`, `lnw-vorbereitung`, `bericht-leser`, `lnw-bearbeiten`,
`pflichten-deckung`, `kraftstoff-meine-woche`, `kraftstoff-anfrage-motiv`,
`ma-dokument`.

**`ABSENTE_DU_DOM` après la chaîne jouée (3 écrans)** — `dokument-ansicht`,
`wochenplan-material` (avec l'état de la base en regard : le conteneur n'est
rendu que si `rows.length`), `assistent-befehl`.

**`COUVERTE` (1 écran)** — `nav-lupe` : un voile à l'arrivée. Ce n'est pas une
absence, et mon compte la verrait si elle était là : il n'y a rien à conclure
sur l'ancre.

**L'hôte n'est pas au menu du profil (2 écrans)** — `ln-postfach` et
`erfahrung-karte` sous einsatzleiter, voir `P3-PASSE-1-A-BLANC.md` §A.1.

**Et un cas qu'il faut lire à part** : `assistent-befehl` est compté non prouvé
**ici**, par la chaîne du registre (`assistent.faden`, un conteneur). Or il
**est** prouvé — au train 4, par la voie sûre : taper une phrase dont le verbe
est au catalogue. La conclusion n'est pas « l'écran ne s'ouvre pas », c'est
**la chaîne du registre ne décrit pas sa porte** : cette porte est une phrase,
pas un clic.

---

## Ce que ces trois passes apprennent sur le registre

Quatre constats, tous mesurés, qui valent plus que les 21 verdicts :

1. **La chaîne du registre omet parfois son préalable, et le préalable n'a
   aucune ancre.** Cinq écrans de la famille `plan` l'ont montré : leur chaîne
   commence dans une case ouverte, et le geste qui ouvre une case
   (`wochenplan.karte`) n'est pas une ancre de porte au registre. Le juge le
   signale six fois — à juste titre, et ce signalement **est** le constat.
2. **Une ancre de porte est souvent un conteneur**, et le geste est l'un de ses
   enfants (`assistent.reiter` → `assistent.reiter-heute`).
3. **Et la balise ne suffit pas à reconnaître un geste** : `wochenplan.karte`
   est un `<div>` au curseur pointeur, et c'est la case elle-même.
4. **Deux hôtes du registre ne sont pas des entrées de menu** pour le profil
   qu'on leur donne : `ln` sous einsatzleiter, `kalender` sous master.

Aucun de ces quatre n'est un défaut de l'app. Ce sont des écarts entre **ce que
le registre décrit** et **ce que l'écran offre** — exactement ce qu'une passe
d'écran est censée trouver.
