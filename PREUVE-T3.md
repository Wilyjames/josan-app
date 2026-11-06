# PREUVE-T3 — relecture adverse du lot droits-fuites (tour 3)

- Objet : `origin/coord/droits-fuites`, tête **082aefc7d**. La cible annoncée était be5a085fb ; le coordinateur l'a étendue à 082aefc7d en cours de relecture.
- Plage relue : **8f4fa7e04..082aefc7d**, soit 6 commits. 8f4fa7e04 est la tête jugée au T2 (PREUVE-T2.md, `origin/coord/preuves-df-t2`). Le lot entier va de d61b5c158 à 082aefc7d.
- Date : 2026-11-06.
- Méthode :
  - worktrees jetables sous scratchpad, avec un lien symbolique vers node_modules ;
  - tout est mesuré en pglite, avec les droits de production (`rollenrechte-produktion.json`) ;
  - **aucune connexion à la prod ni au staging** ;
  - aucune branche de lot modifiée, pas de stash, pas de PR.
- Données inventées.

## TROIS VERDICTS (révision 2, après extension de la cible par le coordinateur)

| Cible | Tête | Verdict |
|---|---|---|
| Lot droits-fuites | 082aefc7d | **REJETÉ pour le train** — révisé : la 1ʳᵉ version de cette preuve disait ACCEPTÉ. Le fond sécurité est accepté. Le seul motif est **Ma-3** : un banc du dépôt est rendu rouge par le lot. Le delta exigé ne touche qu'un test. |
| Kit de pose | coord/droits-fuites-pose 784798b3c | **REJETÉ** : le script, les contrôles et la doc sont justes ; le banc du kit est rouge sur l'arbre fusionné avec 140300 (K-1). |
| 140300 | coord/glocke-zwei-masken d772bf88e | **ACCEPTÉ**, sous une condition de train (Z-1). |

Le détail se trouve dans les sections « Révision 2 » en fin de fichier. Ci-dessous, la relecture du lot telle que rendue en version 1 ; seuls mi-4 et la ligne gate-sweep sont corrigés.

## Relecture du lot (version 1)

Les six constats du T2 (B-1, B-2, B-3, M-1, M-2, M-3) sont fermés. Chacun est mesuré rouge sur la base et vert sur la tête. Aucun bloquant nouveau.

Il reste deux majeurs :
- **Ma-1** : la composition avec anrufen-glocke. Elle est connue et annoncée (140300), mais doit être prouvée.
- **Ma-2** : une fuite relationnelle préexistante, hors du code du lot et soumise à un interrupteur.

Il reste aussi cinq mineurs.

## Identité

| commit | patch-id --stable (12) | annoncé |
|---|---|---|
| 7da3731ce | bd005dff62fd | — |
| 626cee9d9 | 6fe2f5e472d9 | — |
| bd3a9f153 | 511d32ccf546 | — |
| 79e16a90f | 82b27299b3f2 | — |
| be5a085fb | **8b054abb6d10** | 8b054abb6d10 ✓ |
| 082aefc7d | **721bd4e3dfbc** | 721bd4e3dfbc ✓ |

- 082aefc7d ne touche qu'une ligne, la 100 de 120500 (`@@ -100 +100 @@`, 1+/1−). C'est un commentaire de l'en-tête ROLLBACK : **0 ligne hors commentaire, aucun corps de fonction touché**.
- 79e16a90f : 3 fichiers, 3+/3−, des lignes égales en nombre.

## Points demandés

| Point | Résultat | Mesure (sondes/sondes-t3.json) |
|---|---|---|
| Règle unique `med_detail_erlaubt()` | ✓ | Définie en 120300. Elle est reprise par `ma_dokumente_meta`, `med_maske` (« V »), le journal, l'audit et les cloches. Une seule définition. |
| **B-1** audit `ma_dokumente` dans event_log | ✓ fermé | Lecture directe : TL et QM ne lisent plus ni `ZZAUDIT` (notiz) ni `typ_id`/`ablauf_am`. Ils lisaient tout sous DF_ROT. Ce qu'ils lisent encore, `AUDITG25`, vient de l'audit `dokument_typen.insert` : c'est le catalogue, sans donnée personnelle. |
| **B-2** ref objet et pièce purgée | ✓ fermé | Le bloc qui suit le tableau détaille la mesure. |
| **B-3** cloches `dokument_*` | ✓ fermé pour les 5 types visés (geloescht, unklar, ungueltig, ablauf, angefordert), cas d'anna et des 8 rôles retirés. **Reste `dokument_wiederhergestellt`** | Mineur mi-1. |
| **M-1** fail-closed | ✓ | `dok-ablauf:med-purged:…`, `dokument-endgueltig:med-x` et `dokument-endgueltig-vw:…` sont masqués pour les profils non médicaux. Une `quelle_id` vide (`dok-ablauf:`) aussi. La cloche non médicale (`frei-anna-sipo`) reste lue par tous (frei = 1 pour les 16 rôles). |
| **M-2** KV notifv2 | ✓ | Le trigger serveur retire `dok-ablauf`, `dokument_unklar` et `dokument-angefordert` d'un type médical. Il garde `dokument-angefordert` d'un type libre et `nachricht`. **Il garde aussi `dokument_wiederhergestellt`** (mi-1). Le client ne l'écrit plus (`notifications/repository.js:880`). |
| **M-3** greffe introuvable → exception | ✓ | Mutant MV18 (exception remise en `notice`) **tué**. Les 4 greffes ont désormais `raise exception … P0001`. |
| a — pas de résolution par le nom (session MA) | ✓ | MV12 (repli `ma_von_name` rétabli) **tué**. |
| b — ist sans maId dans SA cellule, toute semaine | ✓ | Banc b3 ; MV13 (repli nom non borné par cellule) **tué**. Coût annoncé : 86–98 ms (b1-kosten-perf). Je ne l'ai pas re-mesuré à part : le banc est vert ici. |
| c — MU02, MU16, MU12 tués | ✓ | MV09 (= MU02) : 2 rouges ; MV10 (= MU16) : 1 rouge ; MV19, le journal jamais masqué (super-MU12) : 7 rouges. |
| d — régime fixé par le serveur | ✓ | `regel` absent, `auch_fehlend` ou `nur_abgelaufen` : réponse identique (sondes : `regel`). MV08 **tué**. |
| e — db-test `erwMitarbeiterM1` | ✓ | Filtres `storniert` / `abgelehnt` ajoutés (`scripts/db-test.mjs:719-722`). `npm run test:db` : **826/826**. |

