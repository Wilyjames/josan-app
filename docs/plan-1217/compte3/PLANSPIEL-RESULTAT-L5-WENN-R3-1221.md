# Planspiel · L5 P-V2-WENN-R3 — résultat par partie (compte 3, 21.12.2026, ordre n°138, décision R3 n°116 / n°142, reprise n°146)

Branche `c3/planspiel-wenn-r3-1221`, partie de la prod 5dbcd8167e, prods c4640bbdd1 puis 2aab7d64a8 fusionnées en avant.
Clé `planspiel:v2_wenn_r3_1221`, livrée **AUS** (fiche `docs/schalter/planspiel-v2-wenn-r3-1221.md`).
Chemin commun : **Planspiel › Karte › lieu « Probe » (Der Zwilling, « probiert vorher aus », le signe de « Wenn? ») › intérieur** (Leitung : chefin, master).
Reprise n°146 : l'intérieur MONTE la Zwilling-Steuerung elle-même (`zwillingRegler/etape7/ReglerSeite.jsx#ReglerPanel`, non modifié, hôte V2 déjà inscrit), sans aucun import de la V2. Trois entrées (une Zwilling-Steuerung à la fois, ouverte sur l'onglet de l'entrée) ; sous chaque entrée, l'état lu des clés de ses écrans.
Captures 390 : `captures-planspiel-v2-wenn-r3-1221/`. Avant : `avant-probe.jpg`, `avant-wenn.jpg`. Après, dans le Planspiel (scène de la carte) : `apres-probe-oben.jpg` (les trois entrées), `apres-probe-regler.jpg` (la Zwilling-Steuerung montée ; la scène n'a pas de serveur, elle dit honnêtement « Der Regler konnte nicht gelesen werden »), `apres-8-4-fristen.jpg`, `apres-10-3-10-7-blockiert.jpg`, `apres-andere-profil.jpg`. Contenu de chaque onglet : montage du composant (`scripts/planspiel-carte-1221/szene/wenn-r3.jsx`, comme la carte pour la couche V2) — le même ReglerPanel, lecture du Regler INVENTÉE et VIDE (scène seulement, rien dans l'app) ; les autres lectures disent « nicht gelesen ».

| § | Partie | Résultat | Chemin dans le Planspiel / cause | Capture après |
|---|---|---|---|---|
| 1.2 | Les 4 décisions | **FAISABLE** | Probe › « Szenarien und Krise » (Szenarien, Krise) + « Vergleich, Strategie und Abwägung » (Vergleich, Strategie, Choix) ; Fristen : voir §8.4 | apres-1-2-2-4-8-3-szenarien, apres-1-2-2-4-vergleich |
| 1.4 | Critère directeur | **FAISABLE** | Probe › Vergleich › Strategie réelle (InverseEcht, « Gewonnene Stunden, belegt ») + Probe › Szenarien und Krise › Krise | apres-8-1-8-5-strategie, apres-1-4-8-5-krise |
| 2.4 | Trois usages de la simulation | **FAISABLE** | Probe › Szenarien und Krise + Probe › Vergleich | apres-1-2-2-4-8-3-szenarien, apres-1-2-2-4-vergleich |
| 2.5 | Limites de la photographie | **FAISABLE** | Probe › « Grenzen des Abbilds: Katalog und Selbstständigkeit » → onglet Selbstständigkeit (V2Selbst avec KatalogVergleich). Dépend de `concept:v2_ecran_selbst_1217` et `concept:v2_kataloge_vergleich_1220` (R3) ; l'état de `v2_ecran_selbst_1217` en prod n'est pas lu ici, la vue l'affiche. | apres-2-5-kataloge |
| 8.1 | Jumeau inversé | **FAISABLE** | Probe › Vergleich › « Ziel suchen · echter Plan », « Strategie · nur Geschäftsführung » | apres-8-1-8-5-strategie |
| 8.2 | Ordre d'arbitrage | **FAISABLE** | Probe › Vergleich › « Gewissheit und Abwägung » (Choix, Rang) | apres-8-2-choix |
| 8.3 | Mesurer la fragilité | **FAISABLE** | Probe › Szenarien und Krise › Szenarien (« Jemand fällt aus », semaine réelle) | apres-1-2-2-4-8-3-szenarien |
| 8.4 | Options qui expirent | **BLOQUÉ** | « Fristen und Fragilität » ne se monte que par `fristenDazu` sous **concept:v2_fristen_fragil_1219** (liste « restent OFF », hors des 27 clés R3), non allumée. Le montage est en place (sous Krise, onglet Szenarien) : la clé AN suffira, sans code. La vue affiche « Fristen und Fragilität: aus ». | apres-8-4-fristen |
| 8.5 | Niveau stratégique | **FAISABLE** | Probe › Vergleich › Strategie 30 / 90 Tage + Probe › Szenarien und Krise › Krise (réelle) | apres-8-1-8-5-strategie, apres-1-4-8-5-krise |
| 10.3 | Digitaler Zwilling, 4 modes | **BLOQUÉ** | `V2Modi` (v2/ansicht/zwilling/V2Zwilling.jsx) n'a pour hôte inscrit dans V2_HOSTS que la page entière `tagesbericht/components/TagesberichteTeam.jsx` (onglet Cockpit) ; ReglerSeite ne le monte pas. Le faire dans le Planspiel demande soit un NOUVEL import de la V2 (garde zeit.test, V2_HOSTS non modifié, n°146), soit de monter toute la page Team (lectures et gestes du Team dans le Planspiel). La vue le dit (« Hier noch nicht zu sehen… »). | apres-10-3-10-7-blockiert |
| 10.7 | États à tester | **BLOQUÉ** | Même cause que §10.3 : « Organisation » est un mode de V2Modi (OrganisationEcht). | apres-10-3-10-7-blockiert |

