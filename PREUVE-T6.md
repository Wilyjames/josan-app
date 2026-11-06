# Relecture adverse ma-erreichbarkeit — tour 6 (12226e080) et lot suivant (37575e946)

| tête | verdict |
|---|---|
| **12226e080** (tour 6) | **REJETÉ** : un Majeur (MJ1) |
| **37575e946** (lot suivant, delta seul) | **ACCEPTÉ** : aucun Bloquant ni Majeur propre, 6 Mineurs |
| **37575e946** comme tête de branche | **REJETÉ** tant que MJ1 n'est pas corrigé, puisqu'il le porte |

Cadre de la relecture :
- Lot `origin/coord/ma-erreichbarkeit`.
- Relecture dans un worktree jetable, avec pglite seulement et des données inventées.
- Ni prod, ni staging.
- Aucune branche de lot n'a été modifiée.

---

## I. 12226e080 — tour 6

### Identité
- 12226e080 est en avance rapide sur 458f3af59 (vérifié avec `merge-base --is-ancestor`).
- `patch-id --stable` vaut `75d391280c4672454eb5edda6a80acd2b6c6f3b2`, comme annoncé.

### Ce qui tient
- **B1' et B1'' n'ont plus de faux positif.** Une sonde fuzz (D) a joué 1498 mondes, avec un vivier de noms piège : `Ali`/`Alina`/`ali`, `José  Díaz`/`Jose Diaz`/`josé díaz`, `Max Muster`/`Maxi Muster`/`Max  Muster`, `Jon Doe`/`John Doe`. Les maId sont aléatoires ou absents, et les fiches aussi.
  - On compte 5746 destinataires, 5776 clés écrites par wa.me et 5503 par l'in-app.
  - Aucune clé n'est écrite alors qu'une cellule de ce nom est hors de tout texte parti : **0 sur wa.me, 0 en in-app**.
  - La même sonde sur 458f3af59 trouve **2544** cas sur wa.me et **516** en in-app. Elle détecte donc bien la classe B1'.
  - L'appartenance d'une cellule au texte est vérifiée par `planModell`, qui sert de modèle au texte : 5746 destinataires sur 5746 sont conformes.
- **Cellule du même nom la semaine suivante** (sonde C) : la clé porte le `tag` de sa semaine, il n'y a aucun croisement.
- **Accents, espaces doubles, sous-chaînes** : `gleicherName` et `wKey` utilisent la même normalisation (`namensSchluessel`, qui fait `clean` puis `lower`). La comparaison se fait par égalité, donc « Ali » n'attrape pas « Alina ». Les accents sont discriminants des deux côtés, de façon cohérente.
- **M1' : le clic suit la ligne dans tous les états** (sonde E).
  - Le clic part de `lage.einsaetze`, déjà filtré par la ligne : **le clic ⊆ la ligne**.
  - `gelesen`, relecture `gelesen` : ligne `[Bernd]`, clic `[Bernd]`.
  - `gelesen`, relecture en `fehler` : ligne `[Bernd]`, clic `[Bernd]`.
  - `fehler` : ligne `[Anna, Bernd]`, clic `[Anna, Bernd]`, aucune relecture.
  - AU de Bernd en `fehler` : Bernd est écarté des deux côtés.
  - `laedt` : la ligne n'a **pas de bouton** (`PlanSendenKnopf.jsx:65-72`). Si l'on appelle `planAnAlleSenden` directement en `laedt`, la porte relit avec `urlaubFreigabenLesen` et n'écarte Anna que sur une lecture `gelesen`. Elle n'écarte jamais un Urlaub qui n'a pas été lu.
- **m-401, cas annoncé** (sonde F1) : un 401 lève le garde, la lecture rend `fehler` et le registre `leseFehler` reçoit `state:verwaltung`.
- **R1** : `git diff a1d5f4678 12226e080 -- src/diagnose/gate-sweep.json` est vide. Le diff de `src/diagnose` contre la base du lot (d61b5c158) est vide aussi. Aucun artefact du LAUF 4 n'est posé.
- **Invariants.**
  - App.jsx fait 22520 lignes. Contre 458f3af59 : 2+/2−, des remplacements purs en 74 et 13024.
  - Contre la base du lot d61b5c158 : 27+/27−, tous d'une ligne (73-74 forment un hunk de 2 lignes).
  - **La ligne 73** a été touchée par des tours antérieurs : 6fda56acc (tour 1) et aac5a0346 (tour 2). Elle ne l'a pas été depuis.
  - Le nouvel import en 74 précède bien le `//` final de la ligne.
  - roles.js fait 1901 lignes et styles.js 21440.

