# zwilling:material_klassement_1213 — RETIRÉE (13.12, t3) : la ligne 135 vit sous `zwilling:q3_konzept_1213`

> 13.12.2026 (Z1, une seule clé) : `MATERIAL_KLASSEMENT_SCHALTER` vaut désormais `zwilling:q3_konzept_1213` ; cette clé-ci n'allume plus rien et sort de la pose 2. Fiche de référence : `docs/schalter/zwilling-q3-konzept-1213.md` (lignes 135 / O3). Le texte ci-dessous est l'histoire de la ligne.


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

## Ergänzung K-FICHES (compte 3, 19.12.2026)
**Empfehlung: aus** — Clé am 13.12 zurückgezogen: wird nicht mehr gelesen (Zeile 135 lebt unter zwilling:q3_konzept_1213).
- **Profil** : kein Bildschirm mehr — die Clé wird nicht gelesen.
- **Rückweg** : Clé auf « aus » setzen oder entfernen — die App von vorher; siehe Abschnitt Retour/Rollback dieser Fiche.
- **Standardwerte** : Keine einstellbaren Werte: die Clé schaltet nur ein oder aus.
- **Lohn/Projekte : manuell, auf Wunsch des Chefs.**
