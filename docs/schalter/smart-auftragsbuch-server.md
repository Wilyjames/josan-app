# Interrupteur `smart.auftragsbuch_server` — l'Auftragsbuch et les « Später » sur le compte

État 12.11.2026 · M2.smart-f2 · PLAN-SMART-1112 CH3.
Migration `20261112420100_smart_konto_ablage.sql` (numéro provisoire, à confirmer par A.mig). **Défaut : AUS** (clé absente).
Seul l'agent de déploiement bascule : Staging d'abord, puis Prod.

> **INTERDIT D'ALLUMAGE tant que `20261113432560_pt409_konto_gedaechtnis.sql` (train 37, qui remplace 420800, retirée) n'est pas posée** (staging ET prod).
> Avant elle, `smart_konto_schreiben` dit une collision par errcode 40001 ; PostgREST 14 rejoue les 40001
> sans fin (règle CPU du 21.10, e12cd37681). Contrôle avant d'allumer (attendu : 0) :
> `select count(*) from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'smart_konto_schreiben' and p.prosrc ~ '40001';`

## Clé

`app_config.read_from["smart.auftragsbuch_server"]`

- **AUS** (absente, ou toute autre valeur que `ein`) : `geraeteSpeicher()` (`src/modules/smart/speicher.js`) rend le localStorage lui-même, au bit près comme aujourd'hui ; les deux portes serveur `smart_konto_lesen` / `smart_konto_schreiben` refusent (42501), rien n'est rangé.
- **EIN** (`'ein'`) : l'Auftragsbuch (`josan:assistent:auftraege`) et les reports du Kompass (`josan:smart:aufschuebe`) sont rangés sur le compte (table `smart_konto_ablage`, une ligne par compte et par liste) ; chaque appareil du même compte les relit (au plus une minute après l'écriture, ou à l'ouverture). Toute autre clef reste sur l'appareil.

## Ce qui change pour qui (les seize profils)

Personne ne perd rien. Chaque compte actif (quinze profils de bureau + Mitarbeiter) gagne : ses ordres et ses « Später » le suivent d'un appareil à l'autre. Compte inactif, compte sans profil : 42501. anon : aucun droit sur les fonctions. Un compte ne lit jamais la liste d'un autre (`auth.uid()`, table sans droit direct).

La vieille liste de l'appareil (clé sans compte) est reprise une seule fois, par le premier compte qui ouvre l'appareil avec EIN (marque `josan:smart:konto-erbe`). C'était déjà la liste visible sur cet appareil.

## Compter avant d'allumer (LECTURE SEULE)

```sql
begin read only;
-- rien ne doit être rangé tant que l'interrupteur est AUS
select art, count(*)::int as konten, sum(jsonb_array_length(wert))::int as eintraege
  from public.smart_konto_ablage group by art order by art;
-- la valeur actuelle de l'interrupteur
select value ->> 'smart.auftragsbuch_server' as schalter from public.app_config where key = 'read_from';
rollback;
```

## Allumer / éteindre

```sql
-- EIN
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"smart.auftragsbuch_server":"ein"}'::jsonb where key = 'read_from';
-- ROLLBACK (une ligne) : AUS
update public.app_config set value = value - 'smart.auftragsbuch_server' where key = 'read_from';
```

Après le rollback, chaque appareil relit son localStorage (la copie par compte `…@konto:<id>` reste sur l'appareil, rien n'est effacé ; les lignes de `smart_konto_ablage` restent, jamais de DELETE).

## Bancs

- `src/__tests__/smart-srv/auftragsbuch-pglite.test.js` — vrai Postgres + vrai client : AUS refuse, deux appareils du même compte, deux comptes, MA, compte inactif, anon, écritures simultanées (PT409 → fusion, depuis 420800), reprise de la vieille liste. Rouge sans la migration (`M_ROT=1`).
- `src/modules/smart/__tests__/ch3-speicher-schalter.test.js` — AUS rend le localStorage lui-même ; EIN l'enveloppe.