### Majeur

**MJ1 — Un faux négatif qui ne se solde jamais : le clic renvoie le plan à la même personne à chaque fois.**
Fichiers : `src/modules/einsatzsteuerung/planSenden.js:296-307` (`waSchluesselSchreibbar`) et `planSenden.js:403` (in-app). Effets visibles en `PlanSendenKnopf.jsx:105-110` et `nichtGesendeteSchichten`.

Scénario (sonde B, rejouée sur une semaine normale et sur une semaine à cheval) :
- ma-7 a pour fiche « John Doe ». Il a « Jon Doe » le lundi et « John Doe » le mardi.
- Une cellule « Jon Doe » **sans maId et sans fiche** existe le mercredi. La ligne la montre déjà en ambre (« eingeplant ohne Mitarbeiter-Akte »).
- On clique trois fois sur « Nicht gesendete Schichten senden ». La sortie est `envois=[["John Doe"],["John Doe"],["John Doe"]]` : trois Mitteilungen et trois cloches pour John Doe.
- La clé `jon doe` n'est **jamais** écrite, et `zuSenden` reste `["John Doe"]` indéfiniment.
- Le lundi de John Doe garde sa marque « neu » alors qu'il figure dans son texte depuis le premier envoi.

Pourquoi : la cellule orpheline ne peut entrer dans aucun texte, parce qu'elle n'a pas de fiche (`ohneStamm`). Elle bloque donc pour toujours la clé partagée.

Le défaut est **introduit par ce tour**. Sur 458f3af59, le même scénario envoie une fois puis se solde (`envois=[["John Doe"],[],[]]`). Il contredit l'ordre écrit en tête de `PlanSendenKnopf.jsx` : « si un mitarbeiter a déjà reçu le planning, ça ne doit plus envoyer à ce mitarbeiter-là ». La règle « reste à envoyer » charge la personne qui a tout reçu, pas la cellule orpheline.

Piste de correction, à trancher par la coordination : une cellule qui ne peut partir vers personne (sans fiche, déjà dite « ohne Akte ») ne doit pas compter dans `draussen`. Une autre voie est de ne pas faire dépendre `offen` d'une clé que seule une telle cellule bloque.

### Mineurs

- **m1 — Faux négatif du wa.me seul pour deux homonymes, qui se solde par l'in-app** (sonde A).
  - ma-1 a pour fiche « Maxi Muster » et une cellule « Max Muster » le mercredi. ma-2 a pour fiche « Max Muster » et une cellule le vendredi.
  - Les **deux** wa.me partent, mais `max muster` n'est jamais écrit. L'écran WhatsApp affiche alors `waGesendet=[]`, et `zuSenden` vaut `["Max Muster","Maxi Muster"]`.
  - La semaine de ma-2 reste verrouillée côté MA tant qu'aucun envoi in-app n'a eu lieu, parce que `schichtFreigegeben` (`planSenden.js:79-84`) lit `wKey(tag, nom)`.
  - L'in-app, qui traite les deux dans un même lot, solde le cas (`apres=[]`). C'est une limite assumée de la règle, mais elle n'est écrite nulle part.
  - Sur le fuzz : 794 mondes sur 1498 gardent une clé manquante après le wa.me de chaque destinataire. Ce chiffre vaut 0 sur 458f3af59.
- **m2 — m-401 : le trou de la fenêtre de grâce** (sonde F2).
  - Fichiers : `src/modules/verwaltung/urlaubFreigabenLesen.js:30-38` et `src/lib/sitzung-tot.js:126-146`.
  - Après un refresh « sans effet », `sitzungTotMelden` ne lève plus le garde pendant 5 s (`sperreBis`). Un 401 en vol dans cette fenêtre est justement le cas que décrit le hotfix n°15.
  - Ce 401 passe par `storage.js:491` sans `leseFehlerMelden`. La lecture rend alors `{"stand":"gelesen","freigaben":{}}`, avec `garde=false` et `registre=false`.
