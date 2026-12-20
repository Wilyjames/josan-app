# concept:v2_profile15_ecran_1220 — V2 · Digitaler Zwilling, Modus « Organisation » : die fünfzehn Profile des Büros mit den echten Rechten (concept §11, l. 831 · l. 859 · l. 868)

**Clé** : `read_from["concept:v2_profile15_ecran_1220"] = "an"` — AUS par défaut (absente). **Empfehlung: an**.
Lue seulement côté écran par `src/modules/v2/ansicht/zwilling/schalter.js` (`v2Profile15EcranAn`). Aucune migration, aucune écriture.

**Profil** : celui du Digitaler Zwilling (Tagesberichte Team › Cockpit) ; l'écran se limite aux quinze profils du bureau (Administrator compris). Un Mitarbeiter-Konto n'atteint pas cet écran ; s'il l'atteignait quand même : « Keine Berechtigung ». Aucun Planspiel.

**Pourquoi** : le moteur §11 (`v2/arbeit/profile15.js`, `szenario/arbeit11.js`) n'avait aucun écran : sous `concept:v2_echte_daten_1217` AN le mode « Organisation » est même masqué (seuls Unternehmen et Karte restent). Le Chef demande le concept complet en production (ordres n°70 et n°72).

**À allumer avec** (sinon le mode n'existe pas) :
- `concept:v2_echte_daten_1217` (sans lui : le mode d'hier, aucun écran concept sans données réelles) ;
- `concept:v2_ecran_modi_1218` (l'écran Digitaler Zwilling en 4 modes) et `concept:v2_zwilling_reel_1219` (sous echte AN, V2Modi ne rend rien sans lui).

## Ce que fait la clé
Un bouton « Organisation » de plus (visible sous echte AN, avec Unternehmen et Karte) et, dessous, une fiche par profil, dans l'ordre du concept :
- **l. 831 · le tableau des quinze profils** : question du jumeau, première action, résultats suivis (avec leurs unités « Std. », km, €, %, Tage, Anzahl), **rapprochés des droits réellement configurés** : la table des droits lue par l'app (`lib/rechteSpeicher.js`, `rechteTabelle`) donne, par profil, le NOMBRE de vues configurées (« 6 Ansichten konfiguriert »). Table pas lue : « Rechte nicht gelesen ». **Aucune permission n'est créée** (`rechteZusaetzlich` = []) ; le texte le dit : « … die Tabelle schafft kein Recht ».
- **l. 859 · quatre choses distinctes** : Funktion (la fiche), Profil (les droits), Konten, Personen. Une personne peut tenir plusieurs fonctions (« n mit mehreren Funktionen ») ; l'absence d'un titulaire ne retire pas la fonction tant qu'un autre compte la porte (« Funktion besetzt »). Aucune source de l'app ne lit aujourd'hui les comptes par profil ni les personnes ni les absences : **« nicht gelesen »**, jamais 0 (le calcul est prêt et prouvé par un banc à données injectées).
- **l. 868 · la capacité se déduit des plages de travail**, plafonnée à 10 Std. par jour (ArbZG §3), jamais du nombre de règles. Aucune plage de travail n'est lue par l'écran : **« nicht gemessen »**.
- Les résultats suivis (« Gehaltene Leistungen », « Bereite Teams » …) : « nicht gelesen » tant qu'aucune source ne les mesure.
- Jamais un montant, jamais un motif d'absence (Verwaltung : « Privater Grund ausgeblendet »), jamais un id technique, jamais une ville. Les comptes et personnes ne sont que comptés.

## Valeurs par défaut posées (sources)
- Les 15 lignes : texte du concept §11, tableau (`v2/arbeit/profile15.js`, DROLE_LABEL de `src/lib/roles.js`).
- Plafond de capacité : **10 Std. par jour** — `GRENZE_MIN_TAG = 600` de `szenario/arbeit11.js` (ArbZG §3, déjà au moteur).
- Aucun seuil, aucun délai, aucun CSS neuf : les classes `v2e-*` / `v2z-*` existantes.

**Lohn/Projekte : manuell, auf Wunsch des Chefs** (rien ici n'y touche ; Lohnbuchhaltung : aucun montant ; Projektmanager : manuell).

**Rückweg** : clé absente ou ≠ "an" → `V2Modi` rend exactement ce qu'il rendait (banc : le rendu clé « aus », « AN », « 1 », true = le rendu clé absente, calculé dans le même processus, aucune empreinte figée, aucun processus fils). Rien à défaire en base.

**Fichiers** : `src/modules/v2/ansicht/zwilling/OrganisationEcht.jsx` (neuf), `src/modules/v2/arbeit/organisation.js` (neuf, pur), `src/modules/v2/ansicht/zwilling/V2Zwilling.jsx` (branchement), `src/modules/v2/ansicht/zwilling/schalter.js` (lecteur de la clé), `src/modules/v2/pilot/plan.js` (1 ligne).

**Banc** : `src/modules/v2/ansicht/zwilling/__tests__/profile15-ecran-1220.test.jsx` (scènes : `_profile15Szenen.jsx`).
