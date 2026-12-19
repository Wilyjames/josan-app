// V2 · REPRISE · Aucune chaîne d'import d'un moteur V2 n'atteint la paie (règle dure : on ne la lit même pas).
// A61 (QUELLEN, 19.12.2026) : (1) le traceur NE LIT PLUS aucun fichier de paie — il s'arrête à son NOM (`_paieSpur.js`) ;
// l'ancien (`reinheit`) ouvrait chaque fichier atteint, lohn* compris, et ne résolvait pas « x.jsx » sans extension.
// (2) les .jsx/.tsx de src/modules/v2/** sont contrôlés aussi. Les .js : règle dure, comme avant. Les .jsx : CLIQUET —
// la liste ROUGE_JSX_19_12 (relevé sur e19e77461b) ne peut que RÉTRÉCIR : un .jsx neuf qui atteint la paie est rouge ;
// un .jsx de la liste qui n'y arrive plus est rouge aussi, pour qu'on le retire de la liste (et qu'il ne revienne pas).
import { describe, it, expect } from "vitest";
import { readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { paieSpur } from "./_paieSpur.js";

const V2 = resolve(__dirname, "..");
const alle = (d, re) => readdirSync(d).flatMap((n) => {
  const p = join(d, n);
  if (statSync(p).isDirectory()) return n === "__tests__" ? [] : alle(p, re);
  return re.test(n) ? [p] : [];
});
const kette = (s) => s.kette.map((x) => x.slice(resolve(V2, "../../..").length + 1)).join(" → ");

describe("V2 sans paie, même transitivement", () => {
  for (const f of alle(V2, /\.m?js$/)) {
    it(f.slice(V2.length + 1), () => {
      const s = paieSpur(f);
      expect(s.paie.length ? kette(s) : "").toBe("");
    });
  }
});

// A61 — relevé du 19.12 (e19e77461b) : chaque entrée a son premier maillon dans docs/plan-1217/audit/A61-KEINE-PAIE-JSX.md.
const ROUGE_JSX_19_12 = [
  "anschluss/EchtAnsicht.jsx",
  "anschluss/Fortschritt.jsx",
  "anschluss/QuellenBand.jsx",
  "anschluss/SignalMarken.jsx",
  "ansicht/Teile.jsx",
  "ansicht/V2Dossier.jsx",
  "ansicht/V2Krise.jsx",
  "ansicht/V2LageKopf.jsx",
  "ansicht/V2Selbst.jsx",
  "ansicht/V2Vergleich.jsx",
  "ansicht/V2WochenplanBand.jsx",
  "ansicht/ausfuehrung/V2Ausfuehrung.jsx",
  "ansicht/bedingungen/BedingungenLibell.jsx",
  "ansicht/choix/Choix.jsx",
  "ansicht/entscheidung/EntscheidungAnlegen.jsx",
  "ansicht/ergebnis/V2Ergebniskontrolle.jsx",
  "ansicht/ergebnis/ergebnisHost.jsx",
  "ansicht/inverse/StrategieGF.jsx",
  "ansicht/karte/ListeKarte.jsx",
  "ansicht/krise/Krise1640.jsx",
  "ansicht/krise/KriseBelastung.jsx",
  "ansicht/krise/KriseChronik.jsx",
  "ansicht/lage/V2LageVoll.jsx",
  "ansicht/libellen/LibellZeile.jsx",
  "ansicht/libellen/PlanAbdeckung.jsx",
  "ansicht/mz/V2MeinZwilling.jsx",
  "ansicht/mz/host.jsx",
  "ansicht/nutzen/V2Nutzen.jsx",
  "ansicht/pilot/V2Pilot.jsx",
  "ansicht/pilot/pilotHost.jsx",
  "ansicht/planHost.jsx",
  "ansicht/ressourcen/V2Nachweis.jsx",
  "ansicht/ressourcen/nachweisHost.jsx",
  "ansicht/selbst/SelbstFaelle.jsx",
  "ansicht/stadt/V2StadtSchicht.jsx",
  "ansicht/stadt/stadtHost.jsx",
  "ansicht/stammqualitaet/V2StammQualitaet.jsx",
  "ansicht/stammqualitaet/stammHost.jsx",
  "ansicht/tafel/V2Tafel.jsx",
  "ansicht/tafel/tafelHost.jsx",
  "ansicht/terrain/V2TerrainLeitung.jsx",
  "ansicht/terrain/V2TerrainMa.jsx",
  "ansicht/tranchevgl/TrancheVergleich.jsx",
  "ansicht/ueberwachung/V2Ueberwachung.jsx",
  "ansicht/warum/DossierWarum.jsx",
  "ansicht/zeit/V2ZeitBand.jsx",
  "ansicht/zweiter/V2Zweiter.jsx",
  "ansicht/zwilling/BueroEcht.jsx",
  "ansicht/zwilling/V2Zwilling.jsx",
  "ansicht/zwilling/kriseFinition.jsx",
];

describe("V2 sans paie, même transitivement — .jsx/.tsx (A61, cliquet)", () => {
  for (const f of alle(V2, /\.(jsx|tsx)$/)) {
    const k = f.slice(V2.length + 1);
    it(k, () => {
      const s = paieSpur(f);
      if (ROUGE_JSX_19_12.includes(k)) expect(s.paie.length, `${k} n'atteint plus la paie : retire-le de ROUGE_JSX_19_12`).toBeGreaterThan(0);
      else expect(s.paie.length ? kette(s) : "").toBe("");
    });
  }
  it("la liste ne nomme que des fichiers qui existent", () => {
    const da = new Set(alle(V2, /\.(jsx|tsx)$/).map((f) => f.slice(V2.length + 1)));
    expect(ROUGE_JSX_19_12.filter((k) => !da.has(k))).toEqual([]);
  });
});
