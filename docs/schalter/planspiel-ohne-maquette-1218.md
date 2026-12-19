# `planspiel:ohne_maquette_1218` — retirer la maquette inventée du Planspiel (Baustellen A · B · C, Krise A · B · C) (fiche rattrapée, C · AUDIT-CLÉS 19.12.2026)

**Clé** : `read_from["planspiel:ohne_maquette_1218"]` = « an ». Absente = AUS : comme hier, la fiche identique à l'octet. Client : `src/modules/v2/ansicht/stadt/V2StadtSchicht.jsx` (`OHNE_MAQUETTE_SCHALTER`) et l'hôte, qui passe `ohneMaquette: true` à `src/modules/planspiel1215/lesen/fiche.js`.

**Profil** : Profile, die den Planspiel / die Stadt öffnen.

**Ce que fait la clé** : AN : la couche ne montre plus les Baustellen A · B · C inventées ni « Krise A · B · C » ; la ville ne montre que le réel (quartiers V2, lesen/quartiere.js) ; la fiche d'un élément renvoie son intérieur réel (zuordnung.gen.json) au lieu du texte figé du relevé V23, le reste « nicht gelesen ». AUS : comme hier.

**État prod (relevé COORD 19.12 05:32Z)** : absente.

**Rückweg** : Immédiat : `update public.app_config set value = value - 'planspiel:ohne_maquette_1218' where key = 'read_from';` — la maquette revient telle qu'hier. Aucune écriture.

**Banc** : `src/modules/v2/ansicht/stadt/__tests__/ohne-maquette-1218.test.jsx` ; `src/modules/planspiel1215/lesen/__tests__/fiche-ohne-maquette.test.js`.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun calcul de paie lu ni modifié par cette clé.

_Fiche écrite après coup à partir du code lecteur et de son en-tête (sources citées ci-dessus) ; elle décrit, elle ne change rien._

## Pose N — Empfehlung (DOSSIER, 19.12.2026, ordre COORD 08:38Z)

**Empfehlung: an** — RETIRE des données inventées (Baustellen A · B · C, « Krise A · B · C ») ; la ville ne montre que le réel, le reste « nicht gelesen ». C'est exactement la règle « pas de chiffre inventé ». Aucune écriture, hors R3.
**À allumer avec** : rien ; à allumer tôt, avant les clés qui ajoutent du contenu à la ville. N'agit que sous `concept:planspiel_1215` (déjà « an » en prod).
**Rückweg** : `update public.app_config set value = value - 'planspiel:ohne_maquette_1218' where key = 'read_from';` (la maquette revient telle qu'hier).
**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Ni paie ni projet.

## Standardwerte und Stand (PLANSPIEL, 19.12.2026, ordre COORD2 12:28Z)

**Standardwerte** : clé absente = AUS (maquette d'hier). Valeur d'allumage : « an » (toute autre valeur, « ein », « true », « AN », = AUS).
Aucun autre réglage, aucun seuil, aucune valeur par défaut côté serveur : la clé est lue côté client seulement.
**Profil** : les 15 profils du bureau qui ont le Planspiel (`PLANSPIEL_PROFILE`, host/schalter.js) ; le Mitarbeiter n'a pas de Planspiel,
la clé ne change rien pour lui.
**Empfehlung: an** (confirmée par le contrôle PLANSPIEL 12:26Z sur la prod 96a863913d : planspiel-kreuz strict 8/8, visuel-390
chefin/verwaltung 1280/390 UTC+Berlin sans « erfunden » ni « A · B · C », 0 erreur, 0 hôte).
**État prod** : « an » en staging et en prod depuis le 19.12. 12:28Z (COORD2, smoke 8/8).
**Rückweg** : `update public.app_config set value = value - 'planspiel:ohne_maquette_1218' where key = 'read_from';`
