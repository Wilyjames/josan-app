# K-RACCORDS-C1 (compte 3, 19.12.2026) — les 7 raccords C1 « À REBASER » (origin/reprise/c2-raccords-c1-1219 @ 9c68d4e0bc)

Base : `origin/reprise/pose-1218-n-essai` @ 8246c9bf7d. Aucun des 7 patchs ne s'applique tel quel (`git apply --check` : 7 refus).
Patchs : aucun nom de paie (`git apply --numstat`, vérifié avant). Aucun fichier épinglé touché.

| raccord | verdict | preuve |
|---|---|---|
| 04 signale-audit12 (`concept:v2_audit_12_1219`) | REMPLACÉE | `src/modules/v2/anschluss/signale.js` l.20 et l.48-51 (`ereignisseRejeu`, `signaleNachAudit12`, `abschlussStand`, carte passée ou lue), commit 3f95ea3634 (P #149 « audit-final-reste/01 ») ; domaine réel : `andereVerdikte` (audit1219.js, l.45) ; bancs `besoin-i120-signale-audit12-1219` 3/3, `audit12-1219` 17/17 |
| 19 echt-neuberechnen (`concept:v2_neuberechnen_1219`) | REPRIS | `echt.js` : import + pose `neuberechnenEinrichten({ an, motor })` (neuBewertung168.js est devenu pur : sans pose, il resterait AUS) + `neuBewertungMerken(wert)` dans `laufAbschliessen`. Bancs `raccords-c1-aus-octet-1219` (avant CALCULÉ), `raccord-neuberechnen-1219` 4/4, `neuberechnen-1219` 14/14 (garde « seul echt.js »), `purete-168-1219` 17/17, `c2-cles-2bis-1219` 198/198 (texte OHNE_LECTEUR mis à jour) |
| 21 banc-signal-eintraege (`concept:v2_signal_eintraege_1219`) | REMPLACÉE | le banc dit déjà que les 4 types sont dans signalPlan.js sous la clé : commit 983c63cddf ; `signal-eintraege-1219` 19/19, `signalPlan-1216` 54/54 |
| 22 signale-zyklus (`concept:v2_signal_zyklus_1219`) | REMPLACÉE | `signale.js` l.49 (`spuren`, `zyklusAn`, `markenAusSpuren`, `abgeleitet`), commit 3f95ea3634 ; `zyklus-1219` 11/11, `besoin-i120-signale-audit12-1219` 3/3 |
| 27 zusatz-fuehrerscheine (`concept:v2_stammqualitaet_1219`) | REPRIS | `zusatz.js` : `fuhrpark.fuehrerscheine` seulement clé AN (le champ `fuehrerscheine` de fix:v2_fahrer_echt_1219, au niveau du relais, ne nourrit pas stammQualitaet, qui lit `fuhrpark.fuehrerscheine`). Bancs `raccords-c1-aus-octet-1219`, `zusatz-fuehrerscheine-1219` 3/3, `zusatz-relais-1218` 6/6, `stammqualitaet-1219` 18/18, `relecture-stammqualitaet-1219` 4/4 |
| 40 tagesbericht-audit104 (`concept:v2_audit_10_4_1219`) | REMPLACÉE | `src/modules/tagesbericht/index.js` l.19 : `mitAudit104(mitV2Mz(…))`, commit f172f69a52 ; `audit-10-4` 22/22, `audit-10-4-suite` 13/13 |
| 45 appstand-relecture (`concept:v2_maxalter_1219`) | REMPLACÉE sous condition : quellen_lesung AN | l'effet (une relecture réussie sans changement remet l'heure de lecture) existe par `anschluss/lesung.js` + `zusatz.js` l.65 `lesungMelden`, lu par QuellenZeitVoll (clé concept:v2_quellen_lesung_1219), commit c678c61fa1. Le reprendre dans appStand.js ferait un 2e horodatage concurrent : contre-productif. Bancs `kr3-quellen-lesung-1219` tests d'effet verts (« AN : relue à l'identique → gelesen à l'heure de la relecture ») ; ses 9 rouges « octet = base » sont PRÉEXISTANTS (mêmes 9 sur 8246c9bf7d nu, base figée origin/c3/r3-quellen-zeit-1219) ; `kr3-quellen-zeit-voll-1219` 21/21 |

AUS à l'octet (19 et 27) : `src/modules/v2/anschluss/__tests__/raccords-c1-aus-octet-1219.test.js` — l'avant = fichier testé moins une liste
fermée de blocs (chacun trouvé 1 fois, sinon « NON PROUVÉ »), importé à côté, même sortie clé AUS (absente, « aus », « AN », true).
Contre-épreuves : clé forcée « an » dans les lecteurs → 2 rouges ; bloc en double → « NON PROUVÉ ». L'avant calculé = base 8246c9bf7d (cmp).
Préexistant hors lot : `gesamt-1218` 1 rouge (« appel de paie refusé (src/lib/woche.js) », banc lui-même), identique sur la base.

## Relecture K-REVUE-2 (RELU-OK @d1c4f8e6b4), corrections en avant
- R1 : le 45 n'est remplacé que si `concept:v2_quellen_lesung_1219` est AN. Avec maxalter AN, QuellenZeitVoll AN et quellen_lesung AUS, l'heure vient de `appStandZeiten` seul : une relecture réussie sans changement ne la fait pas avancer et « veraltet » peut s'afficher à tort. Fiche `concept-v2-maxalter-1219.md` : « à allumer AVEC concept:v2_quellen_lesung_1219 ».
- R2 : `zusatz-fuehrerscheine-1219` prend la vraie forme `{ nummer, klasse, gueltigBis }` ; le 3e test exige 2 permis lus et 1 à compléter (contre-épreuve : 0 permis → rouge).
