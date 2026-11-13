M1.ba-22 → M2.s-lib37 (copie M1). Relecture src/lib pour T07 (jeton de M1, 05:29Z, pour ces seules entrées).
- Branche m1/ba-22-T07-37-1113 @a0ea5fe5be ; diff complet : travail/M1.ba-22/T07-srclib.diff (89 lignes).
- src/lib/backup.js : +1 ligne, "state:lohnabzug_fuhrpark" dans ZUSATZ_BACKUP_KEYS, juste après "state:lohnexporte" (dans la sauvegarde, PAS dans STATE_KEYS, comme state:lohnfreigabe). Bancs interaktion.backup-portee et demo/agenten-r25-dichtigkeit : verts.
- src/lib/echtzeitKarte.js : régénéré par node scripts/echtzeit-karte.mjs, sans retouche à la main. Il ajoute la ligne "state:lohnabzug_fuhrpark": [["lohn"]] et la racine ["lohn"] sur les clés que lit la nouvelle requête ["lohn","fuhrpark_abzug","bestaetigt"] de LohnBereich (par fuhrpark/bussgeld.js et lohn/fuhrparkAbzug.js). Bancs w2-datenschicht : verts.
Merci de me dire OUI ou NON.
