// ============================================================
//  M10-A14 (04.12) lot t6b « Kanal und Ruhezeiten » — RENDU SERVEUR, VRAI React. AUS = l'app d'hier À L'OCTET : empreintes md5
//  prises sur la base ecb654f141 (prod du 04.12) AVANT tout changement du lot (fixtures/netz-signal-kanal-1204-aus.json) avec
//  les MÊMES scènes (_signal-kanal-aus-szenen.js) — Cockpit (Leitung, lu / nicht gelesen ; Einsatzleitung), onglet Abläufe —
//  sous la carte de PROD (toutes les clés du jumeau allumées) et la clé absente, « aus », « AN », « true », « ».
//  AN : hors Leitung, rien ne change ; Leitung : UNE carte repliée de plus, aucune lecture au rendu. DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { SZENEN, KARTE_PROD } from "./_signal-kanal-aus-szenen.js";
import { AB_ERSTEM_FALL, hier } from "./_abErstemFall1224.js";
import { SIGNAL_KANAL_SCHALTER } from "../zwillingSignalKanal.js";

const BASIS = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/__tests__/fixtures/netz-signal-kanal-1204-aus.json"), "utf8"));
const md5 = (s) => crypto.createHash("md5").update(s).digest("hex");
const AUS = [undefined, "aus", "AN", "true", ""];
const mit = (w) => (w === undefined ? { ...KARTE_PROD } : { ...KARTE_PROD, [SIGNAL_KANAL_SCHALTER]: w });
const EL = { drole: "einsatzleiter" };
const mitVorschlag = (n) => n === "cockpit" || n === "tab";

describe("lot t6b — AUS à l'octet", () => {
  it("la base est bien ecb654f141 et la clé est celle du serveur", () => {
    expect(BASIS.basis).toBe("ecb654f141");
    expect(SIGNAL_KANAL_SCHALTER).toBe("netz:signal_kanal_1204");
  });
  for (const w of AUS) {
    it(`clé ${JSON.stringify(w)} : Cockpit (Leitung, nicht gelesen), onglet Abläufe, Cockpit Einsatzleitung = la base`, () => {
      for (const [n, f] of Object.entries(SZENEN)) {
        const h = f(mit(w));
        const g = hier(h); for (const z of AB_ERSTEM_FALL) expect(h.includes(z), n).toBe(mitVorschlag(n));
        expect({ n, md5: md5(g), laenge: g.length }).toEqual({ n, ...BASIS.szenen[n] });
        expect(h).not.toContain('data-cockpit="signal-kanal"');
      }
      for (const n of ["cockpit", "cockpitNichtGelesen"]) expect(md5(SZENEN[n](mit(w), EL)), n).toBe(BASIS.einsatzleiter[n].md5);
    });
  }
  it("AN : hors Leitung rien ne change ; Leitung : la carte repliée de plus, rien d'autre (aucune lecture au rendu)", () => {
    for (const n of ["cockpit", "cockpitNichtGelesen"]) expect(md5(SZENEN[n](mit("an"), EL)), n).toBe(BASIS.einsatzleiter[n].md5);
    for (const n of ["cockpit", "cockpitNichtGelesen"]) {
      const h = SZENEN[n](mit("an"));
      const i = h.indexOf('<div style="display:grid;gap:var(--sp-3);min-width:0;padding:var(--sp-4);background:var(--flaeche);color:var(--tinte);border:1px solid var(--linie);border-radius:var(--r2);box-shadow:var(--sh-1);overflow-wrap:anywhere;font-family:var(--jf)" data-cockpit="signal-kanal">');
      expect(i, n).toBeGreaterThan(0);
      const ende = h.indexOf("</div>", i) + "</div>".length;
      const karte = h.slice(i, ende);
      expect(karte).toContain('aria-expanded="false"');
      expect(karte).not.toMatch(/data-kanal-(laedt|form|ergebnis|versionen)/);
      const ohne = hier(h.slice(0, i) + h.slice(ende));
      expect({ md5: md5(ohne), laenge: ohne.length }, n).toEqual(BASIS.szenen[n]);
    }
  });
});
