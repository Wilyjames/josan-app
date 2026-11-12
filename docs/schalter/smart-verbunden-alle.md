# Runbook · Schalter `smart.verbunden_alle` (PLAN SMART 12.11 · CH5 — « Verbunden » sur les huit objets)

Client : `src/modules/smart/verbundenSchalter.js` (`verbundenAlleAn`, lu par `readFromKarte`), bouton commun
`src/modules/smart/components/VerbundenKnopf.jsx`. Banc : `src/modules/smart/__tests__/verbunden-acht.test.jsx`.
Aucune migration, aucune écriture : le volet ne fait que LIRE ce que l'écran a déjà lu (`verbundenFuer`).

- AUS (défaut, aucune entrée) : rien ne change. Personne, Schicht et Baustelle gardent leur volet (déjà en prod) ;
  LN (LnwTab), Fahrzeug (Fahrzeugliste), Monat (Lohn-Monat), Dossier (page du dossier) et Dokument
  (Verwaltung › Dokumente d'un Mitarbeiter) n'affichent AUCUN bouton.
- EIN : ces cinq écrans montrent « 🔗 Verbunden » ; au clic, le volet commun (groupes lus, « nicht gelesen » sinon).
- Profils : tous ceux qui voient déjà ces écrans (PM, TL, Einsatzleitung, LN-Management, Fuhrpark, Lohn,
  Verwaltung, GF, Admin, QM) ; aucun droit n'est ouvert ni retiré, la file se lit sous le profil du compte.
- Dossier : le bouton n'apparaît que si l'hôte (`src/legacy/App.jsx`, `<DossierSchirm …>`) passe
  `verbundenWelt={menueWelt} profil={drole}` — PATCH remis à A.chef-uniques (`docs/smart-f4/PATCH-CH5-App.jsx.diff`).

Comptage EN LECTURE SEULE (pour A, avant et après l'allumage) :

```sql
-- l'état du schalter (null = AUS)
select value->>'smart.verbunden_alle' as smart_verbunden_alle from public.app_config where key = 'read_from';
```

```sql
-- EIN (geste du propriétaire, par A)
update public.app_config set value = value || '{"smart.verbunden_alle": "ein"}'::jsonb where key = 'read_from';
-- ROLLBACK (AUS) en une ligne
update public.app_config set value = value - 'smart.verbunden_alle' where key = 'read_from';
```
Le client relit `read_from` toutes les cinq minutes.
