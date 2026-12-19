# fix:planspiel_boden_1219 — Planspiel · Stadt : die Bodenschriften liegen auf einer freien Straße statt quer über den Häusern

**Clé** : `read_from["fix:planspiel_boden_1219"] = "an"` — AUS par défaut (absente). **Empfehlung: an**.
Lue par `docs/planspiel-1215/plan/p1b-app.js` (`PL.bodenFix`, même lecture que `fix:planspiel_texte_1219` : la carte read_from déjà lue
par l'hôte, `PL_APP._q.karte`), appliquée par `docs/planspiel-1215/plan/p3-karte.js` (`bodenSetzen`, appelée à la fin de `linienMalen`
et au début de `neuZeichnen`, donc aussi après les lectures). Ville générée : `src/modules/planspiel1215/host/planspiel.gen.js`
(`scripts/planspiel-1215/app-bauen.mjs`, sous le surveillant de paie : « 0 paie »).
Clé client seulement : aucune migration, aucune écriture, aucun réseau, aucune paie, aucun fichier épinglé.

**Relevé** (PLANSPIEL-2, VERDICTS-CLES-PLANSPIEL2.md l.64 de `f8c2e03643` ; mesures PLANSPIEL 19.12. 09:20Z–09:27Z, sonde
`scripts/planspiel-1219/boden-sonde-1219.mjs`, carte de prod, 360/390/414/1280) : les textes du sol (`text.t-boden`, couche SVG
`g.linien`) passent sous toutes les étiquettes — l'ordre est juste — mais le canvas des maisons est SOUS le SVG : les textes du sol
sont peints PAR-DESSUS les maisons. Part de chaque texte qui traverse des maisons :
DER WEG DER STUNDE 77,6 %, 8 BEDINGUNGEN (ouest) 69,7 %, DRAUSSEN: MITARBEITER UND BAUSTELLEN 53,6 %, DAS FUNDAMENT · WORAUF ALLES
LÄUFT 75,4 %, 8 BEDINGUNGEN (est) 0 %. Même résultat avec `planspiel:baustellen_1218` AN. Le masque « sous les maisons » (option B)
est écarté : texte illisible, en morceaux.

**AN** (option A, COORD 19.12. 09:29Z) : chacun des 4 textes glisse sur la rue libre mesurée la plus proche, au même angle, sans masque :

| Texte | AUS (ancre [i, j]) | AN | Traversé |
|---|---|---|---|
| DER WEG DER STUNDE (26,57°) | [4.2, 43.75] | [4.2, 42.45] | 77,6 → 19,6 % |
| 8 BEDINGUNGEN ouest (−26,57°) | [21.95, 47.9] | [21.15, 47.9] | 69,7 → 0 % |
| DRAUSSEN: MITARBEITER UND BAUSTELLEN (−26,57°) | [23.95, 41.6] | [24.45, 41.6] | 53,6 → 19,5 % |
| DAS FUNDAMENT · WORAUF ALLES LÄUFT (horizontal) | y = H − 26 | y = H − 6 | 75,4 → 8,1 % |
| 8 BEDINGUNGEN est | [43.3, 21.95] | inchangé | 0 % |

Rien d'autre ne bouge : ni les étiquettes, ni les puces (« Teamleiter · organisiert das Team » reste dessus), ni le texte, la classe,
la taille ou l'angle des textes du sol. Aucun nombre, aucun nom, aucune donnée : seule la place de 4 textes fixes change.

**Profil** : Büro-Profile mit Planspiel (Chefin, Master, …) — die Bodenschrift ist lesbar statt von Häusern zerschnitten.
Le Mitarbeiter n'a pas de Planspiel.

**Rückweg** : clé absente ou ≠ "an"/"ein" → `bodenSetzen` rend la main tout de suite, `linienMalen` écrit le sol d'hier à l'octet.

**Banc** : `src/modules/planspiel1215/host/__tests__/boden-1219-browser.test.js` (Chromium, scène `?boden=1`, 360/390/414/1280) :
AUS = la place d'hier (transform / y à l'octet), AN = chaque texte < 25 % de maisons, même angle, toutes les autres étiquettes
identiques, 0 erreur, 0 hôte réel. Gardes AUS : `planspiel-1215-garde/garde-aus-octet*.test.jsx`.
