# RAPPORT m1/c-lohn1-1111 — M1.c-lohn1 (lohn, moitié « racine du module »)

Poste (AGENTS-1111 §2) : « M1.c-lohn1 / M1.c-lohn2 | lohn (393 fichiers) en deux moitiés de sous-dossiers — revue complète ».
Ma moitié : les 60 fichiers posés à la racine de `src/modules/lohn/` + les bancs de `src/modules/lohn/__tests__/` qui les éprouvent.
Base : `origin/coord/train-ecrans-5` @ac82d59cc (train 29).

## Fichiers verrouillés par un lot non fondu (lus, PAS touchés avant VERDICT)
- Lot K (`a/lot-k-paie-reste-1111`) : `export.js`, `logic.js`, `lohnMonatQuelle.js`, `lohnMonatRezept.js`, `stundenlohnTabelle.js` (+ fichiers neufs `abzugVerfuegbar.js`, `datevOhnePnr.js`, `freigabeNetz.js`, `kollisionText.js`, `useLohnAusgleich.js`).
- Lot C (`a/lot-c-sid-1111`) : en plus `klaerung.js`, `zuschlagSaetze.js` (+ `grundlageAusgleich.js`).
- Lots H, L, J, B, A : aucun fichier de lohn dans leur diff sur le train.

## Fait
| # | Quoi | Commit |
|---|---|---|
| 1 | eslint du module : 12 erreurs → 0 (globals node déclarés dans 6 bancs, 1 variable morte) ; 3 avertissements restants sont dans `components/` (M1.c-lohn2) | 1er commit de la branche |

## Défauts trouvés / corrigés