Totaux : **8 FAISABLE, 3 BLOQUÉ** (§8.4 : clé « restent OFF » ; §10.3, §10.7 : pas d'hôte V2 inscrit montable).

## Bancs

- Banc L5 `planspiel1215/host/__tests__/wenn-r3-1221.test.jsx` : 14/14, UTC et Europe/Berlin (la vue n'importe rien de la V2 : prouvé par le banc).
- Garde `v2/zeit/__tests__/zeit.test.js` : **aucune ligne de L5 dans `treffer`**, UTC et Berlin. Le test reste rouge en prod, sans ligne de L5 : les lignes `ficheVertrag1221.js`, `gedaechtnisOrtAnsicht1221.jsx` et `pupitre/PilotPult.jsx` viennent d'autres lots.
- recette R33 : vert. keine-paie : rien de L5 (5 rouges déjà en prod : pilot, pilotbranche). Gardes du Planspiel : garde-serveur vert ; garde-ecran (`innenQuellen1220.js:132`) et la paie-wache de garde-lecteurs : rouges déjà en prod, mêmes lignes.

## Écarts déclarés

- Onglet « Wenn? » : il est dessiné par le fichier généré `planspiel.gen.js` (aucun point d'accroche de l'hôte). Le lot passe par le lieu « Probe » (org.sim), qui porte le même signe.
- Pas de ligne `plan.js` : le banc `pilot-173-174` n'y admet que les clés concept-v2-* (règle repli, comme L3).
- La vue n'est PAS dans la table `ANSICHTEN` (banc L6 `gedaechtnis-ort-1221` : liste exacte) : registre `ZUSATZ_ANSICHTEN`, consulté après la table d'hier.
- La Zwilling-Steuerung montée garde ses gestes (réglages d'objectifs, Fristen, Selbstständigkeit) et ses droits, comme dans le menu : c'est l'écran existant, pas une copie en lecture seule.
- Strategie : la carte « Übung (fiktiv) » de StrategieGF reste ce qu'elle est dans la Zwilling-Steuerung (marquée fictive) ; la partie réelle dit « nicht gelesen » quand le Wochenplan n'est pas lu.
- Captures : la personne connectée (Geschäftsführung) est posée comme à la connexion (`akteurLeserSetzen`).
- Le BESOIN `besoins/BESOIN-L5-WENN-R3-V2-HOSTS-1221.md` (ligne V2_HOSTS) est caduc : la reprise n°146 n'a plus besoin de V2_HOSTS.
