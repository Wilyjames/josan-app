# `concept:v2_ablaeufe_dossier_1220` — Abläufe je Dossier : Abläufe, Schritte und Entscheidungen getrennt gezählt (concept 2.1, compte 3)

**Profil** : Geschäftsführung und Master (wer „Entscheidungen & Abläufe“ in der Zwilling-Steuerung erreicht): die Karte „Abläufe je Dossier“, nur lesen. Alle anderen Profile und Mitarbeiter: nichts (der Hostbaustein `ReglerLinks` wird ihnen nicht gezeigt).

**Clé** : `read_from["concept:v2_ablaeufe_dossier_1220"] = "an"` — AUS par défaut (absente). Lue par le client seulement
(`src/modules/zwillingRegler/ablaeufeNeu/dossier.js#ablaeufeDossierAn`, « an » strict). **Elle ne montre rien sans
`concept:v2_echte_daten_1217` AN** (règle : aucun écran V2 sans données réelles). Aucune migration, aucune écriture.

**Retour** : clé absente, ≠ "an", illisible, ou `concept:v2_echte_daten_1217` ≠ "an" → l'écran « Entscheidungen & Abläufe » est celui d'aujourd'hui,
à l'octet : `ReglerLinks` rend exactement le HTML de la prod 437ee538df (banc, référence calculée à l'exécution).

**Pourquoi** : concept 2.1 (« Entscheidungen & Abläufe », 29 étapes en retard sur 30 ouvertes) : *ouvrir les étapes, les regrouper par dossier et
compter séparément processus, étapes et décisions*. Le moteur `ablaeufeNachDossier` (`src/modules/v2/bildschirme/bildschirme.js`) était en
prod sans aucun écran (clé `concept:v2_bildschirme_1219` sans effet visible). Ce lot lui donne son écran.

**Ce que fait la clé AN**
- Sous la carte « Einstellungen des Netzes » (onglet « Entscheidungen & Abläufe », montée par `ReglerLinks` — `NetzCockpit.jsx` n'est pas touché),
  une carte « Abläufe je Dossier » : trois compteurs séparés, jamais additionnés — **Abläufe**, **Offene Schritte** (avec « n verspätet »),
  **Offene Entscheidungen** — puis les dossiers (au plus 12, le reste compté) : « n Schritte · m verspätet · k Abläufe ».
- Lecture seule : `ablaufGesten.liste()` (les dossiers en cours, déjà lus par l'écran d'aujourd'hui ; Leitung). Un dossier = le texte
  d'« Anlass » du dossier ouvert ; un Ablauf = un dossier ouvert ; une étape ouverte = « offen » (tâche posée) ou « wartet » (relais attendu) ;
  « verspätet » seulement avec l'échéance de la tâche (une étape sans échéance n'est jamais en retard).
- **Entscheidungen : « nicht gelesen »** — les décisions du Netz (« Wartet auf dich ») vivent dans l'état de `NetzCockpit.jsx` (fichier épinglé,
  0 ligne autorisée) ; la carte accepte la prop `entscheidungen` (liste réelle) mais personne ne la fournit encore. Tant que ce n'est pas fait, le
  troisième compteur dit « nicht gelesen », jamais 0. **BESOIN** : une prop dans `NetzCockpit.jsx` (épinglé) ou une décision de COORD2.
- Lecture tombée → « Abläufe nicht gelesen ». Jour de référence absent → « verspätet nicht gemessen ». Aucun identifiant à l'écran.

**Empfehlung: an** — avec `concept:v2_echte_daten_1217` AN ; sans appel d'écriture, l'allumer ne risque rien.
**Rückweg** : retirer la clé (ou `concept:v2_echte_daten_1217`) → carte absente, écran d'avant.

**À allumer avec** : `concept:v2_echte_daten_1217` (déjà AN en prod) ; l'hôte `zwilling:ablaeufe_neu_1214` (AN en prod) et l'accès à
Regler › Erweitert (`eineSeiteRueckbauAn`) — sinon `ReglerLinks` n'est pas monté et la clé reste sans effet.

**Fichiers** : `src/modules/zwillingRegler/ablaeufeNeu/dossier.js` (clé, entrées, sicht — pur), `AblaeufeDossier.jsx` (carte), `AblaeufeNeu.jsx`
(montage dans `ReglerLinks`, 5 lignes), `src/modules/v2/pilot/plan.js` (1 ligne). `bildschirme.js` : inchangé (moteur déjà complet).

**Bancs** : `src/modules/zwillingRegler/ablaeufeNeu/__tests__/ablaeufe-dossier-1220.test.jsx` (compteurs, « nicht gelesen », clé, AUS = octet contre la
copie de la prod calculée à l'exécution, lecture seule). Plus `ablaeufe-neu-1214.test.jsx`. UTC et Europe/Berlin, sous la wache.

**Standardwerte** : au plus 12 dossiers listés (`DOSSIER_ZEILEN_MAX`) ; jour de référence = jour de Berlin du moment ; étape ouverte = « offen » ou
« wartet » (« spaeter », « erledigt », dossier abgebrochen : non comptés).

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucune paie, aucun Projekt, aucun motif d'absence, aucun nom de personne ajouté par la clé
(le texte d'« Anlass » est celui que la Leitung lit déjà dans « Abläufe »).
