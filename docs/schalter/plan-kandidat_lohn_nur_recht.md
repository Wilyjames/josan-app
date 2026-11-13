# Interrupteur `plan:kandidat_lohn_nur_recht` — la Planung ne montre le €/h des candidats et le total « Team » qu'aux profils de G40 (lohn-02)

12.11.2026 · audit ba-17, lohn-02. Client seul : `src/legacy/App.jsx`, `PlanEdit`, l.10454 (puce €/h du candidat, avec le 💶 du moins cher) et l.10516 (puce « 💶 Team … /h »). Aucune migration.

**Position par défaut : AUS.** La correction réduit ce qu'un profil voit : A l'allume après la preuve (staging d'abord, contrôle avant et après).

## Ce qu'il change
| Profil | AUS (aujourd'hui) | AN |
|---|---|---|
| porte `sonder.plan_lohnschaetzung` (table des droits ; sans table : master, chefin) | voit les deux puces | inchangé |
| tous les autres profils qui ouvrent la Planung (Einsatzleiter, Teamleiter…) | voient les deux puces | ne les voient plus ; le reste de la carte du candidat (km, h/W, h/M, Unterkunft) ne change pas |

La garde est mot pour mot celle du bandeau voisin G40 (« EL sans salaires », App.jsx l.11171).
Faute LATENTE aujourd'hui : en prod, `app:stammdaten` ne porte aucun `loehne` (lu par M2), donc `satz` et `teamKost` valent 0 et les puces ne s'affichent pas. L'interrupteur ferme la porte avant que des taux reviennent.

## Allumer
Ordre : code en prod → staging → preuve → prod.
```sql
update public.app_config set value = value || '{"plan:kandidat_lohn_nur_recht": "an"}'::jsonb where key = 'read_from';
```
Le client relit `read_from` toutes les 5 minutes. La valeur lue par le code est `an` (`schalterAn`, importé sous le nom `stammSchalterAn`).

## Retour
```sql
update public.app_config set value = value - 'plan:kandidat_lohn_nur_recht' where key = 'read_from';
```
Rien n'est écrit : rien à réparer.

## Preuve
- Banc : `src/__tests__/m2-audit-lib-1112/lohn-02-planung-satz-garde.test.js` (les deux lignes portent la garde de G40 ; AUS : tous ; AN : master, chefin).
- Par profil (local seulement, un monde de banc avec des `loehne`) : Planung › « frei » d'un jour. master : €/h et « Team » visibles dans les deux positions ; einsatzleiter : visibles sous AUS, absents sous AN.
