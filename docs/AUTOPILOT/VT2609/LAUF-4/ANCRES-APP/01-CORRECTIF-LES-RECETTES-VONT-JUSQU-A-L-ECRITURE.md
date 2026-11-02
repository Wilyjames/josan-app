# CORRECTIF — une recette va jusqu'à l'ÉCRITURE de la porte, pas jusqu'au premier clic

Fenêtre « Ancres d'app », 14.10.2026. **Ce fichier corrige les recettes données dans
mes pages de paquet.** Il les remplace partout où elles divergent.

La mesure de CET sur `ANCRES-APP/bestaetigung.md` est JUSTE, et le défaut était plus
large que ce paquet : **trois boutons sur quatre n'écrivent rien au clic** — ils ouvrent
une boîte, et la porte n'est appelée qu'après. Une recette qui s'arrête au clic ne joue
pas la porte **et le juge la compte verte** : c'est le défaut le plus cher de la
campagne, puisqu'il produit un vert qui ne veut rien dire. Il est à moi, pas à CET.

## La règle, lue dans `src/components/Bestaetigen.jsx`

Une boîte `frage({…})` rend, dans cet ordre :

1. le bloc `eingabe` (le MOTIF) — `<textarea className="inp frage-voll">` si
   `mehrzeilig: true`, sinon `<input className="inp frage-voll">` (l.104-120) ;
2. le bloc `wort` (le mot à recopier), seulement si l'appel passe `wort` —
   `<input className="inp frage-voll" placeholder={wort}>` (l.121-131).

Le bouton OK n'ouvre que si `frei = wortStimmt(wort, wortEingabe) && textOk` (l.47) :
**un motif obligatoire non rempli garde l'OK éteint.**

Or `bestaetigen()` (`ecran/spielen.mjs:268-281`) ne remplit QUE le champ du mot, qu'il
vise par son placeholder (`input.frage-voll[placeholder="<wort>"]`). **Il ne remplit
jamais le motif**, et sur un OK éteint il rend
`{ ok: false, grund: "bouton de validation fermé (…)" }`.

D'où les trois cas, et rien d'autre :

| La boîte | Les pas qu'il faut |
|---|---|
| aucune boîte | le clic suffit |
| boîte SANS motif | `{"klick": …}, {"bestaetige": true}` |
| boîte AVEC motif obligatoire | `{"klick": …}, {"fuelle": ".frage-box .frage-voll", "wert": "$eingabe.<motif>"}, {"bestaetige": true}` |

`gefahr: true` ne change RIEN à cela : c'est l'icône et la couleur (l.80-81, l.150).
Le mot à recopier est le prop `wort`, séparé, `null` par défaut — **aucune des boîtes de
mes portes n'en passe un**, donc `.frage-box .frage-voll` y est sans ambiguïté. (Si une
boîte portait les deux, le motif serait le PREMIER `.frage-voll`, le bloc `eingabe` étant
rendu avant le bloc `wort`.)

## Les recettes corrigées, porte par porte

Colonne « eingabe » : la clef que mon ancre porte est-elle une valeur RÉELLE dans le
geste, ou une valeur de REMPLACEMENT entre `{ }` (règle 4) ? Mesurée sur les 7 281
gestes. **Une ancre posée sur une porte à remplacement ne débloque rien tant que K4
n'a pas passé** — c'est la remarque de CET, et elle vaut pour 7 de mes 31 portes.

