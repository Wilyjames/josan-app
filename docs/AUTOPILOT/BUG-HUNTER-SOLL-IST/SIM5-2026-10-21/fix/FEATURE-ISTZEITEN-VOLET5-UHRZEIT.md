# Volet 5 — Uhrzeit sans re-confirmation (ordre de le propriétaire 22.10, 15 h 12)

**Règle** : un changement d'Uhrzeit sur un chantier/une Schicht n'invalide pas
les Bestätigungen des Mitarbeiter déjà planifiés. Même famille que la
clause 553 : l'empreinte stockée GARDE l'heure (aucune migration), seule la
COMPARAISON l'ignore.

## Cause / geste

- `src/lib/woche.js:109` (`gleicherFingerprint`) : le champ `u` (index 1) sort
  de la comparaison — `statusFuer` (plus de « geändert ») et `torBestaetigt`
  (la paie continue de compter) obéissent tous deux par cette seule porte.
  Ligne réécrite en place (fichier cité par ligne, REMPLACER JAMAIS INSÉRER).
- `src/modules/bestaetigung/versionierung.js:46` (`bestaetigungErneutNoetig`) :
  un changement d'Uhrzeit se range dans `unwesentlich` — l'écran peut le DIRE
  sans rien faire re-signer. Ligne réécrite en place.

Le Mitarbeiter voit le nouvel horaire : ses écrans affichent `D.uhrzeit` du
plan vivant.

## Rouge → vert

- Banc : `src/__tests__/sim5-istzeiten-uhrzeit-ohne-neubestaetigung.test.js`
  (5 clauses : empreinte, statusFuer, ErneutNoetig, témoins contraires d/b/t/f,
  cosmétique).
- `evidence/FEATURE-ISTZEITEN/volet5-uhrzeit/fix/rouge.txt` (3 rouges pour la
  bonne raison, 2 témoins verts) puis `vert.txt` (5/5).

## Bancs voisins mis à jour (jamais supprimés), en nommant l'ordre du 22.10

- `src/__tests__/optimierung.bestaetigung-abschluss.test.js` : « l'heure change
  vraiment » attend désormais `noetig:false` + `unwesentlich` ; le témoin
  d'empreinte passe par la Baustelle.
- `src/modules/bestaetigung/__tests__/logic.test.js` : les cas « Schicht
  déplacée » se déplacent par Baustelle/Treffpunkt ; le cas Uhrzeit atteste le
  NOUVEAU comportement et garde le mordant de la règle verte sur la Baustelle.
- `src/modules/bestaetigung/__tests__/tor.test.js` : la porte de la paie
  refuse toujours une Schicht déplacée (par la Baustelle).
- `agenten-axe-r09…kette-leben-geld-zeit.test.js` : la TARDIVE se déplace par
  la Baustelle.

Rejoué vert : 30 fichiers / 408 tests (bestaetigung, wortlaut-552,
optimierung, r08/r10 consommateurs de l'empreinte). Aucune porte de repository
touchée → pas de Gate Sweep pour ce volet.
