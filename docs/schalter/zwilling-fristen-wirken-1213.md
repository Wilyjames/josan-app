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

**Non branché** (reste) : les fonctions Netz côté serveur (escalade, relances) gardent leurs délais ; les autres seuils
codés des producteurs de la file.

**AUS** : les délais d'hier à l'identique (banc `leitstand-voll-1213-schirm`, ① « les délais d'hier restent »).

**Migration** : dans `20261213140000_zwilling_leitstand_voll.sql` (`zwilling_fristen_wirksam`, 55000 clé éteinte).

**Retour** : `read_from` sans la clé.
