// A63 (DOSSIER, 19.12.2026) — F50 `nichtBuero` reprend la règle `zwillingBuero` sous fix:v2_dossier_garde_1219.
// Clé AUS (ou pas de liste injectée) : F50 telle quelle, cas par cas. Clé AN + liste : même verdict que zwillingBuero
// (freigabe1216.js) sur la matrice des acteurs. speicher.js reste pur (aucun import de zwillingRegler).
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { nichtBuero, bueroRegel, dossierLesen, dossierSpeichern, GARDE_SCHALTER, SPEICHER_SCHALTER } from "../speicher.js";
import { zwillingBuero, _freigabeLeserSetzen } from "../../../zwillingRegler/freigabe1216.js";
import { BUERO_PROFILE } from "../../../zwillingRegler/stand.js";

const karteAus = (k) => k === SPEICHER_SCHALTER;
const karteAn = (k) => k === SPEICHER_SCHALTER || k === GARDE_SCHALTER;

// La règle F50 d'avant A63, recopiée : clé AUS = ce verdict, à l'identique.
const f50 = (a) => {
  if (a == null) return false;
  const x = typeof a === "string" ? { drole: a } : a;
  const l = Array.isArray(x.droles) && x.droles.length ? x.droles : [x.drole];
  return !l.map((d) => (d == null ? "" : String(d)).trim()).some((d) => d !== "" && d !== "mitarbeiter");
};

const MATRIX = [
  { drole: "chefin" }, { drole: "mitarbeiter" }, { drole: "sakra" }, { drole: "x" }, { drole: "" },
  { drole: "chefin", droles: ["chefin", "qm"] },
  { drole: "mitarbeiter", droles: ["chefin"] },
  { drole: "chefin", droles: ["mitarbeiter"] },   // le cas incohérent (drole ∉ droles), noté dans la fiche
  { drole: "sakra", droles: ["sakra"] }, { drole: "qm", droles: [] },
  { rolle: "mitarbeiter", drole: "chefin" },
  ...BUERO_PROFILE.map((p) => ({ drole: p })),
];

afterEach(() => _freigabeLeserSetzen(null));

describe("A63 — nichtBuero", () => {
  it("clé AUS : le verdict F50 d'avant, acteur par acteur (même avec la liste injectée)", () => {
    for (const a of [...MATRIX, null, "chefin", "mitarbeiter"]) {
      expect(nichtBuero(a, { karte: karteAus, bueroProfile: BUERO_PROFILE }), JSON.stringify(a)).toBe(f50(a));
      expect(nichtBuero(a), JSON.stringify(a)).toBe(f50(a));
    }
  });
  it("clé AN sans liste (ou liste vide) : F50 telle quelle", () => {
    for (const a of MATRIX) {
      expect(nichtBuero(a, { karte: karteAn }), JSON.stringify(a)).toBe(f50(a));
      expect(nichtBuero(a, { karte: karteAn, bueroProfile: [] }), JSON.stringify(a)).toBe(f50(a));
    }
  });
  it("clé AN + liste : exactement zwillingBuero (seul true laisse appeler)", () => {
    for (const a of MATRIX) {
      _freigabeLeserSetzen(() => a);
      expect(nichtBuero(a, { karte: karteAn, bueroProfile: BUERO_PROFILE }), JSON.stringify(a)).toBe(zwillingBuero() !== true);
      expect(bueroRegel(a, BUERO_PROFILE), JSON.stringify(a)).toBe(zwillingBuero());
    }
  });
  it("clé AN : pas d'acteur → rien n'est jugé ici (le serveur juge), comme F50", () => {
    expect(nichtBuero(null, { karte: karteAn, bueroProfile: BUERO_PROFILE })).toBe(false);
  });
  it("les écarts voulus avec F50, sous clé AN", () => {
    const an = (a) => nichtBuero(a, { karte: karteAn, bueroProfile: BUERO_PROFILE });
    expect(an({ drole: "sakra" })).toBe(true);                                   // F50 laissait passer → 42501 au serveur
    expect(an({ drole: "x" })).toBe(true);
    expect(an({ drole: "mitarbeiter", droles: ["chefin"] })).toBe(true);        // session MA (C2b)
    expect(an({ drole: "chefin", droles: ["mitarbeiter"] })).toBe(false);       // incohérent : F50 refusait, le serveur accepte
    expect(f50({ drole: "chefin", droles: ["mitarbeiter"] })).toBe(true);
  });
});

