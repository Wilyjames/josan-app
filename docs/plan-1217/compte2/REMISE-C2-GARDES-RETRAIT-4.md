# REMISE C2-GARDES-RETRAIT-4 → nouvelle fenêtre (22.12.2026, 08:0xZ)

Ordre COORD2 07:57Z : passage à Opus 5.6 ; cette fenêtre s'arrête après cette remise.
Mission d'origine, règles et historique complet : compte2/etat/C2-GARDES-RETRAIT-4.md (7 rubriques) et compte2/PRETS.md.
Règles rappelées : changement visible = clé AUS + fiche docs/schalter ; jamais la vraie base, ni vrai nom, ni montant réel ;
pas de git add -A, stash, --no-verify, force-push, PR, rebase ; commits `git -c user.name=COMPTE2 -c user.email=compte2@bus commit` ;
on ne pose rien. Rendu : branche c2/gardes-retrait4-qN-1222, voisins UTC + Berlin sans nouvel échec, générés --pruefen,
`python3 docs/plan-1217/controle/lot_fini.py <branche> <sha11> COORD2 C2` → CONTROLE-OK, ligne PRÊT, send_message @parent.

## FAIT (tout CONTROLE-OK, PRÊT dans compte2/PRETS.md)
| paquet | branche | sha | où |
|---|---|---|---|
| p1…p8 | c2/gardes-retrait4-p1…p8-1221 | voir état | vague 1, posés |
| q1, q2 | c2/gardes-retrait4-q1/q2-1222 | — | prod h88 |
| q3 | c2/gardes-retrait4-q3-1222 | b5aa3068fe | h89 |
| q4 | c2/gardes-retrait4-q4-1222 | 2daa51b619 | h89 |
| q5 | c2/gardes-retrait4-q5-1222 | 7a2b18b81d | h89 |
| q11 | c2/gardes-retrait4-q11-1222 | 96f4924f75 | h89 (tête) |
| q6 | c2/gardes-retrait4-q6-1222 | c719537d5d | → h90 ; **son morceau r58-fg-echt-chromium entre en conflit avec la correction r58 de COORD2 dans h89 : le laisser tomber** |
| q7 | c2/gardes-retrait4-q7-1222 | db76f3c2d7 | en attente |
| q8 | c2/gardes-retrait4-q8-1222 | 4bcf1013fa | → h90 |
| q9 | c2/gardes-retrait4-q9-1222 | 486786db18 | en attente |
| q10 | c2/gardes-retrait4-q10-1222 | 37c0553b04 | en attente |
| q12 | c2/gardes-retrait4-q12-1222 | 9c97721598 | en attente (base h89) |
| q13 | c2/gardes-retrait4-q13-1222 | be9f1dc698 | en attente (base h89) |
Fusions (merge-tree) : q7…q13 propres deux à deux et avec h89 ; seul conflit = q6 × h89 sur r58 (ci-dessus).
REMISE-GARDES-4 : (1) bancs PAIE_NAME, (2) instantanés fichenIndex/schalterManifest, (3) points 2 et 5 de GARDES-2 : FAITS.
Ordre 05:22Z hint-orange / aud-d10 : relevé fait, aucun vrai défaut de paie (2 type=number = Lohnart step=1 ; 3 « hint warn » =
commentaires) → q13 ouvre ces bancs, pas de paquet app.

## RESTE
### A. (4) pglite-ausschluss + serveur-ausschluss — le gros morceau
vite.config.js exclut de la suite les bancs de scripts/pglite-ausschluss-1219.json (1 693) et scripts/serveur-ausschluss-1219.json
(427) — 2 057 fichiers distincts, listes nées de la garde de paie. But : les remettre dans la suite, sauf les rouges, gardés
dans une liste NOMMÉE avec leur raison.
- Liste exacte, en 14 lots de 150 : compte2/remise-c2-gardes-retrait-4/lot-00.txt … lot-13.txt.
- Script : compte2/remise-c2-gardes-retrait-4/aus-lauf.sh.txt (config temporaire = vite.config.js sans les 2 lignes d'exclusion ;
  un JSON vitest par lot ; relancé, il saute les lots finis). Base utilisée : h86 ; refaire sur h89 (96f4924f75) ou plus récent.
- Durée : ~30 min par lot sur 4 cœurs → tâche de fond (limite 2 h : relancer). Puis la même chose en TZ=Europe/Berlin.
- Faits en UTC (sur h86) : lot-00 148/150 vert, lot-01 142/150 vert. lot-02 à lot-13 : NON faits.
- Rouges trouvés :
  - lot-00 : audit-selbst-1219/audit-selbst-pglite.test.js (③ Stopp Planung → autopilot_an('plan')) ;
    audit-selbst-1219/selbst-d124-ordre-pglite.test.js (① ordre 510000…670000).
  - lot-01 : design.klassen-existieren.test.js ; auto-geld-1214/geld-autopilot-lexoffice-pglite.test.js (migration
    20261221950000_autonomie_ohne_deckel_1221.sql : fonction geld_lexoffice_gewarnt_am) ; b51-auto-max/auto-max-pglite.test.js
    (⑥ projekte-deckel 600000) ; c2-langsam-1219/langsam-daumen-1219-chromium.test.js et c2-langsam-c1-1219/langsam-c1-1219-chromium
    (temps sous charge — à revoir seuls) ; c3-szenarien-echt-1219/szenarien-echt-1219.test.jsx ; chiffres-einsatz-1215 (② ⑤) ;
    einsatz-ruhig-1215 (⑤ fiches/manifeste).
  Plusieurs rouges peuvent venir de h86 (vieille base) : refaire sur h89 avant de conclure.
- Paquet attendu : vite.config.js sans les deux exclusions + une liste nommée des rouges restants (fichier, raison) ;
  adapter/régénérer pglite-ausschluss-1219.mjs / serveur-ausschluss-1219.mjs (--pruefen) en conséquence.
### B. Petits restes
- scripts/lauf4/liens.mjs : paieTore/istPaie (nettoyage cosmétique, garde déjà neutre).
- hors-service-1219 : scripts css-feinschliff rendus inertes par la garde.
- src/__tests__/c2-vsk…/_schluessel.js : ausgeschlossen/istPaie.
- GARDÉ exprès (règles produit, ne pas toucher) : code d'app qui cache la paie (un MA ne voit pas les salaires, champs sensibles
  hors ligne, Planspiel) ; bancs qui importent signale.js, hotfixTexte1214, zwilling.js ; garde-p015, verw-c-sondes (Supabase/réseau).

## PIÈGES
- pglite-ausschluss-1219.mjs --pruefen DÉRIVE déjà sur la base (docs/c3/garde-pglite-1219-bancs.txt) : même dérive = OK.
- Disque limité : supprimer les worktrees finis ; node_modules par lien symbolique vers /home/user/josan-app/node_modules.
- Bancs sensibles à la charge (verts seuls) : liens ④, banc-spielen, liens-format ③, c2-langsam* ; comparer base et branche
  dans les mêmes conditions (cmp « fichier > test »).
- lernen-1219 a besoin de maxBuffer 64 Mo sur git ls-files ; pupitre-probe-1218 ① épingle le nombre de lignes de PultRegler.
- LIENS-PLAN (lauf4/liens ⑨) dépend de l'arbre entier : relancer liens.mjs puis --plan après fusion.
- Ne jamais réécrire une regex « globale » sur plusieurs fichiers (des virgules d'autre code ont sauté une fois) : enlever les
  éléments un par un.
