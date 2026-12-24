# La copie des fichiers (casier `kv-dateien`), hors de Supabase

Écrit le 24.12.2026 (SRV2-SCHNELL). **Rien n'est lancé ni déployé.** Il faut d'abord le oui du propriétaire et son choix : Cloudflare ou un disque au bureau.

| Quoi | Fichier |
|---|---|
| Le cœur, le même pour tout | `scripts/sicherung/speicher-kern.mjs` |
| À la main : compter, copier, vérifier, remettre | `scripts/sicherung/speicher-kopie.mjs` |
| Chaque nuit à 02:47 (Berlin), choix Cloudflare seulement | `workers/dateien-kopie/` |

## 1. Une fois, avant tout

1. La paire de clés et le rangement `josan-sicherung` : `WORKER-EINRICHTUNG.md`, points 1 et 2. S'ils existent déjà, ce sont les mêmes.
2. La clé privée reste chez le propriétaire. Sans elle, aucune copie ne s'ouvre.

## 2. La première copie, à la main

Dans l'ordre, staging d'abord :

```
node scripts/sicherung/speicher-kopie.mjs --ref <ref> --r2                                  # compter
node scripts/sicherung/speicher-kopie.mjs --ref <ref> --r2 --oeffentlich <clé.jwk> --ja     # copier
node scripts/sicherung/speicher-kopie.mjs --ref <ref> --r2 --pruefen --privat <clé.jwk>     # prouver : "ok": true
```

Avec un disque : `--ordner <dossier>` à la place de `--r2`. La copie peut être relancée ; elle reprend ce qui manque.

## 3. Chaque nuit (Cloudflare)

**La grande clé de la base n'est pas donnée à Cloudflare.** La copie de nuit a son propre compte, qui ne sait que lire les fichiers.

1. Poser la migration `20261223664000`. La liste des comptes est vide : rien ne change pour personne.
2. Dans Supabase, Authentication, créer un compte avec une adresse technique et un long mot de passe. **Ne pas lui créer de profil dans l'app** : avec un profil, il n'obtient pas le droit.
3. L'inscrire en SQL : `insert into public.dateien_kopie_konten (konto) values ('<numéro du compte>');`
4. Dans `workers/dateien-kopie/wrangler.toml`, remplir `SUPABASE_REF`, `SUPABASE_PUBLISHABLE_KEY` (la clé publique de l'app) et `DATEIEN_KOPIE_EMAIL`.
5. Poser deux secrets avec `npx wrangler secret put … --config workers/dateien-kopie/wrangler.toml` : `SICHERUNG_OEFFENTLICH` et `DATEIEN_KOPIE_PASSWORT`.
6. Déployer : `npx wrangler deploy --config workers/dateien-kopie/wrangler.toml`. C'est un geste à part, après le oui du propriétaire.

**Si ce mot de passe est volé :** le voleur peut lire tous les fichiers du casier. Il ne peut rien écrire ni effacer dans le stockage, ni ajouter une ligne dans `app_state`. Dans le reste de la base, il voit seulement ce que voit déjà tout compte connecté sans profil, surtout des réglages techniques et les portraits. Pour fermer : `delete from public.dateien_kopie_konten;` puis changer le mot de passe.

La copie à la main (point 2) peut prendre le même compte : `DATEIEN_KOPIE_EMAIL`, `DATEIEN_KOPIE_PASSWORT` et `SUPABASE_PUBLISHABLE_KEY`. Seule la remise a besoin de `SUPABASE_SERVICE_ROLE_KEY`, à la main.

- Au plus 250 fichiers par nuit ; le reste passe la nuit suivante. La première copie se fait donc à la main.
- Un fichier de plus de 20 Mo est laissé et signalé : le copier à la main.
- La nuit apparaît « échouée » dans Cloudflare s'il y a une erreur, un fichier trop gros, un fichier absent du stockage ou différent de la base.

## 4. Remettre des fichiers dans le stockage

```
node scripts/sicherung/speicher-kopie.mjs --ref <ref> --r2 --zurueck --privat <clé.jwk>                      # compter
node scripts/sicherung/speicher-kopie.mjs --ref <ref> --r2 --zurueck --privat <clé.jwk> --ja --erwartet <N>  # remettre
```

- La base dit quels fichiers doivent exister. Si la base est perdue aussi, la remettre **d'abord** (`WIEDERHERSTELLUNG.md`).
- Un fichier absent revient. Un fichier présent n'est pas écrasé ; un fichier abîmé est remplacé seulement avec `--beschaedigte`.
- Un fichier supprimé exprès dans l'app ne revient pas.
- `--nur <clé>` remet un seul fichier. `ohne_kopie` compte ce qui manque sans copie : à regarder.

## 5. Contrôle chaque mois

`--pruefen --stichprobe 20 --privat <clé.jwk>`, chez le propriétaire : `"ok": true`. Un fichier ajouté depuis la nuit donne `neu_seit_der_kopie` : relancer après la copie suivante.

## 6. Combien de temps garder un fichier supprimé

Réglage : `AUFBEWAHREN_TAGE` dans `wrangler.toml`. Livré à `0` : rien ne part. Préparé : `183` (6 mois), après le oui du Chef.

1. Un fichier supprimé dans l'app, ou une ancienne version, reçoit une date dans la copie dès la nuit suivante, même à `0`.
2. Après le nombre de jours réglé, sa copie est effacée, et les listes de copie aussi vieilles.
3. S'il redevient utile avant, la date est retirée et la copie reste.

**Freins :** rien n'est effacé une nuit où la copie est incomplète ou signale un problème. Si plus d'une copie sur dix devient inutile d'un coup (et plus de 20), tout s'arrête et la nuit est signalée : c'est peut-être une perte, pas un choix. Si c'est voulu : `--aufraeumen <jours> --ja --erwartet <N>`, à la main.

Avec un disque : `--aufraeumen 183` compte, `--ja` efface.

## 7. Ce qui reste ouvert

- Les règles du rangement (30 jours, 12 mois) ne portent que sur `taeglich/` et `monatlich/`, pas sur `dateien/`. Un verrou sur `dateien/` empêcherait la conservation d'effacer pendant sa durée.
- Essayé seulement au banc, avec des données inventées : `speicher-kopie.test.js` et `dateien-kopie-konto.test.js` dans `src/__tests__/srv2-schnell2-1223/`. Jamais essayé sur un vrai projet Supabase ou Cloudflare.
