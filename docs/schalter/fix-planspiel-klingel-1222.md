# `fix:planspiel_klingel_1222` — Planspiel · die Stadt liest neu, wenn sich die Lage einer Schicht ändert

**Clé** : `read_from["fix:planspiel_klingel_1222"] = "an"` — AUS par défaut (absente). Clé client seulement, sans migration.
**Empfehlung: an** — lecture seule. Banc du lundi 05:40 (audit du Chef § 10, « un écran garde l'ancienne situation sans signaler son retard »).

**Profil** : alle Profile, die die Stadt sehen. Kein Recht wird erweitert, nichts wird geschrieben.

**Avant (AUS)** : une ville restée ouverte ne relisait son plan que si le Wochenplan, un LN, une Freigabe ou la Koordination changeait. Une Krankmeldung, une Bestätigung, une Absage ou un Konstat ne déclenchait rien ; l'heure « Live · Stand » avançait quand même avec la relecture du Verlauf. Dix minutes après une absence confirmée, la Baustelle disait encore « alle Schichten bestätigt ».

**AN** (`src/modules/planspiel1215/lesen/klingel.js`, `LAGE_SCHLUESSEL`) : absence, réponse, refus, envoi du plan, constat, présence, clôture, disponibilité, pièce, Stammdaten, projet, véhicule, lit, matériel et trajet réveillent la même lecture que le Wochenplan, au plus une fois par fenêtre de 2 secondes. Chats, notifications et paie : toujours rien.

**À allumer avec** : `planspiel:jumeau_live_1218`.

**Standardwerte** : clé absente = AUS = les mêmes réveils qu'hier.

**Rückweg** : clé absente ou ≠ "an". Rien ne reste.
