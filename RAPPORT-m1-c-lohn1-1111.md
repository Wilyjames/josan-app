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

## POINT D'ARRÊT
Boîte vidée (tout acké). Suite : MAJEURES S1 (repository.js:748 VMA, interrupteur), S3 (useAzkAuszahlung), N1 (nachweis.js:1219, interrupteur — attention l'invariant 1374 lignes de sim5 ⑩ : remplacement SUR PLACE seulement), N2 (nachweis.js:1277, même contrainte), Z1 (azkVormonatGrund.js:42).
