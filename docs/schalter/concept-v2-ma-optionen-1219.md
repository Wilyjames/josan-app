# concept:v2_ma_optionen_1219 — V2 · Carte MA : « Verhinderung melden » et « Rückfrage stellen » (concept 10.5, l. 804 ; audit AUDIT-10-5-12 lot L4 ; compte 2, lot F15)

**Clé** : `read_from["concept:v2_ma_optionen_1219"] = "an"` — AUS par défaut (absente).
Lue par `src/modules/v2/ansicht/maoptionen/schalter.js` (`maOptionenAn`). Hôte : `src/modules/v2/ansicht/terrain/V2TerrainMa.jsx`,
relais `v2TerrainHeld` (ligne existante complétée, import sur une ligne d'import existante : 0 ligne ajoutée). Aucune épingle, rien dans App.jsx.

**Profil** : Mitarbeiter (Heute, unter der Karte „Was sich für dich geändert hat“). Nicht in der geliehenen Ansicht (nurLesen).

**Empfehlung: an** — zusammen mit `concept:v2_ecran_terrain_1217` (die Optionen hängen an der Karte ; ohne Terrain-Karte erscheinen sie nicht).

**Rückweg** : clé absente ou ≠ "an" → `maOptionenDazu` rend `null` : le rendu de la carte terrain est identique à l'octet (banc
`src/modules/v2/ansicht/maoptionen/__tests__/ma-optionen-1219.test.jsx`). Rien monté, rien lu.
En base : rien n'est écrit, aucune migration ni table — après l'arrêt de la clé, rien ne reste et rien n'est à défaire.

## Ce que fait la clé
Sous la carte terrain du Mitarbeiter, deux options directes (concept 10.5 : « confirmer, signaler un empêchement, demander une
clarification, consulter le changement » — confirmer/consulter existaient déjà via « Schicht öffnen ») :
- **Verhinderung melden** → `q.onTab("antr")` : ouvre l'écran **Anträge** existant de l'app Mitarbeiter (Krankmeldung, Sonstiger Antrag…).
- **Rückfrage stellen** → `q.onChat()` : ouvre le **Team-Chat** existant.

Aucun motif d'absence demandé ni affiché sur la carte. Geste absent → bouton désactivé « Gerade nicht möglich ».
Cibles ≥ 2.75rem, en bas de la carte (zone du pouce), mot + icône.

## Valeurs par défaut (posées)
Aucun seuil ni délai : les deux options sont toujours offertes quand la carte est montrée (source : concept 10.5, l. 804).
Aucun signal créé (pas d'entrée signalPlan nécessaire).

Aucune écriture serveur, aucun envoi, aucune migration. Lohn/Projekte : manuell, auf Wunsch des Chefs — rien lu, rien écrit.
