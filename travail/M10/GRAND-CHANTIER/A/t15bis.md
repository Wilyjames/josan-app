# T15-bis — les signaux du plan lus au serveur (M40-T15B, mission 7 de M10, décisions 59–61)

**Branche** : `m10/a-t15bis-1204` @c6b6d1235d. Partie de la tête de l'intégration 6 @defc9fe5ae. Auteur M40-T15B. Aucune PR, aucun force-push, rien posé (ni staging ni prod).

**Statut** : **livré en partie (1 règle sur 8), comme D14 le prévoit.**

| Règle | État |
|---|---|
| socle | **fait** @fb6049367d, 438b5a7719, be0f1aeb97 ; bancs ci-dessous |
| S22 schicht_problem + lien S104 | **fait** @fb6049367d (fait serveur), @f55b8b5172 (lien) ; bancs ci-dessous |
| S57, S90, S70, S80, S15 | **reste** : sous AUS = hier (rien n'est écrit pour elles) |
| S16, S26 | **rien écrit** (D14) : questions 1 et 2 |

 Les 7 autres règles ne sont pas faites dans cette fenêtre ; le plan pour la suite est au §5. Tout ce qui est livré est vert en UTC et en Berlin.

## 1. Ce qui est livré

- **Migration `20261204202100_netz_signale_server_plan.sql`** : une seule, minute 21 (21 % 15 = 6).
  - **Aides pures** (IMMUTABLE, service_role seul). Elles refont les lectures du navigateur à l'identique :
    - `netz_plan_js_wahr` : la vérité de JS ;
    - `netz_plan_js_text` : `String(x)` ;
    - `netz_plan_js_trim` et `netz_plan_js_clean` : la classe `\s` de JS, espaces Unicode compris ;
    - `netz_plan_fnv1a` : l'empreinte de `schichtId.js`, sur les unités UTF-16 ;
    - `netz_plan_sid` : `sidFuer` ;
    - `netz_plan_schicht_problem(woche)` : `problemSchichten(unpackWeek(woche))`.
  - **`netz_plan_server_fakten(date)`** : lit la semaine du jour du Tagesbericht (lundi de Berlin), telle que `plan_woche_lesen` la rend. Elle produit le fait `plan:schicht_problem` avec pour objet le sid de la Schicht.
  - **`netz_plan_d2_baustelle(jsonb, date)`** : la réponse D2 « Baustelle abgeschlossen » d'hier, mêmes lignes.
  - **Le groupe « plan » EXISTANT, `tagesbericht_netz_ereignisse_plan()`** (20261128900800), que l'edge appelle déjà à chaque passage :
    - corps en vigueur à l'octet, plus **3 lignes « -- lot T15-bis »** en tête ;
    - clé absente : le corps d'hier s'exécute et le plan n'est pas lu ;
    - clé AN : la réponse D2 d'hier, plus les faits du plan.
    - **L'edge n'est pas touchée, aucun redéploiement n'est nécessaire.**
  - Lecture seule : `plan_wochen`, `plan_bloecke`, `schichten.roh`. Aucune ligne de personne (`schicht_zeilen`), aucune donnée de paie, aucun nom. 0 écriture, 0 DELETE.
  - **Garde-fou qui a servi** : mon premier jet créait une fonction de groupe NEUVE du même nom que le groupe « plan » de 20261128900800, ce qui l'aurait écrasée. Le banc ⓪ et le manifeste (empreinte live non nulle) l'ont attrapé avant tout commit. D'où la redéfinition à l'octet ci-dessus.
- **Inverse `supabase/rollback/20261204202100_netz_signale_server_plan_inverse.sql`** :
  - refuse avec 55000 tant que la clé est AN ;
  - sinon, rend au groupe « plan » le corps de 20261128900800 à l'octet, réémet les droits à l'identique, puis supprime les 9 fonctions neuves ;
  - il est rejouable.
- **Lien S104** (`src/lib/zwilling/drahtT15bis.js`, module pur, fichier neuf, importé par aucun fichier de l'app) :
  - `ereignis:plan:schicht_problem` → Ablauf `problem_baustelle`, « startet », jumeau serveur de S22 ;
  - accroches `t15bisSchalter`, `drahtKatalogT15bis`, `t15bisDraht` : avec la clé AUS, elles rendent le même objet.
- **Autres fichiers** :
  - fiche `docs/schalter/netz-signale-server-plan-1204.md` ;
  - entrée dans `ETAT-CIBLE.json` ;
  - manifeste `ausstehend` 202100 (0 écart, 3022 acceptés) ;
  - `vertretung-pglite` : + 202100 dans la liste, ajout trié.

## 2. Clé et ordre d'allumage

Clé `read_from["netz:signale_server_plan_1204"]`, livrée **AUS** (absente). Seul `"an"` allume.

1. Poser 20261204202100 : sans effet tant que la clé est absente.
2. `tagesbericht:netz` AN.
3. Accroches du lien S104 (une ligne chacune, sur le modèle des accroches S103 d'A16b, décision 61) :
   - edge `netz-vorschlaege` l.96 : `drahtKatalogT15bis(drahtKatalogT15(…), t15bisSchalter(karte))`, **à redéployer** ;
   - `netzVerbindungen.js` (catalogue + « neu ») ;
   - `netzVorschlaege.js` (`t15bisDraht` pour le texte).
   C'est un écran : **porte visuelle** (D9) avec ces accroches.
4. `netz:signale_server_plan_1204` AN, après le GO M3, puis le « Ja » de la Leitung à S104.

**Tant que le point 3 manque, la clé RESTE AUS.**

## 3. Bancs (`--maxWorkers=1`, PGlite sous `flock /tmp/banc.lock`)

| Banc | UTC | Europe/Berlin |
|---|---|---|
| `src/__tests__/m10-t15bis/` (plan pglite 9 + draht 7) | 16/16 | 16/16 |
| T15 + a16b-t15-accroches (`src/__tests__/m10-t15/`) | 36/36 | 36/36 |
| t12-etat-cible | 6/6 | 6/6 |
| netz-d2-gruppen (le groupe « plan » d'hier) | 9/9 | 9/9 |
| netz-draht-qe (lib + écran), netz-vorschlaege (client + folgen-client) | 41/41 | 41/41 |
| netz-vorschlaege-folgen pglite / folgen-57 / rechte | 23 / 3 / 5 | 23 / 3 / 5 |
| vertretung-pglite (+ 202100 dans la liste) | 24/24 | 24/24 |
| manifeste `vergleich` | 0 écart (3022 acceptés) | — |
| `npx vite build` | 140 | 140 |
| eslint (fichiers changés) | 0 | — |

Le banc `t15bis-plan-pglite` (9 cas) contient :
- ⓪ **Rouge avant** : sans la migration, les aides n'existent pas (42883), et la clé AN ne donne aucun fait du plan.
- ⓪ **AUS = hier à l'octet** :
  - le md5 de toutes les autres fonctions, de `app_state` et de `app_config` est le même dans le monde SANS la migration et dans le monde AVEC ;
  - le groupe « plan », lignes T15-bis retirées, est égal au corps d'hier ;
  - ses droits, son option `search_path`, sa volatilité et SECURITY DEFINER sont égaux.
  - Le seul champ retiré de l'empreinte est `state:eventlog_stand.stand`, l'heure de construction du monde.
- ① **AUS, rien n'est lu** : clé absente, « aus » ou « AN », le groupe rend la même chose même quand `plan_wochen` est retirée. La réponse D2 « Baustelle abgeschlossen » est la même, clé T15-bis AN ou non.
- ② **Égalité serveur = navigateur sur des semaines ÉCRITES par `plan_woche_schreiben`** (le chemin réel) et relues par `plan_woche_lesen` → `unpackWeek` → `problemSchichten`, sid compris :
  - 15 Schichten « Problem » ;
  - espaces, NBSP, marque `geplant`, sid entouré d'espaces, pont FNV, sid illisible pour le Netz ;
  - semaine du jour de Berlin aux bords : dimanche et lundi, passage à l'heure d'hiver (25.10.2026) et d'été (28.03.2027), fin d'année (KW 53, 31.12, 03.01, 04.01) ;
  - un lundi sans semaine donne [].
- ③ **Égalité sur 400 semaines compactes tirées au sort** (graine fixe) : statut non textuel, tableaux, objets, marques, sids non textuels, tag non textuel ou absent, caractères hors du plan de base, jours au-delà du 7e.
- ④ **Lecture seule** : un passage clé AN ne change ni `app_state`, ni `app_config`, ni le plan.
- ⑤ **Droits** : 42501 pour tout compte connecté sur chaque fonction neuve et sur le groupe ; service_role seul ; `search_path ''`.
- ⑥ **Inverse** : 55000 sous la clé AN ; une fois la clé éteinte, il rend toutes les fonctions du monde SANS la migration, groupe « plan » à l'octet compris ; il est rejouable ; l'aller-retour redonne les mêmes définitions.

Hors de ce banc :
- Manifeste `vergleich` : 0 écart (3022 acceptés).
- `npx vite build` : 140 assets en UTC et en Berlin.
- eslint : 0. Aucun lookbehind dans src.
- Aucun fichier intouchable touché. Aucune edge touchée. Aucun écran touché : pas de porte visuelle pour ce lot, elle viendra avec les accroches de S104.

## 4. Décision 60 (un seul dossier par permis, S54/S103) — NON faite, proposée à M3

- Le dossier naît du « Ja » de la Leitung sur une proposition, par le chemin `netzVorschlaege.js` → edge → `tagesbericht_netz_vorschlaege_schreiben`.
- S103 nomme le permis `<maId>.<AAAAMMJJ>`. S54 est une règle de la file du navigateur (`regel:fuehrerschein_laeuft_ab`) dont la clé vient de la source `fuehrerscheinLaeuftAb`.
- Réunir les deux demande la même clé d'objet du permis à l'ouverture du dossier : le second « Ja » se rattache au dossier ouvert. Cela se fait dans `netzVorschlaege.js` et dans le chemin d'écriture des propositions, deux fichiers que les accroches S103 d'A16b viennent de toucher dans l'intégration 6 (décision 61).
- Selon la règle de la mission (« si elle ne touche pas un fichier d'un autre poste ; sinon, propose le diff à M3 »), **je ne l'ai pas faite**.
- **Je n'ai pas non plus écrit le diff** dans cette fenêtre : le temps est allé au socle et à S22. C'est la question 3.

## 5. Ce qui reste (7 règles) — plan pour la suite

Chaque règle se fait comme S22 :
- une fonction pure qui refait le juge JS à l'identique ;
- une ligne dans `netz_plan_server_fakten` sous la même clé ;
- un lien S1xx dans `drahtT15bis.js` ;
- un banc d'égalité sur des semaines réelles et tirées au sort.

| Règle | Juge JS à refaire | Ce que le serveur lit en plus | Difficulté |
|---|---|---|---|
| S57 fahrzeug_bedarf | `fuhrpark/planBedarf.js` | `state:fuhrpark` (attributions, permis) | moyenne |
| S90 unterkunft_fehlt | `unterkunft/menue.js` (distance) | tables unterkunft | moyenne |
| S70 fahrt_nach_planaenderung | `fahrgemeinschaft/menue.js` (`fgAktualitaet`) | tables fahrgemeinschaft | moyenne |
| S80 material_nicht_bereit | `material/nichterhalten.js` + besoin × stock, 3 textes par état | `state:material` | haute |
| S15 pflicht_vor_einsatz | `lib/pflichten/deckung.js` | dokumente, qualis, Stamm (champs non-paie) | haute |
| S16 ma_nicht_planbar | `verwaltung/radarSchale.js` | Stamm : il porte aussi la paie | à décider (question 1) |
| S26 kontrolle_offen | `smart/qmQuellen.js` (sort un nombre) | — | à décider (question 2) |

Une limite vaut pour toutes : `T15_NICHT_PORTIERT` dit que « le réseau appelle les juges, il ne les réécrit pas ». La décision 59 lève cette règle pour ces liens. La garde qui la remplace est le banc d'égalité, qui rougit dès que le juge JS change sans son jumeau SQL.

## 6. Écarts

1. **Semaine lue** (D14, provisoire, M10 confirmera) : le serveur n'a pas de « semaine ouverte ». Il lit la semaine du jour du Tagesbericht (lundi de Berlin). Toutes les semaines de ce lundi sont lues ; un lundi sans semaine donne []. Le banc compare au navigateur quand la semaine ouverte est la semaine du jour. Une autre semaine ouverte dans le navigateur reste un affichage du navigateur seulement.
2. **Clé du fait** : le navigateur nomme le fait S22 par le titre du Kasten (`schicht_problem:<titre normalisé>`, via `objektSchluessel`, car `blockDays` ne porte pas de sid). Le serveur le nomme par le sid de la Schicht, plus précis : deux Schichten d'un même Kasten font deux faits. L'égalité est prouvée sur l'ensemble des Schichten (bloc, jour, sid).
3. **Sid illisible pour le Netz** (hors `^[A-Za-z0-9_.-]{1,71}$`, par exemple « s1 kaputt ») : il n'est pas rendu, comme pour S103.
4. **Deux juges** : le juge SQL refait le juge JS (décision 59). La garde est le banc d'égalité.

## 7. Questions

1. **M3** (D14 : rien n'est écrit pour S16) : S16 lit le Stamm, qui porte aussi la paie. Une lecture serveur limitée aux champs non-paie suivants est-elle acceptée ? Liste relevée dans `radarSchale.js` → `nichtPlanbar` → `maPlanbarRoh` (`verwaltung/logic.js` l.271–352, l.443–471) ; aucun code n'est écrit :
   - Stamm (`stammdaten`) : `mitarbeiter[].id` ; `mitarbeiter[].funktionen` (repli quand `maFunktionen` ne nomme pas la personne) ; `dokumentRegel` (réglage des pièces). `mitarbeiter[].name` est rendu par le juge, mais le fait n'en a pas besoin : il ne serait pas lu.
   - `state:verwaltung` (pas le Stamm) : `maDokumente` (mitarbeiterId, deletedAt, type, dates, contrôle), `dokumentTypen`, `maFunktionen`.
   - Les pièces médicales sont déjà jugées au serveur (`medizinUrteil.js`, droits-fuites B2). Le juge JS a deux autres chemins (lecture tombée, pièces masquées) qu'il faudrait refaire à l'identique.
2. **M10 et M3** (D14 : rien n'est écrit pour S26) : S26 sort un nombre sans objet. Faut-il un objet, par exemple la version du contrôle, ou laisser S26 au navigateur ?
3. **M3** : décision 60. Faut-il l'écrire comme diff sur `netzVorschlaege.js` et le chemin d'écriture des propositions, fichiers de l'intégration ? Et qui la pose, A16c ou T15-bis ?
4. **M10** : la semaine lue au serveur est tranchée à titre provisoire par M40 (D14) : semaine ISO du jour de Berlin. À confirmer.
5. **M40** : les 7 règles restantes dans une ou plusieurs fenêtres neuves, dans l'ordre S57, S90, S70, S80, S15 ?
