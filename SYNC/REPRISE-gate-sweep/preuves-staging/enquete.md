# Enquête — écritures parties au clic de rueckgabe.mjs (staging, 06.11.2026, 01:06–01:08Z)

Enquête en LECTURE SEULE : GET REST et RPC de lecture (verlauf_seite) sur `sbiwnyrmfroabvnbjslj`, avec le jeton master. Aucune écriture, rien sur la prod, aucun commit. Outil : `/tmp/claude-0/-home-user-josan-app/fc4360aa-4cb7-5699-b732-380b61a839c3/scratchpad/enq/g.mjs` (GET, ou RPC dont le nom contient lesen/laden/holen/seite/stand/gezielt). Données brutes à côté : `srv/*.json` (valeurs serveur actuelles des 73 clés), `diff-full.txt` (miroir master comparé au serveur), `kj-server.json`, `vl.json`, `w-*.json`.

## 0. En bref

- Ce n'est **pas** une file hors ligne héritée de l'état stocké. Dans `/root/lauf4-state/p-rolle-master.json`, `ausstand:schreiben` = `{}`, `verlauf:offen` = `[]`, il n'y a ni IndexedDB (`indexedDB` absent du storageState, Schalter `v2:outbox_idb` absent) ni sessionStorage.
- La cause est une **reprise de cascade de suppression de Baustelle** (`baustelleKaskadenWiederaufnehmen`, lancée par OfflineLeiste). L'app la garde de côté jusqu'au **premier geste réel** (pointerdown/keydown `isTrusted`), puis la lance. Ici ce premier geste est le `page.keyboard.press("Shift")` du script, pendant la phase « laden », avant le clic. Le journal `state:kaskade_journal` du staging contient 6 cascades `baustelle_geloescht:vt2609-b0X-*` restées ouvertes (branche `tabellen` jamais finie).
- La garde du script a **désarmé le garde-fou de l'app**. La pré-vérification `baustelle_lohnmonate_gesperrt` (une lecture) ne correspond pas à la regex LESE du script. Elle a donc été avortée (2 fois dans « laden »). `kaskadeLohnmonateGesperrt` laisse passer en cas d'échec (`catch {}` → `[]`). La cascade a donc continué, alors qu'elle aurait dû s'arrêter avant toute écriture (« Lohnmonat abgeschlossen »).
- Les écritures avortées en « laden » sont allées dans la file **de la session** (`ausstandMerken(..., "netz")`). Elles sont reparties dès la phase « klick » : minuteur OfflineLeiste toutes les 10 s, `ausstandSenden`. Elles se sont ajoutées aux écritures directes de la cascade, qui tournait encore.
- **Côté tables, rien n'a été supprimé.** `baustelle_tabellen_loeschen` a été refusé par le serveur (« Lohnmonat abgeschlossen (2026-09, 2026-10) : die Baustelle «VT2609-B02 Mannheim» wird nicht gelöscht ») : aucune ligne dans `baustellen_loeschungen` après 00:30Z, et la ligne `baustellen` de B02 est toujours `aktiv`.
- **Côté KV, la purge de B02 Mannheim a bien eu lieu** (branches chat, dateien, dateiindex, speicher). Les données positionnelles des semaines 21.09, 28.09 et 05.10 ont été **ré-indexées** alors que les semaines du plan **n'ont pas bougé** (les Kästen B02 y sont toujours). Les données de chaque Kasten suivant sont maintenant sur le mauvais Kasten.
- `dokumente_entfernen` a retiré 3 fiches de B02. Elles sont au **Papierkorb**, donc restaurables.
- 5 binaires ont été **détruits** (`file:<id>` = null au KV, objet `null` déposé dans le bucket `kv-dateien`). Aucune copie trouvée.

## 1. D'où vient la file

**État stocké (lu).** `p-rolle-master.json`, mtime 01:07:25 +0100, soit **00:07:25Z**. Les trois passes disent « session inchangée : état non réécrit ». C'est donc l'état d'avant. Il contient 252 clés localStorage, dont `ausstand:schreiben` = `{}` et `verlauf:offen` = `[]`. Il n'a pas de `josan:kaskade:nachgeholt`, qui vit dans sessionStorage, et le storageState n'en porte pas. La reprise est donc armée à chaque nouveau contexte. Le miroir `spiegel:state:kaskade_journal` (v6726) montre 7 entrées ouvertes : `alles` (sans cible, toujours sautée), B07, B05, B01, B02, B06 et B03. Pour ces six-là, `fehler.tabellen` = « Diese Rolle darf keinen Loeschlauf oeffnen » (2026-11-26T03:30, horloge de campagne) : la branche tables n'avait été tentée que par un rôle sans ce droit. Le master, lui, a ce droit, et `kaskadenNachholenErlaubt` est vrai pour lui.

