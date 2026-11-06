# Kit de pose — 20261106140200 (anrufen-glocke), train 22

Branche `coord/glocke-pose`, partie de `03af31c40` (tour 2, ACCEPTÉ). Préparé le 06.11.2026 ; **rien n'a été posé**, aucune base n'a été ouverte.

Fichiers :
- `kontrolle.json` : 5 requêtes nommées, en LECTURE SEULE, qui rendent des nombres, des booléens et des empreintes seulement.
- `rollback.sql` : les trois définitions d'avant, recopiées mot pour mot.
- Banc : `src/__tests__/anrufen/glocke-pose-kit-pglite.test.js` (PGlite, toutes les migrations du dépôt).

## 0. ⚠ BLOQUANT : conflit avec droits-fuites (20261106120500)

`20261106120500_droits_fuites_b2_verwaltung_medizin.sql` (origin/coord/droits-fuites, `be5a085fb`, ⑩ l.897) redéfinit AUSSI `public.glocke_meldungen`, pour y poser le masque médical : `and not (public.glocke_ist_stueck(…) and public.glocke_med_verdeckt(…))`.

Or 140200 redéfinit la même fonction en partant de 20261026230400, qui n'a pas ce masque.
- **Pose dans l'ordre des numéros (120500 puis 140200) :** 140200 EFFACE le masque médical. Les cloches « dok-ablauf » d'une pièce cachée redeviennent lisibles par tous les profils. C'est une fuite de droits, l'exact objet de droits-fuites.
- **Retour arrière de droits-fuites** (il rejoue glocke_meldungen de 20261026230400) : il effacerait m6 d'anrufen. C'est mineur : une clé, pas un numéro.

Aucune autre fonction n'est partagée. Contrôlé sur toutes les branches `coord/*` : seuls 120500 et 140200 touchent glocke_senden, glocke_uebernehmen, glocke_meldungen ou eigene_mitarbeiter_id.

**Tant que ce point n'est pas tranché : NE PAS poser 140200 sur une base où 120500 est posé.** La voie proposée est au §6.

## 1. Ordre

1. **Staging**, avant tout client :
   1. k1 à k5 « avant ». k1 doit rendre les empreintes AVANT (§3). Un écart veut dire que le serveur n'est pas celui du dépôt : ARRÊT.
   2. Pose de `supabase/migrations/20261106140200_anrufen_glocke_melder_vom_server.sql`.
   3. Vérification : k1 rend les empreintes APRÈS, et `search_path=""` ; k2 est identique à l'avant ; k3 et k4 sont inchangés (la migration n'écrit aucune donnée).
   4. **Rejeu** du même fichier : k1 est identique (idempotent, joué au banc ②).
   5. Gel du staging : personne n'ouvre l'app. La vérification se fait par les requêtes seulement.
2. **Prod** : les mêmes étapes 1.1 à 1.4.
3. **Client anrufen-glocke** (03af31c40, ou 935734250 si le tour 3 est accepté) : SEULEMENT APRÈS la pose en prod.
4. Le lendemain : k5. Les Meldungen de 24 h portent `mit_melder` ≤ `meldungen_24h`, et `mit_anrufen` = 0.

## 2. Requêtes de contrôle (`kontrolle.json`)

| Nom | Rend | Attendu |
|---|---|---|
| k1_fonctions | proname, md5(prosrc), proconfig, prosecdef des 3 fonctions | AVANT puis APRÈS (§3), `prosecdef` vrai |
| k2_droits | 5 booléens `has_function_privilege` | `senden_anon` faux, `senden_auth` vrai, `uebernehmen_auth` faux, `meldungen_anon` faux, `meldungen_auth` vrai ; identiques avant et après |
| k3_table | lignes de `notifications` avec `anrufen` / `anrufen_ma` / hors des 3 types / sans fiche ; nombre de Meldungen | inchangé par la pose. Un `mit_anrufen_ma` > 0 AVANT la pose = des lignes forgées sous l'ancienne porte : la migration ne les nettoie pas (banc ⑤). À signaler avant de poser le client |
| k4_kv | entrées de `state:notifv2` avec `anrufen` / `anrufen_ma` | 0 / 0 |
| k5_seit_pose | Meldungen de 24 h, avec Melder, avec `anrufen` | `mit_anrufen` = 0 |

