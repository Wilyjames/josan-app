# État · fenêtre V2-RACCORD (plan 1217)

Session : session_016ocQJZAfZzfrqrDHY3B5dx · branche reprise/v2-raccord-1217 (depuis reprise/v2-ecrans-1217 @ 1b1bd2249e)
Coordination : session_016ocQJatBBaZirdExaWcnyL

## PASSÉ
- 18.12 ~14:55 : lecture REPRISE-PROMPT (00, §1, §2bis), concept ch. 04 et 16, CONTRAT, ADAPTATION §3, COUVERTURE ;
  lecteurs existants (personal/lesen, ressourcen/lesen, dossier/lesen, ziel/lesen), écrans (tranche172.js, kriseWelt.js).

- LOT 1 (§16.7) PRÊT @ 918983f5fe : src/modules/v2/anschluss/ (quellen.js registre de 15 sources, lesen.js `anschlussLesen`
  → eingabe (Personal) + welt (gesamt/Krise/Vergleich) + katalog + stand par source + basis.versionen ; datenFehlen.js
  `mitDatenstand` → « zu bestätigen · Daten fehlen: … » ; schalter.js concept:v2_echte_daten_1217 AUS, `datenWahl` ;
  fingerabdruck.js). Fiche docs/schalter/concept-v2-echte-daten-1217.md ; fichenIndex régénéré par script.
  Tests : anschluss-lesen-1217.test.js 18/18 UTC, 18/18 Berlin ; v2/__tests__/keine-paie 124/124 UTC.
  Build factice : rc 0, 139 assets, 0 hôte.

- LOT 2 (§16.8, 16.4) PRÊT @ 742a00a64f : anschluss/neuberechnen.js — neuRechnenNoetig (versions/horizon), rechnungsId/ergebnisGilt
  (résultat tardif ignoré), aenderungenErkennen (objet par objet → ligne 16.8 : zeit_quali/bestand/befund/recht/bezeichnung),
  invalidierung (directs + voisins < 11 Std. + concurrents pour zeit_quali ; consommations aux mêmes dates pour bestand),
  freigabePruefen → T-A vorAnwendung (op touchée = neue Freigabe ; libellé garde ; source non relue bloque ; LN = révision ;
  concurrence via belegt), ausgangAus (dossier T-A depuis une lecture réelle).
  Tests : anschluss-neuberechnen-1217 18/18 UTC, 18/18 Berlin ; anschluss-lesen-1217 19/19 UTC/Berlin ; keine-paie 125/125 UTC/Berlin.

- LOT 3 (§4.4) PRÊT @ 93d2127881 : scripts/v2-registre/registre.mjs → docs/v2-1216/REGISTRE-LIVRAISON.md (GÉNÉRÉ ; `--check`).
  22 fonctions (lots v2 + 6 écrans + registre) × colonnes 4.4 ; 106 sections ; échelle dokumentiert→beobachtet (beobachtet
  jamais déduit). read_from : instantané filtré docs/v2-1216/registre/read_from.json (21 clés citées par la V2, prod + staging,
  lu en LECTURE SEULE le 18.12 15:40 par qfull.mjs ; régénérer : `registre.mjs --schnappschuss prod.raw staging.raw <date>`).
  Options : --prod/--integration (défaut pose-1217-j / pose-1217-k), --c26 <rapport C26>, --tests <r-utc,r-ber>.
  Constat : 13 lots moteurs « aktiviert » (code en prod, clé an) mais sans écran ; 6 écrans + anschluss « codiert »
  (pas en prod, clés AUS) ; autonomie, kern, recette « getestet » (sans clé).
- Contrôle final (tête 93d2127881) : anschluss-lesen 19/19, anschluss-neuberechnen 18/18, registre 6/6, keine-paie 125/125,
  f2b-leitstand-1213 16/16, vergleich-1217 15/15, ecrans-172-1217 24/24 — UTC ET Berlin, 0 rouge.
  Générés à jour (fichen-index, manifest, echtzeit, rassembler --check 0), git status vide. Build factice rc 0, 139 assets, 0 hôte.
  Aucune migration, aucun fichier interdit (App.jsx, AssistentFrage, paie, woche.js, ansicht/** : intouchés).

- LOT 4 (écrans sur données réelles) PRÊT @ b69249ce32, branche reprise/v2-raccord-ecrans-1218 (depuis pose-1217-k 6ac04942a6).
  anschluss/appStand.js (le relais du Wochenplan dépose weeks/sd/verf/antraege/qualis/week ; clé AUS : rien), echt.js (moteurs V2
  sur la semaine lue), QuellenBand.jsx (bandeau des sources au lieu de « Kopie »), EchtAnsicht.jsx (Lage useV2Verdikte, EchtWochenplan,
  EchtDossier = Doppelbelegungen réelles, EchtVergleich P0/P1 + Verstärkung fictive, EchtKrise). Écrans de v2/ansicht : lignes
  existantes complétées (Teile, V2LageKopf, V2WochenplanBand, V2Dossier, V2Vergleich, V2Krise, planHost), 0 ligne ajoutée.
  Limite : juges de la maison (qualifikationFuer, abwesenheitAm) non injectés (chaîne paie) → Qualifikationen/Abwesenheiten
  « nicht gelesen » → aucun « bereit » réel ; Fahrzeug/Unterkunft/Material/Büro/Katalog non passés au relais → dit à l'écran.
  Tests UTC + Berlin : ecrans-echt-1218 20/20, ecrans-echt-1218-chromium 4/4, ecrans-172-1217-chromium 4/4, ecrans-172 24/24,
  vergleich-1217 15/15, krise-selbst 22/22, anschluss-lesen 19/19, neuberechnen 18/18, registre 6/6, keine-paie 127/127.
  Captures : docs/v2-1217/ecrans/captures-echt (20). Build factice rc 0, 139 assets, 0 hôte. Générés à jour.

## PRÉSENT
- LOT 4 livré ; en attente de la coordination.

## FUTUR
- Si la coordination le veut : rendre Qualifikationen/Abwesenheiten lisibles sans la paie (juges purs ou lecture serveur), et passer
  Fuhrpark/Unterkunft/Material au relais (hôte hors v2 → ligne complétée), pour que « bereit » devienne possible.
