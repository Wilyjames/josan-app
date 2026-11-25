# Tagesbericht · D3 — contrat PROVISOIRE de la Vertretung (écrans de D)

Écrit par TB-3 (étape D3, client seul, AUCUNE migration) pendant que M8.ctrl écrit le serveur D1
(`20261125200000_tagesbericht_vertretung`) et la logique D2 (`traegerAm`). **Le contrat qui fait foi sera
`docs/tagesbericht/VERTRAG-STUFE-A.md` §D**, publié par M8.ctrl ; ce document dit seulement ce que les écrans
de D3 lisent et écrivent, pour que le branchement soit un travail de câblage et non de forme.

Sources : concept v7 §4 « D », T3 §2–§4 (`concept/T3-fonctions-vivantes.md`), maquettes `t9/2-vertretung.html` et
`t9/5-admin-stamm.html`, décisions TB.2 (délégation) : au retour le titulaire lit **seulement** l'Übergabe et la
Rückgabe-Notiz ; un remplaçant non appelé peut écrire (bloc replié) ; fonction partagée possible (Q6), « zu vertreten »
seulement si **tous** les titulaires sont absents ; échéance week-end/férié → Werktag précédent (D5, pas ici).

## 0. Où ça vit

| Fichier | Rôle |
|---|---|
| `src/modules/tagesbericht/vertretungQuelle.js` | **L'adaptateur** : la seule porte des écrans. Démo aujourd'hui ; hors démo, **aucune RPC** (rend `{ fehler, code:null, nichtAngeschlossen:true }`, les écrans se taisent). Listes blanches `meineProjizieren` / `planProjizieren`. |
| `src/modules/tagesbericht/vertretungDemo.js` | La démo D3 (données inventées) et `traegerEntwurf`, **jumelle provisoire** de `traegerAm` (D2). |
| `src/modules/tagesbericht/vertretungHooks.js` | TanStack Query (`["tagesbericht","vertretung",…]`). |
| `components/MeineVertretung.jsx`, `components/Vertretungsplan.jsx` | Les écrans, sous `tagesbericht:vertretung` (+ `tagesbericht:modul`). |

Branchement (M8.ctrl) : remplir `VERTRETUNG_RPC` (noms en littéral), appeler `supabase.rpc` dans `vertretungQuelle.js`
(la fonction `quelle()`), garder les projections ; remplacer `traegerEntwurf` par `traegerAm` dans la démo.

## 1. La règle du porteur (une règle, une fois)

