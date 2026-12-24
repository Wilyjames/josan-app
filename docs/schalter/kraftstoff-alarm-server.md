# Interrupteur · La cloche du dépassement carburant est posée par le serveur · `read_from["kraftstoff:alarm_server"]`

> M1.ba-01, 12.11.2026, d'après la branche `a/t40-1112` @57e4800829 (T40, A.t40).
> Migration `20261112402140_t40_ks_schaetzung_glocke_server.sql` : une seule fonction, aucune table, aucun cron, aucun droit retiré, aucun DELETE.
> **Qui allume** : le coordinateur (M2), sur preuve, **staging d'abord, puis prod**. Le montage (migration, code) est fait par le train (M2.chef-train-a). **Ce document ne bascule rien.**

## 1. La faute
La cloche du dépassement de la Wochenschätzung (carburant) n'était posée que par l'écran (`VerbrauchWoche.jsx`, `useEffect` de `VerbrauchAlarm`). Si personne n'ouvrait l'écran, il n'y avait pas d'alerte. Et chaque écran ouvert pouvait la poser.

## 2. Valeur
| `app_config.read_from ->> 'kraftstoff:alarm_server'` | Effet |
|---|---|
| absente / toute valeur ≠ `"an"` | **AUS** : la fonction rend `{"aus":true}` et n'écrit rien. L'écran pose la cloche comme aujourd'hui. |
| `"an"` | **AN** : `public.ks_schaetz_glocken_fuehren(p jsonb)` prend la sortie **exacte** de `verbrauchAlarmGlocken` (`verbrauchSchaetzung.js#wochenVerbrauch`) et pose la cloche **une fois par dépassement**. Une cloche vivante n'est jamais réécrite. Une cloche qui n'est plus dans le soll est retirée dans le préfixe de la semaine, sans DELETE. service_role seul. |

La règle du dépassement n'est **pas** recopiée en SQL : elle lit environ neuf modules (plan, Durchführung, Bestätigung, Unterkunft, Fuhrpark, matrice, `state:fuelreq`…). Il y a une seule source et aucun second calcul.

## 3. Où
- La fonction de la migration seule.
- **Pas de cron** : l'exécutant serveur qui fait tourner le même JS (edge `ks-schaetz-waechter` + pg_cron) est hors du périmètre. Demande à A.chef-lib : 20261112T080759Z-A_t40-A_chef-lib-w8xl.
- FAUTE routée : `VerbrauchWoche.jsx:236` doit se taire quand le serveur mène (propriétaire kraftstoff).

## 4. Allumer et revenir
1. Poser la migration, en staging puis en prod.
2. Poser l'exécutant serveur (edge + cron), hors de cette fiche.
3. Faire taire l'écran (FAUTE ci-dessus), sinon deux sources posent la cloche.
4. Allumer :
```sql
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"kraftstoff:alarm_server":"an"}' where key = 'read_from';   -- AN
update public.app_config set value = value - 'kraftstoff:alarm_server' where key = 'read_from';                                -- retour AUS
```

**Retour AUS** : la fonction rend `{"aus":true}`. Les cloches déjà posées restent, et l'écran reprend la main.

**Ne pas allumer** avant l'exécutant serveur : sans lui, rien n'appelle la fonction, et allumer n'a aucun effet.

## 5. Bancs
- `npx vitest run src/__tests__/t40/ks-schaetz-glocke-server-pglite.test.js` : **7/7** (rejoué le 12.11 sous le piège, N=0).
- Sans la migration (`T40_OHNE=1`) : 6 rouges, et 1 vert (la fixture JS).
- Mutants (rapport T40) :
  - « une fois » forcé à `where true` : ② rouge ;
  - AUS forcé à `or true` : ③ et ④ rouges.
- Preuve par profil : non. La fonction est réservée à service_role.

## 6. L'exécutant serveur : edge `ks-schaetz-waechter` (T40 étape 5, M3.t40e5, 13.11.2026)
> **Clé inchangée : `read_from["kraftstoff:alarm_server"]`, AUS par défaut.** Sous AUS, rien ne change : l'edge lit la carte, rend `{"aus":true}` et ne lit rien d'autre.
> **Déploiement : M4 seulement, staging d'abord. Jamais par le lot.** Rien n'est déployé.

