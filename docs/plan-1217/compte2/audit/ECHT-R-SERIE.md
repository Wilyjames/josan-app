# C2-ECHT-R-SERIE (I161, compte 2, 19.12.2026) — §9.2, §11.2, E, H, R sur les VRAIES données

Règle C1 : une exigence n'est « getestet » que si un banc vert joue les VRAIES données (clé `concept:v2_echte_daten_1217`
= « an », lecteur réel qui dit « nicht gelesen » quand la source manque). Lot : les exigences VERT-SUR-KOPIE du bilan
`BILAN-GETESTET.md` (branche reprise/c2-bilan-getestet-1219) hors §2-7 et §13-19.

Branche `reprise/c2-seul-echt-r-serie-1219` = essai `reprise/pose-1218-n-essai` @ 1173fb4080 + banc I159
`reprise/c2-seul-sans-kopie-1219` @ f2827ad686 (fusion sans conflit). Aucun code applicatif changé : bancs, rapport, un patch.

## 1. Les bancs (`src/__tests__/c2-echt-r-serie-1219/`)

- `_buehne.jsx` — les VRAIS écrans V2 (Lage, Lage complète, Wochenplan, Dossier, Vergleich, Krise, Steuerung, Modi) rendus par
  react-dom/server sur un état déposé dans `appStand` (comme le relais de l'app ; les parts Unterkünfte/Vertretungsplan… par
  `appStandTeilMelden`). Toutes les clés `concept:v2_*` lues par src/ à « an » + `concept:v2_echte_daten_1217` (chaîne « an »)
  + `fix:v2_sans_kopie_1219`. Porte A61 remplie explicitement (`import * as` FaulerBildschirm.jsx, rechte.js,
  fixProfileSicht1216.js ; `appTorSetzen({ faul })`), assertions « faul est une fonction » et « écran monté non vide ».
