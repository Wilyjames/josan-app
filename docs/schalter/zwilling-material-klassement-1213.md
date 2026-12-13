# zwilling:material_klassement_1213

**Clé** : `read_from["zwilling:material_klassement_1213"] = "an"` (AUS par défaut). Lot N4, 13.12.2026, ligne 135 du
tableau final (organe « propositions classées pour le régulateur », part Material).

**AN** : les Vorschläge du radar Material sont rangés par leur effet, comme les propositions du Planungsassistent.
- **Mesure** : les heures des Schichten planifiées des 14 prochains jours qu'ils touchent. C'est la même mesure que le
  Zwilling (`conceptReste/plan.js`) et le même tri (`conceptReste/effekt.js#nachEffektSortieren`).
- **Ce que touche chaque Vorschlag** :
  - Rückgabe et Ausgabe : le chantier nommé ;
  - Nachbestellen : les chantiers dont le plan prévoit l'article.
- **Sur chaque carte**, l'effet est écrit : « Betrifft n Schichten · h Std. · ab dd.mm. », ou « Keine geplante Schicht in
  den nächsten 14 Tagen ».
- **Plan non lu** : aucun tri, et « Wirkung nicht gemessen ».

**AUS** : la liste du radar telle quelle.

**Code** : `src/modules/material/vorschlagEffekt.js`, `material/components/MaterialVorschlaege.jsx` (nombre de lignes inchangé).
**Banc** : `d-konzept-zeilen.test.jsx` (135). **Retour** : `read_from` sans la clé.

**Pas fait** : le classement commun avec les propositions de personnel dans l'onglet du Planungsassistent. Ce panneau ne lit
pas le Material, et l'y ajouter serait une lecture neuve sur cet écran.