- **m3 — Silence des autres clés sur un 401** (sonde F3). `state:antraege`, lu par `abwesenheitsLeser`, et `state:conf2`, lu par `abgelehntLeser`, ne s'inscrivent nulle part. Le risque reste conservateur : personne n'est écarté, et l'écriture de `state:msgs` tombe de toute façon sur une session morte.
- **m4 — Trous des bancs du lot** (mutants ci-dessous). Ni MU1 (clé de `draussen` calculée sur le nom canonique, pas sur `zellName`) ni MU3 (garde lu *avant* la lecture) ne sont tués par les 136 essais du lot. Les sondes T6 les tuent. MU1 rétablit B1' dans le sens « envoi à Max Muster ».
- **m5 — ESLint** : `'process' is not defined` sur `tour6-b1-m1-401.test.jsx` (et sur tour4/tour5). C'est le motif de toute la famille de bancs du lot. `curKey` non utilisé en `App.jsx:12873` existe déjà sur d61b5c158 : ce n'est pas imputable au lot.

### Bancs, portes, build (12226e080)
```
vitest src/__tests__/ma-erreichbarkeit                     : 14 fichiers, 136/136
tour6 + tour4 du lot sur le code de 458f3af59              : 13 ✗ / 29   (annoncé 13/29 ✓)
sonde zz-probe-t6 (11 essais) sur 12226e080                : 11/11 ; sur 458f3af59 : 7 ✗ / 11
node scripts/v10/lauf4/liens.mjs --plan --controle          : 0
node scripts/v10/lauf4/refus-motif-leer.mjs                 : 0 (0 violation sur 7487 gestes)
npm run build                                               : 0
eslint (fichiers touchés)                                   : 4 erreurs = 3 × process no-undef (bancs), curKey (préexistant)
```

### Mutants (12226e080)

| mutant | cible | banc du lot | sondes T6 |
|---|---|---|---|
| MU1 | `draussen` sur `e.name` (pas `zellName`) | **survit** | tué (3) |
| MU2 | in-app sans filtre `schreibbar` | tué (2) | tué (3) |
| MU3 | garde 401 lu avant la lecture | **survit** | tué (1) |
| MU4 | `freigabenStand` ignoré | tué (1) | tué (1) |
| MU5 | `abwesenheitsPruefer` au lieu de `planAusschluss` | tué (2) | tué (1) |
| MU6 | 401 sans inscription au registre | tué (1) | survit |
| MU7 | `an.includes` au lieu de `gleicherName` | survit | survit (variante qui ne fait que des faux négatifs) |
| MU8 | `names` au lieu de `add` (in-app) | tué (2) | tué (1) |

Le banc du lot tue 5 mutants sur 8. Avec les sondes T6, on en tue 7 sur 8.

Sorties brutes (extraits) :
```
PROBE6 A {"names":["Max Muster","Maxi Muster"],"keys":["09.11-15.11.26_maxi muster"],"zuSenden":["Max Muster","Maxi Muster"],"waGesendet":[],"inapp":["Max Muster","Maxi Muster"],"apres":[]}
PROBE6 B {"envois":[["John Doe"],["John Doe"],["John Doe"]],"keys":["09.11-15.11.26_john doe"],"zuSenden":["John Doe"],"ohneAkte":["Jon Doe"]}
   (458f3af59) {"envois":[["John Doe"],[],[]],"keys":["…_john doe","…_jon doe"],"zuSenden":[]}
PROBE6 D {"welten":1498,"nNames":5746,"nMsgs":3729,"keysWa":5776,"keysApp":5503,"fpWa":0,"fpApp":0,"textOk":5746,"fnWa":794}
   (458f3af59) {"keysWa":8320,"keysApp":6019,"fpWa":2544,"fpApp":516,"fnWa":0}
PROBE6 E {"gelesen_relu_ok":{"ligne":["Bernd B"],"clic":["Bernd B"]},"gelesen_relu_fehler":{"ligne":["Bernd B"],"clic":["Bernd B"]},
          "fehler_relu_ok":{"ligne":["Anna Muster","Bernd B"],"clic":["Anna Muster","Bernd B"],"relu":0},
          "laedt_relu_ok":{"ligne":["Anna Muster","Bernd B"],"clic":["Bernd B"],"relu":1},"fehler_AU":{"ligne":["Anna Muster"],"clic":["Anna Muster"]}}
PROBE6 F1 {"stand":"fehler","registre":true}
PROBE6 F2 {"stand":"gelesen","freigaben":{},"garde":false,"registre":false}
```