## 3. Empreintes (md5 de `prosrc`, chaîne des migrations du dépôt, sans droits-fuites)

| Fonction | AVANT | APRÈS |
|---|---|---|
| glocke_meldungen | `372aad6757ffabfdd93c13dda76f5158` | `279bae54ac5da2b0ecf0c0d3a731575b` |
| glocke_senden | `d7331cbcd90754cfec27c3b869508e11` | `7e74bd8714a196fb02ca4da190f47878` |
| glocke_uebernehmen | `79be6925db6cf1626f264d137243f72f` | `9bd401ab0ac15de6c88d9ba56443c77d` |

Si 120500 est posé, l'AVANT de glocke_meldungen est celui de droits-fuites (§0).

## 4. Le client de prod (0da52d588) si la migration est posée avant lui

0da52d588 contient la partie A (`a569f7168` en est un ancêtre), pas la partie B. Ses migrations sont celles de 03af31c40, moins 140200.
- **Il n'envoie ni `anrufen` ni `anrufen_ma`** (partie A, `maMeldung.js`) : le retrait du payload ne lui retire rien.
- **Il ne lit `anrufen_ma` nulle part** : aucune occurrence dans `src/` hors bancs à 0da52d588. Seul `SchichtDetail.jsx:359` appelle (`anrufHref(k.tel)`), et sur ses propres données.
- **`zeileAlsMeldung`** (repository.js:1186 à 0da52d588) étale `daten` : l'avis d'une Dispo porte alors `anrufen_ma` à plat. Aucun écran ne le lit ni ne l'affiche. C'est une clé de fiche, pas un numéro. Si une recopie le portait un jour dans `state:notifv2`, la nouvelle `glocke_uebernehmen` ne le reprend pas, et le nouveau client ignore tout champ à plat (Symbol seulement).
- **Session MA** : `glocke_meldungen` lui rend `daten` sans `anrufen` ni `anrufen_ma`. Rien ne change pour elle.
- **Signatures, droits et forme des réponses inchangés** (`create or replace`, banc ③ et banc serveur du lot).

Conclusion : la pose avant le client est **sans effet visible** pour le client de prod. C'est l'ordre voulu.

## 5. Retour arrière

- **Client anrufen-glocke déjà en ligne :** retirer D'ABORD le client, PUIS jouer `rollback.sql`. Dans l'ordre inverse, l'ancienne `glocke_senden` recopie un `anrufen_ma` forgé, et le client en ligne le croit.
- **Client encore à 0da52d588 :** `rollback.sql` seul est sans risque, puisque ce client ne lit pas `anrufen_ma`.
- **Après :** k1 rend les empreintes AVANT, et k2 est identique (banc ④). Une nouvelle pose redonne APRÈS.
- **Si droits-fuites est posé :** la partie glocke_meldungen de `rollback.sql` doit être celle de 120500, PAS celle de 20261026230400 (§0).

## 6. Voie proposée pour le §0 (à trancher par le coordinateur)

Une migration de composition `20261106140300_glocke_meldungen_zwei_masken.sql`, posée APRÈS 120500 et 140200. Elle redéfinit `glocke_meldungen` avec les DEUX règles :
- le masque médical ⑩ de droits-fuites ;
- `daten` sans `anrufen`/`anrufen_ma` pour un profil non bureau (m6).

Elle aurait son banc PGlite sur un arbre qui porte les deux lots, et le `rollback.sql` d'anrufen reprendrait glocke_meldungen de 120500. 140200 ne bouge pas : il est accepté.

Autre voie possible, sans nouveau fichier : poser 140200 AVANT 120500. Cela sort de l'ordre des numéros, et m6 est alors perdu (mineur).
