# urlaub:op_id_einmal — P1 P43 (train 41, couloir LU)

- **Défaut : AUS.** Clé lue par le client seul (décision M3, option a) ; pas d'entrée dans ETAT-CIBLE.json.
- **AUS :** `urlaubSpeichern` se comporte comme la base (un rejeu en retard d'une saisie déjà appliquée s'applique encore).
- **AN :** l'écran tire **un jeton par clic** « Speichern » (`urlaubOpJeton`), porté par l'appel ; la file hors ligne rejoue le même jeton → pas appliqué deux fois ; un nouveau clic → nouveau jeton → appliqué (une répétition voulue 12 → 10 → 12 passe). Sans jeton (autre appelant), repli sur le contenu (`urlaubOpId` : collaborateur, année, base lue, saisie, avertissement U2). Une identité déjà mémorisée n'est pas rejouée et le retour le **dit** (`schonGetan: true`) ; l'écran affiche « Bereits gebucht — nichts geändert ». Mémoire bornée aux 20 dernières (`urlaubOps`) ; le jeton n'est pas écrit sur le compte.
- **Toujours (sans clé) :** un compte absent se nomme « Urlaubskonto fehlt » au lieu de casser ; `dokumentAblaufMelden` refuse une liste de collaborateurs qui n'est pas un tableau (« Mitarbeiterliste fehlt ») ; absente, elle garde son défaut.
- Fichiers : `src/modules/verwaltung/urlaubOp.js`, `src/modules/verwaltung/repository.js`, `src/modules/abwesenheit/luSchalter.js`, `src/modules/verwaltung/components/VerwaltungBereich.jsx` (remplacements, nombre de lignes inchangé).
- Banc : `src/modules/verwaltung/__tests__/p43-urlaub-op-id.test.js` (AUS + AN, clauses de d3-19 et d3-05).
- Écran à contrôler (M4, staging, clé AN) : Verwaltung › Urlaub, enregistrer deux fois la même saisie puis une saisie plus ancienne : le compte ne bouge qu'une fois. Puis 12 → 10 → 12 en trois clics : chaque clic s'applique. Un rejeu affiche « Bereits gebucht — nichts geändert ».
