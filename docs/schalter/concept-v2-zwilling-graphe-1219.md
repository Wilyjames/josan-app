# concept:v2_zwilling_graphe_1219 — V2 · Digitaler Zwilling : le graphe de « Karte und Abhängigkeiten » (concept 10.3, I13)

**Clé** : `read_from["concept:v2_zwilling_graphe_1219"] = "an"` — AUS par défaut (absente). **Empfehlung: an**.
Lue seulement côté écran par `src/modules/v2/ansicht/zwilling/schalter.js` (`v2ZwillingGrapheAn`). Aucune migration.
Concept : `docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md` §10.3, l. 781 (« Le graphe s'ouvre sur un objet, ses
dépendances proches et la prochaine conséquence … peut basculer en liste accessible »).

**Profil** : jedes Büro-Profil, das den Digitalen Zwilling öffnet und die Ansicht „plan“ hat (wie concept:v2_zwilling_reel_1219); Fahrzeuge nur mit „fuhrpark“, Unterkünfte nur mit „unterkunft“. Ein Mitarbeiter-Konto sieht diese Ansicht nicht.

**À allumer avec** : `concept:v2_zwilling_reel_1219` (le mode Karte sur le plan réel ; sans elle, la clé n'a aucun effet :
l'exercice fictif reste à l'identique), et donc `concept:v2_ecran_modi_1218` + `concept:v2_echte_daten_1217`.

## Ce que fait la clé
- Dans le mode Karte réel, une bascule **Graph | Liste** (deux boutons, `aria-pressed`). La liste de C2-ZWILLING-REEL reste
  entière et disponible (alternative texte).
- Le **graphe SVG**, dessiné localement (`ansicht/zwilling/graph.js` + `GraphKarte.jsx`, aucune bibliothèque, aucun service
  externe) : trois colonnes **Startpunkte** (Unterkünfte actives) · **Baustellen** · **Ressourcen** (personnes, véhicules),
  un trait par dépendance. Mise en page **déterministe** : tri binaire par nom, puis barycentre des lieux reliés ;
  coordonnées entières ; même entrée = même dessin quel que soit l'ordre reçu (banc ②).
- Il s'ouvre sur **le lieu le plus mal en point** ; ses dépendances proches sont soulignées ; le panneau (`aria-live`)
  dit sa **Nächste Folge** ; choisir un voisin développe le chemin. Filtres jour / service : les mêmes que la liste.
- Clavier : chaque nœud est atteignable avec Tab (`tabindex=0`, `role=button`), Entrée / Espace le choisit ; son étiquette
  annonce quoi, l'état, la prochaine conséquence et le nombre de dépendances.
- Donnée absente → « nicht gelesen » (adresse, Fahrzeuge, Unterkünfte) ; droit manquant → « nicht freigegeben ».
- **Jamais** une ville ni une adresse de Mitarbeiter (le graphe ne reçoit que leur nom d'affichage) ; jamais un montant.

## Valeurs par défaut posées (sources)
- Vue par défaut : **Graph** au bureau ; au téléphone (≤ 40rem, le seuil de la feuille V2 `ansicht/stil.js`), **Liste** dès
  que le graphe a **plus de 10 nœuds** (`SCHMAL_MAX_KNOTEN`) : au-delà, la colonne la plus haute dépasse deux écrans de
  téléphone (banc chromium 390).
- Taille : nœud 56 unités, SVG au moins 30rem de large (défilement intérieur au téléphone) → nœud ≥ 2,75rem ; au plus 46rem.
- Aucun signal créé, aucun destinataire : lecture seule. Lohn/Projekte : manuell, auf Wunsch des Chefs (rien ici n'y touche).

**Rückweg** : clé absente ou ≠ "an" → le mode Karte rend exactement l'écran C2-ZWILLING-REEL (liste seule), identique à l'octet
(banc `src/modules/v2/ansicht/zwilling/__tests__/zwilling-graphe-1219.test.jsx` ①). Aucune donnée écrite à défaire.

**Paie** : rien. Rien n'est lu en plus, rien n'est écrit, réservé ni envoyé.

**Bancs** : `src/modules/v2/ansicht/zwilling/__tests__/zwilling-graphe-1219.test.jsx` (concept 10.3) et
`…/zwilling-graphe-1219-chromium.test.js` (390 et 1280, clair et sombre : Tab sur chaque nœud, contrastes AA, cibles ≥ 2,75rem).
