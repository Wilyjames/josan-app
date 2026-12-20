# fix:v2_texte_1220 — V2 · zwei Texte: Titel „Damals gewusst, heute bekannt“ (statt Französisch) und „1 Zeile zur Bezugszeit“ (Einzahl)

**Clé** : `read_from["fix:v2_texte_1220"] = "an"` — AUS par défaut (absente), client seulement. Lue par
`src/modules/v2/ansicht/texte1220.js` (`v2TexteAn`), appelée par `zeitluecken1220/WissenAm.jsx` (titre) et
`zeit/V2ZeitBand.jsx` (phrase de la liste), une ligne complétée et une ligne changée dans chacun (nombre de lignes inchangé).
**Empfehlung: an**.

**Profil** : alle Profile mit der Zeit-Ansicht (Wochenplan V2) — Geschäftsführung, Disposition, Büro.

**Ce que fait la clé** : constats des captures du train 7 (`docs/plan-1217/compte3/captures-train7/RAPPORT.md`) :
(a) le titre de la carte « deux lectures » (`concept:v2_wissen_am_1220`) était en français, « Passé: damals gewusst, heute
bekannt » → « Damals gewusst, heute bekannt » ; (b) la liste à la Bezugszeit disait « 1 Zeilen zur Bezugszeit · 1 spätere
Korrekturen getrennt » → « 1 Zeile zur Bezugszeit · 1 spätere Korrektur getrennt ». Le pluriel reste pour 0 et pour 2 et plus.

**Rückweg** : clé absente ou ≠ "an" → les deux textes d'hier, rendu identique à l'octet (banc `toEqual` sur le HTML). Rien
n'est écrit ni lu en base : aucune donnée, aucune migration.

Lohn/Projekte : manuell, auf Wunsch des Chefs — aucun lien.

## Valeurs par défaut
Aucune valeur à régler : un interrupteur.

## Preuve
`src/modules/v2/ansicht/__tests__/v2-texte-1220.test.jsx` (UTC et Europe/Berlin).
