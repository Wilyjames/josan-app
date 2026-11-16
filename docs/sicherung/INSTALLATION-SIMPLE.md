# Sauvegarde de nuit — installation par le propriétaire, pas à pas

Pour qui : le propriétaire, au bureau, sur son ordinateur. Quand : **après la mise en production du train 38**.
Durée : **environ 15 minutes** le jour J, puis **5 minutes** le lendemain matin pour le test final.
La fiche technique complète reste `docs/sicherung/WORKER-EINRICHTUNG.md` ; celle-ci dit seulement QUOI FAIRE.

> Règle d'or : un mot de passe, une clé ou un identifiant de compte ne s'écrit **jamais** dans un fichier du dépôt,
> un message, un ticket ou une capture d'écran envoyée. Seul ce que la fiche dit de coller quelque part y va.

Pas de captures d'écran dans cette version : elle a été préparée sans ouvrir le tableau de bord. Chaque écran est
décrit par le chemin de ses menus (« A → B → C »). Si un nom de menu a changé, cherchez le mot entre guillemets.

---

## Avant de commencer (1 minute) — cochez
- [ ] Vous êtes connecté au tableau de bord **Cloudflare**, sur le compte qui héberge l'app.
- [ ] Ce compte a le plan **Workers Paid** (Workers & Pages → « Plans »). Sans lui, la sauvegarde manque de temps de calcul.
- [ ] Vous êtes connecté à **Supabase**, projet de **production**, et vous pouvez ouvrir le « SQL Editor ».
- [ ] Sur votre ordinateur : **Node.js** installé, et le dépôt `josan-app` à jour (la version de production du train 38).
- [ ] Une **clé USB** (ou un autre support hors ligne) pour garder la clé privée.

## Étape 1 — Créer votre paire de clés (2 minutes)
1. Ouvrez un terminal **dans le dossier du dépôt**.
2. Tapez (le fichier va sur la clé USB, PAS dans le dépôt) :
   `node scripts/sicherung/schluesselpaar.mjs --privat /chemin/de/la/cle-usb/josan-sicherung-privat.jwk`
