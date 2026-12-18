# AUDIT-06 · Concept V2, chapitre 06 « La vérité des chiffres » (6.1 → 6.7)

Fenêtre C2-AUDIT-06 (compte 2, lot F21), 19.12.2026. Branche `reprise/c2-audit-06-1219`, depuis `origin/reprise/pose-1217-l` @ 6a19529536.
Méthode : section AUDIT de `docs/plan-1217/compte2/FILE-LOTS.md`. Chaque exigence du concept (lignes 370–462) est rapprochée du
code livré sur toutes les branches poussées (`pose-1217-l`, `c2-chiffres-1219`, `c2-maquette-1219`, `c2-ecran-tafel-1219`).
Rien n'a été relancé de ce qui était déjà prouvé (§0bis) : seul le banc des corrections a tourné.

Chemins abrégés : `zahlen` = `src/modules/v2/zeit/zahlen.js` · `messung` = `src/modules/v2/modell/messung.js` ·
`l0` = `src/modules/v2/l0/messung.js` · `seg` = `src/modules/v2/dossier/segmente.js` · `ent` = `src/modules/v2/modell/entscheidung.js` ·
`lv` = `src/modules/v2/modell/lv.js` · `lage` = `src/modules/v2/ansicht/lage/modell.js` · `[chiffres]` = fichier de
`origin/reprise/c2-chiffres-1219` (`src/modules/v2/modell/…`) · `w06` = `src/modules/v2/modell/wahrheit06.js` (ce lot).

Registre (pose-1217-l) : 6.1 getestet · 6.2 codiert · 6.3 codiert · 6.4 codiert · 6.5 **aktiviert** · 6.6 getestet · 6.7 codiert.
Les sections getestet / aktiviert ne sont pas modifiées (§0bis.3) : leurs écarts sont **signalés**.

## Bilan

| Classe | Nombre | Corrigés ici | Signalés |
|---|---:|---:|---:|
| OUBLI | 1 | 1 (A06-7, PRÊT 2, ajout sans toucher `angleichen`) | 0 |
| ERREUR | 1 | 1 (A06-1) | 0 |
| MANQUE | 6 | 3 (A06-2, A06-3, A06-4) | 3 (A06-5 aktiviert, A06-6 getestet, A06-8 écran compte 1) |
| LANGUE | 0 | — | — |

