// ============================================================
//  I146c (compte 2, 19.12.2026) — fix:datum_anzeige_1219 (AUS) : V2Tafel « Stand » et PilotBranche « Gemessen an » en
//  TT.MM.JJJJ (règle d'écran n° 4 du Chef, zeit/anzeigeDatum.js d'I158). Fiche : docs/schalter/fix-datum-anzeige-1219.md.
//  ① AUS (absente, « aus », « AN », « », « true ») : datumAnzeige rend la MÊME référence ; l'écran garde la date brute.
//  ② AN : « Stand: 18.12.2026 », « Stand abc1234, 18.12.2026 » ; aucune date AAAA-MM-JJ ; instant UTC → heure de Berlin.
//  ③ contre-épreuve : la même scène, clé AUS, porte encore la date ISO (l'assertion ② y serait rouge).
//  ④ sources : pas de lookbehind, pas de px ; une ligne d'import complétée par écran, aucune ligne ajoutée.
//  TZ=UTC et TZ=Europe/Berlin. Données INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { datumAnzeige, DATUM_ANZEIGE_SCHALTER as K } from "../../ansicht/datumAnzeige.js";
import { tafelBild } from "../../ansicht/tafel/tafelWelt.js";
import { TafelAnsicht } from "../../ansicht/tafel/V2Tafel.jsx";
import { kopieVerdikte, KOPIE_JETZT } from "../../ansicht/lage/kopie.js";
import { PilotBrancheInhalt } from "../../ansicht/pilotbranche/PilotBranche.jsx";
import { brancheModell } from "../../pilot/branche.js";

const WURZEL = path.resolve(__dirname, "../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
afterEach(() => schalterLeserSetzen(null));
const karte = (k) => schalterLeserSetzen(() => k);
const AUS = [{}, { [K]: "aus" }, { [K]: "AN" }, { [K]: "" }, { [K]: "true" }];
const ISO = /\b\d{4}-\d\d-\d\d\b/;

const tafel = (stand) => r(h(TafelAnsicht, { bild: { ...tafelBild({ verdikte: kopieVerdikte(), kopie: true, jetzt: KOPIE_JETZT, stand, quellen: {} }), stand } }));
const ohneKommentar = (html) => html.split("<!-- -->").join("");
const tafelStand = (html) => (ohneKommentar(html).match(/data-v2t-stand="">([^·]*)·/) || [])[1];
const QUELLEN = [{ faelle: ["R12"], stand: "gemessen", revs: ["abc1234"], daten: ["2026-12-18"], fehlt: [], rot: [], umgebung: "Kopie" },
  { faelle: ["R14"], stand: "gemessen", revs: ["def5678"], daten: ["2026-12-18 21:50 UTC"], fehlt: [], rot: [], umgebung: "Kopie" }];
const pilot = () => r(h(PilotBrancheInhalt, { m: { ...brancheModell({ karte: {}, heute: "2026-12-22", ich: { drole: "chefin", id: "k1" } }), p3Quellen: QUELLEN } }));
const gemessen = (html) => (ohneKommentar(html).match(/data-p3-quellen="">([^<]*)</) || [])[1] || "";

describe("① clé AUS : la valeur telle quelle", () => {
  for (const k of AUS) {
    it(JSON.stringify(k), () => {
      karte(k);
      const o = { x: 1 };
      expect(datumAnzeige(o)).toBe(o);
      expect(datumAnzeige("2026-12-18")).toBe("2026-12-18");
      expect(tafelStand(tafel("2026-12-18"))).toBe("Stand: 2026-12-18 ");
      expect(gemessen(pilot())).toMatch(/2026-12-18/);
    });
  }
});

describe("② clé AN : TT.MM.JJJJ", () => {
  it("V2Tafel « Stand: 18.12.2026 » ; texte déjà allemand inchangé", () => {
    karte({ [K]: "an" });
    expect(tafelStand(tafel("2026-12-18"))).toBe("Stand: 18.12.2026 ");
    expect(tafelStand(tafel("Mo 14.12.2026, 18:00"))).toBe("Stand: Mo 14.12.2026, 18:00 ");
  });
  it("PilotBranche « Gemessen an » : aucune date ISO, instant UTC → Berlin", () => {
    karte({ [K]: "an" });
    const t = gemessen(pilot());
    expect(t).not.toMatch(ISO);
    expect(t).toMatch(/Stand abc1234, 18\.12\.2026/);
    expect(t).toMatch(/18\.12\.2026, 22:50/);
  });
});

describe("③ contre-épreuve", () => {
  it("même scène, clé AUS : la date ISO est là (② y serait rouge)", () => {
    karte({});
    expect(tafelStand(tafel("2026-12-18"))).toMatch(ISO);
    expect(gemessen(pilot())).toMatch(ISO);
  });
});

describe("④ sources", () => {
  it("pas de lookbehind ni de px ; une ligne d'import complétée par écran, aucune ligne ajoutée", () => {
    for (const p of ["src/modules/v2/zeit/anzeigeDatum.js", "src/modules/v2/ansicht/datumAnzeige.js"]) { expect(lies(p)).not.toMatch(/\(\?<[=!]/); expect(lies(p)).not.toMatch(/\d+px/); }
    for (const p of ["src/modules/v2/ansicht/tafel/V2Tafel.jsx", "src/modules/v2/ansicht/pilotbranche/PilotBranche.jsx"]) {
      // I170e : V2Tafel a reçu 2 lignes légitimes APRÈS ce lot (bbe301aa81, I148l, fix:v2_tafel_quellen_frische_1219 AUS) : sa base est
      // prise là ; PilotBranche garde bb612c980c. La règle « aucune ligne ajoutée par CE lot » reste la même.
      const ref = p.endsWith("V2Tafel.jsx") ? "bbe301aa81" : "bb612c980c";
      let basis = null; try { basis = execFileSync("git", ["show", `${ref}:${p}`], { cwd: WURZEL, encoding: "utf8" }); } catch { /* clone superficiel */ }
      if (basis) expect(lies(p).split("\n").length, p).toBe(basis.split("\n").length);
      expect(lies(p)).toMatch(/import \{ datumAnzeige \} from "\.\.\/datumAnzeige\.js"/);
    }
  });
});
