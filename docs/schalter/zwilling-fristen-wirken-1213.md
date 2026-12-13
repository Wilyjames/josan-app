# zwilling:fristen_wirken_1213

**Clé** : `read_from["zwilling:fristen_wirken_1213"] = "an"` (AUS par défaut). Z1, correction de l'audit A (« les Fristen
ne règlent rien dans l'app »). Code : `src/modules/zwillingRegler/leitstand/fristenWirken.js`.

**AN**
- Les Fristen réglées (`zwilling_frist`, la portée la plus précise : profil, projet, firma) sont lues une fois par le
  client (`zwilling_fristen_wirksam`, gardées 10 minutes) et AGISSENT :
  - moteur des Abläufe (`src/modules/tagesbericht/ablauf.js`, échéance de la tâche d'une étape) : sorte `schritt`,
    élément `<modèle>#<n°>`, jours ouvrés ;
  - file de décisions (`src/lib/entscheidungen.js`, fenêtre d'urgence avant le départ d'une Schicht, 72 h hier) : sorte
    `vorwarnung`, élément `abfahrt`, heures ;
  - objectifs du ch. 11 (clé `zwilling:leitstand_voll_1213`) : sorte `objektiv`.
- Une Frist dans une autre unité que celle attendue est ignorée (la valeur d'hier vaut) ; tant que rien n'est lu, la
  valeur d'hier vaut.
- Regler : onglet « Fristen » (5 sortes × 3 portées) : chaque Frist connue, la valeur d'hier, les valeurs réglées par
  portée ; la Leitung règle ou retire (porte d'hier `zwilling_frist_setzen`, trace dans le journal et le Verlauf).

**Côté serveur (lot F2B, migration `20261213700000_zwilling_f2b_leitstand.sql`)** — les fonctions du serveur lisent
`zwilling_frist_wert` par une aide (`zwilling_frist_wirkt_num/_int`) : clé AUS, Frist absente, autre unité → la valeur d'hier.
Greffes d'une ligne (remplacement exact, compté, marqué `f2b:<n>`), **posées par un geste explicite** et non à la pose de la
migration : `select public.zwilling_f2b_anwenden()` (Geschäftsführung ou service_role, clé allumée) ; retour au caractère près :
`select public.zwilling_f2b_zurueck()`. Ordre de pose : allumer la clé, puis le geste ; éteindre : le geste retour, puis la clé.
- délai d'une étape d'Ablauf du Netz (`netz_motor_vorgang_oeffnen`) : sorte `schritt`, `<ablauf>#<nr>`, werktage ;
- paliers de relance du Netz (`netz_motor_ticken`) : `relance`, `netz:<erinnerung|vertretung|leitung|gf>` puis
  `<ablauf>#<nr>:<palier>`, werktage (un palier éteint hier reste éteint) ;
- « Aufgabe eskaliert » (`aufgabe_eskalation_soll`, 24 h hier) : `relance`, `aufgabe_eskalation`, stunden (texte compris) ;
- relances de confirmation (`bestaetigung_erinnern`, `bestaetigung_einsatzplanung_erinnern`) : `relance`,
  `bestaetigung:1|2`, `bestaetigung_einsatzplanung:1|2`, tage (1 et 3 hier) ;
- waechter TÜV / Führerschein du serveur (`_fz_tuev_soll`, `_fz_tuev60_soll`, `_fz_fs_soll`, `_fz_fs60_soll`) : `vorwarnung`,
  `<signal>#1..3`, tage (60/30/7 hier) ; seuils seulement, décroissants, sinon hier ; la priorité reste celle d'hier.

**Non branché** (reste) : le gardien du NAVIGATEUR TÜV / Führerschein garde ses seuils (sous la clé T6a seulement) ; les autres
seuils codés des producteurs de la file.

**AUS** : les délais d'hier à l'identique (banc `leitstand-voll-1213-schirm`, ① « les délais d'hier restent »).

**Migration** : dans `20261213140000_zwilling_leitstand_voll.sql` (`zwilling_fristen_wirksam`, 55000 clé éteinte) ; côté serveur :
`20261213700000_zwilling_f2b_leitstand.sql` (inverse `supabase/rollback/20261213700000_zwilling_f2b_leitstand_inverse.sql`).
Banc : `src/modules/zwillingRegler/leitstand/__tests__/f2b-leitstand-1213-pglite.test.js`.

**Retour** : `read_from` sans la clé.
