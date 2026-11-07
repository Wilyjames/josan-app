# AUDIT GfCockpit (Zahlen-Cockpit) + Projekte — LAUF 4

Auditeur adverse `C.aud-gf` (coordinateur C). Cible : prod `9af5ce11f` (tête de
origin/coord/hotfix-accueil, contient 220b6a87b, train 23, dispoteam). Contre-vérifié sur
origin/k3/deploy-t24d (train 24) : **les 5 constats prouvés restent ROUGES sur T24** (T24 passe
`befund`/`lohnZaehlt` au Cockpit, pas `schichtRechnung`, et ne touche ni l'affichage du Gewinn, ni la ZuweisenBox, ni Projekte).
Rien n'est corrigé ici. Données inventées seulement, aucune lecture de prod.

Bancs : `bancs/audit-gf-*` → `src/modules/koordination/__tests__/`, `bancs/audit-pj-*` →
`src/modules/projekte/__tests__/`, puis `npx vitest run <fichier>`.
Voisins directs verts sur 9af5ce11f (d4-koordination, cockpit-und-statistik, cockpit-ohne-saetze,
projekte logic, n114, k1-erloes-schicht : 6 fichiers, 108 tests).

Pas de doublon : les constats Statistik (ST-*), Kosten (K*), Lohn (L-M7/L-M12 : Lohn non confirmé et
Abrechnung dans le Cockpit) et le Business-Audit D14 (Nachtrag décidé au serveur, Papierkorb, storno,
Ist ≤ heute, marge sans Erlös) sont déjà ouverts ou fermés ailleurs et ne sont pas repris.

## Bilan : B 0 · M 5 · m 3

| ID | Gravité | Fichier:ligne | Constat | Banc |
|----|---------|---------------|---------|------|
| GF-01 | Majeur | src/modules/koordination/components/GfCockpit.jsx:206 | Le Cockpit appelle `firmenErgebnis` SANS `schichtRechnung` ; la Statistik (useFirmenErgebnisse.js:38, StatistikBereich.jsx:266) le passe. Une Rechnung zugeordnet à la Schicht (K1-ERLOES, `state:erloeszuordnung`) compte dans la Statistik « Jahr », 0 € dans le Cockpit → Erlöse et Gewinn de la direction trop bas, et le hint de l'écran promet « dieselbe Rechnung wie die Statistik (Jahr) ». | audit-gf-01 (2 ROUGES : 800 € Statistik / 0 € Cockpit) |
| GF-02 | Majeur | GfCockpit.jsx:517-526 (+ :229, :347) | Quand le Lohn n'est ni calculé ni déposé (`lohnFehlt`, profil sans taux : QM, et la GF si `state:loehne` ne lui arrive pas — firmenkosten.js:249), seul le poste Lohn dit « nicht gemessen » ; « Kosten gesamt », « Gewinn » et « Marge » restent chiffrés sans la main-d'œuvre — trop hauts en silence. Règle R3.3 (firmenkosten.js:281 `ohneLohnKeinGewinn`) appliquée à « Kosten & Erlöse » mais pas ici. La tuile Statistiker (`gewinn`) hérite du même chiffre. | audit-gf-02 (ROUGE : « Marge 80 % », Gewinn 8 000 €) |
| GF-03 | Majeur (droit) | GfCockpit.jsx:728 (ZuweisenBox sans condition) × roles.js:551 (qm a `gfcockpit`) × koordination/repository.js:241 (aucune garde de rôle) × migr. 20261031160200 (serveur : seul `ziele` gardé) | Le Qualitätsmanager voit « Aufgabe zuweisen » et peut poser une Aufgabe « zugewiesen » à n'importe quelle Abteilung, cloche comprise (repository.js:387). Wortlaut 287 : « il ne donne pas d'ordre, il PROPOSE » ; Wortlaut 82/149 : GF et Teamleiter assignent. | audit-gf-03 (ROUGE) |
| PJ-01 | Majeur (droit) | src/modules/projekte/components/ProjekteBereich.jsx:154 × src/modules/projekte/repository.js:714, :780 | Deux droits de la matrice, deux portes inversées : l'écran ouvre TOUT (projet, budget, Soll, catalogue, Nachträge) sur `nachtrag` (« Nachträge einreichen » : master, chefin, PM) ; le repository garde TOUT, Nachträge compris, sur `projekte` (« Projekte & Kataloge » : + statistiker). ① Le Statistiker passe la porte du circuit Nachtrag (erfassen → Prüfung → eingereicht, cloches GF/Statistik) que la matrice lui refuse ; ② il voit « Projekte & Kataloge » grisé alors que la matrice le lui donne. Le serveur (trg_18) ne garde que la décision. | audit-pj-01 (2 ROUGES + témoin vert : Lohn refusé) |
| PJ-02 | Majeur | src/modules/projekte/logic.js:449 (`"af:" + a.id`), :446 (`"zt:" + a.id`) × src/lib/woche.js:813 (id = `tag_bi_d_pi`, pi = rang de ligne) × logic.js:372-375 | Le ref d'un candidat Nachtrag Ausfall/Zeitraum est le RANG de la ligne Personal. Une ligne retirée/déplacée dans le Kasten change le ref : l'Ausfall bezahlt déjà réclamé (N-001 eingereicht) est reproposé comme non réclamé → seconde créance au même client (Wortlaut 108(5) « Ausfall bezahlt = toujours candidate », mais une fois). | audit-pj-02 (ROUGE) |
| GF-04 | Mineur | GfCockpit.jsx:214-215 | Tuile Lohn et dashboard : `stunden` = Σ `G.valid` de TOUTES les semaines chargées, alors que `summe` est l'année en cours → heures et euros de deux périodes différentes côte à côte (dès qu'une semaine de 2025 est chargée). | recette : data.weeks = 1 semaine déc. 2025 + 1 semaine 2026 → tuile Lohn compte les heures 2025, Lohn € non |
| PJ-03 | Mineur | src/modules/statistik/components/StatistikBereich.jsx:916-930 (`NachtragErloesStreifen`) | Le bandeau « Nachträge (genehmigt) » de la Statistik ignore la période choisie (Woche/Monat/Jahr) : il additionne tous les Nachträge de tous les temps sous un écran filtré. | recette : Nachtrag genehmigt 2025, vue Monat 11/2026 → le bandeau le montre |
| PJ-04 | Mineur | src/modules/projekte/logic.js:283-310 (`mitIstKorrektur`) | La correction manuelle de l'Ist (n°109) change le total (stunden, verbraucht, budget, candidats) mais pas les tableaux KW/Monat/Jahr : la somme des périodes ≠ le total affiché, et l'export PDF du projet porte les deux. | recette : Ist 100 h plan, korrektur 80 h → en-tête 80 h, Σ KW 100 h |

