# `fuhrpark:fuehrerschein_d2_1204` — le permis qui expire devient un fait du Netz (lien S103)

**Lot** M10 T15 (04.12.2026) · branche `m10/a-t15-1204` · migration `20261204201300_netz_d2_fuehrerschein.sql`
(`tagesbericht_netz_ereignisse_fuehrerschein()`, groupe D2 « fuehrerschein ») ; client pur : `src/lib/zwilling/drahtT15.js`
(fichier neuf, importé par aucun fichier existant à la livraison).
**État livré** ÉTEINT (clé absente).

| | AUS | AN (et `tagesbericht:netz`) |
|---|---|---|
| Groupe D2 | `[]` avant toute lecture d'état (Netz éteint : `{aus: true}`) | fait `fuehrerschein:laeuft_ab`, objet `<maId>.<AAAAMMJJ>`, fenêtre J-30..J+30 (jour de Berlin) |
| Source | rien lu | la carte de la maison `_fz_fs_karte` (pièce `typ-fuehrerschein` de `state:verwaltung.maDokumente` d'abord, `state:fuhrpark.fuehrerscheine` en repli) ; seules ces deux listes lui sont passées |
| Illisible | — | `{nicht_gelesen: true}` (source absente, cassée, d'une autre forme), jamais `[]` |
| Lien | absent du catalogue | S103 `ereignis:fuehrerschein:laeuft_ab` → Ablauf `fuehrerschein_kontrolle`, « offen » jusqu'au « Ja » de la Leitung, niveau 1 au plus |

Jumeau serveur du lien S54 (`regel:fuehrerschein_laeuft_ab`), qui reste au navigateur : S54 juge le Fahrer EINGEPLANT
(plan × attribution × permis) ; S103 ne lit que la carte des permis, comme le gardien du serveur `_fz_fs_soll`
(mêmes permis, mêmes jours, borné à J-30). Type et id SEULEMENT : jamais un nom.

## Ce qui reste à faire AVANT d'allumer (hors du périmètre du lot, demandé à l'intégration A1)
La clé RESTE AUS tant que ces accroches ne sont pas posées (sinon le fait existe mais personne ne l'appelle) :
1. `supabase/functions/netz-vorschlaege/index.ts` :
   - `import { t15Schalter, t15Gruppen, drahtKatalogT15, NETZ_EREIGNIS_GRUPPE_T15 } from "../../../src/lib/zwilling/drahtT15.js";`
   - après `const t45 = …` : `const t15 = t15Schalter(karte);` et `const gruppen = t15Gruppen(netzEreignisGruppen(…), t15);`
   - la boucle des groupes ajoutés : `g === NETZ_EREIGNIS_GRUPPE_MATERIAL || g === NETZ_EREIGNIS_GRUPPE_T15` ;
   - `vorschlaege: drahtKatalogT15(drahtKatalog(qeAn, t45), t15)`.
   Clé AUS : `t15Gruppen` et `drahtKatalogT15` rendent le MÊME objet (banc t15-draht ①) : appels et catalogue d'hier.
2. `src/modules/tagesbericht/netzVerbindungen.js` : `katalog = drahtKatalogT15(drahtKatalog(…), t15Schalter((k) => schalterAn(k) === true))`
   et `t15FristText` pour le texte du fait (sinon la Leitung ne voit pas S103 pour dire « Ja »).
3. Redéployer `netz-vorschlaege` après la migration.

**Accroches 1 et 2 POSÉES (M10-A16b, intégration 6, 04.12, décision M10 61)** : id S103 et groupe « fuehrerschein » vérifiés
libres sur toutes les branches origin/m10/* ; banc `src/__tests__/m10-t15/a16b-t15-accroches.test.js` (AUS : même catalogue,
même objet, même md5 de l'écran « Verbindungen » ; AN : S103 à la fin, « neu », texte « Führerschein gültig bis … »).
Le point 3 reste un geste de pose : **l'edge `netz-vorschlaege` doit être REDÉPLOYÉE** après les migrations, avant d'allumer.
**Décision M10 60 (un seul dossier par permis, référence S103) : PAS ENCORE FAITE** — le serveur ne propose pas S103 si un
dossier `fuehrerschein_kontrolle` ouvert porte la clé du permis (`<maId>.<AAAAMMJJ>`) comme Anlass (netzLauf, `laeuft`) ; mais
S54 (navigateur) ouvre son dossier depuis la Vorschau du Fuhrpark (`fuehrerscheinQuelle`, clé Schicht × Fahrer), pas sous la
clé du permis : le rattachement du second « Ja » demande un changement du chemin S54, à faire AVANT d'allumer la clé.

**Allumer** : `update public.app_config set value = value || '{"fuhrpark:fuehrerschein_d2_1204":"an"}'::jsonb where key = 'read_from';`
puis la Leitung répond « Ja » au lien S103 dans Tagesbericht → Verbindungen (personne ne le fait à sa place).
**Vérifier** : `select public.tagesbericht_netz_ereignisse_fuehrerschein();` (service_role, dans `begin transaction read only; … rollback;`)
rend une liste `{typ, objekt}` ; au passage suivant du Netz, des lignes S103 en niveau ≤ 1.
**Éteindre** : retirer la clé (le groupe rend `[]`, la fonction edge ne l'appelle plus, le lien quitte le catalogue).
**Inverse** : `supabase/rollback/20261204201300_netz_d2_fuehrerschein_inverse.sql` (refuse 55000 tant que la clé est « an » ; la fonction tombe, `_fz_fs_karte` reste).
**Bancs** : `src/__tests__/m10-t15/t15-draht.test.js`, `t15-fuehrerschein-d2-pglite.test.js`.

## adac_bis et le miroir (question 3 du lot T4+T5)
Mesuré par `src/__tests__/m10-t15/t15-adac-bis-spiegel-pglite.test.js` : le miroir SERVEUR (`kvs_fuhrpark_fahrzeuge`,
corps 20261105010100) écrit bien `adac`, `adac_nummer`, `adac_bis` à chaque écriture de `state:fuhrpark` **quand
`app_config.kv_spiegel.fuhrpark` = "an"** ; les lignes d'avant l'allumage viennent par le rattrapage existant
`kv_spiegel_angleichen('fuhrpark', true)` (une écriture : décision de M3). CONSTAT : ce rattrapage ne corrige PAS un
écart de colonne sur une ligne déjà présente quand le KV n'a pas changé (`kvs_fuhrpark_fahrzeuge` n'écrit que si
`daten` diffère) ; seule une écriture du KV qui change ce véhicule le referme. Le constat « jamais alimentée » vient du
second écrivain du navigateur (`tSpeichern`), qui n'envoie aucun champ ADAC. Le lien S100 ne dépend PAS de la
colonne (il lit `state:fuhrpark`). Sonde en lecture seule pour M3 : `docs/schalter/sonde-adac-bis-spiegel-1204.sql`.
