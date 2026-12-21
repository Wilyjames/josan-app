# zwilling:admin_voll_1205 — l'Admin a un accès complet au module (lot ADMIN, M40-NZ, 05.12.2026)

Demande : DEMANDE-TRAVAIL-M10.md, section 05.12 09:36Z, point 2 (propriétaire, au QCM : « GF + Admin complet »).
Migration : `supabase/migrations/20261205102200_zwilling_admin_voll.sql` · inverse : `supabase/rollback/20261205102200_zwilling_admin_voll_inverse.sql`
Banc : `src/modules/tagesbericht/__tests__/zwilling-admin-voll-1205-pglite.test.js`

## Ce que la clé change
- **Clé** : `read_from["zwilling:admin_voll_1205"] = "an"` (toute autre valeur ou absence = AUS).
- **AUS** : `tagesbericht_dialog_gf(uuid)` = le corps de 20261125220000 à l'octet. L'Admin lit le dialogue (Rückmeldungen, GF-Punkte), n'y écrit pas, ne reçoit pas les cloches de la GF ; il ne planifie pas de Zielgespräch.
- **AN** : un profil **actif** qui a `sonder.vollzugriff` est « GF » du dialogue **même s'il porte le rôle administrator**. L'Admin peut alors :
  - écrire une Rückmeldung dans le rapport d'un compte bureau actif (comme la GF) ;
  - marquer un fil lu ; clore les GF-Punkte (`darf_schliessen`) ;
  - planifier, déplacer, annuler, protocoler, clore les Zielgespräche (`darf_planen`, et `gf_id` = lui pour ceux qu'il a planifiés) ;
  - recevoir les cloches « Braucht GF » et « Dringend » de la GF (conséquence de « Admin complet »).
- **Les autres rôles** : inchangés (Teamleiter, Mitarbeiter, comptes inactifs refusés comme hier).

## Ce qui ne change pas
- **Netz / Zwilling** (Steuerung, moteur, Leitung-Entscheid, Reglage, Schwellen, Eskalation, Leitstand, Cockpit) : l'Admin y écrit **déjà** comme la GF. Toutes ces portes testent `tagesbericht_konto() = 'leitung'` (`sonder.vollzugriff`, donné à administrator et geschaeftsfuehrung).
- **Paie** : aucune table de paie, aucune donnée de paie lue. La classe « paie » et son plafond (niveau 1, décision humaine) ne passent pas par cette fonction. Ce qui va au Lohn reste au Lohn.
- **Client** : aucun changement d'écran. Les écrans suivent les champs du serveur (`rolle`, `darf_schreiben`, `darf_schliessen`, `darf_planen`) ; sous AN, « Nur lesen » disparaît pour l'Admin.
- **Rôles** : `src/lib/roles.js` inchangé (`istAdmin` couvre déjà master et chefin).
- `tagesbericht_schreibt` (qui doit écrire un Tagesbericht) : inchangé.

## Allumer / éteindre
- Allumer : `update public.app_config set value = value || '{"zwilling:admin_voll_1205":"an"}'::jsonb where key = 'read_from';`
- Éteindre : `update public.app_config set value = value - 'zwilling:admin_voll_1205' where key = 'read_from';`
- Inverse (jamais d'office) : refuse 55000 sous la clé ; clé éteinte, rend la fonction d'hier et retire `zwilling_admin_voll_an()`.
