# .hint.warn : constat et proposition (M9, 29.11.2026)

Constat seulement. `src/legacy/App.jsx` est interdit en écriture (sauf sa ligne 6127), donc rien n'a été modifié.

## 1. Les sites (grep `hint warn` dans tout src/, hors tests)

| Site | Racine | Ce que le texte veut montrer |
|---|---|---|
| `src/legacy/App.jsx:15039` | `.rf-kraft` (Kraftstoff, `data-anker="fuel"`) | `role="alert"`, `data-anker="fuel.lesefehler"` : « ⚠ Konnte nicht gelesen werden: Fahrgemeinschaften · Tankbeleg-Zuordnung — Konflikte und Zuordnungen sind unvollständig. » Il s'affiche si `fgKfQ` ou `tbZuordnungQ` (useQuery, App.jsx:15001 / :14995) est en `isError`. C'est un AVERTISSEMENT : un échec de lecture, et un affichage incomplet. Ce n'est pas une saisie fautive. |
| `src/legacy/App.jsx:12201` | `.dispo-plan` (hors des racines de material.js) | Même phrase et même usage : `plan.lesefehler`, `role="alert"`, « Konnte nicht gelesen werden: … — die Anzeige ist unvollständig. » |
| `src/modules/stammdaten/FicheLueckenHinweis.jsx:17` | hors racines | `<details className="hint warn fiche-luecken">` : les lacunes d'une fiche. |
| `src/modules/abwesenheit/components/AbwesenheitenView.jsx:180`, `.../UrlaubArbeitHinweis.jsx:28` | hors racines | Domaine Abwesenheit/Urlaub (paie) : relevé par grep seulement, non lu ni mesuré (règle « Paie »). |
| `src/modules/lohn/components/LohnabzuegeTab.jsx:473` | hors racines | Domaine Lohn (paie) : relevé par grep seulement, non lu ni mesuré (règle « Paie »). |

## 2. La classe `warn` sur `.hint` n'existe pas dans la maison

- `src/styles.js` et `src/styles/refonte/*` n'ont aucune règle `.hint.warn`. `warn` n'existe que sur d'autres blocs : `.toast.warn`, `.drow.warn`, `.wfakt.warn`, `.kf-abzug.warn`, `.stk .btn.warn`, `.linkbtn.warn`, etc.
- Variantes de `.hint` qui existent :
  - **`.hint.orange`**, l'avertissement :
    - `styles.js:5241-5242` : `C.amberSoft` / `C.amber`, barre gauche 3px ; en sombre #2E2213 / #D9A05B ;
    - refonte `material.js:132` : `R .hint.orange{border-style:solid;border-color:var(--rfm-warn-fl);background:var(--rfm-warn-fl);color:var(--rfm-warn)}` ;
    - aussi `koordination.js:48` et `lohn.js:70`.
  - `.hint.rot` (`styles.js:5321-5322`, refonte `hintFehler.js`) : l'erreur.
  - `.hint.iv-warnung` (`styles.js:10870`) : une variante propre à l'Inventur (jetons `--st-warn`). On ne la réemploie pas ailleurs.
- La maison écrit déjà ses avertissements en `hint orange` : 33 sites dans les .jsx. Parmi eux, des échecs de lecture du même genre, par exemple `PapierkorbAnsicht.jsx:105` (`role="alert"`) et `App.jsx:18125`. Plusieurs bancs l'appellent « la graphie d'avertissement de la maison » (`sim5-x05-missing-reason…:313`, `sim5-s010-droit-01…:146`).

## 3. Le rendu mesuré aujourd'hui, et celui de la classe proposée

Conditions de mesure :
- Chromium, feuille entière de la maison (`css` de styles.js, refonte et hintFehler compris), Inter de public/fonts (`document.fonts.check("600 16px Inter")` = true).
- Montage commun `.app-bg > .shell > aside.side.no-print + main.main > .content > div.rf-kraft[data-anker=fuel]`, avec le texte exact de 15039.
- La classe proposée est SIMULÉE dans un banc temporaire (supprimé, non commité). App.jsx n'est pas touché.
- Mesures brutes : `constat-mesures.json` (même dossier).

| sous `.shell .rf-kraft` | couleur | fond | bordures | graisse |
|---|---|---|---|---|
| **`hint warn` (aujourd'hui), clair** | rgb(95,102,114), gris de note | transparent | 1px **dashed** rgb(217,211,198) ×4 | 400 |
| **`hint warn` (aujourd'hui), sombre** | rgb(154,166,182) | transparent | 1px dashed rgb(59,68,85) ×4 | 400 |
| `hint` (note), clair et sombre | identique à `hint warn` | | | |
| **`hint orange` (proposée), clair** | rgb(122,90,18) `--rfm-warn` | rgb(248,239,216) `--rfm-warn-fl` | 1px solid rgb(248,239,216) ×4 (cadre plein, couleur du fond) | 400 |
| **`hint orange` (proposée), sombre** | rgb(227,199,122) | rgb(58,47,20) | 1px solid rgb(58,47,20) ×4 | 400 |
| `hint rot` (erreur, pour comparer), clair | rgb(142,42,42) | rgb(245,229,227) | barre gauche 3px solid | 600 |

Constat :
- Aujourd'hui, sous `.rf-kraft`, l'avertissement « Konnte nicht gelesen werden » est rendu EXACTEMENT comme une note pointillée. `warn` n'a aucun effet.
- Hors racine, il est rendu comme un `.hint` gris sur fond `lineSoft` : rgb(95,102,114) sur rgb(238,234,225).
- Contraste de `hint orange` sous `.rf-kraft` : 5,56:1 en clair, 7,96:1 en sombre (≥ 4,5:1).
- Aux deux largeurs, 390 et 1280, les valeurs sont les mêmes.

## 4. Proposition

**`className="hint warn"` → `className="hint orange"`** à `App.jsx:15039`. Seule la classe change, le texte et `role="alert"` restent. Aucune couleur nouvelle : c'est la classe d'avertissement existante, déjà reprise par la refonte de cette racine (`material.js:132`).

- Pourquoi pas `.hint.rot` : rien n'a été saisi de travers. La page dit qu'elle n'a pas pu lire et qu'elle est incomplète, c'est un avertissement (ambre), comme la `toast.warn` de la maison.
- Même correction possible à `App.jsx:12201` (`plan.lesefehler`, phrase identique) et à `FicheLueckenHinweis.jsx:17`.
- Les sites Abwesenheit/Lohn restent à la coordination : domaine paie.
- Tout cela est hors de cette branche. App.jsx demande l'accord de la coordination.

## 5. Captures

Le conteneur `.rf-kraft`, de haut en bas : `hint warn` (aujourd'hui), `hint orange` (proposée), `hint` (note), `hint rot` (erreur).

- `constat-rf-kraft-clair-390.png`, `constat-rf-kraft-clair-1280.png`
- `constat-rf-kraft-sombre-390.png`, `constat-rf-kraft-sombre-1280.png`
