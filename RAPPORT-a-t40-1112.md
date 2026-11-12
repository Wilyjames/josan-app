# RAPPORT A.t40 — T40 « Alerte carburant par le serveur » (branche a/t40-1112, base 33a @bcf6e6d236)

## Fait
- Tranché : la règle du dépassement (verbrauchSchaetzung.js#wochenVerbrauch → verbrauchAlarmGlocken) n'est PAS recopiée en SQL.
  Elle lit plan + Durchführung + Bestätigung + Unterkunft + Fuhrpark + matrice + state:fuelreq (~9 modules).
  Wortlaut l.6093 « Une seule source, aucun second calcul ».
- Migration 20261112402140_t40_ks_schaetzung_glocke_server.sql : public.ks_schaetz_glocken_fuehren(p jsonb).
  Elle prend la sortie EXACTE de verbrauchAlarmGlocken et pose la cloche une fois par dépassement (une cloche vivante n'est jamais réécrite).
  Elle retire hors soll dans le préfixe de la semaine (sans DELETE) et ne s'exécute que par service_role.
  Interrupteur read_from["kraftstoff:alarm_server"] : AUS → {"aus":true}, rien d'écrit.
- Pas de cron dans cette migration : l'exécutant serveur qui fait tourner le même JS est hors périmètre → DEMANDE 20261112T080759Z-A_t40-A_chef-lib-w8xl.
- FAUTE signalée : VerbrauchWoche.jsx:236 (useEffect de VerbrauchAlarm) doit se taire quand le serveur mène (propriétaire kraftstoff).

## Bancs
- src/__tests__/t40/ks-schaetz-glocke-server-pglite.test.js : 7/7 verts ; T40_OHNE=1 (sans la migration) : 6 rouges, 1 vert (la fixture JS).

## POINT D'ARRÊT
en cours
