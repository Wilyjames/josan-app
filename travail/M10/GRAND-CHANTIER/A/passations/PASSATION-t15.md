PASSATION A12 (t15) — donnée par l'ancien agent Fable 5.2 à 13:2x UTC, recopiée telle quelle par M10.

Rien de commité, rien poussé, aucun fichier RELAIS écrit (demande annulée), rien écrit depuis le second message.

État git à mon dernier contrôle : worktree /home/user/wt/t15, branche m10/a-t15-1204, HEAD 37461f5b8e (= base ecb654f141 + merge propre de f21546d428). Trois chemins non suivis, tous de moi : `docs/schalter/sonde-adac-bis-spiegel-1204.sql`, `src/__tests__/m10-t15/`, `src/lib/zwilling/drahtT15.js`. Aucun fichier existant modifié.

**1. Fichiers**
- Fini : `src/lib/zwilling/drahtT15.js` (pur). Contient la clé `fuhrpark:fuehrerschein_d2_1204`, le lien S103 `ereignis:fuehrerschein:laeuft_ab` → `fuehrerschein_kontrolle` (sans schutz), le groupe D2 « fuehrerschein », `t15Schalter`, `drahtKatalogT15`, `t15Gruppen`, `t15Draht`, `t15FristText`, et `T15_NICHT_PORTIERT` (les 11 liens et leur raison).
- Fini : `src/__tests__/m10-t15/t15-draht.test.js`.
- Écrit, jamais lancé : `src/__tests__/m10-t15/t15-fuehrerschein-d2-pglite.test.js`. Il attend la migration et l'inverse, qui n'existent pas.
- Écrit, jamais lancé : `src/__tests__/m10-t15/t15-adac-bis-spiegel-pglite.test.js`. Un point n'y est pas affirmé : l'état de la ligne d'avant l'allumage du miroir (seulement affiché sous `T15_ZEIGEN=1`).
- Écrit, jamais lancé : `docs/schalter/sonde-adac-bis-spiegel-1204.sql` (un SELECT, des nombres seulement).
- Pas écrits : la migration `supabase/migrations/20261204201300_netz_d2_fuehrerschein.sql`, son inverse `supabase/rollback/20261204201300_netz_d2_fuehrerschein_inverse.sql`, la fiche `docs/schalter/fuhrpark-fuehrerschein-d2-1204.md`, les ajouts à `ETAT-CIBLE.json` / `.md` et à `manifest-abweichungen.json`, le rapport `/home/user/rapports/A/t15.md`.

**2. Bancs lancés**
- `TZ=UTC npx vitest run src/__tests__/m10-t15/t15-draht.test.js --maxWorkers=1` : rouge avant `drahtT15.js` (import manquant), puis vert 11/11.
- Rien d'autre : pas de Berlin, aucun banc pglite, pas de build, pas d'eslint.

**3. Reste à faire, dans l'ordre**
1. Lancer le banc D2 pglite sans la migration, pour le rouge.
2. Écrire la migration 20261204201300 : `public.tagesbericht_netz_ereignisse_fuehrerschein()`, STABLE, SECURITY DEFINER, `search_path ''`, exécutable par service_role seul.
   - Netz éteint → `{aus:true}` ; clé pas « an » → `[]` avant toute lecture.
   - Source absente, cassée ou d'une autre forme (state:fuhrpark non objet, state:verwaltung sans tableau `maDokumente`) → `{nicht_gelesen:true}`.
   - Sinon les faits `fuehrerschein:laeuft_ab`, objet `<maId>.<AAAAMMJJ>`, tirés de `_fz_fs_karte`, fenêtre J-30..J+30 sur `tagesbericht_heute()`, maId `^[A-Za-z0-9_.-]{1,71}$`, triés par objet.
   - Garde en tête de fichier : `_fz_fs_karte(jsonb, jsonb)` doit exister.
3. Écrire l'inverse : lève 55000 tant que la clé est « an », sinon `drop function if exists`, rejouable.
4. Lancer les deux bancs pglite sous `flock /tmp/m10-banc.lock`, en UTC et en Berlin, et corriger.
5. Ajouter une entrée à `ETAT-CIBLE.json` (read_from, la clé, prod et staging null, fiche, migration), une ligne à `ETAT-CIBLE.md`, et dans `manifest-abweichungen.json` → `ausstehend` → `"20261204201300"` : `funktion:` et `koerper:tagesbericht_netz_ereignisse_fuehrerschein()`.
6. Écrire la fiche : AUS / AN / contrôle / retour, les 11 règles non portées, adac_bis et la sonde, les lignes d'accroche demandées à A1.
7. Rejouer les voisins en UTC et Berlin : `src/__tests__/m10-t45/*`, `src/__tests__/m2-t12/t12-etat-cible-pglite.test.js`, `src/__tests__/w2/m02-manifest-rekonstruktion-pglite.test.js`, netz-lauf, `sante-prod/s4-jour-de-berlin-sql-pglite` ; puis eslint et `npx vite build` (140 assets).
8. Commit M10-A12 fichier par fichier, push, rapport.

