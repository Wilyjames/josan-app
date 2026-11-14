# Interrupteur `read_from["ketten.ja_an_ersatz"]` — FAUTE-A2-partiels-13 (M2.a2-durch, 13.11.2026, OUI M1 …zgkh)

Code : `src/lib/ketten/repository.js` (`vorbereiten`, branche « dossier existant » ; `JA_AN_ERSATZ_SCHALTER` en fin de fichier).
Banc : `src/__tests__/m2-a2-durch-1113/ja-an-ersatz-schalter.test.js` (AUS, EIN, EIN même remplaçant).
Aucune migration. Côté client seulement. La signature du oui (kette.js:336-346) ne change pas.

## Ce que c'est
Le remplaçant n'est volontairement pas dans la signature du oui (choix écrit, gardé). Tant qu'aucune étape n'est partie, changer de remplaçant gardait les oui donnés : la personne qui avait dit oui pour A avait dit oui pour B sans le savoir.

## AUS (défaut)
Le dossier d'avant, mot pour mot.

## EIN
Quand le remplaçant change avant qu'une étape soit partie :
- les oui déjà donnés retombent (l'étape revient à « offen ») ;
- la ligne « kette_kontext_geaendert » du Verlauf nomme les oui retombés (`details.jaZurueckgesetzt`) ;
- la cloche « Freigabe für einen Ketten-Schritt nötig » part vers les profils qui peuvent redonner le oui.
Un rejeu avec le même remplaçant ne change rien. Après le départ d'une étape, le remplaçant ne se change déjà plus (règle existante).

## Qui perd quoi
Personne ne perd de droit. Un oui doit être redonné pour le nouveau remplaçant.

## Basculer
`… value || '{"ketten.ja_an_ersatz":"an"}'::jsonb …` ; retour : `value - 'ketten.ja_an_ersatz'`.
Aucun texte neuf.