| Porte | eingabe | Boîte | Recette corrigée |
|---|---|---|---|
| `chatRepository.alsGelesen` | RÉELLE | — | `{"geh":"ma:chat"},{"klick":"ma-chat.fil.${eingabe.konvId}","nav":true}` |
| `chatRepository.lesungZuruecknehmen` | RÉELLE | — | …ouvrir le fil…, `{"klick":"ma-chat.lesung-zuruecknehmen"}` |
| `chatRepository.nachrichtZuruecknehmen` | RÉELLE | motif (input, MaChatSchichten.jsx:355) | …ouvrir le fil…, `{"klick":"ma-chat.nachricht-zurueckziehen.${eingabe.nachrichtId}"},{"fuelle":".frage-box .frage-voll","wert":"$eingabe.grund"},{"bestaetige":true}` |
| `chatRepository.nachrichtBearbeiten` | RÉELLE | — | inchangée (clic ✎, `fuelle` la textarea, clic Speichern) |
| `chatRepository.archivieren` | RÉELLE | — | inchangée |
| `chatRepository.reaktivieren` | RÉELLE | — | inchangée |
| `dateienRepository.fotoLoeschen` | **REMPLACEMENT** | motif (textarea, BaustellenPostfach.jsx:803) | `{"klick":"bau-postfach.foto-entfernen.${eingabe.fotoId}"},{"fuelle":".frage-box .frage-voll","wert":"$eingabe.grund"},{"bestaetige":true}` |
| `dateienRepository.fotoHinzufuegen` | RÉELLE | — | inchangée (mais reste bloquée : pas de pas de téléversement, BLOQUÉ-3) |
| `dateienRepository.statusSetzen` | **REMPLACEMENT** | — (`bearbStatusSetzen` est appelée directement, DatencenterView.jsx:330) | inchangée : `{"waehle":"datencenter.stand.${eingabe.dateiId}","wert":"$eingabe.status"}` |
| `lohnRepository.freigabeZuruecknehmen` | RÉELLE | motif (textarea, LohnBereich.jsx:689) | `{"klick":"[data-anker=\"lohn-freigabe-zurueck\"][data-id=\"${eingabe.mitarbeiterId}\"]"},{"fuelle":".frage-box .frage-voll","wert":"$eingabe.grund"},{"bestaetige":true}` |
| `lohnRepository.konfigSetzen` | RÉELLE | — | inchangée |
| `lohnRepository.vmaRegelSetzen` | RÉELLE | **sans motif** (LohnBereich.jsx:1839) | les quatre `fuelle`/`waehle`, puis `{"klick":"lohn.vma.speichern"},{"bestaetige":true}` ← **le `bestaetige` manquait** |
| `sonstigeAntraegeRepository.abzugStornieren` | RÉELLE | — (formulaire en ligne) | inchangée |
| `lnPostfachRepository.ausnahmeSetzen` | **REMPLACEMENT** | — | inchangée |
| `lnPostfachRepository.ausnahmeZuruecknehmen` | **REMPLACEMENT** | — | inchangée |
| `lnPostfachRepository.prioritaetSetzen` | **REMPLACEMENT** | — | inchangée |
| `rueckRepository.validieren` | RÉELLE | **sans motif** (:334) | `{"klick":"[data-anker=\"bestaetigung.rueck-validieren\"][data-id=\"${eingabe.id}\"]"},{"bestaetige":true}` ← **le `bestaetige` manquait** |
| `rueckRepository.verwerfen` | RÉELLE | motif (textarea, :367) | `{"klick":"[…rueck-verwerfen…]"},{"fuelle":".frage-box .frage-voll","wert":"$eingabe.grund"},{"bestaetige":true}` ← **le `fuelle` manquait** |
| `rueckRepository.zuruecknehmen` | RÉELLE | **sans motif** (:395) | `{"klick":"[…rueck-zuruecknehmen…]"},{"bestaetige":true}` ← **le `bestaetige` manquait** |
| `rueckRepository.fallErledigt` | RÉELLE | — | inchangée (elle était juste) |
| `entscheidungRepository.statusSetzen` | **REMPLACEMENT** | motif (input, WirtschaftCockpit.jsx:546) | `{"klick":"[…status-weiter…][data-id=\"${eingabe.id}\"]"},{"fuelle":".frage-box .frage-voll","wert":"$eingabe.notiz"},{"bestaetige":true}` |
| `entscheidungRepository.wirkungErfassen` | **REMPLACEMENT** | **DEUX boîtes en chaîne** (:615 Ersparnis, :620 Mehrerlös) | `{"klick":"[…wirkung…][data-id=\"${eingabe.id}\"]"},{"fuelle":".frage-box .frage-voll","wert":"$eingabe.optionen.erreichtKosten"},{"bestaetige":true},{"fuelle":".frage-box .frage-voll","wert":"$eingabe.optionen.erreichtErloes"},{"bestaetige":true}` — et la variante `ohne-r2` (✏ Messung korrigieren) ajoute EN TÊTE une 3ᵉ boîte « Grund der Korrektur? (Pflicht) » (:592/609) |
| `notificationsRepository.erinnern` | RÉELLE | — | inchangée |
| `notificationsRepository.ablehnungGrundKorrigieren` | RÉELLE | — (champ en ligne) | inchangée |
| `verwaltungRepository.schulungLoeschen` | RÉELLE | motif (textarea, VerwaltungBereich.jsx:1395) | `{"klick":"[data-anker=\"verwaltung.schulung-loeschen\"][data-id=\"${eingabe.id}\"]"},{"fuelle":".frage-box .frage-voll","wert":"$eingabe.grund"},{"bestaetige":true}` |
| `sonstigeAntraegeRepository.tauschKollegeAntwortZuruecknehmen` | RÉELLE | — (formulaire en ligne) | inchangée |
| `lnManagementRepository.tankbelegDateiLoeschen` | RÉELLE | motif (input, LnManagementView.jsx:199) | `{"klick":"[data-anker=\"ln.tankbeleg-datei-loeschen\"][data-id=\"${eingabe.belegId}\"]"},{"fuelle":".frage-box .frage-voll","wert":"$eingabe.grund"},{"bestaetige":true}` |
| `distanzRepository.setzen` | RÉELLE | — (formulaire en ligne) | inchangée (reste la normalisation `schluesselTeil`, cause (i)) |
| `verwaltung.dokumentRegelSetzen` | RÉELLE | **sans motif** (App.jsx:18257) | `{"klick":"verwaltung.dokumentregel.${eingabe.regel}"},{"bestaetige":true}` ← **le `bestaetige` manquait** |
| `bestaetigungRepository.zeileEntfernt` | RÉELLE | motif (input, App.jsx:9361) | `{"klick":"[data-anker=\"kasten.person-loeschen\"][data-kasten=\"${eingabe.bi}\"][data-zeile=\"${eingabe.pi}\"]"},{"fuelle":".frage-box .frage-voll","wert":"$eingabe.grund"},{"bestaetige":true}` |
| `chatRepository.bloeckeVerschieben` | RÉELLE | **sans motif** (App.jsx:8461) | `{"klick":"[data-anker=\"kasten.duplizieren\"][data-id=\"${eingabe.abBi - 1}\"]"},{"bestaetige":true}` — ATTENTION : le DSL interpole, il ne CALCULE pas ; `abBi - 1` est à poser par K4 comme valeur, ou l'ancre est à relire. **BLOQUÉ-4.** |

