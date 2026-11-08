# S01 / S02 / S04 — cohérence KV ↔ tables (mesure Production, 26.10.2026)

Mesure **en lecture seule sur la Production** (`node scripts/audit-w2/kv-tabellen-messen.mjs`,
décision du Inhaber : tout ce qui est Supabase se mesure sur la Production). Aucune
suppression, aucun import, aucune réactivation. Données brutes sans données personnelles :
[`S0x-messung-produktion.json`](S0x-messung-produktion.json).

`read_from` en Production : `planung`, `lohn`, `verwaltung`, `notifications` = `tables` ;
les 15 autres domaines = `kv`.

## S01 — « read_from=tables » ne veut pas dire « domaine migré »

**Confirmé.** Deux lecteurs écrivent pendant une lecture :

| Lecteur | Ce qu'il fait | Code |
|---|---|---|
| `planungRepository.readWeek` (mode tables) | lit tables + KV ; s'ils diffèrent, **le KV gagne et est réécrit dans les tables** (`tabellenAbgleichen`) | `src/data/repositories/planung.js` ~583, ~874 |
| `stammdatenLesen` (mode tables) | lit le bloc `app:stammdaten` ; chaque fiche dont la ligne diffère **repart à sa ligne** (`fichenAbgleichen`) | `src/lib/lohnsaetze.js` ~220, ~375 |

Le KV reste donc la vérité en mode `tables` : l'interrupteur décide de la lecture
d'écran, pas de la source. Un outil ou un onglet ancien qui écrit le KV écrase les tables
à la lecture suivante, par le premier compte qui a le droit d'écrire.

## Mesure Production, domaine par domaine

| Domaine | KV | Tables | Écarts |
|---|---|---|---|
| Planung (19 semaines) | 11 semaines remplies | 11 semaines, mêmes blocs, mêmes jours occupés | **0** sur les semaines remplies. 8 semaines vides au KV (`blocks: []`) sans ligne `plan_wochen` : sans effet. |
| Stammdaten | 87 fiches + registre des départs | 137 lignes `mitarbeiter` | 0 fiche sans ligne ; **1 fiche** au champ `start` divergent (id `661bv01`) ; **51 lignes sans fiche** : 25 au registre des départs, 12 inactives hors registre, **14 actives hors registre** (dont 6 « Neuer Mitarbeiter ») ; 2 noms actifs en double (dont le placeholder ×5). |
| Lohnsätze | 1 549 taux | 1 549 lignes `lohn_stundensaetze` | **1** valeur divergente (`…|4pu4jhf|eigener_zusatz|100` : KV 1, table 0) ; 0 manquant de part et d'autre. Funktionszusätze : 0/0. |

## S04 — les deux représentations du personnel

`MA_SPALTEN`/`passtZurSpalte` (`src/data/repositories/stammdatenTabellen.js`) et
`uebernahme_stammdaten`/`sd_*` (`20260929004000`, repris par `20261010130000`) :
**même liste de 20 champs, mêmes règles de type** (texte = chaîne, date = jour nu
existant, nombre fini, liste de chaînes, objet), même règle « sans id ou sans nom →
pas de ligne », même convention pour les départs (`austrittZeileBauen` copie la règle SQL).
Écarts restants, minimes :
- un nom fait d'espaces : le client l'écarte (`trim`), le SQL l'accepte ;
- `getragene_felder` d'un départ nomme `datum` (champ du registre) et non `austritt`
  (colonne) — choisi des deux côtés à l'identique, documenté dans le code.

**Non équivalence réelle constatée en Production : les 14 lignes actives sans fiche.**
Elles ne viennent ni du déversement (il ne pose que des fiches vivantes ou des départs) ni
du rattrapage client (il ne pose que des fiches du bloc) : ce sont des fiches retirées du
bloc sans passer par le registre des départs, et dont la ligne est restée `aktiv`. En mode
`tables`, ces 14 personnes peuvent réapparaître là où l'on lit les lignes (team_kontakte,
listes serveur) alors que l'écran (bloc) ne les montre plus.

## Proposition (rien n'est exécuté sans décision)

1. **Les 14 lignes actives sans fiche** : liste nominative à faire valider par le Inhaber
   (hors dépôt, données personnelles), puis pour chacune *soit* une fiche, *soit* un départ
   daté au registre. Pas de désactivation automatique.
2. **La fiche `661bv01` (champ `start`) et le taux `4pu4jhf/eigener_zusatz`** : la règle
   actuelle fait gagner le KV à la prochaine lecture d'un compte habilité — dire au Inhaber
   laquelle des deux valeurs est juste avant que ce rattrapage ne tranche.
