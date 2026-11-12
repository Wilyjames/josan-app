# Interrupteur `smart.radar_lage` — le Radar vivant dans la Lage

État 12.11.2026 · M2.smart-f2 · PLAN-SMART-1112 CH6.
Migration `20261112420200_audit_probe_ablage.sql` (numéro provisoire, à confirmer par A.mig). **Défaut : AUS** (clé absente).
Seul l'agent de déploiement bascule : Staging d'abord, puis Prod.

## Clé

`app_config.read_from["smart.radar_lage"]`

- **AUS** (absente, ou toute autre valeur que `ein`) : aucun appel (l'Akte ne range rien), aucune carte Radar dans la Lage, menu SMART à trois entrées — au bit près comme aujourd'hui. Les deux portes serveur refusent (42501).
- **EIN** (`'ein'`) :
  - quand une Audit-Probe se calcule dans l'Akte d'un chantier (`AkteAnsicht.jsx`, « Probe » et « Nachweis-Paket »), son **verdict** (six points, couvert / non couvert / non évalué) est rangé côté serveur (`audit_probe_ablage`, une ligne par cible, la dernière probe) ;
  - la Lage des comptes qui portent le **droit réglable `sonder.smart_radar`** (Rechte-Editor ; standard : Administrator, Geschäftsführung, Teamleiter, QM, LN-Management, Projektmanager ; Administrator inamovible) montre la carte « Compliance-Radar » : « Radar : <score> %, <n> Lücken » et les trois chantiers les plus faibles ; « nicht gemessen » si le serveur n'a pas répondu ; « noch keine Audit-Probe » si rien n'est rangé ;
  - le groupe SMART du menu reçoit la 4ᵉ entrée « Audit-Probe » (PATCH App.jsx, A.chef-uniques) ; elle ne paraît que pour les profils qui ont déjà la vue `auditmappe` (aujourd'hui Admin, GF, QM) ; elle reste aussi dans QUALITÄT.

Score : points couverts / points examinés, sur toutes les probes rangées. Un point non évalué est une lacune, jamais un succès.

## Ce qui change pour qui

Personne ne perd rien. Gagnent la carte : les porteurs de `sonder.smart_radar` (au premier passage de la migration : les six profils ci-dessus ; un second passage ne rend rien de ce qu'un administrateur aurait retiré). Le serveur juge par `hat_recht('sonder.smart_radar')`, l'écran par la même table (repli : le standard tant qu'elle n'est pas lue). Le catalogue client (`src/lib/rechteKatalog.js`) reçoit le droit par PATCH d'A.chef-lib. Les neuf autres profils de bureau et le Mitarbeiter : rien ne change (serveur 42501, pas de carte). Aucun nom de personne ni aucune pièce n'est rangé : seulement `{ punkt, gedeckt }` × 6, le nom du chantier et le compte qui a lancé la probe.

## Compter avant d'allumer (LECTURE SEULE)

```sql
begin read only;
select count(*)::int as probes, round(avg(score))::int as score_moyen, sum(luecken)::int as luecken
  from public.audit_probe_ablage;
select value ->> 'smart.radar_lage' as schalter from public.app_config where key = 'read_from';
-- les comptes qui verront la carte, par profil
select p.drole, count(*) filter (where p.aktiv) as aktiv
  from public.profiles p
 where exists (select 1 from public.role_permissions rp where rp.permission = 'sonder.smart_radar' and rp.rolle = public.rolle_aus_drole(p.role, p.drole))
 group by p.drole order by p.drole;
rollback;
```

## Allumer / éteindre

```sql
-- EIN
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"smart.radar_lage":"ein"}'::jsonb where key = 'read_from';
-- ROLLBACK (une ligne) : AUS
update public.app_config set value = value - 'smart.radar_lage' where key = 'read_from';
```

Les lignes rangées restent (jamais de DELETE) ; elles ne sont plus lues tant que AUS.

## Bancs

- `src/__tests__/smart-srv/audit-probe-ablage-pglite.test.js` — vrai Postgres + vrai client + vraie probe : AUS refuse, TL range, QM/GF/TL relisent, le droit réglable décide (donné à l'Einsatzleitung → passe ; retiré au Teamleiter → 42501 ; rejouer la migration ne rend pas un droit retiré), comptage serveur, une ligne par cible, Einsatzleitung/Lohn/MA/inactif/anon refusés, probe mal formée 22023, seul le verdict rangé. Rouge sans la migration (`M_ROT=1`).
- `src/modules/smart/__tests__/radar-lage.test.jsx` — AUS : aucune carte pour les quinze profils, aucun appel ; EIN : les six ont la carte, les neuf autres non ; « nicht gemessen » avant lecture ; « Radar: 75 %, 3 Lücken ».
