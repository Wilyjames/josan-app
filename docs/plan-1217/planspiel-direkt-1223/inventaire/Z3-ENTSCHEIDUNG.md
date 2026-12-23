# Inventaire Z3-ENTSCHEIDUNG (code de 3ad4ba9ac80)

La page « Entscheidungen » (`/entscheidungen`, vue `entscheidungen` de `koordination/components/GfCockpit.jsx`) s'ouvre chez Administrator, Geschäftsführung et Qualitätsmanagement. Clé `zwilling:nach_planspiel_1223` allumée, elle montre d'abord les décisions du Planspiel. Éteinte, rien ne change.

| Hier | Code | Avec la clé |
|---|---|---|
| File des décisions : filtres Alle, Kritisch, Meine, Qualität, nicht gemessen ; recherche | `koordination/components/Entscheidungsfeld.jsx` | la même, sous « Bisherige Ansicht » |
| Par carte : Öffnen, Übernehmen, Delegieren, Schließen, Dossier öffnen | même fichier | les mêmes, au même endroit |
| « Entscheidung anlegen » (dossiers V2 : options, Quellen neu prüfen, wählen, versions) | `v2/ansicht/entscheidung/EntscheidungAnlegen.jsx` | pas touché. Reste caché à tous : `hatRecht` est appelé sans profil |
| Options, personnes, heures, véhicule, trajet, lit | seulement dans le Planspiel | premier niveau |
| Mehrkosten d'un Weg | seulement dans la page du Planspiel (`seite/kosten.js`) | premier niveau, pour qui voit déjà les montants |
| Prendre un Weg | « In der App übernehmen », depuis le Planspiel | la même feuille, seulement si `planspiel:fassung_geste_1223` est allumée |
| Ce qui a été décidé et l'issue | `ENTSCHIEDEN`, dans le Planspiel | deuxième partie de la page |

**Pas une décision** : un cas sans Weg à choisir (Tankbeleg, Aufgabe, Rechnung, Leistungsnachweis). Il reste dans « Mein digitaler Zwilling ».

**Le dossier seul, pour Z1** : `EntscheidungDossier` (`zwillingNeu/entscheidung/Anschluss.jsx`), props `fallId`, `FAELLE`, `DRAN`, `gelesen`, `profil`, `onErledigt`. Il ne lit rien. Il rend null si le cas n'est pas une décision ou n'est pas chez ce profil. Sans `KOSTEN`, qui voit les montants lit « nicht gelesen ».