Corrections : `src/modules/v2/modell/wahrheit06.js`, clé `concept:v2_wahrheit06_1219` (AUS, Empfehlung: an), fiche
`docs/schalter/concept-v2-wahrheit06-1219.md`, banc `src/modules/v2/modell/__tests__/audit06-1219.test.js` (11/11, UTC et Europe/Berlin).
Aucun moteur activé modifié (`zahlen`, `l0`, `seg` : même sortie qu'avant). Aucune migration.

## 6.1 · Les sept maillons conservés

| Exigence | Preuve | Verdict |
|---|---|---|
| Les 7 maillons, dans l'ordre, avec question, source, règle | `zahlen`:24 `GLIEDER` ; `lage`:77 `kette7` | conforme |
| 1 Beauftragt : ferme / estimation répartie / déduit du planning | `lv`:105–109 `BEAUFTRAGT_ARTEN`, `beauftragtLesen` | conforme |
| 2 Geplant : postes ouverts, affectés, équipes complètes séparés | `lage`:77–90 (« Posten offen · Teams vollständig ») | conforme |
| 3 Bestätigt : réponse antérieure à un changement substantiel réévaluée | `src/modules/v2/zeit/zeitachse.js`:180 `antwortGilt` ; `zahlen`:26 | conforme |
| 4 Durchgeführt : fait, non-exécution, attente, contradiction | `zahlen`:28 (règle) ; `messung`:81 `frische` (« widerspruch ») | conforme |
| 5 Nachgewiesen : brouillon / refusé ≠ preuve | `zahlen`:29 ; `zahlen`:148 `fristStand` (« abgelehnt ») | conforme |
| 6 Freigegeben : aucun salaire, aucune paie | `zahlen`:30 ; `lage`:84 (« kein Lohn im Zwilling », jamais lu) | conforme |
| 7 Bilanz : quantités appelées rattachées aux positions LV ; facturation à part | `lv`:129 `abrufeZuordnen` ; `zahlen`:31 | conforme |
| Unités d'origine conservées, jamais additionnées ; conversion documentée et datée | `lv`:81–88 `umrechnen` ; `l0`:74 `anteil` (« Nicht vergleichbar ») | conforme |
| Contrat total, consommation, commande de la semaine : sens différents | `lv`:68 `autorisierteMenge`, `lv`:163 `projektPruefen` | conforme |

## 6.2 · Deux axes de qualification

| Exigence | Preuve | Verdict |
|---|---|---|
| Mesurée : valeur, source, date, périmètre | `messung`:22 `PFLICHT_JE_ART.gemessen` | conforme |
| Estimée : ≈, méthode, intervalle **si disponible** | `messung`:24 exige l'intervalle → toute estimation sans intervalle est « incomplète » | **ERREUR A06-1 — corrigée** : `w06` `messwertVoll62` |
| Prévue : horizon, date de calcul, hypothèses | `messung`:25 | conforme |
| Simulée : scénario, dépendances | `messung`:26 | conforme |
| Inconnue : tiret, motif, responsable, prochaine vérification | `messung`:27, `messwertText` (« — (Grund) ») | conforme |
| Second axe : frais, vieillissant, périmé, contradictoire, inaccessible | `messung`:69–81 `FRISCHE`, `frische` ; seuils par défaut `[chiffres]` `achsen62.js`:27 | conforme |
| Une mesure ancienne reste historique, ne porte pas une décision actuelle | `[chiffres]` `achsen62.js`:45 `qualifizieren` (`traegtEntscheidung`) | conforme |
| À l'écran (tableau) | `origin/reprise/c2-maquette-1219` `ansicht/tafel/tafelWelt.js`:68 `tafelBild` (déjà corrigé par C2-MAQUETTE, non refait) | conforme |

## 6.3 · Trois calculs qui changent les priorités

| Exigence | Preuve | Verdict |
|---|---|---|
| Exposition unique : unités par poste et intervalle, chaque unité une fois | `seg`:62 `exposition` | conforme |
| Mesure d'équipe étendue à l'équipe indivisible | `seg`:62 (impact direct / étendu) | conforme |
| Le libellé précise le niveau retenu | `[chiffres]` `distinkt67.js`:49 (`niveau.text`) | conforme |
| Gain marginal : même ensemble, avec / sans action ; pertes déplacées vers les autres sites | `zahlen`:41 `gewinnMarginal` (`jeOrt`) ; `src/modules/v2/ziel/gewinn.js`:24 | conforme |
| … **les réserves consommées et les effets sur le lendemain** | absents de `gewinnMarginal` | **MANQUE A06-2 — corrigé** : `w06` `gewinnMarginalVoll` |
| Gain combiné : lit seul 0, matériel seul 0, les deux +16 | `zahlen`:51 `gewinnKombiniert` ; banc `zeit/__tests__/zeit.test.js` §6.3 | conforme |
| Recommande la combinaison et la dernière condition à lever | `zahlen`:51 (`satz`) ; `ent`:34 `letzteBedingung` | conforme |
| Transfert du site voisin +4 ; écarté si les 12 h sont fermes | `zahlen`:41 (`verworfen`) ; banc `zeit.test.js` | conforme |

## 6.4 · Tableau de bord et dénominateurs

| Exigence | Preuve | Verdict |
|---|---|---|
| Couverture du besoin = affectées admissibles ÷ fermes demandées | `zahlen`:82 `bedarfsDeckung` | conforme |
| Sans source indépendante : « base planning » **et la couverture manquante** | « Basis Plan » seul (`zahlen`:84 ; `[chiffres]` `tafel64.js`:139) | **MANQUE A06-3 — corrigé** : `w06` `bedarfsDeckungLuecke` |
| Confirmation du plan, aussi sur les seules vacations échues | `zahlen`:88 `planBestaetigung` | conforme |
| Préparation : équipes partielles et sources inconnues ventilées | `zahlen`:99 `einsatzBereitschaft` | conforme |
| Preuve dans le délai : pièces pas encore dues exclues | `zahlen`:106 `nachweisImZeitraum` | conforme |
| Perte établie : absence de saisie ≠ perte | `zahlen`:114 `verlustFestgestellt` | conforme |
| … **Conserver les corrections** | aucun historique : un état unique par unité | **MANQUE A06-4 — corrigé** : `w06` `verlustMitKorrekturen` |
| Réserve : fonction, zone, plage ; polyvalent une seule fois dans un scénario simultané | `[chiffres]` `tafel64.js`:66 `reserveMobilisierbar`, :85 `reserveSzenario` | conforme |
| Couverture documentaire présentée avec les autres pourcentages | `[chiffres]` `tafel64.js`:139 (`prozente`) | conforme |
| Coût supplémentaire : manquants, estimés, engagés, constatés ; partiel dit | `messung`:121 `kostenStand` ; `[chiffres]` `tafel64.js`:117 `mehrkosten` | conforme |
| Dénominateur nul : « sans objet » si besoin absent établi ; « inconnu » si la source ne répond pas | `l0`:74 `anteil` (« ohne Bezug » / « nicht gemessen ») ; `[chiffres]` `tafel64.js` (« nicht gelesen ») | conforme (« inconnu » rendu par « nicht gelesen », règle du dépôt) |
| Nouvelle commande : deux populations, pas d'amélioration apparente | `messung`:101 `zweiPopulationen` | conforme |
| À l'écran | `c2-maquette-1219` `ansicht/tafel/` (V2Tafel, déjà corrigé 6.4/6.2, non refait) | conforme |

## 6.5 · L'échéance change le sens de la couleur (aktiviert : signalé seulement)

| Exigence | Preuve | Verdict |
|---|---|---|
| Due demain « en attente », due hier « en retard », refusée « correction », inobservable « à vérifier » | `zahlen`:148 `fristStand` | conforme |
| Rouge seulement avec **une date et un responsable** | `zahlen`:155 : le responsable est exigé et écrit, la date n'est ni exigée dans le texte ni rendue (« überfällig · zuständig: X ») | **MANQUE A06-5 — signalé** (section aktiviert) |
| Urgence irréversible avant un grand écart hebdomadaire ; la règle est dite | `zahlen`:160 `reihenfolge` (`regel`) | conforme |

## 6.6 · Rapprocher deux indicateurs en trois gestes (getestet : signalé seulement)

| Exigence | Preuve | Verdict |
|---|---|---|
| Geste 1 : fenêtres explicites, dates résolues dans le fuseau de Josan | `l0`:98 `fenster` (Europe/Berlin, texte) ; `zahlen`:173 `angleichen.basis` | conforme |
| Geste 2 : même périmètre = dates communes, **mêmes sites, mêmes états d'annulation, même version du plan, dernier maillon mesurable commun** ; source absente → dire ce qui manque | `zahlen`:173 ne recoupe que l'identité des Schichten ; `l0`:104 `gleicheBasis` ne compare que les dates | **MANQUE A06-6 — signalé** (section getestet) |
| Geste 3 : reliquat ventilé (corrections tardives, fenêtres, états exclus, arrondis, sans identité), jamais forcé | `ent`:162–172 `REST_GRUENDE`, `restErklaeren` | conforme |
| Exemple : « 72 h attestées sur 80 h mesurables, soit 90 %. Mesure disponible pour 80 % du plan. 20 h restent sans mesure » ; part prouvée du plan entier 72 % | aucune fonction ne produit ces trois chiffres ensemble (recherche « messbar », « ohne Messung » : rien) | **OUBLI A06-7 — corrigé (PRÊT 2)** : `w06` `messbarkeitSatz` (ajout ; `zahlen` `angleichen` inchangé) |

## 6.7 · Heures distinctes sans effacer le travail de chaque service

| Exigence | Preuve | Verdict |
|---|---|---|
| Signal rattaché à un poste daté et à l'intervalle menacé | `seg`:34 `stuecke`, `seg`:62 | conforme |
| Identité stable à travers les remplacements | `[chiffres]` `distinkt67.js`:29 `kennungAufloesen` | conforme |
| Équipe indivisible : propagation, impact direct et étendu à part | `seg`:62 | conforme |
| Deux personnes distinctes = deux contributions | `zahlen`:199 `stundenJeDienst` ; `ziel/gewinn.js` en-tête | conforme |
| Découpe aux bornes, causes actives par segment, union par service | `seg`:62 ; `zahlen`:199 | conforme |
| Alertes sans poste en attente, nombre et estimation à part | `zahlen`:199 (`ohnePosten`) | conforme |
| Tableau des trois cas (8/8/8 ; gain 8 / 0 / 2) | banc `dossier/__tests__/segmente.test.js`:15–35 | conforme |
| Affichage « 8 h menacées · 2 causes · 0 h … · 8 h si les deux sont levées » | `seg`:131 `expositionZusammenfassung` ; banc `segmente.test.js`:40 | conforme |
| Au clic, les deux responsables voient les mêmes identifiants | moteur : `[chiffres]` `distinkt67.js`:49 (`jeDienst[].posten`, `gemeinsam`) ; **aucun écran ne l'affiche** | **MANQUE A06-8 — signalé** (écran du détail : zone `ansicht/warum` du compte 1) |
| 107 h et 176,5 h restent des agrégats distincts | `[chiffres]` `distinkt67.js`:49 (`aggregate`, jamais additionnés) | conforme |

## LANGUE

Recherche de mots français dans les textes d'interface de `zahlen`, `lage`, `seg`, `messung`, `ent`, `achsen62`, `tafel64`, `distinkt67` : aucun. 0 écart.

## À faire par le compte 1 (signalé, non corrigé ici)

- **A06-5 (6.5, aktiviert)** — `zeit/zahlen.js` `fristStand` : écrire la date d'échéance dans le texte rouge (« überfällig seit 14.12. · zuständig: … ») et ne passer au rouge qu'avec une date connue. Le moteur zeit est aktiviert : à faire sous une clé, avec un banc « même sortie clé AUS ».
- **A06-6 (6.6, getestet)** — « Même périmètre » : recouper aussi sites, états d'annulation, version du plan et dernier maillon commun ; dire la source absente.
- **A06-8 (6.7)** — écran du détail « au clic » : brancher `distinkteStunden` (branche c2-chiffres) dans l'écran Warum/Dossier (zone `src/modules/v2/ansicht/warum/**`).

## PRÊT 2 (demandé par la COORDINATION 2)
- `origin/reprise/c2-maquette-1219` (@1f6d900660, qui contient c2-chiffres et V2Tafel) fusionnée ; générés refaits par leurs scripts.
- A06-3 branché à l'écran : `ansicht/tafel/tafelWelt.js` `tafelBild(quelle, { luecke })`, `V2Tafel.jsx` passe `luecke = v2Wahrheit06An()`.
  Clé AUS → `tafelBild` et le HTML de V2Tafel identiques (banc `audit06-1219.test.js`). `modell/tafel64.js` inchangé.
- A06-7 corrigé : `w06` `messbarkeitSatz`.
- Bancs rejoués : `audit06-1219`, `ansicht/tafel/__tests__/tafel-1219`, `ansicht/__tests__/c2-maquette-tafel` — UTC et Europe/Berlin, 0 rouge.
