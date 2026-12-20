# zwilling:leitstand_voll_1213

**Clé** : `read_from["zwilling:leitstand_voll_1213"] = "an"` (AUS par défaut). Z1, corrections après l'audit B (ch. 11, 12,
14, 15 et Soll du projet) et l'audit A (Soll déduit, maillons 1/6/7, simulateur commun). Code : `src/modules/zwillingRegler/leitstand/`.

**AN**
- **Leitstand** (Lage de la Geschäftsführung et de l'Administrator, à la place de « Kette der Stunde ») : curseur de temps
  (Vorwoche rejouée, diese Woche, nächste Woche en prévision : maillons 1-3), quatre tuiles d'état (Lücke, Engpass,
  Bedingungen, Ausnahmen) avec leur fraîcheur, la chaîne complète, le poids de chaque profil, les conditions (« System »
  dit « nicht gemessen »), les exceptions classées par HEURES (heures planifiées des Schichten touchées, sinon le forfait
  marqué « geschätzt »), chacune avec ses profils touchés (catalogue) et deux ou trois options (vraies vues de l'app).
- **Clic sur un maillon** : pertes par projet, par profil, par cause (le fait de la file qui touche la Schicht ; une heure
  partagée entre deux causes n'est comptée qu'une fois).
- **Maillon 1** depuis l'enveloppe commandée (Soll LV des groupes de positions, `sollLvGruppen1212.js`, sinon Soll par
  fonction du projet), au prorata des jours ouvrés de la semaine dans le Zeitraum du projet, marqué « geschätzt » ; sinon le
  plan. **Maillon 6** depuis le statut de Freigabe de l'Ist-Zeit (`state:ist`, marque `st` seule ; les heures comptées sont
  celles du plan ; rien d'autre n'est gardé de la lecture). **Maillon 7** depuis les Abrufe du LV (quantités des positions
  en heures, jamais un prix). Chaque Schicht est rangée dans son projet (`gehoertZuProjekt`).
- **Soll** : historique hebdomadaire (`zwilling_kette_woche`, écrit une fois par semaine close par la Leitung qui ouvre le
  Leitstand) → source « Historie », valeur atteignable, proposition de resserrer un Soll tenu 4 semaines, signal « nie
  erreicht » ; garde serveur `zwilling_leitstand_soll_setzen` (refus 23514 d'un Soll sur un maillon sans mesure). Le Soll
  des profils descend du Soll général (Soll × maillon 1), avec leur poids dans la Lücke.
- **Mein Regelkreis complet** (tous les profils, à la place de celui d'hier) : seuils du ch. 11 (2 jours ouvrés, 48 h,
  3/5 jours ouvrés, avant la semaine, fin de semaine ; la Frist `objektiv` réglée l'emporte) — un cas plus jeune est « im
  Takt » ; objectifs mesurés par une source hors file (Ziele de la Koordination, Befunde, Vorschuss-Anträge statut et
  date seuls, LV épuisée sans Nachtrag) ; les autres disent pourquoi ils restent sans mesure (AU : donnée de santé, jamais
  lue) ; paires séparées (Material, Fahrgemeinschaft) ; leviers par `katalog_id` ; heures depuis le plan ; poids du
  profil ; « Alles erledigt » seulement si tout est mesuré et atteint ; une règle que le catalogue ne donne plus au profil
  est « nicht gemessen ».
- **Regler** : onglets « Glieder » (Ist des semaines, Soll, atteignable, paramètres de chaque maillon et effets croisés) et
  « Vergleich » (deux scénarios côte à côte : Personal fällt aus, Baustelle fällt aus, Büro fehlt, ou un scénario
  enregistré ; simuler ne change rien) ; l'onglet « Selbstständigkeit » montre l'échelle unique (Netz 0-3 repris : 0 → 1,
  1 → 2, 2 et 3 → 4 ; origine Leitung / Netz / Start).
- **Autonomie mesurée** : choisir l'option du Zwilling (« Jetzt lösen », action n° 1) écrit « ausgefuehrt », une autre
  option « korrigiert », une pièce par fait (`zwilling_autonomie_melden`) → `zwilling_autonomie_verlauf` permet 3 puis 4.

**Lot F2B (13.12, même clé)**
- **Simulateur commun côté serveur** : `zwilling_szenario_rechnen` connaît `ausfall_personal`, `plan`, `ablauf_ausfall`
  (compté par le serveur sur les étapes ouvertes du Netz), `fahrgemeinschaft` (l'appareil envoie ses nombres, le serveur les
  borne et nomme les profils touchés) ; toujours des Übungen (`0A000` pour un Entwurf). `baustelle_stopp` reste à J3. Posé
  par le geste `zwilling_f2b_anwenden()` (voir la fiche des Fristen). « Machbarkeit der Woche » (`wochePruefen`) et
  « Einstellung testen » (`rejeuVergleich`) entrent dans le même simulateur (onglet Vergleich).
- **Objectifs mesurés** (`leitstand/quellenF2b.js`) : diagnose (compteur de refus, 2 jours), schalter_fiche (read_from ×
  `fichenIndex.json`, généré par `scripts/zwilling-fichen-index.mjs`), ausser_lv (fonction sans position LV, sans Nachtrag),
  schaden (Pannen non traitées ; Arbeitsunfälle non lus : santé), Unterkunft (🏠 du plan ; maison payée vide, sans montant),
  wirtschaft (Baustelle active sans projet), miete (retour en retard), fahrt_person (7 jours, ni FG confirmée ni « mit Auto »).
  L'AU reste non lue.
- **Cinquième boucle** (`leitstand/lernen.js`) : la prévision de la semaine suivante est écrite une fois
  (`zwilling_prognose_schreiben`), comparée à l'Ist (`zwilling_lernen_lesen`) : biais, erreur, facteur, Soll général proposé
  (bouton « Als Gesamt-Soll übernehmen », Leitung). **Effets croisés** mesurés (taux de transmission de l'historique).
- Onglets « Glieder » et « Vergleich » en premium (kit `zwillingRegler/premium/` de D1), pleine largeur à 2560.

**AUS** : la Lage, le Regler et la file d'hier au caractère près (banc `leitstand-voll-1213-schirm`).

**Migration** : `supabase/migrations/20261213140000_zwilling_leitstand_voll.sql` (additive : 2 tables RLS, fonctions neuves,
aucune fonction existante remplacée, aucune paie lue) ; inverse `supabase/rollback/20261213140000_zwilling_leitstand_voll_inverse.sql`
(ferme les portes, n'efface rien).

**Bancs** : `src/modules/zwillingRegler/leitstand/__tests__/leitstand-voll-1213.test.js` (calculs),
`…-pglite.test.js` (serveur sur l'arbre entier), `…-schirm.test.jsx` (écrans, AUS au caractère près).

**Retour** : `read_from` sans la clé.