Hypothèse notée (règle §0.4) pour GF-02 : l'exposition de la GF dépend de la livraison de `state:loehne`
à chefin en prod ; non mesurée (aucune lecture de prod). Le défaut est certain pour tout profil qui
ouvre `gfcockpit` sans les taux (qm : montants par personne masqués, roles.js:533-538). Si C le juge utile,
A peut compter en agrégé : nombre d'ancres `jahr|2026` dans `state:lohnkosten` (0 ⇒ la GF sans taux voit le défaut).

## Recettes correctrices attendues (pour B)

- GF-01 : useGfZahlen lit `ERLOES_SCHICHT_QK` (erloesSchichtRepository.list) et passe
  `schichtRechnung: schichtRechnungKarte(ezQ.data)` à firmenErgebnis ; banc d'appel : l'appel du Cockpit contient `schichtRechnung`.
- GF-02 : `lohnFehlt` ⇒ Gewinn, Kosten gesamt, Marge (et la tuile Statistiker) disent « nicht gemessen » (même règle que ohneLohnKeinGewinn).
- GF-03 : ZuweisenBox seulement pour qui assigne (master/chefin ; mieux : un droit nommé ou `akteur !== "qm"`) ;
  au repository, `quelle: "zugewiesen"` refusé au profil qm.
- PJ-01 : écran — `darfProjekt = darf("projekte")` pour projet/budget/Soll/catalogue/Zuordnung, `darf("nachtrag")` pour le circuit ;
  repository — nachtragErfassen/Status/Aendern sous `torWache("nachtrag")` (projekt/katalog restent sous `projekte`).
- PJ-02 : ref stable par personne (`af:<weekTag>|<bi>|<d>|<nom normalisé>`), ancien ref accepté en lecture pour les Nachträge existants.

## Ce qui a été lu et jugé RAS

- GfCockpit : useGfZahlen (firmenErgebnis « Jahr », repli `geldFehler` déclaré), kacheln/digest/welt, BerichteTab
  (`berichte_lesen` à la porte), routage view, droits de menu (gfcockpit : master, chefin, qm lecture).