---

## II. 37575e946 — lot suivant (D4 et absence accordée, « Letzte Erinnerung »)

### Identité
- 37575e946 est en avance rapide sur 12226e080.
- `patch-id --stable` vaut `a4924a55ca931801d672e056a34c55e889f2b2b9`, comme annoncé.

### Ce qui tient
- **Migration `20261106150200`** : posée nulle part par ce relecteur, et rejouable (le banc du lot rejoue la migration). `bestaetigung_offen` garde une **signature unique à 4 arguments**.
- **Équivalence SQL / deckung.js.** La sonde `sondes/zz-probe-t6-sql-pglite.test.js` passe 35 cas à `bestaetigung_offen_anwesend` d'un côté et à `planAusschluss`/`deckendeAbwesenheit` de l'autre, sur les mêmes cellules. Les cellules couvrent un homonyme `Jon Doe` m7 et une cellule `Jon Doe` sans maId.
  - **32 cas sont identiques** :
    - Freigabe absente, `null`, `freigegeben`, `offen`, `abgelehnt`, `false` ou `{}` ;
    - verwaltung illisible, pour un Urlaub comme pour un Krank ;
    - demi-journée ;
    - `deletedAt` vide, `0`, `false`, `"0"` ou daté ;
    - `bis` vide, `null`, absent ou `" "` ;
    - homonyme par nom, `mitarbeiterId` vide ou avec espaces, maId d'un autre ;
    - `von` horodaté ;
    - type en majuscule, statut `beantragt` ;
    - Urlaub d'id `0` ou sans id ;
    - date au format allemand, `von` absent.
  - Les **3 divergences** sont détaillées en m6 et m7.
- **event_log et lecture** : les fonctions de lecture sont `stable`. Trois lectures avec un antrag invalide écrivent 0 ligne (`{"vor":0,"nach":0}`).
  - Seul le lauf `bestaetigung_erinnern` écrit, et il écrit **1 ligne par appel**, agrégée (`anzahl`, au plus 20 ids).
  - Le lauf est appelé par `ma_fristen_glocken`, cron `23 6 * * *` (une fois par jour), et n'est pas exécutable par anon ni par authenticated.
  - On a donc **au plus 1 ligne par jour**, sans risque d'inondation.
- **Fuite médicale : aucune.**
  - `bestaetigung_erinnerungen_woche` rend `TABLE(ma_id text, stufe integer, am timestamptz)`.
  - D4 ne rend aucun type au client. Ses textes de cloche sont neutres.
  - `bestaetigung_abwesenheiten` et `bestaetigung_offen_anwesend` (qui portent `von`/`bis`/`aid`) n'ont pas d'EXECUTE pour anon ni pour authenticated (vérifié avec `has_function_privilege`).
  - Le journal `antrag_ungueltig` ne porte que des ids opaques.
- **Droits.** `bestaetigung_erinnerungen_woche` demande Dispo **et** `plan.select`, sinon 42501. Seul authenticated a EXECUTE. Les mutants S3 (`plan.select` ôté) et S6 (EXECUTE donné à anon) sont tués.
- **Épingle du tour 5 restreinte** (`tour4-d4-p2-pglite.test.js:96-98`) : la restriction est **légitime**.
  - L'épingle interdisait `state:antraege`/`urlaubFreigaben` dans `bestaetigung_offen` **et** `bestaetigung_erinnern`. C'était le gel de l'extension SQL retirée au tour 5, en attente de décision.
  - Le lot suivant est cette décision. L'épingle garde la pureté de la règle « offen » (`bestaetigung_offen`), sa raison est écrite, et le nouveau banc couvre le lauf.
  - La moitié « date impossible n'arrête rien » est conservée.
- **App.jsx.** 22520 lignes. Contre 12226e080 : 3+/3−, des remplacements purs en **74, 12830 et 13087**.
  - Contre la base du lot d61b5c158 : tous les hunks sont d'une ligne (73-74 forment un hunk de 2). Les lignes tenues par le lot sont 74, 12830, 13024 et 13087.
  - Les imports de la ligne 74 précèdent le `//`.
  - Le hook en 12830 est appelé au premier niveau de `WhatsAppExport`, sans `return` avant.
  - roles.js 1901, styles.js 21440, `src/diagnose` sans diff.

