# 3e passe M6 — interrupteurs du gel 8b2c35a640 (16.11, 09:4xZ)

Méthode indépendante de CTRL (scanner AST) et de M4 (contre-m4) :
1. Littéraux « a:b » / « a.b » sur les LIGNES qui lisent la carte (read_from, schalter, *_SCHALTER, An(, lies_zeile, schreib_zeile, readFrom, karte[) dans src hors bancs → 460 chaînes ; moins inventaire v2 + VAGUES-43 + contre-m4 + carte prod 07:20Z → 112 restes, triés à la main.
2. Accès par PROPRIÉTÉ à la carte : `read_from.<x>`, `value.<x> === …`, `readFromKarte().<x>` (que les deux autres méthodes ne voient pas : pas de littéral « famille:nom »).
3. Accès par CONSTANTE `readFromKarte()[CONST]` : 24 constantes résolues → 24/24 déjà connues.

## Trouvé — absent de l'inventaire v2, de VAGUES-43, de contre-m4 ET de la carte prod
| clé | lecteur | valeur qui change le comportement | proposition M6 |
|---|---|---|---|
| `archive_auf_abruf` | `src/data/repositories/planung.js:133` (`data.value.archive_auf_abruf === true`) ; `lib/archivAbruf.js:4`, `legacy/App.jsx:1642` | **booléen `true`** (pas "an") ; absent/autre = AUS (`planung.js:62`) | À CLASSER par CTRL : POSER (V5, valeur `true` JSON, pas une chaîne) ou HORS ; attention, `|| '{"archive_auf_abruf":"an"}'` ne l'allumerait PAS |
| `verlauf_marke` | `src/lib/verlaufMarke.js:49` (`readFromKarte().verlauf_marke === "aus"`) | **interrupteur d'arrêt** : absent = marche ; `"aus"` = coupe | HORS (ne pas poser : c'est un frein, pas une fonction) |
| `verlauf_nutzung` | `src/lib/verlaufNutzung.js:25` (`read_from["verlauf_nutzung"] = "aus"`) | idem, interrupteur d'arrêt | HORS (frein) |
| `geld_sicht.<teil>` | `readFromKarte()["geld_sicht." + teil]` | clé CONSTRUITE (M4 a vu `geld_sicht.material`) | CTRL : lister toutes les valeurs de `teil` |

## Vérifié — pas des clés à allumer
- `read_from.chat/dateien/planung/verlauf/verwaltung/ln/notifications/lohn/kraftstoff/fahrgemeinschaft/unterkunft` : clés de stockage déjà dans la carte prod.
- `state:*`, `kv:*`, `tabelle:*`, `dispo:<rôle>`, `sonder.*`, `stammdaten.*`, `rechte.*`, `*.write` : clés de stockage, de droits ou de profil, pas des interrupteurs read_from.
- `dg.master-schalter`, `team.push.schalter`, `unterkunft.bedarf.geo-schalter`, `assistent.ki-schalter(-knopf)` : ancres d'écran / testids (ex. `DiagnoseView.jsx:1087 data-anker`).
- Leçon : un scanner qui cherche « famille:nom » rate les clés SANS deux-points lues par propriété (`archive_auf_abruf`, `verlauf_*`) et les valeurs non-chaîne (`true`).

## Reprise sur l'INVENTAIRE v3 (CTRL acwp) — 16.11, 09:48Z
- Mes 3 trouvailles sont dans la v3 : `archive_auf_abruf` (V5 avec fiche + `true` JSON, sinon 44 — M4 bpjg), `verlauf_marke`, `verlauf_nutzung` (HORS, freins). `geld_sicht.*` couvert (V5/HORS doku).
- Méthode 1 refaite (lignes de lecture de la carte, src hors bancs, 8b2c35a640) contre v3 + VAGUES-43 + contre-m4 + carte prod : 41 restes, tous vérifiés NON-CLÉS : droits (`*.write`, `lohn.saetze_lesen` = droit RLS, `lohnsaetze.js:156`), stockage (`app:stammdaten` = bloc kv, `kvLeseQuellen.js:112` ; `ausstand:schreiben` = verrou kv), auteurs de registre (`tables.senden`, `quellenRegister.js:273`), ancres/testids (`*.seg-*`, `*.leer`, `dg.master-schalter`, `*-schalter(-knopf)`), champs (`azk.auszahlung`), ou alias d'une clé déjà classée (`bilanz.luecke` → `smart:bilanz_luecke` via SMART_SCHALTER, déjà VAGUES-43 l.321).
- **Résultat : 0 clé nouvelle, 0 non classée** côté M6. Limite : clé lue par un lecteur au nom inédit ET sans littéral sur la ligne de lecture.
