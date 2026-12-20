# fix:v2_zuordnung_server_1220 — Dossier: „Zuordnung bestätigen“ auch auf dem Server (ordre n°119)

**Clé** : `read_from["fix:v2_zuordnung_server_1220"] = "an"` — livrée AUS (absente). Ne fait rien sans `concept:v2_zuordnung_bestaetigen_1220`
(et `concept:v2_signal_zustaende_1218`, qui monte le bloc de signal).

**Profil** : Geschäftsführung et Einsatzleitung (die Leitung, § 16.5), comme `concept:v2_zuordnung_bestaetigen_1220`.

**Rückweg** : clé ≠ "an" → rien n'est lu ni écrit au serveur ; le bloc est identique à l'octet (banc ①, gold de `zuordnung-bestaetigen-1220`).
`update public.app_config set value = value - 'fix:v2_zuordnung_server_1220' where key = 'read_from';`
Les lignes déjà écrites restent inertes (aucun lecteur hors de ce module ne les interprète).

## Pourquoi
Le lot 2 (`concept:v2_zuordnung_bestaetigen_1220`, AN en prod) ne gardait le geste que dans le navigateur (`localStorage`,
`josan:v2:zuordnung-bestaetigt-1220`) : un autre appareil ne le voyait pas. COORD2 demande le stockage serveur.

## Stockage : EXISTANT, aucune migration
`public.v2_signal_marken` (20261218170000, 20261218595400, 20261219681900), déjà lue et écrite par la Leitung pour les marques des signaux :
- RLS : `hat_recht('ansicht.plan')` ET `v2_signal_profil_meins(profil)` (le profil est porté par le compte) — lecture, insertion, mise à jour ;
- l'heure est celle de la base (déclencheur `v2_signal_marken_vorwaerts`), une marque ne recule jamais, `geaendert_von` = le compte ;
- granularité : (dossier_id, profil) — la même que la marque locale (`<profil>|<clé>`).

Une confirmation = une ligne `dossier_id = "zuordnung-1220:<schluessel>"`, `profil`, `gelesen_am` (posée par la base).
`schluessel` est l'empreinte fnv64 de `propagation/sichtbarkeit.js` : ni texte, ni identifiant d'événement, ni nom.
Aucun dossier réel ne porte ce préfixe : `marken.js`, `l1.js#getanAusMarken` (ne retient que ausgefuehrt / ergebnisGeprueft), `zyklus.js` et
`kreislauf.js` indexent par dossier ; aucune fonction serveur ne lit la table. Pas de BESOIN COORD2.
**Écart déclaré** : la table est classée `betrieb` « die vier Marken eines Signals » ; ces lignes en sont une cinquième sorte, sous préfixe.
Si COORD2 préfère une table dédiée, elle remplacera la porte `tor()` de `zuordnungServer1220.js` sans toucher l'écran.

## Ce que fait la clé AN
- À l'ouverture du dossier : lecture des confirmations du profil (`select … like 'zuordnung-1220:%'`), une fois par profil.
- Le geste : le serveur d'abord (`upsert`), puis la marque locale (repli). Après le geste :
  « Zuordnung bestätigt (gespeichert). » si le serveur l'a ; sinon « Zuordnung bestätigt (nur bei dir gemerkt). » comme hier.
- Serveur absent (table, droit, réseau) : la marque locale seule, comme hier.
- Le bouton grisé dit pourquoi (`title` « Zuordnung schon bestätigt (gespeichert | nur bei dir gemerkt) », règle S38 du banc
  `audit-knopf-ohne-grund`, n°100) : sous cette clé seule ; clé AUS, aucun `title`, le bouton d'hier à l'octet.
- Ni nom, ni motif d'absence, ni montant.

**Empfehlung: an** — après relecture, avec `concept:v2_zuordnung_bestaetigen_1220`. **Lohn/Projekte : manuell, auf Wunsch des Chefs.**

## Fichiers
`src/modules/v2/anschluss/zuordnungServer1220.js` (neuf), `src/modules/v2/anschluss/ZuordnungBestaetigen1220.jsx` (lignes complétées),
aucune ligne dans `src/modules/v2/pilot/plan.js` (règle du compte : seules les clés concept: y ont une ligne).

## Bancs (UTC et Europe/Berlin)
`src/modules/v2/anschluss/__tests__/zuordnung-server-1220.test.jsx` ; `zuordnung-bestaetigen-1220.test.jsx` inchangé et vert.

## Standardwerte
Aucune valeur à régler.
