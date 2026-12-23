// C2-ROLLEN16 · 23.12.2026 — ein Knopf, den der Server ablehnt, wird nicht angeboten; eine Frage, die 403 bringt, wird nicht gestellt.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { serverSagtNein, setRechteKatalog, setRechteZeilen } from "../rechteSpeicher.js";
import { darfSchreiben, schreibRollen } from "../roles.js";
import { setVerlaufAkteur } from "../verlauf.js";
import { darfLohn, lohnSchreibRollen, rechtEntzogenText } from "../../modules/lohn/rechte.js";
import { medizinAbwarten, medizinProfilSetzen, medizinRpcSetzen, medizinZuruecksetzen, urteilLesen, lokalerTag } from "../../modules/verwaltung/medizinUrteil.js";
import { lohnkostenLaden } from "../../modules/statistik/lohnkosten.js";
import { werHatRecht, werSchreibt } from "../werDarf.js";
import { renderToStaticMarkup } from "react-dom/server"; import { createElement } from "react";
import WasWaerePanel from "../../modules/zwillingRegler/etape5/WasWaerePanel.jsx";

// wie in der Produktion (22.11.) : der Teamleiter hat schreiben.lohn / buero / lohn_export, aber nicht lohn.write
const zeilen = (liste) => Object.entries(liste).flatMap(([permission, rollen]) => rollen.map((rolle) => ({ rolle, permission })));
const PROD = { "schreiben.lohn": ["administrator", "geschaeftsfuehrung", "lohn", "teamleiter"], "schreiben.buero": ["administrator", "geschaeftsfuehrung", "lohn", "teamleiter"],
  "schreiben.lohn_export": ["administrator", "geschaeftsfuehrung", "lohn", "teamleiter"], "lohn.write": ["administrator", "geschaeftsfuehrung", "lohn"], "schreiben.ziele": ["teamleiter"],
  "schreiben.fuhrpark": ["fuhrpark", "administrator"], "ansicht.loehne": ["lohn", "administrator"],
  "personalkosten.select": ["statistiker", "administrator"], "lohn.select": ["lohn"], "schreiben.plan": ["einsatzleiter"], "plan.anlegen": ["einsatzleiter"], "sonder.lohnsperren_baustelle": ["qm"], "dokumente.medizinisch.select": ["verwaltung", "administrator"] };
import { DROLE_ZU_ROLLE } from "../rechteSpeicher.js";
const setzen = (l) => setRechteZeilen(zeilen(l).map((z) => ({ ...z, rolle: { administrator: DROLE_ZU_ROLLE.master, geschaeftsfuehrung: DROLE_ZU_ROLLE.chefin, lohn: DROLE_ZU_ROLLE.lohn, teamleiter: DROLE_ZU_ROLLE.teamleiter, fuhrpark: DROLE_ZU_ROLLE.fuhrpark, statistiker: DROLE_ZU_ROLLE.statistiker, einsatzleiter: DROLE_ZU_ROLLE.einsatzleiter, qm: DROLE_ZU_ROLLE.qm, verwaltung: DROLE_ZU_ROLLE.verwaltung }[z.rolle] })));

beforeEach(() => { setRechteKatalog(null); setzen(PROD); setVerlaufAkteur(null); medizinZuruecksetzen(); });
afterEach(() => { setRechteZeilen(null); setVerlaufAkteur(null); medizinZuruecksetzen(); });

describe("Lohn: ohne lohn.write kein Knopf", () => {
  it.each(["lohn", "buero", "lohn_export"])("%s: Teamleiter nein, Lohn und Geschäftsführung ja", (b) => {
    expect(darfSchreiben(b, "teamleiter")).toBe(false); expect(darfLohn(b, "teamleiter")).toBe(false);
    for (const p of ["lohn", "chefin", "master"]) { expect(darfSchreiben(b, p)).toBe(true); expect(darfLohn(b, p)).toBe(true); }
  });
  it("der Satz nennt nur, wer es wirklich kann; die Rechte-Tabelle selbst bleibt unverändert lesbar", () => {
    expect(rechtEntzogenText("lohn", null)).not.toContain("Teamleiter");
    expect(lohnSchreibRollen("lohn", null)).not.toContain("teamleiter");
    expect(schreibRollen("lohn")).toContain("teamleiter");
  });
  it("ein Konto mit mehreren Profilen wird wie am Server als Ganzes beurteilt", () => {
    setVerlaufAkteur({ drole: "teamleiter", droles: ["teamleiter", "lohn"] });
    expect(darfSchreiben("buero", "teamleiter")).toBe(true); expect(darfLohn("lohn_export", "teamleiter")).toBe(true);
  });
  it("andere Bereiche und eine nicht gelesene Tabelle: wie bisher", () => {
    expect(darfSchreiben("ziele", "teamleiter")).toBe(true);
    setRechteZeilen(null);
    expect(darfSchreiben("lohn", "lohn")).toBe(true); expect(darfSchreiben("lohn", "teamleiter")).toBe(false);
    expect(serverSagtNein(["lohn.write"], ["teamleiter"])).toBe(false);
  });
  it("ein Recht, das der Server noch nicht kennt, sperrt nichts", () => {
    const ohne = { ...PROD }; delete ohne["lohn.write"]; setzen(ohne);
    expect(darfSchreiben("lohn", "teamleiter")).toBe(true);
  });
});

