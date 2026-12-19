# AUDIT PROFOND — concept V2 §09 (une crise complète) et §10.1 / 10.3 / 10.6 / 10.7 (écrans et gestes) · FENÊTRE P · 18.12.2026

Concept : `docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md` de `origin/reprise/pose-1217-l` (lignes citées : l. NNN).
Code : `reprise/p-buero-strategie-1218` (b88110eda9 = pose l + mes lots D-2, D suite, Büro/Strategie) + ce lot
`reprise/p-audit-09-10-1218`. Hors périmètre : §10.2 Lage (Lot B), §10.4 MZ (V2-MZ), §10.5 Terrain (audit V2-TERRAIN
`AUDIT-10-5-12.md`). Chiffres de §9 vérifiés en exécutant les moteurs (`krise/uebung.js`, `szenario/krise.js`), pas en lisant.

Classes : **OUBLI** = le concept le demande, le code l'a presque, un détail manque · **ERREUR** = le code dit ou fait autre chose
que ce qu'il annonce · **MANQUE** = rien dans le code · **Couvert** = trouvé, avec la preuve. Corrigé ici = clé
`concept:v2_audit_zwilling_1218` (AUS), bancs `src/modules/v2/ansicht/zwilling/__tests__/zwilling-audit-1218.test.jsx` (14/14) et
`zwilling-audit-1218-chromium.test.js` (4/4), UTC + Berlin.

**Préalable E1-393 (« modification préparée avec rejeu »)** : couvert par le rejeu V1 en prod (`zwilling:rejeu_reglage_1203`,
`zwilling:rejeu_global_1204` AN ; `NetzRegelTest.jsx`, `rejeuReglage.js`, `rejeuGlobal(Kern).js`). Il montre la règle actuelle, la
modification, le rejeu sur les 4 dernières semaines réelles, les conséquences (gestes, retards évités ou créés, charge par fonction,
plafonds recalculés) et les limites (« gekappt », « nicht verfügbar », « nicht gelesen ») ; puis Übernehmen avec Grund, versionné,
Zurücksetzen. Seul écart : les niveaux V2 du pupitre (Ablauf / Kette / Stopp) n'ont pas de rejeu → lot P-A ci-dessous.

## §9 Une crise complète, du devis au résultat (exercice fictif)

