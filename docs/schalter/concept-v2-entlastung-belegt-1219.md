# `concept:v2_entlastung_belegt_1219` — V2 · Strategie (echter Plan) : welche Schichten eine Option wirklich bereit macht (concept 1.4)

**Profil** : nur die Geschäftsführung (drole `chefin`) und der Administrator (`master`), die heute schon die Strategie 30/90 Tage mit dem echten Plan sehen (Zwilling-Steuerung › Vergleich, Karte „Strategie · echter Plan“); kein anderes Profil, kein Mitarbeiter.

**Clé** : `read_from["concept:v2_entlastung_belegt_1219"]` = "an" (AUS par défaut, absente), client seulement, lue par `src/modules/v2/ansicht/inverse/EntlastungBelegt.jsx` (`entlastungBelegtAn`). Effet seulement avec `concept:v2_echte_daten_1217` = "an" ; la carte elle-même n'existe que sous `concept:v2_inverse_reel_1219` AN et pour la Geschäftsführung. Aucune migration, aucune lecture serveur, aucune écriture.

**Empfehlung: an** — pur affichage sur le plan déjà chargé ; rien n'est décidé, réservé ni envoyé.

**Rückweg** : clé remise à « aus » ou retirée (ou `concept:v2_echte_daten_1217` AUS) → `EntlastungBelegt` rend null et ne calcule rien : la Strategie est identique à l'octet (banc ②, code d'avant calculé à l'exécution par liste fermée de compléments). Rien n'est écrit en base, aucune donnée ni table ne reste.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun montant ici : ni coût, ni salaire, ni estimation d'une Einstellung.

**Standardwerte** : aucune valeur à poser. Les options (Einstellung ab 42 Tagen, 1 Person ; Schulung ab 14 Tagen, 2 Personen) et l'horizon 30/90 sont ceux de la Strategie existante (`ansicht/inverse/reelWelt.js` `ECHT_OPTIONEN`, concept §8.5) ; la règle « belegt » vient du moteur `versprechen/versprechen.js` (concept §1.4).

## Ce que fait la clé (AN)
- Sous chaque option de la Strategie réelle : **quelles Schichten** passeraient à « bereit » (Baustelle de la Schicht, von – bis en TT.MM.JJJJ hh:mm, Europe/Berlin), combien de « Std. » au total, et **sous quelles conditions**.
- Moteur : `belegteEntlastung` (`versprechen/versprechen.js`, jusqu'ici sans appelant) ; les ressources de l'option sont EXACTEMENT celles que la Strategie compte (`ziel/strategie.js` `einheiten`, désormais exportée — seul changement de ce fichier).
- Une Einstellung ou une Schulung est une hypothèse : ses personnes sont `fiktiv`, jamais `bestaetigt` → la ligne dit toujours **« Prüfhinweis: … noch nicht bestätigt »**, jamais « Belegt ». Une source du plan non lue → « nicht gelesen: … ». Une Schicht qui ne serait plus bereit est comptée (« nicht mehr bereit »).

## Ce que la clé ne fait PAS
Aucun montant, aucun coût, aucun salaire ; aucun nom de personne, aucun identifiant technique, aucun motif d'absence ; aucune ville hors de la Baustelle de la Schicht elle-même ; aucun fichier de paie lu ; `zielSuche` non touché ; fichiers épinglés et `src/styles.js` inchangés.

**Banc** : `src/modules/v2/ansicht/inverse/__tests__/entlastung-belegt-1219.test.jsx` (① calcul ② AUS = octet ③ AN ④ contre-épreuves ⑤ sources ⑥ fiche).