Détail de la mesure B-2 :
- Voies relues : `verlauf_seite` (TL, QM, Lohn) et lecture directe (TL, QM).
- Lignes qui ne sortent plus :
  - `dokument_unklar` à ref objet ;
  - `dokument_ungueltig` à ref objet d'une pièce **purgée** (`med-purged`, type `t-weg` inconnu) ;
  - `dokument_geprueft` à ref objet **sans** dokumentId ;
  - `dokument_endgueltig_geloescht` avec `kategorie: medizinisch` ;
  - ref en tableau ou JSON malformé : masqué, fail-closed.
- La ligne non médicale (`frei-bert-sipo`) reste lue (`freiSeite` = 1).
- Sous DF_ROT, TL, QM et Lohn lisaient les cinq marqueurs.

### Balayage (S5) : 346 relations lisibles par `authenticated`, toutes les parts `app_state_eigen_lesen`, 16 rôles

Pour TL, QM, Lohn, EL, les 8 rôles retirés et la MA anna, il ne reste que trois lectures :
- `dokument_typen` et le catalogue `dokumentTypen` (noms de types) : non personnels, déjà acceptés au T2 ;
- **EL : `notifications`** (Ma-2) ;
- **TL, EL, QM : `erinnerungen`** (mi-2).

Aucune pièce, aucune échéance personnelle ailleurs.

## Constats

### BLOQUANT

Aucun.

### MAJEUR

**Ma-1 — 120500 × 140200 (anrufen-glocke 935734250) : chacune efface le masque de l'autre. Mesuré (`sondes/compose-t3.json`).**

- Ce que 120500 fait à la définition de 140200 :
  - `120500:897-928` fait `create or replace function public.glocke_meldungen` d'après **230400**, et non d'après 140200.
  - Posée en prod après 140200, elle **retire** `v_buero` : le masque m6, `daten - 'anrufen' - 'anrufen_ma'` pour `role = 'mitarbeiter'`.
  - Elle remplace aussi `search_path = ''` par `public, pg_temp`.
  - Mesuré : après 140200, la définition porte m6 et pas med. Après 120500, elle porte med et plus m6, et **la MA lit `daten.anrufen_ma`** (la clé du Melder) d'une cloche qui n'est pas la sienne.
- 140300 simulée, composition minimale écrite par moi : 140300 n'existe sur aucune branche. Avec les deux masques, la MA ne lit plus `anrufen_ma`, Lohn le lit, la pièce médicale est masquée. **C'est la forme attendue de 140300.**
- Ordre des fichiers (base neuve, db-test, banc du train, staging reconstruit) :
  - 120500 passe avant 140200, et 140200 **efface le masque médical** : la MA et Lohn relisent « MEDX Diabetes » (`dok-pruefung`).
  - B-3 revient donc dans tout arbre qui contient les deux lots sans 140300.
- Rollback :
  - **Mauvais ordre** (140300 en place, rollback de 120500) : le `DROP FUNCTION glocke_ist_stueck…` **passe sans erreur**, car plpgsql ne crée pas de dépendance. Ensuite, `glocke_meldungen` lève **42883** pour MA, Lohn et Verwaltung : la cloche est hors service pour tous.
  - **Bon ordre** (défaire 140300 en remettant 140200, puis rollback 120500 avec `glocke_meldungen` de 140200) : m6 est rétabli (la MA ne lit pas `anrufen_ma`) et le masque médical disparaît, comme attendu d'un rollback.
  - Sans 140200, le rollback remet 230400, sans m6, ce qui est cohérent.
- **L'en-tête de 082aefc7d (l.100) est donc juste.**

**Ma-2 — préexistant, hors du code du lot : la cloche serveur J−30/J−7 donne à l'EL le TYPE médical et l'échéance, lue dans `notifications` (empfaenger = lui).**

- `20260718400000:626` : `dokumente_ablauf_pruefen()` appelle `benachrichtige_rolle('einsatzleiter', 'dokument_ablauf', …, r.typ_name || ' läuft in ' || w || ' Tagen ab.', 'ma_dokumente', r.id)`.
- Le masque de `glocke_meldungen` la cache bien à l'EL (fail-closed : `quelle_id` uuid inconnue). Mais le client lit `notifications` **directement** par `empfaenger_id = uid` (`notifications/repository.js:1236`, `glockeZeilen.js:99`). L'EL la voit dans sa cloche.
- Mesuré (`sondes/sondes-t3-rel.json`) : EL lit « AUDITG25 läuft in 30 Tagen ab. » avec `ref_tabelle ma_dokumente`.
- Scénario : un MA a une G25 qui expire dans 30 jours. L'EL reçoit le type et la date. Le jour J, si le type est une Voraussetzung, la cloche `dokument_planbar` (même fonction, ref `mitarbeiter`) lui donne la personne.
- La règle du lot (« la personne et `med_detail_erlaubt()` ») exclut l'EL.
- Conditions :
  - `waechter_uhr.aktiv` (défaut **false**, `20261031122000:60`) ;
  - `ma_dokumente` rempli, par le miroir `verwaltung_dokumente`, allumé en prod selon le T2.
- Non vérifiable sans la prod : le coordinateur doit lire `select aktiv from waechter_uhr`.
- L'inventaire (`docs/DROITS-FUITES/inventaire-fuites.md`) ne cite ni `notifications` lue en direct ni les cloches serveur.

### MINEUR