| Concept | Constat | Classe | Où |
|---|---|---|---|
| l. 631 « exercice entièrement fictif, prix inventés » | Couvert : monde marqué « erfunden », prix « Beispielpreise aus dem Konzept (Testdaten), keine Preise aus der App » à l'écran. | Couvert | `ansicht/kriseWelt.js:1-7`, `krise/uebung.js:11` |
| l. 635-641 état de départ (A, B fermes, C proposé ; 22–6 h ; R + SI indivisibles ; V-B en panne ; 2 lits dont 1 garanti) | Couvert, fidèle. « Conditions locales vérifiées » n'est pas modélisé (supposé satisfait, comme l. 649). | Couvert | `kriseWelt.js:21-38` |
| l. 645-648 ressources candidates (S1 A/B, S2 C ; E-A 320, E-B 400 ; V-R réserve B/C ; V-L 90 sur C ; lit 55 €) | Couvert ; les prix n'existent que dans l'exercice (aucun prix de renfort ni de location dans l'app : CONTRAT §0). | Couvert | `kriseWelt.js:41-46`, `krise/uebung.js:12` |
| l. 653 « 32 h ferme, 48 h avec C ; 5 affectations, 40 h ; seulement deux équipes ; au moins un des engagements A **ou** B reste découvert » | Chiffres justes (32 / 48 / 5 / 40 / 2). Mais le texte dit « **B** bleibt als fester Einsatz offen » : le moteur nomme l'engagement que SA répartition laisse vide, alors que le concept dit « A ou B » (le choix n'est pas fait). | ERREUR (petite) → lot P-B | `szenario/krise.js:147,155` |
| l. 655 « 40 h individuelles ≠ 40 h de service prêt ni accord pour C ; montrer l'équipe indivisible de 16 h » | Couvert, mot pour mot. | Couvert | `szenario/krise.js:156-157` |
| l. 659-671 les trois plans **côte à côte** (équipes, véhicules, lit, volume, renfort, total, écart, risque) | Le moteur calcule juste (320 / 465 / 545 €, +145 / +225, équipes et véhicules du tableau). L'écran « Drei Pläne » de `V2Krise` montre UN plan à la fois et son coût « nicht gemessen · 2 von 3 Preisen fehlen » ; sous `v2_krise_voll_1218` la même page affiche plus bas 465 € (chronologie 16:02, Testdaten) → deux réponses contradictoires sur la même page, et jamais la comparaison côte à côte. **Corrigé** : question « Drei Pläne nebeneinander » dans l'entrée Szenarien. Reste : la carte « Drei Pläne » de `V2Krise.jsx` (fichier V2) garde « nicht gemessen ». | MANQUE → corrigé ; ERREUR résiduelle → lot P-B | `ansicht/krise.js:90`, `V2Krise.jsx:75-87` ; corrigé `zwilling/modell.js#plaeneNebeneinander`, `V2Zwilling.jsx#PlaeneNebeneinander` |
| l. 673 « P1 réduit de 80 € ; 145 € attribuables à C ; les 320 € ne sont pas imputés deux fois » | Nulle part à l'écran. **Corrigé** (même question, trois phrases). | MANQUE → corrigé | idem |
| l. 675 « aucune conclusion sur la marge ; P2 pas intrinsèquement plus robuste » | Absent. **Corrigé** (3e phrase de la lecture). | MANQUE → corrigé | idem |
| 8.2 rappelé par 9.4 : deux plans identiques ≠ deux alternatives | Le moteur le détecte (`doppelt`) mais aucun écran ne l'affiche : après « E-A sagt ab », la Belastungsprobe montre P1 et P2 à 545 € comme deux plans. **Corrigé** dans la vue côte à côte ; la Belastungsprobe (TERRAIN) ne le dit toujours pas. | OUBLI → corrigé (moitié) ; reste lot P-B | `szenario/krise.js:207-211`, `krise/KriseBelastung.jsx:123-127` |
| l. 681 E-A se retire : P0 et P1 périmés, 400 € ; P2 +145 € contre +225 € à l'ancienne | Couvert (veraltet P0, P1 ; 400 € ; +145 €). La comparaison « contre 225 € à l'ancienne » n'est pas dite. | OUBLI (lot P-B) | `krise/uebung.js:175` |
| l. 682 la location disparaît | Couvert (P1, P2 nicht anwendbar ; V-R reste à B). | Couvert | `krise/uebung.js:176` |
| l. 683 lit + équipement sur C : exposition unique de 16 h | Couvert (« 16 Std. betroffen · 2 Ursachen · 0 Std. durch eine einzelne Maßnahme »). | Couvert | `krise/uebung.js:159-165`, `szenario/krise.js:238` |
| l. 684 S1 indisponible : 720 € ; 865 € avec C | Couvert (720 / 865). | Couvert | `krise/uebung.js:177` |
| l. 685 V-R indisponible : B non couvert | Couvert. | Couvert | `krise/uebung.js:178-184` |
| l. 686 C refusé : seules les dépendances provisoires de C ; dépense engagée signalée | Couvert (R-C, S2, V-L libérés ; « V-L bereits gebucht (90 €) — Storno prüfen »). | Couvert | `krise/uebung.js:166-171` |
| l. 692-693 16:00 un dossier / 4 événements ; 16:02 trois variantes, aucune réservation | Couvert. | Couvert | `krise/uebung.js:104-106,120-132` |
| l. 694 16:12 « le responsable de **chaque** confirmation, la limite de validité, le repli autorisé » | Frist et repli couverts. Responsable : seule E-A a « Disposition » ; Mietwagen et Bett restent « nicht festgelegt » (honnête : le concept ne les nomme pas), mais aucun geste ne permet de désigner le responsable. | OUBLI (lot P-C) | `krise/uebung.js:97-102`, `KriseChronik.jsx:168-173` |
| l. 695 16:20 E-A confirmé, seulement ce poste | Couvert. | Couvert | `krise/uebung.js:108` |
| l. 696 16:25 location obtenue, lit échoué : « repli A+B = 320 € plus frais irrécupérables » | État partiel et reprise du lit couverts ; le coût du repli (320 € + Storno) n'est dit qu'à 16:40, pas à 16:25. Le premier pas de 16:25 dit « V-L erhalten. » (identifiant brut). | OUBLI (lot P-B) | `krise/uebung.js:108-109` |
| l. 697, 701 16:40 lit 70 € : P1 480 €, +15 €, mandat 470 € dépassé de 10 €, P2 560 € ; « prévision révisée » | Couvert (480 / +15 / 10 / 560 ; « geänderte Prognose, keine Rechnung »). | Couvert | `krise/uebung.js:63-83`, `Krise1640.jsx` |
| l. 698-699 17:00 prêt ≠ exécuté ; mardi 32 h prouvées sur 48 h | Couvert. | Couvert | `krise/uebung.js:111-112` |
| l. 707 titre « A et B restent protégés. Pour C, il faut un lit et un nouvel accord. » | Le titre dit « Für C fehlt noch: **Bett-C** und eine neue Freigabe. » : identifiant technique dans le titre principal. | OUBLI (lot P-B) | `szenario/krise.js:291` |
| l. 708-711 P1 révisé 48 h, 480 €, +160 € ; Déjà obtenu ; À traiter ; Repli 320 € + frais ; quatre commandes | Couvert ; les quatre commandes préparent sur copie. | Couvert | `Krise1640.jsx` |
| l. 713 deux coûts : depuis la décision initiale ET encore évitable (410 € / 70 € / 160 €) | Couvert (les trois hypothèses de Storno). | Couvert | `krise/uebung.js:34-39,73` |
| §9 en général : sur données réelles | Le §9 est un exercice ; le chemin réel (`EchtKrise`, V2-RACCORD) ne chiffre pas faute de prix dans l'app. | Couvert (limite dite) | `V2Krise.jsx:95`, `anschluss/EchtAnsicht.jsx` |

