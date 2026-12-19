# `concept:v2_ueberwachung_server_1219` — la surveillance tourne au serveur, même sans navigateur ouvert (K-R8, compte 3)

**Clé** : `read_from["concept:v2_ueberwachung_server_1219"] = "an"` — AUS par défaut (absente). Lue par le serveur
(`public.v2_ueberwachung_server_an()`, migration `supabase/migrations/20261219691900_v2_ueberwachung_server.sql`, **écrite seulement,
jamais appliquée par K-R8**) ET par le client (`src/modules/zwillingZustand/zustand.js`, pouls). « an » strict ; « aus », « AUS », "",
« true » → AUS. N'agit qu'avec `concept:v2_ueberwachung_1218` AN (c'est elle qui tient le pouls `zwilling_melde_puls`).

**Profil** : keine sichtbare Änderung. Läuft am Server (pg_cron, Job `v2-ueberwachung-waechter`, alle 15 Minuten), auch wenn niemand
die App offen hat. Lesen darf nur die Geschäftsführung (`tagesbericht_ablauf_konto() = 'leitung'`), über die Ansicht-Schalter
`concept:v2_ueberwachung_server_ansicht_1219`. Disponenten und Mitarbeiter: nichts.

**Ce que fait la clé AN**
- Serveur : toutes les 15 min, SANS CLIENT, le gardien `zwilling_ueberwachung_waechter(now)` ouvre une période « ohne Messung » pour chaque
  groupe mesuré (quelle, herkunft) qu'aucun navigateur n'a publié depuis plus de 120 minutes (`seit` = dernier pouls), et la ferme au retour
  du pouls (`bis`). Une seule période ouverte par groupe : 2ᵉ passage et reconnexion sans doublon (index unique partiel).
- Il **ne ferme aucun fait** et n'écrit jamais `ende` : trois états jamais confondus —
  « nicht mehr gemeldet » (un navigateur a mesuré et ne redit plus, 1218), « geschlossen » (fermé par une personne), « ohne Messung »
  (aucune publication : les Befunde restent offen, leur état n'est pas vérifié).
- Client : le Kompass ne publiait que si la mesure changeait (un navigateur ouvert sur une situation stable aurait paru muet). Sous AN, une
  mesure inchangée est republiée au plus toutes les 30 min (même contenu ; `zustand.js#PULS_MS`). Limite dite : le pouls part quand l'app
  recalcule la file ; sans recalcul, il n'y a pas de mesure — « ohne Messung » reste exact.
- Lecture `zwilling_ueberwachung_luecken_lesen()` (Geschäftsführung) : périodes ouvertes d'abord, et le nombre de faits NON protégés encore ouverts.

**Empfehlung: an** (avec `concept:v2_ueberwachung_1218` AN, après application de la migration par COORD2) : sans elle, une absence de
navigateur ne laisse aucune trace — on ne sait pas quand rien n'a été mesuré (concept 13.3, recette R35).

**Standardwerte** : limite 120 minutes (migration, `v_grenze` ; écran `server1219.js#GRENZE_MINUTEN`, banc d'égalité) ; job toutes les
15 minutes (`*/15 * * * *`) ; pouls client 30 minutes (`PULS_MS`) ; lecture : 200 périodes au plus.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucune donnée de paie ni de projet lue ou écrite ; faits protégés exclus des comptes.

**Rückweg** : clé ≠ "an" → le gardien rend `{aus:true}` et n'écrit rien ; la lecture répond 55000 ; le Kompass publie comme hier (banc
`puls-k8-1219.test.js`, chaque valeur non « an »). Inverse serveur : `supabase/rollback/20261219691900_v2_ueberwachung_server_inverse.sql`
(job retiré, fonctions et table des périodes retirées ; faits et pouls gardés).

**Banc** : `src/modules/v2/ansicht/ueberwachung/__tests__/ueberwachung-server-1219-pglite.test.js` (arbre entier des migrations, job rejoué
sans client, sans doublon, faits restés offen, droits, inverse) ; `src/modules/zwillingZustand/__tests__/puls-k8-1219.test.js` (pouls AUS/AN).
UTC et Europe/Berlin, sous le surveillant de paie.
