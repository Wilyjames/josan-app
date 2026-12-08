// ============================================================
//  M3-LN (08.12.2026) — L'import du Rechnungsausgang pour le profil lnb (étape « Ausgangsrechnungs-Tabelle pflegen » :
//  einsatz_zur_rechnung#5, nachtrag#6, storno#2), sous la clé ln:offenbach_signal_1208 (AUS = hier).
//   ① le serveur l'accorde déjà à ln_manager (= lnb) : rechnung.register.import (20260912160000) et l'écriture de
//      state:rechnreg (20261103180000) — lus dans les migrations et dans l'instantané des droits de production ;
//   ② AUS : darfImportieren("lnb") = false, le bloc se tait pour lnb (hier) ; Lohn inchangé ;
//   ③ AN : darfImportieren("lnb") = true, le bloc PEINT pour lnb ; le MA reste dehors ;
//   ④ le composant existant (lohn/components/RechnungsausgangImport.jsx), non réécrit, est monté dans LN-Management ›
//      Rechnungen, sous la clé, avec rechnreg et setRechnreg (que App.jsx passe déjà par {...props}).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { darfImportieren, lnOffenbachImportAn, LN_OFFENBACH_IMPORT_SCHALTER } from "../../lohn/rechnungsausgangImport.js";
import RechnungsausgangImport from "../../lohn/components/RechnungsausgangImport.jsx";

const lies = (f) => fs.readFileSync(path.resolve(process.cwd(), f), "utf8");
const reg = { stand: "2026-12-01T08:00:00.000Z", rows: [{ nr: "RE-1", anr: "A-1", eingNetto: 100 }, { nr: "RE-2", anr: "A-2", eingNetto: 50 }] };
const block = (drole) => renderToStaticMarkup(createElement(RechnungsausgangImport, { drole, rechnreg: reg, setRechnreg: () => {}, data: { weeks: [] }, toast: () => {} }));
const an = () => schalterLeserSetzen(() => ({ [LN_OFFENBACH_IMPORT_SCHALTER]: "an" }));
afterEach(() => schalterLeserSetzen(null));

describe("① le serveur l'accorde déjà à ln_manager", () => {
  it("rechnung.register.import : semé à ln_manager (20260912160000) et présent dans les droits de production", () => {
    expect(lies("supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql")).toMatch(/\('ln_manager',\s+'rechnung\.register\.import'\)/);
    const prod = JSON.parse(lies("supabase/baseline/rollenrechte-produktion.json"));
    expect(prod.zeilen).toContainEqual(["ln_manager", "rechnung.register.import"]);
    expect(lies("src/lib/rechteSpeicher.js")).toMatch(/ln_manager: "lnb"/);
  });
  it("state:rechnreg s'écrit avec rechnung.register.import (20261103180000)", () => {
    expect(lies("supabase/migrations/20261103180000_s1_lesen_schreiben_schliessen.sql")).toMatch(/\('state:rechnreg',\s+'[^']*rechnung\.register\.import/);
  });
});

describe("② AUS : hier", () => {
  for (const karte of [null, {}, { [LN_OFFENBACH_IMPORT_SCHALTER]: "AN" }, { [LN_OFFENBACH_IMPORT_SCHALTER]: "aus" }]) {
    it(`carte ${JSON.stringify(karte)} : lnb sans le bloc ; Lohn le garde ; le MA dehors`, () => {
      schalterLeserSetzen(karte ? () => karte : null);
      expect(lnOffenbachImportAn()).toBe(false);
      expect(darfImportieren("lnb")).toBe(false);
      expect(block("lnb")).toBe("");
      expect(darfImportieren("lohn")).toBe(true);
      expect(darfImportieren("mitarbeiter")).toBe(false);
    });
  }
});

describe("③ AN", () => {
  it("lnb voit le bloc (état du registre, bouton) ; Lohn inchangé ; le MA reste dehors", () => {
    an();
    expect(lnOffenbachImportAn()).toBe(true);
    expect(darfImportieren("lnb")).toBe(true);
    const html = block("lnb");
    expect(html).toMatch(/Rechnungsausgang/);
    expect(html).toMatch(/2 Rechnungen/);
    expect(html).toMatch(/type="file"/);
    expect(darfImportieren("lohn")).toBe(true);
    expect(darfImportieren("mitarbeiter")).toBe(false);
    expect(block("mitarbeiter")).toBe("");
  });
  it("un lecteur qui lève = AUS", () => {
    schalterLeserSetzen(() => { throw new Error("x"); });
    expect(lnOffenbachImportAn()).toBe(false);
    expect(darfImportieren("lnb")).toBe(false);
  });
});

describe("④ monté dans LN-Management › Rechnungen, sous la clé", () => {
  it("LnManagementView monte le composant existant avec rechnreg / setRechnreg ; App.jsx lui passe {...props}", () => {
    const v = lies("src/modules/ln/components/LnManagementView.jsx");
    expect(v).toMatch(/import RechnungsausgangImport from "\.\.\/\.\.\/lohn\/components\/RechnungsausgangImport\.jsx";/);
    expect(v).toMatch(/\{seg === "rechnung" && lnOffenbachImportAn\(\) && <RechnungsausgangImport drole=\{drole\} rechnreg=\{rechnreg\} setRechnreg=\{props\.setRechnreg\} data=\{data\} toast=\{toast\} \/>\}/);
    const app = lies("src/legacy/App.jsx");
    expect(app).toMatch(/view==="ln"&&<LnManagementView \{\.\.\.props\}/);
    expect(app).toMatch(/qualis,setQualis,rechnreg,setRechnreg,/);
  });
  it("le composant n'est pas réécrit : sa garde reste darfImportieren", () => {
    expect(lies("src/modules/lohn/components/RechnungsausgangImport.jsx")).toMatch(/if \(!setRechnreg \|\| !darfImportieren\(drole\)\) return null;/);
  });
});