## §10.1 Architecture de navigation

| Concept | Constat | Classe | Où |
|---|---|---|---|
| l. 725-730 quatre entrées (Lage, Digitaler Zwilling, Mein digitaler Zwilling, Zwilling-Steuerung) | Couvert : les quatre portes existent ; la V2 se monte DANS les écrans existants (lignes existantes, aucune nouvelle adresse). | Couvert | `V2LageKopf.jsx`, `zwilling/V2Zwilling.jsx` (Modi, Steuerung), `ansicht/mz/` |
| l. 732 « conserver les adresses, raccourcis, accès directs » | Couvert : aucune adresse changée (montage sur lignes existantes). | Couvert | `ReglerSeite.jsx`, `TagesberichteTeam.jsx` |
| l. 732 « un lien depuis le planning rouvre le dossier avec date, chantier, vacation » | Couvert par V2-MZ : `?v2fall=` (clé `concept:v2_warum_1218`). | Couvert | `ansicht/warum/adresse.js` |
| l. 732 « le retour restitue la vue, les filtres et la position de lecture » | Seul le paramètre est retiré ; filtres et position de lecture ne sont pas restitués. Dans mes écrans, la question choisie dans Szenarien et le mode du Digitaler Zwilling sont aussi perdus au retour. | OUBLI (lot P-D) | `warum/adresse.js` ; `V2Zwilling.jsx` (état local) |

## §10.3 Digitaler Zwilling et ses quatre modes

