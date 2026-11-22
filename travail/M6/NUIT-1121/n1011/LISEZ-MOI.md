# n°1011 — mesure des causes des « Schichten disparues » (demande M3 qvrl, exigée ngn6)
Prod, lecture seule (`begin transaction read only … rollback`), nombres seuls, aucun nom, aucun id.
Lancement par M6 avec `node scripts/v10/balayage/sql-mondes.mjs production "$(cat fichier)"`, APRÈS la relecture de CTRL.
- (a) a-uebertragen-ueberschreiben.sql — event_log aktion aenderung_uebertragen, modus ueberschreiben (94 lignes au total ; payload.details : personen, entfernt, geloescht).
- (b) b-conf2-bestaetigt-case-changee.sql — schicht_bestaetigungen status bestaetigt contre schicht_zeilen.gemeldet_mitarbeiter_id d'aujourd'hui.
- (c) c-glocken-sans-schicht.sql — notifications schicht_zuweisung / bestaetigung_offen contre plan_wochen.tag + schichten.wochentag (correspondance à valider).
- (d) d-periodes-sperre.sql — event_log app_config : changements de planung:vertrag_kontingent_sperre_1119.
Limite connue : en (b), les Bestätigungen gardent la case par schicht_zeile_id ; une ligne recréée par un Übertragen porte un id neuf → comptée « ligne disparue ».
