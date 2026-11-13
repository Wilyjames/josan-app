RENDU M1.a3-sql — audit SQL métier kvs_ / uebernahme_ (ee18deeb2c)
Branche m1/a3-sql-1113 @c372bb7476 · rapport docs/AUDIT3-1113/a3-sql.md · 0 signature.

Lu en entier : les 12 kvs_ lues en partie au 2e tour, les 84 enveloppes kv4 (contre le client et kv_spiegel_quellen), les 38 parités sur mesure, et les 20 uebernahme_ jamais lues. Les 87 parités génériques ne sont pas relues (relevé du 2e tour).
Droits : les 294 fonctions ne sont exécutables que par postgres et service_role. Aucun SECURITY DEFINER sans garde.

MAJEUR (1) : A3-a3-sql-01. fahrzeuge.notiz et daten (l'objet KV entier) sont lisibles par tout compte connecté (policy using(true)), alors que le KV refuse state:fuhrpark. Mesure PGlite : 7 comptes sur 7, dont 5 sans le droit KV. Prod : notiz remplie 46 fois sur 48.
Banc : src/__tests__/audit3-1113/a3-sql/a3-sql-01-fahrzeuge-notiz-pglite.rouge.test.js. 5 verts, 1 ROUGE sur ee18, sous le piège v2 @497c453ffc, tentatives sortantes : 0.

Moyennes (11) :
- le conducteur aktueller_mitarbeiter_id est figé, et d'autres colonnes de liaison aussi ;
- parités aveugles : stammdaten (départs, steuerklasse, vertrag), verwaltung_dokumente (deleted_at), monatsabschluss, verwaltung, plan, bestaetigungen ;
- kvs_chat : la partie archiv n'est pas miroitée, et notify ne reconnaît plus l'interlocuteur ;
- rechnreg et koordination : doublons d'id ;
- specs kv4 incomplètes : fuelreq, ln_postfach, fuhrpark (fahrzeugeArchiv), finanzen.

Latentes uebernahme_ (15, mineures tant qu'on ne les rejoue pas) : Q4 et Q5 mesurent 0 dégât en prod. Mineures vivantes : 5.

Piste hors périmètre : glocke_uebernehmen (table notifications, lue en prod) range un refus sans motif comme un accusé. Le comptage proposé est dans le rapport.

Suite : je deviens porteur sur m1/a3-sql-fix-1113. Je demande un numéro de migration à A.mig pour A3-01, sous l'interrupteur AUS fuhrpark:fahrzeug_notiz_eng.