| Concept | Constat | Classe | Où |
|---|---|---|---|
| l. 779 Entreprise : services des prochaines heures, points uniques de rupture, options expirant bientôt, changements depuis la dernière lecture | Les quatre rubriques existent, mais **sur l'exercice fictif seulement** (kriseWelt) ; « options expirant » dit « Keine Fristen gelesen ». Le plan réel est déjà chargé par l'app (`appStand`) et lu par `realZustand` (Strategie le fait déjà) : l'Entreprise réelle est à portée. | MANQUE (lot P-E) | `zwilling/modell.js#unternehmenBild`, `V2Zwilling.jsx#Unternehmen` |
| l. 781 Carte et dépendances : lieux, points de départ, trajets planifiés, pas de GPS ; lieu manquant → liste + trajets non calculables ; graphe centré sur un objet ; bascule en liste | Liste accessible et « kein GPS » couverts ; aucun lieu réel, aucune carte, aucun graphe dépliable ; « trasse : nicht berechenbar » toujours. | MANQUE (lot P-E) | `modell.js#karteListe` |
| l. 783 Scénarios : une entrée, la question métier d'abord, bandeau permanent « Simulation · keine Änderungen am Einsatzplan » | Couvert (entrée unique, 6 à 9 questions ; bandeau en tête). Büro et Strategie lisent le réel sous `v2_zwilling_echt_1218`. | Couvert | `V2Zwilling.jsx#SzenarienInhalt`, `modell.js:FRAGEN` |
| l. 783 « les contrôles techniques du simulateur apparaissent ensuite » | Les verdicts détaillés sont repliés (« Verdikt im Einzelnen ») dans Krise ; dans mes réponses (neue Baustelle, Ziel) il n'y a pas de volet technique. | OUBLI (lot P-D, avec 10.7 mode expert) | `V2Krise.jsx:46` |
| l. 785 Organisation : rapports, calendrier, ordres, rôles, objectifs, échéances, apprentissage ; point d'entrée actuel conservé | Couvert : le mode renvoie aux onglets existants, inchangés. | Couvert | `modell.js:MODI` |

## §10.6 Zwilling-Steuerung