- **mi-1 — B-3 incomplet d'un type : `dokument_wiederhergestellt`.**
  - Elle part de `verwaltung/repository.js:1066-1070`, avec la `quelle_id` `dokument-zurueck-<id>` et le texte = le grund libre.
  - Elle n'est ni dans `glocke_ist_stueck` (`120500:848`) ni dans le trigger notifv2.
  - Mesuré : les 16 rôles et la MA anna lisent `med-bert-g25` et le grund (« Diabetes … ») ; notifv2 la garde.
  - Le grund est un texte libre de la Verwaltung, sans type, personne ni date. C'est pourtant la même forme que `dokument-endgueltig-vw`, que le lot masque. À ajouter (typ et motif `dokument-zurueck-`).
- **mi-2 — `erinnerungen`** (préexistant).
  - TL, EL et QM lisent `typ dokument_ablauf`, `ref_tabelle ma_dokumente` et `naechste_am`. À la création, `naechste_am` vaut `ablauf_am`.
  - Ils obtiennent une échéance sans type ni personne.
- **mi-3 — survivants de mes mutants (7 sur 20).**
  - MV02, MV03 et MV15 sont équivalents. MV02 et MV03 le sont par le fail-closed. MV15 l'est sous les droits de prod : la MA n'a pas `dokumente.medizinisch.select`.
  - MV04 et MV11 sont quasi équivalents. MV04 : le préfiltre `aktion dokument_*` couvre le cas. MV11 : il faut un update qui change de MA, lu par une porteuse qui a `verlauf.select`.
  - **MV16** survit : on retire la clause porteuse de `ma_dokumente_meta` (`120300:49`), ajoutée au tour 3, et aucun banc ne bouge. Ce cas n'est pas testé. La clause est saine : `eigene_mitarbeiter_id()` = `profiles.mitarbeiter_uuid`, posé par trigger et non modifiable par le profil.
  - **MV14** survit : repli par le nom non borné au niveau du Block, `120000`. Le niveau cellule (MV13) est tué.
- **mi-4 — artefacts LAUF-4 périmés par le lot** (corrigé en révision 2).
  - Le lot (8a6e3c8a1) ajoute 10 lignes à `sammelfreigabe.js`. `gate-sweep.json` cite encore l'ancienne ligne 145, au lieu de 155 ; les fichiers de jour en héritent.
  - `kontrollen.test.js` ① est **rouge à la tête** et **9/9 sur la base** d61b5c158.
  - Avec la chaîne dans l'ordre (`ERZEUGEN=1 TZ=Europe/Berlin` gate-sweep, puis kontrollen), on obtient `gate-sweep.json` +4/−4, 2 fichiers de jour modifiés, le point fixe au 1ᵉʳ passage, et `kontrollen.test.js` **9/9**.
  - La chaîne du train le refabrique. À ne pas attribuer au lot suivant.
  - En version 1, j'avais lancé kontrollen sans régénérer le gate-sweep : 1 fichier, point fixe au 2ᵉ passage, test toujours rouge.
- **mi-5 — horaire.** `eigen-lesen-schnell` passe seul (voir Affirmations du lot), mais il est rouge sous charge : `39.01 < 38.88` attendu, soit 0,3 % au-dessus du seuil.

## Affirmations du lot

| Affirmation | Mesure | Verdict |
|---|---|---|
| sim5-t6u est préexistant | Base d61b5c158 : 1 rouge sur 9 (⑨ « LES FICHIERS CITÉS NE BOUGENT PAS »). Tête : le même rouge sur 9. | **Confirmé** |
| eigen-lesen-schnell n'est rouge que sous charge | Seul : base 24/24 ×2 (134,8 s / 133,6 s), tête 24/24 ×2 (121,7 s / 118,0 s). En parallèle de 3 bancs pglite et de la sonde de composition (4 cœurs) : tête **1 rouge** (`Summe der Parts / master : 39.01 ≥ 38.88`). | **Confirmé** |
| Générer gate-sweep AVANT kontrollen | `kontrollen.mjs:51,434` lit `src/diagnose/gate-sweep.json` (`SWEEP_PFAD`) par défaut. `src/__tests__/gate-sweep.test.js:81` l'écrit (`ZIEL`), **seulement avec `ERZEUGEN=1`**. Sans cette variable, rien n'est écrit : c'était mon erreur de la version 1. Avec : `gate-sweep.json` passe de 145 à 155, puis kontrollen pose 2 fichiers de jour, et `kontrollen.test.js` ① passe de rouge à 9/9. Dans l'ordre inverse, ① reste rouge. | **Confirmé** (ordre requis, effet mesuré sur ce lot) |

## Migrations

- 120000 à 120500, **rejouées deux fois** : 0 erreur. Fonctions (définition par clé), policies, triggers et grants sont **identiques clé par clé** (`sondes/zz-rv-t3-rejeu.test.js`).
  - Note : le hachage global du T2 (`string_agg … order by 1`) ordonne par une constante, donc dans un ordre non déterministe. Il peut dire « différent » à tort. Je compare clé par clé.
- Ordre : **120100 et 120300 avant 120500** ; l'ordre des fichiers le garantit.
  - Si 120500 passe avant 120100, 120100 réécrit `glocke_zurueckziehen` (`120100:32`) sans le masque.
  - Si 120500 passe sans 120300, `med_maske` (`120500:670`, plpgsql) appelle `med_detail_erlaubt()`, qui est absente. La migration passe, mais journal, cloches et audit lèvent 42883 au premier appel, car plpgsql ne la résout qu'à l'exécution.
- `db-manifest vergleich` : **0 écart** (112 acceptés).

## Chiffres

