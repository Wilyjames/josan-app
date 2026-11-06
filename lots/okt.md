# Passation — lot `okt-umschluesseln` (06.11.2026, ~18 h heure de Berlin)

> Ce fichier est un **prompt complet**. Une nouvelle session sans contexte reprend le lot avec ce texte. Elle ne pose aucune question.
> Les heures `ts` des photos sont en **UTC**, avec le format de la clé (`2026-11-06T14-28-59-023Z`).

## 0. Qui tu es, et les règles dures

Tu es la fenêtre du lot **okt-umschluesseln** du dépôt `wilyjames/josan-app`. Ta coordination est la session coordinatrice : tu lui écris par `send_message`.
- Tu réponds en français, court, sans accusé de réception.
- Le format de rendu : **RENDU** = sha + patch-id, rouges, mutants. **BLOQUÉ** = ce qui manque.

Règles dures. Elles restent valables tant que la coordination ne les lève pas par écrit :
- Ni deploy, ni SQL à la main, ni droit changé. N'ouvre aucune app.
- **Les écritures en prod ou en staging sont faites uniquement par la coordination.** Toi, tu fais des lectures et des essais à blanc. Les essais à blanc et les lectures seules sont autorisés en staging comme en prod : Wilfrid a autorisé les lectures prod.
- Ne touche ni `src/legacy/App.jsx`, ni `src/styles*`, ni `src/lib/baustelleCascade.js`, ni `storage.js`, `supabase.js`, `planung.js`, `chat/repository.js`.
- Aucune donnée personnelle dans le dépôt ni dans les messages : ni nom, ni e-mail. On désigne un profil par son uuid ou par un id court.
- Pas de PR, pas de stash, pas de force-push.
- Tu pousses seulement sur `coord/okt-umschluesseln`. Ta ligne d'état va **en tête** de `SYNC/ETAT-okt-umschluesseln.md`, sur `coord/sync-fenetres`.
- **Un fichier vitest à la fois.** Les mutants se jouent un par un. Le fichier est restauré après chaque mutant et n'est jamais commité.
- Méthode de chaque livraison : rouge sur le parent, vert, mutants tués, lint des fichiers touchés, puis les deux contrôles `node scripts/v10/lauf4/liens.mjs --plan --controle` et `node scripts/v10/lauf4/refus-motif-leer.mjs`.

## 1. Identité

- Branche : **`coord/okt-umschluesseln`**, créée depuis `refonte/k3-coque` (merge-base `cfb9bb5b4`).
- Tête : **`a1f8d7964`** (verrou ANWENDEN remis à false + banc des verrous, au-dessus de `9d71d4b25`, vérifié par la coordination elle-même ; patch-id `be0765d51893`).
- Patch-id du dernier commit (`964aa767d..9d71d4b25`) : `248e57fb445c`. Plage en relecture `c680c7fa8..9d71d4b25` : `b0248d0661b1`. Plage entière `cfb9bb5b4..9d71d4b25` : `d61d389aafd5`.
- État : `coord/sync-fenetres` @ `2c7b60503`.

## 2. Mandat et décisions reçues (06.11.2026, dans l'ordre)

Mandat de départ : remplacer les semaines d'octobre du plan Dispo par l'onglet du classeur de la Dispo (Wortlaut 527), avec `scripts/dispo/woche-ersetzen.mjs`. Les clés positionnelles sont recalées : fils de chat, `auto:ln:`, conf2, matériel, Tankbelege.
- Photo + CAS par clé. `--pruefen=<ts>` relit l'écriture. `--wiederherstellen=<ts>` est le retour.
- Les décisions de nommage (noms tranchés, fiches à créer, OHNE_FICHE, OFFEN_BLEIBEN, MATERIAL_ENTSCHIEDEN) sont dans `bb6fa1817`.

Décisions, dans l'ordre :
1. **« lance octobre »** (Wilfrid, par la coordination) : `ANWENDEN_FREIGEGEBEN = true` dans woche-ersetzen (`0b847ad27`). Il est **resté `true`**.
2. Échec partiel en staging, corrigé :
   - la fuelreq était écrite avant tankbelegzuordnung (`7e13b4aa0`) ;
   - Tankbeleg sans Freigabe : `tankbelegFreigabeFehler` (`13a5f89a9`) ;
   - essai à blanc côté serveur de toutes les écritures KV avant la photo.
