# zwilling:q5_t7_1213

**Clé** : `read_from["zwilling:q5_t7_1213"] = "an"` (AUS par défaut). Lot t7, suite du contre-audit Q5
(`docs/z1-rapports/q5-contre-audit-1213.md`, tableau final `docs/z1-rapports/TABLEAU-FINAL-CONCEPT-1213.md`, lignes 332 à 354).
Lue avec `schalterAn` (`src/lib/schalterKarte.js`), comme les autres clés `zwilling:*`.

**AUS** : rien ne change, à l'octet.

## Ligne 347 — Arbeitsunfall : la QM et le Fuhrpark (concept ch. 13)

- **AN** : `unfallGlocken` (`src/modules/arbeitsunfall/logic.js`) ajoute deux cloches aux deux d'hier (Verwaltung, Einsatzleitung) :
  - `dispo:qm` → vue « abweichungen » : « Ursache und Maßnahme festhalten » ;
  - `dispo:fuhrpark` → vue « fzereignis » : « Fahrzeug beteiligt? Verbandbuch und BG-Anzeige prüfen ».
- Ces cloches portent encore moins que celles d'hier : la Baustelle et l'heure, **sans nom, sans rien de médical** (art. 9 DSGVO).
  Ids `arbeitsunfall:<id>:qm` et `arbeitsunfall:<id>:fuhrpark` : une seule cloche par profil, même si l'envoi est rejoué.
- La part Geschäftsführung (alarme directe) relève du lot F5b (UnfallAlarm, GfCockpit) : elle n'est pas ici.
- Banc : `src/modules/arbeitsunfall/__tests__/q5-t7-unfall-qm-fuhrpark-1213.test.js` (AUS à l'identique ; AN : cibles ouvrables par
  leur profil ; ni nom ni santé).

## Lignes 332, 336, 337 — le mois, le Soll qui descend, la boucle mensuelle (concept ch. 12)

- **AN** : sous le Leitstand (export par défaut de `leitstand/Leitstand.jsx`, les trois vues), la carte
  « Monat · Soll-Kaskade · Monatsschleife » (`src/modules/zwillingRegler/q5t7/TempoKarte.jsx`, calculs purs `q5t7/tempo.js`).
  Elle ne lit que ce que le Leitstand a déjà lu (historique `zwilling_kette_woche`, Soll, plan de la semaine) : aucune lecture neuve.
  - **332 — vitesse Entreprise** : par mois (une semaine = le mois de son jeudi), la part des heures beauftragées arrivée au dernier
    maillon MESURÉ ; « Bilanz » n'est pas mesurée dans l'app : la carte le dit, sans chiffre inventé ; le mois en cours est marqué « läuft ».
  - **336 — le Soll descend** : Soll général → heures du mois → heures de la semaine par Baustelle → heures du jour par maillon et
    profil → nombre de Schichten du jour à confirmer. Chaque niveau dit d'où vient son Soll. Sans Schicht aujourd'hui : dit, pas « 0 / 0 ».
  - **337 — boucle mensuelle** : par mois clos, la prévision faite AVANT le mois contre l'Ist (écart en points des chiffres affichés),
    le seuil corrigé (milieu des quatre meilleures des douze dernières semaines), le maillon qui perd le plus, et une proposition :
    premier Soll, resserrer (au plus +2 points) un Soll tenu, ou ramener un Soll manqué deux mois de suite.
  - **Geste** : « Als Gesamt-Soll übernehmen » (Leitung seulement, `darf_regeln`) → `zwilling_leitstand_soll_setzen` (ziel `gesamt`,
    droit vérifié côté serveur). Rien n'est appliqué seul.
- Bancs : `q5t7/__tests__/tempo-1213.test.js` (pur), `q5t7/__tests__/tempo-karte-1213.test.jsx` (AUS = rien ; AN ; sans droit).
- Scène : `leitstand/__tests__/browser/leitstand.html?montiert=1&q5t7=1`. Captures : `docs/z1-rapports/captures-q5-t7-1213/`
  (2560, 1920, 1440, 390 ; clair et sombre ; aucun débordement, aucun select, aucune erreur console).

## Ligne 339 — chaque geste relié à son objet (concept 13.0) — PARTIEL

- Le journal unique des gestes existe déjà : le Verlauf de l'app (`logEreignis`, ~1 100 appels, 146 fichiers). Le manque était
  le lien avec les objets du Zwilling. `src/modules/zwillingRegler/q5t7/gesteObjekt.js` (pur, en lecture) le fait avec la même
  référence hachée que les faits (`kurzHash`) : ln, Schicht (Planung, Durchführung), projet, document, véhicule, logement.
- Jamais relié : paie, absences, Zeitbefund, Personalakte, Arbeitsunfall, chat, et tout geste qui parle de maladie ou d'accident.
  Ce qui sort : sorte d'objet, référence hachée, domaine, action, date — ni personne, ni détail, ni motif.
