# ROUGES PREEX-2 — n°100 (P-INNEN-RELEVE, 20.12.2026)

Base : prod `97cb936e80` (`reprise/c2-hotfix-h14-1220`). Chaque fichier lancé SEUL, `TZ=UTC` puis `TZ=Europe/Berlin` (mêmes résultats dans les deux fuseaux). Aucun fichier de code touché ; épinglés : 0 ligne ; aucun générés concerné.

| Fichier | Verdict | Cause (commit) |
|---|---|---|
| `src/modules/v2/anschluss/__tests__/zufuhr-a61-1219.test.js` | DÉJÀ VERT | 5/5 sur la prod (corrigé au train 7) |
| `src/__tests__/c2-seul-vsk-r45-r58-1219/r45-repli-wache.test.jsx` | DÉJÀ VERT | 3/3 sur la prod |
| `src/__tests__/eventlog-direkt-garde.test.js` | CORRIGÉ | `aa4b24a4ab` (19.12) ajoute `scripts/dossier-audit-1219/fv-faelle.mjs`, qui nomme le journal seulement comme motif de requête à couper (`schnitt: /eventlog\|verlauf/`, réponse 500 simulée, PGlite local) : classé LECTEUR avec sa raison. Liste exacte, 16/16 |
| `src/modules/v2/ansicht/glossar/__tests__/glossar-a30.test.jsx` | CORRIGÉ | registre exact : `4a7d93629a` (fix:v2_selbst_lesen_1219) ajoute 1 ligne à `V2LageVoll.jsx` (157 → 158) ; les attentes propres à A30 (import, appel unique) inchangées. 7/7 |
| `src/modules/verwaltung/__tests__/r33-einladung-adresse-korrigiert-und-doppelt.test.js` | CORRIGÉ | registre exact : `164d54c901` (ladewache ⑦) ajoute `onClickCapture` à la cellule Konto (StammdatenSchirm.jsx) ; même condition `(isAdmin\|\|darfEinladen)` pour tête et cellule. 7/7 |
| `src/__tests__/lot-c-app-1111/p079-stammdaten-nur-lesen.test.js` | CORRIGÉ | registre exact : `164d54c901` enveloppe le bouton du bas (`StammdatenSchirm.jsx`, sorti d'App.jsx par `d03f5114bd`) ; la garde `maDarf?…:null` est inchangée. App.jsx : 0 ligne. 4/4 |
| `src/modules/v2/ansicht/choix/__tests__/rang-aus-empreinte-1219.test.jsx` | NON PROUVÉ | empreinte figée. (1) horloge : la référence (`518f694e9f`) vaut le 19.12 (vert avec l'horloge fixée au 19.12, rouge au 20.12 sur le même commit) ; (2) bisection, horloge au 19.12 : `9f027c75d4` (TERRAIN aus-octet 4/19, V2E_CSS ramenée à l'octet prod) change le DOM. Nouvelle empreinte interdite |
| `src/__tests__/c2-pilot-kopie-wort-1219/pilot-kopie-wort-1219.test.jsx` | NON PROUVÉ | empreinte figée (référence `d082c9ad32`, vert là, sans effet d'horloge). Bisection : hotfix V2 R2 du 19.12, `c88bbb7330` / `1a81538f91` / `dcc8c0d5f9` (inséparables) — changements voulus du rendu. Nouvelle empreinte interdite |
| `src/__tests__/paie-garde-breit-1219e.test.js` | NON PROUVÉ (garde) | `34466275f2` (K-GARDE-ABS) : l'exception « …lOhne… » ne vaut qu'au chemin exact relatif à la racine ; dans l'arbre temporaire du banc, `digitalOhneDokument.js` est caché par la garde, donc jamais lu |
| `src/__tests__/interaktion.repository-methodes.test.js` | NON PROUVÉ (paie) | `60d3ba112b` (C 1219d) : `gardeFsStreng` écarte par nom tout `lohn` ; le cas n°114 lit `LohnabzuegeTab.jsx` (paie) → introuvable (TypeError l. 161). Le prouver ouvrirait la paie |
| `src/__tests__/parcours-015-1111/garde-p015.test.js` | NON PROUVÉ (garde) | « LE CAS RÉEL » exige le lanceur-piège (`lanceur-sur.sh` + `env -u`, absent du dépôt) : ici, pas de proxy-piège, `NODE_USE_ENV_PROXY` ≠ 1, variables Supabase staging présentes dans le conteneur (noms seuls). Dépend de l'environnement, pas du code |
