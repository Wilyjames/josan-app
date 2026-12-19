# fix:v2_inverse_sicht_1219 — V2 · Vergleich : „Ziel suchen · echter Plan“ nur mit Recht auf den Wochenplan (compte 2, I150k)

**Profil** : Mitarbeiter und jedes Profil ohne Recht auf den Wochenplan sehen unter dem Vergleich keine Simulation des ganzen Betriebs mehr („Ziel suchen · echter Plan“). Geschäftsführung, Disposition und Einsatzleitung mit diesem Recht sehen alles wie vorher.

**Clé** : `read_from["fix:v2_inverse_sicht_1219"] = "an"` — livrée **AUS** (absente), client seulement. Lue par `v2InverseSichtAn`
(`src/modules/v2/ansicht/inverse/reelSchalter.js`), appliquée dans `mitInverseEcht` (`src/modules/v2/ansicht/inverse/InverseEcht.jsx`).
Elle n'agit qu'avec `concept:v2_inverse_reel_1219` AN (sinon le bloc n'existe pas). **Empfehlung: an** — en même temps que
`concept:v2_inverse_reel_1219` (règle : un Mitarbeiter ne voit que lui-même, pas de Planspiel pour le Mitarbeiter).

**Pourquoi** (constat I150k, banc `src/__tests__/c2-vsk-1219/vsk-b-1219.test.jsx`, scène MA de §6.3) : sur VRAIES données
(echte_daten + sans_kopie AN), le Vergleich dit au Mitarbeiter « Keine Berechtigung für den Wochenplan: hier wird nichts angezeigt. »,
puis monte quand même « Ziel suchen · echter Plan » : nuit la plus tendue de l'entreprise, Einsätze protégés (KW51-2026|0|1…),
« Sparsam : 49 Std. », bouton « Vorschlag ins Mandat übernehmen ». `mitInverseEcht` ne regardait que la clé, jamais le profil.

**Ce que fait la clé (AN)** : `mitInverseEcht` monte `InverseEcht` seulement si le lecteur des droits (`aktuellerLeser()` de
`src/modules/v2/anschluss/sicht.js`, mêmes droits que le Verlauf, domaine `plan` = `ansicht.plan`) ouvre le plan. Sinon l'hôte
est rendu tel quel (et l'Übung GF éventuelle, qui a sa propre porte). Rien d'autre ne change : pas de CSS, pas de texte, pas de donnée.

Lohn/Projekte : manuell, auf Wunsch des Chefs — la clé ne touche ni la paie ni les projets.

**Rückweg** : clé absente ou ≠ "an" → `mitInverseEcht` rend exactement ce qu'il rendait : l'App est identique, à l'octet, pour
tous les profils (banc ci-dessous, empreintes prises sur la tête a5f889b827). Rien n'est écrit ni lu en base : aucune donnée,
aucune migration, rien à défaire.

## Valeurs par défaut
Aucune valeur à régler : un interrupteur (`v2InverseSichtAn`, `reelSchalter.js`) ; le droit est celui de `VERLAUF_RECHT.plan`
(`sicht.js`, recopie de `public.verlauf_domaene_recht`), source concept 1.3 (« Le collaborateur reçoit seulement les changements
qui le concernent »).

## Preuve
`src/__tests__/c2-vsk-1219/inverse-sicht-1219.test.jsx` : AUS = octet (8 profils × monde réel / vide × echte_daten AN / AUS,
clé absente / "aus" / "AN" / true, contre les empreintes de la tête) ; AN : Mitarbeiter et profil sans droit plan → aucun
« Ziel suchen », rien de l'entreprise ; chefin / einsatzleiter → le même HTML qu'AUS.