3. Le terminal affiche **une longue ligne** qui commence par `{`. C'est la **clé publique**. Copiez-la dans un bloc-notes
   ouvert à côté (vous la collerez à l'étape 6), puis fermez le bloc-notes sans l'enregistrer à la fin.
4. Le fichier `josan-sicherung-privat.jwk` est la **clé privée**. Faites-en **une deuxième copie** sur un autre support
   hors ligne. **Sans elle, aucune sauvegarde ne pourra jamais être relue.** Elle ne va jamais en ligne.

Si l'outil refuse : il refuse un chemin dans le dépôt et refuse d'écraser un fichier existant. Choisissez un autre nom.

## Étape 2 — Créer le compartiment de stockage R2 (3 minutes)
Dans Cloudflare :
1. « R2 Object Storage » → « Create bucket ».
2. Nom : `josan-sicherung` (exactement). Emplacement : **« Jurisdiction » → « European Union »**. Créez.
3. Dans le compartiment → « Settings » → **« Bucket lock rules »** → ajoutez deux règles :
   - préfixe `taeglich/` → **30 jours** ;
   - préfixe `monatlich/` → **365 jours**.
4. Toujours dans « Settings » → **« Object lifecycle rules »** → ajoutez deux règles :
   - préfixe `taeglich/` → supprimer après **31 jours** ;
   - préfixe `monatlich/` → supprimer après **366 jours**.
Ne créez **aucun** jeton d'API R2 : le Worker n'en a pas besoin.

## Étape 3 — Donner un mot de passe au robot de sauvegarde (1 minute)
Dans Supabase (production) → « SQL Editor » → nouvelle requête :
`alter role sicherung_robot password 'UN-MOT-DE-PASSE-LONG-QUE-VOUS-INVENTEZ';`
Lancez. Gardez ce mot de passe dans le bloc-notes **juste le temps de l'étape 4**, puis effacez-le.
(Ce robot ne peut rien lire d'autre que ce qu'il faut pour la sauvegarde. Il existe depuis la mise en production.)

## Étape 4 — Relier Cloudflare à la base (3 minutes)
1. Dans le terminal, dossier du dépôt : `cd workers/sicherung` puis `npm install` puis `npx wrangler login`
   (une page s'ouvre : acceptez avec le compte Cloudflare de l'app).
2. Dans Supabase → bouton « Connect » → copiez la chaîne de connexion de type **« Session pooler »**.
   Dans cette chaîne, remplacez l'utilisateur par `sicherung_robot` (pour le pooler : `sicherung_robot.` suivi de
   l'identifiant du projet, comme l'utilisateur d'origine) et le mot de passe par celui de l'étape 3.
3. Tapez, en collant la chaîne entre les guillemets :
   `npx wrangler hyperdrive create josan-sicherung-db --caching-disabled --connection-string="LA-CHAINE"`
   (`--caching-disabled` est **obligatoire**.)
4. La commande affiche un **id** (une suite de lettres et de chiffres). Ce n'est pas un secret.
5. Ouvrez `workers/sicherung/wrangler.toml`, remplacez `HYPERDRIVE_ID_A_REMPLACER` par cet id, enregistrez.
   Effacez maintenant le mot de passe du bloc-notes.

## Étape 5 — (rien à faire) L'heure
La sauvegarde tourne **chaque nuit à 02:17, heure de Berlin**, été comme hiver. C'est déjà réglé.

## Étape 6 — Donner la clé PUBLIQUE au Worker (1 minute)
Toujours dans `workers/sicherung` :
`npx wrangler secret put SICHERUNG_OEFFENTLICH --config wrangler.toml`
Quand il le demande, collez la **clé publique** de l'étape 1 (la ligne qui commence par `{`), puis Entrée.
Effacez-la du bloc-notes. Ne collez **jamais** ici le contenu du fichier privé : le Worker le refuserait.

## Étape 7 — Mettre en service (1 minute)
`npx wrangler deploy`
Le terminal se termine par une ligne du genre « Deployed josan-sicherung … » avec deux horaires (cron).
C'est fini pour aujourd'hui. Le Worker n'a pas d'adresse web : il ne se réveille que la nuit.

---

## Le lendemain matin — TEST FINAL (5 minutes) : la sauvegarde est-elle arrivée ?
Faites les trois contrôles. Les trois doivent être bons.
1. **Cloudflare → R2 → `josan-sicherung` → dossier `taeglich/`** : vous voyez **deux objets du jour** :
   `josan-sicherung-AAAA-MM-JJ.manifest.json` et un objet qui finit par `.daten`.
2. **Supabase → SQL Editor** :
   `select source_key, r2_geprueft_am from public.sicherungen where art::text = 'taeglich' order by source_key desc limit 3;`
   La première ligne porte la date du jour, et `r2_geprueft_am` est **rempli** (une heure de cette nuit).
3. **Relire une vraie copie** (preuve qu'elle est utilisable) : téléchargez les deux objets du jour depuis R2, branchez
   la clé USB, puis dans le dossier du dépôt :
   `node scripts/sicherung/wiederherstellen.mjs --manifest <fichier>.manifest.json --datei <fichier>.daten --pruefen --privat /chemin/de/la/cle-usb/josan-sicherung-privat.jwk`
   La commande vérifie et déchiffre sans rien écrire dans la base. Elle doit finir **sans erreur**.
   Effacez ensuite les deux fichiers téléchargés.

Si les trois sont bons : la sauvegarde marche. Prévenez M1 (« sauvegarde OK, test du JJ.MM »), sans rien coller d'autre.

## Si quelque chose ne va pas
- Rien dans R2 le matin : Cloudflare → Workers & Pages → `josan-sicherung` → « Observability » (journal). Une ligne
  `T18_UHR` seule est normale (c'est le réveil qui ne travaille pas). Copiez le **nom** de l'erreur (sans valeur) à M1.
- « Zeile > Grenze … nichts gesendet » : une ligne de la base est trop grosse ; rien n'est parti. Prévenez M1.
- `wrangler deploy` échoue sur `HYPERDRIVE_ID_A_REMPLACER` : l'étape 4.5 n'est pas faite.

## Éteindre (si un jour il le faut)
Cloudflare → Workers & Pages → `josan-sicherung` → « Settings » → « Triggers » → supprimez les deux cron.
Les copies déjà dans R2 restent, protégées par leur verrou.
