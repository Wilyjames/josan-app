# Volet 3 — Le miroir du Mitarbeiter (ordre 22.10, 15 h 05)

**Règle** : toutes les Istzeiten d'un Mitarbeiter se REFLÈTENT dans son
compte, et toute CORRECTION s'y voit — la valeur corrigée ET le fait de la
correction. RIEN n'attend un OK (dit trois fois) : la correction du
Lohn-Manager s'affiche dès qu'elle est écrite, par les motifs de la maison
(badge, Verlauf déjà tracé par la porte, cloche déjà envoyée par elle) —
aucune bande jaune de confirmation.

## Les décisions (délégation du 22.10, 10 h 20)

1. **UN SEUL ARBITRE.** Le miroir ne recompose rien : `spiegelFuer`
   (`src/modules/zeitbefund/spiegel.js`, nouveau, PUR) pose la question à la
   carte des Befunds (`leser.js`, Wortlaut 226) et tranche par `istEinsatz`
   (lib/lohn.js) — LE MÊME arbitre que la paie : décompte du Lohn-Manager
   d'abord, relevé « ok » ensuite, plan sinon. L'écran du Mitarbeiter dit
   donc exactement les minutes que son bulletin de paie retiendra.
2. **Le relevé « offen » (wird geprüft) reste au plan** dans les totaux : le
   miroir dit ce que la paie retient, jamais une 2e vérité. La déclaration en
   attente reste visible sur le Plan (ligne « 🕒 Ist », inchangée). Ce « OK »
   là est celui de la PAIE sur la déclaration du Mitarbeiter — pas un OK du
   Mitarbeiter sur une correction : la règle de le propriétaire vise le second.
3. **Carte absente (vague de chargement)** : le plan tient lieu de reflet et
   `gemessen:false` le DIT — jamais un faux « rien n'est corrigé ».

## Où ça vit

- `src/modules/zeitbefund/spiegel.js` (nouveau) : `spiegelFuer(e, karte)` →
  `{ echt, von, bis, istZeit, abrechnung, gemessen }`.
- `src/legacy/App.jsx` (24+/24−, chaque hunk équilibré — citations tenues) :
  · la carte `befund` descend du shared jusqu'à `MA` → `MaStunden`/`MaPlan` ;
  · **MaStunden** : en-tête, Verlauf Tag/Woche/Monat et sparkline comptent
    `sp.echt` (les minutes de la paie) ; la journée porte son badge —
    « korrigiert » (ambre, title « Stunden vom Lohn-Manager abgerechnet »)
    quand un décompte commande, « Ist » (vert) quand un relevé confirmé a
    remplacé le plan ; le Verlauf par semaine se regroupe depuis la MÊME
    liste refletée que l'en-tête (l'écart n°320/n°321 ne peut plus naître) ;
  · **MaPlan**, ligne « 🕒 Ist » : le décompte du Lohn-Manager s'affiche
    (chip ambre « Stunden vom Lohn-Manager abgerechnet : X h », title =
    catégorie + motif) — sans attendre un OK.
- i18n : clés existantes réutilisées (« korrigiert », « Ist », « Stunden vom
  Lohn-Manager abgerechnet ») ; UNE clé neuve (le sous-titre du VERLAUF),
  posée en fin des cinq blocs d'`i18n.auto.js`.

## Rouge → vert

- `src/modules/zeitbefund/__tests__/sim5-istzeiten-spiegel-mitarbeiter.test.js`
  (5) : ① plan dit comme tel ; ② relevé « ok » = la minute de la paie
  (Pausenregel comprise) ; ③ « offen » = le plan tient, comme la paie ;
  ④ décompte visible AUSSITÔT, valeur + fait (kategorie, texte), et la paie
  dit la même minute ; ⑤ carte absente = plan + `gemessen:false`.
- `evidence/FEATURE-ISTZEITEN/volet3-spiegel/fix/rouge.txt` puis `vert.txt`.

## Bancs voisins

`n190…zaehlte-nur-das-bestaetigte` ⑬ épinglait la lecture
`computeWeek(w).perMA[…]` du Verlauf — mis à jour en nommant l'ordre (jamais
supprimé) : l'intention (base « zählend », celle de la paie) reste vérifiée,
sur la nouvelle source refletée. Verts : module zeitbefund complet (332),
n235 (Urlaub MaStunden), urgence-1410, szenario200.02, lauf4 leser-anker +
ecran-schirmnamen, szenario.31, axe r08, i18n coverage/doublons/logik,
audit-sprache-schluessel. Lint à zéro.
