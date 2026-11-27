# RENDU — Tagesbericht · Anhänge (pièces jointes au Bericht du jour)

Branche `m3/tb-anhang` (issue de `b06fb79635`). Demande de la propriétaire : « dans le Tagesbericht on doit pouvoir uploader une pièce jointe ».
Clé NEUVE `tagesbericht:anhang`, **éteinte par défaut** (aucune migration, aucun seed ne la pose). Migration **non appliquée**.

## Ce qui a été repris de l'existant

- **Stockage de la maison** (`20261027030000_dateien_storage_bucket.sql`, `lib/dateienSpeicher.js`, `lib/dateienAnbindung.js`) : bucket PRIVÉ, policies `storage.objects` pour `authenticated` seulement, qui jugent le NOM de l'objet par des fonctions `SECURITY DEFINER` ; select / insert, **jamais de policy DELETE** ; sans schéma `storage` (PGlite, base nue) seules les fonctions naissent. Même gabarit ici. Le bucket `kv-dateien` n'accepte que du JSON (la valeur KV) : un PDF ou une photo de 10 Mo n'y entre pas → **bucket propre** `tagesbericht-anhang`.
- **Droits du module** (`tagesbericht_konto`, `tagesbericht_lesen`, Vertretung 20261125200000) : repris tels quels via `tagesbericht_anhang_konto()` = `tagesbericht_konto()` puis la clé.
- Banc PGlite : le monde `weltAufbauen` et le schéma `storage` minimal de `dat-storage-bucket-pglite.test.js`.

## Serveur — `supabase/migrations/20261127120000_tagesbericht_anhang.sql` (+ inverse `supabase/rollback/20261127120000_tagesbericht_anhang_inverse.sql`)

