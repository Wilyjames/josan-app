# Copie de nuit hors de Supabase : installation en dix étapes

Pour le Chef, seul à son ordinateur : étapes 1 à 9 d’une traite, étape 10 le lendemain matin.
**Règle :** le mot de passe et la clé privée ne vont jamais dans un fichier du dossier, un message ou une capture d'écran.

Si un écran ou un résultat ne correspond pas à ce qui est écrit, arrêtez-vous et prévenez M1 (sans mot de passe ni clé).

## 1. Vérifier que tout est prêt
- **Supabase** (projet de production) → **SQL Editor** → nouvelle requête, collez, **Run** :
  ```sql
  select exists (select 1 from pg_roles where rolname = 'sicherung_robot')
     and to_regprocedure('public.sicherung_export_stuecke()') is not null as bereit;
  ```
  Il faut `true`.
- **Cloudflare** (le compte de l'app) : il doit être à l'offre **Workers Paid** (5 $ par mois au minimum).

## 2. Préparer l'ordinateur
- Installez **Node.js**, version **LTS**, depuis nodejs.org.
- Sur GitHub, dépôt `Wilyjames/josan-app`, branche `c4/zug33-stand-1950` (choisissez-la dans le menu des branches, en haut à gauche ; pas `main`) : **Code** → **Download ZIP**. Décompressez.
  Le dossier doit contenir `workers/sicherung`. Sinon, vous avez pris la mauvaise branche : recommencez.
- Ouvrez un terminal **dans ce dossier** (Windows : tapez `cmd` dans la barre d'adresse du dossier, puis Entrée ;
  Mac : clic droit sur le dossier → « Nouveau terminal au dossier »).

## 3. Créer vos clés
Branchez une clé USB, puis tapez (remplacez le début par le chemin de la clé USB, par exemple `E:\` ou `/Volumes/MACLE/`) :
```
node scripts/sicherung/schluesselpaar.mjs --privat E:\josan-sicherung-privat.jwk
```
- La longue ligne affichée, qui commence par `{`, est la **clé publique**. Laissez ce terminal ouvert jusqu'à l'étape 9.
- Le fichier sur la clé USB est la **clé privée**. Copiez-le sur un **second support**, gardez les deux débranchés.
  **Sans ce fichier, aucune copie ne pourra jamais être relue.**

## 4. Créer le stockage
**Cloudflare** → **Storage & databases** → **R2** → **Overview** (si on vous demande d’abord d’activer R2, faites-le) → **Create bucket** :
nom `josan-sicherung`, sous **Location** choisissez la juridiction **European Union (EU)** (impossible à changer ensuite) → **Create bucket**.

Ouvrez-le → **Settings**, puis ajoutez quatre règles (**Add rule**, puis **Save changes**) :

| Rubrique | Préfixe | Durée |
|---|---|---|
| **Bucket lock rules** (interdit d'effacer) | `taeglich/` | 30 jours |
| **Bucket lock rules** | `monatlich/` | 365 jours |
| **Object Lifecycle Rules** (efface ensuite) | `taeglich/` | supprimer après 31 jours |
| **Object Lifecycle Rules** | `monatlich/` | supprimer après 366 jours |

## 5. Donner un mot de passe au robot
Inventez un mot de passe long, **lettres et chiffres seulement**, et retenez-le jusqu'à l'étape 6.
**Supabase** → **SQL Editor** → nouvelle requête → **Run** :
```sql
alter role sicherung_robot password 'VOTRE-MOT-DE-PASSE';
```
Puis **supprimez cette requête** de la liste des requêtes (Supabase la garde sinon).

## 6. Relier Cloudflare à la base
1. **Supabase** → **Connect** (en haut) → **Direct connection** : copiez la chaîne.
2. **Cloudflare** → **Storage & databases** → **Hyperdrive** → **Create configuration** :
   nom `josan-sicherung-db`, collez la chaîne. **Dans le formulaire**, remplacez le premier `postgres` (juste après `//`)
   par `sicherung_robot`, et `[YOUR-PASSWORD]` (crochets compris) par le mot de passe → **Create**.
3. Copiez l'**ID** de la configuration créée (ce n'est pas un secret).

Si Cloudflare n'arrive pas à se connecter : reprenez avec la chaîne **Session pooler** ; l'utilisateur
`postgres.xxxx` devient alors `sicherung_robot.xxxx`.

## 7. Couper le cache (obligatoire)
Ouvrez `workers/sicherung/wrangler.toml` avec le Bloc-notes (Mac : TextEdit), remplacez
`HYPERDRIVE_ID_A_REMPLACER` par l'ID, enregistrez. Ouvrez un **second** terminal dans le dossier et tapez,
ligne par ligne (répondez `y` si on vous demande d'installer `wrangler`) :
```
cd workers/sicherung
npm install
npx wrangler login
npx wrangler hyperdrive update VOTRE-ID --caching-disabled
```
Après `login`, une page s'ouvre : cliquez **Allow**. La dernière réponse doit montrer `"disabled": true`.

## 8. Mettre en service
Dans le même terminal :
```
npx wrangler deploy
```
La fin doit annoncer `josan-sicherung` avec deux horaires (`17 0 * * *` et `17 1 * * *`).
La copie partira chaque nuit à **02:17, heure de Berlin**.

## 9. Donner la clé publique
**Cloudflare** → **Workers & Pages** → `josan-sicherung` → **Settings** → **Variables and Secrets** → **Add** :
type **Secret**, nom `SICHERUNG_OEFFENTLICH`, valeur = toute la ligne de l'étape 3, de `{` à `}` → **Deploy**.
Jamais le fichier de la clé USB.

## 10. Le lendemain matin : vérifier
1. **R2** → `josan-sicherung` → `taeglich/` : deux fichiers du jour, l'un finit par `.manifest.json`, l'autre par `.daten`.
2. **Supabase** → **SQL Editor** :
   ```sql
   select source_key, r2_geprueft_am from public.sicherungen
   where art::text = 'taeglich' order by source_key desc limit 1;
   ```
   La date du jour, et `r2_geprueft_am` **rempli**.
3. Relire la copie : téléchargez les deux fichiers (menu **…** → **Download**), branchez la clé USB, et dans le terminal
   du dossier principal (celui de l'étape 3) tapez, avec les vrais noms et chemins des fichiers :
   ```
   node scripts/sicherung/wiederherstellen.mjs --manifest FICHIER.manifest.json --datei FICHIER.daten --pruefen --privat E:\josan-sicherung-privat.jwk
   ```
   La réponse doit contenir `"geprueft":true` (rien n'est écrit dans la base).
   Ensuite, effacez les deux fichiers téléchargés et débranchez la clé.

**Les trois sont bons : c'est fini.** Écrivez à M1 « sauvegarde OK » avec la date.
Sinon : **Workers & Pages** → `josan-sicherung` → **Observability**, et envoyez à M1 le message d'erreur.
