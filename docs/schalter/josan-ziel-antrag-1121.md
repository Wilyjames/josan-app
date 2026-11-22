# josan:ziel_antrag_1121

- **Clé** : `app_config.read_from["josan:ziel_antrag_1121"]` — allumée : `"an"` (`schalterAn(K) === true` dans un try/catch : `zielAntragAn`). Absente, `""`, `"aus"`, `"ein"`, `true`, `"AN"` : AUS.
- **Lecteur** : `src/lib/assistent/auftragKatalog.js` (`zielVon`, la cible de l'ordre « Öffnen und zeigen »).
- **État à la livraison** : AUS (clé neuve, 21.11.2026, lot 4 de `m3/smart-fin-1121`). Aucune migration.

## Pourquoi
Vu au navigateur (local, démo) : « Zeig mir die offenen Anträge », puis « Ja, ausführen », ouvre le Wochenplan. La grammaire n'a pas d'objet « Antrag » ; la cible par défaut de « zeig » est le plan, qui ne montre aucun Antrag.

## AUS (défaut)
La cible d'hier : le plan.

## AN
Une phrase « zeig » sans objet lu qui porte le mot entier Antrag / Anträge / Anträgen ouvre la vue `antr` (l'écran des Anträge). Un objet lu garde son écran (« Urlaub » → Abwesenheiten, « Tankbeleg » → Kraftstoff…). « Beantrage … » n'est pas le mot « Antrag ». Un profil sans la vue reçoit le refus habituel de la navigation, pas le plan à la place. Aucun droit ne change.

## Preuve
`src/lib/assistent/__tests__/ziel-antrag-1121.test.js` (témoin des cartes ; AUS = plan ; AN = `antr` ; six phrases témoins inchangées).

## Retour arrière
Retirer la valeur.