### Mineurs
- **m6 — Date invalide : le SQL n'applique pas la règle de deckung.js.**
  - Sorties : `bis 2026-11-31` donne `sql:[]` et `js:[lundi, mardi]` ; `von 2026-02-30` donne le même écart.
  - Le client couvre par comparaison de texte, alors que le SQL ignore l'antrag (comme il le déclare).
  - Conséquence : une personne que le client tient pour absente, malade compris, reçoit la cloche « Schicht bestätigen ».
  - Le choix est annoncé, compté et journalisé, mais la phrase « même règle que deckung.js » est fausse sur ce point. Il faut l'écrire, ou aligner le client.
  - Fichier : `20261106150200_*.sql`, `bestaetigung_offen_anwesend` (`where a.gueltig`).
- **m7 — NBSP.** Un antrag nommé `"JON  DOE"`, sans `mitarbeiterId`, couvre en JS (`/\s+/` attrape le NBSP) mais pas en SQL : `public.namens_schluessel` (migration 20260912140000) ne réduit pas U+00A0 sous pglite (`"JON  DOE"` → `"jon  doe"`). Ce helper est **préexistant**. Le constat T5 « NBSP → jon doe en SQL » n'est **pas reproduit** ici.
- **m8 — Mutant S5** (branche par nom même quand `mitarbeiterId` est posé) : **non tué** par le banc du lot. Le cas « mitarbeiterId d'un autre » y garde une cellule ouverte par un autre jour. La sonde T6 le tue (2 divergences).
- **m9 — `search_path`.** Les 5 fonctions SECURITY DEFINER ont `search_path=public, pg_temp`, pas `''`.
  - C'est la convention de la maison : 310 migrations l'utilisent, contre 9 avec `''`.
  - Les objets sont qualifiés `public.` et `pg_temp` est en dernier, donc le risque est faible.
  - Si la règle du LAUF 4 exige `''`, ce point devient un écart.
- **m10 — Vermerk incomplet.** `erinnerungFuer` (`src/modules/bestaetigung/erinnerungenWoche.js:42-48`) ne rapproche que par les maId des cellules. Une personne que le SQL rattache par son nom (cellule sans maId, `mitarbeiter.source_key`) n'affiche jamais « Letzte Erinnerung ».
- **m11 — ESLint sur les bancs** : `process` no-undef (2 fichiers) et `no-useless-assignment` en `lot-d4-abwesenheit-letzte-pglite.test.js:196`.

### Bancs, portes, build (37575e946)
```
vitest src/__tests__/ma-erreichbarkeit           : 16 fichiers, 164/164
bancs du lot suivant sur le code de 12226e080     : 20 ✗ / 31
coût : banc « 350 cellules × 3000 antraege < 300 ms » vert
sonde SQL : 35 cas, 32 identiques, 3 divergences (m6 ×2, m7)
liens.mjs --plan --controle : 0 ; refus-motif-leer.mjs : 0 ; npm run build : 0
eslint (fichiers touchés)   : 5 erreurs = 2 × process + no-useless-assignment (bancs), curKey (préexistant)
```

### Mutants SQL (37575e946)

| mutant | cible | banc du lot | sonde T6 |
|---|---|---|---|
| S1 | `where a.gueltig` ôté | tué | — |
| S2 | verwaltung illisible : l'Urlaub couvre | tué | — |
| S3 | `plan.select` ôté de la garde | tué | — |
| S4 | `deletedAt` ignoré | tué | — |
| S5 | nom même quand `mitarbeiterId` est posé | **survit** | tué (2 divergences) |
| S6 | EXECUTE donné à anon | tué | — |

```
PROBE6SQL secdef  bestaetigung_{abwesenheiten,erinnern,erinnerungen_woche,offen,offen_anwesend} prosecdef=true search_path=public, pg_temp ; bestaetigung_iso_tag non secdef
PROBE6SQL execute seul bestaetigung_erinnerungen_woche/authenticated=true ; tout le reste false (anon et authenticated)
PROBE6SQL event_log lectures {"vor":0,"nach":0}
```

---

Sondes : `sondes/zz-probe-t6.test.jsx`, `sondes/zz-probe-t6-sql-pglite.test.js`. Mutants : `sondes/mut6.py` (JS), `sondes/mutsql.py` (SQL). Chaque sonde se place dans `src/__tests__/ma-erreichbarkeit/`. Un mutant s'applique avec `python3 sondes/mut6.py <worktree> MUx`.
