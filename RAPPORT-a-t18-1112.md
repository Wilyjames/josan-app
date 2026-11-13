# RAPPORT A.t18 — T18 « Sauvegardes automatiques et hors de la base » (12.11.2026)

Branche `a/t18-1112`, depuis `origin/coord/train-ecrans-5` @bcf6e6d236.

## Fait
1. **Cron quotidien** `sicherung-taeglich` (`7 1 * * *`) → `public.sicherung_taeglich()` : photo `taeglich`
   idempotente par jour + tables betrieb/gemischt + rétention.
   **Trouvaille** : `sicherung_tabellen_schreiben` (k4b, 20260912320000) exige `authorize('config.write')` ;
   appelée par un cron (sans jeton), elle est REFUSÉE (« Diese Rolle darf keine Tabellen-Sicherung schreiben »,
   mesuré au banc). D'où `sicherung_tabellen_schreiben_intern` : même boucle, sans garde, fermée à
   anon/authenticated. La garde du chemin navigateur est inchangée.
2. **Copie chiffrée hors de Supabase** : `sicherung_export_buendel()` (toutes les tables de public sauf les
   2 tables de photos, compte + md5 par table) → `scripts/sicherung/exportieren.mjs` (AES-256-GCM + gzip,
   clé `SICHERUNG_SCHLUESSEL` dans les secrets de l'environnement). Destinations proposées :
   `docs/sicherung/ZIELE.md` (R2 UE recommandé / Hetzner Storage Box / Backblaze B2) — **choix du propriétaire**.
3. **Restauration** : `scripts/sicherung/wiederherstellen.mjs` → SQL en UNE transaction (replica, remplacement
   par table, séquences recalées, contrôle final compte+md5 de chaque table, sinon tout annulé).
   Procédure + commande staging pour A : `docs/sicherung/WIEDERHERSTELLUNG.md` §4–5.
4. **Rétention** 30 quotidiennes + 1ʳᵉ de chacun des 12 derniers mois : `sicherung_aufbewahrung_markieren`
   pose `archiviert_am` (aucun DELETE) ; miroir JS `scripts/sicherung/aufbewahrung.mjs` — **à valider par le propriétaire**.

## Migration
- `20261113432690_t18_sicherung_taeglich_und_aussen.sql` (numéro attribué par A.chef-lib, plage 20261113432690–899).
  `alter type sicherung_art add value 'taeglich'`, colonne `sicherungen.archiviert_am`, 6 fonctions
  (service_role seul), 1 cron. **Aucune fonction qui vide une table** (correction DEMANDE A.chef-lib mx9t) :
  le remplacement vit dans `pg_temp.t18_einspielen`, créé par le SQL de restauration dans sa transaction, cible seulement. Rollback : `select cron.unschedule('sicherung-taeglich')`.

## Bancs
- `src/__tests__/t18/t18-sicherung-pglite.test.js` : 6 tests. ⑥ (aucune fonction T18 avec « delete from », outil pg_temp retiré avant commit) : ROUGE sur l'ancienne migration (1 échec / 5 verts), VERT 6/6 après.
  Premier état : 5 tests. Sans la migration : ROUGE (suite en échec,
  « la migration T18 existe », 5 sautés). Avec : VERT 5/5 (~25 s).
  ④ aller-retour : base peuplée (>20 tables, 3 lignes chacune) → paquet → chiffré (aucun texte en clair)
  → déchiffré → base vide des mêmes migrations → restauration → mêmes comptes et mêmes md5 sur TOUTES les tables.
  ⑤ chiffré touché / mauvaise clé / clé absente / empreinte fausse → refus, base cible inchangée.
- 12 gardes qui lisent toutes les migrations (dont w4/migrationen-versionen-eindeutig) : 12 fichiers, 273 tests verts. eslint scripts/sicherung + banc : propre.

## Risques / points ouverts
- Archiver ne réduit pas la base : chaque photo copie betrieb/gemischt. A mesure la taille au staging (§5).
- Le paquet est un seul jsonb : limite ~1 Go de texte ; à revoir si la base grossit.
- `auth.users` hors paquet (sauvegarde de la plateforme).
- Lanceur quotidien de l'export (GitHub Actions `schedule`) : fichier de workflow hors de mes fichiers, à poser par A après choix de la destination.

## POINT D'ARRÊT — fini (côté code)
Lots 1–4 livrés et verts en local. En attente : choix de destination et
validation de la rétention par le propriétaire, test staging par A (§5).