3. **Les lectures qui écrivent** : les garder tant que `read_from` n'est pas `tables`
   **et** que plus aucun écrivain du KV n'existe ; ensuite les retirer (lecture pure) et
   ne garder qu'un rapport de divergence. Ordre proposé : planung (0 écart mesuré) d'abord,
   puis lohn (1), puis verwaltung (après le point 1).
4. Rejouer `scripts/audit-w2/kv-tabellen-messen.mjs` avant chaque bascule : 0 écart exigé.

## Décision (coordination, mandat du Inhaber, 26.10.2026) et outil livré

- **S04 règles** : le SQL suit le client (nom rogné, id nombre accepté) — migration
  `20261026231000_s04_stammdaten_regel_wie_client.sql`.
- **Points 1 et 2** : correction de données `supabase/nur-produktion/20261026_s0x_korrektur.mjs`
  (pas une migration). Le KV fait foi pour `661bv01.start` et le taux
  `4pu4jhf/eigener_zusatz/100` ; les lignes actives sans fiche passent à `aktiv = false`
  (sauvegarde `s0x_sicherung._backup_mitarbeiter_ohne_fiche_20261026`, une ligne
  `event_log` chacune, retour en arrière `--rollback`), sauf les lignes protégées (plan
  de la semaine ou futur, paie du mois ou du précédent, LN ouvert, absence à venir,
  mention dans les relevés KV de LN/paie/absences). Le bloc d'écriture recalcule
  l'ensemble et s'arrête s'il n'est pas exactement les 14 ids mesurés.
- **Trockenlauf Production (lecture seule, 26.10)** : 14 = l'ensemble mesuré ;
  **10 à désactiver, 4 protégées** (mention dans les relevés KV) — rendues à part ;
  `661bv01.start` KV ≠ table ; taux KV 1 / table 0. Staging : 0 ligne, le bloc
  s'arrêterait (trockenlauf seulement). Exécution en Production : Deploy-Agent, pas
  Prod de la Release 2, après « OK production » du Inhaber.

### Suite du 27.10.2026 — les lignes protégées (décision du Inhaber, transmise par la coordination)

- **Fiches depuis la ligne** : `supabase/nur-produktion/20261027_fichen_aus_zeilen.mjs`.
  - Il couvre 3 des 4 lignes protégées : `k0nod8d`, `q9555bd`, `x08e5p8`.
  - La fiche est construite par la règle du client `ficheAusZeile`, sans aucune valeur
    inventée. Elle est ajoutée au bloc `app:stammdaten` par un CAS sur sa version.
  - Le bloc d'avant est sauvegardé (`s0x_sicherung._backup_stammdaten_block_20261027`),
    avec une ligne `event_log` par fiche.
  - Le script exige que S0x soit passé ; retour en arrière par `--rollback --ja`.
- **Trockenlauf Production, 27.10** : les 3 lignes remplissent les conditions, avec 5, 9
  et 6 champs. Le bloc est en v3 144.
- **`rbz4cl6` est un doublon, aucune fiche n'est créée.**
  - Le trockenlauf Production a trouvé une fiche du même nom (`namens_schluessel`) déjà
    dans le bloc : même courriel, même téléphone, même date de naissance.
  - Sa ligne `mitarbeiter` à elle est inactive, et l'id de cette fiche est formé du nom
    de la personne. Cet id n'est donc écrit ni ici ni dans les messages. On le retrouve
    en lecture seule :
    `select f->>'id' from app_state a, jsonb_array_elements(a.value::jsonb->'mitarbeiter') f, mitarbeiter m where a.key='app:stammdaten' and m.source_key='rbz4cl6' and namens_schluessel(f->>'name') = namens_schluessel(m.name)`.
  - Décision de la coordination : `rbz4cl6` reste active et inchangée. La fusion des deux
    (laquelle garde les références LN/paie, laquelle s'éteint) est soumise au Inhaber.
- **`backup:*` du KV** : `supabase/nur-produktion/20261027_backup_schluessel_loeschen.mjs`.
  - Avant d'effacer : export gzip avec sha256 dans le bucket privé `sicherung-privat`,
    relu et comparé ligne par ligne.
  - L'effacement est atomique, et seulement si l'ensemble est exactement celui de
    l'export.
  - Les marques `backup:wiederherstellung_abbruch` et `backup:rueckweg_verloren` restent.
  - Trockenlauf du 27.10 : Production 27 clés pour 5,3 Mo ; Staging 326 clés pour 64,7 Mo,
    dont 2 marques gardées. Sur le Staging, l'export dans le bucket tient lieu de retour
    en arrière.