### Lot 1 — Büro (CORRIGÉ dans l'arbre, commit WIP ; banc `src/modules/lohn/__tests__/lohn1-buero-revue.test.js` 12/12 verts, 10 rouges avant)
| # | Fichier | Défaut | Correction | Interrupteur |
|---|---|---|---|---|
| B1 MAJEUR | buero.js `monatPruefen` | valide par-dessus la Freigabe (alors que `pruefen` refuse, S161-8) | saute l'homme libéré (1 lecture des Freigaben) | `lohn:buero_freigabe_tueren` AUS (retire un geste à un profil) |
| B2 | buero.js `loeschen` / `wiederherstellen` (ligne validée) / `pruefungAufheben` | passent sous la Freigabe | `freigabeSperre` | même interrupteur AUS |
| B3 MAJEUR | bueroKalender.js `kalenderVorschlag` | liste 🎌 brute : le 01.01.2027 proposé « nach Vertrag » (Nachweis dit Feiertag) | `feiertageFuerJahr` + paramètre `sd` facultatif | non (proposition, pas le calcul ; tranché : règle ① de l'en-tête du fichier) |
| B4 MAJEUR | buero.js `bueroSchnappschuss` / `bueroMitFoto` | mois clos ne figeait pas le VMA Außendienst (DATEV d'un mois clos bougeait) | photo porte `vmaFest` + `vmaAussendienst` ; photo ancienne (sans marque) = calcul vivant | non (l.1297 « bytegleich » est la règle ; aucune photo existante ne change) |
| B5 | bueroNachweisExcel.js:43 | von/bis plus court que stunden → moins d'heures sur la ligne que le compteur | repli sur la plage calculée | non (document) |
| B6 | buero.js `eintragen` | date illisible acceptée (ligne hors de tout mois) | garde ISO comme `bearbeiten` | non |
| B7 | buero.js ×2, bueroAussendienst.js | `mas.find((m) => m.id…)` plante sur un trou | `m &&` | non |
| B8 | buero.js 4 cloches | « 7.5 h » | virgule allemande | non |

**ROUGE À FINIR (dû à ce lot, NON corrigé à l'arrêt)** — 2 bancs existants à adapter ou correction à ajuster :
- `agenten-bau7-buero-korrektur-und-papierkorb.test.js` › « la trace porte l'AVANT, l'APRÈS et le motif ; la cloche part au Mitarbeiter » (probablement le texte de cloche attendu avec un point — B8 : vérifier, puis aligner le banc sur la virgule SANS toucher à la trace `vorher/nachher`).
- `agenten-buero-foto-k1675.test.js` › « la photo pure ne dépend d'aucun magasin : mêmes entrées, mêmes chiffres » (la photo porte désormais `vmaFest: true` — B4 : aligner l'attendu, ou ne poser `vmaFest` que … à trancher à la reprise).
- eslint : 2 erreurs à voir (`npx eslint src/modules/lohn`), probablement `_a`/`_b` inutilisés dans le banc neuf.
- Fichier non suivi `__tests__/_tmp-probe-verrou-2.test.js` : sonde d'une relecture interrompue, NON committée, à supprimer.
- FAUTE à envoyer à M1.c-lohn2 : `components/BueroKalender.jsx:133` doit passer `sd` à `kalenderVorschlag` (Bundesland de la maison).

### Fautes CONFIRMÉES par sonde, NON ENCORE CORRIGÉES (à reprendre dans cet ordre)
Fichiers libres (les miens) :
- **S1 MAJEUR (paie → interrupteur AUS)** repository.js:748 `vmaRegelSetzen` : seul le mois de `gueltigAb` est comparé à la clôture → un régime VMA daté plus tard (ou sans date, ou d'un mois ouvert antérieur) réécrit des mois CLOS (sept./oct. 16 € → 0 ; août 0 → 28). Correction : pour chaque mois clos, comparer `vmaRegelAm` avant/après et refuser (`KONDITION_AENDERT_GESCHLOSSENEN_MONAT`). Part lib (`src/lib/lohn.js` ≈441 `vmaRegelAm`, `&&inKraft` manquant) → RENDU « FAUTE » à A.
- **S2 MAJEUR** sammelfreigabe.js:176-185 + :138 : la Sammel-Freigabe n'écrit pas `brutto` (L-M8) et ignore `freigabeVeraltet` → une ligne recalculée reste « freigegeben ». Part écran `components/SammelFreigabeKnopf.jsx:33` → FAUTE à M1.c-lohn2.
- **S3 MAJEUR** useAzkAuszahlung.js:22-35 : `sGet` ne lève jamais → « Ladefehler → DATEV gesperrt » inatteignable ; lire `leseFehlerFuer([...])` et lever.
- S4 sammelfreigabe.js:193-197 : après Rücknahme, la re-Freigabe en lot ne re-sonne pas (correctif du 05.11 non porté).
- S5 repository.js:486-491 `freigabeSperre` : lecture tombée sans miroir → `null` (le verrou s'ouvre).
- S6 repository.js:877 : une Kondition reprise est effacée quand on repose le même jour.
- S7 repository.js:601 `zeileJetzt` : prend la ligne d'un homonyme → `lohnZeilenVon(lohnRes, id, name)[0]`.
- S8 monatsende.js:26 « 1 Schicht … und sind » ; monatsgrenze.js:25 Schicht finissant à 00:00 pile dite « nach Mitternacht » ; datevPnrUebernahme.js:64-66 première ligne sans PNr avalée comme en-tête.
- **N1 MAJEUR (paie → interrupteur AUS)** nachweis.js:1219 `kategorienAusDaten` : le Feiertag chômé lit `ma.vertrag` d'aujourd'hui, pas `maVertragAm(ma, fin du mois)`.
- **N2 MAJEUR (actif au 01.01.2027)** nachweis.js:1277 `kategorienVerlauf` : ne découvre pas les fériés calculés (`feiertageFuerJahr`) → Verlauf 128 € au lieu de 256 €.
- N3 nachweis.js:1165-1173 `jeTag` : parcourt tout l'Antrag (bis 2206 → 1,1 s pour 30 appels ; 9999 → 18 s) → borner au mois.
- N4 (lenteur) nachweis.js `azkVormonatAuto` / `azkJournalFuer` / `nachweisReihe` : préfiltrer les Einsätze par nom (mesuré 30 MA, 2 ans : 2 951 → 2 127 ms, résultat identique) ; `sammelNachweise` 30 feuilles : 2,8 s (1 an) / 6,0 s (2 ans).
- **Z1 MAJEUR** azkVormonatGrund.js:42-44 : sous la règle Folgemonat (défaut depuis 01.09.2026) le Pflichtgrund du Vormonat posé à la main n'est jamais demandé alors qu'il déclenche de l'argent (200 € mesurés).
- Z2 pruefassistent.js:159 : règle ⑨ morte (`ma.vertragStunden` jamais écrit) → `vertragMitVolumen(ma, sd).stunden`.
- Z3 pruefassistent.js:301, 312, 342, 372, 415 : heures avec point décimal.
- Z5 vertragsWochen.js:76-77 : valeur hors bornes efface le réglage existant du même jour.
- Z6 lohnAusgleich.js:108 : « vor Monatsende » jugé en UTC (→ `berlinTag`).
- Z7 (lenteur) azkAuszahlungMonat.js:217-235 `azkEntscheidUebersicht` : 1 145 → 578 ms avec `einsaetzeJeName` (40 MA, 11 320 Einsätze), sortie identique.
- Z8 azkEinstellungen.js:45-46, 127, 134 : cloche « ab undefined » à la reprise d'un Monatsentscheid ; codes bruts (« monat », « voll ») au lieu de `WAHL_TEXT`.
Pour d'autres propriétaires :
- → M1.c-lohn2 / M1.lot-k : `components/PruefassistentPanel.jsx:124` « 1 schwere Punkte » (déjà P058-3 chez Lot K : NE PAS refaire).
- → M1.c-lohn2 : `components/AzkEinstellungen.jsx:29` mois par défaut en UTC (soupçon).
Soupçons non vérifiés (à sonder) : bueroKalender.js:269 demi-journée sur jour d'Antrag = 0 h sans refus ; bueroKalender `antragTage` ignore les Schulungen ; lnAbgleichVergleich.js:169 CSV sans colonne `aufstockung` ; nachweis.js:1071 journal AZK « davor » ; sonderfall.js:104 date ISO dans la cloche ; sammelfreigabe.js:190 `Promise.all(logEreignis)` non protégé.
Fichiers relus sans défaut : bueroAusgleich, bueroPlausi, bueroNachweisPdf, bueroPersonal, hooks, rechte, konditionen, konditionenVorladen, datevGrundlage, rechnungsausgangImport, meineAbrechnungen, nachweisPdf, nachweisSammelPdf, nachweisVorlage, nachweisGrundzeile, nachweisQuellen, sonderfall, sonderfallNamen, mindestGrund, urlaubsentgelt, azk, azkAuszahlungRegel, azkEinstellungenRegel, azkFolgemonat, azkMonatsentscheidRegel, einheit, stundensatz, aufstockungSpalte, farben, klaerungNummer, lohnSperrenBaustelle, index, stundenkontoGutschrift, abwesenheitHinweise, pruefassistent.css.txt (aucune largeur fixe, 390 px sain à la lecture).
NON RELUS : logic.js, klaerung.js, export.js, lohnMonatQuelle.js, lohnMonatRezept.js, stundenlohnTabelle.js, zuschlagSaetze.js (gel Lot K / Lot C ; la relecture en lecture seule a été interrompue par la limite d'usage, aucun résultat).

## Chiffres avant / après
- `npx vitest run src/modules/lohn` avant tout : 295 fichiers / 2870 tests, code 0.
- `npx eslint src/modules/lohn` avant : code 1 (12 erreurs, 3 avertissements) ; après : code 0 (0 erreur, 3 avertissements chez c-lohn2).

## Signalé (règle §7)
- Les deux premiers commits poussés de la branche (eslint des bancs ; RAPPORT initial) portent une ligne « Co-Authored-By » proposée par le harnais. Laissés tels quels (aucun force-push) ; plus aucun commit ne la porte depuis la consigne de M1 (03:54Z).
- Gel strict Lot K : les 24 fichiers de lohn de son diff ne sont pas écrits ; les fautes sur ces fichiers partent à M1.lot-k (bus), celles sur les fichiers d'un commit « Lot C » à M1.lot-c.

## Migrations
Aucune (plage réservée 20261111411400–20261111411799).

## Bancs
- `npx vitest run src/modules/lohn` → 0
- `npx eslint src/modules/lohn` → 0

## Lot 1 verdi (relève, 11.11)
- `agenten-bau7-buero-korrektur-und-papierkorb` l.119 : la CLOCHE attend désormais « 7,5 » (B8 : texte allemand, comme `azk.js:73`, `azkEinstellungen.js:45`) ; la TRACE `vorher` garde « 7.5 » (donnée, inchangée). La règle protégée (n°158 trace + « il l'apprend ») reste entière ; seul le séparateur d'affichage change.
- `agenten-buero-foto-k1675` l.346 : l'égalité exacte porte en plus `vmaFest: true` (B4, Wortlaut l.1297 « bytegleich ») — le banc est plus strict, pas plus faible.
- `lohn1-buero-revue` l.111 : `_a`/`_b` inutilisés remplacés par `delete` (eslint 2 → 0 erreur).
- `npx vitest run src/modules/lohn` → 296 fichiers / 2882 tests verts, code 0 ; `npx eslint src/modules/lohn` → 0 erreur (3 avertissements dans components/, c-lohn2).

## Lot 2 — boîte du bus + S2/S4 (11.11, relève)
| # | Fichier | Défaut | Correction | Interrupteur | Banc |
|---|---|---|---|---|---|
| P052-1 MAJEUR | buero.js `bearbeiten` | correction de l'horaire seul : la Std. recopiée par l'écran prime → 8 h payées pour 4 h | quand seul von/bis change et que Std. = l'ancien chiffre, les heures suivent l'horaire | `lohn:buero_korrektur_uhr` AUS (change un montant payé) | lohn1-p052-1 (1 rouge avant ; + garde AUS, + garde Std. seules) |
| P052-3 | bueroPlausi.js `bueroRueckfragen` | questions posées avant un refus certain | `return []` si net ≤ 0 ou > borne | non | lohn1-p052-3 (2 rouges avant) |
| S2 / PR-gf-c-07 MAJEUR | sammelfreigabe.js | Sammel-Freigabe sans `brutto` (L-M8), ignore `freigabeVeraltet` | ligne de l'homme par `lohnZeilenVon` (identité d'abord) ; `brutto` écrit ; Freigabe périmée reproposée | non : même règle que la Freigabe à l'unité déjà en prod (repository.js:602/608), aucun montant ne change | lohn1-s2 (1 rouge avant) |
| S4 | sammelfreigabe.js | re-Freigabe en lot après Rücknahme ne re-sonne pas | retire les 2 cloches + « erneut freigegeben nach Rücknahme » (analogie repository.js:623) | non | lohn1-s2 S4 |
| B4 bis | buero.js | la marque `vmaFest` passe de la ligne à `lohn.vmaFest` : le banc `agenten-buero-foto-k1675` (fichier du diff du Lot K, GELÉ) reste intact | — | — | lohn1-buero-revue |
- **P052-4 NON LIVRÉE (à trancher)** : la correction proposée (nachweis.js, ligne Grundlohn sans les heures à taux explicite) casse deux gardes du Wortlaut : `sim5-stundenprotag…` ⑩ (nachweis.js figé à 1374 lignes, cité par numéro dans docs) et `e2b-octets-ohne-kondition` (sorties identiques à l'octet). Aucune des deux ne se monte. Voie possible : décomposer dans la couche d'affichage (nachweisVorlage.js + NachweisTab.jsx de c-lohn2) sans toucher nachweis.js ; mais e2b fige aussi les octets de la Vorlage (à vérifier). Banc rouge gardé hors dépôt.
- 8bjw (F22b) : `zu` déjà retiré (997d5846b) ; `/* global process */` de k3-zuschlag-saetze.test.jsx à remplacer APRÈS fonte de a/q-f22b-1111 (non fondue au train 29) ; les 3 bancs de src/__tests__ ne sont pas mes fichiers.
- Bancs : `npx vitest run src/modules/lohn` → 0 (299 fichiers / 2892 tests) ; `npx eslint src/modules/lohn` → 0.

## Lot 3 — fin de la boîte (11.11)
| # | Fichier | Défaut | Correction | Banc |
|---|---|---|---|---|
| P098-5 (part lohn) | bueroPlausi.js:121 | boîte DATEV avec corbeille/bouton rouge ; plantage sur liste vide ; « Zur Akte » promis sans `oeffne` | `gefahr: false` ; liste vide → false ; « OK » sans `oeffne` | lohn1-p098-5 (rouge avant) |
| Q1 (relevé par c-lohn2) | nachweisQuellen.js | lecture tombée sans miroir = « lue et vide » | champ `unlesbar` (clés tombées, via `leseFehlerFuer`), forme inchangée | lohn1-nachweis-quellen-unlesbar-benannt (rouge avant) |
Routé : PR-gf-c-09 porte (klaerung.js, gel C) → M1.lot-c ; P098-5 LohnBereich.jsx:709/894 (gel K) → M1.lot-k ; SammelFreigabeKnopf.jsx:33, BueroKalender.jsx:133, NachweisTab (afficher `unlesbar`) → M1.c-lohn2.
Bancs : vitest src/modules/lohn → 0 (301 / 2897) ; eslint src/modules/lohn → 0.

## Lot 4 — MAJEURES (WIP, 11.11 ~09:40Z), chacune derrière un interrupteur AUS
| # | Fichier | Correction | Interrupteur | Banc (rouge avant, vert après) |
|---|---|---|---|---|
| S1 | repository.js `vmaRegelSetzen` | chaque mois CLOS comparé jour par jour (régime avant/après) ; refus `KONDITION_AENDERT_GESCHLOSSENEN_MONAT` | `lohn:vma_regel_geschlossen` | lohn1-s1-vma-regel-geschlossene-monate |
| S3 | useAzkAuszahlung.js | lecture tombée (`leseFehlerFuer`) fait échouer la requête → `azkDatevSperre` « fehler » | `lohn:azk_lesefehler_sperre` | lohn1-s3-azk-lesefehler-sperrt-datev |
| Z1 | azkVormonatGrund.js | Pflichtgrund demandé aussi sous la règle Folgemonat | `lohn:azk_vormonat_grund_folgemonat` | lohn1-z1-vormonat-grund-folgemonat |
| N1 | nachweis.js:1219 | Feiertag : contrat en vigueur à la fin du mois (`maVertragAm`) | `lohn:nachweis_feiertag_vertrag_am` | lohn1-n1-n2-feiertag-vertrag-und-verlauf |
| N2 | nachweis.js:1277 | Verlauf : fériés CALCULÉS des années du Verlauf | `lohn:nachweis_verlauf_feiertage_berechnet` | idem |
nachweis.js : remplacements SUR PLACE (l.34, 1219, 1277), 1374 lignes, sim5 ⑩ et e2b-octets verts.
buero.js : des bancs hors module citent ses lignes par numéro (src/__tests__/lauf4/banc-doublon.test.js : registre « DOUBLE CLICK » → `if (sperre) throw new Error(sperre)` ; src/__tests__/sim5-verlauf-spanne-appelants.test.js : l.810 `verlaufListe(`). Mes insertions du lot 1/2 les rendaient ROUGES (verts sur la base). Tête 7f0eb72214 : toutes mes corrections de buero.js recompactées SUR PLACE (chaque hunk 1→1 ligne, les helpers déplacés en fin de fichier) — la passe de vérification a été INTERROMPUE par l'ordre de transmission : NON REJOUÉE.

## POINT D'ARRÊT — TRANSMISSION À M2 (ordre de le propriétaire 09:50Z, PROTOCOLE §9)
Tête poussée : voir le dernier commit de m1/c-lohn1-1111 (WIP). AUCUN travail non committé.
État des bancs À CETTE TÊTE :
- `npx vitest run src/modules/lohn` : dernier jeu complet 305 fichiers / 2911 verts, code 0 — AVANT le recompactage de buero.js (non rejoué depuis).
- `npx eslint src/modules/lohn` : 0 erreur (avant recompactage ; non rejoué).
- Bancs hors module : NON rejoués. À FAIRE EN PREMIER par la relève : `npx vitest run src/__tests__/lauf4/banc-doublon.test.js src/__tests__/sim5-verlauf-spanne-appelants.test.js` (doivent être verts ; ils l'étaient sur la base), puis tous les bancs de src/__tests__ qui citent buero/bueroPlausi/sammelfreigabe/repository/nachweis/nachweisQuellen/useAzkAuszahlung/azkVormonatGrund/bueroKalender/bueroAussendienst/bueroNachweisExcel (536 fichiers ; comparer à la base origin/coord/train-ecrans-5). ATTENTION : repository.js, sammelfreigabe.js, bueroPlausi.js ont reçu des lignes INSÉRÉES — si un banc les cite par numéro, recompacter sur place comme buero.js.
- Puis : `git merge origin/coord/train-ecrans-5` (tête fddbebab1e, express 30b ; JAMAIS rebase), rejouer src/modules/lohn + eslint, push, RENDU du wagon 3 (lot 4 MAJEURES) au chef.
Interrupteurs écrits, TOUS AUS (A bascule après preuve) : `lohn:buero_freigabe_tueren`, `lohn:buero_korrektur_uhr`, `lohn:vma_regel_geschlossen`, `lohn:azk_lesefehler_sperre`, `lohn:azk_vormonat_grund_folgemonat`, `lohn:nachweis_feiertag_vertrag_am`, `lohn:nachweis_verlauf_feiertage_berechnet`.
Wagons : lot 1 rendu à A (bus …zr0c) ; wagon 2 rendu à A (…1nok) ; wagon 3 (lot 4) PAS rendu.
RESTE À FAIRE :
- P052-4 (ligne Grundlohn du Nachweis) : tranché par le chef — ne pas casser sim5 ⑩ ni e2b-octets ; ne la faire que par une forme qui REMPLACE des lignes sans changer le nombre de lignes de nachweis.js ni les octets épinglés, sinon laisser notée. Idée écartée : ajouter `stundenZumSatz`/`fest` à la sortie de nachweisMonat change les octets e2b. Banc rouge de référence : src/__tests__/parcours-052-1111/p052-4-nachweis-grundlohn-zeile.rouge.test.js (a/parcours-052-1111).
- Liste « NON ENCORE CORRIGÉES » ci-dessus, hors S1/S2/S3/S4/N1/N2/Z1 : S5, S6, S7, S8, N3, N4, Z2, Z3, Z5, Z6, Z7, Z8, et les soupçons non vérifiés.
- Relire en lecture seule les 7 fichiers gelés (Lot K / Lot C) et router leurs fautes.
- 8bjw : `/* global process */` de k3-zuschlag-saetze.test.jsx à remplacer APRÈS fonte de a/q-f22b-1111.
Patchs en attente (non committés) : aucun.
Bus M1.c-lohn1 : tout message reçu jusqu'à 09:25Z est acquitté. Envoyés : M1.lot-c (v03r PR-gf-c-09 ; yes8 PR-lohn-c-03/04), M1.lot-k (unyp P098-5 LohnBereich), M1.c-lohn2 (01tr SammelFreigabeKnopf + BueroKalender ; 9lo3 NachweisTab `unlesbar`). L'ack de 8bjw n'a peut-être pas été poussé (push du bus en échec, 12 essais) : relancer `node bus.mjs` (le commit local du bus est perdu avec ce conteneur ; refaire l'ack).

## Wagon 3 — reprise par M2 (11.11 ~10:30Z) : RENDU
- Recompactage de buero.js rejoué : `src/__tests__/lauf4/banc-doublon` + `sim5-verlauf-spanne-appelants` verts (13/13) ; `src/modules/lohn` 305 / 2911 verts.
- Boîte traitée :
| # | Fichier | Correction | Interrupteur | Banc |
|---|---|---|---|---|
| PR-lohn-c-02 MAJEUR | repository.js:622 / :663 | `monatZu` reposé juste avant l'écriture de la Freigabe et de la Rücknahme (remplacement sur place, aucune ligne insérée) | non : la règle (rien de libéré après clôture) est déjà en prod, la fenêtre seule se ferme | lohn1-pr-lohn-c-02-freigabe-nach-abschluss (2 rouges avant, 3 verts) |
| PR-lohn-l-02 = Z7 MAJEUR | azkAuszahlungMonat.js `azkEntscheidUebersicht` | `einsaetzeJeName` comme D19-G1 (sur place) | non : sortie identique | banc .rouge de m2/p-lohn-l-1111 vert (3/3) ; bancs AZK du module verts |
| PR-lohn-f-01 (part racine) | nachweisPdf.js:35, bueroNachweisPdf.js:24 | `rund2` (demi-centime vers le haut, n°482) | non (affichage) | bancs PDF/e2b verts |
- PR-lohn-f-01 LohnBereich.jsx:140, sammelRueckfrage.jsx:10 (components, LohnBereich dans le diff du Lot K) → FAUTE routée à M1.lot-k (copie M1.c-lohn2). export.js:31/36 gel K → idem.
- c-lohn2 l1s9 (BueroKalender `sd`) : pas d'interrupteur (B3 tranché : proposition, pas le calcul).
- Fusion `origin/coord/train-ecrans-5` @fddbebab1e (merge, sans conflit).
- Banc large : `src/modules/lohn` + 136 bancs voisins (citent mes fichiers) → 442 fichiers / 5000 tests verts (5 sautés), code 0 ; `npm run build` → 0 ; eslint lohn → 0 erreur.
- Interrupteurs du wagon 3, TOUS AUS : `lohn:vma_regel_geschlossen` (S1), `lohn:azk_lesefehler_sperre` (S3), `lohn:azk_vormonat_grund_folgemonat` (Z1), `lohn:nachweis_feiertag_vertrag_am` (N1), `lohn:nachweis_verlauf_feiertage_berechnet` (N2).
- RESTE : S5, S6, S7, S8, N3, N4, Z2, Z3, Z5, Z6, Z8, P052-4, soupçons, relecture des 7 fichiers gelés.

## Wagon 4 (11.11, ~11:15Z) — fautes « NON ENCORE CORRIGÉES », par gravité
| # | Fichier | Correction | Interrupteur | Banc (rouge avant → vert) |
|---|---|---|---|---|
| S5 | repository.js `freigabeSperre` | Freigaben illisibles (`leseFehlerFuer`) → verrou fermé, phrase « nicht lesbar » | `lohn:freigabe_sperre_lesefehler` AUS (retire un geste) | lohn1-s5-s6-s7-repository |
| S6 | repository.js `konditionenSetzen` | reposer le même jour garde la reprise au journal (adresse `…~zurueck~<am>`) | non (une reprise ne paie personne) | idem |
| S7 | repository.js `freigeben` `zeileJetzt` | `lohnZeilenVon(...)[0]` : l'identité d'abord | non (même règle que S2 / Freigabe à l'unité) | idem (3 rouges avant) |
| S8 | monatsende.js, monatsgrenze.js, datevPnrUebernahme.js | « 1 Schicht … ist » ; fin à 00:00 ne déborde pas ; 1re ligne sans PNr gardée sauf vrai en-tête | non (texte / avis) | lohn1-w4-s8-z2-z8 |
| Z2 | pruefassistent.js:159 | ⑨ lit `vertragMitVolumen(ma, sd).stunden` | `lohn:pruef_vertrag_volumen` AUS (sans lui, vt-lns-lohn-klaerung-freigabe « zéro anomalie » rougit) | idem |
| Z3 | pruefassistent.js | heures à la virgule (`R2d`) | non | idem |
| Z5 | vertragsWochen.js | saisie hors bornes ne retire rien (le vide retire) | non | idem |
| Z6 | lohnAusgleich.js:108 | « vor Monatsende » au jour de Berlin | non (texte) | pas de banc direct (fonction interne) |
| Z8 | azkEinstellungen.js | WAHL_TEXT dans les traces/cloches ; reprise de Monatsentscheid : mois + mots | non | idem (8 rouges avant) |
| N3 | nachweis.js `jeTag` | borné au mois, sur place (1373 lignes, inchangé) | non (mêmes jours) | lohn1-n3-jetag-borne-au-mois (avant : bloque > 5 min) |
Bancs : src/modules/lohn + 48 voisins → 356 fichiers / 3866 (3 sautés) verts ; 165 bancs qui citent nachweis → verts ; banc-doublon + sim5 verts ; eslint 0 erreur.
Pour c-lohn2 : VertragsWochenstunden.jsx:40 journalise même quand Z5 refuse (soupçon, à router).
RESTE : N4 (lenteur, préfiltre), P052-4, soupçons, relecture des 7 fichiers gelés.

## Train 31 (11.11 ~11:50Z)
- `git merge origin/coord/train-ecrans-5` @d39850566f (merge-tree propre, merge sans conflit).
- MIGRATIONS : AUCUNE dans mes wagons 1–4. Les 9 interrupteurs sont des clés de `app_config.read_from` lues par `schalterAn` (absentes = AUS) : aucune table, aucune entrée « ausstehend » à poser.
- eslint : le train 31 déclare les globals node dans eslint.config.js → les 7 `/* global … */` des bancs (dont k3-zuschlag-saetze, 8bjw, F22b fondu) remplacés ligne pour ligne par un commentaire ; eslint lohn → 0 erreur.
- Bancs : src/modules/lohn + 265 voisins + banc-doublon + sim5 → 480 fichiers / 5751 (5 sautés) verts ; build 0.
- Runbook des 9 interrupteurs : docs/schalter/lohn-c-lohn1-1111.md (DEMANDE …0l41 d'A). PR-lohn-l-01 (lohnMonatQuelle.js:53) en attente : allEinsaetzeGemerkt absent du train (a/l-woche-1111 non fondue).

## Wagon 5 (11.11 ~13:10Z)
- Express 31d @eadc4e6a19 fusionné (merge-tree propre).
- N4 nachweis.js : `azkVormonatAuto`, `azkJournalFuer`, `nachweisReihe` préfiltrent les Einsätze par `gleicherName` à l'entrée (sur place, 1373 lignes inchangé). Sans interrupteur : sortie identique — sonde temporaire ancien/nouveau (monde fictif 18 personnes × 12 semaines, 6 MA × 2 mois × 3 fonctions = 36 comparaisons JSON octet pour octet), non committée.
- Bancs : module + 265 voisins + banc-doublon + sim5 → 480 / 5751 verts (5 sautés) ; eslint 0 erreur.
- Soupçon confirmé et corrigé : sammelfreigabe.js:196 — une trace en échec faisait lever la Sammel-Freigabe APRÈS l'écriture (écran « échec », Freigabe posée, cloches sautées). `.catch` comme à l'unité ; sans interrupteur. Banc lohn1-sammelfreigabe-trace-tombee (rouge avant).
- P052-4 : RESTE NOTÉE (règle du chef). Le banc exige « heures × taux imprimés = somme » sur la ligne Grundlohn : ni un champ `stundenZumSatz` (0 h × 17 € ≠ 150 €) ni un taux moyen n'y suffisent sans sortir la part à taux explicite de `grundlohn.summe`. Forme possible (à décider par A, avec c-lohn2) : dans nachweis.js, sur place, une ligne `lohnkosten.festsatz` posée SEULEMENT quand un Einsatz est payé à un taux explicite (zusatz 0, satz ≠ Grundlohn) — `grundlohn.summe` sans cette part, `stdUndZulagen` inchangé ; les octets e2b ne bougent pas si leur monde n'a pas de taux explicite (à mesurer). Il faut alors que NachweisTab.jsx (c-lohn2), nachweisVorlage.js et nachweisPdf.js impriment la ligne, sinon la somme imprimée perd la part : livraison groupée, pas un geste de c-lohn1 seul.
- Bancs : module + 265 voisins + banc-doublon + sim5 → 481 / 5752 verts (5 sautés) ; build 0 ; eslint 0 erreur.

## Wagon 6 (11.11 ~13:40Z) — PR-lohn-c-02 rouge en prod 31d (chef-profils)
- Le banc d'origine (m2/p-lohn-c-1111 scripts/profils-1111/lohn-c-abschluss-freigabe-course.rouge.mjs, pris tel quel, build local, réseau 127.0.0.1) était encore ROUGE sur MA tête b6b14594c8 : il retient la requête d'écriture ELLE-MÊME, donc après la 2e question (fdc85eb779 réduisait la fenêtre sans la fermer).
- Correction (repository.js, sur place) : après l'écriture de la Freigabe et de la Rücknahme, `freigabeNachAbschlussZurueck` repose la question ; si le mois est clos entre-temps, l'état d'avant revient PAR L'APP (sSet de la clé, jamais SQL) et la porte refuse — avant cloche et Verlauf. Sans interrupteur : la règle (rien libéré/repris dans un mois clos) est déjà en prod, aucun montant ne change.
- Banc d'origine : ROUGE (1 Freigabe après clôture) → VERT (0), code 0. Vitest lohn1-pr-lohn-c-02 : 2 cas neufs (clôture pendant l'écriture), rouges avant, 5/5 verts.
- Reste côté serveur (garde complète : refuser l'écriture d'un mois clos) chez M2.s-paie / s-realtime, comme le notait p-lohn-c.
- PR-lohn-c-04 : pas à moi (klaerung.js = Lot C, fait sur a/lot-c-sid-1111 @4b6df4f8a1 hors train ; KlaerungTab.jsx = c-lohn2, routé).
- Bancs : module + 265 voisins + banc-doublon + sim5 → 481 / 5754 verts ; eslint 0 erreur.

## Wagon 6 bis — PR-lohn-c-04, moitié ÉCRAN (boîte M1.c-lohn2 reprise, ordre M2 13:09Z)
- components/KlaerungTab.jsx : à l'ouverture de « Verwerfen », le statut VU est figé (état React) et passé en 6e argument `erwartet` de `fallVerwerfen` (moitié dépôt : M1.lot-c, a/lot-c-sid-1111). Figé à l'ouverture, pas lu au clic : la liste rafraîchie montrerait déjà « geklärt ». Commits 8921550194 + 116d996553 (le 1er avec useRef rougissait eslint react-hooks/refs, corrigé par un état). Sans interrupteur : aucun montant, refus d'un geste périmé seulement.
- Sonde de chef-profils lohn-c-klaerung.rouge.mjs (m2/p-lohn-c-1111, prise telle quelle), worktree temporaire = ma tête + a/lot-c-sid-1111 @6e3fa0f000 : ② ROUGE (verworfen=true, code 4) sans ma moitié → ② VERT (code 0) avec. ① vert.
- Bancs : src/modules/lohn + bancs citant KlaerungTab → 322 / 3119 verts ; build 0 ; eslint 0 erreur.
- Boîte c-lohn2 : FAUTE nfpz (VertragsWochenstunden.jsx:39, trace sans changement après Z5) faite ; banc lohn1-z5-wochenstunden-ohne-spur (rouge avant).

## Wagon 7 — PR-lohn-c-02, refus de la garde serveur dit en clair (code fixé par M2.s-chantier)
- Garde serveur : migration 20261111420900 (m2/s-lohn-freigabe-1111), interrupteur read_from["lohn:freigabe_monat_garde"] AUS. Code : SQLSTATE 42501, message « Lohnfreigabe: Monat <YYYY-MM> ist abgeschlossen », hint « lohnfreigabe_monat_zu ».
- repository.js (sur place) : `istLohnfreigabeMonatZu(e)` (hint, ou 42501 + message ; suit `cause` ; un 42501 seul = refus de droits, inchangé) et `freigabeServerRefus(monat)` → « Monat wurde inzwischen abgeschlossen (YYYY-MM) ». Branché sur l'écriture de la Freigabe, de la Rücknahme et de la Sammel-Freigabe (sammelfreigabe.js, sur place). Sans interrupteur côté app : sans la garde AN, le serveur ne renvoie jamais ce code.
- Banc lohn1-pr-lohn-c-02-garde-serveur-text : 4 rouges avant, 6/6 verts.
- Bancs : module + 265 voisins + banc-doublon + sim5 → 483 / 5762 verts ; build 0 ; eslint 0 erreur.
