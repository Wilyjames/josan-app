# T14 — fusion (M40-T14F, mission 3 de M40, décisions M10 87, 90, 91 ; D10 de M40)

**Branche** : `m10/a-t14-fusion-1204` @9505d2bcdb — partie de A3 `m10/a-t14-1204` @aad2f945c4 (décision 91), greffes de l'ancien conteneur `m10/zw-paie-schritt-stufe3-1204` @d2f917e5c6, un commit par greffe. Auteur M40-T14F. Aucune PR, aucun force-push, rien posé (ni staging ni prod).

## 1. Greffes faites

| # | Commit | Greffe | Preuve |
|---|---|---|---|
| (a) | — | Défaut « paie par nature » null au lieu de false : **absent chez A3**. A3 n'a pas de garde « nature » ; `netz_paie_schritt_lohn` rend un booléen pour les 227 étapes du modèle prod. Pas de greffe à faire. Le banc ② le fixe pour la suite : jamais null, et la 1re étape d'un Ablauf mixte n'est paie que si elle est Lohn. | greffes ② |
| (b) | b67abb75e0 | Banc `netz-t14-fusion-greffen-1204-pglite` : les cas de l'ancien conteneur absents chez A3, adaptés sans affaiblir (①–⑧). | 10 cas |
| (a') | 6dc58f29f1 (rouge d'abord dans b67abb75e0) | **Défaut réel trouvé chez A3 par ⑤** : un Ablauf classé paie par la Leitung (Einstufung, `geaendert_von` non nul) ne restait pas paie en entier sous `netz:paie_schritt_1204`. Greffe tirée de `netz_paie_schritt_natur` : fonction `netz_paie_schritt_leitung(text)` dans 200300 (jamais null, service_role seulement). Avec la greffe : inverse, manifeste et liste NEU du banc A3 (renforcée). | ⑤ rouge → vert |
| 87 | 5df91a0000 (rouge) → 5b75580de5 | Décision 87, une ligne dans `reglerSimulation.js` `geldGeste` : `(schutz === "kunde" && !kundeFrei)`, avec `kundeFrei = verlauf.geld_stufe1.kunde_frei === true`. La valeur par défaut false redonne le jumeau d'hier. | 164 écarts avant → 0 sous AUS |
| ⑦ | ed838a7fdf | Jumeau = moteur. Clé kunde AUS : 0 écart. Clé AN : le jumeau n'est jamais plus strict que le moteur. L'égalité complète est en `it.fails` (40 gestes, voir §6). | ⑦ |
| AUS | d579bf58b1 | Banc AUS durci (relecture-2 §14) : Cockpit sans la carte = base **à l'octet (md5)** au lieu de la longueur, et une seule carte. | client + AUS |
| visuel | 954b873535, 7a3801341f | Porte visuelle (relecture-2 §14 NON) : scène sous `.app-bg` (police de l'app au lieu de Times). La carte nomme l'Ablauf par son modèle, l'étape avec son titre et la Glocke par `GLOCKE_TEXT` ; repli `lesbarerName`, plus d'id brut. | captures §5 |
| ⑧ | 85a54aab88 | Ancien ① et ⑧ : un passage du moteur au volume **sous AUS = base** (les 3 inverses du lot joués dans une transaction annulée, md5 de la réponse et de l'état normalisé) ; passage AN < 1 s. | ⑧ |
| ① | c88985b355 | Condition 4, valable aussi sur la chaîne de l'intégration 6 (200010). | ① + rejeu int. 6 |
| Chromium | 923abd888c | Aucun « undefined / null / NaN » dans la carte : c'était le défaut de l'ancienne carte, FUSION.md §1. | Chromium |
| ⑥b | 9505d2bcdb | D10 : toute la chaîne, les quatre clés du lot AN. 200320 appelle les fonctions de 200310 sans erreur. | ⑥b |
| doc | eaec5ea185 | ETAT-CIBLE : Zurücksetzen de la proposition = `netz_stufe3_vorschlag_zuruecksetzen`. La remarque nommait encore `netz_steuerung_zurueck`, qui défait plus (R5). | t12 |

## 2. Greffes refusées (et pourquoi)

- **« Le nom dit la paie → tout l'Ablauf paie » (NATUR : abwesenheit_ersatz, urlaub_antrag, monatsabschluss_lohn, vorschuss)** : refusée. Elle contredit le banc A3 et la décision de la propriétaire « paie classée PAR ÉTAPE ». A3 libère `abwesenheit_ersatz#2`. Le banc ③ garde toutefois : les gestes d'Ablauf de NATUR restent paie ≤ 1, et un Ablauf classé paie **par la Leitung** reste paie en entier (a'). → question 1 à M3.
- **Sémantique de la proposition de l'ancien conteneur** (`netz_stufe3_versionen`, proposition gardée à part sans écrire `netz_motor_stufen`) : refusée. C'est une architecture différente. A3 écrit une version par `netz_steuerung_anwenden` et descend exactement par `netz_stufe3_vorschlag_zuruecksetzen`, ce qui couvre le même besoin (Zurücksetzen exact). Le défaut R5 de `netz_steuerung_zurueck` est constaté par le banc A3 ⑤.
- **Bancs client de l'ancien conteneur** (AUS 15, rendu 8, navigateur 1) : refusés. Ils gardent NetzStufe3Teil, NetzSteuerung, EntlastungKarte et LernKarte de l'ancien conteneur, qui ne sont pas greffés. Les gardes équivalentes sur la carte A3 existent : AUS md5, rendu, Chromium.
- **Ancien ③ « netz_paie_schritt_klassen = le juge »** : non repris. Il est redondant avec le banc A3 ④ (setter 22023) et avec les greffes ②/③ qui comparent les classes du juge étape par étape.
- **Modification sur place de 200000 (T0-bis de l'ancien conteneur)** : refusée selon la décision 90. 200310 est gardée, 200000 n'est pas touchée. Voir §3.

## 3. Migrations, ordre de pose, inverses

Ordre de pose (après T0 200000, et après 200010 de l'intégration 5 sur la chaîne de l'intégration 6) :
1. `20261204200300_netz_paie_schritt.sql` (+ `netz_paie_schritt_leitung`, greffe a')
2. `20261204200310_netz_kunde_stufe3.sql` (T0-bis : `netz_geld_stufe1_verlauf` porte `-- lot T14`, `'kunde_frei', true`)
3. `20261204200320_netz_stufe3_vorschlag.sql`

Inverses, dans l'ordre inverse et **avant** celle de T0 : `20261204200320_…_inverse` → `20261204200310_…_inverse` → `20261204200300_…_inverse` → (T0) `20261204200000_…_inverse`. Les inverses de 200300 et 200320 refusent (55000) tant que leur clé est AN. L'inverse de 200300 refuse aussi tant que 200320 est posée.

Aucune migration neuve dans cette fusion : la greffe (a') est ajoutée à 200300, qui n'est pas posée. Les minutes des numéros sont inchangées.

**Décision 90 / D10 / D12 (cas retenu : 200310 gardée, 200000 intacte)**. Vérification sur le bus à 04.12 ~21:20Z :
- 200000 n'est posée **ni en prod** (prod 24e94a47d2 : `git ls-tree` sans 20261204200000) **ni en staging** (aucun journal de pose de M3 ne la cite ; ARBITRAGE-FUSION-M10-1204 §2 la dit non posée).
- Elle est portée par l'intégration 5, qui se pose **avant** l'intégration 6 (décision 90).
- Lecture validée par M40 (D12) : seul l'ordre de pose compte. La branche garde donc 200310, ne modifie pas 200000 et ne touche pas les bancs T0 de l'intégration 5.

**Repli** (seulement si M3 décide de poser l'intégration 6 sans l'intégration 5) : T0-bis sur place dans 200000, en un seul commit.
- **Déplacer dans 200000** :
  - les fonctions neuves de 200310 (①–③) : `netz_kunde_stufe3_an()`, `netz_kunde_stufe3_tx()`, `netz_kunde_stufe3_geldwort(text)`, `netz_kunde_stufe3_geld(text,int,text,text)`, avec leurs droits ;
  - les lignes « -- lot T14 » de ④ (`netz_motor_stufe`) et de ⑤ (`netz_geld_stufe1_verlauf`).
- **Retirer** 200310 et son inverse.
- **Inverse de T0** : y ajouter le `drop` des 4 fonctions.
- **Manifeste** : déplacer les entrées 200310 sous 200000.
- **ETAT-CIBLE** : le champ `migration` de `netz:kunde_stufe3_1204` devient 200000.
- **Bancs T0** : retirer aussi les lignes T14 avant la comparaison à l'octet.
- **200320 reste inchangée** : elle n'appelle que `netz_kunde_stufe3_tx()` (l. 75), `netz_kunde_stufe3_geld(...)` (l. 76 et 79) et `netz_kunde_stufe3_an()` (l. 156). Ces noms ne changent pas, donc la carte ne tombe pas en erreur.

Preuve que ces appels tiennent sur toute la chaîne, clés AN : greffes ⑥ (T0 + paie_schritt + stufe3_vorschlag) et **⑥b** (les quatre clés, kunde_stufe3 compris). Les appels de 200320 vers 200310 passent sans erreur. Sur la branche, `schalter = {paie_schritt, geld_stufe1, kunde_stufe3} = true`. Aucune branche « surplace » n'est créée (D12).

**Condition 4** : le dernier corps posé de `netz_zwilling_verlauf` est celui de 200000 (branche du lot) ou de 200010 (chaîne de l'intégration 6). Il porte « -- lot T0 » et appelle `netz_geld_stufe1_verlauf`, dont le dernier corps (200310) porte « -- lot T14 » et `'kunde_frei', true`. Le corps en base, lignes T14 retirées, est égal à celui de T0 à l'octet. Prouvé par `pg_get_functiondef` après rejeu PGlite de toute la chaîne : banc ① sur la branche, **et sur la tête de l'intégration 6 @ffdf8525a7 plus les 3 migrations T14** (rejeu à blanc, rien poussé : 1/1 vert).
→ **Écart avec la lettre de la condition** : dans le dessin de A3, T14 ne redéfinit pas `netz_zwilling_verlauf`. La ligne « -- lot T14 » est dans la fonction auxiliaire appelée par le corps T0. Il n'y a donc pas d'ordre à imposer entre 200010 et 200300 (FUSION.md §1 « Ordre de pose » est sans objet). Question 3 à M3.

## 4. Clés et ordre d'allumage

Toutes restent **AUS** (clé absente), jusqu'au GO M3 :
1. `netz:geld_stufe1_1204` (T0)
2. `netz:paie_schritt_1204` (sans effet sans T0)
3. `netz:stufe3_vorschlag_1204` (serveur + client, Leitung seule)
4. `netz:kunde_stufe3_1204` : **jamais avant la propriétaire** (décision 87 : le jumeau suit déjà ; 40 écarts connus §6).

## 5. Bancs (UTC et Europe/Berlin, `--maxWorkers=1`, bancs lourds sous `flock /tmp/banc.lock`)

| Groupe | UTC | Europe/Berlin |
|---|---|---|
| T14 pglite (paie-schritt + stufe3-vorschlag) | 20/20 | 20/20 |
| Greffes `netz-t14-fusion-greffen-1204-pglite` (①–⑧, ⑥b) | 10 + 1 échec attendu (⑦ égalité kunde AN, `it.fails`) | 10 + 1 échec attendu (⑦ égalité kunde AN, `it.fails`) |
| Client + AUS md5 + design.schrift-einheitlich | 16/16 | 16/16 |
| Chromium carte Stufe 3 (390/1280, clair/sombre ; aucun undefined/null/NaN) | 1/1 | 1/1 |
| t12-etat-cible | 6/6 | 6/6 |
| Légers : p4, p6, paie-7, l5b, Cockpit (33 fichiers, reglerSimulation compris) | 325/325 | 325/325 |
| gleichlauf | 23/23 | 23/23 |
| echt-alles | 38/38 | 38/38 |
| echt-anwenden | 21/21 | 21/21 |
| echt-fortsetzen | 13/13 | 13/13 |
| netz-motor-1201 / 2 / 3 | 10 / 11 / 9 | 10 / 11 / 9 |
| reglage-schutz (1, 3, 4, 5) | 11 / 9 / 10 / 8 | 11 / 9 / 10 / 8 |
| schutz-erweitert | 14/14 | 14/14 |
| steuerung-1201 / steuerung-4 | 7 / 10 | 7 / 10 |
| vertretung | 24/24 | 24/24 |
| signal-schwelle-gleich | 10/10 | 10/10 |
| geld-stufe1 (T0) | 17/17 | 17/17 |
| `node scripts/db-manifest.mjs vergleich` | 0 écart (2589 acceptés) | — |
| `npx vite build` | 140 assets | 140 assets |
| eslint (fichiers changés) | 0 | — |
| Condition 4 sur intégration 6 @ffdf8525a7 + 200300/310/320 (rejeu à blanc) | 1/1 | — |

Aucune borne relevée, aucune assertion relâchée : les modifications des bancs existants les renforcent (liste NEU, md5 au lieu de la longueur, Chromium sans undefined). Pas de lookbehind dans src. Aucun fichier intouchable ni aucun fichier de paie modifié ; condition 5 tenue, car le calcul de paie n'est ni changé ni lu. Le passage AN mesuré au volume en ⑧ est sous 1 s.

Porte visuelle de la carte Stufe 3, relecture-2 §14 NON. Défauts et corrections :

| Défaut (avant) | Corrigé (après) |
|---|---|
| Police à empattements (Times) : la scène n'était pas sous `.app-bg` | Scène sous `<main className="content app-bg">`, comme la prod : police de l'app |
| « abwesenheit_ersatz · Schritt 2 » : id d'Ablauf brut | Nom du modèle de l'Ablauf (lecture staging, fixture E1), puis « : <titre de l'étape> » quand le modèle le porte ; repli `lesbarerName` |
| « glocke:fz_protokoll_sehr_lang_… » : id de test brut | Signal « Signal „<GLOCKE_TEXT[typ].ereignis>“ », vraie Glocke de prod (`glocke:fahrgemeinschaft_fahrzeug_problem`) ; aucun texte inventé |
| Ancien défaut « undefined → undefined » (FUSION.md §1) | Absent ; le banc Chromium l'interdit désormais (`not.toMatch(/undefined\|null\|NaN/)`) |

Porte visuelle : captures avant et après (390/1280, clair/sombre) dans `travail/M10/captures-visuel-1204/t14/fusion-stufe3-vorschlag-*-{vorher,nachher}.png`.
- Avant : police serif, ids bruts.
- Après : police de l'app, Ablauf et étape nommés, Glocke par son texte.
- Regardées une à une : pas de débordement, contraste tenu, 2 graisses.

## 6. Écarts avec FUSION.md (pour M3)

1. **Base = A3**, pas l'ancien conteneur (décision 91, contraire à FUSION.md §1 « base = ancien conteneur »).
2. **200310 gardée** (décision 90), alors que FUSION.md recommandait la modification sur place de 200000.
3. **NATUR non greffée** (§2).
4. **Condition 4 tenue par la fonction auxiliaire** (§3), et non par un corps T14 de `netz_zwilling_verlauf`.
5. **Jumeau sous `netz:kunde_stufe3_1204` AN : 40 gestes où le jumeau est plus large que le moteur.** Ce sont des sujets kunde, plan ou extra que le moteur garde ≤ 1 parce qu'un mot d'argent est dans une étape (`netz_kunde_stufe3_geld`). La liste `geld` du verlauf ne porte que l'argent classé par l'Einstufung, et `geldGeste` ne sait pas dire « geste d'Ablauf seulement ». C'est en `it.fails` dans ⑦ ; la clé reste AUS.
   - **Ce que l'`it.fails` documente** : l'égalité complète jumeau = moteur, geste par geste, sous `netz:kunde_stufe3_1204` AN. Elle échoue aujourd'hui sur exactement ces 40 gestes, que le banc affiche. Le `it` voisin, lui vert, garde le sens sûr : le jumeau n'est jamais plus strict que le moteur, et clé AUS donne 0 écart.
   - **Quand il doit passer au vert** : quand A13 aura complété le protocole `geld_stufe1` du verlauf, avec une liste des sujets « argent par un mot dans une étape / geste d'Ablauf seulement », et `geldGeste` qui la lit. L'égalité tiendra alors, et vitest fera échouer l'`it.fails`. C'est voulu : à ce moment, on le change en `it` dans le même commit. C'est aussi une condition préalable à tout allumage de `netz:kunde_stufe3_1204`, qui reste de toute façon soumis à la propriétaire (D13).
6. **Passage ⑥** : dans ce monde de banc, le passage qui suit la proposition n'a exécuté aucune action (lohn exécutées = 0, vérifié ; ~0,5 s). La garde « aucune action Lohn » est donc vraie, mais elle n'est pas exercée sur une action candidate.
7. Questions de l'ancien rapport T14 toujours ouvertes : `material_verlust#5` et `neueinstellung#1/#3` (mot de paie, gardés à 1 ; le banc ② fixe `material_verlust#5` = Lohn) ; proposition à 1,0–1,2 s sans borne ; alignement de `katalog.js`.
8. **Fusion dans l'intégration 6** (essai à blanc, annulé) : 9 conflits, aucun dans une migration. Fichiers : `docs/schalter/ETAT-CIBLE.json`, `supabase/baseline/manifest-abweichungen.json`, `NetzCockpit.jsx`, et les bancs `netz-echt-alles-1202`, `netz-echt-anwenden-1202`, `netz-geld-stufe1-1204`, `netz-motor-2-1201`, `netz-motor-3-1201`, `vertretung-pglite`. Ce sont des listes et des accroches des deux côtés, à résoudre par l'intégrateur (A16c) en gardant les deux.

## 7. Questions

1. **M3** : NATUR. Un Ablauf dont le nom dit la paie (abwesenheit_ersatz …) doit-il rester paie en entier sans classement de la Leitung ? Aujourd'hui, non (décision « par étape ») ; la Leitung peut le classer, et la greffe a' le tient.
2. **M10 / A13** : les 40 gestes « mot d'argent dans une étape » sous la clé kunde. Faut-il compléter le protocole `geld_stufe1` (une liste « geste d'Ablauf seulement ») et `geldGeste` ? Un lot à part, avant tout allumage de `netz:kunde_stufe3_1204`.
3. **M3** : la condition 4 tenue par la fonction auxiliaire appelée depuis le corps T0 (et non par un corps T14 du jumeau) est-elle acceptée ?
4. **M10** : faut-il un banc ⑥ dans un monde où le passage a une action Lohn candidate ? Le monde actuel n'en a aucune.
