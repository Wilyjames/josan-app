# D6 · R7 ist-maid — état des lieux et plan court (M2.a2-droits, lecture locale seule)

Base lue : PROD coord/train-ecrans-5 @dcbc08928a. Aucune lecture de staging ni de prod.

## État
- L'outil existe et il est en prod, VERROUILLÉ : scripts/reparatur/r7-ist-maid.mjs (292 l.) + src/lib/reparatur/r7IstMaId.js (règle « sûr »), retour --zuruecknehmen, note docs/IST-MAID/R7-NOTE-DE-JEU.md (S1–S8 staging, P1–P8 prod, Z1–Z4 retour), requête docs/IST-MAID/r7-comptage-ist-maid-sur.sql (comptes par motif, sans nom).
- L'outil n'a jamais été joué : aucune photo backup:daten-reparatur:r7 (audit M4).
- L'écrivain de l'app (pré-requis §0.1) est en prod : repository.js l.473 et 1148, istMaIdFuer. MAIS il ne pose le maId que si la CELLULE en porte un. Une case de cellule sans maId reste sans maId. Cela explique sans doute la hausse 106 (06.11) → 112 (aujourd'hui) : ce ne sont pas des cases « sûres » neuves. À confirmer par les comptes par motif.
- Bancs locaux sur @dcbc08928a, piège v2, tentatives sortantes 0 : r7-ist-maid-pglite + ist-maid-karte + ist-maid-schreiber = 33/33.
  Le banc de l'outil (reparatur-r7-ist-maid-pglite) est exclu par blanche.mjs (sous-processus, sql-mondes.mjs) → il revient à nav37.
- Depuis l'écriture de l'outil (06.11), le code a bougé :
  - écrivain Ist : rev-zeitbefund 11.11 (erwartet, ZF-04) ;
  - gardes serveur sur state:ist : 20261107137500 (garde R1, déplacement pur), lot L 1950/1960 (interrupteur stunden_ohne_plan_write), 20261107100000 ;
  - _rahmen.mjs : seulement la passe des noms du 12.11.
  L'essai à blanc de l'outil (probeLaufen, transaction annulée) passerait par ces gardes. Aucun banc ne le prouve encore sur la tête.

## Point à trancher AVANT tout (M4 / propriétaire)
R7 écrit state:ist par l'outil (CAS SQL sur app_state), pas par l'app. Il ne change aucune heure, seulement le champ maId des cases sûres. Mais le maId décide à QUI va l'heure : dans le miroir ist_zeiten.mitarbeiter_id, donc dans la paie.
Règle « toute correction de paie passe par l'app, jamais par SQL » → R7 a-t-il un OUI écrit, malgré cette règle ?
Seule autre voie : l'app pose le maId quand la case est réenregistrée. Les mois clos ne le seront jamais.

## Plan court (si OUI)
1. (moi, local, ~1 h) Branche m2/a2-droits-d6-1113 depuis @dcbc08928a. Banc NEUF « R7 sur le monde d'aujourd'hui » :
   - state:ist avec les champs du 11.11 (erwartet / st) ;
   - les gardes trg_15z / R1 / lot L (AUS puis EIN) ;
   - l'essai à blanc et l'écriture acceptés pour un akteur Lohnmanager ou administrator ;
   - la case d'un mois clos : dire ce qu'elle devient ;
   - le miroir ist_zeiten suit.
   Le code de R7 ne change que si le banc montre une dérive. Le verrou reste false. 4 bis, puis RENDU.
2. (nav37) Rejouer le banc de l'outil reparatur-r7-ist-maid-pglite sur la tête.
3. (M4, une seule lecture) Requête de comptage sur staging, puis sur prod : comptes par motif. Avec show lc_ctype (§0.6).
4. (M4, geste de coordination) Jeu S1–S8 sur staging, puis P1–P8 sur prod, selon la note. Déverrouillage au moment du jeu, puis remis à false. JOSAN_SICHERUNG_DIR hors dépôt. Akteur actif réel.
5. Les cases non sûres (zelle_ohne_maid, fiche_*) restent une décision humaine. Je peux en dresser la liste par motif à partir des comptes de l'étape 3, sans nom.

Je ne code rien avant ton OUI sur le point à trancher et sur le plan.
