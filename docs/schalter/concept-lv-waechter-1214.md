# concept:lv_waechter_1214

**Clé** : `read_from["concept:lv_waechter_1214"] = "an"` (AUS par défaut). AUTO-GELD (14.12.2026), concept #133
(audit AUTO-LN, bus dc5217fce0) : les deux sens qui manquaient à l'organe « sens », LV-Wächter et Pflichten-Deckung.
Il faut AUSSI les deux clés de la file : `zwilling:alle_sinne_1213` et `zwilling:ein_zustand_1213`.

**AUS** : l'app d'hier à l'octet. Les deux constructeurs rendent `null`, rien n'est bâti, aucun appel ne part.
Aucune migration, aucun planificateur neuf : la publication passe par `zwilling_fakten_melden` (déjà en prod).

## Ce qui part (clé AN)
- **LV-Wächter** (`src/modules/projekte/lvWaechterSinn1214.js`, posé dans `LvWaechter.jsx`, monté par
  KoordinationWaechter chez un profil qui écrit `projekte`) : relit les cloches que le Wächter calcule déjà (`lvAlarme`,
  ou `lvAlarmeTracker` quand le Tracker est AN) ; un constat par Los en alarme et un pour la somme totale du projet ;
  émetteur `lv_waechter`, règle `lv_waechter`, objet `projekt` (référence hachée), titulaires de la cloche
  (Projektmanager, GF), Frist +7 jours, titre de la cloche (projet · Los · étape). **Jamais** son texte (restes en euros).
- **Pflichten-Deckung** (`src/modules/pflichten/pflichtenDeckungSinn1214.js`, posé dans `PflichtenDeckung.jsx`, dossier
  du Mitarbeiter dans la Verwaltung) : UN constat agrégé par Mitarbeiter (nombre d'obligations « Nachweis fehlt »,
  « abgelaufen », « abgelehnt » ; Frist la plus proche ; « sperrend » → rot) ; titulaire Verwaltung ; objet `person`
  (référence hachée). Ni nom, ni type de pièce ; une pièce médicale ou sans catégorie ne compte jamais ; « nicht bewertet »
  n'est pas un manque. Émetteur `pflichten_<hash>` par Mitarbeiter : ouvrir un autre dossier ne ferme pas le premier.

## Allumer
1. Vérifier que `zwilling:alle_sinne_1213` et `zwilling:ein_zustand_1213` valent « an ».
2. `read_from["concept:lv_waechter_1214"] = "an"`. Aucun déploiement, aucune migration.

## Retour
Couper la clé : plus rien ne part. Les faits déjà publiés restent dans `zwilling_fakten` et se ferment d'eux-mêmes quand
plus aucun témoin ne les redit (règle de la file) ; rien n'est effacé.

## Bancs
`src/__tests__/concept-lv-waechter-1214/lv-waechter-sinne.test.jsx` (rouge à 46145857ee, vert après ; UTC et Berlin).
