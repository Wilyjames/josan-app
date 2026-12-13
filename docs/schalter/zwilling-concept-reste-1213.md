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

Lectures (clé AN seulement, lecture seule) : le Wochenplan de −2 à +4 semaines, `state:ln`, `state:durchfuehrung`, la file
du serveur déjà tenue par la coque. Aucune donnée de paie lue (ni taux, ni montant, ni Zeitbefund), aucun fait protégé
(`GESCHUETZT`), aucune écriture, aucune migration, aucun appel serveur nouveau.

**AUS** : rien n'est lu, rien n'est rendu ; chaque écran est celui d'hier (banc `concept-reste-1213-aus.test.jsx`).

**Bancs** : `src/modules/zwillingRegler/__tests__/concept-reste-1213*.test.*`. Scène : `…/__tests__/browser/concept-reste.html`.

**Retour** : `read_from` sans la clé (ou ≠ "an") ; relu dans les 5 minutes.