| Fichier | Rôle |
|---|---|
| `supabase/functions/ks-schaetz-waechter/kern.js` | La porte. Lit `read_from` d'abord. Sous AN : les sources, puis `schaetzLauf.js`, puis la rpc `ks_schaetz_glocken_fuehren`. Une source manque → rien d'écrit. |
| `supabase/functions/ks-schaetz-waechter/serverQuellen.js` | Les 8 sources, relues selon le MÊME interrupteur que l'app, avec les normaliseurs de l'app importés tels quels. |
| `supabase/functions/ks-schaetz-waechter/kvQuelle.js` | Lit une clé KV comme l'app : la porte `kv_tabellen_lesen` si `read_from["kvs:<d>"]` vaut dual/tables (même `leseModusFuer`), sinon app_state. |
| `supabase/functions/ks-schaetz-waechter/index.ts` | Deno. POST seulement, clé service seulement (sinon 401). Pas d'horloge ni de HMAC : c'est l'étape 6. |

**Normaliseurs extraits en modules purs** (OUI M4 …zv0x ; lignes remplacées chez le porteur, nombre de lignes inchangé) :
- `src/modules/kraftstoff/fuelreqRein.js` : norm, leitstand, verbrauchRegeln, rueckzahlung*, et la projection fahrzeuges de `kraftstoff/repository.js` ;
- `src/modules/fuhrpark/fuhrparkRein.js` : norm de `fuhrpark/repository.js` ;
- `src/modules/kraftstoff/schaetzNahe.js` : `nahe` de `schaetzQuellen.js`.

**Les interrupteurs de la règle** : la règle lit des interrupteurs PENDANT le calcul (`schalterKarte.js` : vertrag, `lohn:ohne_pause_schicht`, einsatzsteuerung…). L'edge pose `schalterLeserSetzen(() => carte)`, avec la carte lue à CETTE exécution. Sans cela, tout serait AUS côté serveur : par exemple 660 min au lieu de 720 pour un poste « ohne Pause » quand `lohn:ohne_pause_schicht` est allumé, ce qui est le cas en prod. Banc : `ks-schaetz-waechter-tor-pglite` ⑥.

**Différences DÉCLARÉES avec l'écran** :
1. `read_from.planung = tables` (et planung absente, qui vaut « tables » par TEAM_STANDARD) **n'est pas branché**. Il faudrait la porte `plan_wochen_lesen` et `tabellenAbgleichen`, qui écrit. La source « weeks » lève, donc **rien n'est écrit**. kv et dual sont branchés (le KV reste la vérité).
2. Sans compte (clé service), la porte `kv_tabellen_lesen` refuse la clé (`verweigert`, mesuré sur PGlite). L'edge lit alors app_state, qui reste l'écrivain.
3. Aucune écriture de rapprochement côté serveur (`fichenAbgleichen`, `tabellenAbgleichen`). Le serveur ne lit pas `state:lohnsaetze` : les taux ne touchent ni mitarbeiter ni preis, et le banc le prouve.
4. Une lecture tombée lève (pas de miroir local) : la source manque, donc rien n'est écrit.
5. **À vérifier par M4 avant le déploiement** : quatre modules du graphe lisent des drapeaux de build (`import.meta.env.VITE_LOHN_REVUE_LIB`, `VITE_DATUM_STRENG`, `VITE_VERTRAG_KOMMA`, `VITE_RECHTE_*`). Dans Deno, ils valent AUS. Aucun n'est posé dans le dépôt. Si le build de prod en pose un à « an », l'edge et l'écran diffèrent sur ce point.

**Ordre pour allumer** : migration 402140 posée → étape 6 (pg_cron + HMAC, migration réservée 20261113431430, OUI M4) → déploiement par M4 (staging, puis prod) → FAUTE VerbrauchWoche.jsx:236 → AN au staging, puis en prod.

**Bancs** (sous le piège, 0 sortie) :
- `ks-schaetz-waechter-gleich-pglite` 7/7 : les 8 sources de l'edge = schaetzQuellen (portes de l'écran) sur le même monde PGlite, sous 4 cartes. Même lot de bout en bout. 1 cloche, puis 1 après deux passages. AUS = la carte seule. La paie n'entre pas. planung=tables lève.
- `ks-schaetz-waechter-kv-gleich-pglite` 9/9 et `ks-schaetz-waechter-tor-pglite` 6/6.
- `ks-normaliseurs-gleich` 15/15 : avant et après le remplacement des lignes chez les porteurs.
- `t40-regel-graph-rein` : le graphe de l'edge est pur.

Mutants tués : 5 sur 5 (porte AN « ≠ aus », bereit ignoré, listeFuerAnfrage retirée, leitstandAus retiré, garde planung=tables retirée).

**Profil** : Sichtbar für: jedes Profil mit der Ansicht „fuel“ (Standard: Administrator, Geschäftsführung, Teamleiter, Kraftstoff, Lohnbuchhaltung, Qualitätsmanagement; die Rechte-Matrix kann sie öffnen oder schließen); Mitarbeiter sehen nichts. Beleg: `src/legacy/App.jsx:5734` (`view==="fuel"`), `src/lib/roles.js:198` (`DISPO_ALLOW`).

