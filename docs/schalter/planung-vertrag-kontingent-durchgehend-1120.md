# Interrupteur `planung:vertrag_kontingent_durchgehend_1120` — Planung nach Vertrag, durchgehend (HOTFIX 20.11.2026)

Ordre du propriétaire : « Où est-ce qu'on peut cliquer sur Für diese Woche ? Où sont les écrans ? Où est l'écran où on peut régler tous les détails ? » — et « régler la tolérance moi-même », « un écran pour allumer et éteindre le blocage ».

Cette clé ajoute, au-dessus du hotfix du 19.11 (`planung:vertrag_kontingent_1119`, `…_sperre_1119`) :
l'écran « Planung nach Vertrag », la tolérance réglable, la Freigabe durable, le blocage sur tous les chemins d'écriture de la semaine et la pastille cliquable.

## Où
- Clé : `app_config.read_from["planung:vertrag_kontingent_durchgehend_1120"]`. `"an"` = allumé ; absente ou autre valeur : AUS.
- Elle ne vaut qu'avec `planung:vertrag_kontingent_1119` = `"an"`. Le blocage reste la clé `planung:vertrag_kontingent_sperre_1119` (l'écran l'allume et l'éteint).
- La tolérance : `app_config.read_from["planung:vertrag_kontingent_toleranz_1120"]` (entier 0–100 en texte ; absente ou invalide = 15).
- **L'écran** : menu **Stammdaten**, **première section en haut** : « ⚖ Planung nach Vertrag » (ancre `stammdaten.planung_nach_vertrag`), au-dessus de « Arbeitszeitregelung » et de l'écran Stammdaten. Elle remplace (et reprend) la section « Wochenkontingent ohne Vertrag » du 19.11.
- Code :
  - `src/lib/planung/kontingentDurchgehend.js` — porte d'écriture, Freigabe durable (lecture, pose, retrait), lien vers l'écran ;
  - `src/lib/planung/vertragsKontingent.js` — `kontingentToleranz`, messages, `wochenSollDetail` ;
  - `src/lib/planung/kontingentWoche.js` — les lignes du tableau « Woche » ;
  - `src/modules/stammdaten/PlanungNachVertrag.jsx`, `planungNachVertragQuellen.js`, `planungNachVertragStil.js` — l'écran ;
  - `src/modules/einsatzsteuerung/components/KontingentMarke.jsx`, `KontingentPanel.jsx` — la pastille cliquable ;
  - `src/data/repositories/planung.js` (`wocheAblage.ablegen`, juste après la porte ArbZG) — la porte ;
  - `src/legacy/App.jsx` — branchements (même nombre de lignes : 22520).
- Migration : `supabase/migrations/20261120094200_hf_vertrag_kontingent_durchgehend.sql` (ÉCRITE, NON POSÉE).

## AUS (défaut, livré ainsi)
L'app de la prod : pas d'écran neuf (la section « Wochenkontingent ohne Vertrag » reste), tolérance 15 % en dur, pastille = `<span>`, blocage jugé à l'écran seulement, déblocage dans la page. La porte du dépôt ne charge même pas le module. Aucune requête neuve. Les fonctions SQL rendent sans rien lire ni écrire.

