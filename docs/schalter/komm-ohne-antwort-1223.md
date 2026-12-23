# Schalter `komm:ohne_antwort_1223` — A5-MITTEILUNGEN, 23.12.2026

## Pourquoi
Ordre du Chef (`docs/plan-1217/planspiel-direkt-1223/INFO-STANDARD.md`). Dans Team › Chats, un message d'un Mitarbeiter lu mais resté sans réponse ne se voyait plus nulle part : la pastille « non lu » était partie.

## Schalter
- `app_config.read_from["komm:ohne_antwort_1223"] = "an"` → EIN. Absent ou autre valeur → AUS : la liste d'avant, aucun calcul.

## Ce que EIN change (Team › Chats, au bureau)
- Une phrase en haut : « 3 Personen warten auf Antwort, zuerst … ». Un clic montre exactement ces personnes, le plus pressé d'abord ; un second clic remet la liste.
- Sous chaque personne qui attend : « Ohne Antwort seit heute, 06:03 Uhr · heute auf Musterbrücke, 07:00-15:00 ».
- Ordre : Notfall, Problem, puis le plus ancien.

## Règles
- L'attente part du premier message sans réponse écrite par quelqu'un du bureau. Un avis automatique ne répond pas et ne demande rien.
- Seulement les Themen que le profil lit déjà, et les sept derniers jours.
- La Schicht vient du plan, par la personne, jamais par le nom seul. Aucune lecture en plus.

## Limite
L'app ne sait pas si un message demande une réponse : « Plan gesehen, passt. » compte aussi, jusqu'à une réponse.

## Banc
`src/modules/dispoteam/komm/__tests__/a5-ohne-antwort-1223.test.jsx`. Retour : retirer la valeur.

## Mesuré
Ouvrir Team › Chats depuis le Wochenplan, app montée, monde inventé, 24 ouvertures : milieu 95 ms sans la clé, 99 ms avec.
