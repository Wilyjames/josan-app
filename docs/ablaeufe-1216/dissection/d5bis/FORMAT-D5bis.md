# D5.json — Champs D5bis (s'ajoutent au format, rien ne change de sens)

`D5.json` garde `gestes`, `ablaeufe`, `techniques` (lus par `tests/ablaeufe-1216/d5-abdeckung.test.mjs` et par le
rassembleur ABL). Chaque Ablauf garde `id`, `titre_de`, `schritte: [{ geste, profil, ecran }]`, `weiter`.
Tout ce qui suit est AJOUTÉ par `d5bis/zusammenfuehren.mjs` à partir de la lecture ligne par ligne.

## Racine

| champ | sens |
|---|---|
| `stufen` | les 5 niveaux de `STUFEN` (`src/modules/zwillingRegler/etape7/stand.js:112`) |
| `lecture` | lots, fichiers, lignes lus (registre `d5bis/registre-lecture.json`) |
| `ereignisse` | un par Ablauf : `art` ∈ `db_schreiben`, `frist_cron`, `signal`, `app_eingabe` ; `text_de`, `beleg`, `erkennung`, `signal` |
| `isoliert` | Abläufe sans `weiter` réel ni `von` : `{ ablauf, titel_de, anschluss_de }` (le branchement proposé) |
| `regler_ohne_wirkung` | `{ id, art: nie_gelesen \| gelesen_ohne_wirkung \| server_ignoriert, regler, beleg, anschluss_de, lot }` |
| `schutz` | les bornes : `{ id, art, deckel, beleg, text_de, als_regler_de, lot }` — à rendre réglables, défaut = aujourd'hui |
| `lohn_einstiege` | points d'entrée vers la paie vus du code non-paie, `marke: "Lohn — D-LOHN"` (fichiers de paie jamais ouverts) |
| `katalog_alt` | un jugement par modèle des 53 (`katalogModelle-1204.gen.json`) touché : `urteil` ∈ `ersetzt`, `identisch`, `veraltet` ; `durch`, `belege`, `urteile_der_lots` |
| `katalog_alt_nicht_beruehrt` | modèles que ce périmètre ne touche pas (jugés par D1–D4) |
| `ablaeufe_erzeugt` | les Abläufe du générateur grep (`d5-erzeugen.py`), gardés pour mémoire, remplacés par `ablaeufe` |
| `zweifel`, `beleg_fehler` | doutes des lecteurs ; lignes citées introuvables (doit rester vide) |
| `zaehlung` | décomptes, dont `schritte_mit_ausfuehrung_je_stufe` |

## Ablauf (ajouts)

`lot`, `ereignis`, `erkennung { heute, fehlt_de }`, `signal`, `endSignal`, `weiter_beleg` (preuve écrit → lu d'un lien entre
lots), `weiterOffen`, `weiter_soll [{ nach, anschluss_de }]` (devrait démarrer, à brancher), `von` (Abläufe qui le
démarrent), `verkettung_stufe { art: geerbt | eigen | ein_regler | keine, beleg }`, `katalog_alt`, `fusioniert`.

## Schritt (ajouts)

`nr`, `titel_de`, `beleg`, `schreibt`, `auch`, `rechtZeile`, `profil_text` (le texte du lecteur quand le profil a été
ramené à un profil du format), `stufen { "1".."5": texte }`, `ausfuehrung { "1".."5": "fichier:ligne" | null }`
(null ⇒ le texte commence par « Regler ohne Wirkung »), `regler { wo, ebene: ablauf | schritt | bereich | global | keine, beleg }`, `schutz`.