describe("A63 — les appels", () => {
  const spion = () => { const calls = []; const rpc = async (n, a) => { calls.push([n, a]); return []; }; return { calls, rpc }; };
  it("AUS : sakra appelle comme avant ; AN : sakra n'appelle plus", async () => {
    const s1 = spion();
    expect(await dossierLesen(null, { rpc: s1.rpc, karte: karteAus, akteur: { drole: "sakra" }, bueroProfile: BUERO_PROFILE })).toEqual({ lief: true, dossiers: [] });
    expect(s1.calls).toEqual([["zwilling_entscheidungen_lesen", { p_id: null }]]);
    const s2 = spion();
    expect(await dossierLesen(null, { rpc: s2.rpc, karte: karteAn, akteur: { drole: "sakra" }, bueroProfile: BUERO_PROFILE })).toEqual({ lief: true, dossiers: [], grund: "nicht_buero" });
    expect(s2.calls).toEqual([]);
    const s3 = spion();
    expect(await dossierSpeichern({}, { rpc: s3.rpc, karte: karteAn, akteur: { drole: "x" }, bueroProfile: BUERO_PROFILE })).toEqual({ lief: false, grund: "nicht_buero" });
    expect(s3.calls).toEqual([]);
  });
  it("AN : le cas incohérent appelle (le serveur l'accepte) ; AUS : refusé comme avant", async () => {
    const a = { drole: "chefin", droles: ["mitarbeiter"] };
    const s1 = spion();
    await dossierLesen(null, { rpc: s1.rpc, karte: karteAn, akteur: a, bueroProfile: BUERO_PROFILE });
    expect(s1.calls.length).toBe(1);
    const s2 = spion();
    expect((await dossierLesen(null, { rpc: s2.rpc, karte: karteAus, akteur: a, bueroProfile: BUERO_PROFILE })).grund).toBe("nicht_buero");
    expect(s2.calls).toEqual([]);
  });
});

describe("A63 — pureté et branchement", () => {
  const R = join(process.cwd(), "src/modules/v2");
  it("speicher.js n'importe que schalterKarte et akteurKarte (aucun zwillingRegler)", () => {
    const s = readFileSync(join(R, "dossier/speicher.js"), "utf8");
    expect(s.match(/from\s+"[^"]+"/g)).toEqual(['from "../../../lib/schalterKarte.js"', 'from "../../../lib/akteurKarte.js"']);
  });
  it("les deux écrans passent la liste du bureau à chaque appel gardé", () => {
    const e = readFileSync(join(R, "ansicht/entscheidung/EntscheidungAnlegen.jsx"), "utf8");
    expect(e).toMatch(/bueroProfile: BUERO_PROFILE/);
    expect((e.match(/buero: dienste\.buero, bueroProfile: dienste\.bueroProfile \}/g) || []).length).toBe(5);   // + LOT 12 (concept:v2_dossier_statistik_1220, 20.12) : bezuegeLesen, cinquième appel gardé, avec la liste du bureau
    const v = readFileSync(join(R, "ansicht/ausfuehrung/V2Ausfuehrung.jsx"), "utf8");
    expect((v.match(/buero: gardeBuero\(karte\), bueroProfile: BUERO_PROFILE \}/g) || []).length).toBe(6);   // 5e : la relecture avant d'agir (concept:v2_ausfuehrung_basis_1220, basis1220.js), gardée de même ; 6e : la lecture du journal du cycle (lot 13 n°105, concept:v2_dossier_phasen_1220), gardée de même
    expect((v.match(/buero: gardeBuero\(karte\) \}/g) || []).length).toBe(0);
  });
});
