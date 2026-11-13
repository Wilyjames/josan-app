# Interrupteur · porte `e21` (app_state_c15_schalter) — Anträge et « Woche abrechnen » vérifiés par le serveur

T15 (M2.t-urgent, 12.11.2026). Le code existe depuis le 31.10 : migration `20261031160600_c15_e21_server_entscheiden.sql` (déclencheurs `trg_17_c15_e21_entscheiden` / `_weg` depuis `20261103176000`). **Standard AUS.** Seul A bascule : staging d'abord, puis prod. Cette fiche manquait : la voici.

## Pourquoi
Les droits spéciaux `sonder.antrag_urlaub`, `sonder.antrag_krank`, `sonder.antrag_tausch`, `sonder.antrag_sonstige`, `antraege.vorschuss_entscheiden` et `sonder.woche_abrechnen` ne cachent que le bouton. Par REST, un profil Dispo sans le droit peut encore décider un Antrag (`state:antraege`) ou marquer une semaine « abgerechnet » (`state:abschluss`).

## Ce que fait EIN (retrait seulement, rien n'est donné)
- `state:antraege` (et `demo:`) : un Antrag DÉJÀ dans la liste qui passe à `genehmigt` / `abgelehnt` (ou en sort, hors `entfallen` / `abgezogen`) demande le droit de son type (urlaub → `sonder.antrag_urlaub`, krank → `sonder.antrag_krank`, tausch → `sonder.antrag_tausch`, vorschuss → `antraege.vorschuss_entscheiden`, le reste → `sonder.antrag_sonstige`). Sinon 42501.
- `state:abschluss` (et `demo:`) : changer `abgerechnet` d'une semaine (aussi la suppression) demande `sonder.woche_abrechnen`. Sinon 42501.
- Rien ne change pour : les Mitarbeiter, le service_role, un Antrag NEUF déjà décidé (saisie au bureau), les profils qui ont le droit.

## Avant de basculer (lecture seule, à faire par A sur la base)
Les profils Dispo actifs qui PERDENT chaque geste (nombre seulement) :
```sql
with r(recht) as (values ('sonder.antrag_urlaub'), ('sonder.antrag_krank'), ('sonder.antrag_tausch'),
                         ('sonder.antrag_sonstige'), ('antraege.vorschuss_entscheiden'), ('sonder.woche_abrechnen'))
select r.recht,
       count(*) filter (where not exists (select 1 from public.role_permissions rp
                                           where rp.permission = r.recht
                                             and rp.rolle::text = any (public.rollen_von(p.id)))) as verlieren,
       count(*) as dispo_aktiv
  from public.profiles p cross join r
 where p.aktiv is not false
   and p.drole in (select d.drole from public.app_state_dispo_profil d)   -- les sessions que la porte juge
 group by r.recht order by r.recht;
```
Vérifier que la ligne existe et qu'elle est AUS :
```sql
select tuer, scharf from public.app_state_c15_schalter where tuer = 'e21';
```
Les nombres « verlieren » vont dans le message au propriétaire. Un profil qui doit garder un geste reçoit le droit dans le Rechte-Editor AVANT la bascule.

## Basculer
```sql
update public.app_state_c15_schalter set scharf = true where tuer = 'e21';
```
Contrôle juste après (staging) : un profil SANS `sonder.antrag_urlaub` envoie par REST une décision d'un Urlaubsantrag existant → 42501 « C15 E21 … » ; un profil AVEC le droit → la décision s'écrit ; un Mitarbeiter crée un Antrag → inchangé ; « Woche abrechnen » par un profil sans `sonder.woche_abrechnen` → 42501.

## Retour
```sql
update public.app_state_c15_schalter set scharf = false where tuer = 'e21';
```
Effet immédiat (la porte relit l'interrupteur à chaque écriture).

## Banc
`src/__tests__/rechte/c15/c15-e21-server-entscheiden-pglite.test.js` (AUS = aujourd'hui ; EIN = retrait seulement ; AUS → EIN → AUS). Rouge sans la migration : `C15_OHNE=20261031160600_c15_e21_server_entscheiden.sql`.
