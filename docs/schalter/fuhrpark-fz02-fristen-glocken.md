# Interrupteur · `fuhrpark:fz02_fristen_glocken` — délais, plausibilité et cloches du Fuhrpark (FZ-02, audit 09-K1/K4/K5/K6)

M1.a2-ma (couloir C6a), train 41. Source : `fix/k3-reparatur-freigabe` @adbc7bd386, sans ce que le gel 39 a déjà
(09-M4 = REV-FUHRPARK 12/15 ; gros montant confirmé = AUD-D10-302 ; date d'événement = REP.4 ; cloche TÜV 60/30/7 = TUEV_STUFEN).
Client seul, **aucune migration**. **Standard AUS.**

## Clé
`app_config.read_from["fuhrpark:fz02_fristen_glocken"]` — `"an"` = EIN ; absente ou toute autre valeur = AUS.
Lue par `src/modules/fuhrpark/fz02Schalter.js` → `fz02An()` (carte illisible = AUS).

## AUS (défaut) = aujourd'hui, mot pour mot
- `fahrzeugFehler` ne regarde pas le calendrier du TÜV ; `kfzKostenFehler` accepte 0 € (refuse le négatif, comme avant).
- L'Ampel de la liste garde son titre d'aujourd'hui.
- `AnfrageZuordnen` rend `null` : la carte d'une Anfrage n'a que « Beantworten ».
- `FuehrerscheinWaechter` est monté mais n'envoie aucune cloche.

## EIN
- **09-K4** : un TÜV à une date qui n'existe pas (2026-02-30) est refusé (« TÜV-Datum ist kein gültiges Kalenderdatum ») ; 0 € est refusé (« Betrag muss größer 0 sein »).
- **09-K1** : le titre de l'Ampel de la liste nomme aussi l'échelle du radar « TÜV & Wartung » (orange ≤ 60 · rot ≤ 30).
- **09-K5** : sur la carte d'une Anfrage ouverte, choix du véhicule + « 🚗 Zuordnen & beantworten » : la Zuordnung se fait,
  puis l'Anfrage est répondue avec la plaque. Si la Zuordnung échoue, l'Anfrage reste ouverte.
- **09-K6** : le permis qui expire sonne comme le TÜV (60/30/7, l'étage le plus profond seul ; périmé = critique), au
  Fuhrpark (`dispo:fuhrpark`) et au Mitarbeiter (`ma:<id>`), type `fz_fuehrerschein`, préfixe `fz-fs:`, par lot derrière `waechterTor`.

## Qui perd / gagne quoi
Personne ne perd un droit. EIN ajoute deux refus de saisie (dates impossibles, 0 €) et des cloches.

## Banc
`src/modules/fuhrpark/__tests__/fz02-fristen-glocken.test.jsx` (AUS et EIN pour chaque groupe).

## Écran à vérifier (local, clé EIN)
Fuhrpark › Fahrzeuge (Ampel), Fuhrpark › Kfz-Kosten (0 €), Fuhrpark › Protokoll (Anfragen : Zuordnen & beantworten), cloches (permis à < 7 jours).

## Audit L6 (30.11.2026) — la clé est aussi lue par le SERVEUR
Migration `20261130160100_fuhrpark_fuehrerschein_server_tick.sql` : `public.fuhrpark_fristen_ticken()` (job pg_cron
`fuhrpark-fristen`, 06:09 Berlin) pose les cloches `fz_fuehrerschein` des paliers 30 / 7 / abgelaufen — même id,
même texte que `FuehrerscheinWaechter` — **seulement si cette clé est `"an"`** (et `waechter_uhr.aktiv`). AUS : le
serveur ne pose rien, comme le navigateur. Le palier 60 reste au navigateur. Idempotent ; jamais une résurrection ;
aucun retrait (la sortie `raeumeAuf` reste au navigateur).