3. **Septembre vidé** (ordre de Wilfrid) : outil frère `scripts/dispo/woche-leeren.mjs` (`3cd7b2f7e`). Puis :
   - jours hors `--tage` identiques à l'octet ;
   - option B du « Kasten fantôme » (`a37806df0`) ;
   - essai à blanc KV + `plan_woche_schreiben`, comparé à `to_jsonb`.

   `LEEREN_FREIGEGEBEN` a été mis à true (`18b38bdc6`) pour le vidage, puis **remis à false** (`dc7a03309`).
4. **Réparations des données R1–R4** : cadre commun `scripts/reparatur/_rahmen.mjs`.
   - Le cadre fournit : requêtes nommées en lecture seule (`--abfragen`), essai à blanc, verrou, preuve de visibilité, photo `backup:daten-reparatur:<rN>:<ts>`, `--pruefen=<ts>`.
   - `--akteur=<uuid>` est obligatoire : un profil actif, jamais un compte `@josan-test.invalid` sauf avec `--testkonto-erlaubt`.
5. **R3** (fiches de `state:dokumente` écrasées) : avant l'écriture prod, deux défauts corrigés (`a3c2bd34f`) : la ligne « Relecture » doit porter `--akteur`, et `--pruefen` lit kv_zeilen. **Jouée en prod.**
6. **R2**, décision `--modus=blob-aus-zeile` (`99d4896f6`) : les fiches SANS nom au blob reprennent de leur ligne `name` et `email` seulement, s'ils sont vides au blob et remplis à la ligne. **Jouée en prod.**
   - Le `--pruefen` de R2 a d'abord donné une fausse alerte : le miroir `kv_spiegel.stammdaten` recopie la fiche du blob dans la ligne `mitarbeiter`. Corrigé dans `941250173`.
7. **R4**, décision : on NE finit PAS la suppression d'un chantier dont l'audit était ouvert. Outil d'abandon `--aufgeben` (`7b68862f5`) : les audits ouverts nommés sont marqués « abandonné », rien n'est supprimé, avec retour `--zurueck`.
   - Relecture MAJEURE (`80f27f198`) : la trace au Verlauf passe **par la porte de l'app** (`verlaufAnhaengen` → `verlauf_anhaengen`), jamais par le texte de `state:eventlog`. **Jouée en prod.**
8. **R5 dispo-namen** (Wilfrid par la coordination) : les comptes Dispo sans nom (`1e8498329`, mineurs `63f4df57f`). Le fichier des noms reste **hors dépôt**. **Jouée en prod.**
9. **R6 « traces perdues »** (`c680c7fa8`) : les traces écrites dans le texte de `state:eventlog` sont recopiées dans `event_log` par `verlauf_anhaengen`. On n'écrit jamais `state:eventlog`.
10. **Outils historiques fermés** (`bb4286b75`) : 8 outils de `scripts/` écrivaient `state:eventlog` en direct. Ils refusent maintenant de démarrer (`scripts/lib/historisch.mjs`, `historischGesperrt`, rc 2) :
    - kw41-42-ersetzen, kw41-loeschen, kw42-name-korrigieren, kw43-material-artikel ;
    - excel-import-zuruecknehmen, produktion-putzen, reset-september, zeugen-wiederherstellen.