- Projekte repository : anlegen/aendern (patch fonctionnel dans la file, lot 522), loeschen (Papierkorb annoncé),
  nachtragErfassen (dédoublonnage 10 s), nachtragStatus (garde serveur trg_18 sur la décision),
  nachtragAendern (erfasst/Prüfung), katalogSetzen (erreur rendue à l'écran).
- logic : gehoertZuProjekt, projektIst (unbestätigt compté volontairement — commit e7bcbdb51), budgetStand (Nachträge genehmigt
  élargissent le cadre), budgetHinweis, forecast, NACHTRAG_UEBERGANG.

## FERMÉS / OUVERTS

OUVERTS : GF-01, GF-02, GF-03, PJ-01, PJ-02 (Majeurs, demandés à B) ; GF-04, PJ-03, PJ-04 (Mineurs).
FERMÉS : aucun (aucun correctif encore relu).

## RELECTURE du correctif B.kosten `coord/gf-projekte` @ a3ea0d8d6 (07.11, ~07:50Z)

Arbre fusionné en local (prod 9af5ce11f + a3ea0d8d6, fusion sans conflit, non poussé) : mes 5 bancs, les bancs de B,
`src/__tests__/droits-fuites/` et `audit-droits/`, plus les voisins (d4, n123, logic, cockpit-statistik) : 30 fichiers, 310/311 verts.
Le seul rouge (b1-kosten-perf, temps < 100 ms) tombe sous la charge parallèle et passe seul : bruit, aucun SQL touché.

| ID | Verdict | Note |
|----|---------|------|
| GF-01 | ACCEPTÉ | schichtRechnungKarte(ezQ.data) passé, deps à jour. |
| GF-02 | ACCEPTÉ | Kosten gesamt, Gewinn, Marge et tuile Statistiker disent « nicht gemessen ». |
| GF-03 | **REFUSÉ (partiel)** | Écran OK. Mais la garde de `todoSpeichern` lit des champs fournis par l'appelant (`rolle`, `zugewiesenVon`) : r1, la QM qui passe par Entscheidungsfeld avec son nom (App.jsx:6102 `person`) assigne toujours à n'importe quelle Abteilung ; r2, la QM qui reprend sans nom un fait de SA file (besitzer qm) est refusée à tort. Banc `bancs/relecture-gf03-r1-r2.test.js` (2 ROUGES). Recette : juger le profil de SESSION (`verlaufAkteur().drole`, comme torWache) et laisser passer quand `besitzerRolle === "qm"`. La garde serveur (state:koordination) reste à poser (migration, A). |
| PJ-01 | ACCEPTÉ | Écran : darfProjekt / darfSchreiben séparés. Repository : torWache `je` → nachtrag. La garde serveur (state:nachtraege mappé à `projekte`) reste à poser (migration, A). |
| PJ-02 | ACCEPTÉ (réserve mineure) | Ref stable par nom. Réserve : pour une ref ANCIENNE (rang), `alt` bloque le candidat de qui occupe aujourd'hui ce rang. Exemple : Anna réclamée au rang 1, Bernd retiré, Carl ajouté au rang 1 → l'Ausfall de Carl est masqué. Ne touche que les Nachträge saisis avant le correctif. |
| GF-04 | ACCEPTÉ | Heures de l'année en cours. |
| PJ-03, PJ-04 | OUVERTS (non pris, mineurs) | |

## RELECTURE du delta B.kosten @ a5248df63 (07.11, ~09:20Z)

Arbre fusionné en local (prod 9af5ce11f + a5248df63), sans conflit. Rejoué : gf-projekte (serveur), droits-fuites, audit-droits,
mes bancs, ceux de B, d4 : 28 fichiers, 279/280 verts (le seul rouge est le même banc de temps b1-kosten-perf, vert quand on le lance seul).

- r1 et r2 VERTS : la garde juge le profil de session. Écran OK.
- 20261108209810 (state:nachtraege ⇒ schreiben.nachtrag) : ACCEPTÉE. Toute entrée qui naît ou change exige le droit ; les retraits restent au Papierkorb.
- 20261108209800 et todoSpeichern : **REFUSÉS**, il reste deux chemins par lesquels la QM met une tâche chez un autre service :
  - d1 : `quelle: "selbst"` avec `besitzerRolle: "einsatzleiter"` n'est jugé ni par le client ni par le trigger (`continue` si quelle ≠ zugewiesen) ;
  - d2 : la QM reprend un fait de SA file, puis le réattribue (même id, besitzerRolle → einsatzleiter). Le client ne juge pas, `quelle` étant omise. Le trigger saute l'entrée parce que l'ancienne était déjà `zugewiesen`.
  Bancs : `bancs/relecture-gf03-delta-d1-d2.test.js` (client, 2 ROUGES) et `bancs/gf03-pj02-server-pglite.mit-d1-d2.test.js` (serveur, 2 ROUGES / 9 verts).
  Recette : pour une session qm, refuser toute tâche NOUVELLE ou dont `besitzerRolle` CHANGE quand le `besitzerRolle` qui en résulte ≠ qm, quelle que soit `quelle`. Laisser passer l'édition sans changement de besitzerRolle et les tâches de la QM elle-même.

## VERDICT D'ENSEMBLE `coord/gf-projekte` @ dfb1b45ba (07.11, ~09:45Z) — ACCEPTÉ

Arbre fusionné en local (prod 9af5ce11f + dfb1b45ba), sans conflit. Rejoué : koordination/__tests__ et projekte/__tests__
(tous les bancs), gf-projekte (serveur PGlite, d1/d2 compris), droits-fuites, audit-droits, cockpit-statistik, r33, k1-erloes,
plus mes bancs r1/r2/d1/d2 : **120 fichiers, 1413/1413 verts**.

| ID | État |
|----|------|
| GF-01, GF-02, GF-04 | FERMÉS |
| GF-03 | FERMÉ : écran, plus porte client par profil de session (r1, r2, d1, d2 verts), plus trigger 20261108209800 (nouvelle tâche, réattribuée, ou qui devient zugewiesen hors qm ⇒ 42501) |
| PJ-01 | FERMÉ : écran projekte/nachtrag séparés, porte torWache `nachtrag`, plus trigger 20261108209810 |
| PJ-02 | FERMÉ (réserve mineure maintenue : ref ancienne au rang ⇒ peut masquer le candidat de qui occupe aujourd'hui ce rang ; ne touche que les Nachträge saisis avant le correctif) |
| PJ-03, PJ-04 | OUVERTS (mineurs, non pris) |

Migrations 20261108209800 et 20261108209810 : relues, acceptées, à poser par A (staging avant prod).

## AVIS sur coord/gf-projekte-t25b @ a21aec857 (train 25, 07.11 ~12:45Z) — RÉSERVÉ (2 points droits SQL)

1. **209800, « règle a tombe » : la règle b ne suffit pas.** b ne compare que `besitzerRolle`. Or `todoFehler` (koordination/logic.js:152)
   admet une tâche confiée à une seule PERSONNE (`besitzerId`, sans rôle), et `darfAufgabeMelden` la traite comme telle.
   - p1 (serveur) : une session qm pose une tâche NEUVE `{quelle: selbst, besitzerId: <EL>}` → elle passe (règle a l'attrapait).
   - p2 (serveur ET client) : une session qm donne un `besitzerId` à une tâche sans porteur → elle passe.
   Bancs : `bancs/gf03-t25b-server-p1-p2.test.js` (2 ROUGES), `bancs/gf03-t25b-client-p1-p2.test.js` (p2 ROUGE).
   Recette : l'exemption « sans porteur » demande que besitzerRolle, besitzerId ET besitzerName soient tous vides (le smoke W4 ⑦
   `{id, titel}` passe encore). La règle b compare le triplet (besitzerRolle, besitzerId, besitzerName). Côté client, même comparaison.
2. **209810, semis de la matrice : élargissement conditionnel.** `app_state_matrix_urteil` (20261028030000:1343) accorde l'écriture
   si l'utilisateur tient UN des domaines de la clé. Semer `nachtrag` sur state:projekte, kundenkataloge, akten et dokumentationen
   donne ces clés à tout porteur de `schreiben.nachtrag`, même sans `schreiben.projekte`. C'est l'inverse de PJ-01 : projet et catalogue
   restent sous `projekte`, et aucun geste `nachtrag` du repository n'écrit ces quatre clés (nachtragErfassen, Status et Aendern
   n'écrivent que state:nachtraege). Avec le standard, personne n'y gagne. Avec une matrice réglée (role_permissions de prod ≠ chaîne,
   audit-droits), un tel profil y gagnerait. Recette : ne semer que (state:nachtraege, nachtrag), et corriger plutôt la dérivation
   de josan-v2-001 ⑥ (la torWache `je` par méthode). Mesure facultative par A, en agrégé : nombre de rôles qui tiennent
   schreiben.nachtrag sans schreiben.projekte.
3. Les 22 rouges `rechte/*` sont préexistants (identiques sur 3f225ddd3 et 2a0505a37, d'après B.kosten) : signalés, hors de ce lot.
