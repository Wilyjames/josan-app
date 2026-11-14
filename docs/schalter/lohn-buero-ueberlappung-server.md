# Interrupteur · read_from["lohn:buero_ueberlappung_server"] — deux heures de bureau qui se chevauchent sont refusées au serveur

M1.a3-sql, train 39, E7 (audit trains 1–37). Migration `20261113432990_e7_w1d1_buero_ueberlappung_server.sql` (reprise de 20261031142900_qcm_w1d1, jamais posée ; numéro A.mig). **Touche la paie (heures de bureau). Standard AUS** (clé absente). Seul le coordinateur bascule : staging d'abord, puis prod.

## Pourquoi
- Décision du propriétaire, QCM W1D.1 (30.10.2026) : « Heures du bureau : refuser les chevauchements ? » → a) « Refuser au serveur ».
- Aujourd'hui, seul le navigateur avertit (`src/modules/lohn/bueroPlausi.js` `bueroUeberlappung`). Une écriture directe de `state:buero` enregistre deux fenêtres qui se recouvrent : la paie compterait les mêmes minutes deux fois.

## Porte AN
- Déclencheur `trg_19b_app_state_buero_ueberlappung` (BEFORE INSERT OR UPDATE sur app_state, `state:buero` et `demo:state:buero`).
- Deux lignes VIVANTES (geloescht ≠ true), même maId, même datum, toutes deux avec von ET bis « HH:MM », qui se recouvrent (bis ≤ von = passe minuit) → **P0001 « buero_ueberlappung »**, rien n'est écrit.
- Permis : bord à bord (12:00 puis 12:00), ligne sans von/bis, ligne effacée, autre MA, autre jour.
- Seules les lignes posées ou changées sont jugées : un recouvrement ancien déjà stocké n'empêche pas d'écrire autre chose.
- Non jugé : le service (claims vides, service_role).

## Qui perd quoi à AN
- **Tout compte qui écrit `state:buero`** (mesurés au banc : lohn et master ; le refus vaut pour tout compte connecté) perd la possibilité d'enregistrer deux fenêtres qui se recouvrent pour la même personne le même jour. Il garde tout le reste.
- Aucune lecture ne change. anon : rien avant, rien après.

Banc : `src/__tests__/e7-1113/w1d1-buero-ueberlappung-pglite.test.js` (AUS = prod ; AN ; recouvrement ancien ; retour = AUS ; anon 42501). Mutants tués : garde AUS retirée, passage de minuit retiré, filtre des lignes effacées retiré, relecture de la ligne en place sur INSERT retirée (v1). v2 : un upsert relit la ligne en place (A.mig …adje).

## Avant de basculer (staging, puis prod), en lecture seule
```sql
select tgname from pg_trigger where tgrelid = 'public.app_state'::regclass and tgname = 'trg_19b_app_state_buero_ueberlappung';
```
À vérifier par le coordinateur : l'état de `read_from["schreib_zeile.buero"]` (domaine buero au KERN, 20261101565100) ; la porte des lignes écrit aussi la copie KV dans app_state, que ce déclencheur juge.
Contrôle à l'écran (local seulement) : Lohn → Büro-Stunden, saisir 08:00–12:00 puis 11:00–14:00 pour la même personne le même jour → refus.

## Basculer / retour
```sql
update public.app_config set value = value || '{"lohn:buero_ueberlappung_server":"an"}'::jsonb where key = 'read_from' returning value->>'lohn:buero_ueberlappung_server' as v;   -- AN
update public.app_config set value = value - 'lohn:buero_ueberlappung_server' where key = 'read_from';                                                                       -- retour
```

## Côté app (P1 P23, train 41)
La même clé allume aussi le refus côté app : `bueroUeberlappungGrenze` dans `src/modules/lohn/bueroPlausi.js`, appelée par buero.js (eintragen, wiederherstellen, bearbeiten) et par BueroTab.jsx. Sur AUS, l app pose la question « ueberlappung » comme avant. Banc : `p23-buero-ueberlappung-und-einsatz-frage`.