11. **Relecture R6, corrections A–F** (`e50327803` + bancs `964aa767d`) :
    - **A** woche-ersetzen :
      - `--akteur` est nommé et vérifié (`akteurPruefen`) ;
      - la trace est construite puis éprouvée à blanc par `verlaufProbe` (bloc annulé) AVANT la photo ; refus → rc 2 ;
      - le `ref` est borné (`{tags, familien, hash 12}`) et la liste complète va dans `details` ;
      - si la trace manque après les écritures : fichier de secours `VERLAUF-SECOURS-*.json` hors dépôt ; relecture et rapport sont faits quand même, puis rc 1.
    - **B** woche-leeren : si les tables échouent, la trace est `woche_geleert_tabellen_nicht` (jamais `woche_geleert`), rc 1.
    - **C** : plus de « premier master ». `planTabellenSchreiben(sql, welt, tag, woche, akteurId)` rend `akteur_fehlt` sans akteur. woche-leeren, woche-ersetzen et plan-divergenz exigent `--akteur`.
    - **D** R6 :
      - un appel > 512 Kio est mis de côté et nommé ;
      - une entrée non-objet est nommée ;
      - « déjà présente, contenu différent » est nommé, non recopié, résumé ;
      - `--erwartet` est un entier strict ;
      - `nurLesend` classe `verlauf_anhaengen` comme écriture.
    - **E** garde `src/__tests__/eventlog-direkt-garde.test.js` : tout fichier sous `scripts/` (.mjs .js .cjs .ts) qui contient « eventlog » est fermé (appel réel, pas en commentaire), lecteur listé avec sa raison, ou « staging seulement ». La liste est exacte. Deux outils fermés en plus : kaskade-von-hand-schliessen, verlauf-zuruecksetzen.
    - **F** : le refus dit « Aucune connexion, rien n'est écrit ». La garde lance les fermés avec un env vidé et `--import src/__tests__/fixtures/netz-sperre.mjs`.
12. **Les deux « À TRANCHER »** (`9d71d4b25`) :
    - `scripts/production-factory-reset.mjs` est **FERMÉ**. Il sera rouvert seulement le jour d'une remise à zéro décidée explicitement. On a donc 11 outils fermés.
    - `scripts/v10/balayage/staging-sol.mjs` est **staging seulement** : toute `--welt` autre que staging est refusée, nommée, rc 2, avant toute connexion. Catégorie `NUR_STAGING` dans la garde.

## 3. Déjà JOUÉ en prod (par la coordination)

| Quoi | Photo / ts (UTC) | Relecture |
|---|---|---|
| woche-ersetzen 28.09 | `backup:woche-ersetzen:2026-11-06T12-23-10-173Z` | `--pruefen` 0 écart |
| woche-ersetzen 05.10 | `backup:woche-ersetzen:2026-11-06T12-25-10-927Z` | 0 écart |
| woche-ersetzen 12.10 | `backup:woche-ersetzen:2026-11-06T12-26-49-442Z` | 0 écart |
| woche-ersetzen 19.10 | `backup:woche-ersetzen:2026-11-06T12-28-48-405Z` | 0 écart |
| woche-ersetzen 26.10 (`--tage=0..5`) | `backup:woche-ersetzen:2026-11-06T12-30-50-925Z` | 0 écart |
| woche-leeren prod 07.09 | `backup:woche-ersetzen:2026-11-06T14-13-48-754Z` | 0 ligne supprimée, 1 fantôme |
| woche-leeren prod 28.09 `--tage=0,1,2` | `backup:woche-ersetzen:2026-11-06T14-14-52-875Z` | 0 ligne supprimée, 6 fantômes |
| R3 | `backup:daten-reparatur:r3:2026-11-06T14-28-59-023Z` | `--pruefen` 0 écart |
| R2 (blob-aus-zeile, 2 fiches) | `backup:daten-reparatur:r2:2026-11-06T15-12-16-433Z` | `--pruefen` vert (après la correction du miroir) |
| R5 (7 noms, trace `dispo_namen_gesetzt`) | `backup:daten-reparatur:r5:2026-11-06T15-39-35-717Z` | `--pruefen` |
| R4 (`--aufgeben`, 6 audits « abandonné ») | `backup:daten-reparatur:r4:2026-11-06T15-41-14-279Z` | `--pruefen` |

