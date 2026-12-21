# Planspiel · L5 P-V2-WENN-R3 — résultat par partie (compte 3, 21.12.2026, ordre n°138, décision R3 n°116 / n°142)

Branche `c3/planspiel-wenn-r3-1221`, partie de la prod 5dbcd8167e, prod c4640bbdd1 fusionnée en avant.
Clé `planspiel:v2_wenn_r3_1221`, livrée **AUS** (fiche `docs/schalter/planspiel-v2-wenn-r3-1221.md`).
Chemin commun : **Planspiel › Karte › lieu « Probe » (Der Zwilling, « probiert vorher aus », le signe de « Wenn? ») › intérieur** (Leitung : chefin, master).
Les écrans montés sont ceux de la Zwilling-Steuerung (ReglerSeite, non touché), chacun sous SES clés ; la vue affiche l'état lu de ces clés.
Captures 390 : `captures-planspiel-v2-wenn-r3-1221/` (avant : `avant-probe.jpg`, `avant-wenn.jpg` ; après : une par partie). Scène de la carte, données inventées : les lectures disent « nicht gelesen ».

| § | Partie | Résultat | Chemin dans le Planspiel / cause | Capture après |
|---|---|---|---|---|
| 1.2 | Les 4 décisions | **FAISABLE** | Probe › « Szenarien » (SzenarienEcht, semaine réelle) + « Varianten vergleichen, Strategie und Abwägung » (Vergleich, Inverse, Choix) ; Fristen : voir §8.4 | apres-1-2-2-4-8-3-szenarien, apres-1-2-2-4-vergleich |
| 1.4 | Critère directeur | **FAISABLE** | Probe › Vergleich › Strategie réelle (InverseEcht, « Gewonnene Stunden, belegt », concept:v2_entlastung_belegt_1219) + Probe › « Krise » (Krise réelle, Krise 16:40) | apres-8-1-8-5-strategie, apres-1-4-8-5-krise |
| 2.4 | Trois usages de la simulation | **FAISABLE** | Probe › Szenarien + Probe › Vergleich | apres-1-2-2-4-8-3-szenarien, apres-1-2-2-4-vergleich |
| 2.5 | Limites de la photographie | **FAISABLE** | Probe › « Grenzen des Abbilds: Katalog und Selbstständigkeit verglichen » (KatalogVergleich ; lectures zwilling_katalog_lesen / zwilling_autonomie_lesen par l'hôte) | apres-2-5-kataloge |
| 8.1 | Jumeau inversé | **FAISABLE** | Probe › Vergleich › « Ziel suchen · echter Plan » et « Strategie · nur Geschäftsführung » (StrategieGF, InverseEcht) | apres-8-1-8-5-strategie |
| 8.2 | Ordre d'arbitrage | **FAISABLE** | Probe › Vergleich › « Gewissheit und Abwägung » (Choix, Rang) ; données réelles sans copie : l'écran dit « nicht gelesen » | apres-8-2-choix |
| 8.3 | Mesurer la fragilité | **FAISABLE** | Probe › Szenarien (« Jemand fällt aus » : resilienz/fragilitaet.js sur la semaine réelle) | apres-1-2-2-4-8-3-szenarien |
| 8.4 | Options qui expirent | **BLOQUÉ** | L'écran « Fristen und Fragilität » (fristen/V2Fristen.jsx, Fristen réelles concept:v2_fristen_echt_1219) ne se monte que par `fristenDazu`, sous **concept:v2_fristen_fragil_1219**, clé de la liste « restent OFF » (hors des 27 clés R3). Non allumée. Le montage est en place sous Krise : la clé AN suffira, sans code. La vue l'affiche « Fristen und Fragilität: aus ». | apres-8-4-fristen |
| 8.5 | Niveau stratégique | **FAISABLE** | Probe › Vergleich › Strategie 30 / 90 Tage + Probe › Krise (Krise réelle) | apres-8-1-8-5-strategie, apres-1-4-8-5-krise |
| 10.3 | Digitaler Zwilling, 4 modes | **FAISABLE** | Probe › « Digitaler Zwilling: vier Ansichten und Organisation » (V2Modi : Unternehmen, Karte, Organisation ; données réelles : seulement les modes réels) | apres-10-3-modi |
| 10.7 | États à tester | **FAISABLE** | Probe › Digitaler Zwilling › bouton « Organisation » (OrganisationEcht, profils du bureau) | apres-10-7-organisation |

Totaux : **10 FAISABLE, 1 BLOQUÉ** (§8.4, clé concept:v2_fristen_fragil_1219 « restent OFF »).

## Écarts déclarés

- Onglet « Wenn? » : il est dessiné par le fichier généré `planspiel.gen.js` (aucun point d'accroche de l'hôte). Le lot passe par le lieu « Probe » (org.sim), qui porte le même signe. L'onglet « Wenn? » reste tel quel.
- Pas de ligne `plan.js` : le banc `pilot-173-174` n'y admet que les clés concept-v2-* (règle repli, comme L3).
- La vue n'est PAS dans la table `ANSICHTEN` (banc L6 `gedaechtnis-ort-1221` : liste exacte) : registre `ZUSATZ_ANSICHTEN`, consulté après la table d'hier.
- La vue est rangée dans l’hôte (hors v2) : `V2Zwilling.jsx` atteint la paie (cliquet `keine-paie`). Une seule porte vers la V2 (4 cibles : V2Zwilling, V2Vergleich, V2Krise, KatalogVergleich). La garde `zeit.test` (V2_HOSTS, déjà rouge en prod par L6) compte ces 4 lignes : la ligne `V2_HOSTS` à poser est dans `besoins/BESOIN-L5-WENN-R3-V2-HOSTS-1221.md` (une fenêtre de lot ne modifie pas une garde).
- Lecture serveur de KatalogVergleich : fournie par l'hôte (`wennR31221.js#WENN_R3_PORTEN` : `zwilling_katalog_lesen`, `zwilling_autonomie_lesen` écrits en toutes lettres, garde serveur du Planspiel), jamais importée par la vue.
- Strategie : la carte « Übung (fiktiv) » de StrategieGF reste ce qu'elle est dans la Zwilling-Steuerung (marquée fictive) ; la partie réelle dit « nicht gelesen » quand le Wochenplan n'est pas lu.
- Captures : la personne connectée (Geschäftsführung) est posée comme à la connexion (`akteurLeserSetzen`), sinon la porte de profil d'« Organisation » reste fermée dans la scène.