| Objet | Rôle |
|---|---|
| bucket `tagesbericht-anhang` | privé, `file_size_limit` 10 Mo, 7 types MIME (pdf, jpeg, png, heic, heif, docx, xlsx) |
| policy `tagesbericht_anhang_lesen` (SELECT) | `tagesbericht_anhang_lesbar(name)` : la personne (sa pièce non archivée), la leitung (pièce confirmée, non archivée) |
| policy `tagesbericht_anhang_ablegen` (INSERT) | `tagesbericht_anhang_ablegbar(name)` : la personne seule, au chemin annoncé (< 30 min, non confirmé, non archivé) |
| — | **aucune** policy UPDATE (pas d'écrasement), **aucune** policy DELETE |
| table `tagesbericht_anhaenge` | `id, tag_id → tagesbericht_tage, profil_id, datum, name, typ, groesse, pfad, erstellt_von, erstellt_am, hochgeladen_am, archiviert_am, archiviert_von` ; RLS active, aucune policy, tout révoqué (RPC seules) ; classée `betrieb` |
| `tagesbericht_anhang_anmelden(datum, name, typ, groesse)` | soi : jour enregistré, pas futur, ≤ 10 Mo, ≤ 10 / jour, type (extension ET MIME) → `{ id, pfad, bucket, … }` |
| `tagesbericht_anhang_bestaetigen(id)` | soi : l'objet existe au bucket, taille réelle relue → l'Anhang ; rejeu = même réponse |
| `tagesbericht_anhaenge_lesen(profil, von, bis)` | soi, ou la leitung pour un autre ; ≤ 62 jours ; seulement confirmées et non archivées |
| `tagesbericht_anhang_archivieren(id)` | soi seulement : `archiviert_am` ; la ligne et le fichier restent |
| internes (service_role) | `tagesbericht_anhang_an`, `_konto`, `_typ`, `_json` |

Toutes : `SECURITY DEFINER`, `search_path ''`, aucun EXECUTE pour anon. Aucune fonction existante remplacée. Paie : rien.

**Droits** = ceux du texte du jour : la personne lit et écrit ses jours ; la leitung (`sonder.vollzugriff`) lit ; la Vertretung écrit sur SON jour et ne voit jamais les pièces du titulaire ; Mitarbeiter, compte inactif, anon : rien.

## Client — clé `tagesbericht:anhang` (module ET clé)

- `schalter.js` : `ANHANG_SCHALTER`, `tagesberichtAnhangAn()`.
- `anhang.js` (règles pures : types, 10 Mo, 10 / jour, tailles lisibles), `anhangRepository.js` (anmelden → upload au bucket → bestaetigen ; URL signée 2 min ; archivieren ; magasin de démo).
- `components/AnhaengeBlock.jsx` monté par `TagEditor.jsx` dans la DERNIÈRE case (avant la barre d'enregistrement) : clé AUS → la case d'hier, mêmes octets.
  - Mein › Tag : « Datei anhängen » (input file multiple, `accept` = PDF/images/Office → le téléphone propose l'appareil photo), liste icône teintée / nom / taille / Öffnen / Entfernen, progression par fichier, refus clairs ; bouton éteint tant que le jour n'a jamais été enregistré.
  - Team › Lesen › Tag : liste en lecture, « Öffnen ».
- CSS : section « M3 · Anhänge » sous `.tb-modul[data-design]` (jetons seulement, aucun hex, ni sticky, ni z-index, ni !important ; tailles `--fs-*`, police `var(--jf)` ; l'or reste à « Speichern »).
- Fiche `docs/schalter/tagesbericht-anhang.md` ; entrée `docs/schalter/ETAT-CIBLE.json` (null).

## Bancs

- `anhang-pglite.test.js` (6) : clé AUS ; droits (soi oui, autre compte bureau / remplaçant non, leitung lit RPC et objet, Mitarbeiter et anon non) ; limites ; archivage sans DELETE ; texte et droits ; aller / retour / re-aller.
- `anhang-ansicht.test.jsx` (10) : clé AUS = mêmes octets sur tous les écrans ; clé AN : zone, bouton, accept ; gestes (envoi par `hochladen`, refus sans envoi, entfernen, öffnen, lecture) ; porte (RPC en littéral, p_*, bucket).
- Listes « migrations après la nôtre » des bancs PGlite du module complétées par `20261127120000` (et la plage de `vorrat-ruhe-pglite` étendue au 27.11).
- Corrigé au passage (rouge déjà sur `b06fb79635`) : `design3b-ecrans` ③ refusait le `9rem` du hotfix Wochenvorrat ; la valeur passe par une variable locale, rendu identique (train13 : remplacée par la forme de train12, `calc(var(--tbd-s6) * 4.5)`, jeton seul).

## Captures — `docs/tagesbericht/captures-anhang/` (démo de la maison, 1440 et 390)

`mein-tag-aus-*` / `lesen-tag-aus-*` (clé AUS), `mein-tag-nicht-gespeichert-*` (jour pas encore enregistré), `mein-tag-leer-*` (vide), `mein-tag-senden-*` (progression), `mein-tag-anhaenge-*` (3 pièces + 2 refus : trop gros, type), `lesen-tag-*` (Team › Lesen › Tag, pièces **simulées** dans la démo), et `*-zone-*` (la zone seule). La démo ne parle pas au Storage : l'envoi y est simulé en mémoire (même porte, mêmes refus).

## Reste à faire pour la pose (dans l'ordre)

1. Migration `20261127120000_tagesbericht_anhang.sql` sur **staging** ; vérifier le bucket privé et les deux policies.
2. **Essai** sur staging, clé `an` : PDF, photo du téléphone (HEIC/JPG), DOCX ; ouvrir en leitung ; refus 11 Mo / .exe ; un compte bureau ne voit pas les pièces d'un autre.
3. Migration en **prod**, code en prod.
4. **Clé** `tagesbericht:anhang` = `an` (et ETAT-CIBLE dans le même train).

Ouvert (lot à part) : la purge Aufbewahrung ne connaît pas les pièces jointes (une purge réelle d'un jour qui en porte s'arrête, 23503 — rien d'orphelin) ; l'Auskunft Art. 15 ne les liste pas encore.