## 7. K7 · 24.12 : plan en « tables », horloge HMAC, écran en repli
> Ce paragraphe remplace, au §6, la différence 1 (planung=tables non branché) et « étape 6 pas commencée » ; au §4, « faire taire l'écran » (fait, r7xm).

- **Plan « tables »** : lu en lecture seule (`plan_wochen` + `netz_plan_wochen_lesen`, repli sur la copie KV ; la table fait foi, comme à l'écran). Une lecture tombée = rien d'écrit. Banc `ks-schaetz-waechter-tabellen-pglite`.
- **Horloge** : migration `20261224008400` (job `ks-schaetz-waechter`, toutes les 15 min, en-têtes HMAC). Sous AUS le tic rend « aus ». Banc `ks-schaetz-waechter-uhr-1224-pglite`.
- **Écran** : il ne se tait sous AN que si `ks_schaetz_server_laeuft()` répond vrai (un passage réussi depuis moins de 2 h). Sinon (pas déployé, en panne, migration absente) il pose la cloche comme avant. Même identifiant des deux côtés, une ligne par destinataire : pas de doublon. Une cloche dont le texte change pendant le repli peut re-sonner, comme avant l'interrupteur.
- **Tant que le nouvel écran n'est pas livré**, la cloche reste muette en production (l'ancien écran se tait dès « an »).

### Pose (coordinateur ; staging d'abord, puis prod)
1. **Livrer l'application** (ce lot). La cloche revient tout de suite, sans rien d'autre.
2. Vérifier : `select to_regprocedure('public.netz_plan_wochen_lesen(date[])'), to_regprocedure('public.ks_schaetz_glocken_fuehren(jsonb)');` (les deux non nuls), et les extensions `pg_cron`, `pg_net`, `pgcrypto`.
3. Poser `supabase/migrations/20261224008400_ks_schaetz_waechter_uhr_1224.sql`.
4. Déployer la fonction, **sans** vérification du jeton (le tic n'en envoie pas ; la porte est dans la fonction) :
   `npx supabase functions deploy ks-schaetz-waechter --project-ref <ref> --no-verify-jwt --use-api`
5. Créer le secret au Vault (tiré dans la base : personne ne le lit ni ne le recopie) :
   `select vault.create_secret(encode(extensions.gen_random_bytes(32), 'hex'), 'ks_schaetz_waechter_secret');`
6. Poser l'adresse :
   `update public.ks_schaetz_waechter_uhr set edge_url = 'https://<ref>.supabase.co/functions/v1/ks-schaetz-waechter' where id = 1;`
7. Si la clé est AUS (staging) : l'allumer (§4). En prod elle est déjà « an ».
8. Essai : `select public.ks_schaetz_waechter_ticken();` → `aufgerufen`, puis après une minute
   `select letzter_grund, letzter_erfolg from public.ks_schaetz_waechter_uhr;` → `gelaufen` avec une date.
   `quelle_fehlt` ou `abgelehnt` : lire le journal de la fonction ; l'écran continue de poser la cloche.
9. **Avant la prod** : vérifier le point 5 du §6 (drapeaux `VITE_…` du build) ; s'il y en a à « an », l'écran et le serveur peuvent différer.

**Retour** : `select cron.unschedule('ks-schaetz-waechter');` (l'écran reprend la cloche au bout de 2 h), ou tout de suite : éteindre la clé (§4) puis jouer `supabase/rollback/20261224008400_…_inverse.sql`.

**Paquet (24.12, après le refus 413)** : la fonction n'importe que `rechner.gen.js`, bâti par `node scripts/ks-waechter-buendel-1224.mjs` avec les réglages de `build-schalter.json` (le point « drapeaux de build » ci-dessus est ainsi réglé pour les réglages de ce fichier). Après un changement de la règle ou d'un réglage : rebâtir, puis redéployer ; l'essai `ks-waechter-paket-1224` le rappelle.

### Passage à blanc (avant d'allumer)
Rien n'est écrit, la clé peut rester AUS. Avec la clé service :
`curl -sS -X POST https://<ref>.supabase.co/functions/v1/ks-schaetz-waechter -H "Authorization: Bearer $SERVICE_ROLE_KEY" -H "Content-Type: application/json" -d '{"trocken":true}'`
La réponse ne porte que des nombres : `alarme` (dépassements), `personen` (destinataires), `glocken_neu` et `personen_neu`
(ce qui sonnerait au premier passage, au plus), `glocken_schon_offen`, `glocken_zurueckgezogen`, `alarme_ohne_empfaenger`.