**Le code (src = build BFaQpXmh, même logique).**
- `src/components/OfflineLeiste.jsx` l.140-180 : `kaskadenVormerken(kaskadenNachholenJetzt)` au montage, puis `document.addEventListener("pointerdown"/"keydown", geste, true)`. Avec `src/lib/kaskadeNachholen.js`, cela donne : le premier geste `isTrusted` lance `baustelleKaskadenWiederaufnehmen()`, une fois par session d'onglet.
- `src/lib/baustelleCascade.js` `baustelleKaskadenWiederaufnehmen` (l.2286) : pour chaque entrée ouverte, on reconstruit le plan à partir des semaines **actuelles** (`baustellenLoeschplan(weeks, {baustellen: namen})`), puis on rejoue `baustelleSidecarsLoeschen(..., {wiederaufnahme:true})` **en entier**.
- `baustelleSidecarsLoeschen` (l.949) fait d'abord deux vérifications. `kaskadeVorpruefung`, puis `kaskadeLohnmonateGesperrt` (l.890, `rpc("baustelle_lohnmonate_gesperrt")`, laisse passer en cas d'erreur réseau). Viennent ensuite les branches :
  - chat (l.1454) : les `chat:konv:*` des Kästen retirés sont mis à null, ceux des Kästen suivants déplacés à l'indice décalé ;
  - dateien (l.1729) : `sSet("file:"+id, null)` pour les fichiers des éléments retirés ;
  - dateiindex : `fileindexZeilenEntfernen` → `d9_index_setzen` ;
  - tabellen (l.1866) : `baustellen_loeschlauf_oeffnen`, puis `baustelle_tabellen_loeschen`. En cas d'erreur : `divergenz_setzen`, et la cascade **continue** ;
  - speicher (l.1999) : `lotSchreiben`, la réécriture parallèle d'une trentaine de `state:*` purgés ou ré-indexés. En reprise, les semaines du plan ne sont **pas** réécrites (`!wiederaufnahme`, l.1966).
- `dokumente_entfernen` : `sEntfernen` (storage.js l.778). Seule porte qui retire des fiches de `state:dokumente`. Le trigger serveur dépose chaque fiche au `papierkorb` (`quelle = loeschgeste`).
- File : `ausstandMerken` (storage.js l.1099), renvoi par `ausstandSenden` (l.1418). Déclencheurs : `online`, `ausstandBeimStart`, et le minuteur OfflineLeiste de 10 s (l.209).
- Bucket : `src/lib/dateienSpeicher.js`. « Effacer (`sSet(key, null)`) dépose `null` : le contenu quitte le bucket comme il quitte le KV. »

