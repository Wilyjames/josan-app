# Interrupteur `ln:klaerung_frist_1130` — l'échéance de la Klärung LN et sa relance serveur

Nuit du 30.11.2026, lot L3 vague 2 (circuit C11-LNKL), branche `m3/lot-l3-v2`.

- Où : `app_config.read_from["ln:klaerung_frist_1130"]`. `"an"` = allumé ; absente ou autre valeur : AUS.
- Serveur : migration `20261130121000_l3_klaerung_fristen_glocken.sql` (`l3_klaerung_fristen_ticken`, job pg_cron `l3-klaerung-fristen` à :47 chaque heure). Inerte aussi si `waechter_uhr.aktiv = false`. `waechter_uhr_ticken` et `notify_auto_taeglich_soll` ne sont pas touchées.
- Client : `src/modules/ln/klaerungFrist.js` (la règle), `klaerung.js` (`fragen` pose `frist`), `components/KlaerungFristChip.jsx` (LnManagementView et DurchfuehrungBoard).

## Décision
Échéance par défaut : deux jours ouvrés (lundi–vendredi ; les jours fériés ne sont pas connus et comptent comme ouvrés). L'échéance est `frist`, sinon le jour (Berlin) de `createdAt` plus 2 jours ouvrés. Le client et le serveur appliquent la même règle (banc de parité).

## AUS
La Klärung d'hier : pas de champ `frist`, pas de puce, le tick rend `schalter_aus`.

## AN
- Une question neuve porte `frist`. La puce « Frist JJ.MM.AAAA » devient « ⏰ überfällig » une fois l'échéance passée.
- Le tick (07:00–19:59, Berlin) envoie `ln_klaerung_ueberfaellig` :
  - Klärung `offen` en retard → `dispo:einsatzleiter` (wichtig), id `ln-klaerung-ueberfaellig:<id>:<échéance>` ;
  - Klärung `beantwortet` mais jamais close → `dispo:lnb` (info), id `ln-klaerung-abschliessen:<id>:<échéance>`.
- Les cloches sont posées sans doublon ni résurrection. Une cloche qui n'est plus due (réponse, clôture) est retirée par `zurueckgezogen_am`, jamais par DELETE. Sur une source illisible, rien n'est balayé.

## Banc
`src/__tests__/nuit-1130-l3/v2-4-klaerung-fristen-pglite.test.js` : rouge sur la base (7/7, sans la migration), vert avec (7/7).

## Retour arrière
`update public.app_config set value = value - 'ln:klaerung_frist_1130' where key = 'read_from';` — ou `supabase/rollback/20261130121000_l3_klaerung_fristen_glocken_inverse.sql`.