| Mesure | Résultat |
|---|---|
| Bancs du lot, tête (droits-fuites/ + r35 + w4-lese-eigen) | **11 fichiers, 186/186** |
| DF_ROT=1 (droits-fuites/, sans les 6 migrations) | **100 rouges sur 153** ; b3-tour3 : **29 rouges sur 39** ; tête : b3-tour3 39/39 |
| Sondes T3 (`zz-rv-t3-sondes`) | Tête : 6/6, marqueurs ci-dessus. DF_ROT : la MA et Lohn lisent les 9 marqueurs, TL, QM et Lohn les 5 du journal (`sondes/sondes-t3-rot.json`). |
| Mutants propres (SQL) | **13/20 tués** (MV01, 05, 06, 07, 08, 09, 10, 12, 13, 17, 18, 19, 20) ; survivants : MV02, 03, 04, 11, 14, 15, 16 (mi-3) |
| `npm run test:db` | **826/826** |
| `liens.mjs --plan --controle; echo $?` | **0** |
| `refus-motif-leer.mjs; echo $?` | **0** (0 violation sur 7487 gestes) |
| `npm run build` | **0** |
| ESLint, 67 fichiers js/jsx/mjs du lot | Tête : **0** ; base : 3 erreurs (préexistantes, = annonce) |
| Invariants | App.jsx **22520**, roles.js **1901**, styles.js **21440**. App.jsx contre d61b5c158 : 6+/6−, comme au T2 ; la plage T3 ne touche aucun des trois. |
| `git merge-tree --write-tree` | 0da52d588 → rc 0 (1fd9cf9d6) ; 78c7a3e0d → rc 0 (33272bd57) ; coord/anrufen-glocke → rc 0 (aacd18a22) ; coord/ma-erreichbarkeit → rc 0 (5297c3386). Avec ma-erreichbarkeit, qui porte des versions anciennes des 6 migrations, l'arbre fusionné garde **les blobs de la tête**, identiques sur les 6. |

## Conditions

1. **140300 doit exister dans tout arbre qui contient les deux lots, pas seulement en prod.** Elle doit composer m6 et le masque des pièces : `glocke_ist_stueck` / `glocke_med_verdeckt`, avec `search_path` au choix d'anrufen. En prod, elle se pose juste après 120500, dans la même fenêtre. Pour le rollback : 140300 d'abord, puis 120500 (prouvé ci-dessus).
2. **Ma-2** : avant d'allumer `waechter_uhr`, ou s'il est déjà allumé, retirer `einsatzleiter` des destinataires de `dokument_ablauf` dans `dokumente_ablauf_pruefen`, ou ne pas y nommer le type. C'est hors du lot : à trancher par le coordinateur.

## Sondes (jointes, données inventées)

- `sondes/zz-rv-t3-sondes.test.js` → `sondes-t3.json` (`-rot.json` sous DF_ROT) : planbar, régime, fenêtre `p_heute`, cloches, journal, balayage, rejeu, notifv2.
- `sondes/zz-rv-t3-rel.test.js` → `sondes-t3-rel.json` : `ma_dokumente` → `dokumente_ablauf_pruefen` → `notifications` / `erinnerungen` / `event_log`.
- `sondes/zz-rv-t3-compose.test.js` → `compose-t3.json` : 120500 × 140200, 140300 simulée, rollback dans les deux ordres, ordre des fichiers.
- `sondes/zz-rv-t3-rejeu.test.js` : rejeu ×2, comparé clé par clé.
- `sondes/mutants-t3.py` → `mutants.log` : 20 mutants, banc ciblé, fichier remis après chaque essai.

---

# Révision 2 — cible étendue par le coordinateur

Cibles ajoutées :
- le kit de pose `coord/droits-fuites-pose` (a362736a4, puis **784798b3c**) ;
- 140300 `coord/glocke-zwei-masken` (8fc02b1cd, puis **d772bf88e**) ;
- la question du rouge k4/fit-bereinigen-glocke ④⑤.

Méthode :
- arbre fusionné local et jetable : droits-fuites-pose fusionnée avec glocke-zwei-masken, sans conflit. Il contient 140200, 120000…120500 et 140300.
- **jamais lancé contre une base réelle** : le script du kit a tourné contre des bouchons locaux, joints dans `sondes/kit-stubs/`.

## Identité

| commit | patch-id --stable (12) | annoncé |
|---|---|---|
| a362736a4 (kit, doc) | cca86d6a7c2c | ✓ |
| 784798b3c (kit, script) | 7b50a06d405d | ✓ |
| 8fc02b1cd (140300) | 9b9ed0dd588f | ✓ |
| d772bf88e (140300, retour) | ca8c09ffd87f ; cumulé depuis 935734250 : **14225aec6b3c** | ✓ |

## Lot droits-fuites — Ma-3 (nouveau) : le lot rend un banc du dépôt rouge

- **k4/fit-bereinigen-glocke ④⑤ : le rouge VIENT de droits-fuites.**
  - Base d61b5c158 : **6/6**. Tête 082aefc7d : **2 rouges sur 6**. Arbre fusionné, avec ou sans 140300 : 2 rouges sur 6.
  - Mutant : on retire le seul trigger `trg_13_notifv2_ohne_stueck` (M-2, `120500:1036`), et le banc repasse **6/6**.
- Cause :
  - la fixture du banc (`src/__tests__/k4/fit-bereinigen-glocke-pglite.test.js:41`) met dans la copie `state:notifv2` une cloche `bleibt:1` de `typ: "dokument_ablauf"`, et s'attend à la retrouver (`:144`) ;
  - M-2 (décision du coordinateur) retire désormais toute cloche d'une pièce de cette copie, donc la ligne n'y est plus.
- Le comportement du lot est le bon ; la fixture encode l'ancienne règle. Le lot ne l'a pas adaptée et n'a pas signalé ce rouge.
- **Classement : majeur de livraison** (le train serait rouge), aucun défaut de sécurité.
- **Correctif attendu, sur le test seulement** : donner à `bleibt:1` un type qui n'est pas une pièce (ex. `nachricht`), ou attendre `[]` en le disant.
- Balayage de régression : 241 fichiers de bancs touchant notifv2, les cloches, le journal, verwaltung, planbar et eigen_lesen (liste dans `sondes/suite-241-fichiers.txt` ; perf et schnell exclus).
  - Base : **240/241 fichiers, 2943 tests verts**.
  - Tête : **1 fichier rouge, k4 seul**, 2 tests.
  - Rien d'autre n'est imputable au lot.

## Kit de pose (784798b3c) — **REJETÉ** (banc), le fond est juste

Mesuré :

