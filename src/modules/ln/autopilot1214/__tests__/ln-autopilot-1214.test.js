// Z1 / AUTO-LN (14.12.2026) — règles, passage et inventaire du LN-Autopilot (pur). DONNÉES FICTIVES.
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { lnAutopilotPlanen, boxBrauchtErstanforderung, anfrageErinnerungRang, ART, schluesselSauber, MAX_MAHNUNGEN, restText } from "../regeln.js";
import { lnAutopilotLauf, MAX_JE_LAUF } from "../lauf.js";
import { lnAutopilotAn, lnAutopilotSetzen, LN_AUTOPILOT_SCHALTER, AUTOPILOT_MASTER_SCHALTER } from "../schalter.js";
import { LN_AUTOPILOT_INVENTAR } from "../inventar.js";

const JETZT = new Date("2026-12-14T10:00:00+01:00");
const tag = (iso) => { const [y, m, d] = iso.split("-").map(Number); return new Date(y, m - 1, d); };   // date locale du plan (dayDate)
const box = (key, bis, extra = {}) => ({ key, bi: 0, title: "Ort Gamma", needsLn: true, zaehlt: true, bisD: tag(bis), tage: [{ lnStatus: "" }], ...extra });
const anfrage = (id, key, { mahnungen = 0, createdAt = "2026-12-10T08:00:00Z", letzteMahnung, status = "offen" } = {}) =>
  ({ id, key, titel: "Ort Gamma", status, mahnungen, createdAt, letzteMahnung });

afterEach(() => lnAutopilotSetzen(null));

describe("clés", () => {
  it("les deux noms ; défaut AUS", () => {
    expect([LN_AUTOPILOT_SCHALTER, AUTOPILOT_MASTER_SCHALTER]).toEqual(["autopilot:ln_1214", "zwilling:autopilot_1214"]);
    expect(lnAutopilotAn()).toBe(false);
  });
});

describe("① première demande (réversible, tout de suite)", () => {
  it("Leistungszeitraum fini, LN dû, rien déposé, pas de demande → oui ; en cours, déposé, demande ouverte → non", () => {
    expect(boxBrauchtErstanforderung(box("w|0", "2026-12-12"), [], JETZT)).toBe(true);
    expect(boxBrauchtErstanforderung(box("w|0", "2026-12-14"), [], JETZT)).toBe(false);
    expect(boxBrauchtErstanforderung(box("w|0", "2026-12-12", { tage: [{ lnStatus: "eingereicht" }] }), [], JETZT)).toBe(false);
    expect(boxBrauchtErstanforderung(box("w|0", "2026-12-12", { needsLn: false }), [], JETZT)).toBe(false);
    expect(boxBrauchtErstanforderung(box("w|0", "2026-12-12"), [anfrage("a1", "w|0")], JETZT)).toBe(false);
  });
});

describe("② relance (irréversible, après le délai)", () => {
  it("3 jours sans LN depuis la demande → rang 1 ; depuis la dernière relance ; au plus 3 ; servie → 0", () => {
    expect(anfrageErinnerungRang(anfrage("a", "k", { createdAt: "2026-12-12T08:00:00Z" }), JETZT)).toBe(0);
    expect(anfrageErinnerungRang(anfrage("a", "k"), JETZT)).toBe(1);
    expect(anfrageErinnerungRang(anfrage("a", "k", { mahnungen: 1, letzteMahnung: "2026-12-13T08:00:00Z" }), JETZT)).toBe(0);
    expect(anfrageErinnerungRang(anfrage("a", "k", { mahnungen: 2, letzteMahnung: "2026-12-10T08:00:00Z" }), JETZT)).toBe(3);
    expect(anfrageErinnerungRang(anfrage("a", "k", { mahnungen: MAX_MAHNUNGEN }), JETZT)).toBe(0);
    expect(anfrageErinnerungRang(anfrage("a", "k"), JETZT, () => false)).toBe(0);
  });
  it("planen : clés déterministes et sûres pour le serveur ; entfallen quand la demande est servie", () => {
    const p = lnAutopilotPlanen({ boxen: [box("14.12-20.12.26|0", "2026-12-12")], anfragen: [anfrage("a 1", "x|1")], jetzt: JETZT,
      offen: [{ id: 7, stand: "vorgemerkt", art: ART.erinnern, daten: { anfrage: "weg" } }] });
    expect(p.neu.map((n) => [n.art, n.schluessel])).toEqual([[ART.erst, "erst:14.12-20.12.26|0"], [ART.erinnern, "erinnern:a_1:1"]]);
    for (const n of p.neu) expect(n.schluessel).toMatch(/^[A-Za-z0-9_.:|-]{1,200}$/);
    expect(p.entfallen).toEqual([{ id: 7, grund: "Leistungsnachweis eingegangen oder Anforderung geschlossen" }]);
    expect(schluesselSauber("ä ö/ü")).toBe("_____");
  });
});

