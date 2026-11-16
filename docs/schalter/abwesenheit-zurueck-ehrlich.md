# abwesenheit:zurueck_ehrlich — P1 P58 (train 42, couloir LU)

- **Défaut : AUS.** Clé lue par le client seul (décision M3, option a) ; pas d'entrée dans ETAT-CIBLE.json.
- **AUS :** `abwesenheitTor.zurueckziehen` comme la base : sur un refus non nommé de l'écrivain, le retour porte `antrag: neu` (storniert) alors que rien n'est écrit.
- **AN :** même refus → `antrag` = la ligne lue, `antraege` = la liste lue. Le chemin écrit (ok) et les refus nommés (aus, fehlt, fremd, entschieden, monatZu) ne changent pas.
- Fichiers : `src/modules/abwesenheit/repository.js` (un remplacement de ligne, nombre de lignes inchangé), `src/modules/abwesenheit/luSchalter.js`.
- Banc : `src/modules/abwesenheit/__tests__/p58-zurueck-ehrlich.test.js`.
- Écran : aucun changement visible attendu ; le bouton « Zurückziehen » du MA ne doit plus afficher une ligne retirée quand l'écriture a échoué (clé AN, staging, M4).
