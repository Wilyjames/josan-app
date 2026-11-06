# R7 · ist-maid — note de jeu (coordination seule)

Outil : `scripts/reparatur/r7-ist-maid.mjs` (coord/ist-maid-r7 cf78989ec).
Requête de contrôle : `docs/IST-MAID/r7-comptage-ist-maid-sur.sql` (lecture, comptes seulement).
Les écritures sont jouées **uniquement par la coordination**. Rien ici ne se joue avant
le verdict de contre-relecture sur coord/ist-maid 9a569fb18 et coord/ist-maid-r7 cf78989ec.

Aucun nom, aucune clé, aucune heure dans les comptes : la requête ne rend que `motif, anzahl`,
l'outil n'imprime que des clés de case et l'id court (8 caractères) du maId.

---

## 0. Préalables (une fois)

1. **Écrivain d'abord.** Le train qui porte coord/ist-maid (l'app pose le maId de la cellule)
   est en ligne sur le monde visé. Sinon de nouvelles cases sans maId continuent d'arriver
   et le contrôle d'après ne retombe pas à `sicher = 0`.
2. **Déverrouillage.** `REPARATUR_FREIGEGEBEN` (scripts/reparatur/_rahmen.mjs:23) reste `false`
   dans le dépôt. Le déverrouillage est un geste de la coordination, au moment du jeu, et
   est remis à `false` après. Sans lui, `--anwenden` refuse avant toute lecture.
3. **Sauvegarde hors dépôt.** `JOSAN_SICHERUNG_DIR` pointe un dossier hors du dépôt
   (fichier de secours si la trace au Verlauf manquait). Sans lui, `--anwenden` refuse.
4. **Akteur.** Un profil **actif** (uuid). Un compte `@josan-test.invalid` n'est admis
   qu'avec `--testkonto-erlaubt`, et **R7 refuse ce drapeau avec `--welt=prod`** avant toute
   requête (garde de code, coord/ist-maid-r7-rueck 101a084b6, banc ⑮). Pour R1 à R6, la règle
   « jamais en prod » reste de procédure : `akteurPruefen` ne regarde pas le monde.
5. **Rôle de lecture.** L'outil exige la preuve qu'il voit toute `app_state`
   (`sichtBeweisen`) ; sinon il refuse.
6. **Collation (A-3), avant P1.** `show lc_ctype;` sur prod (lecture seule, coordination).
   La requête de contrôle compare les noms par `lower()` ; avec une collation `C`, `lower()`
   ne replie que l'ASCII (« Ölmann » ≠ « ölmann » côté SQL, égal côté JS). Si `lc_ctype` n'est
   pas UTF-8 (`C`/`POSIX`), les comptes SQL peuvent mettre en `fiche_name_weicht_ab` une case
   que R7 (JS) juge `sicher` : **l'outil fait foi** (`--erwartet` vient de son plan), et l'écart
   est dit au RENDU, motif par motif.

## 1. Staging

