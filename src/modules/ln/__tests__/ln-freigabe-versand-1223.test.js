// P4-LN-AUTO (23.12.2026) — avant de libérer un LN Büro, la boîte dit ce qui part, à qui et quand ; illisible = dit, jamais tu. DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import { versandAussicht, versandAussichtLesen, freigabeFragen, trouFragen } from "../freigabeVersand1223.js";

const DOK = { id: "d1", lnNummer: "F-2026-0001", vorlage: "LNW-INFRAGO", lnProjekt: "p1", zeitraum: { von: "2026-12-14", bis: "2026-12-15" }, zuErgaenzen: [] };
const jetzt = new Date("2026-12-23T10:00:00Z");   // mercredi ; prochain lundi = 28.12.
const G = { projekt_key: "*", an: ["alle@beispiel.test"], plan: {} };
const P = { projekt_key: "p1", aktiv: true, an: ["bau@beispiel.test"], cc: ["kopie@beispiel.test"], plan: {} };
const lies = (o) => versandAussicht({ dokument: DOK, projektId: "p1", mailAn: true, jetzt, ...o });
const codes = (z) => z.map((x) => x.code);
const wert = (z, c) => (z.find((x) => x.code === c) || {}).wert;

describe("versandAussicht", () => {
  it("quoi, à qui, quand ; sans la colonne du oui, elle avertit que l'envoi ne redemande pas", () => {
    const z = lies({ einstellungen: [G, P] });
    expect(codes(z)).toEqual(["was", "an", "termin", "von_selbst"]);
    expect(wert(z, "was")).toBe("F-2026-0001 · 14.12.2026 – 15.12.2026");
    expect(wert(z, "an")).toBe("bau@beispiel.test, kopie@beispiel.test");
    expect(wert(z, "termin")).toBe("Mo 28.12.2026, 08:00");
  });
  it("oui pas encore donné : rien ne part seul ; oui donné : averti", () => {
    expect(codes(lies({ einstellungen: [G, { ...P, bestaetigt_am: null }] }))).toEqual(["was", "an", "ja_fehlt", "termin"]);
    expect(codes(lies({ einstellungen: [G, { ...P, bestaetigt_am: "2026-12-22T08:00:00Z" }] }))).toContain("von_selbst");
    // oui « pour cette liste » : un LN libéré après n'en fait pas partie
    expect(codes(lies({ einstellungen: [G, { ...P, bestaetigt_am: "2026-12-22T08:00:00Z", bestaetigt_lns: ["d0:1"] }] }))).toEqual(["was", "an", "ja_fehlt", "termin"]);
  });
  it("sans adresse propre : les destinataires standard ; aucun : c'est dit", () => {
    expect(wert(lies({ einstellungen: [G, { ...P, an: [] }] }), "an")).toBe("alle@beispiel.test");
    expect(wert(lies({ einstellungen: [{ ...G, an: [] }, { ...P, an: [] }] }), "an")).toBe("keine Empfänger eingetragen");
  });
  it("projet inactif, en pause, mail éteint, réglages non lus : chaque cas a sa phrase", () => {
    expect(codes(lies({ einstellungen: [G] }))).toEqual(["was", "an", "inaktiv"]);
    expect(codes(lies({ einstellungen: [G, { ...P, plan: { pausiert: true } }] }))).toEqual(["was", "an", "hand"]);
    expect(codes(lies({ mailAn: false }))).toEqual(["was", "aus"]);
    expect(codes(lies({ einstellungen: null }))).toEqual(["was", "nicht_gelesen"]);
    expect(codes(lies({ einstellungen: [] }))).toEqual(["was", "nicht_gelesen"]);
  });
  it("un trou encore ouvert est nommé", () => {
    expect(wert(lies({ einstellungen: [G, P], offen: ["Bestellnummer"] }), "offen")).toBe("Bestellnummer");
  });
});

describe("la question", () => {
  it("lecture tombée : la boîte s'ouvre quand même et le dit ; non = false", async () => {
    const z = await versandAussichtLesen(DOK, "p1", { mailAn: true, laden: async () => { throw new Error("x"); }, jetzt });
    expect(codes(z)).toEqual(["was", "nicht_gelesen"]);
    let boite = null;
    const nein = await freigabeFragen(DOK, "p1", { mailAn: true, laden: async () => ({ einstellungen: [G, P] }), jetzt, fragen: async (o) => { boite = o; return false; } });
    expect(nein).toBe(false);
    expect(boite.details).toContain("bau@beispiel.test");
    expect(boite.details).toContain("Mo 28.12.2026, 08:00");
    expect(await freigabeFragen(DOK, "p1", { mailAn: false, fragen: async () => true })).toBe(true);
  });
  it("un trou : sans motif ou annulé, rien ; avec motif, le motif", async () => {
    const p = { feld: "x", label: "Bestellnummer" };
    let o = null;
    expect(await trouFragen(p, { fragen: async (x) => { o = x; return { ok: true, text: " kommt nach " }; } })).toBe("kommt nach");
    expect(o.titel).toContain("Bestellnummer");
    expect(o.eingabe.pflicht).toBe(true);
    expect(await trouFragen(p, { fragen: async () => ({ ok: true, text: " " }) })).toBe("");
    expect(await trouFragen(p, { fragen: async () => ({ ok: false, text: "x" }) })).toBe("");
  });
});
