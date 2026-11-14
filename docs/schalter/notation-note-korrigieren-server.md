# Interrupteur · read_from["notation:note_korrigieren_server"] — un Notenpunkt stocké ne se retire qu'avec le droit « Note korrigieren », aussi au serveur

M1.a3-sql, train 39, E7 (audit trains 1–37). Migration `20261113432980_e7_k27_6b_note_korrigieren_server.sql` (reprise de 20261031110900_qcm_k27_6b, jamais posée ; numéro A.mig). **Standard AUS** (clé absente). Seul le coordinateur bascule : staging d'abord, puis prod.

## Pourquoi
- Décision du propriétaire, QCM K27.6b (30.10.2026) : « Non, vérifier aussi au serveur ».
- Aujourd'hui, `sonder.note_korrigieren` n'est vérifié que dans le navigateur (notation/logic.js, repository.js). Au serveur, quiconque écrit `state:notation` écrit la ligne entière et peut retirer un Notenpunkt ou changer son delta (REST direct, second onglet, script).

## Porte AN
- Déclencheur `trg_19_app_state_notation_korrektur` (BEFORE UPDATE OR DELETE sur app_state, clés `state:notation` et `demo:state:notation`).
- Sans le droit `sonder.note_korrigieren` : un point de `bewertungEreignisse` déjà stocké qui disparaît, ou dont le `delta` change → **42501**, rien n'est écrit.
- Restent permis sans le droit : un point NEUF, les Stellungnahmen, le barème, le reste de la ligne.
- Non jugé : le service (claims vides ou service_role).
- AUS : le déclencheur rend la ligne telle quelle (la prod d'aujourd'hui).

## Qui perd quoi à AN (monde de la matrice RLS, droits de PRODUCTION)
- **lohn** perd le retrait d'un Notenpunkt et le changement d'un delta (il garde l'écriture du reste de state:notation et l'ajout de points).
- Gardent la correction (droit en prod) : administrator (master), geschaeftsfuehrung (chefin), teamleiter, einsatzleiter.
- Les autres comptes n'écrivaient déjà pas state:notation : rien ne change pour eux. Mitarbeiter : inchangé.
- anon : rien avant, rien après.

Banc : `src/__tests__/e7-1113/k27-6b-note-korrigieren-pglite.test.js` (AUS = prod d’aujourd’hui, AN, retour = AUS ; porteurs du droit ; anon 42501 ; CHEMIN PAR LIGNES kv_zeilen_setzen avec schreib_zeile.notation = ein : AN sans le droit → 42501). Mutants tués : garde AUS retirée, contrôle du droit retiré.

## Avant de basculer (staging, puis prod), en lecture seule
```sql
select tgname from pg_trigger where tgrelid = 'public.app_state'::regclass and tgname = 'trg_19_app_state_notation_korrektur';
select jsonb_array_length(value::jsonb -> 'bewertungEreignisse') n from public.app_state where key = 'state:notation';
```
Contrôle à l'écran (local seulement) : un compte Lohn qui retire une note voit le refus ; un Teamleiter la retire.

## Basculer / retour
```sql
update public.app_config set value = value || '{"notation:note_korrigieren_server":"an"}'::jsonb where key = 'read_from' returning value->>'notation:note_korrigieren_server' as v;   -- AN
update public.app_config set value = value - 'notation:note_korrigieren_server' where key = 'read_from';                                                                          -- retour
```
