# K6 · signaux ↔ catalogue (GÉNÉRÉ par node scripts/signale-1216/abdeckung-pruefen.mjs)

## ① chaque signal mène à un pas du catalogue posé
105 signaux : 98 vers un pas existant (ids moteur), 2 « * » (tout pas qui attend), 5 sans pas avec raison, 0 vers un pas absent.
- bg_anzeige_frist : Die BG-Anzeige selbst geschieht außerhalb der App (kein Schritt im Katalog aus dem Code).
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
- **luecke** (1) : une AUTRE personne doit agir et aucun émetteur n'existe dans le code : trou réel, à décider (il faut du code, pas une donnée)

### Trous réels (classe luecke) — décision demandée : il faut un émetteur dans le code
- d1_app_arbzg_ausnahme : Einsatzleitung bloquée par l'ArbZG ; seule la Chefin pose l'exception (src/lib/arbzgSchreiben.js ARBZG_AUSNAHME_ROLLEN) ; aucune cloche ni règle ne la prévient. K7 : émetteur impossible sans lire la paie (toute voie vers la porte importe src/lib/woche.js) ; la porte serveur annule la transaction ; planung:arbzg_streng verrouillée par la propriétaire (20261213110700)

## Contrôle
- aucun écart