function registerSim({ faelligSofort = true } = {}) {
  const zeilen = new Map(); let id = 0; const log = [];
  const sicht = (v) => ({ ...v, faellig: v.stand === "vorgemerkt" && (v.sofort ? faelligSofort : false) });
  return {
    log, zeilen,
    async heute() {
      const alle = [...zeilen.values()].map(sicht);
      return { erledigt_heute: alle.filter((v) => v.stand === "ausgefuehrt").length,
        einspruch_offen: alle.filter((v) => v.stand === "vorgemerkt" && !v.faellig), faellig: alle.filter((v) => v.faellig) };
    },
    async vormerken(n) {
      const k = `${n.art}|${n.schluessel}`;
      if (zeilen.has(k)) return { ...sicht(zeilen.get(k)), neu: false };
      const v = { id: ++id, art: n.art, schluessel: n.schluessel, titel: n.titel, daten: n.daten, stand: "vorgemerkt", sofort: n.art === ART.erst };
      zeilen.set(k, v); log.push(["vormerken", n.art]); return { ...sicht(v), neu: true };
    },
    async ausgefuehrt(i) { for (const v of zeilen.values()) if (v.id === i) { v.stand = "ausgefuehrt"; log.push(["ausgefuehrt", v.art]); return { ok: true }; } return { ok: false }; },
    async entfallen(i) { for (const v of zeilen.values()) if (v.id === i) { v.stand = "entfallen"; return { ok: true }; } return { ok: false }; },
  };
}

