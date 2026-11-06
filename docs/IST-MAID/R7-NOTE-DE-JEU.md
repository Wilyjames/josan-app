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
   qu'avec `--testkonto-erlaubt` (staging seulement ; jamais en prod).
5. **Rôle de lecture.** L'outil exige la preuve qu'il voit toute `app_state`
   (`sichtBeweisen`) ; sinon il refuse.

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

- **La photo** `backup:daten-reparatur:r7:<ts>` garde la valeur entière d'avant, la version,
  et la liste des cases posées (`faelle` : clé → maId).
- **Ne pas** réécrire la valeur entière de la photo : l'app a pu poser ou corriger des
  cases depuis ; tout serait effacé.
- **Le bon retour** retire le champ `maId` **des seules cases de `faelle` qui portent encore le
  maId posé**, par CAS, avec trace au Verlauf. **R7 n'a pas encore ce geste** (`--zuruecknehmen=<ts>`) :
  ce manque est dit ici, pas comblé, faute de pousser sur coord/ist-maid-r7 avant le verdict.
  La fenêtre peut l'écrire (banc PGlite, mutants) dès le feu de la coordination.
- **Quand reculer** : une case posée montre une Ist à la mauvaise personne (vue Mitarbeiterin) ;
  `--pruefen` signale un écart ; ou le contrôle §4 n'est pas l'attendu. Sinon, aucun retour
  n'est nécessaire : un maId posé à la bonne personne ne retire rien à personne.