## Le compte, après cette relecture

Sur mes **31 portes servies** : **24 portent une valeur RÉELLE** (écrivables dès mon
ancre) et **7 une valeur de REMPLACEMENT** — `fotoLoeschen`, `statusSetzen`
(datencenter), les TROIS de `ln-postfach`, et les DEUX de `entscheidung`. Pour
celles-là l'ancre est juste et nécessaire, mais la porte **attend K4** : leur cause
devient (ii). Mon paquet `ln-postfach` entier est dans ce cas.

Dix-sept recettes étaient justes ; **neuf s'arrêtaient trop tôt** (cinq `bestaetige`
manquants, quatre `fuelle` de motif manquants), et la chaîne de `wirkungErfassen` était
seulement esquissée.

## Ce que je change dans ma façon de faire

1. **Une recette se lit dans le composant jusqu'à l'appel de la porte** — le clic, la
   boîte, le motif, la confirmation — jamais jusqu'au premier clic.
2. **Un attribut neuf se pose APRÈS le gestionnaire** (`onClick=…`) ou en fin de balise,
   jamais entre `data-anker` et le geste : plusieurs bancs de la maison lisent une
   fenêtre fixe autour de l'ancre (`n467` : 220 caractères).
3. **Avant de déclarer un paquet RENDU** : `grep` sur le nom d'ancre ET sur le nom du
   gestionnaire dans `src/**/__tests__`, et jouer les bancs trouvés.
4. **Dire, pour chaque porte, si `eingabe` porte une valeur réelle ou un remplacement.**