| Point | Résultat |
|---|---|
| Rien sans `--anwenden` | ✓ Bouchon de `migration-anwenden` : 7 appels, tous `anwenden:false`. Le vrai `migration-anwenden` sans `--anwenden` **lit** quand même le monde (`stand()`, un SELECT) : « ne fait rien » veut dire « n'écrit rien ». |
| Arrêt au premier ≠ 0 | ✓ Avec un bouchon qui rend 3 sur 120300, les appels s'arrêtent à 120300 ; « ARRÊT : … Les suivantes ne partent pas. » ; rc 1 (`sondes/kit-poser-arret.log`). |
| REFUS sans 140300 | ✓ Sur la branche du kit seule : « REFUS : 20261106140300 (anrufen) absente… », rc 1, avant tout appel au réseau (proxy rendu volontairement inaccessible). |
| Contrôles = vraie lecture seule | ✓ `kontrollen` exécuté contre un bouchon `sql-mondes` = PGlite migrée, **chaque requête dans `BEGIN TRANSACTION READ ONLY`**. Toutes passent, 0 écart, 0 md5 en écart sur 36 fonctions (`sondes/kit-kontrollen-readonly.log`). Sorties : comptes et booléens seulement, aucune clé de personne. |
| md5 attendu après fusion de 140300 | ✓ Régénéré sur l'arbre fusionné : 36/36 identiques, **sauf `glocke_meldungen`**, que le kit exclut quand 140300 est présente (`NACH_140300`, jugée par le contrôle 5). Les migrations de mae (120600, 150200, 150500) ne redéfinissent aucune fonction du lot. |
| Ordre et rollback inverse | ✓ La table §4.2 (140300 → 120500 → … → 120000) est cohérente avec l'en-tête l.100 de 082aefc7d et avec l'en-tête de 140300. Elle est prouvée en PGlite : voir 140300 ci-dessous et Ma-1. |
| Notschalter B1 | ✓ Banc du kit, sur sa branche : la part « ma » des 7 clés tombe, le reste tient. B2 : pas d'interrupteur sans DDL. Le kit le dit, ainsi que le prix (fuite rouverte pour le profil). |
| §5, ordre de la chaîne | ✓ Confirmé (voir mi-4 corrigé). |

**K-1 (bloquant pour le train) — le banc du kit, et matrix-16, sont rouges sur l'arbre fusionné avec 140300.**
- Sur la branche du kit seule : kit-pose et matrix-16 donnent **14/14**. Sur l'arbre fusionné : **kit-pose 0/6** (`beforeAll` en échec, 6 ignorés) et **matrix-16 en échec**.
- Cause : les deux bâtissent un monde « avant le lot » en sautant les 6 fichiers du lot (`kit-pose-pglite.test.js:33`, `matrix-16-pglite.test.js:90` `ohne: DF_ALLE`), mais **pas 140300**. Sa garde lève P0001 « exige 20261106120500 », comme elle le doit.
- Le banc du kit affirme aussi `ohne140300 === true` (`:44`) et compare le md5 sans `mit140300`. Les deux deviennent faux dès que 140300 est dans l'arbre.
- Même effet sur `DF_ROT=1`, qui ne peut plus construire sa base : la preuve « rouge sur la base » devient injouable.
- Correctif attendu :
  - `DF_ALLE` (`_basis.js`) et `LOT` (kit) sautent aussi 140300 quand elle est présente ;
  - le banc du kit pose 140300 après 120500 si elle existe, avec `mit140300: true`.

Mineurs du kit :
- **mi-K1** : les contrôles passent par l'API de gestion, qui exécute en `postgres` sans transaction en lecture seule. Le SQL est en lecture seule (prouvé ci-dessus) mais ce n'est pas imposé. Préfixer `begin transaction read only;` coûte une ligne.
- **mi-K2** : le md5 ne couvre pas les fonctions **greffées** : `verlauf_seite`, `verlauf_richtigstellungen`, `verlauf_zu_refs`, `app_state_ma_projektion`, `app_state_eigen_schreiben`, `event_log_partition_anlegen`. Le contrôle 4 ne voit que les policies. M-3 fait échouer la pose si un motif manque, mais ajouter « la greffe est présente » (`position('verlauf_med_verdeckt' in pg_get_functiondef(...))`) fermerait le contrôle après coup.

## 140300 (d772bf88e) — **ACCEPTÉ**

Arbre fusionné, ordre réel 140200 → 120000…120500 → 140300 (`sondes/zz-rv-t3-140300.test.js` → `glocke-140300.json`) :