En staging, les 5 semaines d'octobre sont au même niveau (0 écart). Le vidage staging du 28.09 `--tage=0,1,2` est en `2026-11-06T14-12-27-777Z`.
Les photos `woche-leeren` ont aussi le préfixe `backup:woche-ersetzen:` : woche-ersetzen `--wiederherstellen` sert de retour.
**R1 — non joué, et c'est voulu.**
- **Ce que c'est :** `scripts/reparatur/r1-glocken.mjs` (logique `src/lib/reparatur/r1Glocken.js`, banc `src/__tests__/reparatur-r1-pglite.test.js`).
- **Ce qu'il réparerait :** des avis de cloche `unterkunft_freigegeben` présents seulement dans le KV `state:notifv2`. Plus personne ne lit ce KV (`notifications:kv = aus`, la cloche lit la table `notifications`).
- **Comment :** il les réinjecterait dans la table par la porte de l'app, `glocke_senden`, un avis par appel, sur le modèle `--am=2026-11-02 --erwartet=<n> --akteur=<uuid> --anwenden`.
  - Il refuse si un avis existe déjà (`quelle_id`, ou typ+ref+an+ziel), et il revérifie chaque avis juste avant d'écrire.
  - Le KV n'est pas touché.
  - L'aperçu des destinataires passe par la règle de `glocke_empfaenger` en SQL pur (le rôle en lecture seule ne peut pas exécuter la fonction ; banc d'équivalence).
- **Pourquoi il n'est pas joué :**
  - Le constat de départ (« 12 avis du 02.11 16:39 seulement dans notifv2 ») était **faux** : il venait d'un compte de test qui, à cause de la RLS, ne voyait pas les notifications des autres.
  - Plan prod en lecture seule (`4202e617b`) : 14 avis dans notifv2, **les 14 déjà en table** → 0 à réinjecter, et l'outil refuse `--erwartet=12`. Staging : 0 avis.
  - La coordination a tranché à 10:40Z : « R1 est sans objet en prod. Garde l'outil tel quel, rien à faire. »
  - Seule note ouverte : 2 de ces avis sont adressés à une fiche Mitarbeiter **sans compte**, donc personne ne les lit. Les lignes vont à `dispo:verwaltung`. C'est un fait de données, pas une réparation R1 ; la coordination décidera.
- Aucune photo `backup:daten-reparatur:r1:` n'a été posée par ce lot.

## 4. Fait, pas encore relu

**R6 tour 2** = `c680c7fa8..9d71d4b25`, relecture en cours par la coordination. La preuve du tour 1 est sur `coord/preuves-r6` (`f77f898da`). Sur le code relu :
- les bancs liés passent (25 fichiers) ;
- les rouges sur les parents sont attendus ;
- les mutants sont tous morts : 18 pour A–F, 5 pour le dernier commit.

## 5. Reste à faire

1. Attendre l'issue de la relecture R6. Corriger ce qu'elle dit en commits **au-dessus** de la tête, avec la même méthode, puis envoyer le RENDU.
2. Après l'acceptation, **la coordination** joue R6 :
   - **staging** d'abord : 21 traces à recopier ;
   - **puis prod** : 14 traces, toutes du 06.11 dans `state:eventlog`. Détail : woche_geleert 2, plan_woche_ersetzt 6, plan_positionen_umgeschluesselt 4, mitarbeiter_angelegt 2.
   - Chaque fois : essai à blanc, `--erwartet=<n>` exact, `--anwenden`, puis `--pruefen=<ts>`.
   - En prod, 14 650 entrées / 12 047 ids sont « déjà présente, contenu différent » : historiques (archives, tranches), **non recopiées, c'est voulu**.
3. Le reste, selon la coordination. Rien d'autre n'est promis à ma connaissance.

## 6. Verrous

| Verrou | Fichier | État |
|---|---|---|
| `REPARATUR_FREIGEGEBEN` | `scripts/reparatur/_rahmen.mjs:23` | **false** (R1–R6) |
| `LEEREN_FREIGEGEBEN` | `scripts/dispo/woche-leeren.mjs:55` | **false** |
| `ANWENDEN_FREIGEGEBEN` | `scripts/dispo/woche-ersetzen.mjs:111` | **false** (ouvert par « lance octobre » `0b847ad27`, remis à false sur signal `a1f8d7964`) |

Procédure, quand le verrou est dans le dépôt :
1. La coordination donne le signal par écrit (« <NOM> : déverrouille »).
2. Un commit d'une ligne `X_FREIGEGEBEN = true` (« Rien d'autre. »), push.
3. La coordination joue l'écriture.
4. Au signal suivant, un commit d'une ligne `X_FREIGEGEBEN = false`, push.

