# Interrupteur `josan.lernen` — Josan apprend des refus

État 12.11.2026 · M2.smart-f2 · PLAN-SMART-1112 §5.c JA8.
Migration `20261112420500_josan_rueckmeldung.sql` (premier numéro de la réserve SMART 420500–420990, annoncé à A et A.mig). **Défaut : AUS** (clé absente).
Seul l'agent de déploiement bascule : Staging d'abord, puis Prod.

## Clé

`app_config.read_from["josan.lernen"]`

- **AUS** (absente, ou toute autre valeur que `ein`) : l'avis « War das hilfreich? Ja / Nein » reste sur l'appareil comme aujourd'hui ; aucun appel ; la liste des exemples de l'assistant est l'objet d'origine (même ordre, au bit près) ; les trois portes serveur refusent (42501).
- **EIN** (`'ein'`) : chaque avis part AUSSI sur le compte (`josan_rueckmeldung`, le dernier avis par compte, profil et question). Une famille de questions jugée « Nein » sur **trois questions distinctes** (depuis la dernière remise à zéro) passe en fin des exemples — rien n'est retiré — et l'écran dit « Weniger davon, weil du 3× Nein gesagt hast » avec un bouton « Rückgängig » (`josan_rueckmeldung_zuruecksetzen` : les refus recomptent de zéro, aucune ligne effacée). Un avis changé en « Ja » fait remonter la famille. Le compte vaut sur tous les appareils de la personne.

## Ce qui change pour qui (les seize profils)

Personne ne perd rien. Chaque compte actif (15 profils de bureau + Mitarbeiter, sous « mitarbeiter ») voit ses exemples suivre ses propres refus. Un compte ne lit jamais les avis d'un autre et ne parle pas pour un autre profil (le profil demandé doit être celui du compte). Compte inactif, anon : 42501.

## Compter avant d'allumer (LECTURE SEULE)

```sql
begin read only;
select profil, count(*)::int as avis, count(*) filter (where urteil = 'nicht_hilfreich')::int as nein
  from public.josan_rueckmeldung group by profil order by profil;
select count(*)::int as remises_a_zero from public.josan_rueckmeldung_zurueck;
select value ->> 'josan.lernen' as schalter from public.app_config where key = 'read_from';
rollback;
```

## Allumer / éteindre

```sql
-- EIN
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"josan.lernen":"ein"}'::jsonb where key = 'read_from';
-- ROLLBACK (une ligne) : AUS
update public.app_config set value = value - 'josan.lernen' where key = 'read_from';
```

## Bancs

- `src/__tests__/smart-srv/josan-rueckmeldung-pglite.test.js` — vrai Postgres + vrai client + vraies familles (FRAGEN) : AUS refuse et le client n'appelle rien ; 3 refus → la famille descend ; lu sur un 2e appareil ; « Ja » fait remonter ; « Rückgängig » sans rien effacer ; 0 fuite entre comptes et profils ; MA ; inactif/anon 42501 ; avis inconnu 22023. Rouge sans la migration (`M_ROT=1`, 8/9).
- `src/modules/assistent/__tests__/ja8-lernen.test.js` — l'ordre des exemples (AUS = l'objet lui-même), la mention et « Rückgängig » dans AssistentFrage.
