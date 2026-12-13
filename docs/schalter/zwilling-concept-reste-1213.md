# zwilling:concept_reste_1213

**Clé** : `read_from["zwilling:concept_reste_1213"] = "an"` (AUS par défaut). Z1, lots C16 et C-reste du Josan Zwilling
(plan `docs/z1-audits/PLAN-PROFOND-1213.md` §2 ; concept ch. 2, 3, 4, 5, 7, 12, 15 ; mission §4.1).
Lue avec `schalterAn` comme les autres clés `zwilling:*` (`src/modules/zwillingRegler/conceptReste/schalter.js`).

**AN** :
- **Tri par effet** (ch. 5, geste 3) : chaque fait reçoit ses heures en jeu MESURÉES sur le plan (Schicht nommée, personne
  à partir du jour du fait, chantier + jour) ; la bande Zwilling, le Kompass du GF-Cockpit et le Radar du Teamleiter se
  rangent par heures, puis par l'ordre d'avant ; chaque fait de la bande montre « x Std. im Spiel ».
- **« Warum? » vivant** (ch. 5, capacité 2 et geste 4) : la chaîne des causes rebâtie à chaque ouverture (constat et
  depuis quand, échéance, Schichten touchées, Schicht vécue : confirmation, Durchführung, LN ; événements de la file du
  serveur sur le même objet), datée et vieillie par rapport à maintenant, le premier événement marqué.
- **Fil de l'objet** (ch. 5, geste 6 ; ch. 7 « Verbunden devient le fil de l'objet ») : pour la Schicht, la personne et
  le projet d'un fait, un fil chronologique tous modules confondus (plan, Bestätigung, Durchführung, LN, file, événements) ;
  pour la Schicht, la vitesse Schicht (ch. 12 : besetzt, bestätigt, Bedingungen grün). Ni paie ni santé.
- **Fraîcheur dans « Mein Regelkreis »** (ch. 4, ch. 15) : l'heure de la mesure, « veraltet » au-delà de 30 min, la source
  de chaque objectif, « Quelle antwortet nicht » pour une source muette.
- **Drill-down** (ch. 3, ch. 15) : dans la « Kette der Stunde », maillon → projet → profil → action, en heures, chaque
  action ouvre son écran.
- **Temps mort mesuré** (ch. 2, ch. 12) : Schicht → Durchführung, Schicht → LN, LN → geprüft ; médiane, 90 %, cas en
  attente ; au-delà du seuil, « die Schätzung trägt diese Schleife ».
- **Matrice du Regler avec objectifs par profil** (ch. 15) : maillon, objectifs préremplis (Startwert Kap. 11),
  mesurables ou non avec leur source, temps mort de la boucle.
- **C-reste** : feux vert/orange/rouge de chaque maillon contre son Soll, tendance de la Lücke et prévision « geschätzt »
  (ch. 2) ; « veraltet » sur la chaîne (ch. 4) ; « Alles erledigt 🎉 » du Netz-Cockpit seulement si rien n'attend, aucun
  problème, aucune erreur (mission §4.1).
- **Dans la vue premium** (`zwilling:kette_premium_1213`, `conceptReste/PremiumReste.jsx`) : dans le détail d'un maillon
  mesuré qui perd, « Wer holt die Stunden zurück » (toutes Baustellen ou une, profil, action, Schichten perdues avec leur
  fil, « Warum? » vivant sur chaque fait) ; dans la colonne, « Tempo des Regelkreises » (tendance de la Lücke, temps mort).
  Mêmes règles que la vue (`fix:stundenkette_wahrheit_1213` : « noch nicht erfasst » n'est jamais une perte). Rien de ce que
  la vue premium montre déjà n'est refait (chiffres clés, Soll, « veraltet », conditions).
- **Dossier** (A ch. 7, R6) : l'onglet « Verlauf » du Regler devient « Dossier » — Regler et Soll de la chaîne dans une liste.
- **Titulaire** (M4.7, R10) : « Getragen von » + noms (absent marqué) au lieu du seul nombre de comptes ; grand écran :
  la page du Regler s'élargit (4 puis 5 colonnes) à partir de 1800 px.
- **Perturbations** (A ch. 2, R2) : dans le fil d'une Schicht, « Störung: Sperrpause entfällt » (et « Panne » quand le fait
  porte un véhicule), en deux temps, puis l'événement part dans la file unique (`zwilling_ereignis_melden`).

Lectures (clé AN seulement) : le Wochenplan de −2 à +4 semaines, `state:ln`, `state:durchfuehrung`, la file du serveur
déjà tenue par la coque ; `zwilling_dossier_lesen` et `zwilling_regler_titulare` (Leitung seulement). Une seule écriture :
le signalement d'une perturbation (`zwilling_ereignis_melden`, porte existante, clé `zwilling:ein_zustand_1213` aussi).
Aucune donnée de paie lue, aucun fait protégé (`GESCHUETZT`).

**Migration** : `supabase/migrations/20261213170000_zwilling_concept_reste.sql` (additive : aucune table ; deux lectures,
une garde ; `zwilling_ereignis_profile` remplacée par un sur-ensemble — les huit événements d'hier à l'identique,
« sperrpause » / « panne » connus seulement clé allumée). Inverse : `supabase/rollback/20261213170000_zwilling_concept_reste_inverse.sql`
(n'efface rien). Clé éteinte côté serveur : 55000 et événements neufs inconnus. Non appliquée ici.

**AUS** : rien n'est lu, rien n'est rendu ; chaque écran est celui d'hier (banc `concept-reste-1213-aus.test.jsx`).

**Bancs** : `src/modules/zwillingRegler/__tests__/concept-reste-1213*.test.*`. Scène : `…/__tests__/browser/concept-reste.html`.

**Retour** : `read_from` sans la clé (ou ≠ "an") ; relu dans les 5 minutes.