- `_welt.js` — états réels INVENTÉS au format de l'app (weeks compactées, sd, verf, qualis, antraege) ; aucune personne réelle.
- `faelle.js` — une entrée par exigence : banc vert d'origine cité, scènes ECHT, scène FEHLT.
- `echt-r-serie-1219.test.jsx` — pour chaque exigence : **ECHT** (la vraie valeur à l'écran, 0 marque de Kopie), **FEHLT**
  (source manquante → « nicht gelesen », 0 `[data-v2-kopie]`, et la valeur réelle n'apparaît PAS sans sa source), **KOPIE
  forcée** (clé echte_daten absente → la copie est rendue et le même contrôle est ROUGE). Plus : Mitarbeiter (aucun €, aucun
  motif, aucun autre nom) et Büro (aucun €, aucun motif).
- `echt-r23-veraltet-1219.test.jsx` — R23 (lecteur `quellenZeit` réel + écran ; `ECHT_R_STRENG=1` = patch I161/01 posé).
- `echt-r25-rechnungen-1219.test.jsx` — R25 sur le lecteur neuf des factures (client supabase simulé, tables au format réel).
- `echt-repli-kopie-1219.test.jsx` — pour les REPLI KOPIE : sur les vraies données, « Kosten nicht gemessen »,
  Unterkunft/Material « nicht gelesen », 0 marque de Kopie ; Kopie forcée → rouge. Ne les déclare PAS « getestet ».

## 2. Verdict par exigence

| exigence | banc vert d'origine (bilan, annexe A) | scène réelle → valeur à l'écran | verdict |
|---|---|---|---|
| §9.2 | v2/ziel/…/ziel.test.js | A, B, C × (SIPO + SAKRA) × 8 Std., 3 SIPO + 2 SAKRA → Krise « Dienst-Std. 48 Std. », « möglich 32 Std. », « Teams 2 von 3 », « 1 × 150 » ; Vergleich « Posten besetzt 5 von 6 » | **GETESTET-PRÊT** |
| §11.2 | v2/szenario/…/arbeit11.test.js | Vertretungsplan projeté : Disposition tenue lundi, en relais mardi, personne mercredi → Wochenplan « Büro · Disposition: bereit / bereit / nicht möglich », Krise « niemand hält die Funktion » | **GETESTET-PRÊT** |
| E1 | v2/l0/…/sechs-versuche.test.js | MA-01 sur A et B la même nuit → Dossier « MA-01 · Mo 14.12., 22–6 Uhr · Baustellen: A · B », « Nur eine Einteilung kann gelten », Krise « Teams 1 von 2 » | **GETESTET-PRÊT** |
| E2 | v2/l0/…/sechs-versuche.test.js | X libre lu/me, Y ma/je, équipe lu–je → « 64 Std. im Plan », « möglich 0 Std. », « Teams 0 von 4 » | **GETESTET-PRÊT** |
| E4 | v2/l0/…/sechs-versuche.test.js | lit + matériel sur la même Schicht : la chaîne réelle lit Unterkünfte mais ne signale pas le lit manquant dans la scène ; le matériel exige l'outil de l'app `materialVerlauf` | **REPLI KOPIE** |
| E5 | v2/l0/…/sechs-versuche.test.js | séries hebdomadaires Q6 : aucune lecture réelle (historique serveur) | **REPLI KOPIE** |
| H1 | v2/recette/…/rejeu-1218.test.js | R04 rejoué : So 14–22 + Mo 06–14 → Krise « Süd · Mo 21.12., 6–14 Uhr: 1 × 100 », Wochenplan « nicht möglich » ; la même chose en semaine (Di/Mi) → même règle | **GETESTET-PRÊT** |
| R03 | v2/personal/…/motor.test.js | MA-01 sur 4 postes le même lundi → « Teams 1 von 4 », Dossier « kann nur an einer Stelle arbeiten » | **GETESTET-PRÊT** |
| R04 | v2/personal/…/motor.test.js | frontière dimanche–lundi → « 1 × 100 » ; témoin reposé (So 06–14) → « Teams 1 von 1 » | **GETESTET-PRÊT** |
| R10 | v2/l0/…/sechs-versuche.test.js (+5) | comme E4 | **REPLI KOPIE** |
| R12 | v2/ziel/…/ziel.test.js | 320/465/545 € : le réel dit « Kosten nicht gemessen » (aucun prix de renfort dans l'app) | **REPLI KOPIE** |
| R13 | v2/ziel/…/ziel.test.js | idem (S1 retiré, deux renforts, prix) | **REPLI KOPIE** |
| R14 | v2/dossier/…/dossier.test.js | poste ouvert, renfort non confirmé → Krise « Rückfall: P0 … gilt, solange niemand eine Verstärkung zusagt », Vergleich « 1 Verstärkung angenommen, nichts gespeichert · Kosten: nicht gemessen » (libellé de la tête ab7e9738b5) | **GETESTET-PRÊT** |
| R15 | v2/ausfuehrung/…/ausfuehren.test.js (+3) | V-L retiré après prévisualisation : dossiers/exécution, aucun lecteur réel monté | **REPLI KOPIE** |
| R16 | v2/ansicht/nutzen/…/ecran-nutzen-1219.test.jsx (+3) | deux variantes sur la même unité : idem | **REPLI KOPIE** |
| R17 | v2/ansicht/nutzen/…/ecran-nutzen-1219.test.jsx (+4) | véhicule obtenu, lit échoue : idem (+ Fahrzeuge/Unterkünfte) | **REPLI KOPIE** |
| R19 | v2/ausfuehrung/…/wirkung.test.js (+3) | lit 55 € → 70 € : montants, « nicht gemessen » en réel | **REPLI KOPIE** |
| R23 | v2/recette/…/rejeu-1218.test.js | Wochenplan lu il y a 48 Std. : le lecteur réel dit « veraltet », l'écran NON (QuellenBand sans `jetzt`) ; avec le patch : « veraltet » | **BESOIN C1 (I161/01)** |
| R25 | v2/messen/…/nutzen-18-6.test.js (+2) | lecteur NEUF `ansicht/rechnungen/rechnungenEcht.js` (clé `concept:v2_rechnungen_echt_1219` AUS, fiche) sur les tables réelles `rechnungen` + `rechnung_zuordnungen` (SELECT seul) → écran `ansicht/rechnungen/RechnungenEcht.jsx` : « RE-1001 netto 1.000,00 € », imputations confirmées par Baustelle (le Vorschlag non confirmé n'impute rien), Storno = avoir entier, avoir sans facture signalé ; encaissements (I161c) lus dans le registre Rechnungsausgang `app_state` `state:rechnreg` : « eingegangen 2.450,00 € brutto · offen 200,00 € », double encaissement mesuré (même facture deux fois, plus encaissé que facturé, stornée encaissée) ; registre absent → « Zahlungen: nicht gelesen » | **GETESTET-PRÊT** (écran non monté : hôte à choisir par le compte 1) |
| R27 | v2/recette/…/rejeu-1218.test.js | confirmations connues : chemin de la confirmation via la semaine compactée (src/lib/woche.js, fichier de paie, non ouvert) | **REPLI KOPIE** |
| R28 | v2/recette/…/rejeu-1218.test.js | changer de période pendant le calcul : aucun écran réel ne montre un calcul interrompu | **REPLI KOPIE** |
| R35 | v2/ansicht/nutzen/…/ecran-nutzen-1219.test.jsx (+2) | navigateurs fermés pendant une échéance : côté serveur | **REPLI KOPIE** |
| R36 | v2/recette/…/rejeu-1218.test.js | recherche longue interrompue : comme R28 | **REPLI KOPIE** |
| R37 | v2/personal/…/motor.test.js | A SIPO, B SAKRA, un seul X qualifié des deux → Krise « B · Mo 14.12., 22–6 Uhr: 1 × 150 », « Teams 1 von 2 » | **GETESTET-PRÊT** |
| R38 | v2/personal/…/motor.test.js | Y SIPO seulement, Kästen et personnes en ordre inverse → « Teams 2 von 2 », « 16 Std. » | **GETESTET-PRÊT** |
| R39 | v2/personal/…/motor.test.js | bloc de 3 SIPO, un candidat → « 2 × 100 », « 0 von 1 » ; 3 blocs → « 1 von 3 », « Posten besetzt 1 von 3 » | **GETESTET-PRÊT** |
| R40 | v2/l0/…/sechs-versuche.test.js (+4) | X lundi, Y mardi → « möglich 0 Std. », « Teams 0 von 2 » | **GETESTET-PRÊT** |
| R41 | v2/l0/…/sechs-versuche.test.js (+5) | X et Y lundi → « 16 Std. », « 1 von 1 » ; projet le mardi → « 0 Std. », « 0 von 1 » | **GETESTET-PRÊT** |
| R44 | v2/dossier/…/segmente.test.js (+1) | comme E4 | **REPLI KOPIE** |
| R45 | v2/dossier/…/segmente.test.js (+1) | comme E4 | **REPLI KOPIE** |
| R46 | v2/gedaechtnis/…/wochen-q6.test.js (+1) | comme E5 | **REPLI KOPIE** |
| R47 | v2/gedaechtnis/…/wochen-q6.test.js (+1) | comme E5 | **REPLI KOPIE** |
| R50 | v2/recette/…/rejeu-1218.test.js | titre de MA-05 expiré le 15.12. → Lage « Nachweis für 100 abgelaufen – laut App nicht gesperrt, bitte bestätigen », Krise « Quelle nicht gelesen: Mitarbeiter-Dokumente », « zu bestätigen » | **GETESTET-PRÊT** |
| R51 | v2/ansicht/lage/…/lage-voll-1218.test.jsx (+2) | 280,5 / 211,5 Std. : la Kette lit « Bestätigt » par la semaine compactée (woche.js, non ouvert) ; impossible de poser une Schicht non confirmée sans l'ouvrir | **REPLI KOPIE** |
| R52 | v2/ansicht/lage/…/lage-voll-1218.test.jsx (+1) | même semaine, mêmes heures : Steuerung « Alle Schichten 14.12.–20.12. », « Angestrebt 81 Std. », Krise « 81 Std. », Lage « Fenster 2026-12-14 – 2026-12-20 » | **GETESTET-PRÊT** |
| R53 | v2/ansicht/libellen/…/libellen-1218.test.jsx (+1) | 43 journées / 176 : aucune lecture réelle | **REPLI KOPIE** |
| R54 | v2/ansicht/libellen/…/libellen-1218.test.jsx (+1) | sept justificatifs : idem | **REPLI KOPIE** |
| R55 | v2/ansicht/lage/…/lage-voll-1218.test.jsx (+2) | semaine lue mais vide → « Wochenplan: gelesen », « keine Schicht mit Uhrzeit geplant », Lage sans chiffre inventé ; non lue → « Keine Woche gelesen » (la part 100/96/90/82 reste sur la copie) | **GETESTET-PRÊT** |
| R57 | v2/ausfuehrung/…/wirkung.test.js | échange accepté absent du plan : aucun lecteur réel | **REPLI KOPIE** |
| R58 | v2/ausfuehrung/…/wirkung.test.js | covoiturage : aucun lecteur réel | **REPLI KOPIE** |

Totaux : **17 GETESTET-PRÊT** (dont R25, demandé par C1 / M10), **1 BESOIN C1** (I161/01), **22 REPLI KOPIE**, 0 BESOIN C1 sans-kopie (les écrans joués ici —
scènes réelle et vide — passent sans les patchs 01…05 ; la scène F « lecture cassée » d'I159 n'est pas rejouée).
Rappel du bilan (règle 8) : « getestet » exige aussi la clé AN ou ALLUMER — §11.2 dépend de `concept:v2_zwilling_echt_1218`
(sans verdict §B).

## 2bis. R25 — le lecteur réel des factures (priorité COORD2, M10)

- Tables existantes (20260717300000_p4_ln_re_tables.sql:143, :167) : **aucune migration**. Il n'existe pas de table des
  encaissements : « Zahlungen: nicht gelesen · Erlös eingegangen: nicht gemessen » (jamais 0 €).
- Clé `concept:v2_rechnungen_echt_1219` AUS (+ `concept:v2_echte_daten_1217`) : `rechnungenEchtLesen` rend `{ aus: true }` sans
  appeler le client ; aucun fichier de l'app n'importe le lecteur ni l'écran → app identique à l'octet.
- Table vide ou illisible → « Rechnungen: nicht gelesen » (la RLS `ln.select` rend [] à qui n'a pas le droit).
- Profils Geld seulement (`sonder.v2_betraege_sehen`) ; Mitarbeiter, Einsatzleiter, Lohnbuchhaltung : rien lu, aucun montant.
- Graphe d'import du lecteur et de l'écran parcouru par le banc : aucun fichier de paie atteint (un fichier de paie n'est jamais ouvert).
- Gardes : `fichenIndex.json` régénéré par `scripts/zwilling-fichen-index.mjs` (il était déjà périmé sur l'essai) ;
  `c2-cles-2bis-1219` : inventaire porté à 63 (+ `fix:v2_sans_kopie_1219` d'I159, absente, + la clé R25) — reste 1 rouge
  **déjà présent sur l'essai nu 1173fb4080** (fiche `ma-sicht-nur-ich-1219.md`, hors lot) ; `scripts/c2-fichen/__tests__/pruefen`
  : 1 rouge déjà présent sur l'essai nu (mêmes 5 fiches dont 4 `-1216` et `ma-sicht-nur-ich-1219.md`).

## 3. Constats (BESOIN COMPTE 1 / à trancher)

1. **R23 — « veraltet » jamais affiché** : patch `besoins/I161/01-quellenband-jetzt.patch` (LISEZ-MOI).
2. **Ordre des semaines** : `v2/personal/lesen/wocheLesen.js:44` `schichtenAusWochen` suit l'ordre du tableau `weeks` ; la
   solution commune donne la personne au premier venu. Mêmes données, semaines KW52 puis KW51 : la Schicht du lundi 21.12.
   passe de « nicht möglich » à « zu bestätigen » (le conflit de repos glisse sur la Schicht du dimanche, hors de la semaine
   affichée). Relevé par une sonde (non commitée) ; le banc H1 joue l'ordre de l'app (chronologique). Proposition (non faite,
   nouvelle fonction = clé AUS + fiche) : trier les Schichten par date et heure avant le moteur — concerne aussi R02.
3. **R51 / R27** : la Kette (maillon 3 · Bestätigt) dérive la confirmation dans `src/lib/woche.js` (paie, non ouvert) : sur la
   vraie semaine sans aucune marque, la Lage dit « 68,5 von 68,5 Std. bestätigt · 100 % ». À vérifier par le compte 1.
4. **Texte** `v2/ziel/varianten.js:435` (Vergleich, données réelles) : « keine modellierten Mehrkosten modellierte Mehrkosten,
   +0 € gegenüber „Bestehende Zusagen halten“ » — mot doublé, et « +0 € » là où les autres cartes disent « nicht gemessen ».

## 4. Codes nus (chaque fichier seul, --maxWorkers=1 ; grep `failed|skipped|:: *$` vide)

| banc | UTC | Berlin |
|---|---|---|
| echt-r-serie-1219 (16 exigences × ECHT/FEHLT/KOPIE + A61 + MA/Büro, 52 tests) | 0 | 0 |
| echt-r23-veraltet-1219 (5 tests) | 0 | 0 |
| echt-r23-veraltet-1219, ECHT_R_STRENG=1, arbre jetable + patch I161/01 | — | 0 |
| echt-r23-veraltet-1219, patch posé, sans STRENG | — | 1 (attendu : le banc mord) |
| echt-repli-kopie-1219 (3 tests) | 0 | 0 |
| echt-r25-rechnungen-1219 (7 tests : A61, ECHT, FEHLT, KOPIE, AUS, MA, graphe d'import) | 0 | 0 |
| c2-cles-2bis-1219 | 1 (déjà rouge sur l'essai nu) | 1 (idem) |
| maxalter-band-1219 avec patch I161/01 | 0 | 0 |
| 16 bancs qui citent QuellenBand, avec patch I161/01 | — | 0 |

Build factice (11 VITE_SUPABASE_* = https://faux.supabase.co) : code 0, 169 assets, seul hôte supabase : faux.supabase.co.
Fichiers de paie : jamais ouverts ; `src/lib/woche.js` est seulement cité (importé par weekEinsaetzeCache.js, non ouvert).

## 2ter. I161c — R25 : les encaissements réels et « pas de double encaissement » (19.12.2026)

**Correction de mon relevé I161b (3)** : `rechnung_register_zeilen` n'est PAS lisible. Depuis 20261104100000_audit_q7_tote_kopien_revoke.sql
(décision du propriétaire Q7), la table est révoquée pour anon/authenticated (REVOKE ALL) et marquée « OBSOLET … nicht lesen. Wahrheit:
state:rechnreg (rows) ». 20261104060000 l'avait déjà constatée périmée (« netto NULL auf 8/8 »). La policy `ln.select` de 20260912160000:950
ne sert donc plus à rien : sans GRANT, la lecture est refusée. Lire cette table reviendrait à afficher une copie fausse.

**Fait** (même clé `concept:v2_rechnungen_echt_1219`, AUS, pas en prod ; SELECT seul ; aucune migration) :
- Le lecteur lit la VRAIE source : `app_state` clé `state:rechnreg`. Les champs sont ceux que copiait la table : `nr, brutto, eingB,
  offen, status` (20260912160000:1476-1488). Les droits de lecture sont ceux de 20261103180000:198, dont `ln.select`.
  `rechnung_register_zeilen` n'est jamais appelée, et chaque scène du banc le vérifie.
- « Zahlungen: nicht gelesen » est remplacé par la valeur réelle :
  « Zahlungen (Rechnungsausgang, Stand …): eingegangen X € brutto · offen Y € · N Rechnungen ».
  Les montants sont comptés en brut (eingB contre brutto), sans jamais mélanger net et brut.
- Registre absent, illisible, sans ligne ou JSON cassé → « Zahlungen: nicht gelesen », jamais 0 €.
- Double encaissement mesuré : un signal par facture, le montant compté une seule fois.
  - `ZAHLUNG_DOPPELT_EINGEGANGEN` : même numéro deux fois « eingegangen » (casse et espaces normalisés).
  - `MEHR_EINGEGANGEN_ALS_BERECHNET` : plus encaissé que facturé.
  - `STORNIERT_UND_BEZAHLT` : facture stornée, dans le registre ou dans `rechnungen.storno`, avec un encaissement.
- Profils Mitarbeiter, Einsatzleiter, Lohnbuchhaltung et sans profil : aucun appel au client, pas de « €», ni « Zahlungen », ni « eingegangen ».

**Banc** `echt-r25-rechnungen-1219.test.jsx`, 10/10 en UTC et en Berlin, grep vide :

| Scène | Ce qui est vérifié |
|---|---|
| ECHT | encaissements réels et 3 signaux |
| FEHLT | 6 sources manquantes → « Zahlungen: nicht gelesen » |
| Contre-épreuve | registre sans doublon → « kein doppelter Zahlungseingang », 0 signal ; registre en JSON texte lu pareil |
| KOPIE forcée | rien lu, contrôle rouge |
| AUS | client jamais appelé, rien rendu, aucun fichier de l'app n'importe le lecteur |
| Profils | aucun appel, aucun montant |
| Graphe d'import | aucun fichier de paie atteint |

Mutations temporaires, code restauré après chacune :
- seuil du signal de doublon cassé → 1 rouge ;
- double compte de l'encaissement → 1 rouge.

**Reste non mesurable** : la double facturation d'une même vacation, car l'imputation se fait par Baustelle.
Lot N3 (20261213200100) : la date de paiement saisie dans la Zuordnung (bezahltAm, `state:rechnungzuordnung`) est une seconde source « bezahlt ».
Elle n'est pas lue ici ; ce serait un BESOIN si C1 la veut.

