# Audit de la VUE MITARBEITER — C2-SICHT-MA (lot interne I26, compte 2)

Écrit le 19.12.2026. Les bases auditées sont :
- la pose m : `origin/reprise/pose-1218-m` @ `cea0b203ea`, contre `origin/reprise/pose-1217-l` (173 fichiers de `src/`) ;
- les ajouts c2 : `origin/reprise/c2-integration-1219` @ `6f5dac7f27`, contre leur base commune avec la pose m, `975579de5c` (157 fichiers).

La règle contrôlée : un compte Mitarbeiter ne voit QUE lui-même. Il ne voit jamais de motif d'absence (seulement « abwesend »), jamais de ville, jamais de montant de paie.

Ce que j'ai respecté :
- aucun fichier de paie ouvert (l'outil les reconnaît par leur chemin et refuse de les lire) ;
- aucun fichier du compte 1 modifié ;
- aucune migration, aucune clé.

## Méthode

1. **Inventaire automatique** : `node scripts/c2-sicht-ma/pruefen.mjs --ref <branche> --base <base>`. Pour chaque fichier ajouté ou modifié, l'outil donne :
   - s'il est **atteint par l'app Mitarbeiter**, avec sa chaîne d'import. La fermeture des imports part de MaSchlank, MaHeute, LageMitarbeiter, MaPlan, TeamMaB1 et MaChatSchichten. App.jsx n'est jamais traversé, car il monte tout pour tous les profils ;
   - ses **gardes de profil** (`PROFILE`, `NICHT_BUERO`, refus `mitarbeiter`, `selbst`, `nurLesen`, `sichtbarFuer`, `darf…Sehen` / `darfInnen`) ;
   - ses **RPC** ;
   - les **champs sensibles** qu'il lit dans le code (motif, ville, montant ; les commentaires sont ignorés).

   Les tableaux complets sont générés par l'outil : `SICHT-MA-inventar-pose-m.md` et `SICHT-MA-inventar-c2.md`.
2. **Monde piégé** pour chaque lecteur qui accepte un compte MA (atteint par l'app MA, ou avec l'option `selbst`) :
   - m1 « Anna Selbst » : c'est le compte MA ;
   - m2 « Bruno Fremd » : un collègue malade (« Krankheit »), qui habite « Dresden » ;
   - m3 « Anna Selbst » : un **homonyme** de m1 ;
   - des montants (1234,56 ; Stundenlohn 18,75), un Antrag « krankmeldung » et une Sperre ;
   - le catalogue d'Abläufe réel, qui contient « Krankmeldung bestätigen ».
3. **RPC** : j'ai relu le corps SQL de chaque fonction `authenticated` ajoutée par la pose m ou par c2.

## Chiffres

| | pose m | c2 |
|---|---|---|
| fichiers inventoriés | 173 | 157 |
| atteints par l'app MA | 39 | 9 |
| lecteurs « selbst » (acceptent un compte MA) | 17 | 2 |
| gardés (profil) | 15 | 10 |
| hors MA | 102 | 136 |
| lecteurs passés au monde piégé | 17 innen + terrain (3 fonctions) | 4 (MaOptionen ×2, Arbeitsstand ×2, maxAlter) |
| RPC `authenticated` relues | 7 | 0 (la migration c2 `20261219503600` ne donne rien à `authenticated`) |

`--check` est vert sur les deux branches. Les 8 fichiers atteints par l'app MA qui lisent un champ `grund` ont été relus un par un. Ce sont des codes techniques, pas des motifs d'absence : la raison est écrite dans `GEPRUEFT`.

## Fuites CONFIRMÉES — compte 1 (nouvelles, prouvées par banc `it.fails`)

Banc : `src/__tests__/c2-sicht-ma/sicht-ma-innen.test.js`. Version rouge : `C2_ROUGE=1`. Résultat : 9 rouges sur 9, en UTC et à Berlin, chacun sur sa fuite.

**Cause commune.** Dans les lecteurs innen, l'option `selbst` ne filtre que les **noms** (`_innen.js:58` `namenRegel` : « Du » pour soi, aucun autre nom). Les **objets** et les **liens** de toute l'équipe sortent quand même. L'homonyme m3 sort aussi.

**Gravité commune.** **Latente.** Aujourd'hui, `ansichtenVon("mitarbeiter")` vaut `[]` et `host/innen.js:219` passe `selbst: null` : un compte MA reçoit « verweigert ». La fuite s'ouvre dès qu'un écran MA (Anträge, Plan, Tank, Material… : ce sont des onglets de l'app MA) est branché sur ces lecteurs.

