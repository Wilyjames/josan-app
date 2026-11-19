# abwesenheit:zurueck_frisch — P3 P102 (repris le 19.11 sur 90f504f2bb)

- **Défaut : AUS.** Clé lue par le client seul (comme `abwesenheit:zurueck_ehrlich`) ; pas d'entrée dans ETAT-CIBLE.json.
- **AUS :** `abwesenheitTor.zurueckziehen` comme la prod : sur un refus non nommé de l'écrivain, le retour est celui de P58 (clé `abwesenheit:zurueck_ehrlich`) ou, sans elle, `antrag: neu`.
- **AN :** même refus → la porte rend ce qu'elle a RELU après le refus : `antrag` = la ligne relue (null et `fehlt: true` si elle a disparu ou porte `deletedAt`), `antraege` = la liste relue. Le chemin écrit (ok), les refus nommés (aus, fehlt, fremd, monatZu) et `entschieden` sur la relecture ne changent pas.
- Fichiers : `src/modules/abwesenheit/repository.js` (deux remplacements de ligne, nombre de lignes inchangé), `src/modules/abwesenheit/luSchalter.js`.
- Banc : `src/modules/abwesenheit/__tests__/p102-zurueck-frisch.test.js` (rouge 3/7 sans le correctif, vert 7/7).
- Écran : aucun changement visible attendu (MaAntragZurueckziehen ne peint que sur `r.ok`). À contrôler, clé AN, en local (`?demo=…`) : MA › Anträge, « Antrag zurückziehen » sur un refus serveur — la demande reste « eingereicht », message « Zurückziehen fehlgeschlagen ».
- Hors paie : aucun fichier sous `src/modules/lohn`, aucun calcul de congé.