Pour une fonction `f` et un jour ouvré `d` (lun–ven, sans férié RP) :
1. titulaire(s) `haupt` en vigueur, **actifs** et **présents** → `gehalten` (une fonction partagée reste tenue tant qu'un titulaire est là) ;
2. sinon le remplaçant `vertretung` de plus petit `rang`, en vigueur, actif, présent, sans « Kann nicht » ce jour → `vertreten` ;
3. sinon `ungedeckt`.

« Absent » = une **fenêtre** couvre `d`, ou le statut du jour est `urlaub|krank|frei` (rattrapage Stufe A). Un compte inactif compte absent.
Le statut ne sort **jamais** d'une RPC lue par un compte bureau.

## 2. Formes JSON

### 2.1 `MeineVertretung` — RPC proposée `tagesbericht_vertretung_meine(p_von date, p_bis date)` (soi seul ; ≤ 92 jours)
```json
{
  "von": "2026-11-25", "bis": "2026-12-23", "heute": "2026-11-25",
  "tage": [ { "datum": "2026-11-25",
              "funktionen": [ { "funktion_id": "…", "name": "Abrechnung", "rolle": "zu_vertreten", "rang": 1 } ] } ],
  "fenster": [ { "id": "…", "von": "2026-12-08", "bis": "2026-12-08", "version": 1,
                 "vertretung": [ { "funktion_id": "…", "name": "Disposition", "traeger_name": null, "rang": null, "ungedeckt": true } ] } ],
  "uebergaben": [ { "id": "…", "funktion_id": "…", "name": "Abrechnung", "ab": "2026-11-25", "bis": "2026-11-26",
                    "von_name": "Ben Bauer", "notiz": "…", "offene_punkte": [ { "text": "…" } ] } ],
  "rueckgaben": [ { "id": "…", "funktion_id": "…", "name": "Disposition", "fenster_id": "…", "von_name": "Ben Bauer", "notiz": "…", "am": "…" } ]
}
```
- `tage` : seulement les jours ouvrés où la personne a une affectation `vertretung` en vigueur (hors fonctions dont elle est titulaire) **et n'est pas absente elle-même**.
  `rolle` ∈ `zu_vertreten` (elle est le porteur effectif), `nicht_dran` (rang non appelé : titulaire présent ou rang plus petit présent — **même forme dans les deux cas**, rien ne dit lequel), `abgemeldet` (elle a dit « Kann nicht vertreten »).
- `fenster` : **ses** fenêtres (fin ≥ heute − 30 j), et pour chacune de **ses** fonctions de titulaire, qui la porte au premier jour ouvré à venir : `traeger_name` (nom d'affichage, jamais un id), `rang` (null = co-titulaire), `ungedeckt`.
- `uebergaben` : celles dont elle est le porteur effectif au premier jour (≥ heute) de la période. `von_name` = nom, jamais `von_profil`.
- `rueckgaben` : pour ses fenêtres passées, la Rückgabe-Notiz **seule** (jamais les entrées du rapport du remplaçant).
- **INTERDIT** dans cette forme (liste blanche côté client, banc ④/⑤) : tout statut (`urlaub`, `krank`, `frei`…), `quelle`, date de pose (`erstellt_am`), tout id de titulaire ou d'autre personne, tout motif.

### 2.2 `Vertretungsplan` — RPC proposée `tagesbericht_vertretungsplan(p_von date, p_bis date)` (leitung = `sonder.vollzugriff` via `tagesbericht_konto()` ; ≤ 92 jours)
```json
{
  "von": "2026-11-23", "bis": "2026-12-04", "heute": "2026-11-25",
  "tage": ["2026-11-23", "…"],
  "funktionen": [ { "funktion_id": "…", "name": "Disposition", "geteilt": true,
                    "zellen": [ { "datum": "2026-11-23", "art": "gehalten", "traeger": [ { "profil_id": "…", "email": "…", "rang": null } ] } ] } ],
  "last": [ { "profil_id": "…", "email": "…", "max": 2, "je_tag": [ { "datum": "2026-11-23", "anzahl": 1 } ] } ],
  "fenster": [ { "id": "…", "profil_id": "…", "email": "…", "von": "…", "bis": null, "quelle": "leitung", "version": 1 } ],
  "hinweise": [ { "art": "ungedeckt", "funktion_id": "…", "name": "Abrechnung", "datum": "…" },
                { "art": "ohne_inhaber", "funktion_id": "…", "name": "…", "datum": "…" },
                { "art": "ohne_ende", "profil_id": "…", "email": "…", "datum": "…" } ]
}
```
- `art` ∈ `gehalten | vertreten | ungedeckt` ; `last.anzahl` = nombre de fonctions portées ce jour (titulaire présent ou porteur effectif) — **un nombre, jamais une note** (arbitrage v7 §5 « charge par personne seulement au Vertretungsplan »).
- `quelle` (`selbst | leitung`) est lisible par la leitung seule (T3 §3). Jamais un statut du jour : la GF lit le motif ailleurs.
- Les noms : le client les tire de la liste des comptes (`namen`, comme le reste de l'équipe), à défaut de l'adresse.

### 2.3 Écrire une fenêtre — RPC proposée `tagesbericht_fenster_schreiben(p_fenster jsonb, p_version int)` → `{ "id", "version" }`
`p_fenster` = `{ id?, profil_id?, von, bis }` — **aucune autre clé** (un `grund`, `status`, `quelle`, `motiv`… → 22023). `bis` null = Ende offen.

| Refus | Code | Message (démo, mot pour mot) |
|---|---|---|
| clé hors `id/profil_id/von/bis` | 22023 | Eingabe ungültig — nur Von und Bis, ohne Grund |
| date invalide | 22023 | Datum ungültig |
| `bis < von` | 22023 | Bis liegt vor Von |
| plus de 400 jours | 22023 | Höchstens 400 Tage |
| soi : `von` < heute | 22023 | Abwesenheit ab heute eintragen |
| leitung pour un autre : `von` < heute − 7 | 22023 | Rückwirkend höchstens 7 Tage |
| chevauche une autre fenêtre de la même personne | 22023 | Überschneidet sich mit einer eingetragenen Abwesenheit |
| compte bureau pour un autre | 42501 | Nur die eigene Abwesenheit — für andere trägt die Leitung ein |
| personne inactive / fenêtre d'un autre | 42501 | Keine Berechtigung |
| fenêtre inconnue | 22023 | Abwesenheit nicht gefunden |
| version dépassée | 40001 | Ein anderes Gerät war schneller — bitte neu laden |

`quelle` est posée par le serveur : `selbst` si la personne pose pour elle, `leitung` sinon. La fenêtre ne remplit **pas** le statut du jour.

### 2.4 « Kann nicht vertreten » — RPC proposée `tagesbericht_kann_nicht(p_funktion_id text, p_datum date, p_zurueck boolean default false)` → `{ "ok": true }`
Sans motif. Seulement le porteur effectif, pour aujourd'hui ou un jour à venir (≤ 90 j). Idempotent. `p_zurueck` = « Doch vertreten ».
Refus : pas porteur ce jour → 22023 « Du vertrittst diese Funktion an diesem Tag nicht » ; passé → 22023 « Nur für heute oder einen kommenden Tag ».

### 2.5 Clé
`read_from["tagesbericht:vertretung"] = "an"`, effective seulement avec `tagesbericht:modul = "an"`. Absente = AUS : aucun écran D3 monté,
aucun hook D3 appelé, « Mein Tagesbericht » et « Tagesberichte · Team » identiques (bancs `d3-vertretung-schirme`).
L'entrée `ETAT-CIBLE.json` vient **avec la migration D1** (le banc T12 exige qu'ETAT-CIBLE couvre exactement les clés lues par une migration :
l'ajouter avant D1 le casserait). Fiche : `docs/schalter/tagesbericht-vertretung.md`.

## 3. Ce que D3 ne fait pas (reste à faire)
- Écrire une Übergabe / la quittancer / écrire la Rückgabe (D4) ; Fristen (D5) ; pont Abwesenheit (D6 : supprimé, P6 NON).
- `themenAmTag` v2 et `vertretung_aktiv` v2 (D2) : tant qu'ils ne sont pas là, TagEditor n'ouvre les tâches de la fonction que les jours
  de statut du titulaire (Stufe A) ; le bloc « Funktion zu vertreten » liste les tâches de la fonction en attendant.
- Rangs dans le référentiel (StammEditor, op `zuordnung` + `rang`) : avec D1.