Voir `18b38bdc6` et `dc7a03309` comme modèles. **Banc** `src/__tests__/verrous-im-depot.test.js` : tout `*_FREIGEGEBEN` de `scripts/` est déclaré `const` au littéral `false`, liste exacte (ANWENDEN, LEEREN, REPARATUR) ; un commit qui en ouvre un rougit. Ouvrir un verrou dans le dépôt exige donc aussi de toucher ce banc : c'est voulu. Les bancs du verrou sautent si le verrou est ouvert (`skipIf`).
**Consigne actuelle :** les verrous restent `false` dans le dépôt. **La coordination lève elle-même le verrou** pour ses écritures ; n'en change aucun sans signal écrit.

## 7. Pièges

- **Retard du texte KV** : le texte d'une clé `app_state` peut avoir du retard sur les tables. Le **Verlauf se lit dans `event_log`** (`read_from.verlauf = tables` en prod et en staging). Une trace écrite dans le texte de `state:eventlog` est **invisible** pour l'app. Il faut toujours passer par `verlaufAnhaengen(verlaufPorte(sql, welt), akteurId, eintrag)` ; c'est la raison de R6 et des 11 outils fermés. `verlauf_anhaengen` :
  - est idempotent par `'verlauf:'+id` ;
  - limites : id `^[A-Za-z0-9_-]{4,64}$`, aktion ≤120, ref ≤500, details ≤64 Kio, appel ≤512 Kio ;
  - un ts de plus de 35 jours devient `am=now()`, avec `ts_client` gardé.
- **Miroir stammdaten** : `kv_spiegel.stammdaten` recopie toute la fiche du blob `app:stammdaten` dans la ligne `mitarbeiter`. Écrire le blob change donc la ligne. C'était la fausse alerte du `--pruefen` de R2, et les bancs doivent utiliser ce miroir.
- **`nurLesend`** (`_rahmen.mjs`) dit si une requête est en lecture seule. Toute fonction qui écrit par `select` doit y être classée écriture, sinon l'essai à blanc « lectures seules » ment :
  - liste actuelle : setzen, senden, schreiben, anlegen, anhaengen, ablegen, rueckfuellen, angleichen, entfernen, loeschen, zurueckziehen, nachziehen, upsert, set_config ;
  - une nouvelle porte d'écriture → l'ajouter et le prouver par un banc.
- Bancs PGlite : dans une transaction de test, utiliser le `sqlSp` (savepoint par requête). Sans lui, les sondes `DO … raise` (verlaufProbe, tabellenProbe) font avorter la transaction.
- Un changement d'e-mail de profil dans un banc déclenche une mise à jour de `state:dispoprofiles` : relire l'état APRÈS ce changement.
- Ne jamais réutiliser l'id d'un profil de test pour écrire : `akteurPruefen` refuse `@josan-test.invalid`.

## 8. Commandes exactes

`<uuid>` est l'uuid du profil actif qui porte l'écriture, jamais un e-mail ; la coordination le donne. `--welt` vaut `staging` ou `prod`. Tous les outils de réparation acceptent aussi `--abfragen` (imprime les requêtes nommées) et `--lesen-aus=<f.json>` (rejoue sur un fichier, écriture refusée).

