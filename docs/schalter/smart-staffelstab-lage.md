# Interrupteur `smart.staffelstab_lage` — le relais visible dans la Lage

État 12.11.2026 · M2.smart-f2 · PLAN-SMART-1112 CH4.
Migration `20261112420300_smart_relais.sql` (numéro provisoire, à confirmer par A.mig). **Défaut : AUS** (clé absente).
Seul l'agent de déploiement bascule : Staging d'abord, puis Prod.

## Clé

`app_config.read_from["smart.staffelstab_lage"]`

- **AUS** (absente, ou toute autre valeur que `ein`) : le relais part et revient par la cloche comme aujourd'hui ; aucun appel de plus (assistant, Planungspanel, cloche), aucune carte dans la Lage ; les trois portes serveur refusent (42501).
- **EIN** (`'ein'`) :
  - quand un relais part (assistant `AssistentFrage.jsx`, Planungspanel `PlanungsPanel.jsx`, après le oui et le départ réussi de la notification), la question est aussi rangée (`smart_relais`) ;
  - la Lage du profil cible montre « Wartet auf dich » : la question, le profil qui demande ; on répond dans la cloche (la porte d'aujourd'hui) ;
  - la réponse donnée dans la cloche (`NotificationBell.jsx`) ferme la ligne (`smart_relais_beantworten`, une seule réponse) ;
  - la Lage du demandeur montre « Deine Fragen » : ouverte (« wartet auf Antwort ») ou répondue (la réponse).

## Ce qui change pour qui

Personne ne perd rien. Les quinze profils de bureau gagnent la carte (questions qui les attendent, et leurs propres questions). Le Mitarbeiter peut demander (la question est rangée) ; sa Lage MA n'est pas touchée par ce lot. Seul un compte actif du profil cible lit la question et y répond ; anon, compte inactif : 42501. Aucune donnée n'est effacée (jamais de DELETE).

## Compter avant d'allumer (LECTURE SEULE)

```sql
begin read only;
select an_profil, count(*) filter (where beantwortet_am is null)::int as offen, count(*)::int as gesamt
  from public.smart_relais group by an_profil order by an_profil;
select value ->> 'smart.staffelstab_lage' as schalter from public.app_config where key = 'read_from';
-- les relais envoyés ces 30 jours par la cloche (les notifications existantes)
select count(*)::int from public.notifications n where n.typ = 'assistent_relais' and n.created_at > now() - interval '30 days';
rollback;
```



## Allumer / éteindre

```sql
-- EIN
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"smart.staffelstab_lage":"ein"}'::jsonb where key = 'read_from';
-- ROLLBACK (une ligne) : AUS
update public.app_config set value = value - 'smart.staffelstab_lage' where key = 'read_from';
```

## Bancs

- `src/__tests__/smart-srv/staffelstab-lage-pglite.test.js` — vrai Postgres + vrai relais + vrai client : AUS refuse et le client n'appelle rien ; Einsatzleitung → Verwaltung, « wartet auf dich » chez la Verwaltung, réponse chez l'Einsatzleitung, une seule réponse ; MA demande ; Teamleiter ne voit ni ne répond ; inactif/anon 42501 ; mal formé 22023. Rouge sans la migration (`M_ROT=1`).
- `src/modules/smart/__tests__/relais-lage.test.jsx` — AUS : aucune carte pour les quinze profils, aucun appel ; EIN : la carte pour les quinze, « nicht gemessen » avant lecture, les deux listes.
