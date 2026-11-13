# Interrupteur `suche:ma_privat_nur_stamm` — la loupe ne cherche l'adresse privée et l'e-mail d'un Mitarbeiter que pour un profil Stammdaten (SICHT-01)

12.11.2026 · audit ba-14, FAUTE-SICHT-01. Client seul : `src/lib/globalSuche.js` (`MA_PRIVAT_NUR_STAMM_SCHALTER`, `sucheAlles`). Aucune migration.

**Position par défaut : AUS.** La correction réduit ce qu'un profil voit : A l'allume après la preuve (staging d'abord, contrôle avant et après).

## Ce qu'il change
| Profil | AUS (aujourd'hui) | AN |
|---|---|---|
| porte `stamm` ou `bestaetigungen` (Verwaltung, Chefin, Master…) | trouve un Mitarbeiter par nom, téléphone, e-mail, fonction, adresse de départ | inchangé |
| les autres (material, lnb, lohn… 10 profils sur 15) | idem — un bout de rue ou d'e-mail rend nom, fonction, téléphone | nom, téléphone, fonction seulement ; l'adresse de départ (`start`) et l'e-mail ne sont plus cherchés |

La ligne rendue (titre, sous-titre, vue, cible) ne change pas. Seule la botte de foin rétrécit.

Pourquoi un interrupteur à part et pas `suche:antraege_nur_antr` (P082-3) : celui-ci est déjà à `an` en prod
(passation/A/prod/READ_FROM.md l.294). Le reprendre allumerait la réduction au déploiement, sans preuve.

## Allumer
Ordre : code en prod → staging → preuve → prod.
```sql
update public.app_config set value = value || '{"suche:ma_privat_nur_stamm": "an"}'::jsonb where key = 'read_from';
```
Le client relit `read_from` toutes les 5 minutes, sans déploiement. La valeur lue par le code est `an` (`schalterAn`).

## Retour
```sql
update public.app_config set value = value - 'suche:ma_privat_nur_stamm' where key = 'read_from';
```
Rien n'est écrit en base par la loupe : rien à réparer.

## Preuve
- Banc : `src/__tests__/m2-audit-lib-1112/p090-01-sicht-01-lupe-schalter.test.js` (AN : vert ; AUS : la loupe d'aujourd'hui).
- Le banc rouge d'audit (m1/audit-ba14-1112, `faute-sicht-01-suche-privatadresse.rouge.test.js`) joue `antraegeNurAntr: true` ; avec ce nouvel interrupteur il se joue en passant `maPrivatNurStamm: true` (mêmes attentes, vertes).
- Par profil (local seulement) : material, Ctrl K › un bout d'adresse de départ d'un Mitarbeiter → AUS : la personne sort ; AN : rien. Verwaltung → la personne sort dans les deux cas.
