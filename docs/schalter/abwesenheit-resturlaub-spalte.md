# Interrupteur `abwesenheit:resturlaub_spalte` — colonne Resturlaub et Krank en jours calendaires (P1 P40)

**Position par défaut : AUS.** M4 seul allume, au train 43, après le contrôle de l'écran. Staging avant prod.
Origine : QCM LOS-U1 (Inhaber, 30.10.2026) ABW.1 et ABW.3, branche `feat/qcm-los-u1` @b426bc02b4. Reprise au train 41, couloir LU (`m3/t41-lu-1114`).
Lecture : `src/modules/abwesenheit/luSchalter.js` (`luAn`).

## Ce qu'il change (`src/modules/abwesenheit/logic.js`, `components/AbwesenheitenView.jsx`)
| | AUS (aujourd'hui, inchangé) | AN |
|---|---|---|
| Colonne « Resturlaub » (Urlaub genehmigt) | absente ; les comptes ne sont pas lus | visible seulement pour un profil qui a la vue `urlaubverw`. C'est le même chiffre que la Verwaltung (`urlaubRestAnzeige` sur les jours réellement pris) |
| Krank (bestätigt) | aucun nombre de jours | « n Tage · Kalendertage », de von à bis, week-end compris (aussi dans l'export CSV) |

À savoir avant l'allumage (relecture M3.paiea39, 14.11) : sous AN, le nombre de jours calendaires du Krank passe aussi dans l'export CSV des absences et dans le livre Dokumentation (buecher/verwaltung.js lit `tage` ; son commentaire dit « lu–ve »). C'est conforme à ABW.3. Si le propriétaire veut ce nombre à l'écran seulement, il faut le limiter avant l'allumage. Aucun calcul de paie ne lit ce champ.

Aucun droit neuf, aucune migration, aucune écriture. Sans le droit `urlaubverw`, rien n'est lu, même avec la clé AN.

## Bascule et retour arrière (M4)
```sql
-- AN
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"abwesenheit:resturlaub_spalte":"an"}'::jsonb where key = 'read_from';
-- AUS (retour)
update public.app_config set value = value - 'abwesenheit:resturlaub_spalte' where key = 'read_from';
```

## Bancs
`src/__tests__/qcm-los-u1/qcm-los-u1.test.js` : AN forcé pour ABW.1 et ABW.3, et un bloc AUS qui vérifie la liste d'aujourd'hui.

## Écran à contrôler
Abwesenheiten : profil avec `urlaubverw` (colonne visible) et profil sans (pas de colonne) ; Krank avec un week-end ; nav 390 px et bureau.
