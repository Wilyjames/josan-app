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

## PRÉSENT

## FUTUR
- LOT 3 (§4.4) : scripts/v2-registre-livraison.mjs → docs/v2-1216/REGISTRE-LIVRAISON.md.