| Concept | Constat | Classe | Où |
|---|---|---|---|
| l. 812 quatre choix : Objectifs, responsables et relais, règles d'action, contrôle des résultats | Couvert ; chaque choix ouvre les onglets existants ; Ergebniskontrolle ouvre l'écran V2 sous suite + ergebnis. | Couvert | `modell.js:STEUERUNG_WAHL`, `V2Zwilling.jsx#V2Steuerung` |
| l. 812 « réglages existants atteignables par une vue avancée et la recherche » | Vue avancée = les onglets existants. Recherche : seulement dans l'onglet Selbstständigkeit (`Suchen: Eintrag, Bildschirm, Modul …`), pas sur tous les réglages. | OUBLI (lot P-D) | `zwillingRegler/etape7/ReglerSeite.jsx:414,440` |
| l. 812 « une modification préparée affiche règle actuelle, modification, données du rejeu, conséquences, limites » | Couvert par le rejeu V1 (voir préalable). Pas de rejeu pour les niveaux V2 du pupitre (Ablauf / Kette / Stopp). | Couvert (V1) ; MANQUE pour V2 (lot P-A) | `tagesbericht/components/NetzRegelTest.jsx`, `rejeuReglage.js`, `rejeuGlobal.js` ; `planspiel1215/host/pupitre/` |
| l. 814 même objectif côte à côte : niveau visé · meilleure performance historique · capacité future calculée · capacité en incident | Les quatre colonnes existent (exercice). « Beste vergleichbare Woche » = « nicht gemessen » (aucune source des bonnes semaines branchée). « Künftig berechnet » est calculé sur les ressources **d'aujourd'hui**, pas « avec les ressources futures » comme le demande le concept. | MANQUE + OUBLI (lot P-F) | `modell.js#zielVergleich` |
| en-tête de `modell.js` | Citait « concept 10.5 » pour la Zwilling-Steuerung (c'est 10.6). **Corrigé** (commentaire). | ERREUR (doc) → corrigé | `zwilling/modell.js:3` |

## §10.7 États à dessiner et à tester (écrans de ce chapitre)

| Concept | Constat | Classe | Où |
|---|---|---|---|
| l. 818 chargement : garder la dernière valeur **datée** ; ne jamais réétiqueter | Büro : « Wird gelesen … », sans heure de lecture. **Corrigé** : « Gelesen um hh:mm ». Strategie dit les semaines lues / non chargées. Les écrans d'exercice ne chargent rien. | OUBLI → corrigé | `BueroEcht.jsx` |
| l. 819 état incomplet : étapes exploitables, conclusions dépendantes désactivées, **source à rétablir** | Büro : « nicht gelesen » + la raison (55000 / 42501 / fehlt), mais aucun moyen de réessayer. **Corrigé** : « Erneut lesen ». Strategie : « nicht geladen » par semaine. | OUBLI → corrigé | `BueroEcht.jsx`, `echt.js#bueroFehlerText` |
| l. 820 données concurrentes : différences depuis la simulation, décisions restées valables | Couvert dans Krise (« veraltet » par plan) ; Strategie et Büro ne comparent pas deux lectures. | Couvert (Krise) ; OUBLI ailleurs (lot P-D) | `szenario/krise.js:227-230` |
| l. 821 échec partiel : réussies / refusées / en attente / sans réponse, responsable de reprise | Couvert dans la chronologie (erhalten / offen / gescheitert + reprise). « Sans réponse » n'existe pas comme état distinct. | OUBLI (lot P-C) | `KriseChronik.jsx:181-184`, `resilienz/anwendung.js#teilErgebnis` |
| l. 822 mode expert : versions, règles, délais de lecture, objets du calcul | Krise : « Verdikt im Einzelnen » (sources par verdict). Mes écrans : rien. | OUBLI (lot P-D) | `V2Krise.jsx:46` |
| l. 823 langues : allemand, français, polonais, roumain, turc | L'app est **allemand seul** depuis la décision de retirer le choix de langue (`i18n.js` : « Plus de langue à choisir »). Clavier, lecteur d'écran (aria-pressed, role=status, role=note), thèmes clair et sombre, 390 / 1280 sans défilement en largeur : couverts par les bancs Chromium. Zoom et lecteur d'écran réel non testés. | MANQUE (décision produit, à trancher) · OUBLI (zoom) | `src/i18n.js:2,29` ; bancs `zwilling-*-chromium.test.js` |

## Corrigé dans ce lot (clé `concept:v2_audit_zwilling_1218`, AUS)
- **C1 · 9.3** : « Drei Pläne nebeneinander: was kostet C wirklich? » dans l'entrée Szenarien, juste après la crise. Ce qu'elle affiche :
  - P0, P1 et P2 côte à côte : 320, 465 et 545 € ; +145 et +225 € par rapport à P0 ; 32, 48 et 48 Std. ;
  - les équipes, les véhicules et ce qui reste à confirmer ;
  - la lecture de direction : 80 € d'écart entre P1 et P2, 145 € attribuables à C sans compter deux fois la référence, aucune conclusion sur la marge ;
  - « dieselbe Lösung » quand deux plans sont identiques, et « nicht anwendbar » quand un plan n'est pas applicable.
- **C2 · 10.7** : Büro affiche « Gelesen um hh:mm » (heure de Berlin) et « Erneut lesen ». Après un échec, le bouton « Erneut lesen » s'ajoute à la raison. La lecture reste la même et la seule.
- **C3 · doc** : `modell.js` cite 10.6 (et non plus 10.5).
- Clé AUS : les trois écrans D-2 sont identiques à l’octet à la clé absente pour « aus », « AN », « true », « » et « ein » (banc ①) ; dans Chromium, l'échec Büro reste sans bouton et l'entrée garde 8 questions.

## Lot P-B livré (clé `concept:v2_krise_finition_1218`, AUS)
- Une seule vérité sur les montants : exemple marqué « Beispielpreis (Testdaten) » pour les profils Geld ; hors Geld, aucun € dans
  Krise, 16:40, chronologie, Belastungsprobe, Drei Pläne, Ziel suchen, Strategie (règle `fix:v2_geld_sicht_1218`).
- « A oder B » (9.2) ; dieselbe Lösung + « vorher +225 € » (9.4) ; repli et prix dès 16:25 (9.5) ; titres en mots (9.6).
- Bancs `zwilling-finition-1218.test.jsx`, `zwilling-finition-1218-chromium.test.js`.

## Lot P-A livré (clé `planspiel:pupitre_probe_1218`, AUS) — option (A) décidée par COORD
- Au Steuerpult, avant de poser un niveau d'Ablauf, de Bereich, de Kette ou un Stopp : la **Probe** (règle actuelle, modification,
  données lues, ce qui change Ablauf par Ablauf et pas par pas, Aufträge ouverts, limites), AVANT tout appel ; puis « Ja, übernehmen ».
