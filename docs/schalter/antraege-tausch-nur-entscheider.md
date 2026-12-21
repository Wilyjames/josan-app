# Interrupteur `read_from["antraege.tausch_nur_entscheider"] = "ein"` (M2, zéro Tausch, audit-komm 1111)

12.11.2026. Migration `20261111429840_tausch_nur_entscheider.sql`.
Faute : `docs/AUDIT-1111/komm.md:85` (state:sonstige_antraege, « Tausch genehmigt écrit par un profil non décideur : aucune garde »).
Bancs : `src/__tests__/zero-tausch-1111/tausch-nur-entscheider-pglite.test.js` (16 tests ; `TZ_ROT=1` = monde sans la migration, ② rouge)
et le constat `src/__tests__/audit-komm-1111/s2-tausch-genehmigt-ohne-recht-pglite.test.js` (AUS, vert).
État : **AUS partout** (aucune entrée). La migration posée seule ne change rien.

## Ce que l'interrupteur change
Une garde sœur neuve `trg_17_app_state_tausch_entscheiden` (BEFORE INSERT/UPDATE, ligne,
WHEN key `state:sonstige_antraege` / `demo:state:sonstige_antraege`) :
toute entrée de `antraege` dont l'ancien **ou** le nouveau `typ` est `tausch` et qui **arrive** à
`genehmigt` ou `abgelehnt` (statut changé, typ changé, ou entrée neuve déjà décidée) exige
`authorize('sonder.antrag_tausch')`. Sinon **42501** :
« Keine Berechtigung — einen Schicht-Tausch entscheiden nur Profile mit sonder.antrag_tausch ».

Inchangé : déposer (`kollege`, `beantragt`), retirer avant décision (`entfallen`), `pruefung`/`rueckfrage`,
`genehmigt → umgesetzt`, sortir d'une décision (rückgängig), tout autre typ (Vorschuss : `trg_17_app_state_vorschuss`
et 20261111429100 non touchés), les check-ins ; la réponse « nein » du collègue nommé
(`kollege → abgelehnt` avec `kollegeAntwort = 'nein'`, `antraege/repository.js` `tauschKollegeAntwort`).
Passent : `service_role`, écritures sans claims, écritures serveur `josan.intern = 'on'`.
Une RPC DEFINER qui écrit avec les claims de l'appelant (`app_state_eigen_schreiben`, `papierkorb_wiederherstellen`)
est jugée sur le droit de l'appelant.

## Qui perd quoi (droits de prod, `supabase/baseline/rollenrechte-produktion.json`)
`sonder.antrag_tausch` : administrator, geschaeftsfuehrung, teamleiter, einsatzleiter — rien ne change pour eux.
- **Lohn** perd : décider un Tausch par l'écriture REST de la ligne (il a `schreiben.antraege`, `antraege.sonstige.write`).
- **Verwaltung** perd : décider un Tausch par la part `app_state_eigen_schreiben`.
- Les 9 autres rôles et le Mitarbeiter : déjà refusés aujourd'hui (trg_15 / part), rien ne change.

Aucun écran ne leur offre ce geste : le bouton « Genehmigen/Ablehnen » d'un Tausch
(`src/modules/antraege/components/SonstigeAntraegeBereich.jsx:199`, `:305`) suit
`kannBearbeiten(drole, "tausch")` (`src/modules/antraege/logic.js:325,332`) = `sonder.antrag_tausch`,
standard einsatzleiter, teamleiter, chefin, master. Le geste perdu n'existait que hors de l'app (REST, part).

## Allumer
```sql
update public.app_config set value = value || '{"antraege.tausch_nur_entscheider": "ein"}'::jsonb where key = 'read_from';
select public.tausch_nur_entscheider_an();   -- attendu : true
```
Ordre : migration staging → migration prod → interrupteur staging → observation → interrupteur prod.

## Observer
- event_log / journal client : aucun refus 42501 « Schicht-Tausch entscheiden » attendu d'un écran
  (les écrans ne l'offrent qu'aux décideurs).

## Retour
```sql
update public.app_config set value = value - 'antraege.tausch_nur_entscheider' where key = 'read_from';
select public.tausch_nur_entscheider_an();   -- attendu : false
```
Immédiat, sans deploy. Complet : `drop trigger if exists trg_17_app_state_tausch_entscheiden on public.app_state;`
`select public.dokumente_probe_wachen_angleichen();`
`drop function if exists public.app_state_tausch_entscheiden_garde(), public.tausch_nur_entscheider_an();`

## Limites connues
- Sortir d'une décision (genehmigt → beantragt, « rückgängig ») n'est pas gardé ici (hors du périmètre de la faute).
- La réponse « nein » du collègue garde sa forme exacte libre pour tout écrivain de la ligne ; elle ne vaut pas
  décision (l'Antrag est fermé par le refus du collègue, comme aujourd'hui).
- Papierkorb : restaurer un Tausch déjà décidé exige aussi le droit (master/chefin l'ont par défaut).
- Banc `hygiene-base/c-eventlog` ⑤ : `app_state` passe de 76 à 77 déclencheurs (nommé).