**La chronologie le prouve (passe buero/lohn).**
- goto à 01:06:49.9. Shift (après l'apparition de la nav). « geh stamm » à 01:06:59.5. Clic à 01:07:03.6.
- Table `kaskaden` : B01 `letzter_versuch_am` = **01:06:56.1**, B02 = **01:07:01.3**, soit **avant le clic**. C'est donc la touche Shift qui a lancé la reprise. Le clic a seulement ouvert la vanne.
- Dans « laden », le script a avorté entre autres 2× `baustelle_lohnmonate_gesperrt` (B01 puis B02), 81 PATCH et 13 POST `app_state`, 5 `kv_zeilen_setzen`.
- Journal serveur (v6730, 01:07:06.86) pour B02 : `dateien` 01:07:04.48 (3 fichiers), `dateiindex` 01:07:05.76 (3 lignes), `fehler.tabellen` 01:07:06.60 (refus Lohnmonat).
- Le reste a suivi : `baustellen_loeschlaeufe` b188c15b ouvert à 01:07:06.29, `divergenz_marken` 4bb41942 posée à 01:07:07.08, lot speicher entre 01:07:07.85 et 01:07:08.53 (≈30 clés à la milliseconde), `dokumente_entfernen` → Papierkorb à 01:07:07.997.
- Verlauf (verlauf_seite 00:50–01:20Z) : il n'y a que 5 lignes. 3 × `schreibrechte_geaendert` (01:07:04, 01:07:37, 01:07:58) et 2 × `ausstand_nachsenden_abgebrochen` : 01:07:40.5 (offen 13, gesendet 9) et 01:07:59.6 (offen 18, gesendet 4). Ces deux lignes prouvent que la file née en « laden » a été renvoyée. La trace `kaskade_wiederaufgenommen` n'est pas arrivée : la page a été fermée avant.

**Les écritures des journaux, une par une.**
- `rechte_setzen` : l'effet voulu du clic.
- `glocke_senden` ×3 : les cloches « Schreibrecht geändert/erhalten » de rechte_setzen (12 notifications `recht_geaendert` entre 01:07:04 et 01:07:58).
- `verlauf_anhaengen` : schreibrechte_geaendert et ausstand_*.
- Tout le reste vient de la cascade, ou de la file née de l'ouverture :
  - `baustellen_loeschlauf_oeffnen`, `baustelle_tabellen_loeschen` (refusé), `divergenz_setzen` ;
  - `dokumente_entfernen` ;
  - `d9_index_setzen` (state:fileindex −3) ;
  - `kv_zeilen_setzen` ×16 : porte par ligne des clés du lot. Table `kv_zeilen` illisible pour le master (403), donc non vérifié ligne à ligne ;
  - PATCH `app_state` ×32 ;
  - 3 POST storage `kv-dateien/file:<id>` : le dépôt de `null` ;
  - les POST `app_state` (upserts) : `chat:konv` neufs et `dokumente` nés au démarrage.

## 2. Ce qui a changé sur le staging (passe buero/lohn, cible : VT2609-B02 Mannheim)

Méthode : le miroir master (`spiegel:<clé>` et `spiegelstand`, de 00:07Z) a été comparé à la valeur serveur actuelle. Pour presque toutes les clés, version serveur = version du miroir + 1 : l'écart est donc exactement cette écriture. Exceptions : `state:dokumente` (+4) et `state:kaskade_journal` (+4).

**Tables (aucune suppression)**
- `baustelle_tabellen_loeschen` : refusé, rien de supprimé. `baustellen_loeschungen` est vide depuis 00:30Z, `baustellen` B02 est toujours `aktiv` (deleted_at null).
- `baustellen_loeschlaeufe` b188c15b : ouvert à 01:07:06.29, `kaesten 0`, jamais refermé.
- `divergenz_marken` 4bb41942 : `geste kaskade`, `quelle baustelle_geloescht:vt2609-b02-mannheim`, ouverte.

**`state:dokumente` (`dokumente_entfernen`) : SUPPRESSION de 3 fiches** de A9001002 / B02 : `dok-cq6fwow`, `dok-3be2vhjklr`, `dok-25tiytqnys9`. Les 3 sont au **Papierkorb** :
- ids `de5d90d0-9e2e-4125-82f9-696aa69130d8`, `ef5daae1-1c94-4c95-bb36-afaa1543acf9`, `d49f369b-3a7c-4ad6-a871-ab300e92cf4a` ;
- `quelle loeschgeste`, `kv_version_vorher 1449`, non restaurées.

La même clé a aussi reçu +2 fiches B07 (`dok-1nz47amw0vx`, `dok-2eaymgz9urx`, A9001007). Ce sont des naissances de document du démarrage, parties par la file.

**Binaires DÉTRUITS.** KV `file:<id>` = null (v11) et objet `null` dans le bucket. Ce sont les photos de retour de matériel de B02 :
- `990cee35-d68a-4ba4-be8b-e48161a37064` (Mehmet Yıldız, 06.10) ;
- `60fc061e-4e85-4221-978e-d09b5db93193` (Mehmet Yıldız, 06.10) ;
- `df0f3639-9e1e-49a5-bcaa-a645e62659ad` (Andrei Popescu, 01.10).

Leurs lignes de `state:fileindex` (v249) sont retirées. Aucune copie trouvée : ni dans les états `/root/lauf4-state/*.json`, ni dans une clé `backup:*` récente (seules existent `backup:wiederherstellung_abbruch` et `backup:rueckweg_verloren`, du 07.10), ni dans `sicherungen` (403 pour le master).

**Purge par nom de B02 (lot speicher, 01:07:07.8–08.5) :**
- `app:stammdaten` 2145→2146 : seul changement, `baustellenAdr["VT2609-B02 Mannheim"]` (« Willy-Brandt-Platz 17, 68161 Mannheim ») supprimé. Les droits, eux, vivent dans `role_permissions`.
- `state:material` : −19/+3. Suppression des mouvements B02 (ausgaben cb58c044, f4288094, b4cfe61c ; rückgaben 07ccb18c, d45c0c43, 39bf73d6), des `rueckgaben` eeff380a, c098a3dd, 707cae99 et de leurs audits. La bewegung 67bd6eb4 est marquée `baustelleEntfallen`.
- `state:finanzen` : facture `RE-VT2609-9002` (27 500 €, B02) supprimée.
- `state:verwaltung` : 2 kostenPositionen B02 supprimées (400 € et 300 €).
- `state:fuelreq` : 9 anfragen supprimées.
- `state:tankbelegzuordnung` : −36/+29.
- `state:statistik` : −10.
- `state:fahrgemeinschaften` : −9/+30.
- `state:fahrgemeinschaft_vorschlaege` : −3 (B02).
- `state:unterkunft` : U01 détachée de B02.
- `state:unterkunft_zuordnungen` : −2.
- `state:unterkunft_entscheidungen` : −3/+3.

**Ré-indexation positionnelle (corruption).** Les semaines `plan:week:21.09-27.09.26` (v248), `28.09-04.10.26` (v342) et `05.10-11.10.26` (v655) n'ont **pas** été réécrites. Elles portent toujours les Kästen B02 : bi 3, 6, 7, 15, 24, 27, 34 / 6, 14, 16, 17, 26, 32, 33, 40, 48 / 4, 17, 20, 21. Pourtant :
- `state:anwesen` (−104/+78/~85), `state:ist` (−67/+47/~44), `state:durchfuehrung` (−133/+118), `state:conf2` (−283/+253) et `state:conf` (−63) ont été purgés des Kästen B02 et **décalés**. Exemple, semaine 05.10 dans `state:anwesen` : l'ancien `_5_1_0` (Kamil Nowak) est devenu `_4_1_0`, alors que le Kasten 4 du plan est toujours B02 (Andrei Popescu). Les blocs passent de 0…25 et 27 à 0…21 et 23. `state:conf2` et `state:conf` débordent aussi sur 12.10 et 23.11.
- Même décalage pour `state:psaq`, `state:rechnungzuordnung` (`05.10|6`→`|5`), `state:lnanfragen` (bi 7→6, 29→25), `state:ln_postfach` (`21.09|38`→`|31`) et `state:planungsfaelle` (`b27`→`b23`).
- `state:erinner` −14 (12.10), `state:warueck` −3, `state:lnklaerung` ~6.

**Chat.** 41 clés `chat:konv:*` des semaines 21.09, 28.09 et 05.10 ont été réécrites entre 01:07:03 et 01:08:02 ; **40 valent maintenant `null`** (une seule, `b_05-10-11-10-26_b7`, porte des messages déplacés depuis b12). Elles ont été déplacées ou vidées sous **trois plans de suppression différents** :
- B01, partie de la file de la passe buero ;
- B02 ;
- B03, passe statistiker.

Leur contenu d'avant n'est dans aucun miroir. `state:chatindex` a été réécrit à 01:08:02 (v50).

**Journal des cascades** `state:kaskade_journal` (v6726→6730) : les compteurs et horodatages de reprise ont été mis à jour, et B02 a reçu `dateien` et `dateiindex` neufs plus `fehler.tabellen` Lohnmonat. **Toutes les entrées restent ouvertes.**

## 3. Passes anschlaege/projektmanager et entscheidung_vorschlag/statistiker

Le mécanisme est le même : nouveau contexte, sessionStorage vide, reprise relancée au Shift. 1 `lohnmonate_gesperrt` avorté dans « laden » pour la première passe, 2 pour la seconde.

**Passe anschlaege (01:07:23–42).**
- Effet voulu : rechte_setzen `projektmanager` / `schreiben.anschlaege`, avec ses cloches et son Verlauf.
- Effets parasites : 9 POST `app_state` renvoyés depuis la file (« gesendet 9, offen 13 »). Seul changement de version visible : `chat:konv:b_28-09-04-10-26_b14` créé à `null` (v1, 01:07:38). Le seul `baustelle_lohnmonate_gesperrt` passé en « klick » a arrêté proprement la cascade suivante.
- Pas de dokumente, pas de fichier, pas de lot.

**Passe entscheidung_vorschlag (01:07:44–01:08:04).**
- Effet voulu : rechte_setzen `statistiker` / `schreiben.entscheidung_vorschlag`.
- Effets parasites : reprise de la cascade **VT2609-B03 Karlsruhe**.
  - Branche chat : environ 22 `chat:konv:*` créées ou vidées à 01:07:58 puis 01:08:01, et `state:chatindex` réécrit.
  - Branche dateien : **2 binaires DÉTRUITS** (KV null et bucket `null`, 01:08:02.7), photos de retour de matériel de B03 : `740739c4-9905-4dc6-ac19-27fc3efb9e27` et `37a273e3-3f21-4899-bb12-b670e580e478` (Sarah Collins).
  - Dateiindex, tables et lot speicher ne sont **pas** passés (page fermée à 01:08:03.9). `state:fileindex` et `state:material` référencent donc encore ces 2 fichiers, désormais vides.
  - La file a aussi été renvoyée (« gesendet 4, offen 18 »).

## 4. Ce qu'il faudrait rétablir, et comment (par l'app, sans SQL). RIEN DE CELA N'A ÉTÉ FAIT.

0. **Arrêter la récidive.**
   - Ne pas relancer `rueckgabe.mjs` tel quel : chaque passe rejoue une cascade ouverte et décale encore les données positionnelles.
   - Pour une passe scriptée : poser `sessionStorage["josan:kaskade:nachgeholt"]="1"` avant le chargement, ne pas presser de touche, et laisser passer `baustelle_lohnmonate_gesperrt`, qui est une lecture.
   - **Garder une copie en lecture seule de `/root/lauf4-state/p-rolle-master.json`** : son miroir (00:07Z) est la seule photo complète d'avant pour ces 28 clés `state:*` et pour `app:stammdaten`.
1. **Dokumente** : ouvrir le Papierkorb dans l'app et restaurer les 3 fiches `dok-cq6fwow`, `dok-3be2vhjklr` et `dok-25tiytqnys9`. Garder les 2 fiches B07 nées au démarrage.
2. **Adresse B02** : la ressaisir dans Stammdaten (« Willy-Brandt-Platz 17, 68161 Mannheim »).
3. **Stores purgés ou décalés** (material, finanzen, verwaltung, fuelreq, tankbelegzuordnung, statistik, fahrgemeinschaft*, unterkunft*, anwesen, ist, durchfuehrung, conf, conf2, psaq, erinner, warueck, rechnungzuordnung, lnanfragen, ln_postfach, lnklaerung, planungsfaelle) : la ressaisie écran par écran est irréaliste pour le décalage. Il n'existe aucune Sicherung KV d'avant 01:07Z. Une décision humaine est nécessaire :
   - (a) Diagnose › Datensicherung › Wiederherstellung avec une photo d'avant, s'il en existe une hors KV. Attention : la restauration rend **tout** l'état de la photo.
   - (b) Construire une photo à partir du miroir master et la restaurer par la même porte, avec la même mise en garde.
   - Les écritures postérieures à 00:07Z sur ces clés sont uniquement celles de 01:07 (version = miroir + 1), sauf `state:dokumente` et `state:kaskade_journal`.
4. **5 binaires détruits** : impossible à récupérer par l'app. Recharger les fichiers d'origine (images de campagne `vt2609-ruckgabe-*.png`) au geste de retour, ou passer par une sauvegarde de la plateforme (hors app).
5. **Chats** : contenu d'avant inconnu. On ne peut le rétablir par l'app que si une Sicherung existe ; sinon il faut accepter la perte.
6. **Cascades** : B01 à B07 restent ouvertes, alors que les Baustellen sont actives et ont des mois de paie clos. Il faut une décision humaine pour fermer ou abandonner ces intentions. Sinon chaque session qui a le droit `plan` les rejoue au premier geste (le pré-contrôle Lohnmonat les arrête quand il répond, pas quand il est coupé).
7. **Après restauration** : lever dans l'app la divergenz_marke `4bb41942-a0aa-4fa1-9690-c4fd811b054b` et refermer le Löschlauf `b188c15b-cbf1-466d-aafb-1013cf8e8ddd`, qui n'a rien supprimé.
8. Les 3 droits donnés (`schreiben.buero|lohn`, `schreiben.anschlaege|projektmanager`, `schreiben.entscheidung_vorschlag|statistiker`) sont l'effet voulu. Le diff avant.json/apres-remise.json donne exactement +3 et −0 (1878→1881).

## 5. Point non élucidé

Le journal des cascades et la table `kaskaden` montrent une écriture à **00:58:39–49Z** : reprises `alles`, B07 et B05, `kaskaden.updated_at` = 00:58:49.883. Elle coïncide avec la passe `--nur-lesen` (scratchpad `lauf/lauf-buero.lohn.json`, 00:58:35–49Z). Pourtant cette passe dit 0 écriture transmise et 64 avortées, dont 2 `lohnmonate_gesperrt`. Je n'ai trouvé dans le code ni Worker, ni keepalive, ni Service Worker (sw.js laisse passer tout ce qui n'est pas un GET et tout ce qui vient d'une autre origine) qui contournerait `context.route`. L'origine de cette écriture n'est pas établie.