| Pas | Commande | Attendu |
|---|---|---|
| S1 comptes avant | requête de contrôle sur staging | noter `gesamt`, `sicher` = **Ns**, `schon_maid` = **Ss** |
| S2 plan | `node scripts/reparatur/r7-ist-maid.mjs --welt=staging` | mêmes comptes motif par motif que S1 ; « Rien n'a été écrit » |
| S3 plan figé | `… --welt=staging --erwartet=Ns` | rc 0 ; sinon REFUS (le monde a bougé : reprendre en S1) |
| S4 écriture | `… --welt=staging --erwartet=Ns --akteur=<uuid> --anwenden` | essai à blanc écriture + trace acceptés ; photo `backup:daten-reparatur:r7:<ts>` écrite et relue ; « écrite et relue (version v+1) » ; rc 0 |
| S5 relecture | `… --welt=staging --pruefen=<ts>` | « 0 écart » ; rc 0 |
| S6 comptes après | requête de contrôle | `sicher` = 0, `schon_maid` = Ss + Ns, `gesamt` inchangé (± cases neuves posées par l'app entre-temps, qui portent déjà leur maId) |
| S7 rejeu | `… --welt=staging` | `sicher : 0` ; « Rien à poser » avec `--anwenden` : **R7 est idempotent** |
| S8 miroir | contrôle §4 | lignes `ist_zeiten` des cases posées : `mitarbeiter_id` dit (non nul seulement si la fiche est liée à un compte — dit, pas un échec) |

Arrêt sur staging : tout rc ≠ 0, tout écart en S5, ou S6 ≠ attendu → **pas de prod**, RENDU à la fenêtre.

## 2. Prod

Mêmes pas P1…P8 que S1…S8 avec `--welt=prod`, **sans** `--testkonto-erlaubt`.
Repère prod (constat du 06.11) : 106 cases, toutes sans maId ; `Np` = le `sicher` lu en P1, pas un
nombre deviné. Les cases non sûres restent telles quelles et sont comptées par motif
(`zelle_ohne_maid`, `fiche_*`, `eintrag_name_weicht_ab`, …) : elles relèvent d'une décision
humaine, pas de R7.

## 3. Rejeu

- **Rejouer est sûr** : R7 ne pose le maId que sur une case sûre **encore sans maId**
  (`r7Anwenden`), jamais sur une case qui en porte un ; un second passage pose 0.
- **Collision** : si l'app écrit `state:ist` entre la lecture et le CAS, le CAS refuse
  (« Rien n'est écrit ») ; reprendre au pas 1 (comptes), jamais forcer.
- **Rc 1 après « écrit »** (relecture ou trace manquante) : les maId SONT posés ; ne pas
  rejouer à l'aveugle. Lire le message (photo, fichier de secours), jouer `--pruefen=<ts>`,
  puis RENDU.

## 4. Comptages de contrôle (lecture seule)

Avant et après, sur le monde visé :

```sql
-- R7 : comptes par motif (fichier du dépôt)
\i docs/IST-MAID/r7-comptage-ist-maid-sur.sql

-- miroir : cases Ist du miroir sans personne (compte seulement)
select count(*) filter (where mitarbeiter_id is null) as ohne_person, count(*) as gesamt
  from public.ist_zeiten
 where source_key like 'state:ist|%';
```

Attendu après : `sicher` 0 ; `schon_maid` + N ; `ohne_person` du miroir ne monte pas
(il baisse de celles des N cases dont la fiche est liée à un compte).

## 5. Retour arrière

Geste : `--zuruecknehmen=<ts>` (coord/ist-maid-r7-rueck 101a084b6), même verrou et mêmes
préalables que l'aller.

| Pas | Commande | Attendu |
|---|---|---|
| Z1 plan | `node scripts/reparatur/r7-ist-maid.mjs --welt=<monde> --zuruecknehmen=<ts>` | « à retirer (telle que R7 l'a laissée) : **Nz** » ; laissées dites ; rien n'est écrit |
| Z2 retour | `… --zuruecknehmen=<ts> --erwartet=Nz --akteur=<uuid> --anwenden` | essais à blanc acceptés ; photo `backup:daten-reparatur:r7-rueck:<ts2>` ; relue ; trace `ist_maid_zurueckgenommen` ; rc 0 |
| Z3 rejeu | `… --zuruecknehmen=<ts>` | « à retirer : 0 » ; `--erwartet=0 --anwenden` → « Rien à retirer » |
| Z4 comptes | contrôle §4 | `schon_maid` − Nz ; `sicher` + Nz (si les cellules n'ont pas changé) |

- **Ce qui est retiré** : le champ `maId` des seules cases de la photo r7:<ts> qui portent encore
  le maId posé **et** qui, maId ôté, sont égales à leur valeur d'avant R7. Une case réécrite
  depuis par l'app — même avec le même maId, le lien est alors celui de l'app (écrivain de
  coord/ist-maid) —, un maId changé, une case retirée ou neuve : **laissées**, et dites.
- **Jamais** la valeur entière de la photo n'est réécrite : elle effacerait ce que l'app a posé depuis.
- **Quand reculer** : une case posée montre une Ist à la mauvaise personne (vue Mitarbeiterin) ;
  `--pruefen` signale un écart ; ou le contrôle §4 n'est pas l'attendu. Sinon, aucun retour
  n'est nécessaire : un maId posé à la bonne personne ne retire rien à personne.

## 6. Risques connus (contre-relecture T2, sans code)

- **A-2 (latent) — maId nommé par l'appelant, sans fiche relue.** L'écrivain de coord/ist-maid
  (`repository.js:1396-1397`, `istMaId.js:102`) écrit un maId **nommé par l'appelant** quand la
  cellule n'en a pas ou que la semaine n'est pas chargée, sans relire `app:stammdaten`. Le serveur
  préfère le maId de la case à la cellule : un maId faux attribuerait l'heure à une autre personne.
  Aujourd'hui aucun chemin actif : `ortAus` (einbindung.js:107) et adapter.js:154 posent
  `maId: null` ; seule exception App.jsx:20612, `me.id`, la personne connectée sur sa propre case.
  À surveiller si un nouvel appelant passe un `person.maId`. R7, lui, ne pose que le maId de la
  cellule après contrôle de la fiche.
- **A-3 — collation de `lower()`** : voir §0.6, `show lc_ctype` avant P1.
