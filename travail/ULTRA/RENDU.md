# RENDU ULTRA — contre-audit migration geld_autopilot_lexoffice — 14.12.2026

Statut : **terminé** (lecture seule : aucun banc lancé, aucun code modifié, aucun accès prod/staging).
Branche auditée : `z1/auto-geld-1214`, sha lu **`dd64153cd926ed8acc600b208f8fb3bde1562135`** (= tête attendue).
Fichiers : `supabase/migrations/20261214160000_geld_autopilot_lexoffice.sql` (M), `supabase/rollback/20261214160000_geld_autopilot_lexoffice_inverse.sql` (R).

## Verdict global : **CONFORME, avec 2 réserves faibles** (D1, D2) à trancher par DOK avant la pose. Aucun interdit franchi.

## Les 7 points
1. **OUI** — Clés AUS → aucun effet.
   - Passage : M:136-138 `if not public.geld_autopilot_an() then return jsonb_build_object('lauf', 'aus');` avant toute lecture/écriture.
   - Les deux clés exigées : M:45-46 (`zwilling:autopilot_1214` = 'an' **and** `autopilot:geld_1214` = 'an', coalesce false).
   - Einspruch : M:190-191 (55000). Carte : M:230-231 `{an:false}`.
   - Cloche seulement si `v_n > 0` (M:160). Le job cron existe (M:255) mais ne fait rien quand c'est AUS.
2. **OUI** — SECURITY DEFINER + `set search_path = ''` sur les 6 fonctions (M:44, 100, 115, 126, 184, 226).
   - Fonctions internes (an, einspruch_stunden, auto_reif, auto_freigeben) : pas de contrôle dans le corps, mais EXECUTE est retiré à public, anon, authenticated et service_role (M:48, 111, 122, 180). Seul le propriétaire (job cron) peut les appeler.
   - `einspruch_setzen` : droit vérifié par `kraftstoff_lexoffice_tor` (M:193). Cette porte exige auth.uid() et `kraftstoff.bearbeiten`/`sonder.vollzugriff`, sinon 42501 (20261201005120:14-18). REVOKE public, anon (M:221).
   - `heute` : contrôle à M:233-234, REVOKE M:248.
   - Tables : REVOKE public/anon/authenticated (M:62, 79), puis seulement SELECT sous policy.
3. **OUI** — Aucune table ni fonction lohn/stundenzettel/abwesenheiten (grep vide sur M et R, hors commentaires M:35).
   - Aucun nom de personne lu ni écrit. Les cloches visent des uuid de profils via `glocke_empfaenger('dispo:kraftstoff')` (M:162). Le texte ne contient ni nom ni montant (M:166-167). Le Verlauf ne stocke que beleg_id:teil_id (M:156).
   - Corps de `glocke_empfaenger` et de `netz_motor_werte` non relus (budget).
4. **OUI**, avec la réserve D1 — `geld_lexoffice_auto_reif` M:116-120 :
   - Einspruch ouvert : `not exists (... aufgehoben_am is null)`.
   - `pruefen_grund is null`.
   - `not coalesce(name_abweichend,false)`.
   - Beleg retiré : `zurueckgezogen_am is null`.
   - En plus : `lexoffice_voucher_id is null`, et un contrôle anti-doublon si `lexoffice_schon_da_1208` est allumée.
   - Plafond : M:147 `limit 25`, avec `for update skip locked` (M:148).
   - Mise à jour gardée par `and status = 'wartet_freigabe'` (M:152). Un Einspruch sur un beleg déjà libéré est refusé (M:209-210).
5. **OUI** — Aucun DELETE ni TRUNCATE (grep). RLS activée sur les 2 tables neuves (M:61, 78).
   - tabellen_klassen : M:90-93, 'betrieb' est une valeur admise par le check.
   - Remarque : `on conflict do update` (M:214) écrase von/am d'un ancien Einspruch levé. Ce n'est pas un effacement, et la trace reste dans geld_autopilot_verlauf.
6. **OUI** — L'inverse ne fait que `cron.unschedule` (R:9-11) puis 6 `drop function` (R:17-22). Il ne touche ni aux tables, ni aux lignes, ni aux policies.
   - Après l'inverse, le front reste silencieux : `geldAutopilotLaden` fait `if (error) return null`.
   - Limite, assumée en R:4-5 : les unités déjà libérées restent libérées, car c'est irréversible chez Lexware.
7. **OUI** — Ni `waechter_uhr_ticken` ni `zwilling_autonomie_grenze` dans M ou R (grep vide). Aucune fonction existante n'est redéfinie : seulement des objets `geld_*` neufs.

## Défauts / réserves (je ne corrige PAS)
- **D1 (faible, course) — M:143-152.** Un Einspruch peut être validé pendant que le SELECT du passage tourne déjà (après sa prise d'instantané, avant le verrou de la ligne). Dans ce cas, la sous-requête `not exists` de `auto_reif` lit encore l'ancien instantané. Comme `einspruch_setzen` ne fait que verrouiller la ligne sans la modifier, Postgres ne revérifie pas la condition : **Freigabe possible malgré un Einspruch**, sur une fenêtre de quelques millisecondes.
  → Correction : ajouter `and not exists (select 1 from public.geld_lexoffice_einspruch e where e.lexoffice_id = r.id and e.aufgehoben_am is null)` au WHERE de l'UPDATE M:152. Nouvelle instruction, donc nouvel instantané.
- **D2 (faible, à trancher) — M:144.** Le délai court depuis `eingereiht_am` et ne repart pas si les valeurs sont modifiées ensuite (betrag ou bezeichnung via `kraftstoff_lexoffice_werte_setzen`). Un montant corrigé une minute avant le passage part donc sans délai d'opposition sur la nouvelle valeur.
  → Correction : compter le délai depuis `greatest(eingereiht_am, <horodatage de dernière modification des valeurs>)`.
- **R1 (remarque) — nom du fichier.** L'horodatage 20261214160000 est hors de la plage 20261214120000–129999 fixée dans « Règles » de travail/Z1/AUTO-1214.md. Il est toutefois unique et postérieur à 20261214110000 sur la branche. → DOK confirme la plage valable pour AUTO-GELD, ou bien on renomme.
- **R2 (remarque) — M:230-233.** `geld_autopilot_heute` renvoie `{an:false}` à tout utilisateur connecté avant le contrôle des droits. Cela ne révèle que l'état de la clé, sans donnée. Rien à faire, sauf si DOK veut inverser l'ordre.

## Non fait (budget)
- Pas de banc pglite ni vitest.
- Corps de `glocke_empfaenger` et de `netz_motor_werte` non relus.
