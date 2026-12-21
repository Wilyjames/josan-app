# team:gesendet_zurueckziehen_1121

- **Clé** : `app_config.read_from["team:gesendet_zurueckziehen_1121"]` — allumée : `"an"` (`schalterAn(…) === true`). Absente, `""`, `"aus"`, `"ein"`, `true`, `"AN"` : AUS.
- **Lecteur** : `src/modules/maTeamB1/gesendetZurueckziehen.js` (`gesendetZurueckAn`, `gesendetZurueckZeigen`), appelé par `src/modules/maTeamB1/GesendetBlatt.jsx` l.40.
- **État à la livraison** : AUS (clé neuve, nuit du 21.11.2026, n°151, lot `m8/nuit-antrag-zurueckziehen-1121`). Aucune migration, aucun droit.
- **Suppose** : `abwesenheit:selbstrueckzug` = `"an"` (déjà « an » en prod) — sans elle le bouton n'apparaît nulle part, clé allumée ou non.
- **Défaut** (constat 7ub6) : dans Team › Für dich › Gesendet › détail, le Mitarbeiter ne trouvait pas « ↩ Antrag zurückziehen » ; le bouton ne vivait que sur l'ancien écran Anträge (atteint par une cloche ou « Anträge & Belege »).

## AUS (défaut)
La feuille d'aujourd'hui, octet pour octet (banc témoin).

## AN
Sur une demande d'absence NON tranchée (eingereicht, in_pruefung), hors vue empruntée : la feuille montre « ↩ Antrag zurückziehen », sous le détail, dans la ligne du geste « Änderung beantragen » (bouton à 44 px). Le geste est le composant existant `MaAntragZurueckziehen` : question, motif obligatoire, porte `abwesenheitTor.zurueckziehen`, refus nommés (mois clos, demande disparue, d'un autre, déjà tranchée). Après le retrait, la ligne dit « zurückgezogen ».

## Ce qui ne change pas
La porte de retrait, ses refus et le serveur (garde « schrumpfen_verboten ») ; l'ancien écran Anträge ; aucun droit ajouté.

## Preuve
`src/__tests__/nuit-1121-personal/n151-gesendet-zurueckziehen.test.jsx` (AN, contre-cas, témoin des cartes).

## Retour arrière
Retirer la valeur.
