# `concept:v2_ueberwachung_server_ansicht_1219` — l'écran « Ohne Messung » dans la surveillance (K-R8, compte 3)

**Clé** : `read_from["concept:v2_ueberwachung_server_ansicht_1219"] = "an"` — AUS par défaut (absente), client seulement. Lecteur :
`src/modules/v2/ansicht/ueberwachung/server1219.js#ueberwachungServerAnsichtAn` (`schalterAn(clé) === true` : « an » strict).
N'a d'effet que dans l'écran de `concept:v2_ueberwachung_1218` (Selbstständigkeit · Überwachung) ; montrer seulement avec
`concept:v2_echte_daten_1217` AN.

**Profil** : nur die Geschäftsführung, die unter „Selbstständigkeit“ die Überwachung öffnet. Disponenten und Mitarbeiter sehen dieses
Fenster nicht.

**Ce que fait la clé AN**
- Une carte « Ohne Messung » (« Am Server geprüft, auch ohne offenen Browser ») sous la carte principale : par source (« Kompass-Prüfungen »,
  « Befunde der Assistenten », sinon « Weitere Prüfungen ») — « 2 Prüfgruppen ohne Messung seit 19.12.2026, 07:15 · 4 Befunde offen,
  Stand ungeprüft » (heure de Berlin, TT.MM.JJJJ). Aucun nom de groupe technique. Les périodes finies sont comptées à part.
- La phrase « „Ohne Messung“ heißt weder „nicht mehr gemeldet“ noch „geschlossen“ … ».
- Le registre « am Server » gagne la ligne du job `v2-ueberwachung-waechter` (Bereich « Zwilling und Vernetzung »).
- Non lu, refus (55000 : clé serveur AUS ; 42501), fonction absente (migration non posée), hors ligne : dits tels quels, jamais un 0.
- Une seule lecture (`zwilling_ueberwachung_luecken_lesen`), aucune écriture.

**Empfehlung: an** — en même temps que `concept:v2_ueberwachung_server_1219`, une fois la migration 20261219691900 appliquée.

**Standardwerte** : aucune valeur à régler à l'écran (limite affichée : 120 minutes, `server1219.js#GRENZE_MINUTEN`).

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucune donnée de paie ni de projet lue ni affichée.

**Rückweg** : clé absente ou ≠ "an" → écran identique À L'OCTET au code d'avant (banc : le code de la base e47cec2c41 et le code
d'aujourd'hui rendent le même HTML pour chaque valeur non « an », avec/sans la clé datum ; contre-épreuve AN → différent). Rien n'est
écrit : rien à défaire.

**Banc** : `src/modules/v2/ansicht/ueberwachung/__tests__/ueberwachung-server-1219.test.jsx` (UTC et Europe/Berlin, sous le surveillant de paie).
