# TEST-ULTIME — IMPACT GRAPH

Construire et maintenir ce graphe depuis le code réel et les preuves jouées. Ne pas inventer d'arêtes.

## Nœuds

| node_id | type | module/fait | source | état |
|---|---|---|---|---|
| `geo.distanceKm` | fonction | `src/lib/geo.js` — géocodage + distance routière | export lu dans le code, appelé à l'écran le 17.08 | ACTIF |
| `geo.adressePruefen` | fonction | `src/lib/geo.js` — contrôle d'existence OSM | idem | ACTIF |
| `baustellenAdresse` | fonction | `src/lib/baustellen-adresse.js` — carnet → adresse, **sans repli sur le nom** (n°175) | `src/lib/baustellen-adresse.js:24` | ACTIF |
| `sd.baustellenAdr` | fait | carnet d'adresses des chantiers (Stammdaten) | `App.jsx:5955` (écriture), `App.jsx:6059` (écran 📍 Adressen) | ACTIF |
| `unterkunft.entfernungKm` | fait | distance logement → chantier | `unterkunft/repository.js:44` | ACTIF |
| `UnterkunftHaeuser.kmBerechnen` | fonction | garde métier avant l'appel géo | `UnterkunftHaeuser.jsx:149` | ACTIF |
| `ecran.UnterkunftKarte` | écran | carte Unterkunft, ligne `🌍 … km` | `UnterkunftHaeuser.jsx:266` | ACTIF |
| `ecran.UnterkunftAendern` | écran | formulaire Ändern, champ KM | `UnterkunftHaeuser.jsx:85`, `felderVon` l.117 | ACTIF |

## Arêtes

| from | relation | to | preuve | dernier commit |
|---|---|---|---|---|
| `ecran.📍Adressen` | `WRITES` | `sd.baustellenAdr` | posé puis retiré à l'écran le 17.08, table relue à chaque fois (1/14 puis 0/14) | 486a63a |
| `sd.baustellenAdr` | `READS` | `baustellenAdresse` | `UnterkunftHaeuser.jsx:153` | 486a63a |
| `baustellenAdresse` | `CALLS` | `geo.distanceKm` | `UnterkunftHaeuser.jsx:155` ; joué : sans adresse → l'appel **n'a pas lieu**, refus nommé | 486a63a |
| `geo.distanceKm` | `WRITES` | `unterkunft.entfernungKm` | `UnterkunftHaeuser.jsx:335` via `unterkunftRepository.aendern` ; joué : 22.7 | 486a63a |
| `unterkunft.entfernungKm` | `DISPLAYS` | `ecran.UnterkunftKarte` | `🌍 22.7 km` lu à l'écran, survit au rechargement complet | 486a63a |
| `unterkunft.entfernungKm` | `DISPLAYS` | `ecran.UnterkunftAendern` | `input.value = "22.7"` lu en valeur de champ | 486a63a |
| `sd.baustellenAdr` | `AFFECTS_TEST` | TEST 15 | la clause finale ne se joue qu'avec le carnet renseigné | 486a63a |
| `unterkunft.entfernungKm` | `AFFECTS_INVARIANT` | SINGLE_SOURCE | une seule autorité d'écriture + saisie manuelle assumée | 486a63a |

| `bestaetigung/logic.js#selbstAntwortErlaubt` | `CALLS` | `logic.js#faelligeVon` | l'autorité « ce que le clic confirmera » est bâtie dessus (`logic.js`) | n222 |
| `logic.js#faelligeVon` | `READS` | `hooks.js#wocheBestaetigen` | l'acte n'envoie au repository que ce filtre (`hooks.js:66`) | n222 |
| `logic.js#faelligeVon` | `DISPLAYS` | `App.jsx` barre `.cbar` (compteur) | `App.jsx:8718` — le « (N) » du bouton | n222 |
| `logic.js#faelligeVon` | `DISPLAYS` | `GanzeWocheLeiste` (`anzahl`) | `App.jsx:8567` — bandeau « N Schichten warten auf deine Antwort » | n222 |
| `logic.js#nichtBestaetigbareTage` | `DISPLAYS` | `App.jsx` barre `.cbar` (jours nommés) | `App.jsx` — « 🚫 Vorbei … » / « 🚫 Nicht bestätigbar … » | n222 |
| `hooks.js#wocheBestaetigen` | `WRITES` | `repository.wocheBestaetigen` → `state:conf2` + Verlauf `woche_bestaetigt` | `repository.js:135-158` | n222 |
| `repository.wocheBestaetigen` | `READS` | `lib/verlauf.js#gedeckteTage` → `VerlaufView#betroffenText` | `details.schichten` est la source des « ✓✓ <jour> » (n°192) | n222 |
| `logic.js#faelligeVon` | `AFFECTS_INVARIANT` | SINGLE_SOURCE | un seul moteur pour le nombre annoncé et le nombre agi | n222 |
| `logic.js#nichtBestaetigbareTage` | `AFFECTS_TEST` | TEST 27 (clause 2) | preuve écran KW 32 / KW 33 / KW 34 | n222 |

**Arête volontairement ABSENTE** : `nichtBestaetigbareTage` → boutons `✓ Bestätigen` /
`✕ Ablehnen` des cartes de jour. Vérifié : ces boutons sont rendus par
`SchichtBestaetigung.jsx` et gouvernés par la règle de la COMMANDE
(`schichtBestaetigen`), pas par la barre. Le correctif n°222 ne les touche pas
et ne prétend pas les couvrir — la question « un refus de confirmation
individuelle rétroactive dit-il son motif ? » reste à sa propre unité.

**Arête volontairement ABSENTE** : `unterkunft.entfernungKm` → `optimierungsVorschlaege`.
Vérifié dans `unterkunft/logic.js:897` : l'optimisation appelle `dist(a.u.adresse,
z.u.adresse)` — une distance **entre deux logements**, et son propre
`entfernungKm` (l.905) est celui de la proposition, pas celui de l'Unterkunft.
Aucun consommateur ne relie les deux. L'arête n'est pas tracée « par sécurité ».

Relations usuelles :
`CALLS`, `WRITES`, `EMITS`, `READS`, `DISPLAYS`, `AFFECTS_TEST`, `AFFECTS_KETTE`, `AFFECTS_AXIS`, `AFFECTS_INVARIANT`.

## Règle d'invalidation

Après un code change :
1. identifier les fichiers/fonctions réellement modifiés ;
2. partir de leurs nœuds ;
3. suivre les arêtes vers les consommateurs et unités de preuve ;
4. marquer les PASS atteints `STALE` dans PASS-REGISTRY ;
5. ajouter la file minimale dans RETEST-QUEUE ;
6. ne pas invalider ce qui n'est pas relié sans justification.

| `nachweis.kategorienAusDaten` | fonction | LE pont des catégories (Antraege/Schulungen/Büro/**Feiertage 🎌**) | `nachweis.js` — n223 : l'écrivain Feiertag vit ici, filtre Werktag + jour travaillé (`einsatzTageVon`) | ACTIF |
| `lohn.kategorienLohn` | fonction | AUTORITÉ « quelles heures de catégorie se paient, à quel taux » (nu) | `src/lib/lohn.js` — n224 | ACTIF |
| `sd.zuschlaege.feiertage` | fait | liste 🎌 des dates fériées | écrivain : legacy « Zuschläge & Feiertage » ; lecteurs : `zuschlaegeFuer` (FZ heures travaillées) ET `kategorienAusDaten` (journées chômées) — DEUX effets distincts, documentés | ACTIF |
| `logic.KATEGORIE_LOHNART` | fait | table stable 1001 UP · 1002 Krank · 1003 Urlaub · 1004 Feiertag | exportée, lue par datevZeilen (module) et le DATEV legacy | ACTIF |

| `sd.zuschlaege.feiertage` | `READS` | `kategorienAusDaten` | joué : 2026-08-11 posé → ligne `Di 11.08. Feiertag 8` ; retiré → disparue | commit T45 |
| `kategorienAusDaten` | `READS` | `lohn.kategorienLohn` → `berechneLohnMonat` (kategorienJeMa) | joué : ABW. BEZ. 1008,00 €, Brutto 1143,00 € | commit T45 |
| `lohn.kategorienLohn` | `READS` | `nachweisMonat` (Lohnkosten kategorien + Grundlohn) | joué : 63,5 h × 18 = 1143,00 € | commit T45 |
| `berechneLohnMonat` | `WRITES` | `datevZeilen`/`csvMonat` (colonne AbwesenheitBezahlt, Lohnarten 1001..1004) | bancs n224 + écran | commit T45 |
| `berechneLohnMonat` | `DISPLAYS` | legacy `LohnMonatView` rows/CSV/DATEV — non : le legacy recalcule via LE MÊME couple kategorienAusDaten+kategorienLohn | joué : legacy 1143,00 € = module | commit T45 |
| `lohn.kategorienLohn` | `AFFECTS_INVARIANT` | MONEY + SINGLE_SOURCE | trois surfaces au même euro | commit T45 |
| `kategorienAusDaten` | `AFFECTS_TEST` | TEST 45 (+ TEST 43/44 revalidés VALID) | re-mesures du 17.08 | commit T45 |

**Arête tracée le 17.08 (n225 corrigé)** — l'« arête volontairement ABSENTE »
d'hier existe maintenant :

| `nachweis.kategorienVerlauf` | fonction | découvre les MOIS d'un MA (Anträge/Schulungen/Büro/🎌) puis appelle le pont mois par mois — jamais un second écrivain | `nachweis.js` — n225 ; Büro absent chez les appelants Lohn (n°143) | ACTIF |

| `kategorienVerlauf` | `CALLS` | `kategorienAusDaten` (par mois découvert) | banc n225 KETTE : septembre découvert d'une Schulung seule | commit T45-D |
| `kategorienVerlauf` | `READS` | `lohn.kategorienLohn` → `logic.maVerlauf` (groupage `periodenKey` sur `k.datum`) | joué : Verlauf Monat 855,00 € = Lohn-Monat 855,00 € | commit T45-D |
| `maVerlauf` | `DISPLAYS` | VerlaufTab (col. « Abw. bez. ») · `csvVerlauf` (AbwesenheitBezahlt) · `export.js#mitarbeiterVerlaufDokument` (PDF) | joué + banc n225 | commit T45-D |
| `kategorienVerlauf` | `READS` | legacy `maWochen` (semaine du planning qui contient le jour, sinon `weekTagFor`) | joué : 24.08-30.08.26 · 720,00 € | commit T45-D |
| `kategorienAusDaten` | `READS` | legacy `printLohnabrechnung` (boîte ABRECHNUNG, gate « Keine Einsätze ») | balayage famille n225 — un mois 100 % Krank reçoit sa fiche | commit T45-D |
| `maVerlauf` | `AFFECTS_INVARIANT` | MONEY (Verlauf = Lohn-Monat) + TIME (semaine et mois, même total) + SINGLE_SOURCE | Somme 1863 aux deux périodes ; 88→943→88 | commit T45-D |

**Arête volontairement ABSENTE** : `kategorienLohn` → `geld.buildGeld`
(Statistiker/Gewinn-Cockpit). DÉCISION n225 : buildGeld attribue le coût aux
BAUSTELLEN — une journée de catégorie n'a pas de chantier ; l'y injecter
fausserait la marge par chantier. Concept distinct, documenté au DATA-LINEAGE.
Si un TEST du Statistiker exige un jour le coût personnel TOTAL, l'arête se
discutera là, pas en silence ici.

**n226 (17.08, TEST 46)** : nouvelles arêtes de TRACE (pas de changement de
calcul) — `KonditionenTab#{setAbsenzRegel,absenzStandard,setNachweisSatz,
setRegel,setLohnSatz,setPause/add/del,setKonfig}` → `lib/verlauf.js#logEreignis`
→ `state:eventlog` → `verlaufListe("lohn")` → écran VERLAUF. Idem legacy
`ZuschlagConfig#{upd,updTage,add,del,addF,delF}` et `Stammdaten#Pausenregel`.
Les moteurs de paie (`rateFor`, `berechneLohnMonat`, `kategorienLohn`,
`nachweisMonat`) sont INCHANGÉS — les PASS T43/T44/T45 restent VALID
(voisin re-joué au sol : 88,00 €, PASS-REGISTRY).

## Sous-graphe AZK (posé au tick T47, 17.08)

| node_id | type | module/fait | source | état |
|---|---|---|---|---|
| `vertrag.azkMonat` | fonction | moteur pur d'un mois (soll/ist/vormonat → aufbau/abbau/neu/unterdeckung) | `src/lib/vertrag.js:121` | ACTIF |
| `nachweis.nachweisMonat.azk` | fonction/fait | l'azk du mois, Y COMPRIS la décision « gefuehrt » (n227 : seule autorité de « quel mois meut le compte ») | `src/modules/lohn/nachweis.js` (§4 du générateur) | ACTIF |
| `nachweis.azkVormonatAuto` | fonction | la chaîne (remontée 12 mois, merk prioritaire) | `nachweis.js` | ACTIF |
| `nachweis.azkJournalFuer` | fonction | le journal Bloc 12 (même fenêtre de mois que la chaîne — n227) | `nachweis.js` | ACTIF |
| `nachweis.azkMerkSchreiben` | fonction | poser/retirer la correction manuelle (n228 : "" au blur = retour chaîne) | `nachweis.js` | ACTIF |
| `state:nachweis (merk)` | fait | mémoire des corrections Vormonat, clé `azkMerkKey` | storage, écrit par NachweisTab | ACTIF |
| `ecran.NachweisAZK` | écran | panneau AZK + champ Vormonat + journal | `NachweisTab.jsx` | ACTIF |
| `sd.vertragStunden` | fait | volumes réglables (Bloc 12) — rétroactif sur mois NON clos (décision T47) | Stundenlöhne, tracé « vertragsvolumen geaendert » | ACTIF |
| `ma.ueberzeit` | fait | régime ÜZ par MA (W46) | Stundenlöhne, tracé « ueberzeit-regel geaendert » | ACTIF |
| `lohn.ueberzeitZuschlagFuer` | fonction | l'ÜZ payé d'un mois (`{stunden, prozent, summe}`) — autorité unique posée au n229 | `lib/lohn.js`, exportée | ACTIF |
| `ecran.LohnMonatDetail` | écran | lignes dépliées du Lohn-Monat (module `LohnBereich#FragmentRow` + legacy `LohnMonatView`) — porte la ligne « Überzeit (Monat) » | les deux Lohn-Monat | ACTIF |

| from | relation | to | preuve | dernier commit |
|---|---|---|---|---|
| `kategorienAusDaten` | écrit les zeilen kategorie de | `nachweis.nachweisMonat.azk` | banc n227 KETTE + prod (Ist 47,5 = 7,5+24+16) | commit T47 |
| `nachweis.nachweisMonat.azk` | est lu par | `nachweis.azkVormonatAuto` · `nachweis.azkJournalFuer` · `ecran.NachweisAZK` · série PDF (`nachweisReihe`) | n227 : une autorité, quatre lecteurs | commit T47 |
| `sd.vertragStunden` | change le Soll de | `nachweis.nachweisMonat.azk` (TOUTE la chaîne non close) | prod : Vormonat −192 (80) → −72 (40) ; écran l'annonce | commit T47 |
| `ma.ueberzeit` | plafonne l'Ist de | `nachweis.nachweisMonat.azk` (régime zuschlag) | prod : Ist 47,5 → 40, compte immobile | commit T47 |
| `state:nachweis (merk)` | arrête la remontée de | `nachweis.azkVormonatAuto` | banc n227/n228 + prod (10 prime sur −72) | commit T47 |
| `nachweis.azkMerkSchreiben` | écrit/détruit | `state:nachweis (merk)` + trace `azk_korrektur` au Verlauf | prod : « -72 → 10 », « -5 → automatisch (Kette) » | commit T47 |
| `nachweis.azkVormonatAuto` (mois M−1) | fournit le Vormonat de | `ecran.NachweisAZK` (mois M) | charnière jouée aux deux bouts : Dez 7,5 = Aug NEU 7,5 | commit T47 |
| `lohn.ueberzeitZuschlagFuer` (NŒUD NEUF, n229) | est lue par | `nachweis.nachweisMonat` (ligne UEZ) · `logic.berechneLohnMonat` (`A.uez`, `A.zuschlaege`) · `logic.maVerlauf` (période « monat » seule) · legacy `LohnMonatView` (+ export DATEV) | prod 17.08 : 22,50 € au Nachweis == 22,50 € au Lohn-Monat == ligne DATEV `8102;5.00;22.50` | commit T48 |
| `ma.ueberzeit` (régime) | commande | `lohn.ueberzeitZuschlagFuer` (rend `null` hors « zuschlag ») | différentiel prod : zuschlag 85,78 € / azk 63,28 € au même instant | commit T48 |
| `sd.vertragStunden` | fixe le seuil de | `lohn.ueberzeitZuschlagFuer` (`grundStunden − vertrag.stunden`) | prod : volume 10 → 5 h d'ÜZ sur 15 h payées | commit T48 |
| `lohn.kategorienLohn` (heures de catégories payées) | entre dans le `grundStunden` de | `lohn.ueberzeitZuschlagFuer` | banc n229 KETTE (Urlaub payé → seuil 23 h, ÜZ 13 h) ; en prod le contrat Teilzeit ne payait pas les absences → seuil 15 h | commit T48 |
| `lohn.zuschlaegeFuer` (euros NON arrondis par règle) | est arrondie **deux fois différemment** par | `nachweis.nachweisMonat` (par ligne, → 355,79 €) **vs** `lohn.lohnVoll`/`logic.berechneLohnMonat` (au total, → 355,78 €) | **ARÊTE DE DÉFAUT n230** — **RÉSOLUE** : autorité unique `lib/lohn.js#geldLinie`, les deux surfaces citées égales à 621,29 € | commit T48-n230 |
| `abschluss.abweichungZumSchnappschuss` (écart photo ↔ vivant) | est lue par | `abschluss.abschlussVermerk` (NŒUD NEUF, n231) → `lohn.csvMonat` · `lohn.csvDatev` · legacy `App.jsx#vermerkFuerExport` (ses 2 portes) — **en plus** de `MonatsAbschluss.jsx` qui la lisait seul | prod 17.08 : écran « 88,00 € → 709,29 € (+621,29 €) » == fichier `88.00`/`+621.29`, quatre portes | commit T48-n231 |
| `state:monatsabschluss` (statut + photo du mois) | commande la queue de ligne de | les **quatre** portes d'export du Lohn-Monat | `geschlossen;88.00;+621.29` (clos) · `offen;;` (rouvert) · `;;` (aucun enregistrement) — trois états mesurés en prod | commit T48-n231 |
| `MonatsAbschluss.jsx` (bloc `geschlossen && schnappschuss`) | **fixe la règle d'affichage que le fichier doit suivre** : l'écart ne se montre que sur un mois FERMÉ | `abschluss.abschlussVermerk` (n'émet l'écart que si `status === "geschlossen"`) | mesuré à l'écran : August rouvert, photo présente, AUCUNE ligne d'écart → le fichier dit `offen;;` | commit T48-n231 |
| `i18n.auto.js` (valeurs des 5 langues) | traduit — donc **peut contredire** — | tout `tt(...)` d'écran, y compris la phrase qui NOMME `abschluss.abweichungZumSchnappschuss` | **ARÊTE DE DÉFAUT n232** — **RÉSOLUE** : le calcul était juste et la phrase disait « depuis l'obtention du diplôme » ; corrigé et re-mesuré en 5 langues aux mêmes chiffres | commit T48-n232 |
| `MonatsAbschluss.jsx` / `PraesenzKontrolle.jsx` (littéraux passés à `tt()`) | sont les **clés** de | `i18n.js#tt` → `i18n.auto.js` | une clé qui dérive dans le JSX ne casse rien visiblement : `tt()` rend l'allemand tel quel et l'alerte redevient muette en français. Contrat mesuré par le banc n232 (KETTE amont) | commit T48-n232 |
| `Monats-Abschluss je Mitarbeiter` (rendu déjà juste, écran Stundenlöhne) | est la **valeur attendue** de | toute traduction de `Abschluss`/`abschließen` dans le sens métier | fr `clôture` · en `closing` · tr `kapanış` · pl `zamknięcie` · ro `închidere` — l'app détenait 2 rendus justes et 5 faux par langue | commit T48-n232 |
| case `Ausfall (bezahlt): Zuschläge einrechnen` (Konditionen) → `state:lohnkonfig` | est la **seule autorité** du fait « un Ausfall payé gagne-t-il ses majorations » | `lohn/repository.js#anwenden` → `lib/lohn.js#setAusfallBezahltZuschlaege` → `#zuschlagPflicht` | **ARÊTE DE DÉFAUT n233** — **RÉSOLUE**. L'arête n'existait PAS : la décision n'atteignait que `lohnEinsatz`. Mesuré : 621,29 € à la paie contre 558,00 € au Stundenzettel, même homme, même mois | commit T49-n233 |
| `lib/lohn.js#zuschlagPflicht` | décide les majorations de | `#lohnVoll` → et par lui **9 consommateurs** : bandeau coût du plan (`App.jsx:3764`), Wochenbilanz (`:4618`), Lohn-Monat legacy (`:6589`, `:6684`), agrégat par période (`:6809`), Stundenzettel legacy (`:6952`-`:6968`), `lib/geld.js:115` | une seule question, un seul point de vérité — les 9 sites sont réparés sans que leur code change | commit T49-n233 |
| `lib/geld.js#buildGeld` (via `lohnVoll`) | alimente | Kosten-Zuordnung · Rentabilität je Baustelle · cockpit du Statistiker | arête **héritée du correctif** : ces écrans sous-évaluaient le coût d'un Ausfall payé de tout son Zuschlag. Non re-mesurés à l'écran ce tick (hors clause TEST 49) — à jouer aux TESTs Statistik | commit T49-n233 |
| `lohn/nachweis.js#nachweisMonat` | est le **document remis** au Mitarbeiter, et la source de | `nachweisVorlage.js` (PDF/gabarit) · contrôles AZK · Büro | il lisait `e.wirk.zuschl` en dur : le seul consommateur qui ne pouvait PAS entendre la décision, et c'est celui que le Mitarbeiter tient en main | commit T49-n233 |
| `lohn/logic.js#lohnEinsatz` (Konfig en argument) | reste **souveraine** face à | `lib/lohn.js#AUSFALL_BEZAHLT_ZUSCHLAEGE` (drapeau de module) | contrat mesuré par banc : un appelant qui tient la décision est obéi dans les DEUX sens, et les deux chemins ne cumulent jamais. Deux bancs antérieurs (`audit.lohn`, `logic.test`) l'exigeaient déjà — le correctif l'a d'abord cassé, puis rétabli | commit T49-n233 |
| `lib/vertrag.js#zuschlaegeErlaubt` (contrat « ohne Zuschläge », cahier §6) | doit borner | tout calcul de majoration, y compris le recalcul d'`lohnEinsatz` | **ARÊTE MANQUANTE, découverte et posée** : l'ancien recalcul court-circuitait `lohnVoll`, donc cette garde — un `teilzeit_80_oz` touchait ses majorations dès que la case était cochée sur un Ausfall bezahlt | commit T49-n233 |
| `App.jsx#setDay` → `wirdStorniert` (**arête d'ENTRÉE** dans la famille Storno/Ausfall) | commande | le dialogue « Grund für diesen Status? » ET `meldeStorno` → `stornoNotifikationen` → cloche du Mitarbeiter | **ARÊTE DE DÉFAUT n234 — OUVERTE.** Une transition INTERNE à la famille (bezahlt → unbezahlt) ne déclenche ni motif ni notification, alors que le Wortlaut 16.07 nomme les quatre états un par un. Constaté au Verlauf le 17.08 ; mis en RETEST-QUEUE P1 | — (constat) |
| `App.jsx#setDay` → `ereignisse.js#stornoMeldungFaellig` (**ARRIVÉE** dans l'un des quatre états) | commande | le dialogue « Grund für diesen Status? » ET `meldeStorno` → `stornoNotifikationen` → cloche du Mitarbeiter | **ARÊTE DE DÉFAUT n234 — RÉSOLUE.** L'ancienne garde était une arête d'ENTRÉE : `bezahlt → unbezahlt` ne déclenchait rien. Re-mesuré en prod : dialogue ouvert, cloche « Ausfall · unbezahlt … Jetzt », badge inchangé | `34bad03` |
| `App.jsx#setDay` → `#stornoAufgehoben` (**SORTIE** de la famille) | commande | `zieheStornoMeldungZurueck` → `hinfaelligeStornoNotifs` → `notificationsRepository.zurueckziehen` | arête **PROUVÉE À L'ÉCRAN le 17.08 ~23:25** (chunk `index-6CfVH45m.js`) : statut → VIDE sur P-TEST48-ZUSCHLAG ⇒ annonce retirée de la cloche de T14-MA-B (badge 11 → 10), annonce sœur d'un autre jour intacte, plan du Mitarbeiter réaffiche `✓ bestätigt`. Le constat qui la motive ne se reproduit plus (annonce vivante 40 min après le retour à `geplant`) | `34bad03` |
| `lib/lohn.js#statusWirkung` (module de PAIE) | **nomme** — donc décide le mot que lit le Mitarbeiter | `ereignisse.js#stornoLabel` → `baustelleStorniertNotif.text` | « Ausfall · bezahlt » vs « Ausfall · unbezahlt » ne sont pas deux styles : ce sont les deux étiquettes de `lohn:true` et `lohn:false`. Se tromper d'étiquette, c'est annoncer une autre paie | `34bad03` |
| `ereignisse.js#notifIdsFuerSchicht` (ciblage semaine + bloc + jour) | est le prédicat commun de | `veralteteSchichtNotifs` (consignes périmées) ET `hinfaelligeStornoNotifs` (annonces devenues fausses) | un seul ciblage pour les deux purges : annuler/rouvrir le dimanche ne touche jamais le mercredi. Sans le triplet complet, on ne retire RIEN | `34bad03` |
| `lohn/klaerung.js#offeneFaelleImMonat` (**AUTORITÉ NEUVE**, n°236) | fait métier — « ce mois a-t-il encore un point de paie en discussion ? » | `abschluss/logic.js#abschlussPruefung` (7ᵉ point `klaerung`) **et** `LohnBereich.jsx` (bandeau rouge) | arête créée le 18.08 pour un fait qui n'en avait AUCUNE vers la paie. Les deux consommateurs lisent l'autorité et ne refiltrent pas ; `LohnBereich` partage la queryKey `LOHN_KLAERUNG_QK` de l'onglet Klärung — écran et clôture ne peuvent pas se contredire | `0b25208` |
| `lohn/klaerung.js#freigeben` (dernier pas du Bloc 13) | commande | `state:lohnklaerung[].status = "für Lohn freigegeben"` → `offeneFaelleImMonat` → clôture du mois + ligne du Lohn | **ARÊTE DE DÉFAUT n236 — RÉSOLUE.** Le statut portait le mot « freigegeben » sans qu'aucune porte de paie ne l'écoute : le mois se déclarait prêt et l'argent restait payable à tous les statuts. Re-mesuré en prod (`index-FnGe9bZ7.js`) : `17 OFFEN` ↔ `16 OFFEN` selon l'état du cas | `0b25208` |
| `abschluss/logic.js#abschlussPruefung` | porte de clôture | `MonatsAbschluss.jsx` (rendu générique de `punkte`) — **un seul site d'appel**, `LohnBereich.jsx:221` | vérifié au balayage du n°236 : aucun autre appelant ne pouvait recevoir un contrôle amputé. Le point `klaerung` n'entre pas dans `ZIEL` — ses cas vivent sur l'écran où le bloc est déjà rendu, comme `lohnpruefung` ; une flèche vers l'écran courant serait un bouton mort | `0b25208` |
| `kraftstoff/repository.js#lohnabzugAblehnen` (décision terminale) | **doit** annoncer son issue à | `melde({ an: "ma:" + maId, id: "ks-lohnabzug-ma:"+id })` → `notificationsRepository` → cloche du Mitarbeiter | **ARÊTE DE DÉFAUT n°237 — famille (iii).** L'arête n'existait pas : le refus ne parlait qu'à `dispo:kraftstoff`. Les deux soeurs (`lohnabzugVorschlagen`, `lohnabzugBestaetigen`) la portaient déjà, avec le MÊME id — c'est ce partage d'id qui fait que l'annonce est REMPLACÉE et non empilée. **Arête PARCOURUE à l'écran le 18.08** (chunk `index-CY8XYQjG.js`) : refus de 28,48 € sur `dorian-hellmann` → cloche « Kein Abzug vom Lohn » (`Jetzt`), badge 6 → 6, filtre `Alle` = 0 promesse / 1 issue | `75118a3` (n237 clos) |
| `kraftstoff/repository.js#lohnabzugBestaetigen` | écrit le fait « retenue confirmée » | `S.lohnabzuege[].status = "bestaetigt"` → `lohn/logic.js#abzuegeJeMitarbeiter` → `#mitAbzuegen` → colonnes ABZÜGE/AUSZAHLUNG du Lohn-Monat **et** `csvMonat`, `datevZeilen` (lohnart 2000), `csvDatev` | arête d'ARGENT vérifiée à l'écran le 18.08 : `88,00 € → −6,98 € → 81,02 €`. Le même geste écrit un mouvement compensatoire `+6,98 €` sur le compte carburant (solde 0) : **un seul acte, deux livres, aucun euro créé** | (mesuré au TEST 52, aucun code touché) |
| `kraftstoff/repository.js#lohnabzugVorschlagen` | promet (`« Die Lohnbuchhaltung prüft; du wirst informiert »`) | les DEUX issues possibles : `lohnabzugBestaetigen` **et** `lohnabzugAblehnen` | arête de PROMESSE : toute porte qui annonce une décision à venir crée une dette de parole que ses deux issues doivent honorer. C'est la lecture qui a trouvé le n°237 — chercher, pour chaque promesse, si TOUTES ses sorties la tiennent | n237 |
| `abschluss/logic.js#abschlussVermerk` (autorité unique de l'état du mois dans un fichier) | **doit** être lu par | **les CINQ portes d'export** : `lohn/logic.js#csvMonat`, `#csvDatev`, `legacy/App.jsx` (CSV + DATEV) **et** `lohn/buero.js#bueroCsvDatev` | **ARÊTE DE DÉFAUT n°238 — famille (ii)**. Le n°231 n'avait câblé que les quatre premières ; la cinquième, ouverte par le n°143, restait muette. Mesuré : fichier Büro identique octet pour octet avant/après clôture. Toute porte NOUVELLE qui émet un fait de mois doit apparaître ici |
| `BueroTab.jsx` (bouton `⬇ DATEV (Büro)`) | lit au moment d'écrire | `abschlussRepository.fuerMonat(monat)` → `abschlussVermerk(ab, baustelle)` → `bueroCsvDatev(..., vermerk)` | arête créée par le n°238. `baustelle` = `berechneLohnMonat` du même mois, déjà calculé par l'écran : la photo du mois est celle du CHANTIER, le Büro ne fabrique pas la sienne |
| `PraesenzKontrolle.jsx#entscheiden` | **devrait** consulter | `durchfuehrung/repository.js#korrekturKontext` → `abschluss.js#korrekturPruefen` | **ARÊTE MANQUANTE — DÉFAUT n°239, famille (iii)**. La porte va droit à `kontrolleRepository.setzen`. Arête établie par lecture du code ET mesurée à l'écran (aucun motif demandé sur un mois clos) |
| `abschluss/logic.js#schnappschuss` | ne retient que | `summe.brutto` — **jamais** `auszahlung` | arête INCOMPLÈTE constatée au TEST 53 : `abweichungZumSchnappschuss` ne peut donc pas voir bouger un Abzug après clôture. RETEST-QUEUE P1 |
| `durchfuehrung/kontrolle.js#setzen` | consulte désormais (arête POSÉE par le n°239) | `durchfuehrung/repository.js#korrekturKontext` → `abschluss.js#korrekturPruefen` → refus OU `korrektur_<art>` au Verlauf | l'arête manquante du n°239 est câblée **au point de passage unique**, pas à l'écran : elle tient quel que soit l'appelant (leçon S-072). `betrifftGeld: true` par héritage de `korrekturKontext` — un constat de présence commande la paie, donc après clôture c'est un **Nachtrag** | n239 |
| `PraesenzKontrolle.jsx` → `setIst` / `setAnwesen` | écrivent **sans repository** | `state:ist` / `state:anwesen` → `praesenzVergleich`, `DurchfuehrungBoard#konflikte`, et la paie (`st:"ok"` = ce que le Lohn paiera) | **ARÊTE DE FAMILLE n°239.** Quatre portes qui n'avaient AUCUNE garde et AUCUNE trace Verlauf, parce qu'elles n'ont pas de repository où loger une règle. Désormais routées par `korrekturFreigabe` (motif + profil + `logEreignis`) et **seulement quand la valeur change** | n239 |
| `abschlussRepository#schliessen` / `#oeffnen` | arment / désarment | toute garde `korrekturKontext` en aval — `durchfuehrungRepository.setzen` **et** `kontrolleRepository.setzen` | arête d'AMONT prouvée au banc KETTE (fermer → refus ; rouvrir → passe) et à l'écran (A→B→A'). Toute porte NOUVELLE qui écrit un fait daté doit apparaître ici | n239 |
| `abschluss/logic.js#schnappschuss` | fige désormais (arête POSÉE par le n°240) | `summe.abzuege` + `summe.auszahlung` → `abweichungZumSchnappschuss` → bandeau d'écart + `abschlussVermerk` → les 5 portes d'export | l'arête incomplète du n°240 est câblée. `null` — jamais `0` — quand l'appelant fournit un calcul sans retenues : « aucune retenue » et « on n'a pas regardé » sont deux faits différents | n240 |
| `LohnBereich.jsx` → `MonatsAbschluss` | passe désormais | `resA` (= `mitAbzuegen(res, abzuegeJeMitarbeiter(...))`) et non `res` | **la moitié cachée du n°240** : le calcul NU n'a ni `abzuege` ni `auszahlung`. Le commentaire du fichier listait déjà « le tableau, le PDF, l'Excel, le CSV et le DATEV » comme lecteurs de `resA` — la clôture manquait à cette liste | n240 |
| `abschluss/logic.js#abschlussVermerk` | porte désormais | `MonatAbschlussAuszahlung` + `MonatAbweichungAuszahlung` → `csvMonat`, `csvDatev`, `legacy#csv`, `legacy#datev`, `bueroCsvDatev` | une porte qui ne calcule pas le versé (menu legacy, DATEV du Büro) écrit la photo et laisse l'ÉCART vide — mesuré en production sur les deux portes legacy | n240 |
| `lib/export/brand.js#lohnDateiname` (NŒUD NEUF, n°241) | nomme | les cinq fichiers de paie d'un mois → dossier de téléchargement du Steuerberater | **le point de passage unique du nommage.** `porte` y est un argument OBLIGATOIRE (`monat` / `grundlage` / `buero`) : l'oublier lève une erreur au lieu de retomber sur le nom d'une autre porte. C'est la garde qui empêche la collision de revenir par une SIXIÈME porte — la leçon du n°239 (la règle vit au passage obligé, pas à l'écran) appliquée au nommage | n241 |
| `LohnBereich.jsx#csv`/`#datev`, `legacy/App.jsx#csv`/`#datev`, `BueroTab.jsx` | appellent désormais (arêtes POSÉES par le n°241) | `brand.js#lohnDateiname` au lieu de chaînes en ligne | les quatre portes de paie contournaient l'autorité de nommage que `brand.js` revendique pourtant dans son propre en-tête (« EINZIGE Quelle der Export-Identität … Dateinamen »). **Deux paires écrivaient le même nom** : DATEV (constaté au TEST 53) **et CSV mensuel** (trouvé au balayage de famille, jamais constaté avant) | n241 |
| `lohn/logic.js#mitAbzuegen` → `#csvDatev` | décide (arête déjà connue, ÉCLAIRÉE par le n°241) | présence de la ligne `Lohnart 2000` dans le fichier | c'est CETTE arête qui rend la collision grave : le fichier du module la porte (`-6.98`), celui de la Grundlage ne l'a pas. Sous un nom commun, la différence entre les deux fichiers était exactement la retenue — et l'ordre des clics décidait laquelle des deux vérités survivait sur le disque | n241 |
| `statistik/StatistikBereich.jsx#datevLohn` | écrit (arête OBSERVÉE au n°241, **non corrigée**) | `DATEV_Lohn_<ankerKey>.csv` depuis `buildGeld`/`lohnBy` — un TROISIÈME calcul du Bruttolohn mensuel par Mitarbeiter | **pas de collision de nom** (préfixe différent, pas de `Josan_`), donc hors du défaut n°241. Mais c'est une autorité CONCURRENTE pour un fait critique déjà porté par `berechneLohnMonat` : à instruire en DATA-LINEAGE, pas à bénir parce que les nombres coïncident aujourd'hui | n241 (constat) |
| `kraftstoff/repository.js#annehmen` | écrit (arête MESURÉE au TEST 54) | `anfrage.betragFreigegeben` → cumul `bisher diesen Monat` · colonne `KOSTEN` de l'Auswertung · `Gesendet:` chez le Mitarbeiter · les 4 notifications | **l'autorité du coût.** Le `betragVorschlag` calculé par `km.js` reste stocké côte à côte mais n'est consommé par personne : mesuré `7,00 €` aux trois consommateurs pendant que la proposition affichait `8,62 €`. Toute correction future du calcul de km déplace la *proposition*, pas les coûts déjà engagés | TEST 54 |
| `kraftstoff/repository.js#annehmen` | déclenche | `melde({ an: "ma:" })` **et** `meldeUeberwachung` → `dispo:chefin` + `dispo:teamleiter` + `dispo:statistiker` | quatre destinataires pour un geste. La branche `ma:` est celle qui porte l'écart **et son motif** jusqu'à l'homme amputé — c'est le seul chemin par lequel un arbitrage cesse d'être muet pour celui qu'il concerne | TEST 54 |
| `kraftstoff/km.js` (Umwege) | alimente | `betragVorschlag` de l'assistant du Mitarbeiter | un Umweg n'est pas décoratif : il **change le trajet** (`43,6 → 53,9 km`, `6,98 → 8,62 €`). Toute demande approuvée réécrit ensuite sa ligne de la Wochen-Tabelle avec ces km-là (« km inkl. Umwege ») | TEST 54 |
| colonne « mit Auto » de l'Einsatzplanung | concurrence (arête OBSERVÉE au TEST 54, **non tranchée**) | récapitulatif `PLAN DER WOCHE (LESEN) — NUR MITARBEITER MIT AUTO` | deux faits répondent à « qui prend la voiture pour aller au chantier » : cette colonne, et la demande de carburant approuvée. Le 18.08 le récapitulatif de la KW 34 disait `0 mit freigegebener Anfrage · 0,00 €` alors qu'une demande libérée à 7,00 € existait dans la semaine. Chaque écran est cohérent avec sa propre définition — à instruire au TEST 57, voir DATA-LINEAGE | TEST 54 (constat) |
| `ocr.js#erkenneDateien` | produit | `{tickets, summe, nichtGelesen}` — lu par `MeineAnfragen#BelegUpload` | mesure au DEPOT : une page = un ticket ; `nichtGelesen` ne se deduit pas en aval quand l'OCR a echoue (aucun ticket produit) |
| `ocr.js#ungeleseneDateien` | alimente | `repository.js#belegEinreichen.ocrNichtGelesen` → `beleg.ocrNichtGelesen` (arete CREEE au n°242 ; avant, la valeur mourait dans l'etat du composant) | mesure a l'ecran le 18.08 |
| `beleg.ocrNichtGelesen` + `beleg.ocrTickets` | alimentent | `logic.js#ocrLuecken` | autorite unique de « ce que l'OCR n'a pas su trancher » |
| `logic.js#ocrLuecken` | alimente | `LeitstandBelege#BelegPruefung` (avertissement nomme + `mehrere Beträge`) | l'ecran de DECISION, celui qui porte `OCR übernehmen` |
| `LeitstandBelege` bouton `🔍 OCR übernehmen` | declenche | `repository.js#belegPruefen({ocrUebernommen})` → `belegBetrag = ocrBetrag` → `bewegung grund:"korrektur"` → `saldenListe` | **c'est ici que la lecture devient de l'argent** : une lecture partielle non nommee devenait une dette |
| `repository.js#belegEinreichen` | declenche | `melde({an:"dispo:kraftstoff"})` « Tankbeleg eingereicht — bitte prüfen » **et** `notificationsRepository.zurueckziehen("beleg-fehlt:"+id)` | le gestionnaire est convoque, la relance devenue sans objet se retire (§11.1) |
| `repository.js#belegEinreichen` | ecrit | `state:tankbelegzuordnung[belegId]` depuis les Baustellen cochees | classement du justificatif par chantier |
| `styles.js#.kf-ocr.warn` | est lu par | `MeineAnfragen` **et** `LeitstandBelege` | classe ecrite dans le JSX depuis le premier jour, absente de la feuille de style jusqu'au n°242 |

## n°243 — la porte de confirmation et la liste des Schichten (TEST 56)

| noeud | relation | noeud | ce que l'arete etablit |
|---|---|---|---|
| `lib/woche.js#weekEinsaetze` (l. 306) | ecrit | `e.wirk = NICHT_BESTAETIGT` **et** `e.unbestaetigt = true` | la porte de confirmation pose DEUX marques : l'effet (`fuel:false`) et la CAUSE (`unbestaetigt`). Sans la seconde, « pas de droit » et « pas encore confirmee » sont indiscernables |
| `lib/woche.js#weekEinsaetze` | ne pose PAS | `unbestaetigt` sur Storniert / Ausfall | `zusagePflicht = !nd && !ausfallBezahlt && basis.zaehlt` — l'exclusion §508/509 ne peut donc pas revenir par la nouvelle regle |
| `bestaetigung/repository.js#list` | arme | `setBestaetigungsTor({conf, conf2})` | point de passage unique de la porte ; toute lecture de `state:conf`/`state:conf2` la rafraichit |
| `kraftstoff/logic.js#schichtWaehlbar` | lit | `e.wirk.fuel` · `e.unbestaetigt` | **NOEUD NEUF (n°243)** — la regle « quelles Schichten la Tank-Anfrage propose » sous un nom, testable sans React |
| `kraftstoff/hooks.js#useMeineSchichten` | appelle | `schichtWaehlbar` | remplace le filtre `!e.wirk.fuel` qui confondait les deux questions |
| `useMeineSchichten` | fournit | `bestaetigt` · `bestaetigungSt` · **`weekTag`** · **`block`** | les deux derniers sont neufs : « ramener a l'etape manquante » exige une ADRESSE, pas un id |
| `KraftstoffAnfrage#bestaetigungFehlt` | garde | `waehleSchicht` **et** le selecteur Multi-Baustelle **et** `senden` | **trois portes**, une seule regle. La deuxieme n'avait aucune serrure : elle ne fuyait que parce que le filtre amont vidait la liste |
| `KraftstoffAnfrage` (bouton `Zur Bestätigung`) | declenche | `onZurBestaetigung(ziel)` → `KraftstoffBereich#onZuSchichten` → `MaAntraege#zurSchicht` → `setWi` + `setSchichtZiel` + `setTab("plan")` | **chemin neuf** : il appelait auparavant `onZurueck`, le MEME handler que « Zurueck zu den Antraegen » |
| `schichtWaehlbar` | **ne touche pas** | `legacy/App.jsx` l. 4539/6007/7106 (`e.auto && e.wirk.fuel`) | ces lecteurs repondent a l'AUTRE question — « cette Schicht produit-elle un cout de carburant ? ». Une Schicht non confirmee ne doit pas en produire : ils restent sur `wirk.fuel`, volontairement |
| `bestaetigungRepository.list` / `state:conf`·`conf2` | **autorite amont** de | `woche.js#zusagePflicht` → `e.unbestaetigt` → `schichtWaehlbar` | arete **mesuree a l'ecran le 18.08** (TEST 56 D bis) et non plus seulement deduite du code : le plan du Mitarbeiter et la liste de la Tank-Anfrage disent le meme statut sur 7 Schichten et 3 etats |
| `KraftstoffAnfrage` (selecteur Multi-Baustelle) | **porte ② confirmee a l'ecran** | `bestaetigungFehlt` | jusqu'ici prouvee au banc seulement — le 18.08 elle refuse la non confirmee ET accepte la confirmee (differentiel), donc la serrure discrimine au lieu de tout bloquer |
| `onZuSchichten` → `zurSchicht#setWi` | **atteint aussi le passe** | semaine `KW 32` (Schicht de `05.08`) | le trajet ne vise pas « la semaine courante » mais la semaine DE LA SCHICHT : verifie sur une Schicht passee, cas que le n°243 fait naitre (avant, elle etait invisible) |
| `MaSonstigeAntraege` (vues `checkin` et `tausch`) | **ne lit PAS** | `e.wirk` / le statut `STORNIERT` de la Schicht | arete **mesuree a l'ecran le 18.08** (RETEST P2) : les deux vues listent les Schichten de la semaine courante via la prop `week` de `MaAntraege` (`weekIndexForDate(data,today0())`) sans interroger l'etat de la Schicht. Le Mi 19.08 `STORNIERT` y est offert, alors que le plan du meme homme le refuse (`🚫 Nicht bestätigbar`) et que `schichtWaehlbar` l'exclut. **Consommateur manquant**, pas autorite concurrente |
| `legacy/App.jsx#MaAntraege` (prop `week`) | fournit | `data.weeks[weekIndexForDate(data,today0())]` a `MaSonstigeAntraege` | la semaine ENTIERE, non filtree : le tri par etat de Schicht, s'il doit exister, n'a aujourd'hui aucun endroit ou se poser sur ce chemin |
| `MaSonstigeAntraege` vue `checkin` | ecrit | une **presence** | et la presence est « die Grundlage der LN-Prüfung » (n°95) → `PraesenzKontrolle` → LN → paie. C'est par cette arete que le constat du 18.08 atteint l'argent, donc P1 et non P3 |
| RETEST P2 (n°243) | **n'a invalide aucune preuve** | branches `ln` / `tausch` / `vorschuss` / `checkin` de `MaAntraege` | les quatre montent, rendent et reviennent sur le chunk `index-uFjM8ZXK.js` ; sol et comptes identiques au repere. Le routeur touche par le n°243 n'a pas casse ses voisins |
| `lib/woche.js#niemandVorOrt` | **autorite unique** de | « quelqu'un va-t-il sur place ? » | trois clients desormais : `material` (`keinMaterialAusgang`), `unterkunft` (n°185) et, depuis le n°244, `antraege#schichtFindetStatt`. Aucun second calcul du meme fait — invariant SINGLE_SOURCE |
| `antraege/logic.js#schichtFindetStatt` | **delegue a** | `lib/woche.js#niemandVorOrt` | arete NEUVE (n°244). Le module ne re-juge pas le statut : il pose la question a celui qui la porte deja |
| `lib/woche.js#weekEinsaetze` | alimente | `MaSonstigeAntraege#CheckinBlock` et `#AntragBlock.meineSchichten` | **l'arete etait NUE jusqu'au n°244** : `weekEinsaetze` ne filtre rien (woche.js l. 444), et ces deux lecteurs prenaient tout Einsatz portant le bon nom. Le filtre `schichtFindetStatt` s'interpose maintenant sur les DEUX |
| `antraege/logic.js#schichtFindetStatt` | gouverne | `sonstigeAntraegeRepository#checkinBuchen` (via l'ecran) | **uniquement par l'ecran** : le magasin n'a aucune garde propre. Meme trou que le Bloc 17 — voir la ligne P3 de la file, qui couvre desormais les TROIS portes |
| `antraege/logic.js#antragFehler` | lit | `schichtRef` (jamais `schichtKey`) | l'ecran ne lui passait que la cle du `<select>` : la branche « ou Schicht » du message etait morte. Corrige au n°244 — ecran et magasin appellent enfin la meme regle avec le meme objet |
| n°184 (`geplanteSchicht` sur l'ecran Plan) | **n'avait pas ferme** | les actes loges dans `MaSonstigeAntraege.jsx` | arete de LEÇON : le balayage d'un defaut doit suivre le FAIT (« le statut de la Schicht ») a travers tous ses consommateurs, pas le FICHIER ou on l'a mesure |
| n°244 (`9567acf`) | **n'invalide aucune preuve** | TEST 56, RETEST P2, TEST 54/55 | le correctif RETIRE des entrees de deux listes du Mitarbeiter et ELARGIT une validation d'ecran ; aucun calcul d'heures, de jours ou d'euros n'est touche. Sol re-mesure identique au repere, comptes immobiles, 0 erreur console |
| `kraftstoff/logic.js#mitAutoRecap` | lisait | `f.auto` SEUL (les `anfragen` n'etaient que decoration) | source du n°246 : le `schichtId` d'une Anfrage genehmigt n'ouvrait jamais de ligne. Corrige — la jointure passe AVANT le filtre, et `f.auto || ausAnfrage` decide |
| `kraftstoff/logic.js#wocheDynamisch` | lit | `genehmigteJeSchicht` comme SOURCE de ligne | l'autorite deja correcte, dans le MEME fichier — c'est elle qui a permis de trancher le n°246 sans interpreter le Wortlaut : l'application se contredisait elle-meme |
| Anfrage genehmigt (`betragFreigegeben`, `startAdresse`, `zielAdresse`, `fahrzeugTyp`, `schichtId`) | alimente | Wochen-Tabelle **et** recapitulatif « MIT AUTO » | arete NEUVE du n°246 : les deux panneaux de l'ecran Auswertung citent desormais la meme autorite (banc KETTE ③ l'assert des deux cotes) |
| `stammdaten.verbrauch` / `.verbrauchBus` / `.preis` | alimente | colonne LITER de la Wochen-Tabelle (`vbFuer`) **et** `betragVorschlag` de l'Anfrage (`verbrauchFuer`) | ⚠ **deux lecteurs, deux regles** : `vbFuer` (App.jsx l. 4546) lit la config SEULE ; `verbrauchFuer` (logic.js l. 281) prefere `fahrzeug.verbrauch` de la fiche vehicule. Aujourd'hui muet (les vehicules joues n'ont pas de verbrauch propre : les 3 Vorschlaege tombent au centime avec 8 et 12), mais un vehicule avec sa conso propre ferait diverger les deux ecrans. **Note, non corrige — non mesurable a l'ecran ce tick** |
| `lib/geld.js#calcFuelWeek` / `#fuelBy` | lisent | `e.auto && e.wirk.fuel` du plan, PAS `betragFreigegeben` | arete de la ligne P2 ouverte : la Rentabilitaet je Baustelle est nourrie par l'ESTIMATION du plan. Meme famille (ii) que le n°246, mais c'est l'argent des Baustellen — mesure d'ecran requise avant toute decision |
| n°246 (correctif recap) | **n'invalide aucune preuve** | TEST 52/54/55/56, RETEST P1/P2 | le correctif AJOUTE des lignes a un panneau en LECTURE SEULE ; il n'ecrit rien, ne touche ni heures, ni jours, ni euros. Revalidation P2 faite dans le meme tick sur le chunk neuf : Leitstand, comptes, Wochen-Tabelle et Lohn-Monat identiques au centime, 0 erreur console |
| `kraftstoff/repository.js#annehmen` → `anfrage.betragFreigegeben` | alimente (arete MESUREE le 18.08) | `statistik/sammler.js#kostenAusKraftstoff` → position `quelle:"kraftstoff_anfrage"`, `kategorie:"kraftstoff"` → `statistik/logic.js#verteileKostenPositionen` → colonne **KRAFTSTOFF** de la Rentabilität → `defizitAnalyse` (poste + median) → `rentabilitaetCsv`/Excel/PDF | **l'arete que la ligne P2 croyait absente EXISTE** — elle ne passe simplement pas par `geld.js#fuelBy`. Elle etait cassee a son DERNIER maillon (le canal ne connaissait que `material` ou `sonstige`), pas a sa source. Corrigee au n°247 par `kostenSpalte` |
| `statistik/logic.js#baustellenBasis` (garde `echterKraftstoff`) | **fait taire** | `geld.js#fuelBy` sur les seules Baustellen portant une position `kraftstoff_anfrage` | **arete de PRECEDENCE, ecrite et datee (25.07)** — pas une concurrence. Elle remplace l'ancienne arete « la Rentabilitaet est nourrie par l'estimation », qui n'etait vraie que **la ou aucun carburant reel n'existe**. La ligne P2 est donc close par refutation, pas par correction |
| `statistik/logic.js#kostenSpalte` (n°247, NOEUD NEUF) | **point de passage unique** de | les TROIS sites de ventilation : affectation directe · `aufteilung` par pourcentage · `leistungszeitraum` au prorata des jours | ajouter une colonne de rentabilite se fait desormais ICI et nulle part ailleurs. ⚠ **seul le site « affectation directe » est atteignable aujourd'hui** pour la categorie `kraftstoff` : `EIGEN_KATEGORIEN` ne propose pas `kraftstoff` a la saisie, et les positions derivees ne portent ni `verteilungsregel:"aufteilen"` ni `von`/`bis`. Les deux autres sites sont couverts **par construction et au banc**, pas par un ecran |
| n°247 (correctif colonne) | **n'invalide aucune preuve** | TEST 52/53/54/55/56/57, RETEST P1/P2 anterieurs | le correctif ne DEPLACE qu'un euro de colonne a l'interieur du meme total : `KOSTEN` et `GEWINN` sont immobiles au centime, ligne par ligne comme a la somme. Il n'ecrit rien, ne touche ni heures, ni jours, ni paie. Revalidation P2 faite dans le meme tick sur le chunk neuf |
| `WirtschaftCockpit.jsx#fehlendBy` (drapeau `Kraftstoff geschätzt`) | lisait | `z.kraftstoff > 0 && !echt.has(z.baustelle)` | **troisieme lecteur qui attendait la colonne** — et qui ne pouvait rien discriminer tant qu'elle etait vide pour les chantiers a carburant reel (`z.kraftstoff` valait 0, la condition tombait toujours). C'est cette convergence de trois lecteurs qui a etabli l'intention, sans avoir a l'interpreter |
| `kraftstoff/repository.js#leitstand()` | **goulot de lecture** de | TOUT ce que l'ecran `🧾 Belege & Konten` et `↩ Rückzahlungen` peuvent dire — `anfragen` (+ `transaktion`, `beleg`), `bewegungen`, `konten`, `chats`, `rueckzahlungen`, `lohnabzuege`, et desormais `belegverluste` (n°248) | **arete etablie par le n°248** : un fait ecrit dans `FUELREQ_KEY` mais absent de ce retour est **invisible a l'ecran**, quoi qu'en dise le magasin. C'est le motif du « garde-fou qui cache le manque », retourne : ici c'est le modele de LECTURE qui cachait le fait. Toute nouvelle donnee du domaine carburant destinee a ces deux ecrans passe par cette ligne |
| `kraftstoff/hooks.js#useLeitstand` | **seule porte** entre | les composants du Leitstand et `kraftstoffRepository` | l'objet retourne est un **litteral ferme** : une commande du repository absente de ce litteral est **inatteignable depuis un ecran**, meme si elle est exportee par la facade. C'est exactement ce qui a produit le n°248. ⚠ Verifier cette liste avant de conclure qu'une regle « existe » : exister n'est pas etre atteignable |
| `kraftstoff/repository.js#belegverlustErfassen` (n°248) | ecrit | `fuelreq.belegverluste[]` + `anfrage.belegVerlust = true` + `logEreignis('belegverlust')` | consommateurs prouves a l'ecran le 18.08 : `logic.js#belegFehlt` (badge + Mahnungen), `#belegFehltSeitTagen` (« seit n Tagen »), `KraftstoffLeitstand#ohneBeleg` (bandeau rouge du Leitstand), `logic.js#stornoKandidaten` (« perte reconnue : autre regime »), et la ligne de Verlauf de la carte. **N'ecrit AUCUNE bewegung** — donc n'atteint ni les comptes, ni la paie, ni la rentabilite |
| **motif structurel — « commande metier sans appelant d'ecran »** | famille (iii) | balayage a refaire sur chaque facade de module | releve sur la facade Kraftstoff le 18.08 : `belegverlustErfassen` (corrige, n°248) et `belegErgaenzen` (ligne P2 de la file). Les autres commandes du Bloc 4.2 ont leur appelant (`vorschussFehlend`, `tankbelegDirektAnlegen/Loeschen`, `aufrechnungFreischalten`, `lohnabzugVorschlagen`). **Le balayage utile ne cherche pas un fichier, il cherche ce motif** |
| `kraftstoff/hooks.js#useKraftstoff` | **seule porte** entre | `MeineAnfragen.jsx` et `kraftstoffRepository` cote MITARBEITER | meme forme que `useLeitstand` (n°248) : un **litteral ferme**. `belegErgaenzen` en etait absente => inatteignable depuis tout ecran du MA, bien qu exportee par le KV **et** par la facade. C est le n°249. ⚠ Les DEUX hooks du module sont des goulots a verifier avant de conclure qu une regle « existe » |
| `kraftstoff/repository.js#belegErgaenzen` (n°249) | ecrit | `beleg.dateien[]` + `beleg.belegBetrag` + `beleg.ocrBetrag/ocrTickets/ocrNichtGelesen` + `beleg.verbuchtDifferenz` + `bewegung(korrektur)` + `logEreignis(beleg_ergaenzt)` + 2 notifications | consommateurs prouves a l ecran le 18.08 : `MeineAnfragen#kf-belegok` (les 📎 du MA), `LeitstandBelege#BelegPruefung` (📎 Beleg 1..5 + montants), `logic.js#ocrLuecken` (l avertissement du decideur), `logic.js#nachPhasen` (la file reste en Pruefung), `logic.js#saldoAus` (le compte), `repository.js#belegPruefen` (tranche sur le NOUVEAU montant) |
| `kraftstoff/logic.js#ocrLuecken` | **arete cachee, decouverte au n°249** | `beleg.ocrNichtGelesen` (mesure) **ou** `beleg.ocrTickets` (deduction) | la fonction bascule d un regime a l autre selon la seule PRESENCE du champ mesure. Tout ecrivain qui **cree** ce champ sur un Beleg qui ne l avait pas **eteint la deduction** et fait disparaitre des doutes deja affiches. Verifier cette bascule avant d ecrire `ocrNichtGelesen` depuis un nouvel appelant |
| `data/repositories/*` — **balayage de famille du n°249** | pattern « commande metier exportee, aucune porte d ecran » | balaye sur TOUS les `*/repository.js` | faux positifs ecartes en lisant le code : `anschlaege#invalidate`, `bestaetigung#setz`, `chat#schichtKonvId` (appele dans son propre fichier), `*/seriellesRepository`, `unterkunft#planen` (appele l. 575), `fuhrpark#seedeDemoFuhrpark` (amorce de demo). **VRAIE 3e occurrence** : `dateien/repository.js` — `statusSetzen`, `wiederherstellen`, `fotoHinzufuegen`, `fotoLoeschen` n ont **aucun appelant** ; `dateien/hooks.js` n expose que des LECTURES (`statusList`, `fotosList`). Mise en file RETEST, pas fondue ici |

## n°250 — les arêtes de la photo de chantier et du cycle de vie (18.08)

Écran `BaustellenPostfach.jsx#AktionenPanel.addFoto` (NEUF, garde `DARF_FOTO` + `kannSchreiben`)
→ `lib/files.js#prepFile`/`#saveFile` (le binaire) + `dateien/repository.js#fotoHinzufuegen`
→ `state:baustellenfotos[<weekTag>|<bi>]`
→ `dateien/hooks.js#usePostfachSidecars` → section `📷 FOTOS` du Postfach
→ `datencenter/repository.js#quellen` → `datencenter/logic.js#sammleDokumente` (kategorie `foto`, `bezug` = titre du Kasten via `wochenTitel`)
→ `DatencenterView.jsx` (ligne + `<select>` de cycle de vie) **et** `DokumentPruefung.jsx` → `dateien/qualitaet.js#vollstaendigkeit` (§12.2, 4 attendus) → chip `◔ n unvollständig` + quote par Baustelle

Écran `BaustellenPostfach.jsx#delFoto` (NEUF) → `lib/frage.js` (confirmation) → `dateien/repository.js#fotoLoeschen` → mêmes consommateurs, en sens inverse.

Arête CORRIGÉE (autorité unique) :
`DatencenterView.jsx` `<select>` → `datencenter/repository.js#bearbStatusSetzen` → **`dateien/repository.js#statusSetzen`** → `state:dateien_status`
→ `datencenter/logic.js#bearbStatusVon` / `#bearbBilanz` / `#wendeOverlayAn` / `#datencenterBadge`
(avant le n°250 : deux écrivains parallèles sur deux files `sSeriell` distinctes — arête de perte, mesurée au banc ⑬.)

Arête OUTIL (garde-fou) : `dateien/repository.js#invalidateStatus`/`#invalidateFotos` portent les littéraux `["dateien","status"]`/`["dateien","fotos"]` que `interaktion.invalidation-clefs` sait lire — la délégation avait supprimé le seul littéral visible.

## 18.08 · n°251 — le jour d'Einsatz, de sa fabrication à l'argent

Arête établie par le code lu ET par la mesure d'écran, pas par prudence :

`lib/dates.js#dayDate` (Date LOCALE minuit)
→ **formatage** `lib/dates.js#isoDay` *(unique autorité depuis le n°251)*
→ producteurs :
  · `dateien/components/BaustellenPostfach.jsx#AktionenPanel.isoOf` → état `von`/`bis` du panneau
  · `ln/hooks.js` × 6 → `lnManagementRepository.lnHochladen`, `#tankbelegMehrfachZuordnen`, `rechnungRepository.zeitraumZuordnen`
  · `ln/components/LnPruefPanel.jsx` × 5 → `pruefscore#lnPriorisieren`, `#mehrerloesPotenzial`, `#lnPruefscore`
→ consommateurs :
  · `dateien/logic.js#zielBaustellen` → **écran** : le chip `🎯 n BAUSTELLE` du Postfach
  · `lib/geld.js#buildGeld` (via `tagStart`/`tagEnde`) → **écran** : Erlös, `unmatched`, Rentabilité
  · `ln/management.js` (recs `von`/`bis`) → **écran** : `LEISTUNGSNACHWEISE & RECHNUNG` du Postfach

**Nœud à retenir** : `isoDay` est un **point de passage unique**. Toute modification de
`dayDate` ou `isoDay` atteint désormais le Postfach, le LN-Management, la Rechnung et
`buildGeld` — donc l'argent. Une preuve à re-jouer ne peut pas s'arrêter au Postfach.

**Arête que le compteur d'écran ne révèle PAS** (mesurée, pas supposée) :
`🎯 n BAUSTELLE` ne vaut `0` que si le Kasten n'a qu'UN jour actif. Sur un Kasten
multi-jours, une borne décalée d'un cran rend toujours `1` — en visant le **mauvais jour**
(cas `P-TEST17-STORNO` : `19.08 Storniert` au lieu de `20.08` travaillé). Le chip n'est
donc **pas** un détecteur suffisant pour cette famille ; il faut lire la DATE.

---

## n°252 — « aujourd'hui » : d'un fait éparpillé à une autorité

```
                       ┌─ heuteIso()  (jour local)
lib/dates.js#isoDay ───┤
                       └─ heuteMonat() (mois local, via monthKey)
        │
        ├─► FORMULAIRES (valeur par défaut, visible avant toute écriture)
        │     FahrgemeinschaftBereich#datum · UnterkunftZuordnungen#form.von
        │     UnterkunftVertraege#form.von · UnterkunftHaeuser#setBeleg.von
        │
        ├─► ÉCRITURES DE MAGASIN (la date part dans la donnée)
        │     unterkunftRepository.freigeben/#zahlungErfassen/#beenden
        │       └─► unterkunft/logic.js#deckt ─► #belegungAm ─► écran d'occupation
        │     fuhrparkRepository (#geprueftAm, #panne.datum)
        │     VerwaltungBereich#vpfSpeichern ─► kostenPositionen ─► mois de coût
        │
        ├─► LECTURES « à la date du jour »
        │     FuhrparkBereich#mitarbeiterFuerFahrzeugAm · BaustellenPostfach#belegungAm
        │     LohnBereich · PruefassistentPanel · unterkunft/logic.js#…(datumIso)
        │
        ├─► MOIS COURANT (heuteMonat / monthKey)
        │     kraftstoff/repository.js  ─► LIMITE MENSUELLE (accorde ou refuse)
        │     FuhrparkBereich#unnoetig · LeitstandAnfragen#monatAnfragen+prognose
        │     lohn/repository.js · unterkunft/repository.js (seeds démo)
        │
        └─► IDENTITÉ D'EXPORT (n°241 : brand.js est l'autorité des noms)
              export/brand.js#dateiName ─► TOUTES les portes d'export
              excel.js ×2 · legacy/App.jsx#downloadHtml · VerlaufView#csvExport
```

**Arêtes établies par le code lu ce tick**, pas supposées. Deux enseignements pour la
suite :

1. `LeitstandAnfragen` mélangeait les DEUX autorités dans la **même expression**
   (`heute.getDate()` local pour le jour du mois, `toISOString()` UTC pour le mois) :
   quand un module tient deux horloges, l'incohérence ne se voit sur aucun écran isolé.
2. `lib/dates.js` est atteint par **presque tout** : une faute d'export y casse
   l'application entière, pas un écran. C'est pourquoi la revalidation ouverte après ce
   commit est classée P2 et non P3.

## n°253 — le terme du contrat d'Unterkunft

```
vertraege[].bis (écrit par UnterkunftVertraege, onglet 📄)
  └─> unterkunft/logic.js#vertragsZeitraum(u, vertraege, datum)   ← AUTORITÉ UNIQUE
        ├─> #vertragsEndeAm
        │     ├─> #monatsKostenAm ──> #kostenJeKopf ──> écran 🏠 (chip « je Kopf »)
        │     │                   └─> #sollKostenMonat ──> statistik/sammler.js
        │     │                            #kostenAusUnterkunft ──> Rentabilität je
        │     │                            Baustelle · Defizit-Analyse · Kostenmodell
        │     ├─> #monateVon ──> #zahlungsStand ──> écran 🏠 (tableau MONAT/SOLL) et
        │     │             │                       Übersicht (« MIETE OFFEN »)
        │     │             └─> repository#planErzeugen (proxy — repli, inchangé)
        │     ├─> #unterkunftImpakt ──> KPI « … abgelaufen » · auslaufend
        │     └─> #verschwendung ──> panneau FRISTEN (cède si quelle === "vertrag")
        └─> UnterkunftHaeuser.jsx ──> puce « 📄 Vertrag <von> → <bis> »

u.vertragsEnde / u.vertragsBeginn (fiche)  ── repli legacy de la MÊME porte
legacy/App.jsx#uhTitel  ── lecteur NON rattaché (RESERVE P3, vertraege hors portée)

UnterkunftUebersicht#vertragsAlarm  ── lit la collection en direct (KPI + cloche) ;
     c'est LUI qui dit l'échéance quand un contrat existe.
```

Arêtes établies par lecture du code et par la mesure d'écran du 18.08 (différentiel
A→B→A'), pas par précaution.

---

## n°254 — le terme du contrat atteint la colonne 🏠 du plan

Arête **nouvelle**, établie par lecture du code puis par la mesure d'écran du 18.08
(différentiel A→B→C→A' sur `select.title`), pas par précaution :

```
unterkunftVertragRepository.anlegen/.beenden   (écran 📄 Verträge & Zahlungen)
  └─> KV/table  state:unterkunft_vertraege
       └─> useQuery ["unterkunft","vertraege"]        ← MÊME clé pour les deux lecteurs
            ├─> UnterkunftBereich.jsx l. 32 ──> UnterkunftUebersicht
            │     ├─> unterkunftImpakt  ──> KPI « Verträge: Frist im Blick »
            │     └─> verschwendung     ──> panneau FRISTEN
            └─> legacy/App.jsx#PlanEdit l. 2049 (ukVertragQ)      ← ARÊTE NOUVELLE
                  └─> uhTitel ──> vertragsHinweis ──> vertragsEndeAm ──> vertragsZeitraum
                        └─> select.title de la colonne 🏠  (Wochenplan → Kasten → table des personnes)
```

**Ce que l'arête implique** — tout changement de `vertragsZeitraum`, `vertragsEndeAm`,
`vertragsHinweis`, `vertragAktivAm` ou `VERTRAG_WARNUNG_TAGE` atteint désormais **le
Wochenplan**, pas seulement le module Unterkunft. Et réciproquement : le Wochenplan lit la
collection des contrats, donc toute migration de `state:unterkunft_vertraege` (phase M) a un
consommateur de plus.

**Arête NON créée, volontairement** : `MaUnterkunftPanel` (`App.jsx` l. 8441) n'affiche que
la Belegung — il ne lit aucun terme. L'inscrire « par sécurité » serait une arête inventée.

`vertragsHinweis` est le seul nœud neuf ; ses consommateurs à ce jour : la colonne 🏠. Les
deux écrans du module gardent leur propre arithmétique du reste en jours (file `P2`).


---

## n°255 — LE SEUIL DEVIENT UN NŒUD, ET IL A QUATRE CONSOMMATEURS

Le n°254 laissait cette phrase : « les deux écrans du module gardent leur propre
arithmétique du reste en jours (file `P2`) ». La file a été jouée : ce n'est pas
l'arithmétique qui divergeait, c'est **l'autorité du seuil**. Le graphe gagne donc un
nœud qui n'y était pas — non pas une fonction, mais un **fait réglable**.

```
state:unterkunft_regeln  (clé KV, Bereich « verwaltung » au sens phase M)
   └─ écrit par : UnterkunftVertraege.jsx (⚙ REGELN → ✏ Regeln ändern → Speichern)
        └─ garde : repository.js#_regeln.setzen  (refuse <= 0, trace `regeln_geaendert`)
             └─ lu par : unterkunftRegelnRepository.lesen
                  ├─ UnterkunftUebersicht#vertragsAlarm      (KPI « Frist im Blick »)
                  ├─ UnterkunftUebersicht → verschwendung(warnTage)      (panneau FRISTEN)
                  ├─ UnterkunftUebersicht → unterkunftImpakt(warnTage)   [n°255 — NEUF]
                  ├─ UnterkunftUebersicht → auslastungsScore(regeln)     (warnAuslastung)
                  ├─ UnterkunftUebersicht → verschwendung(warnAuslastung)[n°255 — NEUF]
                  └─ legacy/App.jsx#PlanEdit (ukRegeln, l. 2218)
                       ├─ hausStufeVon → maHausStatus(regeln)   (arête ancienne)
                       └─ uhTitel → vertragsHinweis(warnTage)   [n°255 — NEUF, LE DÉFAUT]
```

**Ce que l'arête neuve change pour la campagne** : `ukRegeln` était déjà chargé dans
`PlanEdit` (l. 2218, pour `hausStufeVon`) — **aucune requête, aucune source de données
n'a été ajoutée au monolithe**, seul un argument. Mais le Wochenplan est désormais
sensible à `state:unterkunft_regeln` par **deux** chemins au lieu d'un : toute migration
de cette clé (phase M) a un consommateur de plus, et tout changement de règle invalide
une preuve du Wochenplan.

**Arêtes NON créées, volontairement** :
· `unterkunftImpakt#auslaufend → écran` : **aucun écran ne la lit** (grep : zéro). Le
  nœud existe, son arête sortante n'existe pas — c'est le sujet de la ligne `P3` neuve,
  pas une arête à inventer.
· `vertragsAlarm → colonne 🏠` : le KPI compte la COLLECTION des contrats, la colonne lit
  l'autorité unique du n°253. Ils répondent à deux questions différentes ; les relier
  ferait croire à une duplication qui n'existe pas.

**Ce que le n°255 rend faux dans les preuves antérieures** : toute preuve écran qui citait
un `Vertrag endet in N Tagen` l'a fait sous la règle `60`. La règle est un réglage de
production : une preuve de ce type n'est valable que **fenêtre citée**. Les preuves du
n°253 et du n°254 le sont (60), elles restent VALID.

### RETEST P2 du 18.08 — les arêtes du SECOND seuil, mesurées et non supposées

**Arêtes CONFIRMÉES à l'écran** (levier → consommateur → panneau) :
· `⚙ REGELN ▸ WARNUNG UNTERBELEGT UNTER` → `unterkunftRegelnRepository.setzen` →
  `.lesen` → `UnterkunftBereich#regeln` → **deux** branches :
  · → `auslastungsScore#stufe` → `UnterkunftUebersicht#scores` → panneau
    `💡 OPTIMIERUNG (n)` — vu bouger `(7) ↔ (6)` ;
  · → `verschwendung` (branche ②) → `UnterkunftUebersicht#funde` → panneau
    `⚠ KOSTET FÜR NICHTS · OFFENE MIETEN · FRISTEN (n)` — vu bouger `(8) ↔ (7)`.
  Les deux **au même réglage, dans le même rendu** : l'arête n'est pas seulement présente,
  elle est **synchrone**.

**Arêtes SUPPRIMÉES du graphe — elles étaient supposées, la mesure les refuse** :
· `warnAuslastung → UnterkunftHaeuser (cartes 🏠)` : **n'existe pas**. Les cartes lisent
  `belegungsAnzeige`/`kapazitaetsBilanz` (l. 234) ; `auslastungsScore` n'a qu'un lecteur
  d'écran, `UnterkunftUebersicht` (l. 137). Vérifié aussi à l'écran : cartes identiques
  à `50 %` et à `20 %`. La file `P2` portait cette arête ; elle est retirée.
· `warnAuslastung → unterkunftZusammenlegung → ZUSAMMENLEGEN?` : l'argument `regeln`
  traverse bien la fonction, mais **aucun filtre n'y dépend de `stufe`** — les 3 lignes
  sont immobiles aux quatre réglages. Arête de **passage**, pas d'effet : notée comme
  telle pour qu'un futur worker ne la re-suppose pas.

**Ce que ce RETEST rend faux dans les preuves antérieures** : rien. Aucun code changé,
chunk `index-DXCfsFb7.js` inchangé, réglage rendu à sa valeur trouvée dans le même tick —
aucune preuve ne passe STALE. Symétriquement à la règle du n°255 : toute preuve écran
citant un `UNTERBELEGT` ne vaut que **seuil cité** ; celles du n°255 le sont (0,5).

### n°256 — `auslaufend` a enfin un consommateur (18.08)

Arête **CRÉÉE** (elle manquait, et c'est tout le défaut) :

```
vertragsEndeAm/vertragsHinweis (autorité du terme, n°253/254)
  -> unterkunftImpakt#auslaufend        (liste complète : Vertrag ET fiche)
  -> fristenImBlick(impakt, alarm)      (le total, écrit une seule fois)
  -> UnterkunftUebersicht KPI « Verträge: Frist im Blick »   [ÉCRAN]
```

Arête **RETIRÉE** : `vertragsAlarm.length -> KPI`. La collection des Verträge
ne peut pas répondre pour une maison dont le terme vit sur la fiche ; elle
reste la source des **Kündigungsfristen** (fait distinct, porté par le contrat),
et à ce titre elle alimente toujours le KPI par la seconde moitié de la somme.

Arête **CONFIRMÉE PAR LA MESURE** (elle existait, elle était juste incomplète
côté KPI) :

```
verschwendung#vertrag_endet  (quelle === "fiche" SEULEMENT, logic.js l. 302)
  -> panneau « KOSTET FÜR NICHTS · OFFENE MIETEN · FRISTEN »   [ÉCRAN]
```

Arête **INTERNE SUPPRIMÉE** (balayage de famille) : `unterkunftImpakt` ne
recalcule plus le terme — il appelle `vertragsHinweis`. Une seule écriture de
l'arithmétique, donc plus de divergence possible entre le KPI et le panneau.

Consommateurs de `unterkunftImpakt` à re-tester si sa surface rebouge :
`UnterkunftUebersicht` (KPI × 3 : Miete, Leerstand, Fristen).

## 18.08 16:44 — UNE ARÊTE NEUVE, ET ELLE N'EST PAS DANS LE CODE

`20260813120000_app_state_lohn_rollen.sql` insère une **porte de base de données**
entre le magasin `app_state` et **tous** ses consommateurs. Aucun fichier de `src/`
n'a changé : l'arête vit dans Postgres, et c'est pour cela qu'elle mérite d'être
écrite ici — un worker qui ne lit que le code ne la verrait jamais.

```
jeton JWT (user_role | user_roles)
  -> public.authorize('lohn.select')            [role_permissions : lohn, geschaeftsfuehrung, administrator]
  -> public.app_state_lesbar(key)               [security definer]
       ^ public.app_state_ist_lohn(key)         [like 'state:lohn%' OU in (nachweis, buero, buerokonfig, bueroabschluss, lohnklaerung)]
  -> policies app_state_lesen / _aendern / _einfuegen
  -> sGet/sSet  (src/lib/store.js)
  -> state:lohn · lohnkonfig · lohnabschluss · lohnklaerung · nachweis · buero · buerokonfig · bueroabschluss
  -> ÉCRANS : Lohn-Monat · Konditionen · Nachweis · Büro · Klärung · Monatsabschluss   [mesurés 18.08]
  -> ÉCRAN LATÉRAL : Wochenplan « Lohn ≈ »  (lit state:lohnkonfig sans être un écran de paie)
```

Ce que cette arête impose désormais à la campagne :

- toute preuve d'un écran de paie dépend d'un **fait serveur** (`role_permissions`)
  qu'aucun écran n'affiche : le jour où la liste des rôles autorisés change, ces
  preuves deviennent `STALE` **sans qu'un seul commit applicatif ne bouge** ;
- le repli silencieux `[]` du client fait que la panne, ici, **ne dit rien** — la
  seule sonde valable est une **valeur non vide citée**, jamais l'absence d'erreur ;
- l'arête latérale (Wochenplan → `state:lohnkonfig`) est la plus fragile : c'est le
  consommateur d'une clé fermée qui n'est **pas** dans le menu de la paie. À
  re-jouer à chaque modification de `app_state_ist_lohn`.

## n°257 (18.08) — le statut d'une position de plan : une autorité, quatre lecteurs

Fait : **statut réel d'une position de matériel du plan** (et son Standort).

```
mouvements QR (material.bewegungen) ─┐
Rückgaben en Prüfung (material.rueckgaben) ─┼─► materialPlanStatus()  ◄── AUTORITÉ
inventaire (material.inventar) ──────┘            │
                                                  ├─► materialVerlauf()  (m.status || dérivé)
                                                  │       ├─► Verlauf, Bestand, radars, Kachel
                                                  │       └─► echtzeitUebersicht()  ← n°257 : ne le lisait pas
                                                  ├─► Einsatztabelle (App.jsx l. 6308) « Automatisch: … »
                                                  ├─► Kasten du Wochenplan (App.jsx l. 3691) « QR · … »
                                                  ├─► Ampel de clôture (App.jsx l. 3232) ← n°257 : lisait la surcharge brute
                                                  └─► postfachMaterial() (dateien) ← n°257 : ne le recevait pas
```

Arêtes établies **par le code lu et par l'écran mesuré** (TEST 59) :
- `echtzeitUebersicht` → `ECHTZEIT-ÜBERSICHT` (Material ▸ QR-Verfolgung ▸ Übersicht)
- `materialPlanStatus` → select « Automatisch: … » + badge « QR · … » (Einsatztabelle)
- `artikelStand` → colonnes `DRAUSSEN` / `DEFEKT` / `VERFÜGBAR` (Bestand & Radar)
  et KPI `AKTUELL DRAUSSEN`, `LAGERWERT`
- `abschlussAmpel` ← `materialOffen` ← `DRAUSSEN_STATUS(statut de position)`
- `postfachMaterial` → volet `MATERIAL` du Baustellen-Postfach (colonnes Status/Standort)

**Arêtes ajoutées au `n°263` (19.08), mesurées à l'écran** — la topologie a changé : l'aperçu était
branché sur le DERNIER MOUVEMENT pour dire `defekt`, il est désormais branché sur l'AUTORITÉ.

```
zustand:"defekt" d'une rueckgabe ──► artikelStand()  ◄── AUTORITÉ du fait « cassé »
   (bewegungBuchen · uebergabeBestaetigen)   │  .defekt   .imLager   .draussen
                                             ├─► lagerInventar() ─► colonnes DEFEKT / VERFÜGBAR
                                             │                       (Bestand & Radar, App.jsx 6463)
                                             ├─► echtzeitUebersicht() ─┬─► ligne LAGER (imLager)
                                             │        ▲ n°263 : arête   └─► ligne DEFEKT (st.defekt)  ◄ NEUVE
                                             │        NEUVE — avant, le             │
                                             │        mot venait du dernier         └─► filtre de statut
                                             │        mouvement, pas d'ici              « defekt » (MaterialVerfolgung)
                                             └─► inventarRadar / nachbestellRadar (via imLager)

echtzeitUebersicht() ──(menge + status)──► bestandsLage() ─► les neuf états (§6.3)
        arête établie au banc n°263 ⑨ ; écran `📉 Lage & Analyse` = RESERVE
```

Conséquence pour les futurs balayages : **toute preuve portant sur `DEFEKT` doit désormais atteindre
DEUX écrans** — `Bestand & Radar` (colonne) et `ECHTZEIT-ÜBERSICHT` (ligne + filtre). Les deux lisent
le même `artikelStand.defekt` ; un écart entre eux serait une régression de SINGLE_SOURCE.

**Nœud à surveiller** : `materialPlanStatus#pendingUebergabe` ne filtre pas
`storniert/fehlgeschlagen/annahme` — arête suspecte vers TOUS les lecteurs
ci-dessus (RETEST-QUEUE `P1`, candidat `n258`).

**RÉSOLU — n°258 corrigé, déployé et mesuré à l'écran le 18.08 (22:14→22:23).**
Le filtre porte les trois conditions ; les arêtes ont été **parcourues une par
une en production**, pas déduites :
- `materialPlanStatus` → **Einsatztabelle** (l. 6314) : lu par la valeur du champ ;
- `materialPlanStatus` → **Kasten du Wochenplan** (l. 3700) : ouvert sur
  `KW 07 ▸ Mi 17.02 ▸ T12-C`, section `🧰 MATERIAL`, même mot que l'Einsatztabelle ;
- `materialPlanStatus` → `materialVerlauf` → **aperçu temps réel** (l. 3189) :
  même mot, même position, aux trois états d'un différentiel A→B→A′ ;
- `materialDokumentVerlauf` → **Verlauf** : dit désormais l'ISSUE
  (`Ausgabe fehlgeschlagen`, `abgelehnt`, `storniert`) au lieu de l'attente ;
- `abschlussAmpel` ← `materialOffen` ← `DRAUSSEN_STATUS(statut)` — **arête réelle
  mais NON PARCOURABLE aujourd'hui** : `App.jsx` l. 3222 ferme l'Ampel de clôture
  aux jours à venir (`if(!dd||dd>new Date())return null;`) et les **trois**
  positions de plan de la base sont futures (`17.02.2027`, `15.02.2027`,
  `19.08.2026`). Arête marquée **connue et non éprouvée** — condition de sortie
  écrite en RETEST-QUEUE, pas d'arête inventée pour faire propre.
- `matProblem` (l. 3187) : arête **inerte par construction** vis-à-vis de ce
  correctif — son filtre ne contient ni `Ausgabe in Prüfung` ni `bei Mitarbeiter`.
- `postfachMaterial` → volet `MATERIAL` du Postfach : **toujours non vu rempli**
  (ligne `P2` ouverte) — c'est le prochain curseur.

### n°259 (18.08) — le jour du plan atteint le dossier du chantier

- `b.days[tag].status` (fait : le jour a-t-il lieu) → `lib/woche.js#niemandVorOrt`
  → `material/logic.js#keinMaterialAusgang` → **cinq** lecteurs désormais :
  Wochenbilanz § 06 (`App.jsx` l. 4545), `stornoMaterial` (l. 1108), pré-saisie
  d'Ausgabe (Bloc 23), liste de pénurie (l. 1043) et — arête NEUVE —
  `dateien/logic.js#postfachMaterial` → volet `MATERIAL` du Postfach
  (`BaustellenPostfach.jsx` l. 724-733).
- `postfachMaterial` → volet `MATERIAL` : **vu rempli** le 18.08, sur deux
  dossiers, colonne par colonne. L'arête « toujours non vu rempli » est fermée.
- `postfachMaterial` ↔ `materialPlanStatus` : sur un jour NON annulé, le volet
  et l'Einsatztabelle citent la même valeur (mesuré : `im Lager`/`Lager`).
- **Arête connue et NON suivie ce tick** (ligne `P1` de la file) :
  `b.days[tag].status` → `projekte/logic.js` l. 175 → Ist du projet → candidat
  **Nachtrag facturable** → PDF client. Le test y est plus étroit
  (`=== "Storniert"`) que la règle de la maison : de l'argent en dépend.
- **Arête à établir** : `postfachBaustellen` (l. 113-123) décide quels Kästen
  ont un dossier ; deux Kästen porteurs de matériel n'en ont aucun (ligne `P2`).

### n°260 — l'arête d'argent qui manquait au graphe (établie le 18.08)

```
plan (b.mat + b.days[].status)
   └─ material/logic.js#keinMaterialAusgang → lib/woche.js#niemandVorOrt   [AUTORITÉ]
        ├─ App.jsx l. 4546  Wochenbilanz § 06 « MATERIAL IM EINSATZ »      (applique)
        ├─ material/logic.js#stornoMaterial, liste de pénurie l. 1043      (applique)
        ├─ dateien/logic.js#postfachMaterial  (n°259)                      (applique)
        └─ projekte/logic.js#projektIst → ist.material                     (n°260 : applique ENFIN)
                └─ #nachtragKandidaten  ref `mat:`/`matf:`
                        └─ repository#nachtragErfassen → state:nachtraege
                                └─ projekte/export.js#nachtragDokument → PDF CLIENT
```

- **Arête mesurée, pas supposée** : le même plan donne `Mg. 2` à la Wochenbilanz et
  donnait `7 Stück` au projet ; après le correctif les deux disent 2.
- **Nœud à retenir pour les prochains ticks** : un `Nachtrag` déjà `erfasst` GÈLE
  sa `ref` — `nachtragKandidaten` ne re-propose pas une ref déjà prise (l. 275-277).
  Toute contre-épreuve sur les candidats doit donc utiliser un **article vierge**,
  sinon l'absence de candidat ne prouve rien.
- **Reste ouvert (déjà en file)** : `lib/planNachricht.js` l. 70 ne lit AUCUN statut
  de jour (`P3`) ; `postfachBaustellen` décide seul quels Kästen ont un dossier (`P2`).

## n°261 — la portée d'un storno de position (nœud neuf)

- `material/logic.js#stornoReichweite` **(export neuf)** — autorité unique de la
  question « QUELLES remises ce storno va-t-il fermer ? ». Écrite une fois, lue
  DEUX fois par le même appelant : pour ANNONCER (boîte) et pour EXÉCUTER
  (boucle). Avant, la réponse n'existait qu'APRÈS la confirmation.
- Chemin mesuré : `offeneRueckgaben` (ligne agrégée `artikel|baustelle`) →
  `stornoReichweite` → `frage()` / `Bestaetigen.jsx` (`details`, `pre-line`) →
  `materialRepository.ausgabeStornieren` (une fois par remise) → `bewegungen`
  (`storniert` + `STORNO-RÜCKBUCHUNG`) → `artikelStand` → KPI · `ECHTZEIT` ·
  `RÜCKGABEN OFFEN` · Journal.
- Arête à connaître : `letzterEmpfaenger` alimente le `👤 zuletzt bei` de la
  ligne — donc **la ligne nomme UN porteur là où la commande en touche
  plusieurs**. C'est ce décalage qui rendait la portée invisible (et c'est le
  candidat `n°262`, déjà en file, pour `echtzeitUebersicht`).
- Consommateurs du libellé changé (`Ausgabe stornieren` → `Ganze Position
  stornieren`) : `MaterialVerfolgung.jsx` (Übersicht) seulement — le `↩ Storno`
  du Journal et le titre `A_STORNO_LANG` de son infobulle sont INCHANGÉS
  (vérifié à l'écran : la boîte du Journal dit toujours `Grund des Stornos?`).
- Preuves rendues STALE par ce changement : aucune — le magasin n'a pas bougé
  (mêmes effets avant/après, mesurés) ; seule l'annonce a changé.

## n°262 — le ciblage d'un document et le dossier qui l'ouvre

- `plan (statut du jour) → dateien/logic.js#tagStorniert → #zielBefund → BaustellenPostfach.jsx (panneau DOKUMENT HINZUFÜGEN) → addLn/addRechnung/addTankbeleg → ln/managementRepository#lnHochladen · ln/rechnungRepository#zeitraumZuordnen · kraftstoffRepository → coches `ln`/`re` du jour → volet LEISTUNGSNACHWEISE & RECHNUNG du dossier`
- `dateien/logic.js#tagStorniert → #postfachBaustellen → sélecteur 🗂 Baustelle du Postfach → tous les volets du dossier` (l'arête qui manquait : les deux lecteurs partagent désormais UNE définition).
- Arêtes établies par la mesure, pas par prudence : `legacy/App.jsx#dayActive` (grille) et `#dayLabels` (Einsatztabelle Material) lisent le même jour **sans** le statut — volontairement, ils AFFICHENT. Aucun des deux n'écrit une Zuordnung.
- Preuves rendues STALE par ce changement : les Zuordnungen RÉELLES du Postfach (LN/Rechnung/Tankbeleg) — enfilées en `P1` dans RETEST-QUEUE. Le reste du dossier ne bouge pas : `postfachBaustellen` rend exactement ce qu'il rendait (liste `KW 07` re-mesurée identique).

## n°264 — la répartition du matériel dehors par porteur

- `material/repository.js#bewegungBuchen (empfaenger) → state:material → logic.js#artikelStand.jeBaustelle → #echtzeitUebersicht (boucle « draußen », UNE ligne par porteur) → MaterialVerfolgung.jsx table ECHTZEIT-ÜBERSICHT + son filtre de statut`
- `même écriture → logic.js#meinMaterial → MaterialMaBereich.jsx « NOCH BEI MIR » + badge + MaSearch` — **l'autre bout de la charnière IDENTITY** : les deux lecteurs doivent dire le même nombre du même homme (mesuré : `6 · T12-C · seit 14.08` des deux côtés).
- `#ausgabeStornieren / #fehlschlagVerbuchen → drapeaux storniert/fehlgeschlagen → l'attribution par porteur les EXCLUT` (leurs Rückbuchungen portent le `wer` de l'opérateur : sans cette arête, un solde fantôme survit à l'annulation — mesuré en production).
- Arêtes voisines **relues et discriminées, pas supposées** : `#letzterEmpfaenger → RÜCKGABEN OFFEN` et `→ materialVorschlaege (carte 🤖)` affichent le dernier porteur **sous le libellé « zuletzt bei »** — ils nomment ce qu'ils montrent, donc hors famille. `#verfolgungKennzahlen` agrège par `offeneRueckgaben` (par Baustelle) et **ne bouge pas** avec la répartition : mesuré `2 · 2 · 9 · 0` puis `1 · 1 · 6 · 0`.
- **Arête MANQUANTE, nommée** : `MaterialWaechter → rueckgabeFaelligNotifikationen → notification « Rückgabe fällig »` ne lit PAS la vérité par porteur — un seul destinataire, la quantité de toute la position (candidat `n°265`, `P1` en file, injouable tant que `ÜBERFÄLLIG = 0`).
- Preuves rendues STALE par ce changement : aucune hors du module Material — `echtzeitUebersicht` n'a **qu'un** consommateur (`MaterialVerfolgung.jsx` l. 80, vérifié par recherche), et les témoins des n°258/n°261/n°263 ont été relus identiques sur le bundle neuf.


### n°265 (19.08) — l'arête manquante nommée au n°264 est POSÉE, et le nœud d'autorité extrait

- **Nœud neuf** `material/logic.js#traegerAnteile` — la répartition d'une position entre ses porteurs. Elle vivait **dans** `echtzeitUebersicht` (n°264) ; elle en sort et devient l'autorité.
  - `#traegerAnteile → #echtzeitUebersicht → MaterialVerfolgung.jsx` (l'aperçu, seul consommateur — re-vérifié)
  - `#traegerAnteile → MaterialWaechter.jsx → notifications/ereignisse.js#rueckgabeFaelligNotifikationen → notificationsRepository.sendeAlle → state:notifv2 → cloche de CHAQUE porteur`
  - amont : `materialRepository.bewegungBuchen` (écrit `empfaenger` **et** `empfaengerId`), `#ausgabeStornieren`/`#fehlschlagVerbuchen` (posent `storniert`/`fehlgeschlagen`, que la règle exclut)
- **Nœud neuf** `notifications/ereignisse.js#rueckgabeFaelligBasis` — la clé déterministe d'une position. Deux lecteurs : le producteur (pour composer `…:ma:<maId>` et `…:dispo`) et `MaterialWaechter` (pour **retirer** l'ancien `…:ma`, §11.1). Une seule fabrique de clé.
- **Arête retirée** : `MaterialWaechter → #letzterEmpfaenger`. `letzterEmpfaenger` garde ses deux consommateurs d'affichage (`RÜCKGABEN OFFEN` et la carte `🤖 Vorschläge`), qui écrivent « 👤 zuletzt bei » — ils nomment ce qu'ils montrent.
- **Preuves rendues STALE par ce changement, et leur sort** : `n°264` (`echtzeitUebersicht`) → **re-jouée dans le même tick** sur `index-DKoRjjLf.js` puis `index-B0HKIlEv.js`, deux lignes `1 · T14-MA-C` et `2 · T14-MA-B`, `1+2+2 = 5` → `FRESH`. Hors module : aucune — `rueckgabeFaelligNotifikationen` n'avait qu'un appelant (`MaterialWaechter`, recherche faite) et n'était couverte par AUCUN banc avant le `n265`.
- **Arête d'IMPACT encore ouverte, mesurée et inscrite en file** : `position rentrée → (rien) → la relance reste dans les trois cloches`. Le retour de l'événement n'a pas de nœud ; c'est la ligne `P2` de `RETEST-QUEUE`.

---

## `n°266` — LA SORTIE D UNE FAMILLE DE RELANCES : L ARETE QUI MANQUAIT

- **Arete OUVERTE au tick precedent, MAINTENANT FERMEE** : `position rentree → (rien) → la relance reste dans les trois cloches`. Le retour de l evenement a desormais son noeud : `material/logic.js#offeneRueckgaben` → `notifications/ereignisse.js#rueckgabeFaelligNotifikationen` (le SOLL) → `notifications/repository.js#raeumeAuf` → `#meldungenVomTyp` + `ereignisse.js#hinfaelligeMeldungIds` → `#zurueckziehenAlle` → cloche de chaque destinataire.
- **Noeud NEUF, partage par QUATRE emetteurs** : `notificationsRepository.raeumeAuf({praefix, typen, sollIds})`. Ses appelants : `MaterialWaechter` (`material-rg-faellig:`), `KraftstoffWaechter` (`ks-beleg-mahnung:`), `FuhrparkWaechter` (`fz-tuev:`), `AbwesenheitWaechter` (`au-fehlt:`). **Toute modification de ce noeud atteint les quatre familles de cloches** — c est le noeud le plus transversal cree depuis le `n°234`.
- **Regle pure adossee** : `ereignisse.js#hinfaelligeMeldungIds(liste, sollIds, {praefix, typen})`. Consommateurs : `raeumeAuf` seul (les sentinelles ne l appellent plus directement depuis le regroupement).
- **Arete de SECURITE, a ne jamais perdre de vue** : `source non chargee → SOLL vide → balayage total`. Elle n est PAS dans le code de la regle (qui ne peut pas distinguer les deux cas) mais dans le garde de CHAQUE appelant : `mat.laedt`/inventaire vide/personnel vide, `fp.fahrzeuge` vide, `lt.anfragen` vide, `antraege`/`mitarbeiter` vides. Un futur appelant qui oublierait ce garde effacerait les relances en cours de toute son entreprise. Banc `n266 ⑨` et `⑮`.
- **Preuves rendues STALE par ce changement, et leur sort** : `n°265` (les trois relances du meme producteur) → **re-jouee dans le meme tick** sur `index-BnEeSyBk.js` cote Disposition et T14-MA-B ; **il manque T14-MA-C** (file `P2`). Les familles `tankbeleg_mahnung`, `fz_tuev`, `au_fehlt` n ont **aucune** preuve ecran de leur sortie → file `P1`.
- **19.08 — `tankbeleg_mahnung` a MAINTENANT sa preuve ecran.** L arete complete, mesuree bout a bout : `kraftstoffRepository.belegEinreichen` (Beleg `fehlt → eingereicht`, Anfrage `angenommen → beleg_erhalten`) → montage du shell Dispo → `KraftstoffWaechter` → `belegFehlt` / `belegFehltSeitTagen` / `MAHN_STUFEN` (le SOLL) → `raeumeAuf({praefix:"ks-beleg-mahnung:", typen:["tankbeleg_mahnung"]})` → `hinfaelligeMeldungIds` → `zurueckziehenAlle` → `state:notifv2` → `NotificationBell(ma:<maId>)` section `INFOS`. Preuve : semis `P-N266K`, `INFOS` 2x → 1x, cloche 39 → 37, la soeur de meme prefixe et meme typ **survit**. **Restent sans preuve ecran : `fz_tuev` (② FuhrparkWaechter) et `au_fehlt` (③ AbwesenheitWaechter)** — file `P1` l. 93.
- **ARETE LATERALE ETABLIE PAR CE MEME GESTE, et elle porte de l argent** : `belegEinreichen` → `anfrage.status = "beleg_erhalten"` → `LeitstandAnfragen.jsx` l. 256 (`filter(status === "angenommen")`) → `kraftstoffPrognose` → chiffres `bisher diesen Monat` / `hochgerechnet auf den Monat`. Mesuree : l arrivee d un justificatif de 5,00 EUR fait tomber le total du mois de `15,98` a `10,98 EUR`. **Consommateur d un fait d ARGENT branche sur un statut de FILE D ATTENTE** — file `P1`. Tout futur changement du cycle de vie d une Anfrage atteint donc AUSSI ces deux chiffres.
- **ARETE `fz_tuev` FERMEE A L ECRAN (19.08, sentinelle ②)** : `fahrzeug.tuevBis` (autorite unique de l echeance) → `fuhrpark/logic.js#tuevMeldungStufen` (filtre `TUEV_STUFEN = [60,30,7]` sur `tage <= s` — une TÜV perimee franchit les TROIS etages) → `FuhrparkWaechter` (effet sur `[fp.fahrzeuge]`) → **deux branches** : `sendeAlle(lot)` pour l ENTREE, `raeumeAuf({praefix:"fz-tuev:", typen:["fz_tuev"], sollIds})` → `hinfaelligeMeldungIds` → `zurueckziehenAlle` pour la SORTIE → `state:notifv2` → `NotificationBell(dispo:fuhrpark)` **ET** `NotificationBell(dispo:chefin)`. Preuve : `2026-08-09 → 2027-06-30` fait tomber `12 → 9` et `29 → 26` **sans rechargement**, les 3 vehicules temoins gardent 3 messages chacun, `A′` rend `12 / 29`. **Reste sans preuve ecran : `au_fehlt` (③ AbwesenheitWaechter)** — file `P1` l. 93.
- **CONSOMMATEURS LATERAUX DU MEME FAIT, mesures dans le meme tick** : `fahrzeug.tuevBis` → `TÜV & Wartung ▸ TÜV FÄLLIG / DEMNÄCHST` (`(4) → (3)`), → `ALLE TÜV-TERMINE ▸ colonne ERINNERUNG` (`ABGELAUFEN → ✓ IN ORDNUNG`), → `Fahrzeugliste ▸ pastille TÜV-Ampel` (`abgelaufen` → vert), → **KPI du cockpit `⚠ TÜV fällig`** (`4 → 3`). Cinq surfaces, une seule autorite : tout changement de `tuevBis` ou de `tuevMeldungStufen` les atteint TOUTES.
- **ARETE `au_fehlt` FERMEE A L ECRAN (19.08, sentinelle ③) — ET AVEC ELLE LA LIGNE `P1` l. 93 TOUT ENTIERE.** `antrag.fileId` (autorite unique : la piece existe ou non) + `antrag.von` → `abwesenheit/logic.js#krankOhneAU` (filtre `typ === "krank" && status === "genehmigt" && !fileId`, age en jours entiers, `stufe` = le PLUS HAUT etage atteint de `AU_MAHN_STUFEN = [3,7,14]`) → `AbwesenheitWaechter` (effet sur `[aktiv, antraege, mitarbeiter]`) → **deux branches** : `sendeAlle(lot)` pour l ENTREE, `raeumeAuf({praefix:"au-fehlt:", typen:["au_fehlt"], sollIds})` → `hinfaelligeMeldungIds` → `zurueckziehenAlle` pour la SORTIE → `state:notifv2` → `NotificationBell(ma:<maId>)` **ET** `NotificationBell(dispo:verwaltung)` **ET** `NotificationBell(dispo:lohn)`. Preuve : le depot de l AU par `AbwesenheitenView#AuFehlt` fait tomber `81 → 79` / `24 → 23` / `12 → 11` / `39 → 38` **sans rechargement**, et la soeur de meme prefixe, meme typ et meme etage survit **aux trois adresses**. **Les quatre familles de `raeumeAuf` ont desormais leur preuve ecran** (`material-rg-faellig:`, `ks-beleg-mahnung:`, `fz-tuev:`, `au-fehlt:`).
- **CE QUE LA 3e SENTINELLE APPORTE ET QUE LES DEUX AUTRES N AVAIENT PAS** : ① et ② se declenchent au **montage** du shell Dispo ; ③ se declenche sur la **dependance `[antraege]`** de son effet — le retrait part donc dans le MEME rendu que le geste metier, sans rechargement ni changement d ecran. C est la forme la plus sure des quatre, et la reference a viser si un jour on cable un declencheur serveur.
- **SECONDE PORTE DE SORTIE, etablie a l ecran** : `antrag supprime → plus dans le soll → raeumeAuf le declare caduc`. La sortie d une relance `au_fehlt` a donc DEUX causes, pas une : la piece arrive, ou le dossier disparait. Mesure : semis efface → `state:notifv2` **354 = compte de depart**, 0 id `au-fehlt:`, cloches `77 / 22 / 10 / 37`.
- **NOEUDS NEUFS DANS LE GRAPHE (chemin de depot de l AU)** : `AbwesenheitenView#AuFehlt` → `lib/files.js#prepFile` → `#saveFile` (ecrit `file:<id>` **puis le relit**, garde du n°250 ; met a jour `state:fileindex`) → `abwesenheit/logic.js#auNachreichenFehler` (la garde metier) → `#mitAuNachgereicht` → `setAntraege` → `logEreignis(domaene:"antraege", aktion:"au_nachgereicht", dateien:[fileId])`. Tout changement de `saveFile` ou de `state:fileindex` atteint donc AUSSI ce chemin, et pas seulement les photos/Belege.
- **CONSOMMATEURS LATERAUX DU MEME FAIT, mesures dans le meme tick** : `antrag.fileId` → `Abwesenheiten ▸ 📎 KRANKMELDUNG OHNE AU-BESCHEINIGUNG` (le compte `(n)`), → `Anträge ▸ GENEHMIGT ▸ 📎 AU-Bescheinigung herunterladen` (la piece devient telechargeable), → les trois cloches ci-dessus. **NON atteint, et verifie a l ecran** : `Lohn-Monat` — un Krank `genehmigt` retrodate et une AU deposee ne bougent AUCUN euro (`Summe 3 · 19:00 · 88,00 €` avant, pendant, apres). L autorite de la paie ne lit pas `fileId` : c est voulu (Wortlaut — on rappelle, on ne retient pas).

## 19.08 · n°267 — l'arête « argent engagé du mois »

Arête établie par le code lu et par l'écran joué (chunk `index-L0XS2Cyp.js`) :

```
kraftstoffRepository.annehmen  ──> anfrage.status = "angenommen" + transaktion + beleg "fehlt"
kraftstoffRepository.belegEinreichen ──> anfrage.status = "beleg_erhalten"
kraftstoffRepository.belegPruefen    ──> anfrage.status = "abgeschlossen"
        |
        v
kraftstoffRepository.leitstand()  (modèle de lecture de l'écran)
        |
        v
logic.js#genehmigteDesMonats  ──lit──>  logic.js#GENEHMIGT_STATUS / #istGenehmigt
        |
        v
plausibilitaet.js#kraftstoffPrognose  ──>  #gruppierbar (volet Fahrgemeinschaft)
        |
        v
LeitstandAnfragen.jsx  ──>  .kf-zahlen : « bisher diesen Monat » · « hochgerechnet
                            auf den Monat » · « teuerstes Fahrzeug » · « mit
                            Fahrgemeinschaft vermeidbar »
```

**Ce que l'arête a appris** : les trois écritures de statut ci-dessus sont TOUTES des
étapes d'un même argent déjà sorti. Tout consommateur qui totalise du carburant doit
donc lire `istGenehmigt`, pas un statut isolé. C'est déjà le cas de
`genehmigteJeSchicht`, `wocheDynamisch`, `besondereFahrten`, `kraftstoffProBaustelle`,
`pauschalKraftstoff` et `rueckzahlungsFaelle` ; la prévision était la seule exception,
et elle est rentrée dans le rang.

**Nœuds atteints par le déploiement de ce tick** : `kraftstoff/logic.js` (ajout d'un
export, aucune fonction existante modifiée) et `LeitstandAnfragen.jsx` (une ligne de
filtre). Portée d'impact directe : le seul panneau de prévision. Portée indirecte :
le bundle entier, traitée par la ligne `P2` l.98 de la RETEST-QUEUE.

## 19.08 · n°268 — l'arête qui manquait : du geste à la sortie de l'avis

Établie par le code (chemins lus, pas supposés) et par la mesure d'écran du tick.

`materialRepository.bewegungBuchen({typ:"ausgabe"})` (l. 248) ─┐
`materialRepository.transferBuchen()` (l. 529) ───────────────┴→
  `ereignisse#materialAusgegebenNotif` → `notificationsRepository.sende`
  → `state:notifv2` → cloche `ma:<id>` → vue Mitarbeiter, onglet cloche
  → groupe « Material übernommen » (compté dans `ZU ERLEDIGEN`)

**L'arête qui n'existait pas** — et c'est tout le défaut :
  décharge (`ausgabeStornieren` · `bewegungBuchen({typ:"rueckgabe"})` ·
  `rueckgabeEntscheiden` · `uebergabeBestaetigen` · `transferBuchen`)
  ⇢ *(rien)* ⇢ l'avis
Relevé sur tout `src/` hors tests : **`material/repository.js` n'appelle
`zurueckziehen` NULLE PART**. Aucune des cinq portes de décharge ne parlait à
l'avis. C'est pourquoi la sortie est posée chez celui qui REPASSE, pas chez
celui qui agit.

**Arête neuve, posée par ce tick** :
  `material/logic.js#offeneRueckgaben` + `#traegerAnteile` (autorité « qui porte
  quoi », déjà celle du n°264 et du n°265)
  → `MaterialWaechter` (soll : position × personne encore porteuse)
  → `ereignisse#hinfaelligeUebernommenIds`
  → `notificationsRepository.meldungenVomTyp` / `#zurueckziehenAlle`
  → la cloche de chaque MA

**Seconde arête neuve, même motif** :
  `material/logic.js#artikelStand.imLager` (l'autorité que le producteur lit
  déjà avant d'alerter, `meldeNiedrigenBestand`)
  → `MaterialWaechter` (soll : articles sous leur `mindest`)
  → `notificationsRepository.raeumeAuf({praefix:"material-bestand:"})`
  → cloche `dispo:material` ; écran témoin : `Material ▸ Bestand & Radar`,
    colonnes `VERFÜGBAR` et `MINDEST`.

**PORTÉE D'IMPACT DIRECTE** : les cloches `ma:*` (groupe « Material übernommen »)
et `dispo:material` (groupe « Mindestbestand unterschritten »). Aucun écran de
matériel, aucun mouvement, aucun euro n'est touché — prouvé par `state:material`
v98 = v98 (STATE-DIFFS).
**PORTÉE INDIRECTE** : le bundle entier (`ereignisse.js` est lu par TOUTES les
familles de la cloche) — portée déjà tenue par la ligne `P2` l. 98 de la
RETEST-QUEUE, à re-cibler sur `index-rX2WSb4-.js`.

---

## n°270 — « CETTE SCHICHT A-T-ELLE LIEU ? » : LE FAIT, SES QUATRE DOCUMENTS, ET LA RÈGLE QUI LES GOUVERNE

Posé le 19.08 (RETEST `P3` l.81, commit `5a247d5`). Ce sous-graphe existait
déjà **à moitié** : les neuf consommateurs de `niemandVorOrt` étaient connus,
mais **aucune arête ne partait vers les documents remis au salarié**. C'est
exactement dans ce trou que le défaut vivait.

**FAIT D'AUTORITÉ** : « quelqu'un se rend-il sur le chantier ce jour-là ? »
**SOURCE UNIQUE** : `lib/woche.js#niemandVorOrt(dayStatus)` — vrai pour
`Storniert` et pour **tous** les `Ausfallschicht*`, y compris `bezahlt`.

**ÉCRITURE DU FAIT** : `Kasten du Wochenplan ▸ select.st-sel` (+ dialogue de
motif obligatoire) → `b.days[d].status` → `lib/woche.js#weekEinsaetze` pose
`e.status` **et** `e.wirk` sur chaque Einsatz.

**NE PAS CONFONDRE — deux règles voisines, deux questions différentes** :

* `lib/lohn.js#statusWirkung(...).zaehlt` → « **est-ce que ça compte** (paie,
  statistique) ? » — **VRAI** pour `Ausfallschicht bezahlt`.
* `lib/woche.js#niemandVorOrt(...)` → « **est-ce que quelqu'un y va** ? » —
  **VRAI** (personne) pour `Ausfallschicht bezahlt`.

Toute arête qui répond à la 2ᵉ question avec la 1ᵉ règle est un défaut de
famille (ii). C'est la signature à chercher lors d'un balayage.

**LES QUATRE DOCUMENTS QUI DISENT AU SALARIÉ « SOIS LÀ »** (arêtes neuves) :

| document | chemin | état |
|---|---|---|
| message du plan (WhatsApp / Mitteilung) | `WhatsAppExport` (`App.jsx` l. 4832) → `planNachricht#findetStatt` → `niemandVorOrt` | **réparé** `n°270` |
| fichier calendrier `.ics` | `buildICS` → `nextShifts` → `geplanteSchicht` (`zaehlt`) **puis** `niemandVorOrt` par événement | **réparé** `n°270` |
| Plan als PDF | `printEinsatzplan` (`App.jsx` l. 6619) imprime `D.status` sur le jour | sain |
| carte in-app du Mitarbeiter | `mcard` (`App.jsx` l. 8852) rend `wirk.label` dans une puce `wchip` | sain |

**CONSOMMATEURS AVAL DU MÊME MESSAGE** (à réveiller si `planNachricht` rebouge) :
`planNachrichtenAlle` (bouton « Alle Texte kopieren » + export `TXT`),
`planEmpfaenger` (liste des destinataires **et** cible de `📨 Plan an alle
senden`, qui écrit de vraies Mitteilungen), les compteurs `cnt` / `curCount` de
l'écran, et le lien `waLink(curTel, curMsg)`.

**PORTÉE INDIRECTE** : `findetStatt` est exportée et lue par `App.jsx` — une
seule fabrique pour le message ET pour les compteurs de l'écran (SINGLE_SOURCE).
Toute modification de `niemandVorOrt` touche donc désormais **onze** familles :
les neuf modules connus, plus le message et le calendrier.

---

## 19.08.2026 · `n°273` — L'AFFECTATION RECHNUNG → BAUSTELLE : UN CANAL, TROIS PORTES, UN JOURNAL

**ARÊTE ÉTABLIE À L'ÉCRAN (et qui corrige une arête supposée).** La file de
RETEST posait « Statistik et LN/Postfach sont deux autorités qui ne se parlent
pas ». **Faux, mesuré :**

```
[porte ① Statistik]  legacy/App.jsx#setKasten, #propagateNr  ─┐
[porte ② Postfach]   BaustellenPostfach#addRechnung          ─┼─► week.blocks[bi].rechnr
[porte ③ LN]         ln/hooks#rechnungBestaetigen,            │      (LE canal unique)
                     #rechnungZeitraumZuordnen, #rechnungAnrZuordnen ┘
                                                                   │
        ┌──────────────────────────────────────────────────────────┴──────────┐
        ▼                                                                     ▼
 lib/geld.js#rnOf  ── règle ① « greift IMMER » ──►  #alloc ──► erloes[einsatzId]
        │                                                            │
        │                                                            ├─► Statistik ▸ Kosten & Erlöse (carte Baustelle, Gewinn/Verlust)
        │                                                            ├─► Statistik ▸ Rentabilität je Baustelle
        │                                                            ├─► Defizit-Analyse · Gewinn-Cockpit
        │                                                            └─► #unmatched (l'alarme « bezahlt, aber keiner Baustelle zugeordnet »)
        ▼
 ln/rechnung.js#baustellenDerWoche → #rechnungAbgleich (l.134 : `if (o.rechnr)` → klasse `zugeordnet`)
                                                            └─► LN ▸ Rechnungen (ZUGEORDNET / OHNE RECHNUNG / bilanz)
```

**ARÊTE MANQUANTE — c'était le défaut.** La porte ① n'atteignait pas le second
canal, celui de l'AUDIT :

```
[porte ②] [porte ③] ──► ln/rechnungRepository#bestaetigen/#aufheben ──► state:rechnungzuordnung
                                                    └──► lib/verlauf#logEreignis ──► LN ▸ Verlauf « wer hat was getan »
[porte ①] ──────────────────── (RIEN) ────────────────────►
```

Depuis le `n°273`, la porte ① emprunte le même chemin via
`legacy/App.jsx#auditZuordnung`, appelée par `setKasten` **et** `propagateNr`.

**ARÊTE DE LECTURE, corrigée elle aussi.** `state:rechnungzuordnung` est indexé
par **Kasten** (`wtag|bi`), pas par numéro de facture. L'écran qui affiche la
provenance passe désormais par `lib/herkunft.js#herkunftFuerRechnung(rec, nr)`,
qui compare `rec.nr` au numéro affiché :

```
state:rechnungzuordnung[wtag|bi] ──► lib/herkunft#herkunftFuerRechnung(rec, nr)
                                          ├─ nr identique  → herkunftText(rec)  → « wilfried_r@yahoo.fr · 19.08.26 »
                                          ├─ nr différent  → { fremd: rec.nr }  → chip ⚠ « Protokoll nennt eine andere Rechnung: … »
                                          └─ rec.nr absent → herkunftText(rec)  (trace ancienne : on ne l'accuse pas)
                                          ▼
                                   BaustellenPostfach ▸ section RECHNUNG
```

**NŒUD NEUF EXPORTÉ** (à porter en ABDECKUNG au HANDOFF-1) :
`src/lib/herkunft.js#herkunftFuerRechnung` — appelé par
`modules/dateien/components/BaustellenPostfach.jsx`, prouvé par le banc
`n273` (UNIT ① à ⑥, KETTE ⑨ et ⑫), preuve écran indirecte (l'**absence** du chip
`⚠` après un changement de facture atteste que `rec.nr` a bien suivi).

**ARÊTE CONNUE ET LAISSÉE OUVERTE.** `App.jsx` l.3120 (case `rechnr` du
Wochenplan) écrit le même canal **sans** audit — c'est la porte de l'IMPORT
(`lib/excel.js` l.50 y écrit directement), décision motivée au ledger.

**CE QUE TOUCHE UNE MODIFICATION DE `blocks[bi].rechnr`** : les quatre écrans de
la Statistik, le LN (`rechnungAbgleich`, `bilanz`, compteur `OHNE RE`), le
Postfach (chip 🧾 + section RECHNUNG), le drapeau `days[d].re` (via `reSync` /
`zeitraumZuordnen`), et — depuis ce tick — le **Verlauf**. Sept familles.

---

## `n°274` — L'ARÊTE QUI MANQUAIT : `rechnr` écrit à la main → conflit inter-chantiers

Le tick précédent (`n°273`) avait établi le **canal** : `week.blocks[bi].rechnr`
est le champ que les trois portes écrivent et que `geld.js#rnOf` lit en règle ①.
Ce tick ajoute le **nœud de contrôle** qui manquait au bout de ce canal.

**NŒUDS NEUFS** (`lib/geld.js`) :
· `kaestenJeRechnungsNr(data)` — `nr → [{wi,bi,key,titel,tag}]`, la carte des
  Kästen portant explicitement une Nr ;
· `doppelteZuordnung(data, rechnreg)` — `nr → {nr, baustellen, kaesten}`, la
  même facture sur plusieurs **noms de chantier** distincts, hors Sammelrechnung ;
· `doppeltMitFuer(doppelt, nr, titel)` — les **autres** chantiers, nommés ;
· `istSammelZeile` — **déplacée ici** depuis `modules/ln/rechnung.js`, qui la
  ré-exporte : une seule définition pour deux consommateurs.

**ARÊTES NEUVES** :
`plan (blocks[].rechnr)` → `kaestenJeRechnungsNr` → `doppelteZuordnung`
  → `buildGeld.doppelt` → **carte *Kosten & Erlöse*** (`legacy/App.jsx`)
  → `rechnungAbgleich(week, rechnreg, zuordnung, data)` → `eintrag.doppeltMit`
    + `bilanz.doppelt` → **ligne `ZUGEORDNET`** (`RechnungAbgleich.jsx`)
  → **bloc `RECHNUNG`** (`BaustellenPostfach.jsx`)
`rechnreg.rows[].anr` → `istSammelZeile` → dispense du conflit (les deux
  consommateurs : `doppelteZuordnung` **et** `rechnungAbgleich#istMultiChantier`).

**ARÊTE DE PORTÉE, ET ELLE EST NOUVELLE** : `rechnungAbgleich` ne voyait
jusqu'ici que **sa** semaine. Le 4ᵉ argument `data` (fourni par
`modules/ln/hooks.js`) lui donne accès à **toutes** les semaines chargées — deux
personnes qui affectent la même facture ne travaillent pas forcément la même
semaine. Sans `data`, la fonction reste rétro-compatible et **n'invente rien**
(`doppeltMit = []`, `bilanz.doppelt = 0`) : prouvé au banc ⑨.

**CE QUE TOUCHE DÉSORMAIS UNE MODIFICATION DE `blocks[bi].rechnr`** : les quatre
écrans de la Statistik, le LN (`rechnungAbgleich`, `bilanz` — **`doppelt`
compris**, compteur `OHNE RE`), le Postfach (chip 🧾 + section RECHNUNG), le
drapeau `days[d].re`, le **Verlauf** (`n°273`) et — depuis ce tick — le **chip de
double affectation sur trois surfaces**. Huit familles.

**PREUVES `P1` À REVALIDER SI CE NŒUD CHANGE** : RETEST `P0` l.7 (`n°273`, même
canal), TEST 17 / TEST 48 (les deux chantiers témoins), et toute preuve citant
`ERLÖS DER PERIODE` ou `ZUGEORDNET (n)`. **Aucune n'est invalidée par ce tick** :
l'argent est identique au cent avant/après, mesuré à l'écran, et la classe métier
`zugeordnet` est inchangée — le correctif n'ajoute qu'une trace visible.

---

## 19.08 — arêtes établies par le RETEST `P2` (le férié du BÜRO)

**Toutes mesurées à l'écran ce tick, aucune inventée par prudence.**

`bueroRepository.eintragen` → `state:buero` → `bueroRepository.liste`
  → **(a)** `BueroTab#eintraege` (tableau des écritures du mois) ;
  → **(b)** `bueroLohnMonat` → `ventilation` (colonnes `BÜRO (h)` / `BÜRO (€)`) ;
  → **(c)** `NachweisTab#quellen.buero` → `nachweis.js#kategorienAusDaten`.
`bueroRepository.pruefen` → `geprueft` → **c'est LUI le déclencheur** : `kategorienAusDaten`
  ignore toute écriture sans `geprueft` (**mesuré au palier B0** : le Nachweis n'a pas bougé
  d'un chiffre entre la saisie et la validation).

`kategorienAusDaten#bueroImMonat` (> 0) **×** `einsatzTageVon` (le jour férié **absent** des
Einsätze) → journée `{ kuerzel:"Feiertag", stunden:8, **buero:true** }`
  → `NachweisTab#istBuero` → `bueroTage` → `nBuero` (`nachweisMonat`)
  → `lib/lohn.js#kategorienLohn` (`satz = sd.loehne[maId].std`, Grundlohn **nu**)
  → écran **Nachweis Büro** : `Feiertag 8 × 15,00 € = 120,00 €`.

**ARÊTE NÉGATIVE, tout aussi mesurée** (elle est la clause (b) du Wortlaut 152) :
`legacy/App.jsx` / `LohnBereich` **n'envoient jamais `buero`** en source à
`kategorienAusDaten` → `logic.js#berechneLohnMonat` (Lohn-Monat), `#maVerlauf`
(Mitarbeiter-Verlauf) et `nBaustelle` **ne peuvent pas** fabriquer de férié.
Vérifié à l'écran sur les trois : `165,00 €`, `ABW. BEZ. –`, détail à **une seule ligne**.

**NŒUDS NEUFS, ouverts par les deux défauts nommés ce tick :**
· `logic.js#lohnEinsatz` → `lib/lohn.js#lohnVoll(…, istRec)` → `state:ist` — **arête ABSENTE
  côté `nachweis.js#nachweisMonat`** (aucun paramètre `ist`). C'est `n°275` : la même Schicht
  vaut `88,00 €` à la paie et `165,00 €` au Stundenzettel.
· `NachweisTab#ohneEigenenSoll` → `nachweisMonat` (panneau) — **arête ABSENTE** vers
  `azkVormonatAuto` et `azkJournalFuer`, qui retombent alors sur `vertragMitVolumen`
  (le contrat de **chantier**). C'est la ligne `P1`.

**PREUVES TOUCHÉES.** Aucune preuve existante n'est invalidée par ce tick : rien n'a été
modifié dans le code, l'objet `P-*` a été retiré, et le sol est rendu à l'identique. En
revanche **`n°275` rend SUSPECTE toute preuve citant un montant du Nachweis Baustelle pour
une Schicht porteuse d'une Ist-Zeit** — à re-mesurer après correctif (TEST 45, TEST 49,
TEST 50, les 5 portes d'export, DATEV, Lohnabrechnung PDF).

---

## 19.08.2026 · `n°275` — LES HEURES QUI PAIENT : L'ARÊTE MANQUANTE, POSÉE

**LE NŒUD NEUF, ET IL EST UNIQUE.**
`lib/lohn.js#istEinsatz(e, istRec) → { e, ist }` — l'autorité de « quelles heures
comptent vraiment ». Elle n'est pas une invention : elle **extrait** la règle qui
vivait déjà, enfouie, dans le corps de `lohnVoll` — et c'est précisément parce
qu'elle y était enfouie qu'un seul consommateur en profitait.

```
state:ist  (Durchführung ▸ Präsenz-Kontrolle : « Ist von » / « Ist bis », st:"ok")
      │
      ├──► lib/lohn.js#istEinsatz  ◄── L'AUTORITÉ (neuve, une seule)
      │         │
      │         ├──► lib/lohn.js#lohnVoll ──► logic.js#lohnEinsatz
      │         │        │                         ├──► berechneLohnMonat ──► Lohn-Monat · CSV · DATEV · PDF · Excel
      │         │        │                         ├──► maVerlauf         ──► Mitarbeiter-Verlauf (périodes)
      │         │        │                         └──► maMonatDetail     ──► MONATS-DETAIL + ligne dépliée du Lohn-Monat
      │         │        └──► lib/geld.js#buildGeld (lohnBy, zuBy, netBy) ──► Statistik · Rentabilität
      │         │
      │         └──► nachweis.js#nachweisMonat   ◄── ARÊTE QUI N'EXISTAIT PAS (n°275)
      │                   ├──► zeilen[].von/bis/pause/std   ──► Nachweis (écran) · Vorlage · PDF d'un mois
      │                   ├──► zuschlagStunden(sd, eff, d)  ──► NZ / SZ / FZ du gabarit
      │                   ├──► lohnkosten.*                 ──► Lohnkosten-Gesamt
      │                   └──► azk / kontrollen             ──► panneau AZK + journal AZK
      │
      └──► nachweis.js#azkVormonatAuto · #azkJournalFuer · #nachweisReihe (param `ist` propagé)
```

**ARÊTES POSÉES CE TICK** (chacune établie par un chemin de code lu ET une mesure
d'écran, jamais par prudence) :

| de | vers | ce qui l'établit |
|---|---|---|
| `state:ist` | `nachweisMonat` | `LohnBereich` (prop `ist`) → `NachweisTab` → `nachweisMonat({ ist })` ; mesuré : `7,5 h · 165,00 €` → `4 h · 88,00 €` |
| `istEinsatz` | `zuschlagStunden` | la plage effective décide des fenêtres NZ/SZ/FZ ; prouvé au banc (dimanche `18:00–02:00` réel `18:00–22:00` → `NZ 0`, `SZ 4 h`) |
| `nachweisMonat` | `azk` + `azkJournalFuer` | `Iststunden 7,5 → 4`, `Abbau 72,5 → 76`, motif `« Ist 7,5 h »` → `« Ist 4 h »` — mesurés à l'écran |
| `lohnEinsatz.von/bis` | `lohnZeitraum` | nœud d'affichage neuf ; `MonatTab` l.465 et `VerlaufTab` l.723 ; mesuré `07:00-15:00 · 4:00` → `09:00-13:00 · 4:00` |
| `nachweisReihe` | `nachweisVerlaufPdfErzeugen` | arête **lue dans le code**, prouvée au **banc** — pas ouverte à l'écran (`doc.save()`), RÉSERVE écrite |

**ARÊTE EXPLICITEMENT NON POSÉE.** `lib/geld.js#alloc` répartit l'Erlös au prorata de
`e.net` — le PLAN — alors que `netBy[e.id]` (calculé deux lignes plus haut par
`lohnVoll`) porte le RÉEL. Ce n'est **pas** tranché ici : la clé de répartition
d'un chiffre d'affaires n'est pas la même question métier que les heures payées,
et le Wortlaut ne dit pas laquelle doit servir. **Consigné à DATA-LINEAGE, pas
corrigé en silence.**

**PREUVES QUE CE TICK REND À NOUVEAU VALIDES.** Le `n°275` avait rendu SUSPECTE
« toute preuve citant un montant du Nachweis Baustelle pour une Schicht porteuse
d'une Ist-Zeit ». La suspicion **tombe pour l'unique Schicht concernée en
production** (`T4-MA-STORNO · Do 20.08.26`), re-mesurée ici. Les autres preuves
citées (TEST 45, 49, 50, exports, DATEV, PDF) portaient sur `T14-MA-B` et
`T14-MA-C`, **dont aucune Schicht ne porte d'Ist-Zeit** (`Ist von`/`Ist bis`
vides, vérifié à l'écran ce tick) : elles restaient donc justes, et le sont
toujours. **Aucune n'est remise STALE.**

---

## `n°276` (19.08) — LE NŒUD `ohneEigenenSollFuer` ET LES TROIS PORTES D'UN MÊME DOCUMENT

**NŒUD NEUF** — `modules/lohn/nachweis.js#ohneEigenenSollFuer(bereich, sollStunden)`
« ce document a-t-il sa propre référence ? ». L'autorité UNIQUE de la décision du `n°63`.

**ARÊTES POSÉES** (chacune établie par un chemin de code lu **et** par une conséquence
mesurée à l'écran, jamais « au cas où ») :

| de | vers | établie par |
|---|---|---|
| `bkonfig[maId].stundenMonat` (Konditionen Büro) | `NachweisTab#bueroSollMonat` | lecture directe, l.97-101 |
| `NachweisTab#bueroSollMonat` | `ohneEigenenSollFuer` | l.172 (panneau) et l.102 → `sollAktiv` → l.126 / l.192 |
| `ohneEigenenSollFuer` | `nachweisMonat#vertrag` | l.191 : `+sollStunden > 0 ? {…} : ohneEigenenSoll ? null : vertragRoh` |
| `ohneEigenenSollFuer` | `azkVormonatAuto` → `nachweisMonat` | l.507 — **arête NEUVE, c'était le défaut** |
| `ohneEigenenSollFuer` | `azkJournalFuer` → `nachweisMonat` | l.591 — **arête NEUVE, c'était le défaut** |
| `nachweisMonat#azk` | panneau AZK (écran) | `AZK NEU 0` mesuré |
| `nachweisMonat#azk` | `nachweisVorlageDaten#azk` | cellules du gabarit imprimé (banc KETTE) |
| `azkVormonatAuto` | champ `AZK Vormonat (h)` (écran) | `input.value` **`-76` → `0`** mesuré en décembre |
| `azkJournalFuer` | tableau `AZK-Journal` (écran) | ligne `−76` **disparue**, phrase muette à la place |

**CE QUE LA TOPOLOGIE APPREND, ET QUI N'ÉTAIT PAS VISIBLE AVANT** : `nachweisMonat` n'a pas
un consommateur mais **TROIS**, et deux d'entre eux le rappellent en boucle pour d'AUTRES
mois (la chaîne remonte 12 mois, le journal en parcourt 13). Un paramètre oublié à ces
deux-là ne produit donc pas une erreur locale : il produit **un second compte parallèle**,
qui traverse le temps et ressort au panneau comme solde d'ouverture. C'est pourquoi le défaut
se voyait à deux endroits (le journal d'août ET le Vormonat de décembre) pour **une seule**
cause.

**ARÊTE EXPLICITEMENT NON POSÉE** : `ohneEigenenSollFuer` → `nachweisReihe`.
`nachweisReihe` ne reçoit ni `bereich` ni `sollStunden` — c'est une série de CHANTIER par
construction. L'arête serait fausse. Le vrai problème de `nachweisReihe` est ailleurs
(son `kategorienVon` n'est pas filtré, donc les jours Büro entrent dans son document) et
relève de la règle du `n°143` : **file `P1`**, pas une arête de ce nœud.

**PROPAGATION — CE QUI DEVIENT `STALE`** : aucune preuve existante n'est invalidée. Les
seules preuves citant un solde AZK du **document Büro** sont celles de ce tick. Les preuves
citant l'AZK du **chantier** (TEST 47, `n°227`, `n°228`) passent par la branche
`ohneEigenenSoll = false`, **inchangée** — et re-vérifiées à l'écran ici même
(`T4-MA-STORNO` chantier : `Soll 80 · Abbau 76 · NEU -76`, journal une ligne, identique).

---

## 19.08.2026 — `n°277` : LA RÉPARTITION `n°143`, ET LA SÉRIE QUI NE LA CONNAISSAIT PAS

**Nœud neuf** : `nachweis.js#nachweisAufteilung` — la coupe Büro / Baustelle d'un mois, avec
son prédicat `#istBueroKategorie`. Elle vivait jusqu'ici **en variables locales de
`NachweisTab.jsx`** : le graphe ne pouvait pas la voir, et c'est précisément pourquoi
personne n'a remarqué qu'un second consommateur (la série) ne la traversait pas.

| source | consommateur | ce qui l'établit |
|---|---|---|
| `kategorienAusDaten` (jours Büro validés + férié `buero:true` du `n°272`) | `nachweisAufteilung` | l'entrée unique de la coupe — même pont pour l'écran et pour la série |
| `nachweisAufteilung` | `NachweisTab#nBaustelle` / `#nBuero` | l.159 et l.167 — l'écran **lit** désormais l'autorité au lieu de la recalculer |
| `nachweisAufteilung` | `nachweisReihe` | **arête NEUVE — c'était le défaut** : la série n'avait aucun chemin vers la coupe |
| `nachweisReihe` | `nachweisMonat` × **2 par mois** (`baustelle`, `buero`) | une page par document, chacune avec ses sources |
| `nachweisReihe` | `azkVormonatAuto` × **2 par mois** (`bereich` + `sollStunden`) | **arête NEUVE** : deux chaînes AZK au lieu d'une |
| `bkonfig[maId].stundenMonat` → `LohnBereich#pdf()` | `nachweisReihe#bueroSoll` | **arête NEUVE** : le Büro-Soll atteint enfin la série (`konfigListe()`) |
| `bueroRepository.liste()` (mois des jours Büro) | `LohnBereich#pdf()#monate` | **arête NEUVE** : l'union des mois — un mois de bureau seul a un Nachweis |
| `nachweisReihe#bereich` | `nachweisPdf#verlaufSeiten` | la marque `· Baustelle` / `· Büro` du titre |
| `verlaufSeiten` | `nachweisVerlaufPdfErzeugen` → **le fichier PDF** | 5 pages relues à `pdfjs` en production |

**CE QUE LA TOPOLOGIE APPREND.** `nachweisMonat` avait déjà **trois** consommateurs sur
l'écran (`n°276`) ; il en a **deux de plus** par mois dans la série, et ceux-là n'étaient
reliés à **aucune** des deux décisions déjà nommées (`ohneEigenenSollFuer`, la coupe `n°143`).
La leçon est structurelle : **une décision qui n'est pas un nœud du graphe ne peut pas être
tracée jusqu'à ses consommateurs** — elle n'a pas d'arêtes, donc le balayage de famille ne la
suit pas. C'est exactement pourquoi le `n°276` a pu corriger trois portes et en laisser une
quatrième ouverte : la quatrième dépendait d'une décision qui n'existait pas encore comme
nœud. Sortir la coupe de l'écran ne rend pas seulement le code plus propre — cela rend
l'oubli **visible**.

**ARÊTE DE 19.08 (matin) DÉSORMAIS RÉSOLUE** : « `ohneEigenenSollFuer` → `nachweisReihe` :
explicitement NON posée, la série est une série de CHANTIER par construction ». Le constat
était juste sur le fait et faux sur la cause : la série n'était de chantier que **par
omission**. L'arête est aujourd'hui posée — `nachweisReihe` transmet `bereich` et
`sollStunden` à `nachweisMonat` **et** à `azkVormonatAuto`, pour chacune de ses deux pages.

## 19.08 · `n°278` — arêtes NEUVES (la quatrième porte)

`BstManuell#add` (geste écran) → `fin.rechnungen` (écriture) → `buildGeld#alloc`
→ `G.erloes` → **carte *Kosten & Erlöse*** (`500,00 €`, `GEWINN 412,00 €`).
`BstManuell#add` → `propagateNr` → **`lib/geld.js#kaestenFuerZeitraum`** (NŒUD
NEUF, autorité unique) → `updateWeek` → `blocks[bi].rechnr` → `geld.js#rnOf`.
`propagateNr` → `auditZuordnung(…,{betrag})` → `rechnungRepository.bestaetigen`
→ `state:rechnungzuordnung` **+** `logEreignis` → **Verlauf** (une ligne, une
seule) et → `herkunftFuerRechnung` → **Baustellen-Postfach**.
`BstManuell#add` → `auditManuell` (NŒUD NEUF) → **même journal**, seulement
quand `propagateNr` n'a rien écrit (pas de numéro / aucun Kasten libre).
`BstManuell#×` → `auditManuellWeg` (NŒUD NEUF) → `aufheben` **si la trace parle
de CETTE facture**, sinon `logEreignis` seul — l'audit d'une autre facture
n'est jamais détruit.
`fin.rechnungen` → **`lib/geld.js#manuelleRechnungenFuer`** (NŒUD NEUF) →
**Baustellen-Postfach ▸ RECHNUNG** (l'arête qui MANQUAIT : le Postfach ne lisait
que `rechnreg.rows`).
`setFin` → `queryClient.invalidateQueries(["fin"])` → la requête `["fin","raw"]`
du Postfach (arête exigée par le banc `interaktion.invalidation-clefs`).

**ARÊTE QUI N'EXISTE TOUJOURS PAS, nommée** : `LN ▸ Rechnungen` ne lit pas
`fin.rechnungen` — il ne connaît que le Rechnungsausgang importé. Une recette
manuelle y reste donc « OHNE RECHNUNG IM REGISTER ». Vrai par construction (le
LN rapproche des factures du **registre**), mais non prouvé comme voulu :
inscrit en RETEST `P2`.

## 19.08 · `n°278` — INVARIANTS touchés

**MONEY** : 500,00 € entrés puis retirés ; la carte et le Postfach affichent le
**même** euro (`500,00 €`) ; sol rendu à `0,00 € ERLÖS DER PERIODE` /
`VERLUST -88,00 €`. Aucun euro perdu, inventé ni compté deux fois.
**SINGLE_SOURCE** : deux autorités neuves (`kaestenFuerZeitraum`,
`manuelleRechnungenFuer`) remplacent deux règles recopiées ; la borne de période
n'a plus qu'une maison (`lib/dates.js#tagStart`/`#tagEnde`).
**STATUS** : le `RE ✓` du Postfach ne peut plus apparaître seul — la facture qui
le justifie est nommée sur la même page.

## 19.08 · `n°278` — EVENT → EFFECT (famille iii)

geste **« speichern ✓ » de la voie Manuell** → `BstManuell#add` → écriture
`state:finanzen` **+** `blocks[bi].rechnr` **+** `state:rechnungzuordnung` **+**
`state:eventlog` → consommateurs : carte *Kosten & Erlöse*, Baustellen-Postfach,
Verlauf. **AVANT** : les trois dernières écritures n'avaient **aucun
déclencheur** dès que `propagateNr` ne trouvait pas de cible — la fonction était
juste, personne ne l'appelait au moment où le fait arrivait.
geste **« × » (retrait)** → `auditManuellWeg` → `aufheben` **ou** `logEreignis` →
Verlauf. **AVANT** : aucun déclencheur du tout.

## n°279 — l'arête qui manquait au TROISIÈME écran (19.08, worker 37)

`fin.rechnungen` → **`lib/geld.js#manuelleRechnungenFuer`** (autorité posée au
`n°278`) → **`modules/ln/rechnung.js#rechnungAbgleich`** (`fin` en 5ᵉ argument,
NŒUD NEUF sur cette arête) → `zugeordnetListe` → **LN ▸ Rechnungen ▸ bloc
`ZUGEORDNET`**. **AVANT** : `rechnungAbgleich` ne lisait `betrag` que dans
`regByNr` (Rechnungsausgang importé) ; l'arête n'existait pas, et l'écran
affichait un numéro sans argent.

`state:finanzen` → `useQuery(["fin","raw"])` — **la MÊME clé de cache que
`BaustellenPostfach`**. C'est une arête de CACHE autant que de données : les
deux écrans ne peuvent plus lire deux vérités, et l'invalidation de `["fin"]`
après une saisie les rafraîchit tous les deux.

`e.betrag` + `e.imRegister` + `e.manuellErfasst` → `RechnungAbgleich.jsx` (bloc
`ZUGEORDNET`) → la ligne rendue = **montant → écart → auteur**.

**Arêtes NON créées, nommées plutôt que tues** (balayage de famille, deux
consommateurs qui ne connaissent QUE `rechnreg.rows`) : `lib/globalSuche.js`
(l. 93) → loupe globale ; `lib/export/datev.js#rechnungenZuBuchungen` ←
`StatistikBereich#datevBuchungen` → CSV DATEV. Les deux sont en file RETEST
(`P2` et `P1`), pas corrigés à l'aveugle.

**Preuves invalidées par ce changement** : aucune. `rechnungAbgleich` gagne un
5ᵉ paramètre **optionnel** — l'appel à 4 arguments reste debout (banc ⑥) — et
la voie du registre est inchangée au centime (banc ②, plus la carte et le
Postfach rejoués à l'écran sans régression).

---

## `n°280` — ARÊTES NEUVES : LE CANAL MANUEL ATTEINT LA COMPTABILITÉ (20.08.2026)

**Nœuds neufs**
- `lib/geld.js#registerNummern` — autorité « numéros vivants du registre »,
  extraite de la boucle de `buildGeld`.
- `lib/export/datev.js#manuelleRechnungenZuBuchungen` — le 4ᵉ canal
  d'écritures.
- `lib/export/datev.js#buchungsstapelSaetze` — la **composition** des canaux,
  sortie du JSX pour devenir une surface testable.

**Arêtes établies par le code et prouvées à l'écran**
- `porte « 2 · Manuell » (BstManuell)` → `state:finanzen.rechnungen` →
  `datev.js#manuelleRechnungenZuBuchungen` → `#buchungsstapelSaetze` →
  `#datevBuchungenCsv` → **fichier `DATEV_Buchungen_2026-08.csv`** remis au
  Steuerberater. *(Mesurée : 13 → 14 écritures, 5 871,98 → 7 106,54 €.)*
- `state:rechnreg.rows` → `geld.js#registerNummern` → **deux** consommateurs :
  `geld.js#buildGeld` (écran) **et**
  `datev.js#manuelleRechnungenZuBuchungen` (fichier). *(Mesurée : chip `2167`
  visible à l'écran, absent du fichier.)*
- `modules/statistik/logic.js#rentabilitaetJeBaustelle` → la table qui
  **porte** le bouton d'export ; l'euro qu'elle affiche et celui du fichier
  sont désormais le même (banc ⑨ + mesure `ERLÖS 1234,56 €` / ligne CSV
  `1234,56`).

**Arêtes RETIRÉES**
- `StatistikBereich#datevBuchungen` n'assemble plus les canaux en ligne : le
  JSX appelle `buchungsstapelSaetze`. Toute arête « JSX → `rechnungenZuBuchungen`
  / `kostenZuBuchungen` » passe désormais par ce nœud.

**Preuves invalidées par ce changement** : **aucune, et c'est mesuré, pas
supposé.** `buildGeld` produit exactement le même ensemble `usedNr` qu'avant
(la fonction extraite applique le même test `isRegStorno` que la boucle) — la
carte, le Postfach et le module LN ont été rejoués à l'écran dans les quatre
états du différentiel sans un centime d'écart, et le CSV `A′` est revenu à
l'octet du CSV `A`. Les autres canaux du stapel (`rechnungenZuBuchungen`,
`kostenZuBuchungen` ×2) sont inchangés : leurs 13 lignes sortent identiques,
même ordre.

**Consommateur encore aveugle à `fin.rechnungen`** : `lib/globalSuche.js`
(l. 93) → loupe globale — file RETEST `P2`, toujours ouverte.

---

## `n°281` — LA LOUPE ENTRE DANS LE GRAPHE (20.08.2026)

**Arêtes NOUVELLES, établies par le code ET par l'écran :**

`fin.rechnungen[]` (porte « 2 · Manuell » de `Kosten & Erlöse`, écrivain
`App.jsx#BstManuell.add` → `setFin` → `state:finanzen`)
→ `legacy/App.jsx` l.1560 (`fin={props.fin}`)
→ `components/GlobalSearch.jsx` (prop `fin`, dépendance du `useMemo`)
→ `lib/globalSuche.js#sucheAlles`
→ résultat `🧾 Nr. … · chantier · A-Nr. · euro · bezahlt/offen`
→ vue `finanzen` (repli `ln`), verrou `allow`.

`geld.js#registerNummern` → `lib/globalSuche.js#sucheAlles` : **arête
d'AUTORITÉ, pas de recopie.** La loupe devient le **troisième** consommateur de
la règle « numéro vivant du registre », après `buildGeld` (l'écran) et
`export/datev.js#manuelleRechnungenZuBuchungen` (le fichier). Prouvé à l'écran
par le différentiel `B′` : deux puces, un seul résultat, `ERLÖS` immobile.

`week.blocks[bi].rechnr` → `sucheAlles` (foin des Baustellen) → résultat
`🛠 <chantier>` : **balayage de famille**. L'A-Nummer du même bloc était déjà
une arête ; le numéro de facture du **même** bloc n'en était pas une.

**Preuves invalidées par ce changement : aucune.** `sucheAlles` ne perd aucun
canal — le témoin `2167` du registre rend la **même ligne au caractère près**
avant et après — et `geld.js` n'est pas modifié : les quatre états du
différentiel ont rejoué la carte sans un centime d'écart (`A′` identique à `A`).

**ARÊTE SUSPECTE, NOMMÉE PLUTÔT QUE TUE** (mesure du même tick, non prouvée) :
`App.jsx#BstManuell.add` → `propagateNr` **n===0** → `auditManuell` (promesse)
→ ? → `state:finanzen` **sans** la dernière écriture. Une saisie manuelle
présente à l'écran plus d'une minute a disparu seule et n'a pas survécu au
rechargement. File RETEST `P0` NEUVE — le différentiel décidera si l'arête
existe.

---

## 20.08 · `n°282` — DES NŒUDS SONT **RETIRÉS** DU GRAPHE, pas déplacés

La rétractation du `n°229` supprime des arêtes au lieu d'en ajouter. Écrit ici
pour que personne ne les recherche plus tard comme si elles s'étaient perdues.

**Arêtes MORTES** (la fonction source n'existe plus) :

- `ma.ueberzeit` → `vertrag.js#ueberzeitRegel` → `lohn.js#ueberzeitZuschlagFuer` → `nachweis.js#nachweisMonat` → `lohnkosten.zuschlaege.uez` → **Stundenzettel** ;
- ⋯ → `logic.js#berechneLohnMonat` → `A.zuschlaege["Überzeit (ÜZ)"]` → **Lohn-Monat**, **CSV**, **DATEV** (`#datevZeilen`, Lohnart 81xx), **PDF**, **Excel** ;
- ⋯ → `logic.js#maVerlauf` → `g.zuschlaege["Überzeit (ÜZ)"]` → **Mitarbeiter-Verlauf** ;
- `ma.ueberzeit` → `nachweis.js` `ist: Math.min(azkIstStunden, vertrag.stunden)` → **panneau AZK** (l'excédent n'atteignait pas le compte) ;
- `legacy/App.jsx#LohnSaetze` colonne `ÜZ` → `setMa(id,{ueberzeit})` → `journal("ueberzeit-regel geaendert")` → **Verlauf** (la **huitième** porte du `n°134` : elle passe à **sept**).

**Arête qui reste, et qui est désormais la SEULE** :

`heures payées du mois` → `vertrag.js#azkMonat` (**aucun Mitarbeiter en
entrée** — donc aucun réglage ne peut la dévier) → `azk.aufbau` →
`azk.neu` → `nachweis.js#azkVormonatAuto` → **Vormonat du mois suivant** →
`azkMonat` du mois suivant → **Stundenzettel** + `#azkJournalFuer` → **journal AZK**.

Mesuré aux deux bouts le 20.08 : `NEU(2026-08) = −76` et
`Vormonat(2026-12) = −76`, lu à `input.value` d'un champ `AUTOMATISCH`.

**Nœud résiduel SANS producteur** (à ne pas confondre avec une arête vivante) :
`sd.nachweisSaetze.uez` → `nachweis.js#nachweisSaetze` → `lohnkosten.zuschlaege.uez.prozent`
→ colonne `ÜZ` du Stundenzettel/CSV/PDF. Le **taux** voyage encore ; les
**heures** valent `0` partout et pour toujours (aucune ligne n'écrit `z.uez`,
et `zuschlagBasis.uez` n'est jamais alimenté). Retirer la colonne toucherait le
document remis au Steuerberater : **`Q2` de `FRAGEN-LE PROPRIÉTAIRE.md`, GELÉ.**

## `n°283` — LA RÉPONSE QUI REVIENT APRÈS LA SAISIE (20.08)

Arête établie par le code ET par la mesure (sonde posée sur le pont réel
`window.storage.get`/`set`, versions du magasin LUES) :

`App.jsx#refresh` (cycle 15 s + écho temps réel)
  → `lib/storage.js#sGet("state:finanzen")` — **aller-retour réseau**
  → `lade(...)` → `setFinS` → **`fin` de React** (l'état que l'écran affiche)
  → `FinanzenView#F = normFin(fin)`
  → **deux consommateurs simultanés** :
      ① `lib/geld.js#buildGeld` → `erloes` → carte « ERLÖS DER PERIODE », GEWINN/VERLUST ;
      ② `App.jsx#BstManuell` prop `F` → `add()` → `neu=[...F.rechnungen,x]` → `setFin` → `sSet`.

Ce que l'arête ② rend visible et qui n'était écrit nulle part : **l'écran et
l'écrivain lisent le MÊME objet**. Un `F` périmé n'est donc pas un défaut
d'affichage — c'est la liste que la prochaine écriture renverra au serveur.

Nœuds rendus STALE par le correctif : aucun proof antérieur ne dépendait de
`lade` (aucune preuve écran n'avait jamais mesuré le cycle lui-même) ; en
revanche **toute clé passant par `lade` change de garde** — les 20 `state:*`
listées dans `refresh` + `plan:week:<tag>`. Le RETEST minimal est écrit à la
file (`P1` NEUVE, propagation distante).

Arête voisine NON entamée, vérifiée : `versionen` (le compare-and-swap de
`lib/storage.js`) est toujours rafraîchi par `sGet`, y compris quand la réponse
est refusée. Une réponse périmée peut donc encore rétrograder la version lue —
mais l'écriture suivante part alors en **collision**, et la collision, elle,
**parle** (`KOLLISION_MELDUNG` + `invalidateQueries`). Aucun silence de ce
côté : c'est écrit ici pour que personne ne le redécouvre comme un défaut.

---

## ARÊTES RE-PARCOURUES ET NOUVELLES — RETEST `P1` l.129 (TEST 48 · cumuls) · 2026-08-20

**Re-parcourues à l'écran** (elles portaient la preuve rendue STALE par le
`n°282`, elles sont de nouveau `FRESH`) :

    app:stammdaten.zuschlaege.regeln  (réglet « Zuschläge & Feiertage »)
      → nachweis.js#saetzeAus        → nachweis.js#nachweisMonat
      → nachweis.js#zuschlagStunden  → lib/lohn.js#zuschlaegeFuer
      → lib/lohn.js#geldLinie        → lohnkosten.zuschlaege[nz|sz|fz]
                                     → lohnkosten.stdUndZulagen → #gesamt
                                     → ÉCRAN « Stundenzettel »

    Stundenlöhne (Grundlohn €/h)     → nachweis.js#rateFor / logic.js#lohnEinsatz
      → logic.js#berechneLohnMonat   → A.zuschlaege
          ├→ ÉCRAN Lohn-Monat (module) et écran legacy (Brutto/Auszahlung)
          ├→ logic.js#maVerlauf      → ÉCRAN Mitarbeiter-Verlauf + détail
          ├→ logic.js#csvMonat       → FICHIER Josan_Lohn_<mois>.csv
          └→ logic.js#datevZeilen    → FICHIER Josan_DATEV_Lohn_<mois>.csv
      → lib/lohn.js#einsatzAnzeigeTotal → ÉCRAN, total d'une ligne d'Einsatz

**Arête NEUVE, établie par la mesure — et c'est une arête MANQUANTE :**

    app:stammdaten.zuschlaege.regeln[i]  ──✗──>  numéro de Lohnart DATEV

Il n'y a **pas** d'arête. `logic.js#datevZeilen` n'a aucun lien avec l'identité
de la règle : il compte (`laNext = 8100`) dans l'ordre où les Zuschläge
apparaissent dans CET export. Conséquence mesurée : désactiver la règle
`Nachtzuschlag` déplace `Sonntagszuschlag` de `8101` à `8100`. À comparer avec
l'arête **saine** juste à côté :

    KATEGORIE_LOHNART {up:1001, krank:1002, urlaub:1003, feiertag:1004}
      → logic.js#datevZeilen  → FICHIER   (table de constantes, aucune dérive)

**Nœuds atteints par une réponse à `Q3`** (à rejouer quand elle sera tranchée) :
`logic.js#datevZeilen`, `logic.js#csvDatev`, l'export DATEV legacy qui « écrit
les MÊMES numéros », et le réglet `Zuschläge & Feiertage` si un numéro y devient
saisissable. **Aucun euro n'est sur ce chemin** — c'est pourquoi la ligne est
`P1` (identité au fichier comptable) et non `P0`.

**Ce que le tick N'A PAS invalidé** : aucune preuve n'est rendue STALE, aucune
ligne de code n'a été touchée. Les deux perturbations de réglage (férié
temporaire, case `AKTIV`) ont été rendues et relues après rechargement complet.

---

## 20.08.2026 — RETEST `P1` l.132 · ARÊTES ÉTABLIES PAR LA MESURE (pas par prudence)

Chaque arête ci-dessous a été **traversée à l'écran** ce tick. Aucune n'est
ajoutée « pour être sûr ».

```
[autre appareil] UPDATE app_state(key)
   → supabase.js#storage.subscribe        (postgres_changes)
   → App.jsx#planifie                     (debounce 180 ms)  ── ET ── App.jsx l.695 (filet 15 s)
   → App.jsx#refresh(change)
        ├── branche  plan:week:<tag>
        │      → App.jsx#inTipparbeit  ← lib/storage.js#kuerzlichGeschrieben
        │      → data/repositories/planung.js#kv.readWeek  ← planungBackend() ≠ "tables"
        │      → lib/storage.js#sGet  →  lib/woche.js#unpackWeek
        │      → lib/storage.js#antwortAnwenden ← #seitherGeschrieben ← LETZTE_LOKALE_SCHREIBUNG (écrit par #sSet SEUL)
        │      → setData(weeks[i] = w)   → WochenboardGrid  → ÉCRAN Wochenplan (.wm-card)
        └── lade(k, setter, fb)          [les 20 clés state:*]
               → même couple de gardes
               → setter(...)
                   ├── setMsgsS      → ÉCRAN Mitteilungen  → App.jsx l.5255-5257 (auto-lecture) → #setMsgs → sSet(state:msgs)   ⟲ RÉACTION
                   └── setIstS       → LohnBereich → lib/lohn.js#lohnVoll ← sd.pausenregel, sd.loehne
                                                   → modules/lohn/logic.js#berechneLohnMonat → ÉCRAN Lohn-Monat (€)
   → App.jsx l.692 queryClient.invalidateQueries()   → tous les repositories recalculent
```

**ARÊTE NÉGATIVE, ÉTABLIE ELLE AUSSI** (elle vaut autant qu'une positive) :
`window.storage.set` **n'a pas d'arête** vers `LETZTE_LOKALE_SCHREIBUNG` — seul
`sSet` l'écrit (`lib/storage.js` l.166). C'est ce qui rend les deux gardes du
`n°283` structurellement aveugles au distant, et c'est ce que la sonde exploite
pour fabriquer « un autre appareil » sans second navigateur.

**NŒUD DE CONFIGURATION MESURÉ** : `planungBackend()` retourne `kv` ou `dual`
(jamais `tables`) — `localStorage["v2:read_from"]` est **absent** en production
au 20.08. La branche `plan:week:` lit donc bien le KV, et la preuve porte sur
l'architecture COURANTE. Quand la **phase M** basculera `planung` sur `tables`,
`readWeekTables` prendra la tête de ce chemin : **cette preuve devra être
rejouée** — arête inscrite ici pour que le worker de la phase M la trouve.

**CE QUE LE TICK N'INVALIDE PAS** : aucune ligne de code touchée, aucune preuve
rendue `STALE`. Les trois clés écrites sont rendues dans le tick, deux d'entre
elles vérifiées octet pour octet au serveur.

---

## NŒUD D'INSTRUMENT — `vite.config.js#test` (20.08, `n°285`)

Ce nœud n'est **pas** dans le graphe du produit : rien de ce qu'il touche
n'atteint un écran. Il est inscrit ici parce qu'il commande **la fiabilité de
toute preuve de banc**, donc la valeur de tout ce que le graphe raconte.

```
MACHINE  os.cpus() = 16 · os.totalmem() = 7,21 Go
   │  (plus de CPU que de Go — fait disponible, lu par PERSONNE avant le n°285)
   ▼
vite.config.js#test.maxWorkers = 4          ← n°285 (avant : absent)
   │
   ├── coureur vitest — taille du pool de processus
   │        │  mesuré : pool libre = 15 procs → mémoire libre plancher 0,033 Go
   │        │           pool borné = 4  procs → plancher 0,224 Go
   │        ▼
   │   PRESSION MÉMOIRE  ──→  latence de TOUTE E/S des workers
   │        │                 (lecture d'arbre : 46 ms au repos → 20 956 ms affamé)
   │        ▼
   │   EXPIRATIONS DE DÉLAI  ──→  rouges dont la victime est tirée au sort
   │        │                     (n163, n170, planung, cloche ⑦, stammdaten…)
   │        ▼
   │   VERDICT DE DÉPLOIEMENT  ──→  toute preuve de banc de la campagne
   │
   └── vite.config.js#test.testTimeout/hookTimeout = 20000   ← n°271
            (nécessaire, INSUFFISANT : deux morts à 32,9 s et 28,4 s SOUS 20 s)
```

**ARÊTE NÉGATIVE, ÉTABLIE PAR LA MESURE** : `vite.config.js#test` **n'a aucune
arête vers le build**. `npm run build` après le `n°285` produit
`index-B2n9kXbV.js`, **identique** au chunk déployé. C'est cette arête absente
qui autorise à corriger sans déployer pendant le gel `Q4` — et elle est
**mesurée**, pas supposée.

**ARÊTE VERS LES PREUVES** : ce nœud ne rend **aucune** preuve `STALE`. Il ne
change pas ce que les bancs affirment, seulement s'ils ont le temps de
l'affirmer. Une correction d'instrument ne réécrit pas un verdict — mais un
instrument qui ment invalide tout ce qu'il a mesuré, ce que la ligne `P3` neuve
surveille désormais.

---

## 20.08 · `n°286` — `lib/format.js` devient un nœud du module LN

**NŒUD NEUF** : `lib/format.js#euroOderStrich` — l'autorité de format « euro au
cent, ou tiret si aucun montant n'est connu ». Bâtie **sur** `#euro` (`n°90`).

**ARÊTES CRÉÉES** (établies par le code, chacune citée) :

- `lib/format.js#euroOderStrich` → `modules/ln/components/RechnungAbgleich.jsx#eur`
  → lignes `Vorschlag` (l.306), `ZUGEORDNET` (l.376), listes du Rechnungsausgang
  (l.153, l.176) → écran **`LN ▸ Rechnungen`** ;
- `lib/format.js#euroOderStrich` → `modules/ln/components/LnManagementView.jsx#eur`
  (l.1048, l.1099) **et** la ligne Tankbeleg l.848 → écran **`LN ▸ Tankbelege`**
  et l'entête des cartes Beleg ;
- `lib/format.js#euro` → `modules/datencenter/logic.js` (nom du document
  `Tankbeleg …`) → écran **Datencenter** et la loupe qui cherche par nom.

**ARÊTES AMONT DÉJÀ ÉTABLIES, DÉSORMAIS TRAVERSÉES DE BOUT EN BOUT** :
`lib/geld.js#manuelleRechnungenFuer` → `modules/ln/rechnung.js#rechnungAbgleich`
→ `e.betrag` → `#eur` → écran. Et `state:rechnreg.rows[].eingNetto` →
`rechnungAbgleich` → `e.betrag` → `#eur` → écran : c'est **cette** branche qui
porte les 310 factures réelles à centimes.

**PREUVES ATTEINTES PAR CE CHANGEMENT — et leur état.** Le correctif touche
**l'affichage** de montants déjà prouvés justes ; il ne change aucun calcul.

- `n°279` (ligne `ZUGEORDNET` du LN) : son banc ⑪ **recopiait** l'ancien arrondi
  dans son attendu → corrigé dans **ce** commit pour lire la même autorité que
  l'écran. Sa preuve écran (250,00 €, sans centimes) reste **valide** : elle ne
  dépendait pas des centimes.
- `n°281` (la loupe) et `n°278` / `n°274` (carte, Postfach) : **non touchés** —
  ils lisent `BaustellenPostfach#eur` / `geld.js`, hors du chemin modifié.
- **AUCUNE preuve ne devient `STALE`** tant que le correctif n'est **pas
  déployé** : la production exécute toujours l'ancien code. L'arête vers les
  preuves ne s'ouvrira qu'au déploiement — et c'est **alors** que la re-mesure
  écran de la ligne `P3` l.131 devra être jouée.

**ARÊTE VERS LE GARDE** : `src/lib/__tests__/n286…#⑬` observe **tout** `src/`
(`.js` **et** `.jsx`, hors `__tests__`). Tout fichier de production est donc
désormais un consommateur de cette règle — c'est le complément exact de
`n91-euro-in-den-texten#①`, qui ne voyait ni la concaténation ni les `.jsx`.

---

## TEST 60 · 20.08 — L'ÉTIQUETTE PHYSIQUE, ET LES TROIS PORTES QUI LA LISENT

Arêtes établies **en jouant** (chaque arête est citée par son chemin de code
ET par le geste d'écran qui l'a traversée), pas ajoutées par précaution.

**LA FABRIQUE DE L'ÉTIQUETTE**
`material/logic.js#matArtikelCode` (6 derniers alphanumériques de l'id)
→ `#qrEinheiten` (numéros d'unité : `qrAnzahl` par article, sinon le switch
   de catégorie × `bestand`)
→ `MaterialVerfolgung.jsx#etikettenDrucken` (assemble `code` = code court
   + `-NNN`, `value` = `lib/qr.js#matDeepLink`)
→ `components/QrCode.jsx#druckeQrEtiketten` (fenêtre d'impression)
→ **ÉCRAN** : « 📦 Artikel ▸ 🖨 Etiketten drucken » — 17 étiquettes mesurées
  le 20.08, et « 🖨 N Etiketten auf einmal drucken (Nr. 1–N) » par article.

**LES TROIS PORTES QUI RELISENT CE QUE LA FABRIQUE A ÉCRIT** — et elles ne
parlaient pas la même langue (`n°287`) :

| porte | code lu | grammaire | écran |
|---|---|---|---|
| ① appareil photo natif | `?mat=<id>[&unit=N]` | `App.jsx` l. 1311 → `matDeepId` → `MaterialVerfolgung` l. 223 `inventar.find(x => x.id === openId)` — **id EXACT** | ouvre le sheet, ou « Artikel nicht gefunden (QR veraltet? ) » |
| ② caméra intégrée (BarcodeDetector) | la même valeur QR | `MaterialScan.jsx#treffer` → `logic.js#scanArtikel` | idem, + anti-rebond 5 s |
| ③ **saisie manuelle** (repli iPhone) | le **code lisible** sous le QR | `MaterialScan.jsx#treffer` → `scanArtikel` | c'est ICI que `M-MAGNET` ouvrait le mauvais article et que `M-XXXXXX-001` n'ouvrait rien |

**NŒUDS NEUFS** (correctif `n°287`) :
- `material/logic.js#matCodeMehrdeutig` — consommateurs : `MaterialVerfolgung`
  (chip « ⚠ Code nicht eindeutig » sur la carte article) ;
- `material/logic.js#matCodeKollisionen` — consommateur : le banc `n287`
  (aucun écran ne l'appelle encore : à surveiller, une règle sans porte est
  ce que le `n°263` a puni) ;
- `#scanArtikel` gagne le champ `mehrdeutig` — consommateurs :
  `MaterialScan.jsx#treffer` (refus nommé) et `#scanArtikelId`
  (`src/modules/material/index.js` l. 20 le ré-exporte : toute porte future
  passe par lui et hérite du refus).

**ARÊTE VERS LE SOL DE PRODUCTION** : `MATERIAL_STAMMDATEN` (`logic.js` l. 66-93)
est un **nœud amont** de chaque code d'étiquette. Deux de ses lignes,
`std-fa-magnet` et `std-gleismagnet`, produisent le même code — donc **toute**
installation hérite de la collision. Le repository ensemence ces Stammdaten
(`repository.js` l. 69-80) : le magasin réel est traversé par le banc KETTE.

**ARÊTE ÉCRAN → INVARIANT** : la porte d'unité
(`logic.js#einheitFehler` ← `repository.js#bewegungBuchen`) garde l'invariant
MATERIAL. Elle est **atteinte**, mais **seulement au moment de l'écriture** :
`MaterialAktionSheet.jsx` ne l'importe pas. Arête MANQUANTE, nommée `n°288`,
et écrite ici comme manquante — pas comblée par optimisme.

**ARÊTE POSÉE le 20.08 — correctif `n°288`.** L'arête manquante ci-dessus
**existe désormais dans le code**, et elle est **double** :

```
material/logic.js#einheitFehler
   ├─► MaterialAktionSheet.jsx  (écran Lager)
   │      ├─ einheitAusgabeFehler   → bouton « ➡ Materialausgabe starten »
   │      │                          + ausgabeWarnung (devant la porte d'article)
   │      │                          + bouton « ✓ Ausgabe verbindlich buchen »
   │      ├─ einheitRueckgabeFehler → bouton « ↩ Zurücknehmen »
   │      │                          + rueckgabeWarnung → « ✓ Zurücknehmen »
   │      └─ einheitSperre          → ligne « 🚫 <motif> » AVANT le formulaire
   ├─► MaterialMaBereich.jsx    (écran Mitarbeiter)
   │      ├─ einheitNehmenFehler  → kannNehmen  (ex-`einheitDraussen`)
   │      └─ einheitZurueckFehler → motif du cas MIROIR, qui n'était pas nommé
   └─► repository.js#bewegungBuchen (l. 213) — inchangé
```

**Nœud RETIRÉ d'un consommateur** : `MaterialMaBereich.jsx` n'importe plus
`einheitDraussen` (il passe par `einheitFehler`). `#einheitDraussen` et
`#einheitSaldo` restent exportés et consommés par `#einheitFehler` et les
bancs — **aucune ligne d'ABDECKUNG ne se vide**.

**DETTE DE PREUVE OUVERTE PAR CETTE ARÊTE** : au déploiement, les clauses ②
et ④ du TEST 60 deviennent `STALE` (la porte QR de ② a été jouée sur l'ancien
écran) et doivent être rejouées — inscrit à la `RETEST-QUEUE`.

---

## n°289 — LA PORTE D'IMPRESSION DES ÉTIQUETTES (20.08)

**Nœuds NEUFS**

* `material/logic.js#etikettenAnzahl` — la règle : combien d'étiquettes une
  sélection produit vraiment. Bâtie sur `#qrEinheiten`, autorité inchangée.
* `components/QrCode.jsx#etikettenFehler` — le juge de la planche, **unique**
  pour tous les appelants.

**Arêtes établies par le code lu et par l'écran joué**

```
mat.qrEinzelKategorien (réglage) + artikel.bestand/qrAnzahl
  -> material/logic.js#qrEinheiten
  -> material/logic.js#etikettenAnzahl
  -> MaterialVerfolgung#druckEtiketten      (bouton groupé : disabled + compte + motif)
  -> MaterialVerfolgung (carte article)     (bouton unitaire : disabled + motif)
  -> MaterialVerfolgung#etikettenListe
  -> components/QrCode.jsx#etikettenFehler
  -> components/QrCode.jsx#druckeQrEtiketten
  -> fenêtre d'impression (.etikett × N)  |  MOTIF rendu -> toast de l'écran
```

**Quatre consommateurs de la porte, tous relisant désormais son motif** :
`MaterialVerfolgung.jsx` · `MaterialAktionSheet.jsx` ·
`FuhrparkBereich.jsx` l. 721 · l. 844.

**Arête NON créée, et pourquoi** : `fzDeepLink` → `druckeQrEtiketten` reste
inchangée côté Fuhrpark (item écrit en dur, **vérifié à l'écran** : 1 étiquette
sur les deux écrans). Aucun nœud Fuhrpark ne devient `STALE`.

**DETTE DE PREUVE OUVERTE PAR CES ARÊTES** : au déploiement, la clause ⑤ du
TEST 60 devient `STALE` (elle a été jouée sur l'écran d'avant) et doit être
rejouée — inscrit à la `RETEST-QUEUE`, ligne `P3` l.137.

---

## Arêtes établies par le TEST 61 (mesurées, pas supposées) · 20.08.2026

```
MaterialVerfolgung.jsx#transferFormular
  -> hooks.js#transferBuchen -> repository.js#transferBuchen
      -> bewegungen[rueckgabe(source)] + bewegungen[ausgabe(cible, depot)]  (meme transferId)
      -> logEreignis(material/transfer)            -> ecran « Journal » (Material-QR)
      -> materialAusgegebenNotif(empfaengerId)     -> cloche du Mitarbeiter
  -> logic.js#artikelStand.jeBaustelle             -> KPI + « RUECKGABEN OFFEN » + ECHTZEIT
MaterialMaBereich.jsx -> hooks.js#uebergabeBestaetigen -> repository.js#uebergabeBestaetigen
      -> bewegung.empfangBestaetigt = true
      -> ECHTZEIT-UEBERSICHT : UNTERWEGS -> ZUGEWIESEN
      -> Journal : l'action « Nicht angekommen » disparait

logic.js#seitFuerMenge            (NOEUF, n290 - autorite unique du fait « depuis quand »)
  -> logic.js#offeneRueckgaben.seit -> MaterialVerfolgung.jsx l.653
                                    -> BaustellenPostfach.jsx l.813
                                    -> legacy/App.jsx l.3159, l.6508
  -> logic.js#meinMaterial.seit     -> MaterialMaBereich.jsx l.225
  -> ET la CLE DE TRI de offeneRueckgaben (l'ordre que le Lager voit)

legacy/App.jsx#MaViewSwitch (l.1277-1285) -> setViewAsMa -> MA(viewAs)
  -> MaterialMaBereich ATTEIGNABLE sans compte Mitarbeiter   (leve la reserve (r))
```

**Conséquence de dette** : au déploiement du `n°290`, toute preuve écran citant
un `seit` de position devient **STALE** (cinq écrans ci-dessus) ; la ligne `P2`
de la RETEST-QUEUE porte la re-mesure minimale.

---

## `n°292` — LE NUMÉRO DE LOHNART D'UN ZUSCHLAG (nœud neuf, 20.08.2026)

Arête établie par le code lu ET par l'écran joué, pas par prudence :

```
règle de Zuschlag (state:stammdaten → zuschlaege.regeln[].lohnart)
   └─ écrivains : LohnBereich.jsx#KonditionenTab (setRegel, champ saisissable)
                  legacy/App.jsx#ZuschlagConfig (upd / add / del)
                  lib/lohn.js#mitFestenLohnarten  ← GÈLE avant toute écriture
   └─ normalisation : lib/lohn.js#normSd → lohnartFuerRegel
   └─ moteur   : lib/lohn.js#zuschlaegeFuer      (pose lohnart sur CHAQUE ligne)
   └─ agrégat  : modules/lohn/logic.js#berechneLohnMonat  (A.zuschlaege[].lohnart)
                 modules/lohn/logic.js#maVerlauf          (g.zuschlaege[].lohnart)
                 legacy/App.jsx (rows useMemo)            (A.zuschlaege[].lohnart)
   └─ consommateurs (les DEUX portes DATEV) :
        modules/lohn/logic.js#datevZeilen → #csvDatev → Josan_DATEV_Lohn_<mois>.csv
        legacy/App.jsx#datev              → Josan_DATEV_Lohn-Grundlage_<mois>.csv
   └─ écrans   : réglet Konditionen (colonne Lohnart, saisissable + chip de collision)
                 écran legacy « Zuschläge & Feiertage » (colonne Lohnart)
                 Verlauf (« zuschlag-regel geaendert · feld: DATEV-Lohnart »)
   └─ unités   : RETEST P1 l.7 · RETEST P1 l.131 · TEST 48 (cumuls) · banc n292
```

**ARÊTE SUPPRIMÉE** : `datevZeilen` → `laNext/laFor` et `legacy#datev` →
`laNext/laFor`. Le numéro ne dépend plus de l'ordre d'apparition dans un export,
donc **le contenu d'un mois n'est plus une entrée du numéro de Lohnart**.

**CONSÉQUENCE DE DETTE — bornée, et dite.** Le nœud touche `lib/lohn.js`
(`zuschlaegeFuer`, `normSd`) et `modules/lohn/logic.js` (`berechneLohnMonat`,
`maVerlauf`, `datevZeilen`), que beaucoup de preuves traversent. **Aucune de
ces preuves n'est invalidée** : les euros, les heures et les Lohnarten
constantes (`1000`, `1001..1004`, `1010/1011`, `2000`) sont **inchangés** — la
seule valeur qui change est le numéro d'une ligne de Zuschlag, et il ne changeait
que par accident. Vérifié à l'écran ce tick : Lohn-Monat août 2026 rendu
identique au centime (`88,00 € · – · 88,00 € · −6,98 € · 81,02 €`), suite
complète `8412/8412`. **Aucune ligne `STALE` n'est donc ouverte par ce tick.**

---

## 20.08.2026 — arêtes établies par la re-mesure du `n°288`

Toutes citées par le chemin de code parcouru et par l'écran, aucune supposée.

`material/logic.js#einheitFehler`
  → **écriture** `repository.js#bewegungBuchen` (le refus d'origine, décision 08.08)
  → **écran Lager** `MaterialAktionSheet.jsx` l. 49-55 (`einheitAusgabeFehler`,
    `einheitRueckgabeFehler`, `einheitSperre`) → l. 162 (motif nommé) et
    l. 164-167 (`disabled` des DEUX boutons d'entrée) → **prouvé à l'écran**
  → **écran Mitarbeiter** `MaterialMaBereich.jsx` l. 321-325 (`kannNehmen`,
    `kannZurueck`) → l. 375-388 (motif + `disabled`) → **prouvé à l'écran**
  → **consommateur du même texte** : trois surfaces, **une seule chaîne**
    (aucune copie du refus dans un écran — vérifié au dépôt et à l'écran).

`MaterialScan.jsx#treffer` → `onErkannt(artikelId, einheitNr)` →
`MaterialMaBereich` ouvre le sheet **avec** le numéro d'unité : c'est **cette
arête** qui rend la porte du Mitarbeiter atteignable sans caméra (code tapé à
la main), et donc mesurable par un worker.

**ARÊTE MANQUANTE, ET C'EST LE `n°293`** :
`repository.js#bewegungBuchen({typ:"rueckgabe", einheitNr})` (booké **côté
Lager**, `wer` = opérateur)
  → `state:material.bewegungen`
  → **`logic.js#meinMaterial`** — l'`einheitNr` **n'est pas lu** ; le nettage
    est `artikelId|baustelle` et le plafond de réconciliation (l. 1334-1344)
    est article-level
  → `MaterialMaBereich` (`NOCH BEI MIR`, KPI, badge de l'onglet)
  → **l'effet n'arrive pas**. Consommateurs à instruire au tick du `n°293`
    (héritent peut-être de la même cécité, **à vérifier, pas à supposer**) :
    `#offeneRueckgabeMenge`, `#traegerAnteile`, la relance
    `material_rueckgabe_faellig`, la survie de l'avis `material_ausgegeben`.

**Lignes `STALE` ouvertes par ce tick : aucune.** Le `n°288` ne change aucun
calcul — il ferme des portes et nomme des refus ; les stocks, les euros et les
heures sont inchangés (mesuré aux trois temps du différentiel).

---

## RETEST `P1` l.141 — arêtes CONFIRMÉES À L'ÉCRAN par la re-mesure du `n°291` (20.08)

Aucune arête neuve : celles-ci existaient dans le graphe depuis le tick du
`n°291`, **posées sur lecture de code**. Elles sont désormais **mesurées en
production** sur `index-CsxoSj3H.js` — c'est ce que ce bloc ajoute.

```
MaterialMaBereich.jsx ▸ "✗ Ablehnen"  (motif VIDE)
  → garde l. 209  if(!clean(d.notiz)) → toast("…— Pflicht.","err") ; return
  → ⊥ AUCUNE écriture, AUCUNE fenêtre           [MESURÉ : 1 toast err, 0 .modal]

MaterialMaBereich.jsx ▸ "✗ Ablehnen"  (motif RENSEIGNÉ)
  → frage("Material wirklich KOMPLETT ablehnen?")            [MESURÉ : .modal]
  → mat.uebergabeBestaetigen(b.id, maName, {annahme:"abgelehnt", notiz})
  → repository.js l. 338-339  (verrou serveur — l'autorité)
  → state:material.bewegungen
      ├→ écriture d'origine MARQUÉE annahme:"abgelehnt"      [section (1) → 0]
      └→ mouvement quelle:"annahme_abgelehnt", menge = ce qui REVIENT
  → logic.js#artikelStand      → Material ▸ 📦 Artikel        [4 im Lager · 6 draußen]
  → logic.js#artikelStand      → QR-Verfolgung ▸ Übersicht    [T12-A = 0 · 6 MENGE DRAUSSEN]
  → logic.js#meinMaterial      → MaterialMaBereich            [1 offene Position]
  → materialMelden → ereignisse.js#materialUebergabeAnnahmeNotif
  → notificationsRepository (an:"dispo:material", prioritaet:"wichtig")
  → cloche du profil Materialwirtschaft ▸ ZU ERLEDIGEN        [2 zurück ins Lager + Grund]
```

**Arête de contraste, mesurée dans la même cloche** :
`annahme:"voll"` → `materialUebergabeAnnahmeNotif` → **INFOS**, texte
**sans** « zurück ins Lager ». Le déclencheur discrimine les deux issues.

**Arête d'entrée, mesurée aussi** (elle a servi à poser le terrain) :
```
MaterialAktionSheet.jsx ▸ ÜBERGABEART = "depot"
  → garde  disabled: !foto   (photo de l'Ablageort obligatoire)   [MESURÉ]
  → repository.js#bewegungBuchen({typ:"ausgabe", uebergabeArt:"depot"})
  → MaterialMaBereich l. 117 (uebergaben)
  → section "ÜBERGABE AM EINSATZORT BESTÄTIGEN (1)"
```

**Lignes `STALE` ouvertes par ce tick : aucune.** Aucun code n'a été modifié —
une re-mesure ne déplace aucun nœud. Les stocks, les euros et les heures sont
inchangés (différentiel fermé aux trois temps).

---

## 20.08.2026 · `n°293` — LE REGISTRE DE L'UNITÉ DEVIENT UN NŒUD, ET TROIS LECTEURS S'Y BRANCHENT

**Nœud neuf (autorité)** :
```
material/logic.js#einheitSaldo      (existait, lu par le seul einheitFehler)
  → #einheitTraeger   [NEUF]   la derniere Ausgabe de l'unite (bornable a un ts)
  → #einheitHalter    [NEUF]   le porteur actuel, null si l'unite est rentree
```

**Arêtes câblées ce tick** (chacune mesurée à l'écran, pas déduite) :
```
repository.js#bewegungBuchen({typ:"rueckgabe", einheitNr})   [ECRIVAIN]
  → #einheitHalter
      → #meinMaterial
          → MaterialMaBereich.jsx   NOCH BEI MIR + KPI        [MESURE 11:49]
          → legacy/App.jsx#maMatOffen  badge d'onglet          [MESURE 11:49]
          → repository.js#rueckgabeEinreichen  (garde)         [BANC ⑫]
      → #meinVerlauf
          → MaterialMaBereich.jsx   MEIN VERLAUF 19 → 20       [MESURE 11:49]
  → #einheitTraeger
      → #traegerAnteile
          → #echtzeitUebersicht → MaterialVerfolgung.jsx       [MESURE 11:50]
          → MaterialWaechter.jsx#traegerVon
              → ereignisse.js#rueckgabeFaelligNotifikationen   [BANC ⑬ ⑭]
              → ereignisse.js#hinfaelligeUebernommenIds        [BANC ⑮]
```

**Arête EXAMINÉE ET ÉCARTÉE** (elle n'existe pas, on l'a vérifiée) :
`#offeneRueckgabeMenge` ne lit pas `bewegungen` — il part de `rueckgaben`.
Aucune dépendance au registre de l'unité, aucune ligne `STALE` de ce côté.

**Arête MESURÉE ET LAISSÉE OUVERTE** (`n°294`) :
```
#letzterEmpfaenger   (ignore les rueckgaben par construction)
  → MaterialVerfolgung.jsx l. 641-642, 654
      → puce « 👤 zuletzt bei … »
      → maByName(empf) → le contact que le bloc propose d'ecrire
```

**LIGNES `STALE` OUVERTES PAR CE TICK.** `material/logic.js` a changé, donc tout
`PASS` dont la preuve traverse `meinMaterial`, `traegerAnteile` ou `meinVerlauf`
est à re-examiner. Traversée faite : les preuves concernées sont celles des
`n°157`, `n°264`, `n°265`, `n°268`, `n°288`, `n°290`, `n°291` — **toutes
re-jouées au banc ce tick** (suite complète 8427/8427, dont leurs bancs
d'origine) **et deux d'entre elles re-jouées à l'écran** (la carte du MA, le
`seit` d'Alex à 07:45 = territoire du `n°290`). **Aucune ligne `STALE` ne reste
ouverte** : l'ancien comportement n'est modifié QUE là où un `einheitNr` est
porté par le mouvement — un dépôt sans numéro suit exactement le chemin d'avant
(banc ⑨, non-régression `n°157`).


---

## Arêtes CONFIRMÉES À L'ÉCRAN par la re-mesure du `n°290` — 20.08.2026

Ces arêtes n'étaient jusqu'ici établies que par la lecture du code et le banc.
Le différentiel A → B → A′ les a **traversées en production**, valeurs citées :

```
material/repository.js#transferBuchen
  └─ écrit UNE SORTIE NEUVE sur la Baustelle d'arrivée + décharge la Baustelle de départ
     └─> material/logic.js#artikelStand ........ (quantité dehors par Baustelle)
     └─> material/logic.js#seitFuerMenge ....... AUTORITÉ du fait « seit »
          ├─> #offeneRueckgaben
          │     ├─> MaterialVerfolgung.jsx l.653 ......... RÜCKGABEN OFFEN ....... ✔ écran
          │     ├─> legacy/App.jsx l.3159 ............... chip Wochenplan (title) ✔ écran
          │     ├─> legacy/App.jsx l.6248 → l.6508 ...... RÜCKGABE-RADAR ......... ✔ écran (vide, filtre ueberfaellig)
          │     └─> BaustellenPostfach.jsx l.813 ........ MATERIAL VOR ORT ....... ✔ écran (sur T12-B)
          └─> #meinMaterial
                └─> MaterialMaBereich.jsx l.225 ......... NOCH BEI MIR ........... ✔ écran (avec l'heure)
     └─> material/logic.js#verfolgungKennzahlen ......... KPI Material-QR ........ ✔ écran
```

**Arête de tri, mesurée séparément** : `#offeneRueckgaben` l.1105 utilise le
`seit` comme **clé de tri** de sa propre liste — donc `seitFuerMenge` commande
l'**ordre** de la réclamation, pas seulement son libellé. Prouvé à l'état B :
`T12-C` (08:24) rendu **avant** `T12-B` (12:26).

**Arête NÉGATIVE, également mesurée** (pour ne pas élargir l'impact à tort) :
`#offeneRueckgabeMenge` n'hérite pas de ce fait (il lit `rueckgaben`, jamais les
sorties) ; le champ `👤 zuletzt bei` vient de `#letzterEmpfaenger` et **non** de
`seitFuerMenge` — il a d'ailleurs bougé pendant ce tick (`T4-MA-STORNO` →
`Alex Nguefack`) sans que la date en dépende. C'est le `n°294`, ouvert.

**Écran non atteignable, et pourquoi** : `BaustellenPostfach` n'expose que les
Baustellen **non stornierte** de chaque semaine dans son sélecteur ; `T12-C` et
`T12-A` sont `STORNIERT` en KW 07, donc leur Postfach n'existe pas. L'arête a
été traversée sur `T12-B`, qui porte la même position pendant l'état B.



## `n°294` — 20.08 : le cinquième lecteur est retiré du graphe

**ARÊTES SUPPRIMÉES** (la fonction n'existe plus, et rien ne l'appelle) :

    #letzterEmpfaenger → MaterialVerfolgung ▸ RÜCKGABEN OFFEN ▸ 👤 zuletzt bei
    #letzterEmpfaenger → MaterialVerfolgung ▸ maByName → ContactActions
    #letzterEmpfaenger → materialVorschlaege ▸ rueckgabe_faellig.empfaenger
    #letzterEmpfaenger → MaterialVorschlaege ▸ carte 🤖 ▸ 👤 Zuletzt bei / contact

**ARÊTES NEUVES** — le fait « qui porte quoi sur cette position » n'a plus
qu'une source, et elle en compte désormais **quatre** consommateurs :

    #traegerAnteile → #positionsTraeger → MaterialVerfolgung ▸ RÜCKGABEN OFFEN ▸ 👤 noch bei <nom> · <part>
                                        → MaterialVerfolgung ▸ ContactActions PAR PORTEUR (+ chip 📵 nommé)
                                        → #materialVorschlaege ▸ {traeger, ohneTraeger, empfaenger}
                                        → MaterialVorschlaege ▸ carte 🤖 ▸ 👤 Noch bei + contact par porteur   [RESERVE écran]
    #traegerAnteile → #echtzeitUebersicht ▸ une ligne par porteur                                              (n°264)
    #traegerAnteile → rueckgabeFaelligNotifikationen ▸ une relance par porteur                                 (n°265)

**CITATION DES CHEMINS** (aucune arête supposée) : `positionsTraeger` appelle
`traegerAnteile` (`logic.js`, une ligne) ; `MaterialVerfolgung.jsx` l. 641-648
et 686-702 lisent `positionsTraeger` puis `maByName` par porteur ;
`materialVorschlaege` l. 1296-1302 pose `traeger`/`ohneTraeger` sur le
Vorschlag ; `MaterialVorschlaege.jsx` l. 73 et 97-102 les lisent. Vérifié à
l'écran le 20.08 : la répartition de la puce (`1` / `5`) est **identique** à
celle de `ECHTZEIT-ÜBERSICHT`, deux consommateurs, une source.

**ARÊTE CONNUE ET NON RÉSOLUE, NOMMÉE ICI** :

    #meinMaterial → Mitarbeiter-Ansicht ▸ NOCH BEI MIR ▸ « 6 Teile bei dir »
    #traegerAnteile → Material-QR ▸ RÜCKGABEN OFFEN ▸ « Alex Nguefack · 5 »

Les deux nœuds répondent, sur le **même homme, la même position, le même
instant**, **6** et **5**. Mesuré le 20.08 à 13:50. Ce n'est pas une arête
neuve — c'est une arête que le `n°294` a rendue **lisible** en chiffrant la
puce. Ligne `P1` de la `RETEST-QUEUE`, invariants IDENTITY / SINGLE_SOURCE.


## n°295 — 20.08 · le comptoir ne déchargeait personne (arêtes redressées)

`materialRepository.bewegungBuchen` / `#transferBuchen` / `#ausgabeStornieren`
(écrivains de `state:material.bewegungen`)
→ **`material/logic.js#traegerAnteile`** — L'AUTORITÉ de « qui porte quoi sur une
position » (n°265). Lecture désormais CHRONOLOGIQUE ; une Rückgabe bookée par un
non-porteur décharge les porteurs (dernier servi d'abord) ; la contre-écriture
d'une remise écartée (`stornoVon` / `fehlschlagVon`, sinon `quelle`) s'écarte
avec elle.
→ consommateurs (tous établis par le code, aucun supposé) :
   · `#positionsTraeger` → `MaterialVerfolgung.jsx` (puce « noch bei », contact)
   · `#materialVorschlaege` → `MaterialVorschlaege.jsx` (carte du radar)
   · `#echtzeitUebersicht` (l. 878) → table ECHTZEIT-ÜBERSICHT
   · `MaterialWaechter.jsx` l. 49 → `notifications/ereignisse#rueckgabeFaelligNotifikationen`
   · **ARÊTE NEUVE** `#meinMaterial` (l. 1464+) → il ne recalcule plus : il LIT
     `traegerAnteile` et y prend sa part → `MaterialMaBereich.jsx`
     (« NOCH BEI MIR », KPI « Teile bei dir », badge de l'onglet Material)

**ARÊTE RETIRÉE** : `#meinMaterial` → `#artikelStand.jeBaustelle` comme *plafond*
de la part personnelle (l'appel demeure, mais seulement pour donner à l'autorité
la menge de la position). Le fait « part d'une personne sur une position » n'a
donc plus qu'un producteur.

**PREUVES À REVALIDER PAR CETTE ARÊTE** (marquées STALE dans PASS-REGISTRY) :
n°264 (aperçu par porteur), n°265 (cloche « Rückgabe fällig »), n°290 (l'horloge
`seit`, qui lit `meinMaterial`), n°293 (unités numérotées), n°294 (« noch bei »
+ contact), et la ligne `P1` l.147 elle-même.

**➜ CHEMIN PARCOURU ET REFERMÉ LE 20.08 (RETEST `P2` l.149).** Les cinq preuves
sont revalidées à l'écran : `n°294` et la l.147 lors du tick du `n°295`, puis
`n°264`, `n°265`, `n°290` et `n°293` par le différentiel `P-RT149-20260820-001`
(un second porteur entre puis sort). **Aucune arête nouvelle n'a été créée** —
ce tick n'a pas touché de code. **Une arête a en revanche été CONFIRMÉE par la
mesure, et elle n'était établie que par lecture du code** :

  `traegerAnteile` → `MaterialWaechter.jsx` l.49 (`traegerVon`) →
  `rueckgabeFaelligNotifikationen` / `uebernommenSoll` + `traegerMitBestand` →
  `notificationsRepository.sendeAlle` / `zurueckziehenAlle` →
  **cloche du Mitarbeiter**

L'autorité de la répartition commande donc **un émetteur**, pas seulement des
écrans : elle décide **à qui** un message part et **quelle quantité** il
réclame, et elle décide aussi **quand il se retire**. Mesuré dans les deux sens
(9 → 10 → 9 sur T14-MA-B). Toute modification future de `traegerAnteile` rend
donc `STALE` **aussi** les preuves de notifications de la famille matériel —
c'est plus large que ce que la section ci-dessus laissait supposer.

**RESTE OUVERT SUR CETTE ARÊTE** : le garde `if (!o.ueberfaellig)`
(`ereignisse.js` l.561) n'a jamais été franchi à l'écran, faute de position
échue. Il n'est pas sur le chemin du `n°295`, mais il est sur celui de la
cloche `material_rueckgabe_faellig` → `RETEST-QUEUE` `P3` l.148 et réserve (t).


---

## 20.08 — `n°296` : le rejeu devient un nœud partagé

**ARÊTE NOUVELLE, ÉTABLIE PAR LE CODE ET PAR L'ÉCRAN** :

    magasin (materialRepository.bewegungBuchen)
      -> bewegungen (state:material)
        -> #verteilungRejeu            <- NOEUD NEUF, autorite unique du rejeu
          |-> #traegerAnteile -> #positionsTraeger -> RUECKGABEN OFFEN / ECHTZEIT
          |                   -> #meinMaterial     -> carte MA « NOCH BEI MIR »
          |                   -> notifications#rueckgabeFaelligNotifikationen -> cloche
          \-> #entlastendeRueckgaben -> #meinVerlauf -> carte MA « MEIN VERLAUF »

**CE QUE CETTE ARÊTE FERME** : avant le `n°296`, `meinVerlauf` n'était relié à
aucune autorité — il portait sa propre règle, plus courte. Les deux moitiés du
MÊME panneau (bandeau et lignes) descendaient de deux lectures différentes ;
elles descendent maintenant d'une seule.

**CONSÉQUENCE POUR LES PREUVES** : toute retouche de `verteilungRejeu` atteint
désormais **six** consommateurs d'écran, pas quatre. Les rendre `STALE` ensemble
est la règle ; c'est le prix de l'autorité unique, et il est voulu.

### n°297 — la sortie de la vue Mitarbeiter (nœud NEUF, 20.08)

```
App.jsx l.1035  <MA viewAs onHome={()=>setViewAsMa(null)}>   ─┐  (le Master regarde)
App.jsx l.1047  <MA        onHome={déconnexion réelle}>       ─┤  (le salarié chez lui)
                                                              │
                                    drapeau viewAs ───────────┘
                                            │
                            lib/roles.js#maAnsichtAustritt(viewAs)
                                            │  {art, titel, ikone}
                        ┌───────────────────┴───────────────────┐
                        │                                       │
             i18n.js#ttFor(LANG, titel)                  I[ikone]  (App l.278 zurueck)
                        │                                       │
                        └────────► en-tête MA (App l.8571-8576) ◄┘
                                            │
                                    ÉCRAN : le mot + le dessin
```

**Arêtes établies par le code et par l'écran**, pas par prudence :
`viewAs` → `maAnsichtAustritt` (App l. 8575, lu à la source par le banc ⑥) ;
`maAnsichtAustritt` → `ttFor` (banc ⑬ ⑭, et mesuré à l'écran en `fr` et `tr`) ;
`maAnsichtAustritt` → `I[ikone]` (banc ⑨, SVG relu à l'écran avant et après).
`onHome` reste **hors** de cette chaîne : l'acte n'a pas changé de main.

**Portée** : nœud NEUF sans appelant existant déplacé ⇒ **aucune preuve tierce
`STALE`**. Les trois autres consommateurs de `I.logout` (`ProfilWahl`, tiroir
Dispo, en-tête Dispo) sont **hors** de cette arête — vérifié à l'écran et
verrouillé au banc (⑫).

---

## `n°298` — LE REGISTRE DU WORTLAUT · nœuds et arêtes · 20.08.2026

Arêtes établies par le **code lu et le geste joué**, jamais supposées.

### Nœuds neufs

| nœud | nature |
|---|---|
| `scripts/wortlaut-registre.mjs#pruefeRegister` | la règle — unique implémentation |
| `scripts/wortlaut-registre.mjs#formatiereBefund` | le message rendu à l'auteur |
| `scripts/wortlaut-registre.mjs#main` | la porte CLI (`WORTLAUT_REGISTRE=OK\|DOUBLON\|ILLISIBLE`) |
| `scripts/githooks/pre-commit` | le **déclencheur** — la porte du commit |
| `core.hooksPath` | le fil qui relie git au dossier versionné (réglage **local au clone**) |

### Arêtes

```
docs/ANFORDERUNGEN-WORTLAUT.md  --ecrit par-->  session en conversation directe (jamais un worker)
        |
        +--indexe (git add)-->  index git
                                     |
       core.hooksPath ---designe---> scripts/githooks/pre-commit   [DECLENCHEUR]
                                     |
                                     +--git show :<Wortlaut>-->  pruefeRegister   [REGLE]
                                                                      |
                                        +---------------------------- +
                                        |                             |
                                   formatiereBefund            EXIT 0 / 1
                                        |                             |
                                  terminal de l'auteur        git accepte / REFUSE le commit
                                                                      |
                                                              l'histoire du depot

szenario.28-rezeptur#1.4  --importe-->  pruefeRegister      [SECOND FILET, meme regle]
n298 ⑪ (banc) --lit--> core.hooksPath        [le desarmage rougit la suite]
n298 ⑫ (banc) --mesure--> depot NON arme --> le doublon PASSE   [le prix de l'armage]
n298 ⑭ (banc) --scanne--> scripts/ + src/__tests__/   [interdit une 2e copie de la regle]
```

### Portée sur les preuves existantes

**AUCUNE.** Le tick n'a touché **aucun fichier livrable** : deux fichiers
neufs sous `scripts/`, un banc neuf, un import et trois assertions dans une
recette, un bloc ajouté au superviseur. Aucun nœud applicatif existant n'a
bougé, aucun chunk n'a été reconstruit, **rien n'a été déployé** — donc
**aucune ligne du `PASS-REGISTRY` ne devient `STALE`**.

### Arête RETIRÉE le 20.08 — `run-marathon.ps1 → core.hooksPath`

Les deux arêtes `run-marathon.ps1 → core.hooksPath` et
`run-marathon.ps1 → SUPERVISOR.log` **n'existent plus** : le bloc a été retiré
du superviseur au tick suivant (`RETEST-QUEUE` `P2` l.153, CLOS).

**LA MESURE QUI A TRANCHÉ** : le superviseur `pid=26096` a démarré le 20.08 à
**02:50:25** ; le bloc a été écrit à **19:07:18**. Un processus PowerShell ne
relit **jamais** son fichier tant qu'il vit — donc **aucun worker ne pouvait
observer cette arête**, ni ce jour-là ni les suivants. Le journal le confirme
sur **32 ticks** : `Migrations : A_JOUR` est suivi ~100 ms plus tard de
`Worker N : lancement`, sans la ligne qui aurait dû s'intercaler.

Une arête que personne ne peut éprouver n'est pas une arête : elle a été
**supprimée**, et le fichier ramené **à l'octet près** (`5cfe0832…`) à la
version que ce processus exécute réellement depuis 32 ticks.

Ce qui reste, et qui est PROUVÉ : `core.hooksPath` armé dans ce dépôt (⑪) et
le **prix** de son absence, mesuré par différentiel dans un clone neuf (⑫).

---

## `n°299` — L'AUTORITÉ DU TEXTE D'ÉTIQUETTE (20.08.2026)

**NŒUD NEUF** : `material/logic.js#matEinheitCode` — exporté par
`material/index.js`.

```
#matArtikelCode ─┐
                 ├─→ #matEinheitCode ─┬─→ MaterialVerfolgung#etikettenListe → planche imprimée
#qrEinheiten ────┘   (AUTORITÉ)       ├─→ MaterialAktionSheet#code         → fiche de lecture
                                      └─→ MaterialMaBereich l.366          → fiche du salarié
                                              │
                                              └─(retour)→ #scanArtikel → l'article + l'unité
lib/qr.js#matDeepLink ────────────────────────────────────→ #scanArtikel   (l'AUTRE face)
```

**TROIS ARÊTES SUPPRIMÉES** : les trois écrans avaient chacun une arête
**directe** vers `#matArtikelCode`, chacun rembourrant le n° d'unité de son
côté. Elles passent désormais toutes par l'autorité. **Une arête ajoutée** :
le garde ⑪ du banc `n299`, qui balaie **tout `src/`** et échoue si une
quatrième main réécrit la règle.

**CE QUE LE PARCOURS REND `STALE`, ET CE QU'IL NE REND PAS.** Le seul
comportement joignable par ces arêtes est la **fabrication** du texte
d'étiquette :

* **`n°287`** (« l'étiquette et le lecteur parlaient différemment ») traverse
  ce fait exactement → il aurait été `STALE`. **Il ne l'est pas : il a été
  REJOUÉ à l'écran** (code tapé à la main → bon article, bonne unité), donc
  re-porté à `FRESH` sur `index-D2VB697X.js`.
* **`n°289`** (`etikettenFehler`) vit dans `QrCode.jsx`, **non touché**, et son
  fait est un **compte** (`etikettenAnzahl`), pas un texte → reste `VALID`,
  sans rejeu. Le compteur groupé a tout de même été relu ce tick (**17 → 19 →
  17**).
* Aucune autre preuve de la campagne n'atteint `#matEinheitCode` : le nœud est
  **neuf**, et ses consommateurs sont les trois ci-dessus.

**ARÊTE MANQUANTE, NOMMÉE** : `lib/globalSuche.js` **n'a pas** d'arête vers
cette autorité — il n'indexe que `#matArtikelCode`. C'est le défaut ouvert en
ligne `P2` l.154, pas un oubli de ce graphe.


---

## `n°300` — L'ARÊTE MANQUANTE DE LA LIGNE PRÉCÉDENTE EST POSÉE

Le tick du `n°299` avait **nommé** son trou : *« `lib/globalSuche.js` n'a pas
d'arête vers cette autorité — il n'indexe que `#matArtikelCode`. »* Ce tick la
pose, et découvre qu'il en manquait **quatre**, pas une.

### NŒUD NEUF

* **`material/logic.js#scanTreffer`** — autorité de **LECTURE** d'un code
  (deep-link `?mat=…&unit=…`, id complet, code court, code d'unité
  `M-XXXXXX-007`). Rend **tous** les candidats et le numéro d'unité, **sans
  trancher**.

### ARÊTES NEUVES

```
#matEinheitCode (ÉCRITURE, n°299)  ──imprime──▶  étiquette physique
                                                      │ l'homme LIT et RETAPE
                                                      ▼
                                            #scanTreffer (LECTURE, n°300)
                                                      │
                        ┌─────────────────────────────┼──────────────────────────────┐
                        ▼                             ▼                              ▼
              #scanArtikel (LE JUGE)        globalSuche#sucheAlles         MaterialVerfolgung
              → MaterialScan.jsx            → GlobalSearch.jsx             (filtre « Artikel /
                (tranche : 1 seul,          MaSearch.jsx                    Code suchen … »)
                 sinon refus nommé)         (listent : montrer les
                                             deux, c'est les nommer)
                                                      │ ziel.einheitNr
                                                      ▼
                                        App.jsx l.1591 (Dispo) · l.8619 (MA)
                                              setMatDeepUnit(einheitNr)
                                                      ▼
                                        MaterialVerfolgung#openEinheit l.227
                                              setAktivEinheit → « Einheit 2 »
```

### CE QUE LE GRAPHE A RÉVÉLÉ, ET QUE LA LIGNE DE FILE N'AVAIT PAS VU

* **Une troisième surface sourde** : la ligne citait `globalSuche` et
  `MaSearch` ; le motif (*« une recherche qui compare une saisie à
  `matArtikelCode` »*) rend aussi **`MaterialVerfolgung`** — **l'écran qui
  imprime l'étiquette** ne trouvait pas son propre code.
* **Une arête COUPÉE en aval, famille (iii)** : `ziel → setMatDeepUnit` était
  câblée en dur à `null` aux **deux** portes de navigation, alors que le
  consommateur (`openEinheit`) existe et lit ce drapeau depuis le `n°287`.
  Le chemin était **complet des deux côtés du trou** et vide au milieu.

### ARÊTES SUPPRIMÉES

* `globalSuche#sucheAlles → #matArtikelCode` **en tant que source du texte
  affiché** : la ligne de résultat lit désormais `#matEinheitCode`, l'autorité
  d'écriture. (`#matArtikelCode` reste dans la botte de foin des
  sous-chaînes — c'est une autre fonction, celle de *chercher*, pas de
  *nommer*.) Idem `MaSearch.jsx`.
* `#scanArtikel → #matTrefferListe` **en direct** : le juge passe maintenant
  par `#scanTreffer`. Une seule main porte les instructions de lecture.

### CE QUI DEVIENT `STALE` PAR CE GRAPHE

* **`n°287`** → **`STALE`** : son nœud (`#scanArtikel`) a changé de corps et sa
  preuve est une preuve d'**écran**. Retest `P2` l.155 ouvert.
* **`n°299`** → **`VALID`** : son nœud (`#matEinheitCode`) n'est pas touché ; il
  a même **gagné** un lecteur, et son texte a été **relu à l'écran** ce tick.
* **`n°281` / `szenario.17`** → **`VALID`**, et la raison est dans le code, pas
  dans le confort : `GlobalSearch` passe le texte **brut**, mais la première
  instruction de `sucheAlles` est `norm(q).trim()` — **idempotente** —, donc
  `query` est identique au caractère près et **aucune** branche non-matériel
  ne voit une valeur différente.
## `n°301` — LA FEUILLE DE STYLE EST UN NŒUD D'IMPACT, ET ELLE N'EN ÉTAIT PAS UN

Jusqu'ici le graphe ne portait que du code métier. Le `n°301` établit qu'une **règle CSS peut couper un chemin événementiel complet** sans toucher une seule ligne de logique.

```
src/styles.js  ·  regle « .content>* »
      │  (animation dont les keyframes portent un transform + fill-mode qui le fige)
      ▼
CHAQUE vue de premier niveau  (.content > *)   ← ln-mgmt.mat-verf, kf-lt, …
      │  devient BLOC CONTENEUR des position:fixed + CONTEXTE D'EMPILEMENT
      ▼
tout voile « position:fixed » monté DANS une vue   (28 points de montage, aucun portail)
      │  .modal-bg · .datei-vorschau-bg · .k2-modal · .cbar
      ▼
le bouton de fermeture sort du viewport, ou passe sous header.mainbar (z 15 > z enfermé)
      ▼
onClose / setAnsicht(null) / stopKamera()  —  JAMAIS APPELÉ   ← famille (iii)
```

**Arêtes établies, citées :** `styles.js#.content>*` → `MaterialScan#.modal-bg` → `MaterialScan#onClose` · `styles.js#.content>*` → `DatencenterView#.modal-bg` (l.271) → `setAnsicht(null)` · `styles.js#.content>*` → `DateiVorschau#.datei-vorschau-bg` (12 points de montage) → `onClose` · `styles.js#.content>*` → `header.mainbar` (z-index 15) **en conflit d'empilement**.

**Arête de garde (négative), mesurée :** `GlobalSearch`, `FrageHost` et `.toasts` sont montés **hors** de `.content` — **aucune arête**, ils n'ont jamais été atteints.

**Conséquence pour les preuves antérieures :** aucune preuve PASS de la campagne n'a été marquée `STALE` par cette correction. Motif — le changement **rend atteignable** un déclencheur qui ne l'était pas ; il ne modifie **aucune valeur, aucun droit, aucun calcul**. Les écrans dont les valeurs ont été photographiées les rendent à l'identique (re-mesuré ce tick : `Material-QR` et `Datencenter` inchangés, console 0/0, réseau 996 × `[200]`, **zéro écriture**). Ce qui change est **la géométrie d'un voile** — jamais un fait autoritaire.


## 20.08 · `n°302` — LE DRAPEAU `viewAs` DEVIENT UN NŒUD, ET IL S'ARRÊTAIT AU PREMIER ÉTAGE

**Arête neuve** : `legacy/App.jsx#MA(viewAs)` → `lib/roles.js#maAnsichtLesequittung` → { `MaChat` (quittance auto), `NotificationBell` (`markGelesen`, `markAlleGelesen`), `MaAnschlaege` (`alsGelesen`) } → { `dispoUnread` (App l. 8440), `notifications/logic.js#zaehleUngelesen`, l'état `gelesen ✓` du Brett }.

**Ce que le tick établit sur la topologie** : `viewAs` était tendu au sommet (l. 1039) et **relu à trois endroits seulement** — deux sections de `MaProfil` (l. 9614/9617) et la sortie du `n°297` (l. 8578). Le sous-arbre `MA` (six onglets, ~60 contrôles armés) ne le recevait nulle part ailleurs : **un drapeau d'identité qui ne descend pas est un drapeau qui ne garde qu'un étage**. C'est la forme structurelle à chercher ailleurs — un contexte d'identité passé par props qui s'arrête au premier composant qui s'en sert.

**Conséquence pour les preuves antérieures :** **aucune** preuve PASS n'est marquée `STALE`. Motif — le changement **retire une écriture** qui n'aurait jamais dû avoir lieu et **n'ajoute, ne modifie ni ne retire aucune valeur, aucun droit, aucun calcul** ; les deux composants de module gardent `quittiert = true` par défaut, donc **tout montage autre que la vue empruntée est bit-à-bit inchangé** (mesuré à l'écran : la cloche de la Disposition rend les trois boutons comme avant). La re-mesure du tick n'a produit **aucune écriture** (`578 GET`, `0` `POST/PATCH/PUT/DELETE`).


## 21.08 · TEST 60 — arêtes confirmées à l'écran, et une **règle de fraîcheur** qui manquait

**ARÊTES REJOUÉES** (aucune neuve — elles sont **vérifiées**, ce qui est le
travail d'une clôture) :

* `etikettenDrucken` → texte `matEinheitCode` → **œil humain** → `scanTreffer`
  → `scanArtikel` → `MaterialAktionSheet` : la boucle imprimeuse ↔ lecteur,
  fermée sur le build courant avec `M-DAFD86-002`.
* `MaterialAktionSheet` → `einheitFehler` → **état des deux boutons** : arête à
  **deux sens**, prouvée dans les deux (au Lager ↔ dehors).
* `App.jsx` deep-link → `setMatDeepUnit` → `MaterialVerfolgung` → fiche **sur
  l'unité** : le maillon du `n°300`, revérifié par la contre-épreuve de ④.
* `druckAuswahl` → `etikettenAnzahl` → `etikettenFehler` → `window.open` :
  l'arête que le `n°289` a **coupée au bon endroit** — 0 étiquette, 0 fenêtre.

**RÈGLE DE FRAÎCHEUR ÉCRITE ICI PARCE QU'ELLE A FAILLI COÛTER UNE FAUSSE
CLÔTURE** : un TEST dont les clauses ont été prouvées **dans des ticks
différents et sur des chunks différents** n'est PAS clôturable par recopie. Sa
fraîcheur est celle de sa clause **la plus ancienne**, comparée aux fichiers
touchés depuis. Ici : ⑤ prouvée sur `index-CC1A6IK4.js`, puis
`MaterialVerfolgung.jsx` modifié **deux fois**. Le nœud à interroger n'est pas
« le TEST », c'est **chaque clause × chaque fichier de son chemin**.

## TEST 62 — REFUS DU MATÉRIEL · arêtes établies à l'écran le 21.08.2026

Toutes les arêtes ci-dessous sont **observées en production ce tick**, pas
déduites. Le chemin de code est cité pour chacune.

* `MaterialMaBereich.jsx` (bouton `✗ Ablehnen`, l. 200-218) **→**
  `material/repository.js#uebergabeBestaetigen({annahme:"abgelehnt"})` (l. 323).
  *Garde intermédiaire* : `if(!clean(d.notiz))` l. 209 — **elle coupe l'arête
  avant tout appel** (mesuré : zéro `PATCH`).
* `uebergabeBestaetigen` **→** `sSet(state:material)` **→** trois lecteurs
  d'écran, tous vérifiés :
  * `logic.js#artikelStand` **→** écran **📦 Artikel** (`4/6 → 6/4`) et KPI
    `MENGE DRAUSSEN` ;
  * `logic.js#meinMaterial` **→** carte **NOCH BEI MIR** du salarié (`6 → 4`) ;
  * `MaterialVerfolgung.jsx` l. 865 (`b.annahme === "abgelehnt"`) **→** chip
    **`red :: Annahme abgelehnt`** au **Journal** ; et l. 900-902
    (`&& !b.annahme`) **→** **retrait** du bouton `⚠ Nicht angekommen`.
* `uebergabeBestaetigen` **→** `materialMelden(materialUebergabeAnnahmeNotif)`
  (`ereignisse.js` l. 672-694) **→** `state:notifv2` **→** **centre de
  notifications** (`an: "dispo:material"`, `prioritaet: "wichtig"`).
* `uebergabeBestaetigen` **→** `logEreignis({aktion:"annahme_abgelehnt"})`
  **→** `state:eventlog` **→** **Protokoll (Verlauf — wer hat was getan)**.
* **ARÊTE NEUVE, ÉTABLIE PAR CE TICK** :
  `uebergabeBestaetigen({annahme:"abgelehnt"})` **→**
  `logic.js#materialPlanStatus` **→** ligne « Plan (Mosaik) » de
  l'**Echtzeit-Übersicht** *et* de l'**Einsatztabelle**. Le refus éteint la
  branche `pendingUebergabe` (l. 1038-1044, condition `!b.annahme`) et fait
  **basculer le `STANDORT` affiché**. Cette arête n'était dans aucun registre :
  elle est la raison pour laquelle le constat `P2` (l.160) a pu être vu.

**RÈGLE DE FRAÎCHEUR APPLIQUÉE** (posée à la clôture du TEST 60) : chaque
clause a été comparée aux commits survenus depuis sa dernière preuve. Le
`n°291` datait de `index-CsxoSj3H.js` ; quatre commits de chunk plus tard,
**les trois clauses ont été rejouées**, aucune recopiée.


## `n°303` — LE DRAPEAU DE LA VUE EMPRUNTÉE (21.08 · Wortlaut 162)

**NŒUD NEUF** : `lib/roles.js#maAnsichtSchreibrecht(viewAs)` — l'autorité
unique du droit d'écrire dans la vue empruntée. Nœud jumeau :
`#maAnsichtLesequittung` (n°302), avec une **arête d'accord** entre les deux
(banc `n303` ⑦ : elles ne divergent jamais).

**ARÊTES SORTANTES, établies par le code et vérifiées à l'écran :**

```
App.jsx l.1039  (montage viewAs)
   └─> MA#nurLesen = !maAnsichtSchreibrecht(viewAs).darfSchreiben
        ├─> MA#submit ................... 8 entrées d'Anträge (dont 2 d'argent)
        ├─> NotificationBell#onEntscheidung .. bestaetigungRepository.antwort
        ├─> effet anniversaire .......... setMsgs (écriture sans geste)
        ├─> FirstLogin .................. setStammdaten (premier démarrage)
        ├─> select.ma-lang .............. setStammdaten(sprache)
        ├─> MaPlan ...................... antworte · wocheOk · onLegacy(state:conf)
        │                                 saveIst · upLn · sendProblem · askNotif
        │                                 anwesen · psaq · lnState · GPS
        ├─> MaChat ...................... sendDispo · edit/delete (msg-editbar)
        │     └─> MaChatSchichten ....... chatRepository.alsGelesen  (n°302, famille)
        │           ├─ oeffneDirekt ..... chatRepository.direktOeffnen (CRÉE)
        │           └─ ChatFil#senden ... konv.senden + saveFile
        ├─> MaAntraege .................. setModal(urlaub|krank|gespraech)
        │     ├─> KraftstoffBereich ..... « + Neue Anfrage »
        │     │     └─> MeineAnfragen ... BelegUpload · BelegNachreichen
        │     │           └─> TransaktionsChat#senden
        │     ├─> SakraLnBereich ........ hochladen · zuruecknehmen
        │     └─> MaSonstigeAntraege .... CheckinBlock#check · AntragBlock#stellen
        ├─> MaterialMaBereich ........... scan · uebergabeBestaetigen (3 issues)
        │     └─> MaMaterialSheet#buchen  nehmen / zurueck
        ├─> MaProfil .................... updMe · cycVerf · addQuali · upFoto
        │                                 setQualis(×) · 🗑 Foto entfernen
        ├─> MaUnterkunftPanel ........... unterkunftProblemMelden
        ├─> MaFahrgemeinschaftPanel ..... empfangBestaetigen · fgProblemRepository
        └─> MaFahrzeugPanel ............. panneMelden · fahrzeugAnfrageStellen
                                          + FahrzeugProtokollSheet (ne s'ouvre plus)
```

**ARÊTE QUI N'EXISTE PAS, et c'est vérifié** : `MA#nurLesen ─X→ MaStunden`.
L'onglet Stunden était déjà en lecture (aucun setter passé) ; le banc `n303` ⑳
exige qu'il ne reçoive pas le drapeau — une garde de plus y serait une règle
sans sujet.

**ARÊTE DÉJÀ EXISTANTE, LAISSÉE SEULE** : `maAnsichtLesequittung ─→
MaAnschlaege#quittiert`. Le « gelesen & verstanden ✓ » est déjà désarmé par le
`n°302` ; le `n°303` ne la double pas.

**CONSÉQUENCE POUR LES PREUVES** : toute preuve `PASS-JOUE` dont le chemin
passait par un contrôle de cette liste devient **`STALE`**. Une seule est
concernée : **TEST 62, clause ①** (le refus d'une remise, joué faute d'autre
porte par la `Mitarbeiter-Ansicht`) — basculée et enfilée `P1` dans le même
tick. Les clauses ② et ③ du TEST 62 ne traversent aucun de ces nœuds et
restent `VALID`.

**NŒUD VOISIN NOMMÉ, PAS TOUCHÉ** : `Dispo` → `state:dispoprofiles`. Il écrit
au montage de la Disposition, sous le nom du visiteur. Sa répétition (6 `PATCH`
identiques mesurés) est un constat enfilé `P3`, hors de cette arête.


### `n°304` — le nœud `roles#istAdmin` et ses arêtes (21.08)

| noeud | relation | noeud | ce que l'arete etablit |
|---|---|---|---|
| `lib/roles.js#istAdmin` | EST LU PAR | `legacy/App.jsx` l.6230 (`MatVerfolgungStandalone`) | la prop `admin` de la vue dédiée Material-QR ; mesuré à l'écran, entrée de menu `Material-QR` |
| `lib/roles.js#istAdmin` | EST LU PAR | `legacy/App.jsx` l.6424 (`MaterialView`, onglet `verfolgung`) | le second montage, via l'écran `Material` ; même prop, même décision |
| `lib/roles.js#istAdmin` | EST LU PAR | `legacy/App.jsx` l.1533 · 1600 · 7844 · 8060 · 8236 · 8298 | les six sites que le Wortlaut 161 nomme ; ils lisaient le littéral, ils lisent l'autorité — **la divergence n'a plus d'endroit où naître** |
| `legacy/App.jsx` (prop `admin`) | COMMANDE | `MaterialVerfolgung.jsx` — 5 pouvoirs | `Administrator-Werkzeuge` (l.821) · `↩ Storno` (l.915) · `🗑` (l.925) · `Audit` (l.928) · `.mat-qr-settings` (l.959) : **un seul drapeau, cinq pouvoirs** (banc ⑪) |
| `MaterialVerfolgung.jsx` | APPELLE | `material/repository.js#ausgabeStornieren` | avec `wer` = `roles.js#dispoName(account.email, dispoProfiles)` — la signature vient de l'annuaire Dispo, pas du rôle |
| `MaterialVerfolgung.jsx` | APPELLE | `material/repository.js#bewegungLoeschen` · `#qrEinzelKategorieSetzen` | mêmes `wer`, mêmes traces d'audit |
| `material/repository.js#ausgabeStornieren` | ÉCRIT | `state:material` (`bewegungen` + `audit`) puis `lib/verlauf.js#logEreignis` | mesuré au réseau : `PATCH state:material` v.145 + `PATCH state:eventlog`/`eventlog_archiv` |
| `state:material` | EST LU PAR | `material/logic.js#echtzeitUebersicht` · `#artikelStand` · `#etikettenAnzahl` | les trois lecteurs dont j'ai relu les nombres à l'écran (tableau Echtzeit, carte `6 im Lager · 4 draußen`, `🖨 Etiketten drucken (17)`) |
| `lib/roles.js#DISPO_ALLOW` | BORNE | l'accès à l'écran, PAS les pouvoirs dedans | `chefin` a `matverfolgung` (elle entre) et n'a pas `diagnose` (elle n'entre pas) ; `teamleiter`/`einsatzleiter`/`material` entrent SANS les outils — arête prouvée au banc ⑬ |
| `legacy/App.jsx` l.1675 (`DiagnoseView`) | NE LIT PAS | `lib/roles.js#istAdmin` | **arête volontairement absente**, par décision de le propriétaire (Wortlaut 161, LIMITE INCHANGÉE) ; le banc ⑩ interdit qu'elle apparaisse |

**NŒUDS NOMMÉS, NON TOUCHÉS** — d'autres portes réservées au Master existent
(`modules/demo/global.js`, `einsatzsteuerung/saat.js#werksReset`, le Verlust du
Kraftstoff, `notifications#SIEHT_ALLE_DISPO`). Elles répondent à d'AUTRES
questions, qu'aucun Wortlaut n'a tranchées : aucune arête vers `istAdmin`, et ce
n'est pas un oubli — c'est la portée du 161, qui parle d'UN écran.

### Nœud `radar-union` — « überfällig » a deux causes depuis le `n°305` (Wortlaut 160, 21.08)

Fait : *une position (article × Baustelle) encore dehors est-elle überfällig, et pourquoi ?*

Arêtes établies **par le code lu et par l'écran joué** (aucune inventée) :

1. `material/repository.js#bewegungBuchen` → `state:material.bewegungen` → `logic.js#artikelStand` →
   `#offeneRueckgaben` (la quantité encore dehors).
2. `state:*plan` (`weeks`) → `logic.js#baustelleEnde` → `#offeneRueckgaben.einsatzVorbei` (condition ②).
3. `logic.js#seitFuerMenge` → `#offeneRueckgaben.seit` → **`zuLangeDraussen`** (condition ①, seuil `RADAR_TAGE`)
   — et **la même valeur** est affichée par la ligne (« seit … »), ce qui rend la règle vérifiable à l'œil.
4. `#offeneRueckgaben.ueberfaellig` (l'union) → `legacy/App.jsx` `radar` → écran `Material ▸ Bestand & Radar`.
5. `#offeneRueckgaben.ueberfaellig` → `#verfolgungKennzahlen.ueberfaellig` → KPI `ÜBERFÄLLIG` (Material-QR).
6. `#offeneRueckgaben.ueberfaellig` → `MaterialVerfolgung.jsx` : classe `kf-item rot` + puce `⏰ ÜBERFÄLLIG`.
7. `#offeneRueckgaben.ueberfaellig` → `BaustellenPostfach.jsx` : puce `⏰` de `MATERIAL AKTUELL VOR ORT (QR)`.
8. `#offeneRueckgaben.ueberfaellig` → `legacy/App.jsx` l.3165-3171 : puce `Material draußen (QR)` du Wochenplan
   (consommateur **latéral atteint par le changement**, non rejoué à l'écran ce tick — dit ici, pas caché).
9. `#offeneRueckgaben.ueberfaellig` → `GfCockpit.jsx` l.99 `matUeberfaellig` (digest Leitung) — idem, latéral.
10. `#offeneRueckgaben.grund` → `#ueberfaelligGrundLabel` → ligne du radar **et** `title` de la puce.

Arêtes **volontairement ABSENTES**, et c'est la moitié du correctif :
11. `#offeneRueckgaben.einsatzVorbei` (**pas** l'union) → `#materialVorschlaege` → `🤖 Vorschläge`.
12. `#offeneRueckgaben.einsatzVorbei` (**pas** l'union) → `notifications/ereignisse.js#rueckgabeFaellig-
    Notifikationen` → `MaterialWaechter` → cloche du Mitarbeiter « bitte zurückbringen ».
    Motif : le Wortlaut 160 dit ce que le radar MONTRE, pas qui est RELANCÉ. `Q8` ouverte, sujet gelé, banc ⑬.

Arête d'un **autre** fait, portant le même nom à l'écran (dette `SINGLE_SOURCE`, enfilée `P2`) :
13. `weeks` → `#materialVerlauf` → `#materialBestand` → `#rueckgabeRadar` → `#materialKachel.radar` →
    `koordination/logic.js` l.435 → Kachel « Rückgabe-Radar » du `Zahlen-Cockpit`. **Ne passe pas** par
    `offeneRueckgaben`, et son âge est celui de la **semaine de plan**.

---

## NŒUD `standort-detenteur` — « qui détient encore cette position » (`n°306`, 21.08.2026)

**Fait métier** : pour un couple *article × Baustelle*, le NOM de la personne qui détient encore du
matériel dehors. Ce fait a **une seule** autorité : `material/logic.js#traegerAnteile` (n°265), qui
rejoue la position dans l'ordre chronologique et ne conserve que les soldes > 0.

**Écrivains** : `material/repository.js#bewegungBuchen` (`empfaenger`, `empfaengerId`, `einheitNr`),
`#ausgabeStornieren`, `#ausgabeFehlgeschlagen`, `#uebergabeBestaetigen` (les mouvements compensatoires
qui DÉCHARGENT — c'est précisément ce que le lecteur fautif ne lisait pas).

**Arêtes établies par CODE et vérifiées à l'écran le 21.08 (chunk `index-BnxFKHir.js`)** :

1. `bewegungen` → `#artikelStand.jeBaustelle` → `#materialPlanStatus` (repli `draussen > 0`) →
   **`#traegerAnteile`** → `standort` / `status`. **Arête NEUVE — c'est le correctif `n°306`.**
2. `#materialPlanStatus` → `#materialVerlauf` (l.144, `m.standort || ableitung.standort`) →
   `#echtzeitUebersicht` (l.985-990) → ligne « Plan (Mosaik) » de `Material-QR ▸ Übersicht`.
   **Écran mesuré** : `T14-MA-B` → `Alex Nguefack`.
3. `#materialPlanStatus` → `legacy/App.jsx` l.6356 (`MaterialView`) → colonne `STANDORT` de
   l'Einsatztabelle + option « Automatisch: … ». **Écran mesuré**, KW 07 bloc `T12-C`.
4. `#materialPlanStatus` → `legacy/App.jsx` l.3738 (`PlanEdit`) → placeholder `STANDORT` de la
   mosaïque `k2-mat` + puce « QR · … ». **Écran mesuré**, Kasten `T12-C` du Wochenplan.
5. `#materialPlanStatus` → `legacy/App.jsx` l.3227 et l.3278 (compteur de positions du Kasten).
   **Non mesuré à l'écran ce tick** — arête de code, dite comme telle.
6. `#materialPlanStatus` → `dateien/logic.js#postfachMaterial` (l.286) → volet Material du
   `Baustellen-Postfach`. **Prouvée au banc ⑪ (cross-module)** ; **non mesurée à l'écran** : le dossier
   `T12-C` n'apparaît pas dans la liste du Postfach (aucun jour actif indexé pour ce chantier).
7. `#traegerAnteile` → `#echtzeitUebersicht` (l.939) → lignes `ZUGEWIESEN` / `auf Baustelle
   angekommen`. **Écran mesuré** : `4 · Alex Nguefack · T12-C`.
8. `#traegerAnteile` → `#positionsTraeger` → `MaterialVerfolgung.jsx` l.656 → `RÜCKGABEN OFFEN`
   (« 👤 noch bei … · n ») **et le lien de contact `wa.me`**. **Écran mesuré** : « noch bei Alex
   Nguefack · 4 », lien vers **son** numéro.
9. `#traegerAnteile` → `#positionsTraeger` → `#materialVorschlaege` (l.1530) → `empfaenger` du
   Vorschlag `rueckgabe_faellig`. **C'est la convention SOURCE du choix « porteur de tête ».**
10. `#traegerAnteile` → `MaterialWaechter.jsx` (l.49, `traegerVon`) →
    `notifications/ereignisse.js#rueckgabeFaelligNotifikationen` → cloche `ma:<id>`
    « bitte zurückbringen ». **Prouvée au banc ⑬** : une seule relance, `an = "ma:ma-alex"`, zéro vers
    `ma-t14b`.
11. `#traegerAnteile` → `#meinMaterial` (l.1708) → `MITARBEITER-ANSICHT ▸ Material` (« Noch bei mir »).
    **Prouvée au banc ⑭** ; **non rejouée à l'écran ce tick** (clic intercepté — artefact d'outil).

**Arête VOLONTAIREMENT ABSENTE, et il faut qu'elle le reste** : `#materialPlanStatus` **n'appelle pas**
`#einheitHalter`. Le registre par unité numérotée répond à une autre question (« où est CETTE unité »)
et il vérifie déjà `einheitDraussen` de son côté ; les mêler ferait deux autorités là où il en faut une.

**Ce que ce nœud invalide quand il change** : toute preuve d'écran citant un `STANDORT` de ligne de
plan, un « Automatisch: bei Mitarbeiter / auf Baustelle », un porteur de l'Echtzeit-Übersicht, la
ligne `RÜCKGABEN OFFEN` ou le destinataire d'une relance « bitte zurückbringen ».

---

## 21.08.2026 — RETEST `P2` l.165 : le nœud **`radar-rueckgabe`** a DEUX écritures, pas une

**Aucune arête n'est inventée ici** : chacune est citée par le chemin de code lu ce tick, et les
deux branches terminales ont été **mesurées à l'écran** le même jour (semis `P-N307-PLANRADAR`).

### Branche ① — autorité **QR** (celle que le Wortlaut 160 décrit)

```
material/repository.js#bewegungBuchen  (ts, menge, artikelId, baustelle)
  └→ material/logic.js#artikelStand
       └→ material/logic.js#seitFuerMenge        (« depuis quand »)
            └→ material/logic.js#offeneRueckgaben  ← material/logic.js#baustelleEnde (weeks)
                 ├→ legacy/App.jsx l.6264  .filter(ueberfaellig)  → écran « Material ▸ Bestand & Radar » : RÜCKGABE-RADAR (n)
                 ├→ material/logic.js#verfolgungKennzahlen → MaterialVerfolgung.jsx l.193 → KPI ÜBERFÄLLIG + puce ⏰ (title = grund)
                 ├→ material/components/MaterialWaechter.jsx l.28  (sentinelle au montage)
                 ├→ dateien/components/BaustellenPostfach.jsx l.497
                 ├→ material/logic.js l.1562 #materialVorschlaege  (lit einsatzVorbei SEUL — Q8, gelé)
                 └→ koordination/components/GfCockpit.jsx l.99-100  → digest Leitung
                        « Material überfällig (Rückgabe einfordern) » → ziel: matverfolgung
```

### Branche ② — autorité **PLAN** (celle que le Wortlaut 160 ne décrit pas)

```
weeks[].blocks[].mat[]   (saisie du plan : name, menge, status)
  └→ material/logic.js#materialVerlauf(weeks)      ← appelé SANS inventar/bewegungen
       └→ material/logic.js#materialBestand        ← ne garde QU'UNE ligne PAR NOM (toutes semaines,
                                                     toutes Baustellen) — arête d'EFFACEMENT
            └→ material/logic.js#rueckgabeRadar (l.306)   DRAUSSEN_STATUS && v.monday < now − RADAR_TAGE
                 ├→ material/logic.js#materialKachel (l.1949, champ `radar`)
                 │    └→ koordination/components/GfCockpit.jsx l.97 → l.110
                 │         └→ koordination/logic.js#abteilungsKacheln l.435
                 │              └→ tuile « 📦 Materialwirtschaft » · métrique nommée « Rückgabe-Radar »
                 │                 + drapeau `alarm` (⚠) quand > 0
                 └→ material/logic.js#radarWert (l.312)  →  ✖ AUCUN CONSOMMATEUR EN PRODUCTION
                        (exporté par material/index.js ; appelé nulle part hors __tests__/logic.test.js)
```

### L'arête qui EXPLIQUE la contradiction

`GfCockpit.jsx` est **un seul composant** et il consomme **les deux branches** :

- l.97 `matK.radar` → **branche ②** → affichée sous le nom **« Rückgabe-Radar »**
- l.99 `matUeberfaellig` → **branche ①** → envoyée au **digest**, qui pointe vers `matverfolgung`,
  l'écran de la branche ①

**Arête VOLONTAIREMENT ABSENTE** : `rueckgabeRadar` **n'appelle pas** `offeneRueckgaben`, et
`materialKachel` **ne reçoit pas** `bewegungen` pour ce champ (il les reçoit pour `nachbestellen`
seulement, via `lagerInventar`). Ce n'est pas un oubli de graphe : c'est **le défaut lui-même**.

### Portée mesurée

Un changement sur `rueckgabeRadar` / `materialKachel.radar` atteint **un seul écran de production**
(la tuile GF). Un changement sur `offeneRueckgaben` en atteint **six** (radar, KPI+puce, sentinelle,
Postfach, Vorschläge, digest) — et, selon `Q8`, les **relances envoyées à de vrais salariés**. C'est
cette asymétrie qui interdit de « simplement fusionner » sans réponse de le propriétaire (`Q9`).

### Preuves de proof-fingerprint touchées

**Aucune preuve existante n'est périmée par ce tick** : aucun fichier source n'a été modifié, aucun
build produit, aucun déploiement. Les `PASS` du `n°305` et du `n°306` restent `VALID`.

---

## `n°307` (21.08.2026) — L'ANNUAIRE DISPO : QUI ÉCRIT, QUI LIT, ET L'ARÊTE QUI BOUCLAIT

```
GESTE HUMAIN (choix de profil, entrée dans la Disposition)
  └→ App.jsx  session.drole            [FAIT DE SESSION : le profil que CE navigateur affiche]
       └→ App.jsx#Dispo  effet d'auto-inscription
            ├→ lib/roles.js#dispoEintragFaellig      ← LA DÉCISION (n°307 ; avant : `cur.drole!==drole` en dur)
            │     entrées : email · drole · dispoProfiles · zuletzt (mémoire de SESSION, App#dpEintragRef)
            └→ App.jsx#setDispoProfiles → spiegelSchreiben → sSet("state:dispoprofiles")
                 └→ KV app_state / state:dispoprofiles      [FAIT PARTAGÉ : une case par E-MAIL]
                      ├→ balayage 15 s (App l.699 `setInterval(refresh,15000)`) + temps réel
                      │    └→ lade("state:dispoprofiles", setDispoProfilesS)
                      │         └→ ↺ RETOUR dans l'effet d'auto-inscription      ← LA BOUCLE
                      ├→ App.jsx#ShowroomView l.8078-8080  roles=[...new Set(roster.map(p=>p.drole))]
                      │    └→ emailsOfRole(r) = roster.filter(p=>p.drole===r)   → ADRESSAGE PAR FONCTION
                      ├→ App.jsx#ShowroomView / messagerie Dispo  roster (p.email)
                      ├→ lib/roles.js#dispoName · #dispoVorname   → p.name (JAMAIS p.drole)
                      └→ lib/backup.js  `behalten` (l.185)        → l'annuaire SURVIT au Werksreset
```

### L'arête qui bouclait

`KV → balayage → effet → KV` **n'est pas un cycle en soi** : la garde d'arrêt était censée le rompre.
Elle le rompait bien **pour une session** (mesuré : montage/démontage à rôle inchangé = 0 écriture).
Elle ne le rompait **pas pour deux** : chaque session lisait le fait de SESSION de l'autre dans la
case PARTAGÉE, y voyait « le rôle a changé », et corrigeait — pour toujours. Le nœud manquant n'était
pas une arête de code : c'était **la mémoire de ce que cette session-ci avait déjà inscrit**
(`App#dpEintragRef`), sans laquelle la garde compare deux faits qui n'ont pas le même sujet.

### Portée mesurée du correctif

- **Écrans atteints** : aucun affichage ne change. Ce qui change, c'est **le nombre d'écritures** et
  la **stabilité** du champ `drole` de l'annuaire — donc la stabilité du **routage par fonction** du
  Showroom, seul lecteur de ce champ en production.
- **`dispoName` / `dispoVorname`** lisent `p.name`, jamais `p.drole` : **non impactés** (prouvé au
  banc `n307` KETTE, après la boucle **et** après un Werksreset réel).
- **Preuves périmées par ce tick** : aucune preuve `PASS` existante ne repose sur le champ `drole` de
  l'annuaire. La ligne `PASS-REGISTRY` du `n°268` (19.08) **cite** l'écriture de cet effet comme
  « seule écriture du tick, zéro écriture métier » — un constat de bruit, pas un fait prouvé : elle
  reste `VALID`, et la disparition du bruit ne peut que la renforcer. La seule unité à rejouer est
  **la ligne `RETEST-QUEUE` l.10 elle-même**, qui reste `OPEN` pour cette raison.

### Portée VÉRIFIÉE À L'ÉCRAN — 21.08.2026, `RETEST-QUEUE` l.10 `CLOSED`

Le parcours prédit ci-dessus a été **traversé en production** sur `index-BWey5M1p.js`, et l'arête qui
manquait est prouvée dans les deux sens :

- **amont** — `Dispo` (montage) → `dispoEintragFaellig({email, drole, dispoProfiles, zuletzt})` →
  `setDispoProfiles` → `PATCH state:dispoprofiles` : **une écriture par geste réel, zéro sinon**
  (39 balayages, 1 `PATCH`, `3482 → 3484`) ;
- **aval** — `state:dispoprofiles` → `roster` → **`ShowroomView`, adressage par FONCTION** :
  **6 personnes / 5 fonctions** (`🪪 Verwaltung` · `✅ LN-Management` · `🎯 Teamleiter` ·
  `💶 Lohnbuchhaltung` · `📦 Materialwirtschaft`), lues **deux fois, sous deux profils, identiques
  caractère pour caractère** ;
- **arête niée, et c'est aussi une mesure** : `dispoName` rend toujours **`Asaph Nana`** par son NOM
  après les deux écritures du tick — le champ `name` n'a pas été touché, comme le banc l'exigeait.

**Aucune arête neuve, aucune topologie modifiée** : ce tick n'a écrit aucune ligne de code. Aucune
ligne `PASS-REGISTRY` ne passe `STALE` ; la seule qui attendait — la l.10 — est close.

- **`n°308` — nouvelle arête, et une qui se DÉDOUBLE.** `offeneRueckgaben.grund` (fait calculé, `alter`/`einsatz`/`beides`) avait **UN** consommateur (`ueberfaelligGrundLabel` → radar) ; il en a désormais **DEUX** : `vorschlagGrundText` → `materialVorschlaege.detail` → `MaterialVorschlaege.jsx` (écran Disposition) et `MaterialVerfolgung.jsx`. Autorité unique du FAIT (`offeneRueckgaben`), deux formulations imposées par le Wortlaut 163 — arête citée par le code, pas supposée.
- **`materialVorschlaege` lit maintenant `ueberfaellig`** (et non plus `einsatzVorbei`) : tout ce qui alimente `ueberfaellig` — `weeks`/`baustelleEnde` (le plan), `bewegungen`/`artikelStand`/`seitFuerMenge` (le magasin), `RADAR_TAGE` — atteint désormais l'écran `🤖 Vorschläge`, `MaterialVerfolgung` et le Vorschlag `rueckgabe_faellig` du Baustellen-Postfach.
- **ARÊTE VOLONTAIREMENT ABSENTE** : `ueberfaellig` **n'atteint PAS** `notifications/ereignisse.js#rueckgabeFaelligNotifikationen` — Wortlaut 163 ①. Cette absence est une **assertion de banc** (`n305 ⑬`, `n308 ⑰`), pas un oubli.
- **NON touché** : `baustellenMitMaterialbedarf` ne lit que `ausgeben_geplant` (`n308 ⑮`) — le nouveau Vorschlag ne s'y glisse pas.

## n°309 (21.08) — LE NOM QUITTE UNE ARÊTE ET RESTE SUR L'AUTRE (Wortlaut 164)

Aucune arête n'est créée ni supprimée : le graphe des données est **inchangé**. Ce qui change,
c'est l'ÉTIQUETTE que porte l'une des deux branches à l'écran — et c'était tout le défaut.

```
weeks (plan)  → materialVerlauf → materialBestand → planDraussenVorwochen  ← RENOMMÉE (ex-rueckgabeRadar)
                                                        ↓
                                                  materialKachel.radar
                                                        ↓
                                       GfCockpit.jsx l.97/l.110 (seul consommateur)
                                                        ↓
                                   koordination/logic.js#abteilungsKacheln l.435
                                                        ↓
                        tuile « Plan: draußen aus Vorwochen »  ← LIBELLÉ NEUF, ⚠ et valeur inchangés

inventar + bewegungen (QR) → artikelStand / baustelleEnde → offeneRueckgaben   ← SEULE PROPRIÉTAIRE DU NOM
                                                        ├→ App.jsx l.6273 → Sec « RÜCKGABE-RADAR (n) »
                                                        ├→ verfolgungKennzahlen → KPI ÜBERFÄLLIG
                                                        ├→ MaterialWaechter / materialVorschlaege → relances
                                                        └→ BaustellenPostfach

ARÊTE SUPPRIMÉE : radarWert → (personne). Elle n'avait aucun consommateur ; le sommet est retiré.
```

**Ce que le graphe rend visible et que le nom cachait** : les deux branches ne se rejoignent
JAMAIS. Elles partent de sources différentes (le plan vs le magasin), mesurent des âges
différents (le lundi d'une semaine vs un mouvement), et n'ont aucun sommet commun en aval.
Deux faits, deux noms — c'est la clause 164 ① et l'invariant SINGLE_SOURCE.

**RETEST minimal déclenché** : aucun. Les seules preuves antérieures qui traversaient ces
sommets (ABDECKUNG l.293-297) ont été **rejouées dans ce même tick**, sur le chunk déployé.
`offeneRueckgaben` et tous ses consommateurs n'ont pas une ligne de code modifiée, donc les
preuves du `n°305` / `n°308` restent `VALID`.


## 21.08.2026 — arêtes établies par le TEST 63 et le `n°310`

**Nœud neuf, et il est transversal** :
`lib/roles.js#MA_ANSICHT_SPERRWORT` — le **mot** du verrou de la vue
empruntée. Ce n'est pas un détail d'affichage : c'est la seule chose qui
explique un refus à l'utilisateur, et le Wortlaut 162 l'exige (« avec un mot
qui dit pourquoi »).

```
lib/roles.js#maAnsichtSchreibrecht(viewAs)
        └─→ legacy/App.jsx l.8451  nurLesen
                ├─→ MaterialMaBereich.jsx   (scan, 3 issues Übergabe, retour Lager)
                ├─→ SakraLnBereich.jsx      (2 dates, 4 actions LN)
                ├─→ MaSonstigeAntraege.jsx  (check-in, 2 réponses au collègue)
                ├─→ MaChatSchichten.jsx     (privé, note)
                ├─→ KraftstoffBereich.jsx / MeineAnfragen / TransaktionsChat
                └─→ legacy/App.jsx          (Profil, Plan MA, chat Dispo, PSA, langue)
lib/roles.js#MA_ANSICHT_SPERRWORT
        └─→ LES MÊMES — désormais TOUS, par import (n°310).
            Avant : 7 fichiers recopiaient le littéral, 12 contrôles ne le
            lisaient nulle part.

material/repository.js#uebergabeBestaetigen
        ├─→ MaterialVerfolgung.jsx l.866-867   chips teilweise / abgelehnt
        ├─→ ereignisse.js#materialUebergabeAnnahmeNotif → cloche dispo:material
        ├─→ logEreignis → Protokoll
        └─→ meinMaterial / meinVerlauf → écran du Mitarbeiter
```

**ARÊTE À NE PAS TRACER — et c'est le piège du tick** :
`legacy/App.jsx` l.2336 définit un **AUTRE** `nurLesen`
(`!darfSchreiben("plan", …)`, le droit d'écrire sur le PLAN). Même nom de
variable, **concept différent, autre verrou, autre mot**. Ses trois contrôles
(l.3667 / 3685 / 3771) sont **hors famille**. Le banc `n310` ⑭ épingle la
distinction pour qu'un worker futur ne les « répare » pas avec le mauvais
motif.

**RETESTS DÉCLENCHÉS PAR LE `n°310`** : le correctif ne touche que des
`title`/imports, **aucune règle métier**. Les preuves d'écran des unités qui
traversent ces fichiers restent `VALID` — sauf `n°291` ⑦ dont l'assertion
épinglait la **forme** du `title` : banc adapté dans le même commit, et la
règle du `n°291` re-prouvée intacte (⑧ du banc `n310`).



---

## `n°311` — ARÊTES NEUVES DU GRAPHE D'IMPACT

```
Rückgabe (toute) ─┐
Ausgabe depot ────┼─▶ material/logic.js#artikelStand().jeBaustelle   [autorité « combien dehors »]
transferBuchen ───┘            │
                               ▼
                    #unterwegsAnteile  ◀── #uebergabeUnbeantwortet   [le registre]
                               │
        ┌──────────────┬───────┼─────────────┬────────────────┐
        ▼              ▼       ▼             ▼                ▼
 #echtzeitUebersicht  #fehl-  #material   MaterialVer-   MaterialMa-
 (lignes UNTERWEGS +  geschla- PlanStatus  folgung.jsx    Bereich.jsx
  soustraction)       geneKan- (court-     (bouton ⚠ +    (bloc Übergabe
        │             didaten   circuit)    veille auto)   du salarié)
        │                │                      │
        ▼                ▼                      ▼
  ÉCRAN Material-QR  ÉCRITURE AUTOMATIQUE   repository#fehlschlagVerbuchen
  ▸ Übersicht        (System, 14 jours)     [LA PORTE — refuse avec motif]
```

**Arêtes établies par une mesure, pas par prudence** :
`transferBuchen` **→** `uebergabeArt: "depot"` par défaut (lu au code, `repository.js`
l. 512) **→** remise muette : c'est ainsi que les trois fantômes de production sont nés.
`fehlgeschlageneKandidaten` **→** `fehlschlagVerbuchen` **sans main humaine**
(`MaterialVerfolgung.jsx` l. 87-95, lu au code, échéances calculées 03/04.09.2026).

**PREUVES RENDUES `STALE` PAR CE CORRECTIF : aucune.** Les lecteurs corrigés rendaient
**moins** de lignes fantômes et **aucune** valeur métier ne change pour les positions
réellement dehors — re-mesuré à l'écran dans le même tick : `T12-C · 3 · Alex Nguefack`,
`T12-A · 1 · T4-MA-STORNO`, KPI `1 · 2 · 4 · 0`, `RÜCKGABEN OFFEN (2)`, tous **identiques
au boot**. Les preuves du `n°306` (`materialPlanStatus`, repli) et du `n°264`
(`traegerAnteile`) traversent ces fichiers et restent `VALID` : elles sont re-mesurées
ci-dessus, à l'écran, sur le chunk neuf.

---

## `n°313` — L'HABIT D'UNE PRIORITÉ DE NOTIFICATION (21.08.2026)

**NŒUD NEUF — `lib/aktionen.js#prioKlasse`**, autorité unique de l'habit
d'affichage d'une priorité. Toutes les arêtes ci-dessous sont **citées au
code**, aucune n'est ajoutée « par prudence ».

### ARÊTES AMONT — QUI ÉCRIT LE MOT (vérifiées une par une, 21.08)

    fuhrpark/repository.js l.416/427/475/478/496/532/536/545/552
        --fpMelden--> notificationsRepository.sende  (hoch | normal)
    fuhrpark/components/FuhrparkWaechter.jsx l.42
        --sendeAlle--> (kritisch | hoch | normal), source tuevMeldungStufen [60,30,7]
    verwaltung/components/VerwaltungBereich.jsx l.76
        --sende--> (hoch si ABGELAUFEN | wichtig si laeuft_ab)     <-- LE CAS PHARE
    kraftstoff/logic.js#MAHN_STUFEN --KraftstoffWaechter l.58--> (normal|wichtig|kritisch)
    kraftstoff/repository.js l.849/973/1228 --melde--> (normal)
    abwesenheit/logic.js#AU_MAHN_STUFEN --AbwesenheitWaechter l.55--> (normal|wichtig|kritisch)
    ln/klaerung.js l.108 · lohn/klaerung.js l.153 --melde--> (normal)
    fahrgemeinschaft/components/FgNichtOptimiert.jsx l.23 --sendeAlle--> (warnung)
    fahrgemeinschaft/repository.js l.623 --melde--> (warnung)
    unterkunft/repository.js l.391 / l.700 --melde--> (warnung)
    notifications/ereignisse.js (tous les builders) --> (info | wichtig | kritisch)

### ARÊTE COUPÉE — CE QUI N'ATTEINT PAS CE NŒUD (correction d'inventaire)

    material/logic.js l.1767 (rueckgabe_faellig, "hoch")
    material/logic.js l.1786 (nachbestellen, "hoch"|"mittel")
    material/logic.js l.1821 (ausgeben_geplant, "mittel")
        --> materialVorschlaege --> MaterialVorschlaege.jsx (kf-chip) + VOR_RANG
        ==> VORSCHLÄGE, PAS DES NOTIFICATIONS. N'atteignent JAMAIS `nc-item`.
        La ligne de file l.172 les comptait à tort ; l'arête n'existe pas.

### ARÊTES AVAL — QUI LIT LE MOT

    n.prioritaet --> NotificationCenter.jsx l.47 --prioKlasse--> "nc-item p-X"
                 --> styles.js l.1937-1939 (.p-kritisch/.p-wichtig/.p-info)
                 --> border-left-color + .nc-dot background
                 --> ECRAN : cloche du profil (39 items mesures le 21.08)

    n.prioritaet --> notifications/logic.js#istOffen l.121-126     <-- AUTRE LECTEUR
                 --> #gruppiere l.141-147 (zuErledigen | infos)
                 --> NotificationCenter.jsx l.47 classe `erledigt`
                 --> styles.js l.1940 (opacity:.6) + compteur de la cloche
        ==> CE LECTEUR N'A PAS ETE TOUCHE. Il ignore exactement les memes mots
            (`hoch`, `normal`, `warnung` --> false). Mesure : les 8 items
            concernes portaient TOUS `erledigt`. Ligne `P2` ouverte.

    g.stufe --> NotificationCenter.jsx l.87-88 (ternaire) --> "nc-gruppe p-X"
        ==> NON TOUCHE (Q12 gelee). Re-mesure apres correctif : 12 en-tetes
            sur 12 toujours `p-info`, comme avant.

### ARÊTE DE DÉRIVATION — POURQUOI LA TABLE N'EST PAS NEUVE

    lib/aktionen.js#PRIO_WORT { hoch: "wichtig" }   --> prioKlasse("hoch") = "wichtig"
    NotificationCenter.jsx l.87-88 (stufe hoch -> p-wichtig, reste -> p-info)
    koordination/logic.js#TODO_PRIO ["info","wichtig","kritisch"] + l.96 "Unbekannte Priorität"
        ==> trois declarations concordantes de l'application elle-meme.

### CE QUE CETTE TOPOLOGIE REND `STALE`

**Rien.** Aucun `PASS` antérieur ne dépend de la couleur d'un bord de
notification : les preuves de la cloche portent sur des **compteurs**, des
**titres** et des **textes** (`n°144`, `n°163`, `n°234`, TEST 62 ③, TEST 63 ①),
et toutes ont été relues intactes ce tick — cloche **84 → 84**, 39 items, mêmes
titres. La seule preuve qui citait une classe est celle de la l.171 (Q12), et
elle porte sur `nc-gruppe`, **non touché et re-mesuré identique**.

---

## `notification.prioritaet` — UN FAIT, SIX MOTS ÉCRITS, QUATRE CONSOMMATEURS

Relevé le **21.08** (RETEST `P2` l.175). **Arêtes lues au code et vérifiées à
l'écran** ; aucune n'est supposée.

### Nœuds

| node_id | type | module/fait | source | état |
|---|---|---|---|---|
| `notif.prioritaet` | fait | champ d'une notification — contrat déclaré : **trois** valeurs `info`/`wichtig`/`kritisch` | `notifications/logic.js:8` | ACTIF |
| `notif.istOffen` | fonction | devoir : `kritisch` → accusé, `wichtig` → lecture, **tout le reste → aucun** | `notifications/logic.js:121-126` | ACTIF |
| `notif.PRIO_RANG` | fait | rang de tri de « Zu erledigen » — `?? 9` pour un mot inconnu | `notifications/logic.js:18`, lu l.135 | ACTIF |
| `notif.zaehleUngelesen` | fonction | **badge de la cloche** — `!gelesen_am`, n'appelle **jamais** `istOffen` | `notifications/logic.js:292-296` | ACTIF |
| `notif.pushUrgency` | fonction | urgency Web Push — `kritisch`→`high`, `wichtig`→`normal`, **reste→`low`** | `notifications/push.js:52-55` | ACTIF |
| `srv.pushUrgency` | fonction | **miroir serveur** de la précédente, même table | `supabase/functions/push-dispatch/index.ts:61-65`, appelé l.125 | ACTIF |
| `aktionen.prioKlasse` | fonction | habit (`p-kritisch`/`p-wichtig`/`p-info`) — `hoch`→`wichtig`, reste→`info` | `lib/aktionen.js:128-133` (`n°313`) | ACTIF |
| `ecran.cloche` | écran | `NotificationCenter` — sections `Zu erledigen` / `Infos`, classe `erledigt` | `NotificationCenter.jsx:38,54,122,200,216` | ACTIF |
| `prod.dokumentAblauf` | fonction | producteur — **une ligne, deux mots** : expiré→`hoch`, va expirer→`wichtig` | `VerwaltungBereich.jsx:76` | ACTIF |
| `prod.fzTuev` | fonction | producteur — échelle 60 j→`normal`, 30 j→`hoch`, 7 j→`kritisch` (Wortlaut §193 (3)) | `FuhrparkWaechter.jsx:42` | ACTIF |

### Arêtes

| from | relation | to | preuve | dernier commit |
|---|---|---|---|---|
| `prod.dokumentAblauf` | `WRITES` | `notif.prioritaet` | mesuré à l'écran 21.08 : `Dokument ABGELAUFEN` (=`hoch`) et `Dokument läuft ab` (=`wichtig`), même ligne de code | c6845c57 |
| `prod.fzTuev` | `WRITES` | `notif.prioritaet` | mesuré 21.08 sur `FINALTEST-FZ-02` : les 3 échelons présents, 6 notifications | c6845c57 |
| `notif.prioritaet` | `READS` | `notif.istOffen` | `logic.js:123-124` ; joué : `hoch`/`normal`/`warnung` → `INFOS` + `erledigt` (opacité 0.6) | c6845c57 |
| `notif.istOffen` | `DECIDES` | `ecran.cloche` (section) | `gruppiere` l.143 → `zuErledigen`/`infos` ; différentiel joué `Woche→Heute` : 40 → 1 | c6845c57 |
| `notif.prioritaet` | `READS` | `notif.PRIO_RANG` | `logic.js:135` ; `hoch` → rang **9**, sous `info` (2) — **latent**, `hoch` n'atteint pas `zuErledigen` aujourd'hui | c6845c57 |
| `notif.prioritaet` | `READS` | `notif.pushUrgency` → `srv.pushUrgency` | `push.js:52-55` et `push-dispatch/index.ts:61-65` (l.125) ; `hoch` → **`low`** | c6845c57 |
| `notif.prioritaet` | `READS` | `aktionen.prioKlasse` | `NotificationCenter.jsx:54` ; joué : `hoch` → bord `rgb(176,106,34)` (`n°313`) | b21c4edf |
| `notif.gelesen_am` | `DECIDES` | `notif.zaehleUngelesen` → badge | **arête NÉGATIVE prouvée** : le badge **ne dépend pas** d'`istOffen` — recalcul sur 171 lignes = **84** = badge affiché ; différentiel `Woche→Heute` : `zuErledigen` 40→1, badge **84→84** | c6845c57 |

**CE QUE CE SOUS-GRAPHE ÉTABLIT** : `notif.prioritaet` a **quatre**
consommateurs, dont **un hors de l'application** (le miroir serveur du push).
Trois d'entre eux font retomber un mot inconnu sur le traitement le plus
faible, **sans erreur ni log** ; le quatrième (`prioKlasse`) a été réparé au
`n°313`. **L'arête négative badge↮istOffen est aussi importante que les
autres** : c'est elle qui a démenti la prémisse de la l.175.

**GEL** : aucune de ces arêtes ne sera modifiée avant la réponse à `Q13`.

---

## `n°314` — L'ANNONCE D'UN RETOUR EST CE QUI RENTRE (RETEST `P3` l.174) · 21.08.2026

**ARÊTES ÉTABLIES CE TICK — toutes lues dans le code ou mesurées à l'écran, aucune ajoutée « par prudence ».**

```
                       ┌──────────────────────────────────────────────┐
  geste écran          │  MaterialVerfolgung.jsx ▸ 🕓 Journal          │
                       └──────────────────────────────────────────────┘
                            │                          │
              ⚠ Nicht angekommen              ↩ Storno (LIGNE)
                            │                          │
      logic#uebergabeUnterwegsMenge     logic#artikelStand().jeBaustelle
        (part de CETTE remise)            ∩ mengeZahl(b.menge)  → Math.min
                            │                          │
                    ANNONCE « d/g »            ANNONCE « r/g »
                            │                          │
                 repo#fehlschlagVerbuchen     repo#ausgabeStornieren
                  (MÊME plafond, l.437)        (MÊME plafond, l.583)
                            │                          │
                            └───────► mouvement `rueckgabe` ◄────────┘
                                             │
                             logic#artikelStand → carte 📦 Artikel
                                             │
                                     invariant MATERIAL
```

* **NOUVELLE ARÊTE** `logic#uebergabeUnterwegsMenge` → **boîte du Fehlschlag** (3ᵉ consommateur,
  après la porte et `MaterialMaBereich.jsx` l.175). Établie par le code **et** par l'écran :
  `2/4` annoncé, `2` booké.
* **NOUVELLE ARÊTE** `logic#artikelStand().jeBaustelle` → **boîte du Storno de ligne**.
  Le calcul est **le même que `repository.js` l.580-583**, ligne pour ligne — pas un
  second calcul, un **miroir volontaire**, et le banc ⑬ l'épingle.
* **ARÊTE NON CRÉÉE, ET C'EST UN RÉSULTAT** : `uebergabeUnterwegsMenge` **ne va pas** vers la
  boîte du Storno. Les deux plafonds sont **des faits différents** — sur une sortie `direkt`
  le premier vaut `0` là où le Storno rendra `1` (banc ⑤). Les brancher aurait fabriqué un
  troisième nombre faux.
* **ARÊTE PRÉEXISTANTE CONFIRMÉE INTACTE** : `logic#stornoReichweite` → boîte du Storno de
  **position** (`n°261`). Non touchée, relue au banc ⑬.
* **ARÊTE VERS `n°148`** : les deux boîtes → l'expression littérale
  `(artById.get(b.artikelId)||{}).name||b.artikelId` que le banc `n148` ⑤bis **compte**.
  Mesurée en négatif : la première écriture du correctif l'a cassée (2 → 1), la suite l'a
  dit, le correctif a été réécrit. **Cette arête est fragile et doit rester nommée.**

---

---

## Nœuds et arêtes établis par la RETEST `P3` l.176 / `n°315` · 21.08.2026

**Chaque arête est citée par son chemin de code ou par la mesure d'écran qui l'établit.
Aucune n'est ajoutée « par prudence ».**

**Nœuds neufs**

* `unterkunft/repository.js#zieheKapazitaetZurueck` — *fonction neuve* : le pendant du
  `melde`, sur le même id déterministe.
* fait : **« ce logement déborde-t-il ? »** — autorité unique `kapazitaetsBilanz`
  (`ueberplant || ueberbelegt`), désormais lue dans **les deux sens**.

**Arêtes (écrivain → déclencheur → consommateur → écran)**

```
kapazitaetsBilanz.ueberplant/.ueberbelegt   (autorité du fait)
        │
        ├─ VRAI  → pruefeKapazitaet → melde(uk-kap:<drole>:<uid>) → notificationsRepository.sende
        │                                   → state:notifv2 → list(who) → gruppiere → INFOS
        │                                   → prioKlasse("warnung")="info" → nc-item p-info erledigt
        │                                   → zaehleUngelesen → badge  [mesuré 84→88, 86→90, 88→92]
        │
        └─ FAUX  → pruefeKapazitaet → zieheKapazitaetZurueck → notificationsRepository.zurueckziehen
                                            → state:notifv2 → badge         [mesuré 90→88, 88→86]

appelants de pruefeKapazitaet :  _zuordnungen.anlegen (existait)
                                 _zuordnungen.aendern (existait)
                                 _zuordnungen.beenden (AJOUTÉ n°315)
appelants directs du retrait  :  _roh.loeschen        (AJOUTÉ n°315)  [mesuré 92→90]
                                 _roh.aendern         (AJOUTÉ n°315, retrait SEUL)
```

**Ce que ces arêtes invalident ou n'invalident pas**

* `notifications/**` et `lib/aktionen.js` : **non touchés** → les preuves `n°313` (habit),
  `n°266` (sortie des sentinelles), `n°265`, `n°234` restent `VALID`.
* `unterkunft/**` : modifié → tous ses bancs (`n97`, `n99`, `n100`-`n106`, `n125`, `n149`,
  `n150`, `n253`-`n256`, `konzept-repository`, `konzept-logik`, `optimierung`) ont été
  **rejoués verts** dans la suite complète (571/571, 8 777/8 777). Aucun `STALE`.
* Le KPI `KAPAZITÄT GESAMT` et la carte `Unterkünfte` lisent **le même**
  `kapazitaetsBilanz` : ils ont été **re-mesurés identiques au sol** (`1/14 · 13 frei`,
  `7.14 % genutzt`) après la suppression du semis.

**Arête connue et NON parcourue, écrite pour ne pas se croire complet**

`UnterkunftUebersicht.jsx` (`useEffect` l.187-214) → `uk-zahlung:*` / `uk-vertrag:*` →
`sende` → cloche : cette arête **n'a pas de retour**. Le fait de clôture (« le loyer est
payé », « le contrat est terminé ») quitte la liste `faelligkeiten`/`vertragsAlarm` et
**personne ne retire l'avis**. Recensée, enfilée `P2`, **non corrigée** — mécanisme de
rendu, pas de geste métier, et l'outil existant (`raeumeAuf`, `n°266`) porte une garde
explicite (« un soll vide sur une donnée absente ne se distingue pas d'un problème
résolu ») qui demande sa propre preuve d'écran.

---

### 21.08 · `n°316` — L'ARÊTE DE RETOUR EXISTE ENFIN (RETEST `P2` l.180)

L'arête sans retour décrite juste au-dessus **est fermée**. Topologie mise à jour :

```
[ écran Verträge & Zahlungen ]
   ├─ 💶 erfassen  ─────────────→ unterkunftZahlungRepository.erfassen
   ├─ ⏹ Vertrag beenden ───────→ unterkunftVertragRepository.beenden
   └─ 📅 Zahlungsplan bis heute → unterkunftZahlungRepository.planErzeugen
                                          │
                                          ▼  (invalidiere → useQuery)
[ UnterkunftUebersicht ]  faelligkeiten  = zahlungen  ⨯ zahlungStatus
                          vertragsAlarm = vertraege ⨯ (§11.4, kuendigungsDeadline)
                                          │
              ┌───────────────────────────┴───────────────────────────┐
              ▼  ENTRER                                    SORTIR  ▼
   notificationsRepository.sendeAlle(lot)      notificationsRepository.raeumeAuf
   ids: uk-zahlung:<drole>:<z.id>                praefix uk-zahlung: / uk-vertrag:
        uk-vertrag:<drole>:<art>:<v.id>          typen  (2 + 2)
              │                                  sollIds = LES MÊMES ids
              └───────────────┬──────────────────────────┘
                              ▼
        hinfaelligeMeldungIds → zurueckziehenAlle → state:notifv2
                              ▼
        notifications/logic: gruppiere · istOffen · zaehleUngelesen
                              ▼
                    NotificationCenter · badge .nbell
```

**ARÊTES NEUVES, ÉTABLIES PAR LE CODE ET MESURÉES À L'ÉCRAN**

| source | → | cible | établie par |
|---|---|---|---|
| `UnterkunftBereich` (`qU/qV/qZa/qR.isSuccess`) | → | `UnterkunftUebersicht` prop `geladen` | le garde du `n°266` vit chez l'appelant |
| `UnterkunftUebersicht` (effet des rappels) | → | `notificationsRepository#sendeAlle` | remplace `#sende` non attendu — l'ordre est la condition du correctif |
| `UnterkunftUebersicht` (effet des rappels) | → | `notificationsRepository#raeumeAuf` ×2 | une marque par famille (`uk-zahlung:` / `uk-vertrag:`) |
| `unterkunftZahlungRepository#erfassen` | → | `zahlungStatus` = `Bezahlt` | → sort de `faelligkeiten` → sort du soll → **retrait** |
| `unterkunftVertragRepository#beenden` | → | `v.status = "Beendet"` | → sort de `vertragsAlarm` → sort du soll → **retrait** (les **deux** `art`) |
| `kuendigungsDeadline(v) < heute` | → | `kr < 0` | → sort de `vertragsAlarm` **sans aucun geste** → **retrait au prochain rendu** |
| objet supprimé (Unterkunft/Vertrag disparus) | → | absence du soll | → **retrait**, ce qu'un retrait AU GESTE (`n°315`) ne sait pas faire |

**NŒUDS IMPACTÉS PAR CE CHANGEMENT, ET CE QU'ILS DEVIENNENT** — `UnterkunftUebersicht.jsx`
et `UnterkunftBereich.jsx` sont les **seuls** fichiers touchés. Ils ne sont consommés par
aucune autre vue (`UnterkunftBereich` est monté par `App` seul, `UnterkunftUebersicht` par
`UnterkunftBereich` seul). Aucune fonction exportée de `logic.js` ou `repository.js` n'est
modifiée → **aucun PASS n'est marqué `STALE`**, et la traversée d'impact s'arrête ici.

⚠ **ARÊTE VOLONTAIREMENT NON POSÉE** : `uk-kap:*` (famille du `n°315`) et
`uk-belegt-namenlos:*` restent **hors** de ce balayage. La première est posée par un
**geste** du repository et n'a aucun endroit qui repasse devant l'ensemble des maisons ;
la seconde n'a **aucun fait de clôture calculé**. Les deux restent en file `P3`.

---

## `n°317` — LE PLAFOND D'UN GESTE, LU AVANT LA QUESTION (RETEST `P3` l.178) · 21.08.2026

**LE FAIT** : « ce geste peut-il aboutir ? ». Deux gestes, donc **deux faits distincts**,
qu'il ne faut jamais confondre (le banc ⑤ le prouve en montrant qu'ils divergent sur le
même objet).

| fait | autorité (source unique) | écrivains du fait | déclencheur | consommateurs |
|---|---|---|---|---|
| « le Storno de cette ligne peut aboutir » | `logic.js#artikelStand(...).jeBaustelle[chantier]`, borné par `menge` | `repository#bewegungBuchen` (ausgabe / rueckgabe / transfert), `#ausgabeStornieren`, `#fehlschlagVerbuchen` | tout mouvement sur le couple (article, chantier) | ① **porte** `repository#ausgabeStornieren` l.583-584 (refuse) ② **écran** `MaterialVerfolgung.jsx` garde `if(!(rueck>0))` **[NŒUD NEUF]** ③ **annonce** de la boîte `n/gesamt` (`n°314`) ④ section **RÜCKGABEN OFFEN** via `#offeneRueckgaben` ⑤ KPI `#verfolgungKennzahlen` |
| « cette remise a encore de la marchandise en route » | `logic.js#uebergabeUnterwegsMenge` | idem | idem | ① **porte** `repository#fehlschlagVerbuchen` l.437-439 ② **masque de rendu** `#uebergabeNochUnterwegs` (`n°311`) ③ **écran** garde `if(!(draussen>0))` **[NŒUD NEUF]** ④ veille des 14 jours `#fehlgeschlageneKandidaten` ⑤ carte du salarié (`n°312`) |

**L'ARÊTE QUE CE TICK POSE** — et c'est la seule :

    écran (avant la boîte)  ──lit──▶  MÊME plafond que la porte  ◀──lit──  porte (avant d'écrire)

Le lecteur neuf est **en amont** de la question posée à l'utilisateur ; l'ancien reste en
place, inchangé. Ce n'est donc pas un déplacement d'autorité mais un **second lecteur** de
la même — et le banc ⑬ interdit qu'ils dérivent, en comparant le `e.message` de la porte
**appelée** à la chaîne trouvée dans la source de l'écran.

**L'ARÊTE QUE CE TICK RÉVÈLE, SANS LA CHANGER** — le recensement du ⓪ ne tient que parce
qu'elle existe :

    #artikelStand().jeBaustelle ──▶ #offeneRueckgaben ──▶ section « RÜCKGABEN OFFEN »
                                └──▶ plafond du ↩ Storno de chaque ligne du Journal

Les deux sections du **même écran** lisent la même carte. C'est ce qui a permis de compter
**18 vivants / 21 morts sur 39** sans ouvrir 39 boîtes — et le banc ⑥ rejoue le croisement
au calcul pour que la méthode soit prouvée, pas seulement utilisée.

**NŒUDS IMPACTÉS PAR CE CHANGEMENT, ET CE QU'ILS DEVIENNENT** — `MaterialVerfolgung.jsx`
est le **seul** fichier de code touché (`i18n.auto.js` est additif : +2 clés, aucune
modifiée). Il est monté par `material/index.js` et `legacy/App.jsx`, et n'est consommé par
aucune autre vue. **Aucune fonction exportée de `logic.js` ou `repository.js` n'est
modifiée** → **aucun PASS n'est marqué `STALE`**, et la traversée d'impact s'arrête ici.
Les bancs qui épinglent ce fichier (`n°148`, `n°261`, `n°311`, `n°312`, `n°314` ⑬) sont
verts dans la suite complète.

⚠ **ARÊTE VOLONTAIREMENT NON POSÉE** : « le plafond du Storno devrait-il être la part de
CETTE remise plutôt que le stand de la POSITION ? ». Mesurée et nommée (banc ④ : sur un
chantier portant deux remises dont une soldée, la soldée reste offerte — **parce que la
porte fera pareil**). Le garde **suit** la porte ; changer ce fait-là déplacerait
l'autorité et serait une autre unité, avec son propre différentiel d'écran.


## `n°318` — L'AVIS DE CAPACITÉ REÇOIT UN SECOND CHEMIN DE SORTIE · 21.08.2026

**ARÊTE NEUVE, ÉTABLIE PAR LE CODE ET JOUÉE À L'ÉCRAN** :

```
unterkunft/logic.js#kapazitaetsBilanz   (le FAIT : cette maison déborde-t-elle ?)
        │
        ├─▶ unterkunft/repository.js#pruefeKapazitaet   ── ÉMET ──▶ uk-kap:<drole>:<id>
        │        └─▶ #zieheKapazitaetZurueck   ── RETIRE ──▶ (4 gestes, objet EXISTANT)
        │
        └─▶ UnterkunftUebersicht.jsx (effet, garde `geladen`)   ── SOLL ──▶
                 notifications/repository.js#raeumeAuf
                   └─▶ #meldungenVomTyp ─▶ ereignisse.js#hinfaelligeMeldungIds
                        └─▶ #zurueckziehenAlle ─▶ notifications/logic.js#gruppiere
                             └─▶ NotificationCenter (l'écran du destinataire)
```

**CE QUE CETTE ARÊTE AJOUTE** : `kapazitaetsBilanz` avait **un** consommateur décisionnel pour
la cloche (`pruefeKapazitaet`, au geste) ; il en a **deux**, et ils lisent **la même** fonction.
Ce n'est donc **pas** une seconde autorité — c'est la **même** règle appliquée à un moment que
le geste ne peut pas atteindre. C'est exactement la forme posée par le `n°268` pour
`material_ausgegeben` et `material_bestand_niedrig`.

**NŒUDS IMPACTÉS, ET CE QU'ILS DEVIENNENT** — `UnterkunftUebersicht.jsx` est le **seul** fichier
de code touché. **Aucune fonction exportée de `logic.js`, `repository.js`, `aufraeumen.js` ou
`ereignisse.js` n'est modifiée** → **aucun `PASS` n'est marqué `STALE`**, et la traversée
d'impact s'arrête au composant. Les bancs qui épinglent ce fichier (`n°256`, `n°316`, et
désormais `n°318`) sont **verts** dans la suite complète (574 fichiers, 8 832 cas). Le seul
ajustement est l'assertion du `n°316` sur le tableau de dépendances, **élargie** parce que la
liste a réellement grandi.

⚠ **ARÊTE MESURÉE ET VOLONTAIREMENT NON POSÉE** : `aufraeumen.js#zerlege` → les **six** familles
dont l'id porte le destinataire en 2ᵉ segment (`uk-kap`, `uk-belegt-namenlos`, `fg-vorschlag`,
`fg-storno`, `stat-alarm`, `nt-ein`). `zerlege` rendrait `refId = <drole>` pour toutes.
L'arête **n'existe pas aujourd'hui** parce qu'aucune de ces familles n'est dans `PRUEFBARE` —
elle naîtrait au premier enrôlement. Le banc `n°318` ⑭ garde cette porte fermée.

---

## `n°319` (21.08) — un nœud d'autorité neuf : `gleicherName`

**NŒUD** : `lib/format.js#gleicherName(a, b)` — « ces deux noms désignent-ils la même
personne ? ». Créé ce tick ; il n'existait pas, la question était répondue en cinq endroits.

**ARÊTES ÉTABLIES** (chacune lue dans le code, aucune supposée) :

| lecteur | ce qu'il en tire | consommateur en aval | écran |
|---|---|---|---|
| `UnterkunftHaeuser.jsx` l.174 (`belegen`) | le `maId` de l'occupant | `unterkunftZuordnen` → `unterkunftRepository#belegen` → `melde(uk-belegt:<maId>)` **ou** `melde(uk-belegt-namenlos:<drole>:<b.id>)` | cloche du Mitarbeiter · cloche Dispo `unterkunft` |
| `unterkunft/logic.js` l.87 (`maUnterkunftAm`) | la maison d'un homme à une date | colonne 🏠 de l'Einsatztabelle · `maHausStatus` | Wochenplan |
| `unterkunft/repository.js` l.247 (`tagSetzen`) | quelles périodes bougent au déménagement | `state:unterkunft` | 🏠 Unterkünfte |
| `UnterkunftBereich.jsx` l.46 (`startVon`) | `m.start`, l'adresse de départ | `planEintraege` → `maBedarfStufe` → `naehe` | Übersicht · Baustellen |
| `FgVorschlaege.jsx` l.71 | `m.start`, à géocoder | `geocode` → `koords` → propositions de covoiturage | Fahrgemeinschaft |

**ARÊTE AVAL DÉCOUVERTE ET MESURÉE CE TICK** :
`belegen` → `b.maId` → `unterkunft/logic.js#doppelBelegungen` l.323 (`k = b.maId ||
clean(b.name)`) → `UnterkunftUebersicht.jsx` l.127 → puce **`DOPPELT`** du panneau
« KOSTET FÜR NICHTS · OFFENE MIETEN · FRISTEN » (l.451 : elle **compte** dans le total).
La puce **imprime la clé** — c'est par elle que la preuve d'écran a pu être positive.

**ARÊTE MONÉTAIRE, ÉTABLIE PAR LA MESURE (aucune supposition)** :
`belegen` → `u.belegungen[].von` → `logic.js#aktivAb` l.368 (min de vertragsBeginn, première
occupation, premier paiement) → `#monatsKostenAm` l.207 → `#sollKostenMonat` →
`#aufteilungJeBaustelle` l.820 → `UnterkunftUebersicht.jsx` l.76-86 → KPI **`MIETE GESAMT /
MONAT`** et **`LEERSTAND`**. Mesurée à l'aller **+900,00 €** et au retour **−900,00 €**.
⚠ **Une simple occupation touche donc un chiffre d'argent** — arête à connaître avant tout
semis dans ce module.

**RETEST ENQUEUÉ** : aucun nouveau. Les proofs traversant `maUnterkunftAm` et `tagSetzen` ont
été revalidées dans le même tick — le sol des six KPI est **identique** sur l'ancien et le
nouveau chunk, et la suite complète (575 fichiers / 8 850 cas) est verte.

## `n°319` — LE NŒUD `gleicherName` ET SES CINQ CONSOMMATEURS · 21.08.2026

Nœud neuf, **autorité** : `lib/format.js#gleicherName(a,b) = clean(a) === clean(b)`.
Fait porté : « **ce nom désigne-t-il le même homme ?** ». Arêtes **établies par le code lu**,
pas supposées :

```
saisie libre du champ « NAME (FREI ODER AUS DER LISTE) »  (UnterkunftHaeuser.jsx l.172)
        |
        v
lib/format.js#gleicherName            <-- AUTORITE UNIQUE (Unterkunft + Fahrgemeinschaft)
        |
        +--> unterkunft/logic.js l.87  #maUnterkunftAm
        |         +--> UnterkunftBereich.jsx l.52  #startVon --> maBedarfStufe --> plan du jour
        |         +--> FgVorschlaege.jsx l.75      --> point de ramassage du covoiturage
        |
        +--> unterkunft/repository.js l.247  #tagSetzen     --> state:unterkunft
        |
        +--> UnterkunftHaeuser.jsx l.182  (resolution de l'occupant au geste)
                  |
                  +-- maId trouve --> repository.js l.199  melde uk-belegt:<maId>      (l homme est prevenu)
                  +-- maId absent --> repository.js l.212  melde uk-belegt-namenlos:*  (cloche SANS PORTE DE SORTIE, l.182 / Q14)
                  |
                  v
        unterkunft/logic.js #doppelBelegungen   (groupe par b.maId || clean(b.name))
                  |
                  v
        UnterkunftUebersicht  panneau KOSTET FUER NICHTS  --> puce DOPPELT (imprime la cle retenue)
```

⚠ **ARÊTE MANQUANTE, MESURÉE ET NOMMÉE** : `kraftstoff/hooks.js` l.167 déclare un
`gleicherName` **local** — donc **hors** de ce graphe, et hors de l'assertion d'unicité du banc
`n319` ⑩ qui n'épingle que les `export const`. Sa sémantique est **plus permissive**
(`toLowerCase()` en plus). Consommateur : `useMeineSchichten` l.220, qui décide **quelles
Schichten un salarié voit** dans le Stepper de la Kraftstoff-Anfrage. Le même fait a donc
**deux autorités** à l'échelle de l'application. Ligne `P2` ouverte en `RETEST-QUEUE`,
**non tranchée** : la direction de l'alignement doit être mesurée avant d'être choisie.

**Traversée d'impact effectuée pour le `n°319`** : les deux sites de `logic.js`/`repository.js`
conservent une sémantique **identique** (seul le nom de l'appel change) ; les trois sites
d'écran sont **élargis**, donc aucun cas auparavant reconnu ne cesse de l'être. **Aucun PASS
n'est marqué `STALE`** ; la suite complète est verte (`575/575` fichiers, `8 850` cas),
`n315`/`n316`/`n318` compris.

## 21.08 · `n°320` — L'APPARIEMENT DE NOMS EST UN NŒUD, PAS UNE ARÊTE

`lib/format.js#gleicherName` devient un **nœud d'autorité** lu par 8 fichiers
supplémentaires. Arêtes établies **par lecture du code et rejeu à l'écran** :

* `gleicherName` → `woche.js#nextShifts` → `App.jsx` l.8688 / l.9027 /
  `buildICS` l.9083 → **écran `Plan` du MA** (rejoué)
* `gleicherName` → `woche.js#absKey` → `buildAbsences` / `isAbsent` →
  cartes `ABWESEND`/`KRANK`, `Freie Tage`, avertissement « krankgemeldet »,
  `teamHatSakra` (`n°341`, numéroté `n°108` jusqu'au 26.08) → **écran `Plan`
  du MA** (rejoué)
* `gleicherName` → `App.jsx#MaPlan` l.8943 → compteur, cartes, `Freie Tage`
  (rejoué — **c'est ce site que l'écran a dénoncé après le 1er correctif**)
* `gleicherName` → `lohn.js#maByName` → `lohn.js` l.246 (**matricule DATEV**)
  · `modules/lohn/logic.js` l.179 (**`zuschlaegeErlaubt` — droit aux
  majorations**) · `woche.js` l.425 (téléphone de l'équipe) → **NON rejoué**
* `gleicherName` → `App.jsx#printLohnabrechnung` l.6721 → **bulletin PDF** —
  NON rejoué
* `gleicherName` → `planNachricht.js` → **message WhatsApp** — NON rejoué
* `gleicherName` → `ln/logic.js#istSakra`, `#istLnZustaendig`,
  `#istLnPflichtig` → écran LN du MA — NON rejoué
* `gleicherName` → `chat/logic.js` → fils de Schicht du MA — NON rejoué
* `gleicherName` → `bestaetigung/logic.js#zaehlende`, `repository.js`,
  `UnbestaetigtBoard.jsx` → tableau de confirmation — NON rejoué
* `gleicherName` → `components/MaSearch.jsx` → recherche globale du MA — NON rejoué

**Arête NON créée, volontairement** : `kraftstoff/hooks.js#useMeineSchichten`
et `einsatzsteuerung/logic.js#maSuchen` gardent leur propre définition
(`toLowerCase`). Ce n'est pas un oubli : c'est **`Q15`**.

**STALE enfilés** : toute preuve antérieure passant par `maByName`, le
bulletin de paie, le message WhatsApp, le LN, le chat ou la Bestätigung est
**élargie et non rétrécie** (`gleicherName` reconnaît tout ce que `===`
reconnaissait) — aucun `PASS` existant n'est invalidé, mais la ligne `P1`
neuve de la file les fait rejouer à l'écran.


---

## 21.08 — arêtes établies par le rejeu à l'écran des 8 surfaces (`n°321`)

**Arêtes CONFIRMÉES vertes** (le nom divergent traverse et l'écran rend juste) :
`stammdaten.mitarbeiter[].name` → `gleicherName` → `planNachricht.js` →
écran **WhatsApp** · → `ln/logic.js` → écran **Leistungsnachweise**
(`ganzes Team`) · → `chat/logic.js` → **fils de Schicht** · →
`bestaetigung/*` → **tableau de Bestätigung** · → `MaSearch.jsx` →
**recherche globale** · → `woche.js#nextShifts`/`isAbsent` → **Plan du
salarié**. Ces six arêtes sont désormais prouvées **à l'écran**, plus
seulement au banc.

**Arêtes ROMPUES, et elles ne passent pas par une comparaison** :

* `stammdaten…name` → `App.jsx` l.9351 `computeWeek(w).perMA[name]` →
  **`Stunden ▸ VERLAUF`**. La clé est posée BRUTE par `lib/woche.js` l.351
  (`nm=(e)=>e.name`, nom de cellule de plan) et demandée CANONIQUE. Nœud
  d'index, pas nœud de comparaison.
* `stammdaten…name` → `verwaltung/logic.js` l.549 (`a.name !== ma.name`) →
  `belegteTageAusFakten` → `verdraengteUrlaubstage` →
  **`Stunden ▸ Genommen`**. Rejoint le chemin du `n°235`.
* `stammdaten…name` → `LohnBereich.jsx` l.148 `map.set(ma.name, kats)` ⇄
  l.396 `katsJeMa.get(A.name)` → **puces `🤒 KRANK` / `🏖 URLAUB` du
  `Lohn-Monat`**.

**TOPOLOGIE NOUVELLE, À RETENIR** : le graphe portait jusqu'ici des arêtes
« un lecteur compare un nom ». Ce tick en ajoute une classe distincte —
« un lecteur INDEXE par un nom ». Elles se corrigent autrement, et un
balayage qui ne cherche que des opérateurs ne les voit pas.

---

## 21.08.2026 · `n°321` — la classe d'arête « indexe par un nom » a maintenant son nœud

**NŒUD NEUF, ET IL EST L'AUTORITÉ** :
`lib/format.js#namensSchluessel` — « la clé sous laquelle une personne est
rangée ». `lib/format.js#gleicherName` **en dérive** : l'arête entre les deux
est de type *définition*, pas de type *convention* — c'est ce qui interdit
désormais leur divergence (le piège du `n°319`).

**ARÊTES « INDEXE PAR UN NOM » — écrivain de clé → lecteur de clé** (toutes
placées sous le nœud d'autorité par le commit `11431731`) :

| clé | posée par | demandée par | écran |
|---|---|---|---|
| `perMA[nom]` | `woche.js#computeWeek` l.351 | `App.jsx` l.9351 (`Verlauf` du MA) · `App.jsx` l.4583 (Wochenbilanz) | `Mitarbeiter ▸ Stunden ▸ VERLAUF` ⭐ mesuré |
| `weekAuslastung[nom]` | `woche.js` l.433 | `App.jsx#auslChip` · `kandidatScore` · `scoreBeitraege` | pastille `Σ h/W` du `Wochenplan` |
| `arbzg["nom\|jour"]` | `planungsAssistent.js#arbzgMap` | `App.jsx` l.3347 · `kandidatScore` · `scoreBeitraege` | avertissement **ArbZG** du `Wochenplan` |
| `ruheJeTag["nom\|kw\|jour"]` | `App.jsx` l.2512 ∘ `woche.js#ruheVerstoesse` | `App.jsx#ruheChip` | pastille **repos < 11 h** |
| `monthH[nom]` | `App.jsx` l.2467 | `App.jsx` l.3347 | charge du mois du candidat |
| `map[nom]` de `berechneLohnMonat` | `lohn/logic.js` l.239 (**cellule**) **et** l.266 (**Stammdaten**) | `LohnBereich.jsx` · `pruefassistent.js` · `LohnabzuegeTab.jsx` · exports CSV/DATEV | `Lohn (automatisch)` ⭐ mesuré |
| `katsJeMa[nom]` | `LohnBereich.jsx` l.148 | `LohnBereich.jsx` l.396 | puces `🤒 KRANK` / `🏖 URLAUB` ⭐ mesuré |
| `m[nom]` du `Lohn-Monat` legacy | `App.jsx` l.6828 (**cellule**) **et** l.6856 (**Stammdaten**) | `App.jsx` `Object.entries(rows)` + CSV/DATEV | `Lohn-Monat` legacy |
| `perMA[nom]` du Zahlen-Cockpit | `App.jsx` l.4738 | `App.jsx` l.4773 + KPI `maN` | `Monat & Statistik` |

⭐ **CE QUE CE TICK APPREND SUR LE GRAPHE, ET QUI VAUT POUR LA SUITE** : quand
une carte est remplie par **DEUX portes** (`berechneLohnMonat`, le `Lohn-Monat`
legacy), l'arête à surveiller n'est pas *écrivain → lecteur* mais
**écrivain ↔ écrivain** : deux portes qui posent la même carte sous deux
conventions produisent un objet métier **dédoublé**, et aucun lecteur ne peut
le rattraper. Les deux sites du tick sont de cette forme.

**ARÊTE `chat/repository.js#maByNameSafe` → `lib/lohn.js#maByName`** : la copie
locale a été ramenée sous l'autorité. **Troisième** occurrence de ce motif
(après `n°276` et `n°319`) — chercher les `find(m => m.name === …)` locaux est
donc une **sonde permanente**, pas un balayage ponctuel.

---

## 21.08 · défaut `n°322` — arêtes établies par la mesure, pas par prudence

### Le nœud partagé, et la bifurcation qui l'a trahi

`selMa` (le nom choisi dans le sélecteur `Mitarbeiter` du `Lohn-Monat` legacy,
**valeur issue des Stammdaten**) alimente **DEUX chemins depuis la même page** :

```
selMa ──┬─→ printLohnabrechnung (App.jsx l.6738)  ── gleicherName ──→ bulletin PDF        ✅
        │        └─→ maByName ∘ rateFor (lib/lohn l.246) ─→ SATZ 22,00 € ─→ 88,00 €
        │
        └─→ maAll (App.jsx l.6977)  ── e.name === selMa (À L'OCTET) ──┬─→ maWochen ─→ WOCHEN-VERLAUF        ❌
                                                                      └─→ maMonat  ─→ AUGUST … IM DETAIL   ❌
```

**L'arête est citée, pas supposée** : les deux branches partent du même
`selMa`, mesurées au même instant, avec le même nom divergent, sur le même
écran — l'une rend `88,00 €`, l'autre « Keine Einsätze. ».

### L'arête que le module possédait déjà, et que l'écran n'empruntait pas

```
modules/lohn/logic.js#maVerlauf     l.347  ── gleicherName ──→ (même question, même paire)  ✅
modules/lohn/logic.js#maMonatDetail l.439  ── gleicherName ──→ (idem)                        ✅
legacy/App.jsx#LohnMonatView        l.6977 ── à l octet ─────→ (ne les appelait pas)         ❌
```

**Nouveau type d'arête à porter au graphe : `RÈGLE-EXISTANTE-NON-APPELÉE`.**
Ce n'est ni la famille (i) ni la (ii) au sens strict d'une valeur absente :
c'est un consommateur qui **réimplémente** une règle correcte disponible à
côté de lui. Le `n°322` en est le premier cas nommé ; c'est aussi ce qui rend
la **sonde permanente** nécessaire, car aucune recherche d'opérateur ne trouve
un appel **qui n'existe pas**.

### Les dix arêtes du balayage — consommateurs d'un nom entre DEUX sources

| site | consommateur | ce qui tombait sous nom divergent |
|---|---|---|
| `App.jsx` l.469 | accueil (`setWelcome`) | prénom et `id` de celui qui se connecte |
| `App.jsx` l.988 | `setActiveLang` | **la langue de l'app** — allemand au lieu du dossier |
| `App.jsx` l.3682 | `unterkunftRepository.tagSetzen` | écrivait **`maId: null`** — logé, rattaché à personne |
| `App.jsx` l.4640 | `startOf` → Fahrgemeinschaft | la tournée partait de nulle part |
| `App.jsx` l.4896 | `telOf` → `waLink` | **le lien WhatsApp partait vide** |
| `App.jsx` l.8512 | vue `MA` (`me`) | son propre dossier introuvable |
| `App.jsx` l.9195 | annonce Sakra | annoncé comme le Sakra d'un autre, son tél. affiché |
| `App.jsx` l.9219 | check-in « ich bin vor Ort » | le panneau ne s'ouvrait plus |
| `App.jsx` l.9234 | **`darfLn`** | **le Sakra PERDAIT son droit de déposer le LN** |
| `App.jsx` l.9754 | dossier MA (`stdNet`) | le cumul d'heures |

Les deux dernières lignes du Sakra sont des arêtes de **DROIT**, pas
d'affichage : elles rejoignent la file `P1` l.192 à ce titre.

### Arêtes NON tracées, et pourquoi (une arête inventée vaut un défaut)

`App.jsx` l.1040 (`onMA`, la porte de connexion) : le nom y vient de la liste
l.1099, **construite depuis `sd.mitarbeiter` elle-même** — même source, donc
**aucune arête inter-sources**. Idem l.4930/4945 (`names` ← `eins` l.4895) et
l.5703 (`sakName` ← `team` l.5858). Ces trois-là ne sont pas dans le graphe
parce que la mesure ne les y met pas.

---

## `n°323` — arêtes neuves (21.08.2026)

Type d'arête déjà connu du `n°321` (`RÈGLE-EXISTANTE-NON-APPELÉE`), et un
**type neuf** que ce défaut oblige à nommer :

**`CLÉ-COMPOSITE-À-DEUX-FABRICANTS`** — deux endroits construisent *par
concaténation* la chaîne qui sert de clé au même fait. Rien n'est comparé,
donc aucune règle d'identité ne peut s'appliquer ; et comme la clé est un
**texte** et non un accès `map[name]`, aucun balayage de la famille « nom
indexé » ne la trouve. Elle ne se voit qu'en cherchant le **gabarit**.

```
state:conf2 « <semaine>_<personne> »
   ├─ POSÉ par  bestaetigung/repository.js#speichern → wKey(tag, e.name)     [nom de CELLULE]
   ├─ POSÉ par  legacy/App.jsx l.4897  toggleConf    → clé, nom de CELLULE   [écran Dispo]
   ├─ POSÉ par  legacy/App.jsx l.9016  onLegacy      → clé, nom STAMMDATEN   [écran salarié]
   ├─ DEMANDÉ par bestaetigung/logic.js l.154/158 wochenStatus → e.name      [cellule]
   ├─ DEMANDÉ par bestaetigung/logic.js l.251 neueSeitBestaetigung → name    [STAMMDATEN] ← LE DÉFAUT
   └─ DEMANDÉ par lib/woche.js l.91/94 torBestaetigt → e.name                [cellule, ET C'EST L'ARGENT]

state:durchfuehrung « <semaine>_<personne> »
   ├─ POSÉ par  durchfuehrung/repository.js l.101/225 → dwKey(tag, name|e.name)
   └─ DEMANDÉ par lib/woche.js l.17 durchfuehrungStatus → name
        └─ consommateur : weekEinsaetze → wirk = {zaehlt:false, lohn:false}
              └─ consommateurs : Lohn · Statistik · Rentabilität · Kraftstoff
```

L'arête qui a cassé est celle du milieu : **un seul des six demandeurs**
reçoit le nom des Stammdaten, et c'est celui qui rend la phrase du §3.4.

Écrans atteints : `MITARBEITER-ANSICHT ▸ Plan` (le bandeau) ; et, par la
branche `durchfuehrung`, tout écran qui lit `wirk.zaehlt`.


---

## 21.08 — L'ARÊTE `CLÉ-COMPOSITE-À-DEUX-FABRICANTS` EST PARCOURUE À L'ÉCRAN

Le tick précédent avait **déclaré** ce type d'arête ; celui-ci l'a
**parcourue en production**, aux deux bouts, valeurs citées :

```
app:stammdaten.mitarbeiter[3r9br6e].name   (fabricant AMONT, écran Stammdaten)
        │  "T14-MA-B "  (9 car., v286)
        ▼
bestaetigung/logic.js#neueSeitBestaetigung
        │  namensSchluessel(name)  ← LE CORRECTIF n°323
        ▼
clef composite  ${woche}_${nom}
        │  comparée à
        ▼
state:conf2 (v43)  clef "17.08-23.08.26_T14-MA-B"   (fabricant AVAL, écrit au nom canonique)
        │
        ▼
carte MA — bandeau "⚠ Diese Schicht kam NACH deiner Bestätigung dazu"   ✅ RENDU
```

**CE QUE LE PARCOURS AJOUTE AU GRAPHE** : les deux fabricants d'une même clef
composite sont **des écrans différents à des moments différents** — la fiche
se modifie aujourd'hui, la couverture a été écrite le **16.08**. Une clef
composite n'est donc pas seulement à deux fabricants : elle est à **deux
dates**. Toute arête de ce type porte désormais cette question : *qui a écrit
l'autre bout, et quand ?*

**CONSOMMATEURS OUVERTS ET RENDUS NON VIDES** ce tick (non-régression, pas
preuve différentielle) : `Bestätigungen`, `Durchführung`, `Wochenplan`,
`Wochen-Übersicht`, `Lohn-Monat`, `Lohn (automatisch)`,
`Monat & Statistik`.

**AUCUNE ARÊTE NOUVELLE, AUCUNE ARÊTE INVALIDÉE** : aucun code modifié ce
tick.


---

## 21.08 (suite 2) — UNE ARÊTE DE TYPE NEUF : **PORTE D'ENTRÉE QUI CANONISE**

Le graphe ne contenait jusqu'ici que des arêtes de **lecture** (qui compare,
qui indexe, qui fabrique une clef). Celle-ci est une arête d'**écriture**, et
elle change ce qu'il faut aller chercher :

```
frappe écran (cellule GEMELDET ALS)      "T14-MA-B "   9 car.
        ▼
App.jsx#setP (l.3072)
        ▼
einsatzsteuerung/logic.js#zellenEntscheidung (l.3058)
        │   ID_FELD["gemeldet"] -> vrai
        ▼
einsatzsteuerung/logic.js#namensPatch (l.149-158)
        │   v = clean(wert)              -> "T14-MA-B"
        │   e = eintragFuerWert(sd, v)   -> la fiche
        │   RETOURNE  { gemeldet: e.name, maId: e.maId }   <-- CANONISE + IDENTIFIE
        ▼
plan:week:17.08-23.08.26   ["150 SA","T14-MA-B","","","3r9br6e",""]   8 car.
        ▼
lib/woche.js#weekEinsaetze -> #weekAuslastung (l.451, clé namensSchluessel)
        ▼
App.jsx#auslChip (l.2481, demande namensSchluessel)  ->  "Σ 22:30 h/W"   ✅
```

**CE QUE CETTE ARÊTE APPREND AU GRAPHE** : chercher les défauts d'identité
uniquement du côté **lecture** est insuffisant dans les deux sens. Ici, la
porte d'écriture rend une classe entière de différentiels **non producible** —
donc **impossible à prouver par l'écran**, et il faut le dire au lieu de
promettre une preuve qu'on ne pourra pas rendre.

**RETOMBÉE NOMMÉE** (l.158) : un nom qui **ne résout vers personne** est
stocké **brut**. C'est le seul chemin par lequel un nom divergent peut encore
entrer dans une cellule ; il reste couvert **à l'autre étage** par
`namensSchluessel`, aux deux bouts.

**AUCUN CODE MODIFIÉ** : aucune arête invalidée, aucun `PASS` rendu
`STALE`.

---

## 21.08 (suite 3) — ARÊTES ÉTABLIES : LA CARTE DU MOIS SORT DE L'ENTREPRISE

Arêtes **observées à l'exécution** ce tick (chemin de code lu **et** effet
mesuré sur l'artefact produit), non inventées :

```
lib/format.js#namensSchluessel
   └─> legacy/App.jsx#rows  (porte 1, l.6859 : clef = nom de la CELLULE)
   └─> legacy/App.jsx#rows  (porte 2, l.6889 : clef = nom des STAMMDATEN)
          └─> legacy/App.jsx#csv    l.6936 ──> lib/files.js#downloadText ──> Josan_Lohn-Grundlage_<mois>.csv
          └─> legacy/App.jsx#datev  l.6954 ──> lib/files.js#downloadText ──> Josan_DATEV_Lohn-Grundlage_<mois>.csv
          └─> legacy/App.jsx (tableau LOHN-GRUNDLAGE, ecran)

lib/lohn.js#maByName ∘ lib/format.js#gleicherName ∘ namensSchluessel
   └─> colonne Personalnummer   (datev, l.6963 — retombee `||n` NON atteinte)
   └─> colonne Steuerklasse     (csv l.6948 et datev l.6964)
   └─> colonne Abgerechnet      (abM[id], l.6949 — indexee par id, PAS par nom)

legacy/App.jsx#vermerkFuerExport ──> sGet(state:monatsabschluss) ──> VERMERK_SPALTEN
   (memes 5 colonnes dans les DEUX fichiers)
```

**TYPE D'ARÊTE NEUF — « SORTIE HORS DE L'ENTREPRISE ».** Ces deux nœuds
terminaux ne sont pas des écrans : ce sont des **fichiers remis à un tiers**
(le Lohnbüro / le Steuerberater). Une erreur y est **irrattrapable par
l'application** : personne ne rechargera la page pour la corriger. Toute
arête qui aboutit à `downloadText` mérite donc d'être rejouée à chaque
changement d'autorité sur une clef ou sur un montant — c'est la règle que
cette entrée pose.

**AUTRE ARÊTE CONFIRMÉE À L'ÉCRAN** (mesurée sous `B` et sous `A″`) :

```
namensSchluessel / gleicherName ──> modules/ln/* ──> ecran Leistungsnachweise
   (boite P-RETEST192-SAKRA : `⭐ T14-MA-B` + bouton `⭐ Sakra anschreiben`)
```

**AUCUN CODE MODIFIÉ CE TICK** : aucune arête invalidée, aucun `PASS` rendu
`STALE`. Les arêtes ci-dessus **existaient** ; elles sont désormais
**prouvées à l'exécution**, ce qu'elles n'étaient pas.

---

## 21.08 (suite 4) — ARÊTES DE LA VUE DU SALARIÉ, PROUVÉES À L'EXÉCUTION

**Type d'arête neuf : LA VUE DE L'HOMME LUI-MÊME.** Jusqu'ici le graphe
descendait toujours vers un écran de **Disposition** ou vers un **fichier
sortant**. Ces arêtes-ci finissent sur ce que le salarié voit.

```
app:stammdaten.mitarbeiter[].name
  → legacy/App.jsx#MaViewSwitch l.1293 (onPick(m.name))
  → legacy/App.jsx l.1045 (viewAsMa)
  → MA l.8518 : me = lib/lohn.js#maByName ∘ format.js#gleicherName
      → l.8609 select.ma-lang  (value = me.sprache)          [ECRAN]
      → l.8621 NotificationBell who={art:"ma", id: me.id}    [ECRAN]
            → deep-link ziel → setTab("plan") + schichtZiel  [ECRAN]
      → l.8603 bandeau anniversaire / en-tête                [ECRAN]
```

```
plan:week:*  (nom de CELLULE)          app:stammdaten (nom de FICHE)
        \                                  /
         → modules/chat/logic.js#maSchichten l.68  (gleicherName)
         → modules/chat/logic.js#maBaustellen l.162 (gleicherName)
              → #schichtTeam → teamOhneMich
              → MaChat (onglets Schichten / Disposition)      [ECRAN]
```

```
modules/chat/logic.js#direktKonvId l.32
  → format.js#slug l.137  (commence par clean)
  → chat:konv:d_<schichtId>_<slugA>__<slugB>
  → state:chatindex → sauvegarde/restauration
```

**PREUVE D'EXÉCUTION** : différentiel `A`/`B`/`A″` du 21.08 sur
`T4-MA-STORNO` — 12 fils identiques au caractère près, cloche **présente**
(badge 33), deep-link ouvrant le bon onglet et le bon Schicht, `select` à
`tr`, `Stunden` immobile.

⚠ **ARÊTE MESURÉE PAR IDENTITÉ, PAS PAR ÉLARGISSEMENT** : la branche
`MaViewSwitch → maByName` a été traversée avec un nom **issu des Stammdaten
eux-mêmes**. Elle est donc **prouvée vivante**, non prouvée **tolérante**. La
tolérance est prouvée sur la branche `plan:week → gleicherName`.

**ARÊTE QUI N'EN EST PAS UNE, ET C'EST DIT** :
`modules/chat/repository.js#maByNameSafe` (l.341) n'a **que trois appelants**
(l.287, 297, 322), **tous dans `seedeDemoChat`**. Elle ne relie donc aucun
écran de production à aucun fait métier. Nœud marqué **`DEMO-ONLY`**.

**AUCUN CODE MODIFIÉ CE TICK** : aucune arête invalidée, aucun `PASS` rendu
`STALE`.

---

## 22.08 · arêtes établies par le tick d'ADOPTION du `n°324`

Chaque arête est **lue au code**, jamais posée « pour être sûr ».

**CHAÎNE DU `Pflicht`, ÉTABLIE ET CITÉE** :

`VerwaltungBereich.jsx#pflichtUmschalten` (l.269)
→ `verwaltung/repository.js#dokumentTypSpeichern`
→ *(garde)* `verwaltung/logic.js#dokumentTypFehler` (l.291, `Unbekannte Kategorie`)
→ écriture `state:verwaltung.dokumentTypen[].pflicht`
→ `verwaltung/logic.js#istVoraussetzung` → `#maPlanbar` (l.129) / `#nichtPlanbar` (l.174)
→ écran `ÜBERSICHT — ALLE MITARBEITER × DOKUMENTTYPEN` (badge `GESPERRT`)
et **planbarkeit du Mitarbeiter pour TOUTES ses fonctions**.

**NŒUD NEUF** : `verwaltung/repository.js#kategorieOderSonstiges` — normalise la
catégorie **avant** la garde. Sa seule porte d'entrée est `dokumentTypSpeichern`.

**ARÊTE CONDITIONNELLE, ET SA CONDITION EST NOMMÉE** :
`app:stammdaten.dokumentRegel` → `verwaltung/logic.js#dokumentRegel` (l.124)
→ `#maPlanbar` l.159. Sous **`auch_fehlend`** (régime effectif mesuré en
production), un type `pflicht` **jamais déposé** bloque aussi — donc
`dokumentTypSpeichern` devient une **arête de blocage de masse** : un `Pflicht`
de plus sur 69 Mitarbeiter pour 17 documents bloque **tout le monde d'un coup**.
C'est ce qui interdit de prendre le verdict d'écran du `n°324` par ce geste.

**CE QUE LE COMMIT `4d2000d4` N'INVALIDE PAS, ET POURQUOI** : le changement est
confiné à ① la création de types **futurs** (`standardTypenSicherstellen` ne
touche **jamais** un type existant, l.224) et ② l'enregistrement d'un type dont
la catégorie stockée **sort du catalogue**. `verwaltung/logic.js` n'a **pas** été
modifié. **Aucune ligne de `PASS-REGISTRY` ne traverse ces deux fonctions**
(vérifié par recherche : `dokumentTypSpeichern` et `standardTypenSicherstellen`
sont absents du registre, et `ABDECKUNG` n'est pas encore peuplée — elle se bâtit
au `HANDOFF-1`, qui est devant nous). **Donc AUCUN `PASS` n'est rendu `STALE`**,
et aucun n'est inventé pour faire sérieux.

## 22.08 — ARÊTES MESURÉES DU COVOITURAGE (`l.195` ⓒ)

Chaque arête ci-dessous a été **traversée à l'écran** ce tick, pas déduite.

```
[geste] + Mitfahrer / select(m.id) / Einsteigen        (FahrgemeinschaftBereich.jsx l.249-258)
   -> fahrgemeinschaftRepository.einsteigen(id,{maId,name})   (repository.js l.109)
      -> garde 1 : deja assis ?  (maId && m.maId===maId) || gleicherName(m.name,name)   l.117
      -> garde 2 : freiePlaetze(f) < 1                                                  l.119
      -> ecriture sSet(FAHRG_KEY)  ->  state:fahrgemeinschaft   (v28->v29->v31)         l.121
      -> logEreignis(domaene:"fahrgemeinschaft", aktion:"eingestiegen")                 l.122
   -> [ecran] carte de la Fahrt : "N PLATZ/PLAETZE FREI", liste des Mitfahrer, bouton retour

[geste] bouton retour (m.maId || m.name)               (FahrgemeinschaftBereich.jsx l.264)
   -> fahrgemeinschaftRepository.aussteigen(id, maIdOderName)  (repository.js l.128)
      -> filtre : m.maId !== x && !gleicherName(m.name, x)                              l.135
      -> ecriture sSet(FAHRG_KEY)  ->  state:fahrgemeinschaft   (v29->v30, v31->v32)
      -> logEreignis(aktion:"ausgestiegen")

state:fahrgemeinschaft  ->  fgAktualitaet (logic.js l.954) ->  bandeau "Schicht findet nicht statt"
                        ->  nochGeplantNamen (l.947)       ->  compare norm(m.name) au PLAN
                        ->  fgAnalyse (l.723)              ->  onglet "Nicht optimiert"
                        ->  planVorschlaege (l.178)        ->  onglet "Vorschlaege"
                        ->  fgStatistik                    ->  onglet "Statistik"

app:stammdaten.mitarbeiter[].name  ->  maName(id) (FahrgemeinschaftBereich.jsx l.141)
                                   ->  option.textContent du select "+ Mitfahrer"
                                   ->  name GELE dans l enregistrement mitfahrer a l instant du geste
```

**ARÊTE NOMMÉE, ET C'EST LA PLUS UTILE DU TICK** : le `name` d'un
`mitfahrer` est une **copie gelée** du nom des Stammdaten au moment du geste.
Renommer la fiche **ne réécrit pas** les enregistrements existants. Toute
surface qui compare ces deux noms doit donc normaliser aux **deux** bouts —
ce que `norm` fait, et ce qui a été **mesuré** en état `B″`.

**AUCUN `PASS` ANTÉRIEUR NE DEVIENT `STALE`** : aucun fichier n'a été modifié
ce tick, aucune arête n'a changé de topologie ; les arêtes ci-dessus sont
**ajoutées**, pas déplacées.

### Arêtes établies le 22.08 (2ᵉ tick) — point ⓓ de la l.195 et `n°325`

**CHAÎNE DE LA CHARGE HEBDOMADAIRE** (chaque arête citée au code, toutes
traversées à l'écran ce tick) :

`input.k2-in.cell` (`App.jsx` l.3632)
→ `setP` (l.3072)
→ `zellenEntscheidung` (`einsatzsteuerung/logic.js` l.3058)
→ `namensPatch` (l.149-158) ∘ `eintragFuerWert` (l.140) ∘ `idFuerName` (l.64)
→ écriture `plan:week:<tag>`
→ `weekEinsaetze` (`woche.js` l.250, **`clean` au l.255**)
→ `weekAuslastung` (l.451, clé `namensSchluessel`)
→ `auslChip` (`App.jsx` l.2481, clé `namensSchluessel`) ∘ `nmC` (l.3625,
  **`clean`**)
→ **écran** : pastille `Σ h/W` du `Wochenplan`.

**BRANCHE LATÉRALE, MÊME FAIT** :
`weekEinsaetze` → `perMA` (`woche.js` l.364, clé `namensSchluessel`)
→ **écran** : ligne du `Wochen-Übersicht`.

**BRANCHE SŒUR, MÊMES TROIS PORTES, NON JOUÉE** :
`allEinsaetze` → `ruheVerstoesse` (`woche.js` l.514, clé `namensSchluessel`
l.525) → `ruheJeTag` (`App.jsx` l.2515) → `ruheChip` (l.2524) → pastille
`⏱ x.x h`. **RESERVE** : aucune paire `<11 h` atteignable sur des lignes
libres.

**BRANCHE COUPÉE EN AMONT** (`n°325`) :
`assistCtx` (`App.jsx` l.2556) → `kandidatenBefund`
(`planungsAssistent.js` l.328) → `freieKandidaten` (l.271)
→ `zu(n)` (l.296-302) ∘ `darfEingeplantWerden` → **`frei` vide**
→ `kandidatScore` (l.192) **jamais appelé**
→ **écran** : `🧠 Assistent: 0` / `niemand frei`, **sans motif**.
Consommateurs du même `befundFor` : `App.jsx` l.3314, l.3335, l.4138.

⚠ **ARÊTE TRACÉE, EFFET NON OBSERVÉ** : `busy` (`planungsAssistent.js` l.281,
noms **`clean`és** par `weekEinsaetze`) ↔ `alle` (← `maNames`, `App.jsx`
l.2068, noms **BRUTS**), comparés par un `has()` **exact** l.303. Aucune
conséquence visible aujourd'hui (0 nom non trimmé sur 69, et la porte vide la
liste), donc **aucun défaut nommé** — l'arête est posée pour le prochain
balayage.

**AUCUN `PASS` ANTÉRIEUR NE DEVIENT `STALE`** : aucun fichier source modifié ce
tick, aucune topologie déplacée ; les arêtes ci-dessus sont **ajoutées**.

---

## `n°325` (22.08) — LE MOTIF DE LA PORTE MONTE JUSQU'À L'ÉCRAN DE L'ASSISTANT

**ARÊTES CONFIRMÉES PAR LA MESURE** (chacune vue à l'écran, pas devinée) :

    verwaltung/logic.js#maPlanbar  (régime auch_fehlend, 5 types Pflicht)
      -> einsatzsteuerung/logic.js#darfEingeplantWerden   {erlaubt, gruende}
        -> lib/planungsAssistent.js#tuerLage              {frei, abgewiesen}
          -> #kandidatenBefund                            .gesperrt
            -> App.jsx#befundFor (l.2579)
              -> bouton  l.3313   « 🧠 Assistent: 0 · ⛔ 69 »
              -> panneau l.3332   « ⛔ Gesperrt: 69 · Dokument 69 · abwesend 1 »
                -> einsatzsteuerung/logic.js#sperrText    le texte du refus
              -> optimiseur l.4138  (.kandidaten seulement — valeur inchangée)

**ARÊTE NEUVE, ET C'EST LA PLUS UTILE** : `planungsAssistent#tuerLage` →
`einsatzsteuerung#sperrText`. Le texte du refus a désormais **quatre**
consommateurs (`setP` l.3103 par `zellenRefusText`, l.3217, « Team vom Vortag »
l.2620, et l'assistant l.3592) pour **une seule** implémentation. C'est un
renfort de `SINGLE_SOURCE` : un refus ne peut plus se dire autrement d'un
écran à l'autre.

**ARÊTE RETIRÉE** : `kandidatenBefund` → `freieKandidaten` **×2**. La porte
n'est plus interrogée deux fois pour les mêmes personnes ; les deux classements
partent de la **même** liste de libres. Conséquence de structure à retenir :
cette liste est maintenant **partagée**, donc `rangliste` trie sur une copie —
sans quoi le premier classement réordonnerait le second.

**ARÊTE TRACÉE, NON PARCOURUE** : `App.jsx` l.3254 (`ersatz`) →
`bereitschaft.js#schichtBereitschaft` et `App.jsx` l.4185 (optimiseur) lisent
`.erlaubt` **sans** ses `gruende`. Même forme que le `n°325`, effet d'écran
différent (elles n'affirment rien de faux). Mises en file `P2`.


---

## 22.08 — RETEST `P1` l.197 (`n°324`) : LE `Pflicht` D'UN TYPE, DE LA VERWALTUNG À LA PORTE

**ARÊTES ÉTABLIES CE TICK — chacune citée par le code ou par l'écran, aucune
inventée « par prudence ».**

 · `VerwaltungBereich.jsx#pflichtUmschalten` (l.269) → `vw.dokumentTypSpeichern`
   — lu dans la source, et **exercé à l'écran** par le clic sur le bouton
   `·` / `⚠ Pflicht`.
 · `VerwaltungBereich.jsx#istVoraussetzungTyp` (l.36) → `verwaltung/logic#istVoraussetzung`
   — **délégation directe**, pas une copie : `const istVoraussetzungTyp = (t) => istVoraussetzung(t);`.
   C'est ce qui rend impossible qu'un bouton dise `Pflicht` là où la règle dit
   le contraire.
 · `verwaltung/repository.js#dokumentTypSpeichern` → `#kategorieOderSonstiges`
   → `verwaltung/logic#DOKUMENT_KATEGORIEN` → **enum SQL
   `public.dokument_kategorie`** (`20260718400000_…sql` l.23-30). Arête
   **vers la base**, et c'est elle qui fait du catalogue autre chose qu'un
   libellé d'affichage : une valeur inventée côté JS ferait échouer l'écriture
   jumelle.
 · `#dokumentTypSpeichern` → `state:verwaltung.dokumentTypen[].pflicht` →
   `verwaltung/logic#maPlanbar` → `#nichtPlanbar` → écran
   `WER IST NICHT PLANBAR` — **prouvée à l'écran dans les deux sens** (5 motifs
   → 6 motifs → 5 motifs).
 · `#maPlanbar` → `einsatzsteuerung/logic#darfEingeplantWerden` (l.353) →
   `#sperrText` — arête déjà connue du `n°325` ; ce tick la traverse **depuis
   l'autre bout**, en partant de l'écriture du catalogue.
 · `state:verwaltung.dokumentTypen` → matrice `DOKUMENTTYPEN` (une colonne par
   type) — **observée** : la colonne apparaît et disparaît avec le type.

**ARÊTE QUI N'A PAS ÉTÉ TRAVERSÉE CE TICK, ET QUI EST DONC ÉCRITE COMME NON
VÉRIFIÉE** : `#maPlanbar` → `lib/planungsAssistent.js#tuerLage` → panneau
`🧠 Assistent`. Elle est établie par le `n°325` et n'a pas bougé, mais **le
panneau n'a pas été rouvert dans ce tick** : il exige de sélectionner une Schicht
au Wochenplan.

**CONSÉQUENCE POUR LE GRAPHE** : le nœud `dokumentTypen[].pflicht` a désormais
**quatre** consommateurs prouvés à l'écran (`WER IST NICHT PLANBAR`, la matrice
`DOKUMENTTYPEN`, le bouton du registre lui-même, et — par le `n°325` — le panneau
de l'assistant). Une modification de `maPlanbar` ou d'`istVoraussetzung` doit
donc marquer `STALE` les preuves de ces quatre surfaces.



## 22.08 — RETEST `P2` l.201 : LES QUATRE CONSOMMATEURS DE LA PORTE, ET LES DEUX QUI N'Y VONT PAS

**Arêtes confirmées à l'écran** (les trois premières étaient déjà posées par le `n°325`, la quatrième est **neuve**) :

```
verwaltung#maPlanbar (régime auch_fehlend, 5 Pflicht — décision de le propriétaire)
  -> einsatzsteuerung#darfEingeplantWerden  {erlaubt, gruende}
       -> planungsAssistent#tuerLage        {frei, abgewiesen{name,gruende}}
            -> #kandidatenBefund            {kandidaten, gesperrt{anzahl,personen,nachCode,ohneGrund}}
                 -> App.jsx l.3320  bouton   « 🧠 Assistent: 0 · ⛔ 69 »        [JOUÉ 22.08]
                 -> App.jsx l.3346  panneau  « ⛔ Gesperrt: 69 · Dokument 69 · abwesend 1 » + 10 noms + « … 59 weitere »   [JOUÉ 22.08, 4e surface]
                 -> App.jsx l.4181  optimiseur .kandidaten                       [JAMAIS APPELÉ — voir arête morte ①]
       -> App.jsx l.3252 ersatz (tuer(m,dd,"").erlaubt)
            -> bereitschaft#schichtBereitschaft  ersatzKandidaten
                 -> pastille « ⚙ 60% · KRITISCH » title « • <noms>: <motifs> »   [JOUÉ 22.08 — SANS « → Ersatz verfügbar », liste vide]
```

**Arête morte ① — l'optimiseur n'atteint pas la porte.** `App.jsx` l.4178 `for(const sch of o.bewertbar)` : `o.bewertbar` est **vide sur les onze semaines** (`0 / 23`), donc l.4181 `befundFor(...).kandidaten` **n'est jamais évalué en production**. L'arête `optimierung -> porte` existe au code et **n'existe pas à l'exécution**. Elle ne sera vivante que si une Schicht devient `bewertbar` (Kostenmodell + Entfernung + Stundensatz + Unterkunft).

**Arête morte ② — la pastille disparaît avant d'appeler le module.** `App.jsx` l.3209 `if(!leute.length)return null;` coupe **avant** `schichtBereitschaft`. La branche `personal` de `bereitschaft.js` l.46-50 (« niemand eingeplant » + `verfügbar: A, B, C`) n'a **aucun** chemin d'écran. Mesuré : `T18-BAU-KRANK` **Dienstag** et **Samstag**, Schicht réelle avec horaire, **zéro nom** → `.wchip ⚙` absent, `chips: []`.

**Arête morte ③ — un paramètre que l'appelant n'envoie pas.** `bereitschaft.js` l.102-106 sait écrire `→ möglich: X, Y` à partir de `fahrerKandidaten` ; l'appel `App.jsx` l.3259-3266 **ne le passe pas**. Lu à l'écran : `• kein Fahrer mit einsetzbarem Fahrzeug`, sans `→`. C'est la **4ᵉ occurrence** du défaut que la revue Wortlaut **(128)** avait nommé et fermé **trois** fois (`ersatzKandidaten`, `unterkunftFrei`, `material.problem`).

**Arête vérifiée en passant.** `planungsAssistent#tuerLage` l.312-315 → `geplanteSchicht` (`n°177`) : une Schicht **stornierte** ne rend personne `busy`. C'est cette arête, et elle seule, qui produit `⛔ 69` le mercredi contre `⛔ 67` le jeudi pour **les mêmes deux hommes**.

---

## TEST 64 (22.08) — arêtes établies par la mesure, pas supposées

Chaque arête ci-dessous a été **traversée à l'écran** ce tick ; aucune n'est
ajoutée « par prudence ».

```
MaterialVerfolgung.jsx#ausgabeStornieren (l. 296-356, site POSITION, sans garde admin)
  ├─→ logic.js#stornoReichweite ............... (annonce ET cible, relue au oui)
  └─→ hooks.js#ausgabeStornieren
        └─→ repository.js#ausgabeStornieren (l. 573-603)
              ├─→ artikelStand ............... plafond `Math.min(menge, draussen)`
              ├─→ bewegungen[] ............... Ausgabe.storniert=true + rueckgabe{quelle:"storno", stornoVon}
              ├─→ audit[] .................... aktion "ausgabe_storniert"
              ├─→ sSet(state:material) ....... v178
              └─→ logEreignis ................ state:eventlog v874 · state:eventlog_archiv v285
                    └─→ notifv2 v994

consommateurs traversés (4) :
  bewegungen ─→ Journal (tab journal) ................... chip `wchip red :: storniert` + `Storno-Rückbuchung`
  bewegungen ─→ logic.js#materialDokumentVerlauf (l.205-211) ─→ Verlauf ... colonne STATUS = `storniert`
  bewegungen ─→ artikelStand ─→ fiche article ........... `6·4` → `7·3`, gesamt 10
  bewegungen ─→ logic.js#echtzeitUebersicht ─→ KPI + ECHTZEIT ... `4→3`, `2→1`, `(30)→(29)`
                                            └─→ materialPlanStatus ... la cellule de plan T12-A repasse `Lager / IM LAGER`

NON-arête, ÉTABLIE PAR LECTURE DU CODE ET VÉRIFIÉE À L'ÉCRAN :
  ausgabeStornieren  ─✗→  vorschlagEntscheiden
  (la clé `rueckgabe_faellig|<artikel>|<baustelle>` n'est PAS consommée ;
   `VORSCHLÄGE DES RADARS (0)` re-mesuré après le re-semis)

ARÊTE DE DROITS, mesurée dans les deux sens :
  roles.js#istAdmin (= master||chefin, n°304/Wortlaut 161)
    ─→ MaterialVerfolgung.jsx l. 970 `↩ Storno` (par REMISE) ...... ABSENT sous `material`
    ─→ MaterialVerfolgung.jsx l. 688 `✕ Ganze Position stornieren` . PRÉSENT sous `material` (aucune garde)
```

**CE QUE CETTE TOPOLOGIE APPREND POUR LA SUITE.** Le profil
`Materialwirtschaft` a **une seule** granularité de Storno : la position. Toute
unité future qui exigerait d'annuler **une remise parmi plusieurs sur la même
position, dans ce profil** butera sur l'arête de droits ci-dessus — ce n'est pas
un défaut connu, c'est une contrainte de terrain à connaître avant de promettre
une preuve.

---

## TEST 65 · 22.08.2026 — arêtes établies à l'écran (aucune inventée)

Chaque arête ci-dessous a été traversée en production ce tick, ou lue dans le
chunk que la page exécute. Aucune n'est ajoutée « par prudence ».

```
material/repository.js#ausgabeBuchen (uebergabeArt:"depot")
   ├─> state:material (bewegungen[]) ──> logic.js#artikelStand
   │                                       ├─> fiche article « x im Lager · y draußen »
   │                                       └─> logic.js#verfolgungKennzahlen ──> KPI 4 tuiles
   ├─> logic.js#echtzeitUebersicht ──> table ECHTZEIT (statut UNTERWEGS)
   ├─> lib/files.js#saveFile ──> app_state clé file:<id> [POST 201]
   │                              └─> state:fileindex ──> bouton « 📎 Foto öffnen » du Journal
   └─> logic.js#uebergabeUnbeantwortet ∧ #unterwegsAnteile
          └─> logic.js#uebergabeUnterwegsMenge  ◄── AUTORITÉ UNIQUE
                 ├─> #uebergabeNochUnterwegs ──> MaterialVerfolgung.jsx l.931
                 │                                  └─> bouton « ⚠ Nicht angekommen »
                 │                                       (garde SANS admin — clause ⑤)
                 ├─> MaterialVerfolgung.jsx l.937 ──> quantité annoncée dans la boîte
                 ├─> repository.js l.437-439 ──> plafond du remboursement + refus nommé
                 └─> logic.js#fehlgeschlageneKandidaten(…, 14)
                        └─> MaterialVerfolgung.jsx l.90-98 (useEffect [bewegungen])
                               └─> fehlschlagVerbuchen(… "System (automatisch)" …)
                                    ◄── MÊME ÉCRIVAIN que le geste humain

material/repository.js#fehlschlagVerbuchen
   ├─> bewegung d'origine : fehlgeschlagen / …Grund / …Von / …Ts
   │      ├─> MaterialVerfolgung.jsx l.867 ──> wchip red « fehlgeschlagen » + title
   │      └─> Verlauf (colonne STATUS) ──> « Ausgabe fehlgeschlagen »
   ├─> mouvement compensatoire quelle:"fehlschlag" / fehlschlagVon
   │      ├─> MaterialVerfolgung.jsx l.868 ──> wchip amber « Fehlschlag-Rückbuchung »
   │      ├─> artikelStand ──> retour au stock (+2)
   │      └─> Verlauf ──> « im Lager »
   ├─> S.audit (aktion:"ausgabe_fehlgeschlagen") ──> panneau admin SEULEMENT
   └─> lib/verlauf.js#logEreignis
          ├─> state:eventlog        [PATCH v875]
          └─> state:eventlog_archiv [PATCH v286]
          (et RIEN vers notifications — arête ABSENTE, mesurée, cf. EVENT-EFFECT)
```

**Arête de droits, mesurée dans les deux sens sur la MÊME liste :**

```
lib/roles.js (matrice) ──> prop `admin` de MaterialVerfolgung
   ├─ admin === true  ──> 🔐 Administrator-Werkzeuge · 🗑 · ↩ Storno · Audit
   └─ admin === false ──> aucun des quatre  MAIS  ⚠ Nicht angekommen PRÉSENT
      (profil Materialwirtschaft, mesuré : 0 · 0 · 0 · absent, et 1 bouton)
```

**Nœuds que ce tick n'a PAS traversés, et qui restent inconnus ici :** la branche
caméra de `MaterialScan`, `uebergabeBestaetigen` (aucune remise confirmée ce
tick), et le rendu de `⚠ Nur ein Teil ist noch draußen` (`draussen = gesamt`
sur l'objet semé — déjà couvert par le `n°314`).

## TEST 66 — 22.08.2026 · Schicht annulée et les deux radars (`P-K66-20260822-001`)

**Arêtes établies par mesure d'écran ce tick — aucune inventée.**

* `select.st-sel` (carte du jour, Wochenplan) → `b.days[tag].status = "Storniert"`
  → `material/logic.js#keinMaterialAusgang` (= `#niemandVorOrt`)
  → `#stornoMaterial(planVerlauf)`
  → `bestandslage.js#stornoKaskade`
  → **écran** `App.jsx` l. 6424-6425 (bannière `🚨 MATERIAL-AUSGANG ANNULLIERT`)
    **et** l. 6621-6645 (cascade : `folge`, `wchip red|slate`, bouton par `neueLage`).
  *Mesuré* : (3)/2 → (5)/3 → (6)/3 → (5)/3.
* `b.days[tag].status` → `lib/woche.js#statusWirkung` → `#materialVorschlaege`
  branche 3 (`ausgeben_geplant`, Bloc 23 : `!zaehlt ⇒ continue`)
  → **écran** `MaterialVerfolgung.jsx` l. 733 `MaterialVorschlaege` (onglet `🤖 Vorschläge`).
  *Mesuré* : **(2) → (0)**. C'est l'arête qui prouve « aucune consommation » côté ACTION.
* `inventar[].mindest` + `#artikelStand.imLager` → `#materialVorschlaege` branche 2
  (`nachbestellen`) **et** `#inventarRadar` → **deux écrans** :
  section `🛒 NACHBESTELL-RADAR` (`Bestand & Radar`) et carte `🛒 Nachbestellen: …`
  (onglet Vorschläge) + KPI `UNTER MINDEST`. *Mesuré* : les deux citent **le même
  nombre** (fehlen 3 / Übernehmen · 3, puis 5 / 5) — SINGLE_SOURCE.
* `bewegungen[].ts` + `#baustelleEnde(weeks, baustelle)` → `#offeneRueckgaben`
  (`ueberfaellig = einsatzVorbei || zuLangeDraussen`) → `#vorschlagGrundText`
  → **trois écrans** : section `⚠ RÜCKGABE-RADAR`, chip `⏰ ÜBERFÄLLIG` de
  `RÜCKGABEN OFFEN`, KPI `ÜBERFÄLLIG`, et la carte `↩ … zurückholen`.
  *Mesuré* : **(0) → (1)** sur `einsatz`, la date `2026-08-20` = `#baustelleEnde`.
* `inventar[].preis` × `mengeZahl(v.menge)` → `#stornoKaskade.wertBetroffenCt`
  → `.warn-gross-sub` (`kostenHinweis`). *Mesuré* : **120,00 €** apparaît avec la
  position tarifée et **disparaît** avec elle ; `LAGERWERT` **n'est pas** un
  consommateur de cette valeur (600,00 € immobile) — arête **absente, et c'est juste**.

---

---

## TEST 67 — arêtes établies par mesure d'écran (22.08.2026)

Chaque arête ci-dessous a été **vue** ce tick, dans les deux états d'un différentiel. Aucune n'est ajoutée « par prudence ».

· `bloc + einquartieren` → `unterkunft/repository.js#belegungSetzen` → `state:unterkunft` → `unterkunft/logic.js#maHausStatus` → **colonne 🏠 du Kasten** (`FUNKTION · GEMELDET ALS · ABGERECHNET ALS · 🏠 · 🚗`) → **TEST 67 ②**, **TEST 68** *(à venir)*
· `input[type=date]` de la table `WER / VON / BIS` → `#belegungSetzen` → `state:unterkunft` → `#maHausStatus` → colonne 🏠 → **TEST 67 ② (B′)**, **Wortlaut (45) périodes modifiables**
· `state:unterkunft` → `#maHausStatus` → **compteur `x/y BELEGT (heute)`** de la carte → KPI `KAPAZITÄT GESAMT`, `% genutzt`, `% leer` → **TEST 67 ②**, **TEST 69** *(sous-utilisé)*
· `#unterkunftAnlegen` → `state:unterkunft` → **`datalist` `uk-baustellen-neu`** *(18 Baustellen réelles)* et **liste d'options du `select` 🏠** *(nOpts 5 ⇄ 6, mesuré dans les deux sens)* → **TEST 67 ①②**
· `#zahlungErfassen` → `state:unterkunft` → table `MONAT / SOLL / BEZAHLT / STAND` **et** chip `MIETE OFFEN` du bandeau → **TEST 67 ①**, **TEST 69** *(loyer dû / payé / en retard)*
· `#unterkunftAnlegen` (champ `€/MONAT`) → KPI `MIETE GESAMT / MONAT` *(+600 puis −600, exactement)* → **TEST 67 ①**, **INVARIANT MONEY**
· `#unterkunftAnlegen` (champ `BIS` du contrat) → KPI `VERTRÄGE: FRIST IM BLICK` *(1 ⇄ 2)* → **TEST 67 ① échéance**, **TEST 69** *(contrat bientôt fini)*
· `state:unterkunft` → `#unterkunftImpakt` → panneaux `💡 OPTIMIERUNG` *(7 ⇄ 13)* et `⚠ KOSTET FÜR NICHTS · OFFENE MIETEN · FRISTEN` *(8)* → **TEST 69**
· tout acte du module → `lib/verlauf.js#logEreignis` → `state:eventlog` + `state:eventlog_archiv` *(6 actes → 6 + 6, compté)* → **INVARIANT TRAÇABILITÉ**

**ARÊTE EXPLICITEMENT NON ÉTABLIE — et c'est dit plutôt que supposé.**
`state:unterkunft` → **Kosten du Statistiker**. L'en-tête de l'onglet l'**annonce** (« die Mieten steigen automatisch zu den Kosten des Statistikers auf ») et Wortlaut (45) l'exige, mais **rien n'a été mesuré** de ce côté ce tick. L'arête reste **INCONNUE**, à établir au **TEST 69** / Statistiker. Une phrase à l'écran n'est pas une arête.

**ARÊTE INVERSE NON ÉTABLIE.** `colonne 🏠 (SETZEN)` → `state:unterkunft` : les `select` sont **`disabled: true`** sous le profil `🏠 Unterkunft`. Le sens `plan → module` de Wortlaut (45bis) n'est **pas** revendiqué → **TEST 68**.

## TEST 68 — IMPACT-GRAPH · arêtes établies par mesure

| depuis | vers | établie par |
|---|---|---|
| `unterkunft/logic.js#unterkunftPasstZuBaustelle` | `App.jsx#hausStufeVon` | lecture de code **et** différentiel d'écran A/B/C/A′ |
| `App.jsx#hausStufeVon` | cellule 🏠 (chip + bordure + title), `App.jsx` l. 3680-3689 | mesuré aux trois surfaces |
| `App.jsx#hausStufeVon` | pastille d'en-tête colonne 🏠 (l. 3653-3655) | **arête PARTIELLE** — ne consomme que `"fehlt"` |
| `App.jsx#hausStufeVon` | bannière `Unterkunft-Fälle` (l. 4322-4334) | **arête PARTIELLE** — ne consomme que `"fehlt"` et `"pruefung"` |
| `select` 🏠 (SETZEN) | occupations du module Unterkunft | mesuré : `HAUS` perd son occupant, `HAUS2` gagne `29.08 → 29.08` |
| `einsatzsteuerung/logic.js#zellenEntscheidung` | toute écriture de nom en cellule | mesuré : `T14-MA-x` passe, `T14-MA-B` refusé avec motif |
| Planungs-Tür (`#tuer`) | **69/69 Mitarbeiter** | mesuré au `title` de l'assistant |
| `button.wm-del` (`title="Schicht löschen"`) | boîte `Baustelle wirklich vollständig löschen?` **portée = nom de Baustelle** | mesuré : `T12-D-APRES` → **2** Kästen, `P-TEST68-TEMP` → **1** |

**ARÊTE LAISSÉE INCONNUE, PAS SUPPOSÉE** : le module annonce « Die Löschung
wird im Verlauf protokolliert » et le toast dit « Akt im Verlauf
dokumentiert. » — **je n'ai pas ouvert le Verlauf pour le vérifier**. L'arête
`SETZEN / suppression d'Unterkunft → état:eventlog → écran Verlauf` reste
**INCONNUE**. Une phrase à l'écran n'est pas une preuve.

---

---

## 22.08 · RETEST `P1` / défaut `n°326` — la dernière Schicht et la Baustelle entière

### IMPACT-GRAPH — arêtes établies par la MESURE, pas par prudence

```
[geste] button.wm-del (App.jsx l. 2014)
   -> App.jsx#delSchicht (l. 2684)
        -> lib/woche.js#istLetzteSchicht          <-- NŒUD NEUF, autorité unique
             |-- faux --> setLoeschFrage -> boîte « Diese Schicht wirklich löschen? »
             |             -> delSchichtAusfuehren (l. 2677) -> le JOUR est vidé
             |                  -> meldeEntfernt (notification au MA confirmé)
             '-- vrai --> App.jsx#delB (l. 2704)
                           -> lib/baustelleCascade.js#baustellenLoeschplan (l. 18-42)
                                -> plan.refs.length  ==> le chiffre « N Baustellenkasten » de la boîte
                                -> baustelleSidecarsLoeschen -> ~48 PATCH app_state
                                     -> Material/QR · Rückgaben · LN · Dateien
                                        · Zuordnungen · Benachrichtigungen
                           -> updateWeek(...) -> les blocs disparaissent de TOUTES les semaines

[libellé] lib/woche.js#istLetzteSchicht -> card().letzte (App.jsx l. 1966)
   -> title du button.wm-del   +   classe .kaskade   +   styles.js .wm-del.kaskade
```

**ARÊTE MESURÉE, NON SUPPOSÉE** : `baustellenLoeschplan` apparie par **nom
normalisé de Baustelle** (l. 27, `ziele.has(norm(blockTitel(b)))`) sur **toutes
les semaines** ; `weekTag`/`bi` ne servent que de repli pour un bloc sans titre.
Preuve écran : un clic en `KW 35` a fait tomber un Kasten de `KW 53`.

**ARÊTE RESTÉE INCONNUE, ET DÉCLARÉE TELLE** : `baustelleSidecarsLoeschen →
écran Verlauf`. Les 48 `PATCH app_state` sont mesurés ; **je n'ai pas ouvert le
Verlauf** pour lire l'inscription de l'acte. Non supposée.

**PROOFS RENDUES `STALE` PAR CE CHANGEMENT** : aucune. Les fichiers touchés sont
`lib/woche.js` (ajout pur, aucune fonction existante modifiée), `App.jsx`
(libellé + une branche réécrite **à prédicat identique**), `styles.js` (une
règle CSS neuve), `i18n.auto.js` (une entrée neuve × 5 langues). Aucun consommateur
existant de `blockHatEinsatz`, `packWeek`, `unpackWeek` n'est touché.


---

## TEST 69 — 22.08 · ARÊTES ÉTABLIES (chacune citée par son chemin de code ou d'écran)

**NŒUD NEUF — `unterkunft/logic.js#aufteilungJeBaustelle` (autorité du Leerstand).**
- `unterkunft.belegungen` **→** `aufteilungJeBaustelle` — arête **CRÉÉE par le
  `n°327`** ; avant, elle n'existait pas, et c'était le défaut.
- `unterkunftZuordnungen` **→** `aufteilungJeBaustelle` — arête préexistante,
  **prioritaire**, inchangée au centime (banc `n327` ⑧).
- `aufteilungJeBaustelle` **→** `UnterkunftUebersicht` (l. 76-86) **→** KPI
  `LEERSTAND (BEZAHLT, UNBEWOHNT)` **et** `kostenProNacht` (dénominateur
  `naechtePlaetze`). Mesuré à l'écran : `2043,55 €` et `71,88 €/nuit`.
- `aufteilungJeBaustelle` **→** `statistik/sammler.js#kostenAusUnterkunft`
  (l. 303) **→** positions `unterkunft:zuordnung:*` et `unterkunft:leerstand:*`
  **→** écrans du Statisticien. **Arête ACTIVE seulement quand `teile` n'est pas
  vide** : la branche legacy est court-circuitée (l. 336-347) et impute le Soll
  entier. Banc ⑩/⑪.

**NŒUD NEUF — `unterkunft/logic.js#vertragBezeichnung` / `#zuordnungBezeichnung`
(autorité du NOM d'un engagement).**
- **→** `UnterkunftVertraege.jsx` : **la carte** (l. 114) **et** **la boîte**
  (`beenden`). Les deux, délibérément.
- **→** `UnterkunftZuordnungen.jsx#beenden` (la boîte).
- **→** `unterkunft/repository.js#unterkunftVertragRepository.beenden` **→**
  `melde(unterkunft_vertrag_beendet)` **→** cloche des droles `unterkunft` et
  `verwaltung`.

**ARÊTES CONFIRMÉES (déjà connues, revérifiées à l'écran ce tick)**
- `vertragAktivAm` **→** `monatsKostenAm` **→** `verschwendung` /
  `unterkunftImpakt` / `kostenJeKopf` / `sollKostenMonat`.
- `aktivAb` **→** `monatsKostenAm` : c'est **cette** arête qui rend `0` pour
  `P-TEST49-Unterkunft` (contrat 2027) et empêche l'alerte « ça coûte pour
  rien » sur un engagement non commencé (`n°150`).
- `vertragsHinweis` **→** `unterkunftImpakt.auslaufend` **→** `fristenImBlick`
  **→** KPI `VERTRÄGE: FRIST IM BLICK`. Mesuré : `1` au repos, **`2`** quand un
  contrat à préavis existe, `1` de nouveau après sa fin.
- `kuendigungsDeadline` **→** carte du contrat (`✂ kündbar bis`) **→**
  `vertragsAlarm` **→** panneau `KÜNDIGUNGSFRIST` de l'Übersicht (`(40 Tage)`).
- `zahlungStatus`/`zahlungDifferenz` **→** table du contrat **→** panneau
  `OFFENE MIETEN` **→** colonne `MIETE OFFEN` des cartes de maison.
- `unterkunftRepository.belegen` **→** `koepfeAm` **→** `kapazitaetsBilanz`
  **→** KPI `KAPAZITÄT` **et** (désormais) `aufteilungJeBaustelle` **→** KPI
  `LEERSTAND`.

**ARÊTE QUI RESTE INCONNUE — ÉCRITE, PAS SUPPOSÉE.**
`unterkunftVertragRepository.beenden` **→** `logEreignis(vertrag_beendet)`
**→ écran `Verlauf`** : l'écriture du journal est prouvée par le code et par le
banc, **le Verlauf n'a pas été ouvert ce tick**. Même dette qu'aux deux ticks
précédents ; elle se paie en ouvrant l'écran, pas en la répétant.

---

## TEST 70 · Fuhrpark — 22.08.2026

**Nœuds neufs**

- `fuhrpark/logic.js::ereignisZeitlage` — lit `ereignis.datum` **contre
  aujourd'hui**. Consommateurs : `WartungTab` (boîte
  « WARTUNGEN & TÜV-EREIGNISSE ») et `EreignisseTab` (liste `EREIGNISSE`).
- `fuhrpark/logic.js::laufendePeriodeDesFahrers` — lit
  `zuordnungen[]` **et** `fahrzeug.mitarbeiterId`, et n'accorde la date que
  si les deux désignent le même homme. Consommateur unique : `FahrzeugKarte`
  (Fahrzeugliste). Remplace l'arête
  `mitarbeiterFuerFahrzeugAm → FahrzeugKarte`, qui n'existe plus.

**Arêtes établies ou confirmées ce tick (chacune vue à l'écran)**

| écrivain | fait | déclencheur | consommateur | écran |
|---|---|---|---|---|
| `fuhrparkRepository.speichern` | `fahrzeuge[].tuevBis` | `Speichern` du formulaire | `tuevInfo` → chip | Fahrzeugliste |
| idem | idem | idem | `tuevWartungInfo` → `wartungFaellig` | TÜV & Wartung (2 sections) |
| idem | idem | idem | **`fahrzeugNutzungssperre`** | Auto ↔ Mitarbeiter (`⛔`) **et, depuis le `n°331`, Übergabe / Rückgabe je Fahrzeug** |
| idem | idem | idem | `protokollAnlegen` (refus `uebernahme`) | modale du protocole |
| `zuordnungPeriodeSpeichern` | `zuordnungen[]` (période bornée) | `✓ Periode speichern` | `historieVon` → `🕓 Historie (n)` | Auto ↔ Mitarbeiter |
| idem | idem | idem | **`laufendePeriodeDesFahrers`** → suffixe « seit … » | Fahrzeugliste |
| `ereignisSpeichern` | `ereignisse[].{datum,kosten}` | `Speichern` du formulaire | `ereignisseAngereichert` + **`ereignisZeitlage`** | Ereignisse **et** TÜV & Wartung |
| idem | `ereignisse[].kosten` | idem | `unnoetigeFahrzeuge` | panneau « WAS DER FUHRPARK UNNÖTIG KOSTET » |
| idem | idem | idem | `kostenAusEreignissen` (statistik) | **NON OUVERT ce tick** — arête prouvée au banc (`n329` ⑨⑩), pas à l'écran |
| `kfzKostenSpeichern` | `kfzKosten[].betrag` | `Speichern` | `kfzKostenSumme` / `kfzKostenNachArt` | Kfz-Kosten (`GESAMT`) |
| idem | idem | idem | `unnoetigeFahrzeuge` | panneau « UNNÖTIG » (**467,50 € = 347,50 + 120,00**, vérifié) |
| `versicherungSpeichern` | `versicherungen[].beitrag` | `Speichern` | somme du bandeau | Versicherung (`14 579,54 €`) |
| **`fuhrparkRepository.loeschen`** | efface 5 collections | `OK, löschen` (mot `LÖSCHEN`) | les six écrans ci-dessus, **tous re-mesurés** | cascade prouvée |

**Arêtes INCONNUES, écrites pour ne pas être oubliées**

- `loeschen → protokolle / dokumente / fahrzeugAnfragen` : **il n'y a pas
  d'arête**, et c'est le fait constaté (réserve `P2`). Non rejoué à l'écran.
- `fahrzeugNutzungssperre → Fahrgemeinschaft` : le code l'établit, l'écran ne
  l'a pas montrée (`VORSCHLÄGE (0)`).
- `fahrzeugNutzungssperre / tuevInfo → Kraftstoff-Anfrage` : établie au code,
  profil non ouvert ce tick.


---

## TEST 71 · 22.08 — ARÊTES POSÉES OU CONFIRMÉES (permis ↔ Zuordnung)

Toutes établies par un chemin de code **lu** et un écran **ouvert** ce tick,
sauf mention contraire.

**NŒUD NEUF — `fuhrpark/logic.js#fuehrerscheinSperre(statut)`** : la seule
source du motif de refus. Consommateurs, tous joués à l'écran sauf ⓓ :
 - ⓐ `FuhrparkBereich#ZuordnungKarte#fsRefus` → toast de la carte de Zuordnung
   (portes « Aktueller Fahrer (sofort) » **et** « Neue Periode (von–bis) »)
 - ⓑ `FahrzeugProtokollSheet` → ligne `okrow` d'entrée + `disabled` du bouton
   de signature
 - ⓒ `fuhrpark/repository.js#fuehrerscheinSperrText` → les **trois** `Error()`
   (`zuordnen`, `zuordnungPeriodeSpeichern`, `protokollAnlegen`)
 - ⓓ `fuhrpark/logic.js#fahrerOptionLabel` → libellé des `<option>` des deux
   `<select>` de conducteur

**NŒUD NEUF — `#fuehrerscheinBestand(magasin, mitarbeiter, now)`** :
consommateur unique `FuehrerscheinPanel` (en-tête `(x/69)` + ligne de chips).
**Arête d'identité** posée : `state:fuhrpark.fuehrerscheine[maId]` →
`stammdaten.mitarbeiter[].id` — c'est **cette** arête que le compteur ne lisait
pas (`n°333`).

**ARÊTES CONFIRMÉES À L'ÉCRAN**
 - `fuehrerscheinSetzen → state:fuhrpark → FuehrerscheinPanel + ZuordnungKarte
   + FahrzeugProtokollSheet` : une écriture, **quatre** surfaces à jour dans le
   même rendu (mesuré aux trois états).
 - `fuehrerscheinStatus → ZuordnungKarte (chip du conducteur EN PLACE)` :
   arête **neuve**, et c'est son absence qui laissait la vraie `DA-AB 1100`
   muette sur un permis périmé.
 - `fahrzeuge[].mitarbeiterId → ZuordnungKarte` : **inchangée** — un permis qui
   expire ne défait aucune Zuordnung (vérifié : les deux voitures gardent leur
   conducteur).

**ARÊTE INTER-MODULE, LUE ET NON MODIFIÉE**
 - `fuhrpark/logic.js#fuehrerscheinStatus → fahrgemeinschaft/logic.js#fahrbereitAm
   → #fuehrerscheinPruefen` : le seul consommateur qui juge le permis **au jour
   du trajet** (audit G04), et le seul qui **ne refuse pas** l'absent.
   ⚠ **arête portant une divergence de règle non tranchée** → `Q16`
   *(numérotée `Q10` jusqu'au 26.08, `n°340`)*.

**ARÊTES ÉTABLIES AU CODE, PROFIL NON OUVERT CE TICK**
 - `fuehrerscheinStatus → App.jsx l.3449 (chip de l'assistant de
   planification)` : corrigée, **non rejouée** (aucun candidat libre à
   l'écran) — réserve ⓐ du TEST 71.
 - `fuehrerscheine[].privatAuto → Fahrgemeinschaft (conducteur candidat)` :
   Wortlaut 23.07 (11) et (113)(a) ; la colonne `AUTO` du tableau est relue
   `—` pour les 69, aucun `privatAuto` posé en production. Non joué.

### Fait « un homme est planifiable » (RETEST `P0`, Wortlaut 165) — 22.08.2026

Arêtes **établies par lecture de code ET mesure d'écran**, pas supposées :

 - `app:stammdaten.dokumentRegel` → `verwaltung/logic.js#dokumentRegel` →
   `#maPlanbar` — l'unique règle ; **écran Stammdaten**, radio `dokregel`.
 - `ma_dokumente` + `dokumentTypen` → `#istVoraussetzung` + `#dokumentPruefung`
   → `#maPlanbar` → `#nichtPlanbar` → **écran `Dokumente & Scheine`**
   (`WER IST NICHT PLANBAR (n)`, grille MA × types, `LÄUFT DEMNÄCHST AB`).
 - `#maPlanbar` → `einsatzsteuerung/logic.js#darfEingeplantWerden` (appel, pas
   copie — le commentaire du code l'exige) → `#sperrText` → `#zellenRefusText`
   → `legacy/App.jsx#setP` (l. 3107-3110) → **toast `⛔ … kann nicht
   eingeplant werden`** et **retour avant `mut()`** : le refus n'écrit rien.
 - `#darfEingeplantWerden` → `lib/planungsAssistent.js` (l. 335) → chip
   **`🧠 Assistent: n · ⛔ m`** et panneau des écartés avec motifs.
 - `#nichtPlanbar` → `TeamleiterBereich.jsx#useKennzahlen` →
   `koordination/logic.js#eskalationen` → **ligne d'escalade du Teamleiter**
   *(arête corrigée par le `n°334` : la clé porte enfin le nom du fait)*.
 - `#nichtPlanbar` → `GfCockpit.jsx#useGfZahlen` → `digest.maNichtPlanbar` +
   `kacheln.verwaltung.nichtPlanbar` → **Zahlen-Cockpit**.
 - `#maPlanbar` → porte du **Lohn** → `🔒 Lohn-Freigabe gesperrt (…)`.
 - **Arête ABSENTE, mesurée** : `darfEingeplantWerden` rend `unbekannt:true`
   pour un nom libre — **aucun consommateur**. Nœud terminal sans lecteur
   (`Q17`, numérotée `Q12` jusqu'au 26.08, `n°340`).

## RETEST `P2` (22.08) — `laeuftAbListe`, UNE LISTE POUR CINQ LECTEURS

```text
verwaltung/logic.js#laeuftAbListe   (retient status ∈ {laeuft_ab, abgelaufen},
                                     un exemplaire par personne|type, le plus loin)
   ├─→ DiagnoseView.jsx l.173/174 ──→ diagnose/logic.js#anomalienKarten
   │      ├─ "Dokumente/Scheine laufen ab"  (status ≠ abgelaufen)      → WARN
   │      └─ "Abgelaufene Dokumente"        (status = abgelaufen)      → KRITISCH
   ├─→ TodoEcke.jsx l.90 ──→ todo/logic.js l.238
   │      "Dokument abgelaufen" | "Dokument läuft ab"                  → honnete
   ├─→ VerwaltungBereich.jsx l.72 (notifications)
   │      prioritaet "hoch" si abgelaufen, sinon "wichtig"             → honnete
   ├─→ VerwaltungBereich.jsx l.87 (liste a l ecran)
   │      titre large, mais chaque ligne porte son statut              → mesure
   └─→ GfCockpit.jsx l.94 `dokAb` ──→ digest l.195 ET tuile (logic.js l.403)
          compte NU, sans detail                                       → `n°335`
```

 - **Arête neuve** : `koordination/logic.js#abteilungsKacheln` → **un seul**
   consommateur, `GfCockpit.jsx` l.103. Vérifié par balayage : aucune autre
   surface ne rend ces tuiles.
 - **Arête neuve** : `koordination/logic.js#statusInfo` →
   `TeamleiterBereich.jsx` l.212 / 265 / **383** (le filtre rend les huit
   `TODO_STATUS` en permanence — porte d'observation sans fabrication de
   données). ⚠ `statusInfo` est un nom porté par **quatre modules
   différents** (`koordination`, `fuhrpark`, `antraege`, `kraftstoff`) : le
   banc `n°336` ne couvre que celui de `koordination`.
 - **Arête MANQUANTE, mesurée** : `GfCockpit.jsx` l.282 rend `{c.haupt}`
   **sans passer par `tt`** — le chiffre principal des huit tuiles n'a
   aucun chemin vers le dictionnaire.
 - **Arête MANQUANTE, mesurée** : `src/__tests__/i18n.coverage.test.js`
   → **ne rejoint pas** `koordination/logic.js` (fichier `.js`) ni les
   chaînes rendues par `tt(variable)`. Le gardien et les libellés du cockpit
   ne se rencontrent nulle part. C'est la cause du `n°336`.
 - **Deux dictionnaires, un ordre** : `i18n.auto.js` (généré) est fusionné
   dans `I18N` à `i18n.js` l.2117 ; les blocs `Object.assign` **postérieurs**
   de `i18n.js` **écrasent** l'auto. Une clé peut donc exister dans l'auto et
   ne jamais s'afficher.

## `n°337` — 22.08 : la forme des valeurs, et le chemin du suffixe

 - **Arête neuve, PROUVÉE** : `koordination/logic.js#eskalationen` →
   `i18n.js#tt` → écran. La ligne émise est `« <clé> (<n>) »` (le compte est
   **interpolé**), et `tt` sait la couper : `s0.match(/^(.*?)(\s*[(（].+[)）])$/)`
   traduit le **radical** et **rend le suffixe tel quel** (`i18n.js` l.2719).
   C'est ce qui permet à une escalade comptée d'être traduite alors qu'elle
   n'est pas une chaîne fixe. ⚠ **`ttFor` NE fait PAS cette coupe** : un banc
   qui interroge `ttFor` doit passer le radical, pas la ligne rendue.
 - **Arête neuve** : `i18n.auto.js` → `GfCockpit.jsx#digestPunkte`
   (`tt(p.text)`) et → `TeamleiterBereich.jsx` l.124 (`tt(e.text)`). **Les deux
   consommateurs de la même clé courte `Mitarbeiter nicht planbar`** : le
   digest du GF et l'escalade du Teamleiter. Une valeur fausse se voyait donc
   sur **deux** écrans, pas un.
 - **Arête MANQUANTE, mesurée — la cause du `n°337`** : **aucun** lecteur ne
   vérifie la **FORME** d'une valeur du dictionnaire. `i18n.coverage` et le
   banc du `n°336` s'arrêtent à la **présence de la clé** (le `n°336` l'écrit :
   « le critère est donc la PRÉSENCE de la clé »). Entre « la clé existe » et
   « le mot est juste » il n'y avait rien. Le banc `n337` ⑧ pose la première
   digue, et elle est un **plafond**, pas un quitus.
 - **Arête MANQUANTE, mesurée** : le sélecteur de langue → `document.documentElement.lang`
   **n'existe pas**. `LANG` change, `activeLocale()` existe (`i18n.js` l.2708),
   et l'attribut `lang` du document reste `"de"` en permanence. Tout ce que le
   NAVIGATEUR décide d'après la langue déclarée — casse `text-transform`,
   césure, quotes — est donc rendu sous les règles allemandes dans les six
   langues. Ligne `P3` ouverte.

### Lot L207 (22.08) — les composants qui LISENT le dictionnaire, mesures a l'ecran

Aretes etablies par la **mesure**, pas par le `grep` : chacune a ete vue rendue
en production, dans au moins une des quatre langues a signes.

```
src/i18n.auto.js (valeur)  ->  i18n.js#tt / #ttFor  ->  composant  ->  ecran

  "AUTOMATISCHE PRÜFUNGEN"        -> DiagnoseView.jsx          -> Etat du systeme
  "Nicht geprüft (keine Daten…)"   -> DiagnoseView.jsx          -> Etat du systeme
  "PRÜFUNG"                        -> (plusieurs)               -> Centre de donnees / Realisation / Etat du systeme
  "Schicht(en) ohne LN in ANDEREN…"-> LnManagementView.jsx      -> Justificatifs de prestation
  "Nicht alles gleich dringend…"   -> LnManagementView.jsx      -> Justificatifs de prestation
  "Eine Schätzung aus den geleist…"-> LnManagementView.jsx      -> Justificatifs de prestation
  "Einen Vorfall festhalten…"      -> StellungnahmeBereich.jsx  -> Note & reponse
  "PRÜFASSISTENT"                  -> PruefassistentPanel.jsx   -> Paie automatique
  "Nur die Auffälligkeiten…"       -> PruefassistentPanel.jsx   -> Paie automatique
  "Brutto gesamt"                  -> PruefassistentPanel.jsx   -> Paie automatique
  "Bedarf aus der Historie"        -> legacy/App.jsx            -> Materiel
  "Was mit jeder Position passiert"-> legacy/App.jsx            -> Materiel
  "Lage & Analyse"                 -> legacy/App.jsx            -> Materiel
  "Sammel-Rückgabe: Baustelle…"    -> (materiel QR)             -> Materiel QR
  "Welches Fahrzeug für welchen…"  -> (fuhrpark)                -> Vehicule <-> collaborateur
  "gemessen"                       -> (planning)                -> Plan hebdomadaire
  "Qualität"                       -> (datencenter)             -> Centre de donnees
  "Kasten/Kästen" · "Diese Eintragung richtigstellen" -> (verlauf) -> Historique
  "Zusätze" · "Zusätze aller Mitarbeiter einstellen"  -> (lohn)   -> Salaires horaires / Donnees de base
  "ABWESENHEITEN — WER FEHLT WANN" · "URLAUB (GENEHMIGT)" -> (abwesenheiten) -> Absences
  "bisher diesen Monat" · "hochgerechnet auf den Monat"   -> (kraftstoff)    -> Carburant
  "Vergleich mit" -> (statistik) -> Analyse des deficits · "Verteilung" -> Modele de couts
  "noch keine Position" -> (statistik) -> Affectation des couts
  "Anhang" -> (todo) -> Toutes les taches · "→ genehmigen" -> (antraege) -> Demandes
  "Leistungsnachweis" · "Tankbeleg" -> (dateien) -> Boite chantiers
  "Woche (bearbeiten)" -> (materiel) -> Materiel
```

**Ce que ces aretes NE disent pas** : elles n'etablissent aucun flux de
donnees metier. Une valeur de dictionnaire est une etiquette ; changer sa
forme ne peut pas deplacer un euro, une heure ni un droit. C'est pourquoi
aucune preuve anterieure n'est marquee `STALE` par ce lot.

**Arete de gardien, a retenir** : `i18n.coverage` et le banc du `n°336` ne
regardent que la **PRESENCE** de la cle ; le banc `n337` ⑧ est le seul nœud
qui regarde la **FORME** de la valeur, et il le fait par **plafond**, pas par
verite. La ligne `P3` neuve du lot L207 (« trois chaines turques que le
balayage ne voit pas ») documente le trou connu de ce nœud.

---

## `n°339` (22.08) — aretes etablies, citees et non supposees

- `PostgREST 401` → `supabase.js` `window.storage.get/set` (`throw mitStatus(error, status)`)
  → `lib/storage.js` `sGet`/`sSet`/`ausstandSenden` → `lib/sitzung-tot.js` `istSitzungTot`
  → `sitzungTotMelden` → `window.storage.sitzungBeenden` → evenement `josan:sitzung-tot`
  → `AuthGate.jsx` `beiSitzungTot` → `abmeldungAnzeige` (regle `n°338`)
  → **ecran de connexion + message d'expiration**.
- `PostgREST 401` sur `/rest/v1/profiles` → `AuthGate.jsx` chargement du profil, **avant**
  `profilLadeErgebnis` → meme sortie. **Avant le correctif** : → `zustand "fehler"` →
  `authAnzeige` → `"netz"` → « **Keine Verbindung zum Server** », mesure a l'ecran le 22.08.
- `PostgREST 401` sur `/rest/v1/app_config` → `backendFlag.js` `ladeKonfig.lesen` → meme
  sortie. Arete **faible aujourd'hui** : le repli `kv` est la bonne valeur, donc rien ne se
  voyait — et c'est precisement pourquoi elle vaut d'etre tracee.
- **Arete INCONNUE, nommee et non refermee** : `supabase.js` `subscribe` → `.subscribe()`
  **sans rappel de statut** → aucun consommateur. **Constatee au depot, NON jouee a l'ecran**
  → `RETEST-QUEUE` `P2`.

⚠ **Arete de dependance a retenir pour les futures preuves** : `supabase.js` ne jette plus le
statut HTTP. Tout consommateur qui lisait uniquement `error.code` raisonnait sur un fait
amput e — c'est ce qui a rendu le premier correctif inerte.

## RETEST `P1` (26.08) — `n°340`, LE GARDE DU REGISTRE DES QUESTIONS

```text
NŒUD NEUF
  scripts/fragen-register.mjs#pruefeFragen
    <- APPELÉ PAR scripts/githooks/pre-commit  (a l'INSTANT de l'ecriture,
       via core.hooksPath = scripts/githooks ; juge la version INDEXEE)
    <- APPELÉ PAR src/__tests__/szenario.28-rezeptur.test.js § 1.5
       (second filet, au bout de la suite)
    <- APPELÉ PAR src/__tests__/n340-zwei-fragen-eine-nummer.test.js
  ==> LIT docs/TEST-ULTIME/FRAGEN-LE PROPRIÉTAIRE.md (table + titres + puces)

ARÊTE ÉTABLIE, ET C'EST ELLE LE DÉFAUT
  Avant le 26.08 cette arête N'EXISTAIT PAS : la meme regle vivait deja dans
  scripts/wortlaut-registre.mjs (n°298) et n'etait cablee QUE sur le Wortlaut.
  Famille (iii) : regle juste, lue, mais rien ne l'appelle sur ce registre-ci
  quand le fait arrive. UN GARDE ARME SUR UN REGISTRE N'EST PAS ARME SUR LES
  REGISTRES.

ARÊTE PARTAGÉE, VÉRIFIÉE INTACTE
  scripts/githooks/pre-commit -> scripts/wortlaut-registre.mjs
  Le crochet porte desormais DEUX registres par une fonction commune. Le n°298
  est un acquis paye : banc n340 ⑬ l'epingle mot pour mot, et les 14 tests du
  n298 sont restes verts.

NŒUD SANS GARDE, MESURÉ CE TICK (balayage de famille)
  la serie n<NNN> elle-meme : le systeme de fichiers garantit l'unicite du NOM,
  jamais celle du NUMERO. n108 = DEUX defauts differents (S-013 lib / S-053
  kraftstoff), 54 citations. -> RETEST-QUEUE P2 (26.08).
  n111 n'est PAS une collision : un defaut, deux moities assumees.
  Table d'index des verdicts (SZENARIEN l.23-96) : 71 TESTs, zero doublon.

RESOLU LE 26.08 (tick RETEST P2 l.8) — la mesure ci-dessus reste telle quelle,
  c'est ce qui etait vrai a sa date ; voici ce qui a change depuis.
  S-013 lib -> n341 (banc n341-sakra-krank.test.js). S-053 kraftstoff GARDE
  n108. Qui bouge : le plus recent, date par git (10c4b992 13.08 00:46 contre
  a7f9f664 12.08 22:14) — la file annoncait « tous deux du 12.08 », git dit
  autrement, et c'est git qui tranche.
  UN TROISIEME PORTEUR, que la file n'avait pas vu : la clause (108) du
  Wortlaut — « PROJEKTE & NACHTRAGE » (ANFORDERUNGEN-WORTLAUT l.1558) — que
  ~25 sites de src/ et docs/ citent « n°108 » en toute justesse. INTACTE : la
  numerotation du Wortlaut appartient a le propriétaire, le worker la lit sans jamais
  l'ecrire. La serie n<NNN> et le registre du Wortlaut restent donc deux
  espaces de noms qui se recouvrent — fait mesure, aucune regle inventee.
  81 occurrences mesurees (75 sites) et non 54 : le compte de la file
  excluait les citations du Wortlaut.
```

⚠ **AUCUN nœud d'application n'est touché** : les seuls fichiers de `src/`
modifiés sont sous `__tests__/`. **Aucune preuve `PASS-JOUÉ` ne devient
`STALE`** — vérifiable en une ligne (`git status -- src/`).


## `n°342` (26.08) — le TROISIEME chemin de donnees, et ce qui en depend

### Noeuds

| node_id | type | module/fait | source | etat |
|---|---|---|---|---|
| `kanalstatus.kanalStatusLeser` | fonction | `src/lib/kanalstatus.js` — lit le statut rendu par `.subscribe()` | export lu dans le code, **joue en production le 26.08** (ligne de console citee) | ACTIF |
| `kanalstatus.kanalZustand` | fonction | idem — registre lisible de l'etat des canaux | export lu dans le code, banc `n342` | ACTIF |
| `kanalstatus.kanalAbsichtlichSchliessen` | fonction | idem — « cette fermeture vient de nous » | export lu, banc `n342` Ⓓ | ACTIF |
| `rt.app_state_rt` | fait | l'etat du canal temps reel du KV partage | `src/supabase.js` l.196 (`subscribe`), l.198-201 (retrait) | ACTIF |
| `rt.broadcast_topic` | fait | l'etat d'un topic Broadcast prive (`plan:`, `chat:`, `user:`…) | `src/data/broadcast.js` l.50 | ACTIF |
| `rt.tabellen_rt` | fait | l'etat du canal postgres_changes sur les TABLES | `src/data/realtimeTabellen.js` l.41 | **DORMANT** (`v2:write_to` ≠ `"tables"`) |

### Aretes — chacune citee par son chemin de code ou d'ecran

| de | vers | etabli par |
|---|---|---|
| `supabase.js#storage.subscribe` | `kanalstatus.kanalStatusLeser` | `src/supabase.js` l.196, **verifie a l'ecran** (la ligne de console porte le nom `app_state_rt`) |
| `data/broadcast.js#subscribeBroadcast` | `kanalstatus.kanalStatusLeser` | `src/data/broadcast.js` l.50, banc `n342` Ⓒ sur le VRAI module |
| `data/realtimeTabellen.js#starteTabellenRealtime` | `kanalstatus.kanalStatusLeser` | `src/data/realtimeTabellen.js` l.41, banc `n342` Ⓐ sur le VRAI module |
| `rt.app_state_rt` | `App.jsx` l.704 `planifie` → l.702 debounce 180 ms → `refresh` → `queryClient.invalidateQueries()` | **mesure differentielle 26.08** : trame `postgres_changes` sur `app:ui` → ecran du deuxieme onglet **+273 ms** |
| `App.jsx` l.703 (filet 15 s) | `refresh` | **mesure differentielle 26.08** : canal refuse → l'ecran suit quand meme, **+7 672 ms** |
| `data/broadcast.js#subscribeBroadcast` (retrait) | `supabase.removeChannel` | **arete REPAREE ce tick** — elle etait COUPEE : `channel = null` avant la resolution de l'import, `removeChannel(null)` jetait, `catch` vide |
| `rt.broadcast_topic` | `modules/chat/hooks.js` l.32 · `modules/notifications/hooks.js` l.27 · `modules/ln/hooks.js` l.795 · `modules/anschlaege/hooks.js` l.27 | imports lus dans le code — **non joues a l'ecran ce tick**, file `P3` neuve |

### Preuves rendues `STALE` par ce changement

**AUCUNE.** `src/supabase.js` est touche, mais **seulement** sur `subscribe` et
ses imports : `get`, `set` et `sitzungBeenden` — les fonctions que portent les
preuves du `n°338` et du `n°339` — sont **inchangees au caractere pres**, et la
suite complete (597 fichiers / 9 171 tests) est verte. Le seul comportement
modifie ailleurs est le retrait effectif d'un canal Broadcast, dont le retest
minimal est **inscrit en file `P3`** plutot que revendique ici.


### `n°343` (27.08) — LE NOM VOYAGE JUSQU'À LA PORTE

Arêtes **établies par le code lu et par l'écran**, pas ajoutées « au cas où ».

    geste : saisie d'un nom dans une cellule du Wochenplan
      -> App.jsx#setP
      -> einsatzsteuerung/logic#zellenEntscheidung   (nameNu = nom RESOLU par namensPatch)
      -> App.jsx#tuer(ma, dd, funktion, NAME)        <-- l'arete NEUVE : le nom
      -> einsatzsteuerung/logic#darfEingeplantWerden (SPERRE.UNBEKANNT)
      -> zellenRefusText -> sperrText -> toast de l'ecran

    geste : « Team vom Vortag »
      -> App.jsx#teamVomVortag -> lib/vortag#teamVomVortagAnwenden
      -> darfName -> App.jsx#tuerFuerName(name,…)    <-- l'arete NEUVE
      -> darfEingeplantWerden -> abgelehnt[] -> sperrText -> toast

    ecran : panneau de l'assistant / « 1-Klick einplanen »
      -> lib/planungsAssistent#tuerLage(namen)
      -> darfEingeplantWerden({… name: n})           <-- l'arete NEUVE
      -> abgewiesen[] -> l'ecran ne PROPOSE plus le nom sans dossier

    ecran : mosaique du jour (Schicht-Bereitschaft)
      -> App.jsx personen[].nichtPlanbar
      -> tuer(…, abgerechnet || gemeldet)            <-- l'arete NEUVE
      -> sperrText  (filet pour une cellule HISTORIQUE ; 0 porteur en prod)

    aval, invariant MONEY/TIME :
      cellule refusee -> RIEN d'ecrit -> lib/woche#weekEinsaetze ne voit rien
      -> lohn / Bestaetigungen / Nachweise ne comptent rien au nom de personne

**Arête VÉRIFIÉE ABSENTE** (mesurée, pas supposée) :
`modules/antraege/logic#tauschImPlan` n'a **pas** besoin de la porte — son
`name` vient d'un objet `Mitarbeiter` résolu dans `App.jsx` l.1451-1452, qui
**lève** si le collègue n'est pas aux Stammdaten.

**Arête LAISSÉE OUVERTE, à dessein** : `lib/excel.js` l.43 et
`data/repositories/planung.js` l.238 écrivent `gemeldet`/`abgerechnet` **sans**
passer par la porte — restauration d'historique, ligne `P3` ouverte.

**Preuves rendues STALE par ce changement : AUCUNE.** Les fonctions touchées
gardent leur comportement pour tout appelant qui ne passe **pas** de `name` —
la suite complète (598 fichiers / 9 181 tests) est verte sans une seule
retouche de banc existant, y compris `u0-2-eine-tuer` F6 et `n189`.
