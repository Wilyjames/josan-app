# Interrupteur `read_from["admin.passwort_nur_rechte"] = "ein"` (M2.chef-serveur-2, AUS-02)

11.11.2026. Fonction edge `supabase/functions/admin-accounts` (action `resetPassword` avec `newPassword`). Aucune migration.
Banc : `src/__tests__/zero-aus-edge-1111/aus02-passwort-nur-rechte.test.js`.
État : **AUS partout** (aucune entrée). Une fonction déployée sans l'entrée se comporte comme avant, mot pour mot.

## Ce que l'interrupteur change (décision du propriétaire, 11.11.2026 ~22:05Z)
Seul l'Administrateur (`rechte.write`) pose un mot de passe choisi sur un compte qui porte **chefin** (Geschäftsführung)
ou **lohn**, dans `drole` ou `droles`, que le compte soit confirmé ou encore en invitation.
Refus : HTTP 403, `grund: "passwort_nur_rechte"`, texte « Das Passwort eines Geschäftsführungs- oder Lohn-Kontos setzt nur der Administrator. »
La GF garde la main sur tous les autres comptes (autres profils Dispo, Mitarbeiter). Le lien par e-mail (sans mot de passe choisi) est inchangé.
La garde A1 (compte master : Administrateur seul) est inchangée, AUS comme EIN.

## Droit retiré
`sonder.vollzugriff` sans `rechte.write` (la GF) perd : poser un mot de passe choisi sur une autre GF ou sur le Lohn.
Écrivain légitime touché : aucun connu. Le secours d'invitation pour ces deux profils passe par l'Administrateur.

## Allumer (A seul)
```sql
update public.app_config set value = value || '{"admin.passwort_nur_rechte": "ein"}'::jsonb where key = 'read_from';
```
Ordre : déploiement de la fonction en staging → interrupteur staging → essai (GF → GF : 403 ; GF → Verwaltung : 200 ; Admin → GF : 200) → prod.

## Retour
```sql
update public.app_config set value = value - 'admin.passwort_nur_rechte' where key = 'read_from';
```
