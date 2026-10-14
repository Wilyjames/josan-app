# MODÈLE EXIGÉ : claude-opus-5

Vérifié par `get_session` (sans id) au premier tour de CETTE fenêtre, le 15.10.2026 :
`configured_model` = **claude-opus-5**, `session_context.model` = **claude-opus-5**,
`external_metadata.last_served_model` = **claude-opus-5**. Clause 548 tenue : ni un 5.5,
ni Fable. Session `session_01EVujNaBoDQRtvdfWWhg41F`.

# ANC1 — les ancres d'app, paquet 1

Branche : `l4c-anc1` (la seule où ANC1 écrit). Base : `origin/v2-socle` **4f70dd84c**
(train 74). Modèle : Opus 5. Journal des poses : `ANCRES-APP/anc1.md`.

## Lignes d'état

| quand | ligne |
|---|---|
| 14.10.2026 | **REPRISE.** La fenêtre précédente (`origin/lauf4-ancres-app` `82149985c`) ne portait plus qu'une ligne d'état : tous ses commits sont fondus au socle. Ses deux lignes de `TABLEAU/ANCRES.md` sont reprises ici telles quelles. Rien de son travail n'est à refaire. |
| 14.10.2026 | **RENDU (a) — décision ②.** `data-id={b.id}` sur les deux rangées de Berichte : `TeamleiterBereich.jsx:307` (à côté de `data-koordination-key`) et `GfCockpit.jsx:909` (qui n'avait aucune identité). Sur la même ligne, **2 + / 2 −**, aucune ligne décalée. Lève `berichtAnlageEntfernen` et `berichtAnlageNachreichen` (citation : `DREHBUCH-14-TAGE.md:549` [bl-r2] et `:589` [einsatzleiter-todos-ziele-bericht]). Bancs : `vitest src/modules/koordination/` **EXIT 0** (41 fichiers, 789 essais) ; `leser-anker --lots kontrolle --pruefen` **EXIT 0**, 0 faute. |
| 14.10.2026 | **RENDU (b), moitié composant.** `RueckwegKnopf.jsx` (l.40, l.72) et `RevisionKnopf.jsx` (l.23, l.43, l.55) : deux props neufs `anker` + `datenId`, rendus en `data-anker={anker} data-id={datenId}` **à côté** du `data-testid={testId}` existant, jamais à sa place (trois bancs exigent `testId`, doctrine « l'existant gagne là où il est »). Chez `RevisionKnopf`, l'ancre est sur les DEUX boutons — ils sont exclusifs dans le DOM (`if (!offen) return`), donc un seul nom joue le geste entier. **5 + / 5 −**, aucune ligne décalée : `RueckwegKnopf (70-74)` et `RevisionKnopf (21-48)` de K7 restent exactes. Bancs : `vitest src/modules/verwaltung/ src/modules/kraftstoff/` **EXIT 0** (139 fichiers, 1 692 essais) ; `npm run build` **EXIT 0** ; `leser-anker --lots kontrolle --pruefen` **EXIT 0**, 0 faute. Journal : `ANCRES-APP/anc1.md`. |
| 14.10.2026 | **BLOQUÉ.** Les 13 noms de `RueckwegKnopf` (8) et `RevisionKnopf` (5) restent muets jusqu'à ce que l'appel passe `anker=` : K7 décrit la pose en deux temps (« …PUIS `anker="…"` à l'appel »). Question exacte : **m'attribues-tu `VerwaltungBereich.jsx` (11 appels), `LeitstandBelege.jsx` (4) et `LeitstandRueckzahlungen.jsx` (1) pour y passer les 13 `anker=` et sortir l'identité cuite de `testId`, ou ces trois fichiers sont-ils du paquet d'ANC2 / ANC3 ?** Ce sont des endroits à part dans le § ③ de K7 (17, 4 et 3 ancres), donc je ne les touche pas sans ton mot. |
| 14.10.2026 | **NOTE sur le STOP.** Ton STOP « mauvais modèle » est bien arrivé et a été tenu : la fenêtre s'est arrêtée au `git fetch`, sans rien écrire ni pousser. Wilfrid a ensuite basculé cette même fenêtre sur `claude-opus-5` (le modèle que le §3 exige pour ANC1) et a dit « continu ». Les deux poses ci-dessus sont donc faites **sur Opus 5**, dans la fenêtre que tu avais arrêtée, pas sur le modèle que tu as écarté. |
| 15.10.2026 | **REPRISE (fenêtre 2).** Nouvelle fenêtre ANC1, Opus 5. Je ne refais rien : `origin/l4c-anc1` **5dcab04ec** portait déjà (a) et (b). Mes deux poses de (a), refaites avant d'avoir vu cette branche, sont sorties **byte-identiques** aux siennes : je les ai jetées et j'ai repris sa branche telle quelle (`git reset --hard origin/l4c-anc1`). Rien d'autre n'est à poser dans mon paquet avant l'attribution du (c). |
| 15.10.2026 | **CONTRE-MESURE des trois poses, au CODE DE SORTIE NU.** Rejouées sur l'arbre hérité, plus large que la fenêtre 1 : `TZ=Europe/Berlin npx vitest run src/modules/koordination/ src/modules/todo/ src/modules/verwaltung/ src/modules/kraftstoff/ n467` → **EXIT 0**, 189 fichiers, 2 630 essais. `TZ=Europe/Berlin npx vitest run src/__tests__/lauf4/ gate-sweep` → **EXIT 0**, 96 fichiers, 1 135 essais : **le rouge ① connu** (la taille du relevé figée EN PROSE dans les `*.kontrolle.json`) **ne se déclenche pas**, et c'est attendu — `data-id` n'est pas une ancre, et les `data-anker={anker}` des deux composants partagés ne nomment encore rien tant qu'aucun appel ne passe `anker=`. `npm run build` → **EXIT 0**. Les **trois** `leser-anker --pruefen` (K7, kontrolle, v3) → **EXIT 0**. Arbre propre : **aucun artefact fabriqué touché**. |
| 15.10.2026 | **ATTENTION — `TZ=Europe/Berlin` n'est pas un ornement.** Sans elle, **cinq** bancs de `src/__tests__/lauf4/` rougissent (`befunde-07-morgenfenster-der-woche`, `banc-befunde`, `banc-doublon`, `banc-last`, `banc-spielen`) : mesuré ici, puis rejoué **EXIT 0, 99 essais** avec la seule variable, sans toucher une ligne. Ce ne sont pas des défauts de code, et qui mesure sans la variable rendra un faux rouge. |
| 15.10.2026 | **DIVERGENCE (décision ② / citation) — `berichtAnlageEntfernen` n'est PAS levée par la pose de `TeamleiterBereich.jsx:307`.** Les deux poses de (a) sont justes et nécessaires, mais elles servent **la même porte** : les CINQ citations de `berichtAnlageNachreichen`. Les cinq citations de `berichtAnlageEntfernen` visent l'écran `todos`, qui n'est ni `TeamleiterBereich` ni `GfCockpit`. Une ancre sans citation ne vaut rien : ce qui manque est détaillé ci-dessous, et il est hors de mon paquet. Cela ne fait **pas** une seconde question — c'est la même que le BLOQUÉ : quels fichiers sont les miens. |

## DIVERGENCE mesurée : la décision ② lève UNE porte sur deux, et la seconde vit ailleurs

La décision ② dit : « les deux portes de Bericht (`berichtAnlageEntfernen`,
`berichtAnlageNachreichen`) se lèvent par `data-id={b.id}` sur les rangées de Berichte
(`TeamleiterBereich.jsx:307`, `GfCockpit.jsx:909`) ». Je suis allé lire les citations
elles-mêmes, dans les fichiers de jour du Drehbuch, et non dans la table de couverture
(`DREHBUCH-14-TAGE.md`), qui ne nomme que l'ancre et pas l'écran.

**Ce que les dix citations disent, par `tor` et par `rezept.schirm` :**

| porte | citations (fichier de jour · index du geste) | `rezept.schirm` | ancre de la recette |
|---|---|---|---|
| `berichtAnlageNachreichen` | `2026-11-29.kontrolle.json` **gesten[65]** (akteur `teamleiter`), **[66]** (`statistiker`), **[67]** (`gf` / `p-rolle-chefin`), **[186]** (`qm`) ; `2026-12-04.kontrolle.json` **gesten[160]** | **`koord`** | `anker: ["bericht-leser-anlage-senden"]` — ancre RELEVÉE dans le code (`BerichtLeser.jsx:456`) |
| `berichtAnlageEntfernen` | `2026-11-29.kontrolle.json` **gesten[279]**, **[280]**, **[281]** ; `2026-12-04.kontrolle.json` **gesten[355]** ; `2026-12-08.kontrolle.json` **gesten[16]** — akteur `einsatzleiter` partout | **`todos`** | `ankerVorschlag: ["einsatzleiter-todos-ziele-bericht"]` — **ancre ABSENTE du code** |

**Les deux poses de (a) sont bien consommées.** L'écran `koord` est rendu par
`TeamleiterBereich` (`src/legacy/App.jsx:6096`, vues `koord/todosall/ziele/ueberwachung`) ;
la GF, elle, lit ses Berichte dans son cockpit (`App.jsx:6122`, vues
`gfcockpit/berichte/entscheidungen`), et `gesten[67]` est justement la chefine — c'est
donc sa rangée de `:909` qu'elle ouvre. Les cinq citations passent toutes par le
`BerichtLeser` que la rangée ouvre (`{...klickbar(() => lesen(b))}`), et ce lecteur porte
`onAnlageNachreichen` / `onAnlageEntfernen` (`TeamleiterBereich.jsx:265-274`,
`GfCockpit.jsx:847-851`). Sans identité sur la rangée, la recette ne peut pas choisir
QUEL rapport ouvrir. **C'est précisément ce que la décision ② a fait lever.**

**Mais la vue `todos` n'est pas `TeamleiterBereich`.** `src/legacy/App.jsx:6142` et
`:6146` : `view === "todos"` rend `AufgabeSchirm` **et** `TodoEcke`. Et le chemin que la
fiche de la kontrolle écrit — « Meine Aufgaben › Bericht an die Leitung › Meine Berichte ›
Anhang entfernen » — se lit mot pour mot dans ces deux fichiers : l'entrée « MEINE
AUFGABEN » (`App.jsx:3483`), la section « BERICHT AN DIE LEITUNG » (`TodoEcke.jsx:149`),
le titre « Meine Berichte » (`TodoEcke.jsx:158`). C'est une **SECONDE VOIE DE RENDU** de
la même porte :

- elle n'ouvre **aucun** `BerichtLeser` : `BerichtAnlagen` y reçoit `onEntfernen` et
  appelle `ko.berichtAnlageEntfernen` directement (`TodoEcke.jsx:166-167`) ;
- sa rangée (`<div key={b.id} className="kf-item">`, `TodoEcke.jsx:161`) ne porte
  **aucune identité** ;
- son bouton « entfernen » est rendu par `BerichtAnlagen` (`BerichtEingang.jsx:125`) —
  **un huitième composant partagé**, absent des sept du § ① de l'extraction de K7.

C'est, à la lettre, la leçon que la fenêtre « Ancres d'app » avait déjà écrite
(`TABLEAU/ANCRES.md`, ligne MESURE du 14.10) : **« les gestes vivent souvent dans des
SOUS-COMPOSANTS, pas dans le bloc que le brief cite — même leçon que
`berichtAnlageNachreichen`, rendue dans un troisième fichier »**. Ici c'est le jumeau du
cas : `berichtAnlageEntfernen` est rendue dans **deux** fichiers, et la décision ② n'en
nomme qu'un. Je ne tiens pas la décision ② pour fautive : elle lève la porte qu'elle
pouvait lever depuis mes deux lignes, et la seconde demande des lignes qui ne sont pas à
moi.

**Je ne pose donc rien là.** `TodoEcke.jsx` est le fichier du lot `todo` (déjà passé
dessus au train 65), `BerichtEingang.jsx` n'est dans aucun paquet attribué, et
`AufgabeSchirm.jsx` est l'un des sept partagés du § ①. Trois fichiers, trois paquets
possibles : c'est la coordinatrice qui tranche, et sa réponse tient dans le même message
que le BLOQUÉ.

**Ce que je recommande**, pour qu'elle n'ait qu'à dire oui ou non : me donner
`TodoEcke.jsx` **et** `BerichtEingang.jsx` avec les trois fichiers d'appel du BLOQUÉ. La
pose y est petite et d'une seule forme K16 — `data-anker="einsatzleiter-todos-ziele-bericht"`
sur le bloc Bericht de `TodoEcke`, `data-id={b.id}` sur sa rangée `:161`, et un prop
`anker` + `datenId` rendus dans `BerichtAnlagen` exactement comme `RueckwegKnopf` et
`RevisionKnopf` les portent déjà depuis (b). Elle ferme la cinquième citation de la
décision ② sans ajouter ni retirer une ligne : `TodoEcke.jsx:161` et
`BerichtEingang.jsx:125` restent où K7 les compte.