describe("Fragen, die 403 bringen, gehen nicht hinaus", () => {
  const frage = async (drole) => { const rpc = vi.fn(async (f) => f.map(() => ({ planbar: true, gruende: [] }))); medizinProfilSetzen(drole); medizinRpcSetzen(rpc);
    const f = { maId: "ma-1", datum: lokalerTag(new Date()) }; urteilLesen(f); await medizinAbwarten(); return { rpc, danach: urteilLesen(f) }; };
  it("LN-Management: keine Frage, Stand „fehler“ wie nach dem 403", async () => { const r = await frage("lnb"); expect(r.rpc).not.toHaveBeenCalled(); expect(r.danach).toEqual({ urteil: null, stand: "fehler" }); });
  it("Einsatzleitung: die Frage geht hinaus", async () => { const r = await frage("einsatzleiter"); expect(r.rpc).toHaveBeenCalledTimes(1); expect(r.danach.urteil.planbar).toBe(true); });
  it("Lohnkosten je Baustelle: Teamleiter ohne Aufruf abgelehnt, Statistiker liest", async () => {
    const rpc = vi.fn(async () => ({ data: [{ baustelle: "Testdorf BÜ", summe_ct: 100 }], error: null }));
    setVerlaufAkteur({ drole: "teamleiter" });
    await expect(lohnkostenLaden(["2026-12"], { rpc, an: true })).rejects.toThrow(/Keine Berechtigung/); expect(rpc).not.toHaveBeenCalled();
    setVerlaufAkteur({ drole: "statistiker" });
    await lohnkostenLaden(["2026-12"], { rpc, an: true }); expect(rpc).toHaveBeenCalledTimes(1);
  });
});

describe("wer es darf, steht dabei", () => {
  it("aus der lebenden Tabelle", () => { expect(werSchreibt("fuhrpark")).toBe("Ändern können: Fuhrpark, Administrator."); expect(werHatRecht("ansicht.loehne")).toMatch(/^Ändern können: .*Administrator\.$/); });
  it("niemand: sagt, an wen man sich wendet", () => { setRechteKatalog(["schreiben.fuhrpark"]); const o = { ...PROD }; delete o["schreiben.fuhrpark"]; setzen(o); expect(werSchreibt("fuhrpark")).toContain("Administrator wenden"); });
});

describe("Lesen ist kein Schreiben", () => {
  it("Unterkunft: ein Profil ohne Schreibrecht liest Entscheidungen und Kandidaten (vorher: abgelehnt, und als „Zugriff verweigert“ im Verlauf)", async () => {
    setzen({ ...PROD, "schreiben.unterkunft": ["administrator"] });
    setVerlaufAkteur({ drole: "teamleiter" });
    const { unterkunftEntscheidungRepository: r } = await import("../../modules/unterkunft/repository.js");
    await expect(r.beides()).resolves.toMatchObject({ entscheidungen: expect.any(Array), kandidaten: expect.any(Array) });
    await expect((async () => r.kandidatHinzufuegen({}, "Test"))()).rejects.toThrow(/Keine Berechtigung/);
  });
});

describe("„Was wäre wenn?“: „Funktion im Ablauf fehlt“ nur für die Leitung (die Abläufe liest am Server nur sie)", () => {
  const bild = (drole) => renderToStaticMarkup(createElement(WasWaerePanel, { view: "koord", drole }));
  beforeEach(() => setzen({ ...PROD, "sonder.vollzugriff": ["administrator", "geschaeftsfuehrung"] }));
  it("Teamleiter: nicht angeboten, die andere Sorte bleibt", () => { expect(bild("teamleiter")).not.toContain("Funktion im Ablauf fehlt"); expect(bild("teamleiter")).toContain("Profile fehlen"); });
  it("Geschäftsführung: wie bisher", () => { expect(bild("chefin")).toContain("Funktion im Ablauf fehlt"); });
});
