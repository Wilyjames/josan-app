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

1. Dans `workers/dateien-kopie/wrangler.toml`, remplacer `REF_A_REMPLACER` par la référence du projet.
2. Poser deux secrets avec `npx wrangler secret put … --config workers/dateien-kopie/wrangler.toml` : `SICHERUNG_OEFFENTLICH` (clé publique) et `SUPABASE_SERVICE_ROLE_KEY`.
3. Déployer : `npx wrangler deploy --config workers/dateien-kopie/wrangler.toml`. C'est un geste à part, après le oui du propriétaire.

**À savoir avant de dire oui :** `SUPABASE_SERVICE_ROLE_KEY` ouvre toute la base. Le programme ne s'en sert que pour lire, mais Cloudflare la garde. C'est pour cela que ce programme est séparé de la sauvegarde de la base.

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

## 6. Ce qui reste ouvert

- Rien n'est jamais effacé de la copie, même un fichier supprimé dans l'app. Combien de temps le garder : au propriétaire de décider.
- Les règles du rangement (30 jours, 12 mois) ne portent que sur `taeglich/` et `monatlich/`, pas sur `dateien/`.
- Essayé seulement au banc, avec des données inventées : `src/__tests__/srv2-schnell2-1223/speicher-kopie.test.js`.