| # | Lecteur · fichier:ligne | Ce qui fuit pour le compte MA (m1) | Gravité | Banc (cas) | Correctif PROPOSÉ (compte 1) |
|---|---|---|---|---|---|
| M1 | `planspiel1215/lesen/innen/antraege.js:75-82` | Chaque Antrag de l'équipe sort. L'Antrag du collègue malade apparaît comme objet « **Abwesenheit** », avec son statut, sa date et le lien `mitarbeiter:m2`. Le MA apprend donc **qui** est absent et **quand** (sans le motif). | **haute** (latente) | `attendu antraege.js` + `constat antraege.js` | Quand `profil === "mitarbeiter"`, ne garder que `a.mitarbeiterId === selbst`, ou le `zielMitarbeiterId` d'un Schichttausch qui le vise. |
| M2 | `…/innen/wochenplan.js:103`, `:115-117` | Les **Sperren** des collègues (`sperre:m2-2026-12-15`, « Gesperrt am 15.12. ») et les liens `eingeteilt_gesperrt` vers les autres sortent. Le MA voit les indisponibilités de toute l'équipe. | **haute** (latente) | `attendu wochenplan.js` | En vue MA : les Sperren de `selbst` seulement, et les liens `eingeteilt*` vers `selbst` seulement. Les comptes (`personen`, `gesperrt`) ne sont pas montrés au MA. |
| M3 | `…/innen/unterkunft.js:76-82` | Les **Belegungen** des collègues : où et quand chacun dort (`belegung:bel2` → `mitarbeiter:m2`). | moyenne (latente) | `attendu unterkunft.js` | En vue MA : ne garder que `b.maId === selbst`. `belegtInKw` n'est pas montré au MA. |
| M4 | `…/innen/verwaltung.js:74`, `:79-85` | Les **Nachweise** des collègues (avec leur date d'échéance) et l'**Austritt** d'un collègue (`austritt:m2`). | moyenne (latente) | `attendu verwaltung.js` | En vue MA : `d.mitarbeiterId === selbst` seulement. Eintritt et Austritt : aucun objet. |
| M5 | `…/innen/kraftstoff.js:121` | Les Tankanfragen des collègues (`anfrage:x2` → m2). | moyenne (latente) | `attendu kraftstoff.js` | Filtrer sur `selbst` avant d'émettre l'objet et le lien. |
| M6 | `…/innen/fahrgemeinschaft.js:76-77` | Les Fahrgemeinschaften et Vorschläge des collègues. | moyenne (latente) | `attendu fahrgemeinschaft.js` | Ne garder que celles où `selbst` est fahrer ou mitfahrer. |
| M7 | `…/innen/qm.js:101`, `:109` | Les Schulungen et Einweisungen des collègues. | moyenne (latente) | `attendu qm.js` | Filtrer sur `selbst`. |
| M8 | `…/innen/fuhrpark.js:91` | « gefahren_von » des collègues (qui conduit quel véhicule). | faible–moyenne (latente) | `attendu fuhrpark.js` | Filtrer sur `selbst`. |
| M9 | `…/innen/material.js:99`, `:131-158` | Les Ausgaben, Verluste et Rückgaben des collègues (`zuMa`). | faible–moyenne (latente) | `attendu material.js` | `zuMa` et l'objet seulement si `maId === selbst`. |

**Correctif conseillé, une seule fois.** Ajouter dans `_innen.js` une aide `nurSelbst(profil, selbst)` qui rend un filtre `(maId) => boolean` :
- bureau : toujours vrai ;
- Mitarbeiter : `maId === selbst` ;
- sans `selbst` : faux.

Chaque lecteur l'appelle **avant** de pousser l'objet et le lien. Il faut le faire avant de brancher `selbst` dans `host/innen.js` : le même ordre que RELECTURE-C1-POSE-M B3.

Ce qui est sain dans ces 9 lecteurs (banc vert, 9 cas « sain ») : aucun nom d'un autre, aucun « Krankheit », aucune ville, aucun montant. `namen` ne contient que `mitarbeiter:m1 → "Du"`.

## Fuites CONFIRMÉES — c2

**Aucune.** Les 9 fichiers c2 atteints par l'app MA (MaOptionen et sa clé, ArbeitsstandMarke, arbeitsstand.js, maxAlter.js, QuellenBand.jsx, stil.js, V2TerrainMa.jsx (relais), signalPlan.js) ne lisent aucune donnée de personne. Le banc qui le fige est `src/__tests__/c2-sicht-ma/sicht-ma-c2.test.jsx`, sur `reprise/c2-sicht-ma-c2-1219` : 4 cas verts, clés AN, avec un `q` piégé. Je n'ai donc fait **aucun correctif c2**.

## Déjà prouvé ailleurs (non refait, cité)

- `innen/mitarbeiter.js:176/197/198` : les compteurs d'équipe (`abwesendTage`, `zahlen.*`) pour un compte MA. Voir RELECTURE-PLANSPIEL B1 et RELECTURE-C1-POSE-M B3.
- `innen/baustelle.js:126-130/167/89` : les collègues de la Schicht, avec leur absence, et le compte des collègues. Voir RELECTURE-PLANSPIEL B2.
- `innen/mitarbeiter.js:158-160`, `innen/baustelle.js:207` : le **nom d'un Ablauf d'absence** (« Krankmeldung bestätigen ») à côté du nom de la personne. Voir RELECTURE-PLANSPIEL B3.
- `_schichten.js:27/48`, `wochenplan.js:69/92` : la table nom → id qui écrase les homonymes. Voir RELECTURE-PLANSPIEL B4.
- `v2/dossier/speicher.js:25` et `v2_dossier_verbotene_schluessel` : la clé `grund` n'est pas interdite. Voir RELECTURE-C1-POSE-M S1.

## Hypothèses ÉCARTÉES

1. **Carte terrain V2 de l'app MA** (`v2/ansicht/terrain/maModell.js` `nurEigenes` / `maSicht`, `maEcht.js` `ohneAbwesenheit`) : saine. La liste blanche jette les collègues, `grund`, `wohnort` et les montants. Seuls les champs Datum, Uhrzeit, Baustelle, Treffpunkt, Funktion et « wichtige Bedingung » passent. Une absence (Krankheit) d'un collègue ne retire aucune Schicht de m1, et son motif ne sort jamais. Banc : `src/__tests__/c2-sicht-ma/sicht-ma-terrain.test.js` (3 cas verts).
2. **RPC de la pose m** (`zwilling_entscheidungen_lesen`, `_speichern`, `_entscheiden`, `_verwerfen`, `zwilling_entscheidung_messen`, `_messungen_lesen`, `zwilling_buero_offen_lesen`) : saines. Toutes passent par `zwilling_regler_garde()` ou `zwilling_buero_garde()`, qui exigent `role = 'disposition'` et un profil du bureau (`20261213030000`, `zwilling_konto_profile`). Un compte `mitarbeiter` reçoit 42501. Les autres fonctions de la pose m sont `service_role` seulement.
3. **Migration c2 `20261219503600_v2_chat_ereignis`** : saine. Elle est `service_role` seulement, ses destinataires sont des profils du bureau, et le titre est fixe (le texte du chat n'est pas recopié).
4. **`innen/signale.js`**, qui sort « Krankmeldung eingegangen » : c'est le catalogue des types de signal (statique). Les `meldungen` viennent de `notificationsRepository.list(who)`, c'est-à-dire de la liste propre du compte. Une absence y est comptée sans personne (`:119`). Écarté.
5. **`innen/fuhrpark.js` qui rend « krank »** dans `werte.typ` / `werte.art` : c'est un artefact du monde piégé (le type d'un véhicule ou d'un document recopié). Il n'y a pas de motif de personne. Écarté.
6. **`innen/unterkunft.js` `titel = u.name`** : c'est le nom de la maison, pas d'une personne. Déjà écarté par RELECTURE-PLANSPIEL n° 7.
7. **`durchfuehrung/logic.js:175` `sakraGrund`** : il porte le motif consigné par l'Einsatzleitung, mais il est lu par l'écran Sakra/Präsenz (Teamleiter), pas par l'app MA. Préexistant. Écarté.
8. **`v2/anschluss/juges/richter.js:87` `abwesendAm` par nom** quand un Antrag n'a pas d'id : un homonyme absent ferait disparaître la Schicht de m1 de la carte terrain. Les Anträge réels portent `mitarbeiterId` : non prouvé, à surveiller.
9. **`maEcht.js` / `alleSchichtenVon` sans `maId` quand la clé mae est AUS** : un homonyme pourrait voir les Schichten de l'autre. C'est le comportement de toute l'app MA quand mae est AUS (Heute a `ohneHomonymSchichten`), préexistant et hors pose m. Non retenu.
10. **Écrans V2 Büro de c2** (inverse, pilot, tafel, karte, choix, fristen…) : ils sont classés « hors MA » ou « gardé », et un compte MA n'a aucune vue (`ansichtenVon("mitarbeiter") = []`). Écarté.

## Contrôles

**Bancs** (chacun seul, `--maxWorkers=1`, en `TZ=UTC` et en `TZ=Europe/Berlin` ; `grep -E 'failed|skipped|:: *$'` vide partout) :
- `src/__tests__/c2-sicht-ma/sicht-ma-innen.test.js` : 19 passed + 9 expected fail. Version rouge `C2_ROUGE=1` : 9 rouges sur 9 ;
- `src/__tests__/c2-sicht-ma/sicht-ma-terrain.test.js` : 3 passed ;
- `scripts/c2-sicht-ma/__tests__/pruefen.test.js` : 5 passed ;
- `src/__tests__/c2-sicht-ma/sicht-ma-c2.test.jsx` (branche c2) : 4 passed ;
- `src/modules/v2/__tests__/keine-paie.test.js` : 224 passed (pose m + ce lot) et 304 passed (c2 + ce lot).

**Build factice** (`VITE_SUPABASE_*` = `https://faux.supabase.co`) : 187 assets (branche 1) et 179 assets (branche c2). Le seul hôte présent est `faux.supabase.co` : 0 hôte réel.

## BESOIN COMPTE 1

1. **M1 à M9** : filtrer objets et liens sur `selbst` dans les 9 lecteurs innen (une aide dans `_innen.js`), **avant** de brancher `selbst` dans `host/innen.js`. Après chaque correctif, retirer `.fails` du cas « attendu » et le cas « constat » correspondant dans `src/__tests__/c2-sicht-ma/sicht-ma-innen.test.js`.
2. Rappel des correctifs déjà demandés : RELECTURE-PLANSPIEL B1 à B4 et RELECTURE-C1-POSE-M B3 et S1. Ils sont dans la même famille « vue MA » et ne sont pas refaits ici.

## Complément F52 — `src/modules/planspiel1215/lesen/liste.js`

Le fichier n'existe pas sur la pose m. Il arrive avec le lot P (`reprise/p-liste-1218`) et se trouve dans `origin/reprise/pose-1218-n-essai` @ `fb80c7f245`. Je l'ai audité avec la même méthode (monde piégé, compte MA, profil hors bureau sans `selbst`). Le banc est sur `reprise/c2-sicht-ma-planspiel-1219`, dans `src/__tests__/c2-sicht-ma/sicht-ma-planspiel.test.js`. Détail dans `SICHT-MA-PLANSPIEL.md`.

| # | Lecteur · fichier:ligne | Ce qui fuit | Gravité | Banc | Correctif PROPOSÉ (compte 1) |
|---|---|---|---|---|---|
| L1a | `lesen/liste.js:225` (`lesenListe`, aucune garde de profil), `:87-99` (`ablaufKw`) | L'Ablauf « Krankmeldung bestätigen » montre au compte MA « KW 51: 1 offene Frist · 1 läuft » : le motif et un compteur d'équipe. | haute (latente) | `attendu L1a liste.js` | Hors bureau : aucun compteur de dossiers ; pour un Ablauf d'absence, `nicht gelesen` (expression de `zentrale.js`). |
| L1b | `lesen/liste.js:114-130`, `:238` | Toutes les Baustellen de la firme sortent, avec leurs Schichten et leurs Std., y compris celles où le MA ne travaille pas. | moyenne (latente) | `attendu L1b liste.js` | Pour le MA : seulement ses Baustellen, par id (le nom seul confond les homonymes, même famille que B4). |

Ce qui est sain, prouvé par le cas « sain liste.js » : aucun nom d'un autre ne sort. Un profil hors bureau sans `selbst` ne reçoit aucun nom, et le MA ne reçoit que « Du ». Il n'y a ni ville ni montant.

Version rouge (`C2_ROUGE=1`) : L1a et L1b tombent, en UTC et à Berlin.