- Prouvé de bout en bout pour LN (le geste et le fait « LN abgelehnt » tombent sur le même objet).
- RESTE : afficher la trace d'un fait dans l'écran du Zwilling ; les faits Schicht/véhicule des assistants utilisent d'autres
  clés (sid, schluessel, nom) que le Verlauf (semaine|bloc|jour, id) — à unifier avant de les relier.
- SUITE (N3, branche z1/n3-circuits-1213, clé `n3:q2_reste_1213`, 13.12) :
  (1) e325ceaf43 — le fil Schicht de la bande Zwilling (Faden, C16) montre les gestes Einsatzsteuerung, Durchführung et LN de
  CETTE Schicht (heure, module, libellé allemand ; ni auteur, ni détail) ; AUS = rien.
  (2) 0277279288 — mêmes clés que ce lien pour : Besetzungsabgleich, Ausfall, fait TÜV du Kompass, Panne, Neuer Auftrag
  (`src/modules/zwillingZustand/objektSchluessel1213.js`). Encore à part : Kraftstoff, Fahrgemeinschaft (pas de bloc ni de jour
  dans leurs données) et les faits du Kompass qui ne portent qu'un sid (Schicht) — le fil les relie par le plan.
- Banc : `src/__tests__/q5-t7-1213/l339-geste-objekt.test.js`.

## Ligne 341 — après l'envoi du plan : le Rest LV recalculé, au Projektmanager (décision Z1 13.12)

- AN : après un envoi réussi (`PlanSendenKnopf` → `planGesendetMelden`), une cloche par Baustelle de la semaine part au
  Projektmanager (`dispo:projektmanager`, vue « projekte », id `plan-lv:<semaine>:<hachage Baustelle>` : un nouvel envoi la
  met à jour). Ni nom, ni montant, ni prix.
- **La correspondance fonction → position LV existe** (corrigé : la première version disait le contraire) :
  la table 102 des LN, en données dans `src/lib/lv/lnAbrufTabelle.js` (`ABRUF_TABELLE`), et par code de fonction dans
  `src/modules/projekte/sollLvGruppen1212.js` (`LV_GRUPPEN`, `sollLvGruppen`) : 01.01.0010 = 150 SA, 300 SAS ;
  01.02.0010 = 100 SI, 325, 350, 375 ; 250 BAE = la Zulage seule. Chaque Schicht porte sa fonction (`e.funktion`,
  `lib/woche.js` weekEinsaetze).
- **Recalcul par position** (projet du Nachtrag-Modell avec positions-pools en heures) : chaque Schicht planifiée va à la
  position de sa fonction. Pour chaque position : Rest mesuré (`lvVerbrauch1213.losVerbrauch`), geplant, et « nach Plan »
  = Rest − geplant. Une fonction sans position dans ce LV est comptée à part (« ohne LV-Position »). « wichtig » dès
  qu'une position passe sous zéro.
- Autres projets (hors modèle, ou LV sans position-pool en heures) : le Rest des positions en heures à côté des heures
  planifiées, comme la première version. Sans projet ou sans position en heures : c'est écrit, rien n'est inventé.
- Jamais bloquant. Code : `src/modules/zwillingRegler/q5t7/planLv.js` ; appel : `src/modules/zwillingZustand/planAenderung.js`
  (une ligne, sous la clé). Banc : `src/__tests__/q5-t7-1213/l341-plan-lv-signal.test.js` (⑤ = recalcul par position).

## Ligne 348 — « annehmen » = exactement ce qui a été simulé, avec trace (concept 13.9)

- Migration additive `20261213627100_q5_t7_szenario_genau.sql` (inverse `supabase/rollback/…_inverse.sql` : le corps de
  20261213090000 à l'octet, rien d'effacé). Non appliquée nulle part.
- AN : `zwilling_szenario_annehmen` refuse (PT409, texte « Seit dem Durchspielen hat sich die Grundlage geändert — bitte neu
  durchspielen. ») si, depuis l'enregistrement du scénario, une Frist « schritt » d'un Ablauf touché ou une Vertretung a changé :
  le résultat montré ne serait plus vrai. La trace `zwilling_regler_verlauf` porte en plus le résultat simulé et sa date.
  Le rejeu des 28 derniers jours n'est pas comparé (il bouge avec le temps) ; ce sont les réglages de base qui le sont.
- AUS : comportement d'hier. Droits : inchangés (Leitung seule ; les deux aides neuves : service seulement).
- « annehmen » des comparaisons Personal-/Baustelle-Ausfall : lot HF3, pas ici.
- Banc : `src/__tests__/q5-t7-1213/l348-szenario-genau-pglite.test.js`.


**Retour** : clé ≠ "an". Une seule migration (ligne 348), additive, avec son inverse ; non appliquée.
