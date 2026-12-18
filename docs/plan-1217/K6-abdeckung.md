# K6 · signaux ↔ catalogue (GÉNÉRÉ par node scripts/signale-1216/abdeckung-pruefen.mjs)

## ① chaque signal mène à un pas du catalogue posé
110 signaux : 99 vers un pas existant (ids moteur), 2 « * » (tout pas qui attend), 9 sans pas avec raison, 0 vers un pas absent.
- bg_anzeige_frist : Die BG-Anzeige selbst geschieht außerhalb der App (kein Schritt im Katalog aus dem Code).
- v2_pilot_anhalten : Technisch: Pilot-Steuerung der V2, eigene Entscheidung der Geschäftsführung (kein Schritt im Katalog).
- v2_vergleich_abweichung : Vergleich des Zwillings mit der Wirklichkeit (concept R11): kein Schritt im Katalog.
- v2_freigabe_neu_pruefen : Neuberechnung des Zwillings (concept 16.8): die Freigabe selbst ist kein Schritt im Katalog.
- ressource_zurueck : Rückkehr einer Ressource (concept 7.8, Rückkehr erkannt im Zwilling): kein Schritt im Katalog.
- push_fehlt : Technik: betrifft jedes Konto selbst.
- kv_spiegel_fehler : Technik: nur der Admin kann es beheben.
- dauerauftrag : Ein selbst gesetzter Auftrag, kein Ablauf.
- nachricht : Kommunikation (Chat, Team, Dispo), kein Ablauf.

## ② chaque Ablauf déclenchable a son signal
88 Abläufe déclenchables (1er pas : ereignis, folge, zeitplan) ; 6 cités par un signal ; 82 classés :
- **eigene_folge** (17) : suite immédiate du geste de la MÊME personne (même écran, même profil) : elle est déjà là, aucun signal à envoyer
- **automatisch** (28) : fait par l'app ou le serveur sans personne (marquer lu à l'ouverture, synchroniser, nachführen, envoi programmé, émetteur de cloches lui-même)
- **anzeige** (18) : affichage ou lecture à l'ouverture d'un écran : rien à faire pour une personne
- **geschwister** (7) : le signal existe et cite l'Ablauf jumeau (D1/D4) du même geste : la personne est déjà prévenue
- **kette** (11) : pas d'une chaîne (ErsatzKette, Zwilling) : prévenu par le signal « * » kette_schritt_wartet / netz_motor
- **gesperrt** (1) : l'Ablauf ne peut pas se produire aujourd'hui : sa clé est verrouillée par la propriétaire ; aucun signal tant qu'elle l'est (décision de la coordination, 17.12)
- **luecke** (0) : une AUTRE personne doit agir et aucun émetteur n'existe dans le code : trou réel, à décider (il faut du code, pas une donnée)

### Trous réels (classe luecke) — décision demandée : il faut un émetteur dans le code
- aucun

## Contrôle
- aucun écart
