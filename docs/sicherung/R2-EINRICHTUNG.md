> **REMPLACÉ (12.11.2026, 14:08Z)** : le lanceur GitHub Actions est abandonné (voie C). La nuit est le Worker
> `workers/sicherung` ; ce que le propriétaire règle : `docs/sicherung/WORKER-EINRICHTUNG.md`. Le § 1 (compartiment,
> verrou, cycle de vie) reste valable ; les §§ 2 à 6 (secrets GitHub, variable SICHERUNG_AN) ne s'appliquent plus.

# T18 — Réglage de Cloudflare R2 (UE) et du lanceur quotidien

Choix du propriétaire (12.11.2026, via M2) : **R2 juridiction UE, verrouillage des objets, 30 quotidiennes +
la 1re de chacun des 12 derniers mois, chaque nuit à 02:17 Berlin, lancé par GitHub Actions.**
Rien ne tourne avant le GO de M2 (variable `SICHERUNG_AN`). Aucune valeur secrète dans ce fichier.

## 1. Le compartiment (une fois, par le propriétaire ou A, dans le tableau de bord Cloudflare)
1. R2 → Create bucket → nom au choix (ex. `josan-sicherung`) → **Location : Jurisdiction « European Union »**.
2. Settings → **Bucket lock rules** (verrouillage) :
   - préfixe `taeglich/` : rétention **30 jours** ;
   - préfixe `monatlich/` : rétention **365 jours**.
   Un objet verrouillé ne peut être ni effacé ni remplacé avant la fin de sa rétention, même avec le jeton.
3. Settings → **Object lifecycle rules** (cycle de vie) :
   - préfixe `taeglich/` : supprimer les objets après **31 jours** ;
   - préfixe `monatlich/` : supprimer les objets après **366 jours**.
   (C'est le compartiment qui retire les vieilles copies, après leur verrou ; le script n'efface jamais rien.)
4. R2 → Manage API tokens → **Create API token** : permission « Object Read & Write », **limité à CE compartiment**,
   sans date de fin ou avec rappel. Noter l'Access Key ID et le Secret (affichés une seule fois).
5. L'adresse du point d'accès UE : `https://<ID-du-compte>.eu.r2.cloudflarestorage.com`.

## 2. Les secrets GitHub (Settings → Secrets and variables → Actions → Secrets)
| Nom | Contenu |
|---|---|
| `SICHERUNG_DB_URL` | chaîne de connexion Postgres de la prod (rôle qui peut lire `sicherung_export_buendel`) |
| `SICHERUNG_SCHLUESSEL` | 32 octets aléatoires en base64 (`openssl rand -base64 32`) — **une copie hors ligne chez le propriétaire** |
| `SICHERUNG_R2_ENDPOINT` | `https://<ID-du-compte>.eu.r2.cloudflarestorage.com` (le script refuse toute autre forme) |
| `SICHERUNG_R2_BUCKET` | le nom du compartiment |
| `SICHERUNG_R2_KEY_ID` / `SICHERUNG_R2_SECRET` | le jeton du point 1.4 |
Jamais dans un fichier, jamais dans un message, jamais dans un journal (GitHub les masque à l'affichage).

## 3. Allumer (GO de M2 seulement)
Settings → Secrets and variables → Actions → **Variables** → `SICHERUNG_AN` = `ein`.
Premier essai : Actions → sicherung-taeglich → **Run workflow** (lancement à la main, hors horaire).
Ensuite, chaque nuit : deux départs (00:17 et 01:17 UTC) ; seul celui qui tombe à 02 h à Berlin travaille.
Le planificateur de GitHub ne lance que le workflow de la **branche par défaut** : il faut que ce fichier y soit.

## 4. Ce que fait une nuit
`select public.sicherung_export_buendel()` → `exportieren.mjs` (chiffré AES-256-GCM) → `wiederherstellen.mjs --pruefen`
(relu et déchiffré AVANT l'envoi) → `hochladen.mjs` :
- `taeglich/josan-sicherung-AAAA-MM-JJ.jsc` (jamais écrasé : rejouer le même jour répond « schon_da ») ;
- `monatlich/josan-sicherung-AAAA-MM.jsc` si le mois n'en a pas encore (la 1re du mois).
Le fichier local est détruit (`shred`) à la fin. Le journal du job ne montre que la ligne de résumé
(fichier, sha256, nombre de tables et de lignes) et les clés posées.

## 5. Contrôler (lecture seule)
- Actions → sicherung-taeglich : dernier passage vert, ligne de résumé présente.
- R2 → le compartiment : un objet `taeglich/…` par jour (≤ 31), un `monatlich/…` par mois (≤ 13).
- Restaurer une copie : docs/sicherung/WIEDERHERSTELLUNG.md §4 (télécharger le `.jsc` depuis R2).

## 6. Éteindre
Retirer la variable `SICHERUNG_AN` (ou la mettre à autre chose que `ein`). Les copies déjà posées restent.