**4. Ce que le disque ne montre pas**
- **Ne pas redéfinir `tagesbericht_netz_ereignisse_fuhrpark()`.** Le banc `t45-adac-frist-pglite.test.js` exige que le corps en base soit celui de 20261204200120 et compte 13 lignes « -- lot T5 » ; il rougirait. D'où un groupe neuf. Ne pas reprendre non plus le nom du groupe « regel » du lot T2.
- **Le banc D2 contraint le texte de la migration** (hors commentaires) :
  - aucun des mots delete, drop, truncate, insert, update ;
  - aucun mot de paie (lohn, gehalt, abrechnung, vorschuss, stundensatz) ;
  - les deux lectures écrites `a.key = 'state:fuhrpark'` et `a.key = 'state:verwaltung'` ;
  - la chaîne littérale `jsonb_build_object('maDokumente', v_v -> 'maDokumente')`.
- **Le banc T12 exige une couverture exacte des clés.** Lire la clé sous la forme `(select c.value ->> 'fuhrpark:fuehrerschein_d2_1204' = 'an' from public.app_config c where c.key = 'read_from')`, et ajouter exactement une entrée à `ETAT-CIBLE.json`.
- **S54 dépend du plan** (« Führerschein eines eingeplanten Fahrers », `fuhrpark/hooks.js`). S103 est son jumeau sans plan, comme S96 l'est de S50. C'est un écart au concept à dire dans le rapport.
- **S103 ne peut pas sonner à la livraison.** Il manque des accroches dans des fichiers hors périmètre, à demander à A1 ; la clé reste AUS jusque-là :
  - `supabase/functions/netz-vorschlaege/index.ts` l.64–71 : `t15Schalter(karte)`, `t15Gruppen(...)`, appel du groupe, `drahtKatalogT15(drahtKatalog(qeAn, t45), t15)` ;
  - `src/modules/tagesbericht/netzVerbindungen.js` l.131 et l.190 ;
  - `src/modules/tagesbericht/netzVorschlaege.js` l.514–521.
- **adac_bis** (lu dans le dépôt, pas encore prouvé par banc) :
  - le miroir serveur `kvs_fuhrpark_fahrzeuge` (corps en vigueur : 20261105010100) écrit `adac`, `adac_nummer`, `adac_bis` ;
  - l'en-tête de cette migration dit le miroir fuhrpark « an » au staging et en prod ;
  - le constat du lot T4+T5 décrivait le double écrivain du navigateur (`tSpeichern`), qui n'envoie aucun champ ADAC ;
  - le gardien ADAC et le fait de S100 lisent state:fuhrpark, pas la colonne : S100 ne dépend pas du miroir ;
  - le miroir ne traite que les entrées changées et demande une `version` à l'écriture ; le rattrapage existant est `kv_spiegel_angleichen('fuhrpark', true)`.
- **Deux écarts de lecture entre colonne et gardien** : `adac` vrai au sens JS mais non booléen (la colonne dit false) ; horodatage ISO (la colonne garde le jour écrit, le gardien le jour de Berlin).
- **L'id S103** était libre sur toutes les branches origin/m10/* à mon contrôle ; les autres lots A ne sont pas vérifiés. Le banc pur rougit en cas de collision.
- **Risques non vérifiés du banc D2** : un déclencheur pourrait refuser l'écriture d'un JSON cassé dans state:verwaltung, et le test de volume (3 000 permis en moins de 1 s) n'a jamais tourné.
- **La liste « non porté »** n'est dans aucune fiche du lot T4+T5, seulement dans ETAT.md l.624.
- Aucun fichier temporaire à supprimer. `node_modules` du worktree est un lien symbolique.

**5. Questions ouvertes**
- M3 : valeur de `kv_spiegel.fuhrpark` en prod et résultat de la sonde, en lecture seule.
- M10 / A1 : accepter les accroches ci-dessus ; confirmer que S103 et le groupe « fuehrerschein » sont libres.
- Propriétaire / M3 : pour les règles qui lisent le plan (S15, S22, S57, S70, S80, S90) et celles dont le juge n'existe qu'en JavaScript (S16, S26), faut-il une voie serveur qui exécute ces juges, donc une lecture du plan et du Stamm ? Rien n'est livré pour elles.
- Propriétaire : si la Leitung dit « Ja » à la fois à S54 et à S103, deux dossiers peuvent s'ouvrir pour le même permis ; lequel des deux garder ?