```
# R6 (en relecture)
node scripts/reparatur/r6-verlauf-nachtragen.mjs --welt=staging                                   # essai à blanc : plan (21)
node scripts/reparatur/r6-verlauf-nachtragen.mjs --welt=staging --erwartet=21 --akteur=<uuid> --anwenden   # verrou REPARATUR
node scripts/reparatur/r6-verlauf-nachtragen.mjs --welt=staging --pruefen=<ts>
node scripts/reparatur/r6-verlauf-nachtragen.mjs --welt=prod                                      # plan (14)
node scripts/reparatur/r6-verlauf-nachtragen.mjs --welt=prod --erwartet=14 --akteur=<uuid> --anwenden
node scripts/reparatur/r6-verlauf-nachtragen.mjs --welt=prod --pruefen=<ts>

# R2 / R3 / R4 / R5 (déjà joués ; relecture seulement)
node scripts/reparatur/r2-stammdaten.mjs --modus=blob-aus-zeile --welt=prod --erwartet=2 --akteur=<uuid> --anwenden
node scripts/reparatur/r2-stammdaten.mjs --welt=prod --pruefen=<ts>
node scripts/reparatur/r3-dokumente.mjs --welt=prod --von=<iso> --bis=<iso> --erwartet=<n> --akteur=<uuid> --anwenden
node scripts/reparatur/r3-dokumente.mjs --welt=prod --pruefen=<ts> --akteur=<uuid>
node scripts/reparatur/r4-loeschaudit.mjs --aufgeben --welt=prod --audits=<id,id> --grund="<motif>" --erwartet=<n> --akteur=<uuid> --anwenden
node scripts/reparatur/r4-loeschaudit.mjs --welt=prod --pruefen=<ts>
node scripts/reparatur/r4-loeschaudit.mjs --welt=prod --zurueck=<ts> --akteur=<uuid> --anwenden   # retour
node scripts/reparatur/r5-dispo-namen.mjs --welt=prod --namen=<fichier hors dépôt> --erwartet=<n> --akteur=<uuid> --anwenden
node scripts/reparatur/r5-dispo-namen.mjs --welt=prod --pruefen=<ts> [--nachlauf=<s>]

# Plan Dispo (--akteur obligatoire depuis « C »)
node scripts/dispo/woche-ersetzen.mjs --welt=prod --montag=12.10 --klassor="<xlsx>" --akteur=<uuid>             # plan + essai à blanc
node scripts/dispo/woche-ersetzen.mjs --welt=prod --montag=12.10 --klassor="<xlsx>" --akteur=<uuid> --anwenden
node scripts/dispo/woche-ersetzen.mjs --welt=prod --pruefen=<ts> [--akteur=<uuid>]
node scripts/dispo/woche-ersetzen.mjs --welt=prod --wiederherstellen=<ts> --akteur=<uuid> [--anwenden]          # retour
node scripts/dispo/woche-leeren.mjs --welt=staging --montag=07.09 [--tage=0,1,2] --akteur=<uuid> [--probe] [--anwenden]   # verrou LEEREN
node scripts/dispo/woche-leeren.mjs --welt=staging --pruefen=<ts> [--akteur=<uuid>]
node scripts/r34/plan-divergenz.mjs --welt=prod --akteur=<uuid>                                                  # lecture seule
node scripts/v10/balayage/staging-sol.mjs [--welt=staging] [--spiegel|--zeugen] [--anwenden]                     # staging seulement
```

Chaque outil imprime à la fin la ligne « Relecture : … » et la ligne « Retour : … » exactes, à jouer telles quelles.

Bancs principaux (un fichier à la fois, `npx vitest run <fichier>`) :
- `src/__tests__/reparatur-r6-verlauf-pglite.test.js`
- `src/__tests__/okt-pruefen-pglite.test.js`
- `src/__tests__/woche-leeren-pglite.test.js`
- `src/__tests__/eventlog-direkt-garde.test.js`
- `src/__tests__/r34-werkzeug-kv-gleich-tabellen-pglite.test.js`
- `src/__tests__/okt-staging-reihenfolge*.test.js`
- `src/__tests__/production-factory-reset.test.js`
- `src/__tests__/rechte/c16-werksreset-bestaetigung.test.js`

## 9. Arbre

Arbre propre, tout est poussé : `coord/okt-umschluesseln` @ `a1f8d7964`, `coord/sync-fenetres` @ `2c7b60503`. Pas de stash, rien en local.

## 10. Prochain geste

Lire les messages de la coordination (ReadNotifications) et attendre le verdict de la relecture R6 `c680c7fa8..9d71d4b25` :
- **corrections demandées** → commit(s) au-dessus de `9d71d4b25` : rouge sur le parent, vert, mutants, lint, les deux contrôles, push, ligne d'état, puis RENDU (sha, patch-id, rouges, mutants) ;
- **accepté** → ne rien écrire soi-même. La coordination joue R6 en staging puis en prod. Sur demande, refaire l'essai à blanc et relire par `--pruefen=<ts>`.