## AN
### L'écran « Planung nach Vertrag » (Stammdaten, en haut)
- **Réglages** : « Einplanung über der Toleranz sperren » (An / Aus) et « Toleranz über Vertrag (%) » (entier 0–100, défaut 15).
  - Modifiables par **Administrator, Geschäftsführung et Einsatzleitung** : droit EXISTANT `sonder.vollzugriff` OU `sonder.vertrag_kontingent_freigabe` (« Wochenkontingent überschreiten freigeben » : administrator, einsatzleiter, geschaeftsfuehrung), jugé par le serveur. Aucun droit neuf. (HF3 20.11, migration 20261120130000, ordre du propriétaire : « l'Einsatzleiter doit pouvoir steuern cette fonction de A à Z ».)
  - Le même droit Freigabe ouvre aussi le seul champ « h/Woche ohne Vertrag » (`mitarbeiter[].planKontingentH`, groupe de champs `plan_kontingent`).
  - Les autres profils voient le stand en lecture seule, avec la ligne « Ändern dürfen nur Rollen mit dem Recht „Wochenkontingent überschreiten freigeben“ … ».
  - Aucune requête au montage (carte read_from déjà chargée). Au clic : relecture fraîche AVANT d'écrire ; si l'état a changé ailleurs, l'écran montre l'état frais et n'écrit pas.
  - Écriture : RPC `vertrag_kontingent_regelung_setzen(p_schluessel, p_wert)` — n'écrit QUE la clé de blocage (`an` / retrait) et la tolérance (0–100 / retrait) ; toute autre clé : refus 22023 ; sans le droit : 42501 ; trace au Verlauf (`system`, `vertrag_kontingent_regelung`). Le nouvel état vaut tout de suite dans cet onglet, dans les autres en ≤ 5 min (relecture de la carte).
- **Woche** (repliée par défaut : **0 requête**). Ouverte : **1 requête** par semaine affichée (`vertrag_kontingent_freigaben_lesen`) ; les heures viennent des semaines déjà chargées par l'app.
  - Sélecteur de semaine ← → (semaine courante par défaut). Filtres : alle / über / Toleranz / ohne Vertrag (avec leur nombre).
  - Une ligne par Mitarbeiter actif : nom ; quota h/semaine et sa source en clair (« Lohnbuchhaltung (gültig ab …) », « Vertragsart … », « Wochenkontingent (Plan) », « kein Vertrag ») ; heures planifiées ; écart en % ; état en couleur (frei vert, Toleranz ambre, über rouge, ohne Vertrag gris) ; Freigabe.
  - Freigabe : « freigegeben von X am … » + « Freigabe zurücknehmen », sinon « Für diese Woche freigeben » (on peut débloquer d'avance). Boutons pour qui porte `sonder.vertrag_kontingent_freigabe` (Administrator, Geschäftsführung, Einsatzleitung).
  - « kein Vertrag » et « Wochenkontingent (Plan) » : champ h/semaine dans la ligne (`ma.planKontingentH`, comme la section du 19.11 ; droit d'écrire les fiches ET le plan ; trace `mitarbeiter_geaendert`).
- Une semaine que l'app n'a pas chargée : l'écran le dit (heures 0) ; il ne lit pas le plan lui-même.

### La Freigabe durable
- Table `public.vertrag_kontingent_freigaben` (woche, ma_ref, name, ist_min, soll_min, von, von_name, von_drole, angelegt_am, zurueckgenommen_am/_von/_von_name), RLS : lecture par les profils Dispo, aucune écriture directe.
- Écrite par `vertrag_kontingent_freigabe_setzen` et `vertrag_kontingent_freigabe_zuruecknehmen` (droit `sonder.vertrag_kontingent_freigabe`). Le retrait ne supprime rien : la ligne garde qui et quand.
- Relue au chargement des semaines (App.jsx) et par la porte avant de refuser. Gardée après rechargement.
- Verlauf (serveur) : `plan` · `vertrag_kontingent_freigabe` et `vertrag_kontingent_freigabe_zurueck` (woche, maId, name, qui, quand, istMin, sollMin).
- La question du 19.11 au moment du blocage (setP) existe toujours : sa Freigabe part aussi au serveur. Si le serveur refuse (réseau, droit pas encore semé), elle vaut pour la session et la trace part du client, comme le 19.11.

### Le blocage sur tous les chemins d'écriture
- Porte : `wocheAblage.ablegen` (src/data/repositories/planung.js), le point commun le plus bas côté client. Y passent `writeWeek` et `writeWeekZusammengefuehrt` : saisie à l'écran, copie de semaine, nouvelle semaine, import, assistant en lot, Übernahme, envoi du plan, chaîne, cascade.
- Refusée : une écriture qui fait MONTER les heures d'une personne au-delà de la tolérance réglée, sans Freigabe pour (personne, semaine). Message : celui d'aujourd'hui + « Freigabe im Bereich „Planung nach Vertrag“ (Stammdaten) ».
- Jamais bloqué : la tolérance, une personne sans contrat, un nom inconnu, un retrait, un geste qui n'ajoute pas d'heures.
- **Lot** : refusé EN ENTIER, avec la liste des personnes en cause. Choix : écarter des cases en silence changerait ce que l'utilisateur a demandé (une copie qui n'en est plus une, un import incomplet sans qu'il le voie). Il débloque d'avance dans l'écran, puis relance le geste.

### Le Wochenplan
- La pastille du quota est un bouton : un clic ouvre un petit panneau (quota, source, heures, écart, état, Toleranz N %) avec « Für diese Woche freigeben » / « Freigabe zurücknehmen » pour qui a le droit, et « Planung nach Vertrag öffnen » (ouvre les Stammdaten, la section en haut, la semaine choisie, le tableau ouvert).
- Le message de blocage dit où débloquer.
- Tout ce qui juge la tolérance lit le réglage : pastille, messages (« im Toleranzbereich N % »), blocage.

## Allumer (staging d'abord)
1. Poser la migration `20261120094200` (après `20261119142000`, qui sème le droit de Freigabe ; l'ordre des fichiers le garantit).
2. Les clés :
```sql
select value -> 'planung:vertrag_kontingent_1119', value -> 'planung:vertrag_kontingent_durchgehend_1120' from public.app_config where key = 'read_from';
update public.app_config set value = value || '{"planung:vertrag_kontingent_1119": "an", "planung:vertrag_kontingent_durchgehend_1120": "an"}'::jsonb where key = 'read_from';
```
3. Blocage et tolérance : dans l'écran (Administrator, Geschäftsführung ou Einsatzleitung).

## Revenir (immédiat, sans livraison)
```sql
update public.app_config set value = value - 'planung:vertrag_kontingent_durchgehend_1120' where key = 'read_from';
```
Les Freigaben restent en table (inertes). La tolérance réglée n'est plus lue (15 en dur). Le blocage reste celui de la clé `…_sperre_1119` (écran du 19.11).

## Limites
- Pas de garde serveur sur l'écriture du plan. Raison : le quota vient de trois sources de la fiche (Lohnbuchhaltung « gültig ab », Vertragsart × 12 / 52, Wochenkontingent du plan) et les heures de la règle client (`weekAuslastung` : Uhrzeit, pauses, statuts) ; les recopier en SQL les ferait diverger, et la semaine s'écrit aussi en KV. Le serveur garde les réglages et les Freigaben (droit, trace).
- Le « dernier souffle » à la fermeture de la page (`vormerkenWeek`, rejoué au démarrage suivant) ne repasse pas par la porte : il ne porte que les saisies de l'écran, déjà jugées par `setP`.
- La porte a besoin des Stammdaten posées par l'app (`kontingentDurchgehendMerken`) ; sans elles (avant le premier chargement) elle laisse passer.
- Le droit de Freigabe n'existe au serveur qu'avec `20261119142000` posée. Sans elle, la Freigabe durable est refusée (42501) : elle vaut pour la session, comme le 19.11.
- Un changement de réglage vaut dans les autres onglets après la relecture de la carte (≤ 5 min).
- L'écran ne lit pas une semaine que l'app n'a pas chargée (il le dit).

## Bancs
- `src/__tests__/hf-kontingent-durchgehend-1120/toleranz-regelung.test.js` — 10 → +12 % bloqué ; 20 → +18 % passe ; invalide → 15 ; 0 %.
- `src/__tests__/hf-kontingent-durchgehend-1120/schirm-schalter-recht.test.jsx` — interrupteur et tolérance avec et sans droit, relecture avant écriture, tableau, filtres, Freigabe, requêtes (repliée 0, ouverte 1) (Chromium).
- `src/__tests__/hf-kontingent-durchgehend-1120/freigabe-dauerhaft.test.js` — Freigabe durable, rechargement, retrait.
- `src/__tests__/hf-kontingent-durchgehend-1120/porte-ecriture.test.js` — copie de semaine, import, saisie fusionnée, par la vraie porte du dépôt.
- `src/__tests__/hf-kontingent-durchgehend-1120/nie-gesperrt.test.js` — tolérance, sans contrat, retrait, geste sans heures.
- `src/__tests__/hf-kontingent-durchgehend-1120/aus-identisch.test.jsx` — AUS = la prod.
- `src/__tests__/hf-kontingent-durchgehend-1120/pastille-cliquable.test.jsx` — pastille et panneau (Chromium).
- `src/__tests__/t42-sql/hf-kontingent-durchgehend-pglite.test.js` — RPC des réglages et de la Freigabe (PGlite).
- `src/__tests__/t42-sql/hf-kontingent-einsatzleitung-pglite.test.js` — HF3 : l'Einsatzleitung (droit Freigabe) règle Sperre/Toleranz et écrit le seul champ h/Woche (PGlite, droits de prod).

## HF3 / HF3b (20.11) — retour arrière

HF3 (migration `20261120130000`) ouvre le réglage et le champ h/Woche au droit existant `sonder.vertrag_kontingent_freigabe` (ordre écrit du propriétaire). HF3b (`20261120150000`) donne à planKontingentH la même règle au bureau et au chantier (invariant ext15).
Retour arrière (prêt, non joué ; aucun DELETE, aucun DROP) :
1. Réglage : rejouer le bloc ① de `20261120094200` (corps de `vertrag_kontingent_regelung_setzen` avec la garde `sonder.vollzugriff` SEULE).
2. Champ h/Woche :
   `update public.app_state_feldprojektion set form = form #- '{teile,mitarbeiter,element,dann,teile,planKontingentH}' #- '{teile,mitarbeiter,element,andernfalls,teile,planKontingentH}' where grundschluessel = 'app:stammdaten';`
   `update public.app_state_feldgruppe set rechte = '{}', oeffnet = false where grundschluessel = 'app:stammdaten' and gruppe = 'plan_kontingent';`
3. Application : redéployer `b9d78f2dfa` (staging puis prod).
Copie exécutable : bus `travail/M4/controle/suites/hotfix3-el-1120-final/RETOUR-hf3.sql`.