describe("③ le passage", () => {
  it("première demande : vormerkt et exécutée par la porte du bouton dans le même passage ; rejouer = rien de plus", async () => {
    const reg = registerSim(); const gerufen = [];
    const b = box("w|0", "2026-12-12");
    const anfordern = async (x) => { gerufen.push(x.key); return { id: "neu", mahnungen: 0 }; };
    const r1 = await lnAutopilotLauf({ boxen: [b], anfragen: [], register: reg, anfordern, jetzt: JETZT });
    expect(r1).toMatchObject({ vorgemerkt: 1, ausgefuehrt: 1, fehler: 0 });
    expect(r1.heute.erledigt_heute).toBe(1);
    const r2 = await lnAutopilotLauf({ boxen: [b], anfragen: [], register: reg, anfordern, jetzt: JETZT });
    expect(r2).toMatchObject({ vorgemerkt: 0, ausgefuehrt: 0 });
    expect(gerufen).toEqual(["w|0"]);
  });
  it("relance : vormerkt, PAS exécutée pendant le délai (la porte n'est pas appelée)", async () => {
    const reg = registerSim(); const gerufen = [];
    const r = await lnAutopilotLauf({ boxen: [box("k", "2026-12-12")], anfragen: [anfrage("a", "k")], register: reg,
      anfordern: async (x) => { gerufen.push(x.key); return { mahnungen: 1 }; }, jetzt: JETZT });
    expect(r).toMatchObject({ vorgemerkt: 1, ausgefuehrt: 0 });
    expect(gerufen).toEqual([]);
    expect(r.heute.einspruch_offen.map((v) => v.art)).toEqual([ART.erinnern]);
  });
  it("une porte refusée (droit, réseau) : comptée, rien marqué exécuté ; une erreur du registre ne jette jamais", async () => {
    const reg = registerSim();
    const r = await lnAutopilotLauf({ boxen: [box("w|0", "2026-12-12")], register: reg, anfordern: async () => null, jetzt: JETZT });
    expect(r).toMatchObject({ ausgefuehrt: 0, fehler: 1 });
    const kaputt = { heute: async () => { throw new Error("netz"); } };
    expect(await lnAutopilotLauf({ register: kaputt, anfordern: async () => null })).toMatchObject({ fehler: 1 });
  });
  it(`plafond : au plus ${MAX_JE_LAUF} actions par passage`, async () => {
    const reg = registerSim(); let n = 0;
    const boxen = Array.from({ length: 40 }, (_, i) => box(`w|${i}`, "2026-12-12"));
    await lnAutopilotLauf({ boxen, register: reg, anfordern: async () => { n++; return { mahnungen: 0 }; }, jetzt: JETZT });
    expect(reg.log.filter(([w]) => w === "vormerken").length + n).toBeLessThanOrEqual(MAX_JE_LAUF * 2);
    expect(reg.log.filter(([w]) => w === "vormerken").length).toBeLessThanOrEqual(MAX_JE_LAUF);
  });
});

describe("④ carte et inventaire", () => {
  it("durées en « Std. » / « Min. », jamais un horodatage brut", () => {
    const t0 = Date.parse("2026-12-14T10:00:00Z");
    expect(restText("2026-12-15T10:00:00Z", t0)).toBe("in 24 Std.");
    expect(restText("2026-12-14T10:40:00Z", t0)).toBe("in 40 Min.");
    expect(restText("kaputt", t0)).toBe("");
  });
  it("inventaire : chaque ligne d'action/décision du catalogue « leistung » (ln, projekte) est classée ; rien de paie automatique ; eig=true jamais automatique", () => {
    const kat = JSON.parse(fs.readFileSync(path.join(process.cwd(), "docs/ZWILLING-1213/KATALOG-1213.json"), "utf8"));
    const soll = kat.filter((x) => x.d === "leistung" && ["aktion", "entscheidung"].includes(x.art) && ["ln", "projekte"].includes(x.m));
    const ist = new Map(LN_AUTOPILOT_INVENTAR.map((z) => [z.id, z]));
    for (const k of soll) expect(ist.has(k.id), `${k.id} ${k.e}`).toBe(true);
    for (const z of LN_AUTOPILOT_INVENTAR) {
      expect(["automatisch", "geplant", "mensch"]).toContain(z.wird);
      if (z.wird !== "mensch") expect(/lohn|stundenzettel|abwesen/i.test(`${z.ort} ${z.was}`)).toBe(false);
      const k = kat.find((x) => x.id === z.id);
      if (k && k.eig) expect(z.wird).toBe("mensch");
      expect(String(z.warum || "").length).toBeGreaterThan(5);
    }
    expect(LN_AUTOPILOT_INVENTAR.filter((z) => z.wird === "automatisch").map((z) => z.id).sort()).toEqual(["790a060994", "ba5bb34441", "ad821d01a3"].sort());   // lot 2 : + Sakra anschreiben (même porte que ba5bb34441)
    // décision de la propriétaire (14.12, via DOK) : RIEN d'automatique ni de prévu dans Projekte (Nachträge, LV, Abrufe, LN-Versand, Doku…)
    for (const z of LN_AUTOPILOT_INVENTAR) if (/^Projekt/.test(z.ort)) expect(z.wird, `${z.id} ${z.ort}`).toBe("mensch");
  });
});
