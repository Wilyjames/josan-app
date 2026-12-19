// ============================================================
//  RACCORD A44 (19.12.2026) — garde client du retour réservé (scan 403 du compte 2, 258c99bea4 : reservieren / abschliessen
//  refusés « sans profil » et « MA »). Sous fix:vernetzung_rueckgaengig_1218 AN : un compte connu sans profil de bureau
//  n'appelle pas le serveur et reçoit grund « kein_recht » (V2Ausfuehrung : message allemand, sans code). Un 42501 du serveur
//  donne le même grund. Clé AUS : comme hier (aucun changement). Données inventées ; aucune paie.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { akteurLeserSetzen } from "../../lib/akteurKarte.js";
import { rueckgaengigMachen } from "../../lib/vernetzung/ausfuehren.js";
import { gesteRegistrieren, _bancGestenLeeren } from "../../lib/vernetzung/gesten.js";
import { RUECK_BUERO_PROFILE, NUR_BUERO, rueckVerweigert } from "../../lib/zweiTabs1218/rueckRecht.js";
import { BUERO_PROFILE } from "../../modules/zwillingRegler/stand.js";

const karte = (o) => schalterLeserSetzen(() => o);
const akteur = (a) => akteurLeserSetzen(() => a);
afterEach(() => { schalterLeserSetzen(null); akteurLeserSetzen(null); _bancGestenLeeren(); });

const BASIS = { "concept:vernetzung_1217": "an", "vernetzung:ausfuehrer_1217": "an" };
const AN = { ...BASIS, "fix:vernetzung_rueckgaengig_1218": "an" };
const AUFTRAG = { id: "a-1", geste: "banc.a44", status: "ausgefuehrt", entwurf: {}, ergebnis: {} };
const aufbau = ({ reservieren = { status: "rueckgaengig_laeuft" } } = {}) => {
  const spur = [];
  gesteRegistrieren({ id: "banc.a44", text: "Banc A44", entwurf: () => ({}), ausfuehren: async () => ({}), rueckgaengig: async () => { spur.push("geste"); } });
  const porten = {
    rueckgaengig: async () => { spur.push("rueckgaengig"); return { status: "rueckgaengig" }; },
    rueckReservieren: async () => { spur.push("reservieren"); return reservieren; },
    rueckAbschliessen: async (a) => { spur.push("abschliessen"); return { status: a.p_ok ? "rueckgaengig" : "ausgefuehrt" }; },
  };
  return { spur, porten };
};

describe("A44 · la liste du client = la liste du serveur", () => {
  it("RUECK_BUERO_PROFILE = BUERO_PROFILE (zwillingRegler/stand.js) = public.zwilling_buero_profile()", () => {
    expect([...RUECK_BUERO_PROFILE]).toEqual([...BUERO_PROFILE]);
    const sql = readFileSync("supabase/migrations/20261213030000_zwilling_katalog_verteilung.sql", "utf8");
    const m = /function public\.zwilling_buero_profile\(\)[\s\S]*?array\[([\s\S]*?)\]::text\[\]/.exec(sql);
    expect(m && m[1].match(/'([a-z]+)'/g).map((x) => x.slice(1, -1))).toEqual([...RUECK_BUERO_PROFILE]);
  });
  it("rueckVerweigert : MA et compte hors bureau refusés ; bureau, acteur inconnu, profil inconnu laissés au serveur", () => {
    expect(rueckVerweigert({ maId: "m-1" })).toBe(true);
    expect(rueckVerweigert({ drole: "gast" })).toBe(true);
    expect(rueckVerweigert({ drole: "chefin" })).toBe(false);
    expect(rueckVerweigert({ drole: "gast", droles: ["qm"] })).toBe(false);
    expect(rueckVerweigert(null)).toBe(false);
    expect(rueckVerweigert({})).toBe(false);
  });
});

describe("A44 · rueckgaengigMachen sous la clé", () => {
  it("clé AN, compte Mitarbeiter : aucun appel serveur, aucun geste, grund « kein_recht »", async () => {
    karte(AN); akteur({ maId: "m-1" });
    const { spur, porten } = aufbau();
    expect(await rueckgaengigMachen(AUFTRAG, {}, porten)).toEqual({ lief: false, grund: "kein_recht" });
    expect(spur).toEqual([]);
  });
  it("clé AN, compte sans profil de bureau : idem", async () => {
    karte(AN); akteur({ drole: "gast" });
    const { spur, porten } = aufbau();
    expect(await rueckgaengigMachen(AUFTRAG, {}, porten)).toEqual({ lief: false, grund: "kein_recht" });
    expect(spur).toEqual([]);
  });
  it("clé AN, compte de bureau : réserver, défaire, conclure (inchangé)", async () => {
    karte(AN); akteur({ drole: "einsatzleiter" });
    const { spur, porten } = aufbau();
    expect(await rueckgaengigMachen(AUFTRAG, {}, porten)).toEqual({ lief: true, status: "rueckgaengig" });
    expect(spur).toEqual(["reservieren", "geste", "abschliessen"]);
  });
  it("clé AN, acteur inconnu et refus 42501 du serveur : grund « kein_recht », aucun geste", async () => {
    karte(AN); akteur(null);
    const { spur, porten } = aufbau({ reservieren: { fehler: true, code: "42501" } });
    expect(await rueckgaengigMachen(AUFTRAG, {}, porten)).toEqual({ lief: false, grund: "kein_recht", code: "42501" });
    expect(spur).toEqual(["reservieren"]);
  });
  it("clé AN, autre refus (22023) : toujours « vergeben » (C1 inchangé)", async () => {
    karte(AN); akteur({ drole: "chefin" });
    const { porten } = aufbau({ reservieren: { fehler: true, code: "22023" } });
    expect(await rueckgaengigMachen(AUFTRAG, {}, porten)).toEqual({ lief: false, grund: "vergeben", code: "22023" });
  });
  it("clé AUS, compte Mitarbeiter : comme hier (geste puis zwilling_auftrag_rueckgaengig ; le serveur juge)", async () => {
    karte(BASIS); akteur({ maId: "m-1" });
    const { spur, porten } = aufbau();
    expect(await rueckgaengigMachen(AUFTRAG, {}, porten)).toEqual({ lief: true, status: "rueckgaengig" });
    expect(spur).toEqual(["geste", "rueckgaengig"]);
  });
});

describe("A44 · le message", () => {
  it("allemand, sans code brut ; V2Ausfuehrung le montre pour « kein_recht »", () => {
    expect(NUR_BUERO).toMatch(/Büro/);
    expect(NUR_BUERO).not.toMatch(/\d|42501|kein_recht|rpc|zwilling_/i);
    const q = readFileSync("src/modules/v2/ansicht/ausfuehrung/V2Ausfuehrung.jsx", "utf8");
    expect(q).toMatch(/r\.grund === "kein_recht" \? NUR_BUERO/);
  });
});
