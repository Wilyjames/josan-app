# Interrupteur `read_from["smart.zwilling_woche"] = "an"` — le Zwilling depuis le plan, « Was wäre, wenn »

12.11.2026 · SMART CH9 (docs/PLAN-SMART-1112.md, fenêtre F3), M2.smart-f3. Pas de migration. Aucune ligne de src/lib.
Banc : `src/modules/einsatzsteuerung/__tests__/woche-pruefen.test.js` (15).
Montage au plan : PATCH `docs/patches/smart-ch9-app-1112.patch` pour A.chef-uniques (3 remplacements sur place).
État : **AUS partout** (aucune entrée).

> **Ce qui marche sans patch :** le code de la branche lit la clé (`zwillingWocheSchalter.js`). Le geste
> « Was wäre, wenn » de la Lage marche avec la branche seule. Le dépliant « Diese Woche prüfen » du Wochenplan
> et la simulation du remplacement ne se montent qu'avec le PATCH App.jsx de CH9, posé par A.chef-uniques.

## Ce que l'interrupteur change

- **AUS (par défaut)** : rien de neuf. Le panneau ne se monte pas, l'hôte du remplacement ne simule pas,
  la Herkunft de la Lage n'a pas de geste « Was wäre, wenn ».
- **EIN** :
  - **Wochenplan** : un dépliant « Diese Woche prüfen ». Au clic, le Zwilling (`machbarkeit`, inchangé) juge
    chaque poste OUVERT de la semaine (fonction posée sans personne) : couvert, à confirmer, lacune ou non
    jugeable, avec le nombre de personnes mobilisables. Rien ne s'écrit.
  - **Remplacement (chaîne d'absence)** : dès qu'un remplaçant est choisi et tant que l'étape « Ersatz in der
    Schicht einsetzen » attend son oui, l'hôte montre « Simuliert auf dem Zwilling : n Konflikte » (absent,
    planifié ailleurs, ArbZG, Schein, Nachweis, « nein »…). Une personne hors de l'effectif n'est jamais
    « 0 conflit ». Rien ne s'écrit ; le plan change seulement avec le oui, comme avant.
  - **Lage** : dans le « Warum ? » de chaque dimension, « Was wäre, wenn … » ouvre le Zwilling du profil
    (le Wochenplan, ou la Machbarkeit des Projekte).

Profils prévus : Einsatzleitung, Projektmanager, Geschäftsführung, Teamleiter, Statistiker (et Administrator) —
tous ceux qui voient le Wochenplan. Aucun droit ajouté ni retiré : lecture et simulation seulement.

## Allumer

```sql
update public.app_config set value = value || '{"smart.zwilling_woche": "an"}'::jsonb where key = 'read_from';
```

## Retour (une ligne)

```sql
update public.app_config set value = value - 'smart.zwilling_woche' where key = 'read_from';
```

Aucune donnée écrite, rien à réparer.

## Compter (LECTURE SEULE, pour A)

```sql
select coalesce((select value ->> 'smart.zwilling_woche' from public.app_config where key = 'read_from'), '(absent = AUS)') as schalter;
-- app_state.value est du TEXTE : il passe en jsonb seulement s'il est un tableau.
select count(*) as wochen from public.app_state a,
       jsonb_array_elements(case when a.value ~ '^\s*\[' then a.value::jsonb else '[]'::jsonb end) w
 where a.key = 'state:weeks';
```

## Contrôle staging

Après EIN, « Was wäre, wenn … » depuis la Herkunft ouvre la simulation de la semaine, rien n'est écrit ; avec le
PATCH App.jsx posé, le Wochenplan montre « Diese Woche prüfen ». AUS → le Wochenplan d'avant.