- Sans nouveau moteur (relevé du pupitre + textes existants) ; limite écrite : « Kein Nachspielen: für diese Abläufe gibt es noch
  keinen Verlauf der letzten vier Wochen. » Option (B) (historique zwilling_auftraege sur 28 jours, migration en lecture) reste
  proposée pour quand l'exécuteur aura tourné quelques semaines.
- Bancs `pupitre-probe-1218.test.jsx`, `pupitre-probe-1218-chromium.test.js`.

## Gros écarts → lots proposés
| Lot | Contenu | Concept | Taille |
|---|---|---|---|
| **P-A** | Rejeu des niveaux V2 du pupitre : un changement d'Ablauf, de Kette ou de Stopp est rejoué sur les 4 dernières semaines (même patron que `rejeuGlobal`). L'écran montre ce qui serait passé en autonome et ce qui aurait attendu, avec les limites ; Übernehmen se fait avec un Grund. Lecture seule, la pose reste au pupitre. | l. 812 | 6–8 Std., 0 ou 1 migration (lecture) |
| **P-B** | Finitions crise (fichiers V2 / TERRAIN, à leur propriétaire) :<br>• la carte « Drei Pläne » de `V2Krise` passe aux Testdaten quand `krise_voll` est AN (fin de la contradiction) ;<br>• « A oder B » en 9.2 ;<br>• `doppelt` affiché dans la Belastungsprobe, et « +145 statt +225 € » ;<br>• le repli 320 € + Storno affiché dès 16:25 ;<br>• titre 9.6 : « ein Bett » au lieu de « Bett-C », et « Mietwagen V-L erhalten ». | l. 653, 669, 681, 696, 707 | 2–3 Std. |
| **P-C** | Chronologie : un geste « Verantwortlich festlegen » par confirmation (sur copie) et l'état « ohne Antwort » distinct de « offen ». | l. 694, 821 | 3 Std. |
| **P-D** | Continuité et mode expert :<br>• la question Szenarien et le mode Zwilling restitués au retour (paramètre d'adresse, comme `v2fall`) ;<br>• une recherche sur tous les réglages de la Zwilling-Steuerung ;<br>• un volet « Für Fachleute » dans les réponses (versions, règles, objets du calcul, heure de lecture) ;<br>• les différences entre deux lectures (Strategie, Büro). | l. 732, 783, 812, 820, 822 | 5–6 Std. |
| **P-E** | Le Digitaler Zwilling sur le plan réel :<br>• Entreprise : services des prochaines heures, points uniques, changements depuis la dernière lecture, à partir d'`appStand` → `realZustand` → `gesamtPruefen` ;<br>• options expirant : `zwilling_fakten` avec frist ;<br>• Carte : lieux réels des Baustellen et trajets planifiés, liste accessible d'abord. | l. 779, 781 | 8–10 Std., 0 migration (lectures existantes) |
| **P-F** | Les quatre angles d'un objectif sur du réel :<br>• « beste vergleichbare Woche » depuis les bonnes semaines déjà choisies par l'app (S16) ;<br>• « künftig » calculé avec les ressources futures saisies (Strategie) ;<br>• « Störung » : retrait de la ressource la plus critique (P-E). | l. 814 | 4–5 Std. |
| — | Langues (fr, pl, ro, tr) : décision de la propriétaire (aujourd'hui l'app est en allemand seul) ; test de zoom 200 % sur les écrans V2. | l. 823 | décision · 1 Std. |
