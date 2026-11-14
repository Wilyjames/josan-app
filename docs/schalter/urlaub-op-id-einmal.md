# urlaub:op_id_einmal — P1 P43 (train 41, couloir LU)

- **Défaut : AUS.** Clé lue par le client seul (décision M3, option a) ; pas d'entrée dans ETAT-CIBLE.json.
- **AUS :** `urlaubSpeichern` se comporte comme la base (un rejeu en retard d'une saisie déjà appliquée s'applique encore).
- **AN :** chaque saisie du compte de congés porte une identité (`urlaubOpId` : collaborateur, année, base lue, saisie, avertissement U2) ; une identité déjà mémorisée sur le compte n'est pas rejouée. Mémoire bornée aux 20 dernières (`urlaubOps`).
- **Toujours (sans clé) :** un compte absent se nomme « Urlaubskonto fehlt » au lieu de casser ; `dokumentAblaufMelden` refuse une liste de collaborateurs qui n'est pas un tableau (« Mitarbeiterliste fehlt ») ; absente, elle garde son défaut.
- Fichiers : `src/modules/verwaltung/urlaubOp.js`, `src/modules/verwaltung/repository.js`, `src/modules/abwesenheit/luSchalter.js`.
- Banc : `src/modules/verwaltung/__tests__/p43-urlaub-op-id.test.js` (AUS + AN, clauses de d3-19 et d3-05).
- Écran à contrôler (M4, staging, clé AN) : Verwaltung › Urlaub, enregistrer deux fois la même saisie puis une saisie plus ancienne : le compte ne bouge qu'une fois.
