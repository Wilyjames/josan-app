# AUDIT Statistik / Datencenter / Rentabilität — LAUF 4

Cible : prod `a1f95e4a4` (train 22). Auditeur adverse, coordinateur C. Rien n'est corrigé ici.
Bancs : `bancs/*.test.js` — à copier dans `src/modules/statistik/__tests__/` puis
`npx vitest run <fichier>` (ROUGE attendu sur a1f95e4a4).

## Tableau des constats

| ID | Gravité | Fichier:ligne | Constat | Banc |
|----|---------|---------------|---------|------|
| ST-01 | Majeur | src/modules/statistik/sammler.js:293 (et :858) | Tankbeleg zugeordnet à PLUSIEURS Baustellen (`ziele[]`, écrit par kraftstoff/repository.js:769-796) : la Statistik met 100 % du coût sur `ziele[0]`, 0 sur les autres ; et `baustellenMitEchtemKraftstoff` ne marque que la première → les autres gardent l'estimation `fuelBy` | bancs/audit-st-01-tankbeleg-mehrere-baustellen.test.js (2 ROUGES) |
| ST-02 | Majeur | src/modules/statistik/logic.js:1257 (basisWert « erloes ») + :1343 | Pool « Pauschal nach Umsatz » : un chantier à Erlös NÉGATIF dans la période reçoit une part NÉGATIVE (ses coûts baissent), l'autre porte > 100 % du pool | bancs/audit-st-02-umsatzschluessel-negativer-erloes.test.js (ROUGE : Nord −500 €, Süd 1500 € pour un pool de 1000 €) |
| ST-03 | Majeur | src/modules/statistik/logic.js:850-865 (anteilsFenster) + :1855 (expandRecurring) | Eigene Kosten « monatlich » AVEC Leistungszeitraum (formulaire StatistikBereich.jsx:1700-1714 le permet) : chaque occurrence est étalée sur TOUT le Zeitraum, et l'horizon coupe les occurrences suivantes → Oktober 254,80 € au lieu de 300 € ; Σ 12 mois 1957,81 € ≠ Jahr 3600 € | bancs/audit-st-03-monatlich-mit-leistungszeitraum.test.js (2 ROUGES) |
| ST-04 | Majeur | src/modules/statistik/logic.js:1103-1124 (+ formulaire StatistikBereich.jsx:1700) | Coût pauschal « nach Umsatz » AVEC Leistungszeitraum (le formulaire offre von/bis pour umsatzanteil) : le moteur le répartit « pro Kopf & Tag » sans le dire — la règle choisie est ignorée | bancs/audit-st-04-umsatz-mit-leistungszeitraum.test.js (ROUGE : Nord 300 / Süd 100 au lieu de 100 / 300) |
| ST-05 | Majeur (PAIE→Kosten) | src/modules/statistik/firmenkosten.js:100-111 (abMonat ← bueroKonfig.ts) ; ts réécrit à chaque modif : src/modules/lohn/buero.js:654 | Fixgehalt Büro : la Statistik ne le compte qu'à partir du mois de la DERNIÈRE modification de la condition. Une modif en novembre efface Jan–Okt du seau « Büro » (Jahr/Quartal/Monat) alors que la paie les verse | bancs/audit-st-05-buero-fixgehalt-ab-letzter-aenderung.test.js (ROUGE : paie Q3 9000 €, Statistik 0 €) |
| ST-06 | Majeur | src/modules/statistik/logic.js:868-874 (positionenDerPeriode : satz filtré par datum) + :890 (positionBetragCt) | Eigene Kosten au TAUX (€/Einsatztag) « einmalig » : vue Jahr = taux × TOUS les jours de l'année (même avant la date), vue Monat/Woche = seulement la période qui contient la date → Σ 12 mois ≠ Jahr | bancs/audit-st-06-invariant-monate-gleich-jahr.test.js (ROUGE : Jahr 18 023,29 € / Σ mois 17 760,79 €, écart 262,50 € = 21 jours × 12,50 €) |
| ST-07 | Majeur | src/lib/geld.js:337-343 (boucle registre : `forderungen.push({...r})` / `rechnungen.push(netto)` sans l'avoir) ; preuve geld.js:121-144 | Gutschrift sur facture IMPAYÉE : `gutschriftenMindern` la déclare « schon abgezogen », mais la créance ouverte (Forderung) et le facturé de la série gardent le montant brut → Wirtschaft « fakturiert / offene Forderungen / Prognose » surestimés de l'avoir | bancs/audit-st-07-gutschrift-mindert-forderung-nicht.test.js (2 ROUGES : 1000 au lieu de 700) |

## ST-01 — Tankbeleg multi-chantier : tout sur le premier

- Scénario : MA dépose un Tankbeleg 100 € pour un trajet qui sert « Baustelle Nord » et « Baustelle Süd »
  (dépôt Mitarbeiter, ou `tankbelegMehrfachZuordnen` du LN-Management). Kraftstoff-Manager contrôle (geprüft 100 €).
- Résultat : Rentabilität Nord Kraftstoff = 100 €, Süd = 0 € réel ; Süd n'étant pas dans `echterKraftstoff`,
  son estimation km×Verbrauch reste comptée (`logic.js:771`) → Süd porte une estimation, Nord porte tout le réel.
  Le Kasten-Dossier (`kraftstoff/logic.js:1453`, `zuordnungZiele(z).some(...)`) compte le Beleg sur CHACUN des chantiers :
  deux surfaces, deux chiffres.
- Même défaut pour les Postfach-Belege directs (`sammler.js:858`).
- Wortlaut 111/112 : le Tankbeleg doit être zugeordnet au chantier ; la répartition d'un coût multi-chantier (19.07) n'est pas faite.
- Recette correctrice attendue : partager le montant entre les `ziele` (clé : minutes/Einsätze du MA ce jour-là, ou part égale, groessteResteCt) et marquer chaque cible dans `echterKraftstoff`.

## ST-02 — Clé « nach Umsatz » avec Erlös négatif

- Scénario : Gutschrift sans facture d'origine (geld.js `gut.ohneBezug` → `alloc(-ct)`) ou Gutschrift > encaissé sur « Nord » ;
  « Süd » encaisse 1500 €. Statistiker règle une catégorie « Pauschal nach Umsatz » (1000 € ce mois).
- Résultat : `anteilSchluessel(rows,"erloes")` : summe = 1000 > 0 → Nord anteil −0,5, Süd 1,5 →
  Pauschal-Umlage Nord −500 €, Süd +1500 €. Le chantier déficitaire paraît meilleur ; l'autre est chargé de 150 % du pool.
- Recette : base « erloes » = max(0, erloesCt) (et repli si Σ positifs = 0).

## ST-03 — Monatsposten mit Leistungszeitraum

- Scénario : Statistiker saisit « Verpflegung 300 €, pro Kopf & Tag, Leistungszeitraum 01.01.–31.12.2026, Rhythmus monatlich ».
- Résultat : `expandRecurring` produit 12 occurrences portant TOUTES von=01.01/bis=31.12 ; `anteilsFenster` les étale chacune
  sur 365 jours ; `kostenHorizont` (fin du mois affiché) coupe les occurrences futures. Vue Oktober = 10 × 300 × 31/365 = 254,80 €,
  vue Jahr = 3600 €, Σ mois = 1957,81 €. Monat/Quartal faux, Jahr juste : deux écrans, deux chiffres.
- Recette : pour une position récurrente, la fenêtre d'une occurrence = son mois (∩ von/bis), pas tout le Zeitraum ;
  ou refuser rhythmus≠einmalig avec von/bis à la porte.

## ST-04 — « nach Umsatz » + Leistungszeitraum → pro Kopf & Tag

- Scénario : Statistiker saisit 400 € « Pauschal nach Umsatz », Leistungszeitraum Oktober (le champ n'apparaît QUE pour
  pro_kopf_tag et umsatzanteil). Nord : 3 jours / 1000 € ; Süd : 1 jour / 3000 €.
- Résultat : branche `if (clean(kp.von) && clean(kp.bis))` (logic.js:1103) compte les Einsatz-Tage et sort par `continue`
  AVANT `wirkungFuer` : Nord 300 €, Süd 100 € (attendu 100 / 300). La trace dit « leistungszeitraum », pas la clé choisie.
- Wortlaut 25.07 (panel « einstellen comment ces kosten wirken ») : le réglage affiché ne s'applique pas.
- Recette : dans la branche Zeitraum, utiliser la clé de `wirkungFuer` (erloes/anzahl/tage/gleich) restreinte aux Einsätze du Zeitraum.

## ST-05 — Büro-Fixgehalt : compté depuis la dernière modification

- Scénario : MA Büro, Fixgehalt 3000 €/Monat, eintritt 2025. Le 03.11.2026 le Lohnbüro corrige `stundenTag`
  (`konditionSetzen` → `ts = now`). Pas de saisie d'heures (mode fix).
- Résultat : `abMonat[maId] = min(mois des saisies Büro, mois de k.ts)` = 2026-11 → `fixe` vide pour Jan–Okt →
  Statistik Quartal 3 : seau Büro 0 € ; Jahr 2026 : 3000 € au lieu de ~33 000 €. La paie (`bueroLohnMonat` avec la même konfig) verse 9000 € sur Q3.
  Le dépôt `state:lohnkosten` (profils sans taux) hérite du même 0.
- Recette : le début du fixe = `ma.eintritt` (déjà géré par `bueroFixAnteil`) ou une date d'effet versionnée, jamais l'horodatage de la dernière édition.

## ST-06 — Satz €/Einsatztag « einmalig » : Jahr ≠ Σ Monate

- Scénario : Statistiker saisit « Verpflegung, Satz 12,50 €/Einsatztag » (Rhythmus par défaut « einmalig », datum 01.01).
- Résultat : `positionenDerPeriode` garde la position seulement dans la période qui contient `datum`, puis
  `positionBetragCt` multiplie le taux par la base de CETTE période. Jahr : 24 Einsatztage × 12,50 = 300 € ;
  Januar : 3 × 12,50 = 37,50 € ; Februar–Dezember : 0 €. Le banc d'invariant (7 positions variées, aucune ST-03)
  rend 262,50 € d'écart, et les tests par retrait isolent S1 comme seule coupable.
- Recette : un taux sans rhythmus s'applique à chaque période à partir de sa date (∩ von/bis, guelltigBis), ou la porte de saisie impose « monatlich ».

## ST-07 — Gutschrift sur facture impayée : la Forderung ne baisse pas

- Scénario : RE-1 1000 € netto, rien encaissé ; avoir GS-1 −300 € « Gutschrift zu RE-1 ».
- Résultat : la preuve `gutschriften` dit 300 € « schonAbgezogen » (le manque l'explique), l'Erlös reste 0 (juste).
  Mais la ligne GS-1 est sautée (`istGutschrift → return`) et RE-1 part en `forderungen` avec `offen: 1000` et en `rechnungen` avec `netto: 1000`.
  `erloesStufenJeBaustelle` (wirtschaft.js:1305) affiche donc « fakturiert » et « offene Forderungen » à 1000 € ; la prognose compte 1000 € à venir.
- Hypothèse notée : le registre garde `offen` brut sur la facture d'origine (la Gutschrift est une ligne à part) — c'est ce que la règle « schon abgezogen » suppose elle-même.
- Recette : appliquer `schonAbgezogen` de chaque avoir à `offen`/`netto` de sa facture d'origine (forderungen + rechnungen).

## Lu sans constat (a1f95e4a4)

- Fuseau Berlin aux bornes de mois/semaine (periodenKey, sammler `tag()`→berlinTag, Leistungszeitraum `tagStart/tagEnde`).
- Schichten stornierte / non confirmées / Ausfall (wirk.zaehlt, lohnVoll w.lohn) : ni Lohn ni jour comptés.
- MA sortis (lohnStamm), dédoublonnage Ereignis ↔ kfzKosten, Schulung datée de son `von`, Belegungen Unterkunft par Schichten confirmées.
- Lohn-Agregat (mitLohnkosten) pour les profils sans taux : pas de double compte des seaux.
- Unterkunft `aufteilungJeBaustelle` (méthode « naechte » du collecteur) : résidu au plus gros, Leerstand nicht_umlegen — RAS (« Nächte » compte en fait des jours d'occupation, cohérent num./dénom.).
- Droits de lecture des chiffres : vues/RPC SQL (`stats_rentabilitaet_baustelle`, `agg_kosten_baustelle`, `kosten_zuordnungen`) obsolètes et révoquées (20261104060000, 20261104100000) ; le calcul vit dans le client (statistik/logic.js) sur les clés KV. `state:lohnkosten` = lohn.select|personalkosten.select ; `state:finanzen` lisible par tout le Dispo tant que la porte e20 (rentabilitaet.select) reste éteinte — décision K1E-03 derrière interrupteur, conforme au Wortlaut « tous les profils ont les statistiques ». RAS.
- Datencenter : pièces Dokumentation avec montants de paie routées en catégorie confidentielle « lohn » (logic.js:644), voile `sichtbareKategorien` aussi en « Ganzes Haus ». RAS.
- diagnose : contrôles de stockage, pas de chiffres de gestion.
- Verlauf : bornes élargies d'un jour puis filtrées ; masque Fixgehalt (décision QCM).
- Noté sans banc (Mineur) : « Kosten/Erlös je Mitarbeiterstunde » (WirtschaftCockpit.jsx:536) divise un Lohn calculé sur les minutes POINTÉES (istEinsatz) par les minutes du PLAN (wirtschaft.js:1467 `e.net`).

## Reste à lire

Module audit (QM) : pas de chiffres de gestion, non lu ligne à ligne. Audit du domaine terminé sur a1f95e4a4 ; à rejouer sur le sha du train 23.

## VERDICT — correctif B.stat coord/stat-kosten bdddd65d4 (ST-01..05) : VALIDÉ

- Bancs d'audit d'origine (identiques sur la branche) : ST-01..05 ROUGE → VERT (7/7). ST-06, ST-07 restent ROUGES (hors lot, attendu).
- Voisins directs (statistik/__tests__, kraftstoff/__tests__, lohn/__tests__/buero) : 217/219 fichiers, 2175/2178 tests verts ; les 3 rouges sont ST-06/ST-07.
- Code relu : chaque correction vise la ligne du constat ; hypothèses acceptées (ST-01 parts égales, ST-04 Erlös de la période, ST-05 eintritt).
- Réserves (non bloquantes) : (1) le commit embarque aussi un lot « R2 » (geld.js, lohnPforte.js, useFirmenErgebnisse.js, StatistikBereich.jsx) hors de ma demande — non audité ici ;
  (2) ST-05 : le fixe compté depuis `eintritt` surestime les mois où le MA était à l'heure avant de passer au fixe (konfig non versionnée) — limite connue, même formule que la paie.

## VERDICT — correctif B.stat coord/stat-kosten 35f448e78 (ST-06, ST-07) : VALIDÉ

- Bancs d'audit d'origine (identiques sur la branche) : ST-01..07 tous VERTS (11/11) ; ST-06 et ST-07 ROUGE → VERT.
- Voisins (statistik, kraftstoff, lohn/buero, ln ext05*/k1-erloes/r33-gutschrift, lib geld*, k11, koordination) : 289/289 fichiers, 3143/3143 tests verts.
- ST-06 : un Satz « einmalig » vaut dans chaque période à partir du MOIS de sa date (jusqu'à guelltigBis/bis), base bornée à la fenêtre (`satzBasisImFenster`), Inventar = moteur. Décision « au mois près » acceptée (Wortlaut muet, bancs existants).
- ST-07 : l'avoir « schon abgezogen » baisse `forderungen.offen` ; l'avoir entier baisse `rechnungen.netto`.
- Réserves (non bloquantes) : (1) le commit porte aussi R3 (echteKraftstoffMonate), K11 et R2 côté GfCockpit, hors de mes demandes — couverts par les voisins verts, pas audités ligne à ligne ;
  (2) ST-07 : facture payée + avoir qui mindert → `rechnungen.netto` baisse mais `eingNetto` de la série reste brut : « eingegangen » > « fakturiert » dans `erloesBewegungen` (préexistant vis-à-vis de la Rentabilität, mineur).

## VERDICT t24 — coord/stat-kosten 40b00d81a (vt10f + vt2609), côté statistique : VALIDÉ

- Rejoué sur la tête du train 24 `7e6b1daaf` (contient 40b00d81a et kosten-k02).
- Code (statistik/logic.js) : `defizitPosten(kategorie, kategorieFrei)` range « frei · Kfz-Reparatur » au poste Kfz ; seul lecteur `bucheKostenPosition` (passe `kp.kategorieFrei`) ; `_katCt` sépare « frei » réparation / « frei » ordinaire. Kosten, Ergebnis, marge inchangés : seul kfz ↔ sonstigeRest bouge.
- Oracle VT2609 : diff limité à kfz/sonstigeRest (B06 +2200, B07 +250, Σ kfz +2450 = −2450 sonstigeRest) + `erzeugt`. Re-dérivé par moi (`ORAKEL_ABLEITEN=orakel`) sur 7e6b1daaf : aucun diff → reproductible.
- Bancs : statistik/__tests__ + vt2609/welt + vt10f : 156 fichiers, 1381 tests verts (1 fichier sauté = l'outil de dérivation hors mode). Mes 7 bancs d'audit ST-01..07 : verts.

## FIN d'audit — 07.11 (prod c97397817)

- Prod `c97397817` (coord/hotfix-accueil, train 23 = dcccbfb32) : mes 7 bancs ST-01..07 **ROUGES** (10/11) — les correctifs coord/stat-kosten n'y sont pas (bdddd65d4, 35f448e78, 40b00d81a non ancêtres).
- Prod + coord/stat-kosten 40b00d81a + coord/fuhrpark-f1 (fusion locale, 1 conflit doc seulement : WORTLAUT-ABDECKUNG.md) : statistik/__tests__ + vt2609/welt + vt10f 1381/1381 verts, bancs ST-01..07 verts.
- Constats FERMÉS dans le code (B.stat, coord/stat-kosten 40b00d81a, VALIDÉS) mais **pas encore en prod** : ST-01..07 (Majeurs).
- Constat OUVERT : 1 Mineur (ratio Kosten/Erlös je Mitarbeiterstunde, WirtschaftCockpit.jsx:536 / wirtschaft.js:1467 — minutes du plan vs Lohn sur minutes pointées), jamais transmis à B, aucune fenêtre B.

## VERDICT — mineur « je Mitarbeiterstunde », B.stat coord/stat-mineurs fabec2574 : VALIDÉ

- Base k3/deploy-t24d ; un seul commit. `einsatzKennzahlenJeBaustelle` lit les heures dans `geld.netBy` (minutes que la paie a retenues : Ist, Zeitbefund, porte zaehltMit ; 0 pour une Schicht non payée) ; sans `netBy`, comportement d'avant. Le cockpit passe `geld.netBy`.
- Banc B audit-st-mineur-stunden-wie-lohn : 4/4 vert. Mutant (retour à `e.net` du plan) : 2 rouges → tué.
- Voisins statistik/__tests__ + vt10f : 151 fichiers, 1279 tests verts.
- Plus aucun constat ouvert dans le domaine Statistik. ST-01..07 : corrigés et validés sur coord/stat-kosten 40b00d81a, à déployer.