| Étape | Définition | MA | Lohn | Verwaltung |
|---|---|---|---|---|
| après 120500 | m6 ✗, ⑩ ✓ | **lit `anrufen_ma`** | lit `anrufen_ma`, pas la pièce | — |
| après 140300 | **m6 ✓, ⑩ ✓**, search_path '' ✓, droits = authenticated + service_role | ni `anrufen_ma` ni pièce | `anrufen_ma` oui, pièce non | les deux |
| rejeu ×2 (120500 + 140300) | 0 erreur ; **définition identique (md5)** ; même lecture | ✓ | ✓ | |
| retour de 140300 seule (⑩ de 120500 rejoué) | m6 ✗, ⑩ ✓ (= l'en-tête de 140300) | lit `anrufen_ma` | | |
| retour de droits-fuites (⑩ rejoué, puis `rollback-140300.sql`, puis drops de 120500) | **m6 ✓, ⑩ ✗** (= l.100 de 082aefc7d) | pas `anrufen_ma`, lit la pièce (attendu) | | |
| **garde** : 140300 sans `glocke_ist_stueck` | **refus P0001** « exige 20261106120500… » ; **définition inchangée** (md5 égal) | | | |
| ordre des fichiers (base neuve : 120500 → 140200 → 140300) | m6 ✓, ⑩ ✓ | ✓ | ✓ | |

- `rollback-140300.sql` est **mot pour mot** la `glocke_meldungen` de 140200 (l.414-450) : `diff` vide.
- Le banc d'anrufen `glocke-zwei-masken-pglite` et les autres bancs `anrufen/` passent sur l'arbre fusionné.
- 140300 ferme aussi le trou de l'« ordre des fichiers » (Ma-1) : sur une base neuve, 140200 n'efface plus le masque médical, puisque 140300 passe après.

**Z-1 (condition de train)** : la garde rend 140300 **inséparable** de droits-fuites.
- Un arbre qui contient 140300 sans les 6 migrations du lot ne se rejoue plus (db-test, bancs, staging reconstruit).
- Un banc qui saute le lot doit sauter 140300 : c'est le K-1 ci-dessus, à corriger côté droits-fuites ou kit, pas dans 140300.
- La garde est juste : sans elle, la pose passerait et chaque lecture tomberait en 42883 (voir Ma-1, mauvais ordre).

## Ce qu'il faut pour le train

1. **Lot** : adapter la fixture k4 `fit-bereinigen-glocke` (Ma-3), sur le test seulement.
2. **Kit / bancs** : `DF_ALLE` et `LOT` sautent 140300 quand elle est présente ; le banc du kit gère 140300 présente (K-1). Rejouer ensuite kit-pose, matrix-16 et `DF_ROT=1` sur l'arbre fusionné.
3. Fusionner 140300 **avec** droits-fuites, jamais seule (Z-1). En prod : 140300 dans la même session, juste après 120500. Rollback : 140300 d'abord.
4. Ma-2 (cloche J−30 à l'einsatzleiter) reste à trancher avant `waechter_uhr`.

Ces corrections ne touchent que des tests : il suffira d'une relecture du delta.

---

# Contre-relecture T4 (règle VITESSE, delta seul) — 2026-11-06

Cibles :
- lot `coord/droits-fuites` **082aefc7d..d62f27259** : cumulé `95edcffe260a` ; d62f27259 seul `dc8a4f932f52` = annoncé ✓ ;
- kit `coord/droits-fuites-pose` **784798b3c..14141a87b** : delta depuis 74355e997 `f2bb9cf6771b` = annoncé ✓.

Arbre fusionné jetable : 14141a87b fusionnée avec 140300 d772bf88e, sans conflit ; les migrations du lot y sont identiques à d62f27259. Pas de prod, pas de staging.

## Verdicts

| Cible | Tête | Verdict |
|---|---|---|
| Lot | d62f27259 | **REJETÉ** — Ma-4 (SQL de droits), Ma-5 (train rouge), Ma-6 (texte EL) |
| Kit | 14141a87b | **ACCEPTÉ** pour son propre delta (K-1, mi-K1, mi-K2). À resynchroniser quand le lot sera corrigé (md5 et contrôle 9). |
| 140300 | d772bf88e | **ACCEPTÉ** (Z-1), inchangé. Son banc n'est rouge qu'à cause de Ma-5. |

## Ce qui est fermé

- **Ma-3** : `k4/fit-bereinigen-glocke` passe **6/6** sur l'arbre fusionné (fixture `bleibt:1` en `nachricht`).
- **K-1** : kit-pose, matrix-16, b3, b4 et k4 sont verts sur l'arbre fusionné. `DF_ROT=1` est de nouveau jouable : b3 et b4 donnent 48 rouges attendus, sans erreur de construction.
- **mi-K1** : en PGlite (requête simple à plusieurs instructions), `lectureSeule("insert … returning n")` → **25006**, 0 ligne écrite. `select 1; delete …` → 25006. Une lecture rend son résultat (`letztesErgebnis`).
  - **Non vérifié contre l'API réelle**, puisque la règle interdit toute connexion. C'est au coordinateur de faire une seule fois cet essai en staging, par exemple sur une table jetable.
- **mi-K2** : le contrôle 10 vérifie les 7 greffes.
- **120510, conforme sur le chemin nominal** :
  - type médical → « Ein Nachweis… » pour l'EL ;
  - `erinnerungen_select` = l'ancienne condition ET le masque, donc la policy n'ouvre rien de plus ; c'est la seule policy de lecture de la table (20260717100000:297) ;
  - garde : allumage avec le correctif → ok ; repère retiré → **P0001**.
- Mutants (`sondes/t4/mut-t4.log`, b3 + b4) : **4/5 tués**.
  - Tués : N1 (le texte EL nomme toujours le type), N2 (`erinnerungen_select` sans masque), N3 (garde sans raise), N4 (relance d'une pièce purgée rendue visible).
  - Survivant : N5 (mi-1 sans le motif `dokument-zurueck-%`), équivalent car le `typ dokument_wiederhergestellt` le couvre.

## Constats

**Ma-4 (SQL de droits) — un type sans catégorie dans le KV devient « non médical » côté SQL : 120510 ①②, et B-1, fuient.**
- Le KV juge médical un type sans catégorie : c'est la règle de planbar, « non classés », et MU11 a été tué.
- Le miroir écrit pourtant `'sonstiges'` quand la catégorie manque ou est inconnue (`20261027030500:244-248`).
- `typ_frei` (120510 ①) et `audit_med_verdeckt` (120500, utilisé par ② et B-1) prennent « catégorie nommée ≠ medizinisch » pour libre. Ils fuient donc.
- Mesuré (`sondes/t4/t4.json`) :
  - `kv_spiegel_angleichen` crée « OHNEKAT-Attest » en `sonstiges` ;
  - l'EL reçoit « **OHNEKAT-Attest läuft in 30 Tagen ab.** » ;
  - TL, EL et QM voient sa relance dans `erinnerungen` (2 rangs au lieu de 1) ;
  - le TL lit son audit `ma_dokumente`.
- Correctif : juger « libre » d'après la catégorie **du KV** (`app_state_verwaltung_frei_typen`, ou la catégorie brute gardée par le miroir dans `dokument_typen.daten`), et non d'après l'enum et sa valeur par défaut.
- Je reconnais que ce trou de B-1 m'avait échappé au T3.

**Ma-5 (train rouge) — la correction K-1 de d62f27259 casse le banc d'anrufen.**
- `_basis.js` met désormais 140300 dans `DF_ALLE`.
- `anrufen/glocke-zwei-masken-pglite.test.js:65` joue `DF_ALLE` comme « droits-fuites », ce qui pose 140300 trop tôt. L'étape « après 120500 SEUL » échoue alors (`:105`) : **6/7**.
- Avec l'ancien `DF_ALLE` : **7/7**.
- Correctif : deux exports séparés, par exemple `DF_ALLE` = le lot et `DF_OHNE` = le lot plus 140300 pour les mondes « sans le lot ».

**Ma-6 (texte EL, règle stricte) — la catégorie fuit par élimination.**
- Un type libre est nommé, un type médical est remplacé par « Ein Nachweis » : l'EL sait donc que la pièce est médicale ou non classée.
- Le jour J, s'il s'agit d'une Voraussetzung, `dokument_planbar` lui donne la personne.
- Correctif : un texte unique pour l'EL, quel que soit le type, ou aucune cloche à l'EL.

**mi-T4 — la garde se contente d'un repère.**
- Mesuré : en gardant le commentaire « DROITS-FUITES Ma-2 » et en remettant `r.typ_name` dans le texte EL, l'allumage passe (`ok`).
- Une redéfinition ultérieure, pendant que l'horloge tourne, ne la redéclenche pas non plus.
- Ne bloque pas une fois Ma-6 corrigé (texte unique) ; à durcir si possible.

## Ce qu'il faut pour accepter le lot

1. Corriger Ma-4 : la catégorie KV dans 120510 ① et ②, et dans `audit_med_verdeckt`. Ajouter un banc avec un type sans catégorie passé par le miroir.
2. Corriger Ma-5 : séparer `DF_ALLE` de « sans le lot + 140300 », puis rejouer `anrufen/glocke-zwei-masken` sur l'arbre fusionné.
3. Corriger Ma-6 : un texte EL unique.
4. Le kit reprend ensuite le lot (md5 et contrôle 9) ; je relis seulement ce delta.

# Contre-relecture T5 (règle VITESSE, delta seul) — 2026-11-06

Cibles :
- lot `coord/droits-fuites` **d62f27259..ce17d6730** (1 commit) : patch-id `e00c22cf8708` = annoncé ✓ ;
- kit `coord/droits-fuites-pose` **14141a87b..d5ef38fbc** : patch-id `799b1770d21f` = annoncé ✓ (fusion du lot 0dd017b7e).

Arbres jetables seulement : kit d5ef38fbc + 140300 d772bf88e + prod a1f95e4a4. PGlite, données inventées. Pas de prod, pas de staging.

## Verdicts

| Cible | Tête | Verdict |
|---|---|---|
| Lot | ce17d6730 | **ACCEPTÉ avec 1 mineur** (mi-T5, couverture de banc, ne bloque pas : le comportement est vérifié) |
| Kit | d5ef38fbc | **ACCEPTÉ** (md5 et contrôle 9 resynchronisés) |

## Constats fermés (rouge avant → vert après)

- **Ma-4** : sonde T4 `sondes/t5/zz-rv-t5.test.js`, résultats dans `t5-d62f27259.json` puis `t5-ce17d6730.json`.
  - erinnerungen TL/EL/QM : 2 → 0.
  - audit TL : 2 → 0 ; OHNEKAT : 1 → 0.
  - Banc du lot b5-t4 : 2/6 avec le SQL de d62 (120500/120510), 6/6 sur ce17d6730.
- **Ma-5** : `anrufen/glocke-zwei-masken`, sur l'arbre kit + d772bf88e : 6/7 avec 14141a87b (`ma5-avant.out`) → 7/7 avec d5ef38fbc.
- **Ma-6** : texte EL avant `FREITYP-Sipo …`, `OHNEKAT-Attest …` → après 3 × « Ein Nachweis läuft in 30 Tagen ab. ». Cloche gardée (alerts 3) ; Verwaltung garde les noms (b5-t4).
- **Kit** :
  - `md5-attendu` (PGlite) contre `kit-md5-attendu.json` : 38/39 identiques, le seul écart est `glocke_meldungen`, jugée à part par le contrôle 5 avec 140300.
  - Contrôle 9 : `t.kategorie` est absent du corps de `audit_med_verdeckt` (0), `typ_frei` absent de `dokumente_ablauf_pruefen` (0), donc le contrôle est vrai.
  - `plan` : EXIT 0, ordre 120000…120510 puis 140300.
  - Rollback : les en-têtes ne sont pas touchés par le delta ; l'ordre inverse est inchangé (kit §4.2).

## Mutants (`sondes/t5/mut-t5.py`, `mut-t5.log`) — 6/6 tués

| mutant | bancs du lot (b3+b4+b5) | + sonde RV `zz-rv-t5-r24` |
|---|---|---|
| R1 enum réintroduit (t.kategorie) | tué | — |
| R2 source_key absent → visible | **survivant** | tué |
| R3 champ 5 au lieu de 6 | tué | — |
| R4 champ 3 (types cachés du KV) ignoré | **survivant** | tué |
| R5 daten « medizinisch » accepté | tué | — |
| R6 texte EL nomme le type | tué | — |

## Mineurs

**mi-T5 — deux propriétés annoncées ne sont gardées par aucun banc du lot.**
- « Sans source_key → caché » et « le KV prime sur daten » : le code est correct (mesuré par `zz-rv-t5-r24`), mais R2 et R4 survivent à b3, b4 et b5.
- Scénarios :
  - R2 : un type écrit par le client sans source_key, avec daten `{kategorie:"schein"}`, devient lisible au TL.
  - R4 : le KV passe un type en `medizinisch` alors que daten du miroir dit encore « schein » ; l'audit est lisible au TL.
- À verser dans b5-t4 (les 2 cas de `zz-rv-t5-r24.test.js`).

**mi-T4 (rappel) — la garde se contente d'un repère.**
- Mesuré à nouveau : texte nommant revenu + repère gardé → allumage ok.
- C'est une défense secondaire : depuis Ma-6, le texte EL ne dépend plus du type. Ne bloque pas.

## Portes et chiffres (arbre kit + d772bf88e + a1f95e4a4)

- Bancs : droits-fuites + anrufen/glocke-zwei-masken **197/197** (13 fichiers).
- `liens.mjs --plan --controle` **0**, `refus-motif-leer.mjs` **0**.
- ESLint sur les fichiers touchés **0**, build **0**.
- Invariants : App.jsx 22520, roles.js 1901, styles.js 21440.
- merge-tree : ce17d6730 et d5ef38fbc contre a1f95e4a4 et contre d772bf88e → **0 conflit**. Aucune autre branche coord/* ne touche les fichiers du delta.

# Note T5-bis — 170100 de glocke-droits (b5dd804c5) contre droits-fuites (2026-11-06 21:3xZ)

- 20261107170100 dit reprendre « mot pour mot » glocke_zurueckziehen de 120100. Or 120500 (⑨, B2 tour 2/3) l'a redéfinie avec la clause
  `and not (public.glocke_ist_stueck(n.typ, n.quelle_id) and public.glocke_med_verdeckt(n.quelle_id, n.an))`. 170100 la perd.
- Mesuré (arbre jetable ce17d6730 + b5dd804c5 + d772bf88e, PGlite) : droits-fuites 181/183, rouges = b2 « ② Lohn retire … PAS celle d'une pièce médicale »
  et b3 « Lohn ne retire pas la cloche d'une pièce purgée ». Même arbre SANS 170100 : 183/183. Log : sondes/t5-glocke/.
- BLOQUANT droits pour glocke-droits (pas pour droits-fuites) : un profil sans dokumente.medizinisch.select retire de nouveau l'échéance d'une pièce médicale.
  Correctif : 170100 doit partir de la définition de 120500 (dernière), clause médicale gardée, + sa clause chat.

# Note T5-ter — liste des objets de droits-fuites pour B, et admin-a5 135000 (2026-11-06 21:4xZ)
- Liste et bancs-gardes : sondes/t5-glocke/DEMANDE-B.md (liste.tsv, redef-autres.txt = balayage origin/coord/*).
- admin-a5 208d30380, 20261107135000 : app_state_eigene_ids/app_state_eigener_name sans la garde app_state_ma_sitzung (constat T2 « a » rouvert).
  ce17d6730 + 208d30380 : 182/183 (b3-tour3 « Bert Brandt sans maId ») ; sans 135000 : 183/183. Log : sondes/t5-glocke/a5-fusion.log. BLOQUANT droits pour admin-a5.

# Note T5-quater — contre-relecture du BLOQUE 170100 : glocke-droits 2baca2ca2 (2026-11-06 21:5xZ)
- 170100 (787f7aa99) : branche 1 (droits-fuites présent) = texte de 120500 ⑨ mot pour mot + clause chat ; branche 2 (to_regprocedure absent) = sans clause médicale.
- Arbre ce17d6730 + d772bf88e + 2baca2ca2 : droits-fuites + glocke-droits + anrufen/glocke-zwei-masken **223/223** (16 fichiers). Log : sondes/t5-glocke/glocke-2baca.log.
- Mutants (mut-170100.py/.log) : G1 clause médicale retirée → TUÉ (2 rouges) ; G2 branche 2 forcée → TUÉ (2) ; **G3 clause chat retirée de la branche 1 → SURVIVANT (216/216)**.
- **BLOQUE levé** (les gardes de droits-fuites tiennent). **mi-G1** (SQL de droits, à corriger avant pose) : a6-glocke-zurueckziehen-fuer-alle monte un monde-stub SANS glocke_med_verdeckt/glocke_ist_stueck, donc ne juge que la branche 2 ; en prod (droits-fuites posé) c'est la branche 1 qui tourne, et sa clause chat (le correctif A6 lui-même) n'est gardée par aucun banc. Correctif : stubber les deux fonctions (ou rejouer a6 dans le monde droits-fuites) et juger les deux branches.

# Note T5-quinquies — glocke-droits d698f5ce6 (mi-G1) et URGENT C.aud-notif (2026-11-06 22:0xZ)
- d698f5ce6 : patch-id 9fca9af0bae7 = annoncé ✓ ; delta 2baca2ca2..d698f5ce6 = bancs a6 seulement (deux mondes : stubs neutres glocke_ist_stueck/glocke_med_verdeckt, puis sans). Migrations inchangées.
- Arbre ce17d6730 + d772bf88e + d698f5ce6 : droits-fuites + glocke-droits + glocke-zwei-masken **230/230** (16 fichiers).
- Mutants : G1 TUÉ, G2 TUÉ, **G3 TUÉ** (2 rouges ; survivant sur 2baca2ca2). → mi-G1 FERMÉ. 170100 ACCEPTÉ côté droits-fuites.
- URGENT C.aud-notif (28 rouges sur ce17d6730 + a1f95e4a4) : arbre SANS 140300 ; 140200 (prod) passe après 120500 au rejeu par version et efface ⑩. 140300 (d772bf88e) les compose : 197/197 au T5. Condition de train : droits-fuites seulement AVEC d772bf88e, même fusion.

# Note T5-sexies — admin-a5 73993b869 (BLOQUANT 135000 de T5-ter) et PS-01 (2026-11-06 22:1xZ)
- 135000 vs 120000 : diff = la seule ligne `and not public.app_state_profil_akte_belegt(p.id)` dans eigene_ids et eigener_name ; les gardes app_state_ma_sitzung sont gardées.
- Arbre ce17d6730 + d772bf88e + 73993b869 : droits-fuites + glocke-zwei-masken **190/190** (12 fichiers).
- Mutant A1 (garde ma_sitzung retirée de eigene_ids dans 135000) : TUÉ par b3-tour3 « Bert Brandt sans maId » (1 rouge). → BLOQUANT T5-ter FERMÉ, admin-a5 ACCEPTÉ côté droits-fuites. Ordre : 135000 après 120000, 120000 jamais reposée ensuite.
- PS-01 (ps01-conf2 524f38836) : 1 rouge b1-ma-eigene-zeilen dû à la fixture (Schicht passée, « ok »). Décision (§3) : B.ps01 porte au rebase la retouche de DONNÉES de la fixture (semaine à venir, « bestaetigt »), assertions intactes ; je la relis au train (diff de la fixture seule).
