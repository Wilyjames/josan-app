// RECHTE-1223 — « tief / einfach », wer im Planspiel einstellt, und der Schirm « Wer darf was? ». DONNÉES INVENTÉES, aucun réseau.
import { describe, it, expect, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";   // pas de jsdom ici : les gestes se jouent dans scripts/c2-rollen16/freigabe-wirklich.mjs
import { readFileSync } from "node:fs"; import path from "node:path";
import { schalterLeserSetzen, readFromKarte } from "../../../../lib/schalterKarte.js";
import { ARTEN } from "../../../planspiel1215/host/plan1222/regler/_vertrag.js";
import { reglerKatalog, reglerNach } from "../../../planspiel1215/host/plan1222/regler/index.js";
import { probeQuellen, RECHTE_ALLE } from "../../../planspiel1215/host/plan1222/regler/_probe.js";
import { darfRegeln, neinSatz } from "../../../planspiel1215/gesten/rechte.js";
import { rechteAus } from "../../../planspiel1215/host/quellen.js";
import { rechteKatalog, nurAdministrator, serverGeprueft } from "../../../../lib/rechteKatalog.js";
import { tiefeVon, darfEinstellen, TIEFE_SATZ, RECHTE_1223 } from "../../regeln/tiefe.js";
import { umlegen, unterschied, zurueckMoeglich, wann, freigabeLesen, freigabeSetzen } from "../porten.js";
import { freigabeMenue, freigabeNav, FREIGABE_ANSICHT } from "../schalter.js";
import PlanspielFreigabe from "../PlanspielFreigabe.jsx";

const alt = readFromKarte();
const schalter = (an) => schalterLeserSetzen(() => (an ? { [RECHTE_1223]: "an" } : {}));
afterEach(() => { schalterLeserSetzen(() => alt); });
const NEU = ["planspiel.lesen", "planspiel.simulieren", "planspiel.einstellen", "planspiel.tief"];

describe("tief oder einfach", () => {
  it("jede Sorte des Katalogs ist eingeteilt, jede Einstellung hat eine Antwort", () => {
    const k = reglerKatalog({ quellen: probeQuellen(), profil: "chefin", rechte: RECHTE_ALLE }), z = { tief: 0, einfach: 0 };
    const tief = new Set(["soll", "profilziel", "selbst", "autonomie", "ablauf", "schwelle", "netz"]);
    expect(Object.keys(ARTEN).sort()).toEqual([...tief, "frist", "vertretung", "traeger", "verteilung", "betriebswert"].sort());
    for (const r of [...k.regler, reglerNach(k, "verteilung.z1"), reglerNach(k, "autonomie.z1")]) { const t = tiefeVon(r.id); z[t] += 1; expect(t, r.id).toBe(tief.has(r.art) ? "tief" : "einfach"); }
    expect(z.tief).toBeGreaterThan(10); expect(z.einfach).toBeGreaterThan(10);
    expect(tiefeVon("ganz_neu.x")).toBe("tief"); expect(tiefeVon(null)).toBe("tief"); expect(tiefeVon("constructor.x")).toBe("tief");
  });
  it("dieselbe Teilung wie der Server", () => {
    const sql = readFileSync(path.resolve(import.meta.dirname, "../../../../../supabase/migrations/20261223661000_planspiel_rechte_1223.sql"), "utf8");
    expect(sql).toContain(TIEFE_SATZ.tief);
    for (const [f, g] of [["zwilling_soll_setzen", "tief"], ["zwilling_selbststaendigkeit_setzen", "tief"], ["zwilling_autonomie_setzen", "tief"], ["zwilling_ablauf_stufe_setzen", "tief"], ["zwilling_stufe5_setzen", "tief"], ["netz_steuerung_anwenden", "tief"], ["zwilling_profilziel_soll_setzen", "tief"],
      ["zwilling_frist_setzen", "einstellen"], ["zwilling_vertretung_setzen", "einstellen"], ["zwilling_profil_traeger_setzen", "einstellen"], ["zwilling_katalog_setzen", "einstellen"]]) {
      const stueck = sql.split(`, '${f}(`).slice(1).map((x) => x.split("\n    (")[0]).join("\n"); expect(stueck, f).toMatch(new RegExp(`planspiel_${g}_(garde|ok)\\(\\)`));
    }
  });
  it("darfEinstellen nennt den, der es kann", () => {
    expect(darfEinstellen("frist.objektiv.ln_3t", { einstellen: true, tief: false })).toEqual({ ja: true, warum: "" });
    expect(darfEinstellen("soll.gesamt", { einstellen: true, tief: false })).toEqual({ ja: false, warum: TIEFE_SATZ.tief });
    expect(darfEinstellen("frist.x", null).warum).toMatch(/Administrator/);
  });
});

describe("wer im Planspiel einstellt", () => {
  const q = (soll, regler) => ({ soll: { darf_regeln: soll }, regler: { darf_regeln: regler }, selbst: { darf: soll }, autonomie: { darf_autonomie: soll } });
  it("AUS : wie gestern, nur Geschäftsführung und Administrator", () => {
    schalter(false); const r = rechteAus(q(true, true), "einsatzleiter"); expect(r.serverUrteil1223).toBeUndefined();
    expect(darfRegeln("einsatzleiter", r, "reglerRegeln")).toBe(false); expect(darfRegeln("chefin", r, "sollRegeln")).toBe(true); expect(neinSatz(r, "gestern")).toBe("gestern");
  });
  it("AN : das Urteil des Servers gilt für jedes Profil, auch für das Netz", () => {
    schalter(true); const el = rechteAus(q(false, true), "einsatzleiter"), gf = rechteAus(q(false, true), "chefin"), ad = rechteAus(q(true, true), "master");
    expect(darfRegeln("einsatzleiter", el, "reglerRegeln")).toBe(true); expect(darfRegeln("chefin", gf, "sollRegeln")).toBe(false); expect(darfRegeln("chefin", gf, "netzLeitung")).toBe(false);
    expect(darfRegeln("master", ad, "selbstDarf", ["chefin"])).toBe(true); expect(ad.netzLeitung).toBe(true); expect(neinSatz(gf, "gestern")).toBe(TIEFE_SATZ.tief);
  });
  it("AN : der Katalog öffnet und schließt danach, mit dem Satz", () => {
    const rechte = { reglerRegeln: true, traegerRegeln: true, verteilungRegeln: true, serverUrteil1223: true }, k = reglerKatalog({ quellen: probeQuellen(), profil: "einsatzleiter", rechte });
    const offen = k.regler.filter((r) => r.darf.ja); expect(offen.length).toBeGreaterThan(5); expect(offen.every((r) => tiefeVon(r.id) === "einfach")).toBe(true);
    for (const r of k.regler.filter((x) => tiefeVon(x.id) === "tief" && !x.fest && !x.heute.nichtGelesen)) expect(r.darf, r.id).toEqual({ ja: false, warum: TIEFE_SATZ.tief });
  });
});

describe("Rollen & Rechte", () => {
  it("die vier Rechte stehen nur mit dem Schalter im Katalog, deutsch und vom Server geprüft", () => {
    schalter(false); expect(rechteKatalog().filter((e) => NEU.includes(e.recht))).toEqual([]);
    schalter(true); const k = rechteKatalog().filter((e) => NEU.includes(e.recht)); expect(k.map((e) => e.recht)).toEqual(NEU);
    expect(k.map((e) => e.standard.length)).toEqual([15, 3, 3, 1]); expect(k.every((e) => serverGeprueft().has(e.recht) && !e.standard.includes("mitarbeiter"))).toBe(true); expect(nurAdministrator("planspiel.tief")).toBe(true);
  });
});

describe("der Schirm", () => {
  const PROFILE = ["master", "chefin", "qm"], an = { lesen: true, simulieren: true, einstellen: true }, nur = { lesen: true, simulieren: false, einstellen: false };
  it("Regeln : ohne Ansehen gilt nichts, wer darf, sieht auch", () => {
    expect(umlegen(an, "lesen", false)).toEqual({ lesen: false, simulieren: false, einstellen: false }); expect(umlegen({ lesen: false }, "einstellen", true)).toEqual({ lesen: true, simulieren: false, einstellen: true });
    expect(unterschied(nur, an)).toBe("Simulieren und übernehmen: aus → an · Einstellen: aus → an"); expect(wann("2026-12-23T23:30:00Z")).toMatch(/^24\.12\.2026, 00:30/); expect(wann("x")).toBe("Zeit nicht gelesen");
  });
  const verlauf = [{ id: 2, am: "2026-12-23T14:04:00Z", wer: "Erfunden", profil: "qm", vorher: an, nachher: nur }, { id: 1, am: "2026-12-23T14:00:00Z", wer: "Erfunden", profil: "qm", vorher: nur, nachher: an }], profile = PROFILE.map((p) => ({ profil: p, konten: p === "qm" ? 0 : 2, werte: p === "qm" ? nur : an }));
  it("eine Zeile je Profil, der Administrator ohne Schalter, der feste Satz, der Verlauf", () => {
    const h = renderToStaticMarkup(<PlanspielFreigabe supabase={{}} start={{ an: true, profile, verlauf }} />);
    expect((h.match(/role="switch"/g) || []).length).toBe(6); expect(h).toContain('aria-label="Qualitätsmanagement: Einstellen"'); expect(h).toContain("Darf immer alles."); expect(h).toContain("Zurzeit kein Konto");
    expect(h).toContain(TIEFE_SATZ.tief); expect(h).toContain("Erfunden · 23.12.2026, 15:04"); expect((h.match(/>Rückgängig</g) || []).length).toBe(1);
    expect([zurueckMoeglich(verlauf[0], verlauf, profile), zurueckMoeglich(verlauf[1], verlauf, profile)]).toEqual([true, false]); expect(h).not.toMatch(/<select/);
  });
  it("nicht gelesen ist kein « aus » ; der Satz des Servers bleibt, ein technischer nicht", async () => {
    const mit = (message) => ({ rpc: async () => ({ data: null, error: { message } }) });
    await expect(freigabeLesen(mit("permission denied for function x"))).rejects.toThrow("Die Freigaben sind gerade nicht gelesen."); await expect(freigabeLesen({ rpc: async () => ({ data: {} }) })).rejects.toThrow("nicht gelesen");
    await expect(freigabeSetzen(mit("Inzwischen hat jemand anderes geändert. Bitte neu laden."), "qm", an, nur)).rejects.toThrow("Inzwischen hat jemand anderes"); await expect(freigabeSetzen(mit("Failed to fetch"), "qm", an, nur)).rejects.toThrow("Nicht gespeichert.");
    expect(renderToStaticMarkup(<PlanspielFreigabe supabase={{}} />)).toContain("werden gelesen");
  });
  it("Menü : nur beim Administrator und nur mit dem Schalter, sonst dasselbe Feld", () => {
    const m = ["stamm", "konto"], nav = [["VERWALTUNG", [["stamm", "Stammdaten", "i"], ["konto", "Mein Konto", "i"]]]];
    schalter(false); expect(freigabeMenue(m, "master")).toBe(m); expect(freigabeNav(nav, m, "i")).toBe(nav);
    schalter(true); expect(freigabeMenue(m, "chefin")).toBe(m); const mm = freigabeMenue(m, "master"); expect(mm).toEqual([...m, FREIGABE_ANSICHT]); expect(freigabeNav(nav, mm, "i")[0][1].map((x) => x[0])).toEqual(["stamm", FREIGABE_ANSICHT, "konto"]);
  });
});
