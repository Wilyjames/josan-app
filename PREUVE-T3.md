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

## VERDICT : **ACCEPTÉ** (tête 082aefc7d), avec deux conditions de déploiement (§ Conditions)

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
- **mi-4 — artefact LAUF-4 périmé par le lot.**
  - `kontrollen.mjs` à la tête réécrit `drehbuch/2026-11-26.kontrolle.json` : `clefQuelle sammelfreigabe.js:179 → 189`. Le décalage vient de +10 lignes du lot (8a6e3c8a1).
  - Point fixe au 2ᵉ passage.
  - `src/__tests__/lauf4/kontrollen.test.js` ① est **rouge à la tête** et **9/9 sur la base** d61b5c158.
  - La chaîne du train le refabrique. À ne pas attribuer au lot suivant.
- **mi-5 — horaire.** `eigen-lesen-schnell` passe seul (voir Affirmations du lot), mais il est rouge sous charge : `39.01 < 38.88` attendu, soit 0,3 % au-dessus du seuil.

## Affirmations du lot

| Affirmation | Mesure | Verdict |
|---|---|---|
| sim5-t6u est préexistant | Base d61b5c158 : 1 rouge sur 9 (⑨ « LES FICHIERS CITÉS NE BOUGENT PAS »). Tête : le même rouge sur 9. | **Confirmé** |
| eigen-lesen-schnell n'est rouge que sous charge | Seul : base 24/24 ×2 (134,8 s / 133,6 s), tête 24/24 ×2 (121,7 s / 118,0 s). En parallèle de 3 bancs pglite et de la sonde de composition (4 cœurs) : tête **1 rouge** (`Summe der Parts / master : 39.01 ≥ 38.88`). | **Confirmé** |
| Générer gate-sweep AVANT kontrollen | `kontrollen.mjs:51,434` lit `src/diagnose/gate-sweep.json` (`SWEEP_PFAD`) par défaut. `src/__tests__/gate-sweep.test.js:81` l'écrit (`ZIEL`). À la tête, la régénération laisse le fichier identique (md5 8fe3015f…) : sans effet pour CE lot, mais la dépendance est réelle. | **Confirmé** (ordre requis) |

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
