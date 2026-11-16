# Interrupteur `planung:arbzg_nacht` (FAUTE-A2-plan-09, train 38)

Décision du propriétaire (13.11) : option A, la règle de nuit légale, sous AUS.

- Clé : `read_from` → `planung:arbzg_nacht`. Valeur d'allumage : `"an"`. Absente = AUS.
- AUS (défaut) : rien ne change, au bit près.
  - La mesure, le jugement, la carte d'écran et la porte d'écriture sont ceux d'avant.
  - Le constat « Nachtarbeit nicht bewertet: Regel nicht gewählt » reste, et `nachtRegel: true` donne toujours « frei ».
- EIN : la règle de la loi est jugée.
  - Nachtzeit = 23:00 à 06:00, heure de Berlin (ArbZG §2 III).
  - Nachtarbeit = plus de deux heures dans la Nachtzeit (§2 IV), comptées au jour de début du service.
  - Une journée de nuit dépasse-t-elle huit heures ? Alors la moyenne décide (§6 II) : au plus huit heures par jour ouvrable, sur quatre semaines ou sur le mois civil.
    - Le choix se fait dans `arbzg.nachtAusgleichszeitraum` = `"4_wochen"` | `"kalendermonat"`. Il n'y a pas de défaut : sans choix, le constat sort « nicht bewertet ».
    - Au-delà de dix heures, le plafond existant refuse déjà.
  - Le constat s'appelle « Nachtarbeit über acht Stunden » (regel `nacht`). L'exception de la GF reste possible.
  - La carte d'écran `arbzgMap(week, { nacht: true })` porte le motif « Nacht > 8h ». `vorwarnungen({ nacht: true })` le dit « Nachtarbeit über acht Stunden ».
- SIMPLIFICATION ÉCRITE : la maison ne sait pas qui est Nachtarbeitnehmer (§2 V). Elle juge donc chaque service de nuit comme celui d'un Nachtarbeitnehmer.
- Les nuits du changement d'heure se mesurent en minutes réelles : 6 h au printemps, 8 h à l'automne.
- Câblage :
  - Fait sans jeton : la porte d'écriture (`arbzgSchreibTor`, `arbzgZelle`) lit l'interrupteur elle-même.
  - Demande un jeton App.jsx : l'affichage. App.jsx appelle `arbzgMap(week)` sans l'option et ne connaît pas le motif neuf (l.6303 du 13.11). Le motif n'y apparaît donc pas tant que ce câblage n'est pas fait.
- Code : `src/lib/arbzg.js`, `src/lib/arbzgSchreiben.js`, `src/modules/assistent/arbzgZelle.js`, `src/lib/planungsAssistent.js`, `src/modules/assistent/vorwarnen.js`.
- Banc : `src/__tests__/audit-a2-plan-1113/arbzg-nacht.rouge.test.js`.
- LIMITES CONNUES (remarques de M2.s-lib37, 13.11), à lire avant tout allumage :
  - ① La porte d'écriture ne refuse jamais la nuit. Elle ne reçoit aucune période passée (`bis`, historique). La moyenne n'est donc jamais mesurable à la porte. Le constat sort « nicht bewertet » : un avertissement, pas un refus.
  - ② Le serveur ne connaît pas la règle de nuit. La porte du serveur (migration A2) ne juge que le plafond et le repos. Une écriture qui passe à côté de l'app n'est pas jugée sur la nuit.
- Allumage : staging, puis sonde, puis prod. Retour : `value - 'planung:arbzg_nacht'`.
