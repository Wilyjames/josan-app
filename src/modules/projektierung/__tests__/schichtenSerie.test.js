// ============================================================
//  PROJEKTIERUNG · BANC — toutes les Schichten du plan en un geste
//
//  Concept d'optimisation, Baustein 2 (17.11.2026).
//    ① les jours offerts : la fenêtre de 1.4 ou la Gültigkeit, jamais le
//       passé, chacun avec ce qui l'empêche ;
//    ② la présélection suit le plan (« täglich / jeweils »), sinon rien ;
//    ③ le geste : par semaine UN Kasten, les jours cochés « geplant »,
//       remplis du plan, sans personne ; les refus en entier ;
//    ④ la Schicht d'un seul jour donne le même Kasten qu'avant ;
//    ⑤ l'écran : éteint sans la clé, en toutes lettres avec.
// ============================================================
import { afterEach, describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { SERIE_GRUND, SERIE_MAX_TAGE, serieAusPlan, serieTage } from "../schichtenSerie.js";
import { kastenAusPlan, schichtAusPlan } from "../wochenplan.js";
import { schichtenSerieAn } from "../schalter.js";
import SchichtenSerie from "../components/SchichtenSerie.jsx";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { tagGeplant } from "../../../lib/tagMarken.js";

const NR = "NW1-26-04064";
const SOLL = {
  nummer: NR, geltung: { von: "2026-03-09", bis: "2026-03-22" },
  arbeitszeit: { uhrzeit: "22:00-05:00" }, felder: { sipla: NR, betra: "B-123" }, ort: { adresse: "Musterstadt · km 12,5" },
};
const woche = (tag, montag) => ({ tag, monday: new Date(`${montag}T00:00:00`), blocks: [] });
const WEEKS = [woche("09.03-15.03.26", "2026-03-09"), woche("16.03-22.03.26", "2026-03-16")];
const TAEGLICH = { fenster: [{ art: "taeglich", vonTag: "2026-03-10", bisTag: "2026-03-13", vonZeit: "22:00", bisZeit: "05:00", text: "" }], unlesbar: [] };
const HEUTE = "2026-03-09";

afterEach(() => _readFromFuerBank(null));

describe("① les jours offerts", () => {
  it("sans fenêtre lisible : la Gültigkeit, à partir d'aujourd'hui", () => {
    const r = serieTage({ soll: SOLL, heute: "2026-03-11", weeks: WEEKS });
    expect(r).toMatchObject({ von: "2026-03-11", bis: "2026-03-22", quelle: "gueltigkeit", gekuerzt: false });
    expect(r.tage).toHaveLength(12);
    expect(r.tage[0]).toMatchObject({ datum: "2026-03-11", wt: 2, kw: 11, weekTag: "09.03-15.03.26", tag: 2, grund: null, vorwahl: false });
    expect(r.tage.every((t) => !t.vorwahl)).toBe(true);
  });
  it("la fenêtre de 1.4 borne les jours, sans sortir de la Gültigkeit", () => {
    const r = serieTage({ soll: SOLL, zeiten: TAEGLICH, heute: HEUTE, weeks: WEEKS });
    expect(r).toMatchObject({ von: "2026-03-10", bis: "2026-03-13", quelle: "arbeitszeit" });
    expect(r.tage.map((t) => t.datum)).toEqual(["2026-03-10", "2026-03-11", "2026-03-12", "2026-03-13"]);
  });
  it("un jour déjà planifié ou dont la semaine manque reste affiché, avec sa raison", () => {
    const r = serieTage({ soll: SOLL, heute: HEUTE, weeks: [WEEKS[0]], belegt: ["2026-03-10"] });
    const tag = (d) => r.tage.find((t) => t.datum === d);
    expect(tag("2026-03-10").grund).toBe(SERIE_GRUND.SCHON);
    expect(tag("2026-03-11").grund).toBe(null);
    expect(tag("2026-03-17")).toMatchObject({ grund: SERIE_GRUND.WOCHE, weekTag: null, tag: null });
  });
  it("un plan échu, ou sans Gültigkeit : aucun jour ; une longue Gültigkeit : la liste est bornée", () => {
    expect(serieTage({ soll: SOLL, heute: "2026-04-01", weeks: WEEKS }).tage).toEqual([]);
    expect(serieTage({ soll: { nummer: NR }, heute: HEUTE, weeks: WEEKS }).tage).toEqual([]);
    const lang = serieTage({ soll: { ...SOLL, geltung: { von: "2026-03-09", bis: "2026-12-31" } }, heute: HEUTE, weeks: WEEKS });
    expect(lang.tage).toHaveLength(SERIE_MAX_TAGE);
    expect(lang.gekuerzt).toBe(true);
  });
});

describe("② la présélection suit le plan", () => {
  it("« täglich » de tel jour à tel jour : ces jours-là, sauf ceux qui ne se créent pas", () => {
    const r = serieTage({ soll: SOLL, zeiten: TAEGLICH, heute: HEUTE, weeks: WEEKS, belegt: ["2026-03-12"] });
    expect(r.tage.filter((t) => t.vorwahl).map((t) => t.datum)).toEqual(["2026-03-10", "2026-03-11", "2026-03-13"]);
  });
  it("une période d'un seul tenant (« zeitraum ») : rien n'est coché d'avance", () => {
    const zeitraum = { fenster: [{ art: "zeitraum", vonTag: "2026-03-10", bisTag: "2026-03-13", vonZeit: "08:00", bisZeit: "17:00", text: "" }], unlesbar: [] };
    expect(serieTage({ soll: SOLL, zeiten: zeitraum, heute: HEUTE, weeks: WEEKS }).tage.some((t) => t.vorwahl)).toBe(false);
  });
});

describe("③ le geste", () => {
  const basis = { soll: SOLL, heute: HEUTE, weeks: WEEKS, darf: true, akteur: "Planerin Banc" };
  it("par semaine UN Kasten, les jours cochés « geplant », remplis du plan, sans personne", () => {
    const r = serieAusPlan({ ...basis, tage: ["2026-03-17", "2026-03-10", "2026-03-12", "2026-03-10"] });
    expect(r.fehler).toBeUndefined();
    expect(r).toMatchObject({ angelegt: 3, uebersprungen: [], uhrzeit: "22:00-05:00" });
    expect(r.wochen.map((w) => [w.weekTag, w.tage, w.daten])).toEqual([
      ["09.03-15.03.26", [1, 3], ["2026-03-10", "2026-03-12"]], ["16.03-22.03.26", [1], ["2026-03-17"]]]);
    const w = { tag: "09.03-15.03.26", blocks: [] };
    r.wochen[0].mutator(w);
    expect(w.blocks).toHaveLength(1);
    const b = w.blocks[0];
    expect(b.addr).toBe("Musterstadt · km 12,5");
    expect([0, 1, 2, 3, 4, 5, 6].filter((d) => tagGeplant(b.days[d]))).toEqual([1, 3]);
    expect(b.days[1].uhrzeit).toBe("22:00-05:00");
    expect(b.days[3].z.sipla).toBe(NR);
    expect(b.days[2].z == null || !b.days[2].z.sipla).toBe(true);
    expect((b.pers || []).length).toBe(0);
  });
  it("un jour hors Gültigkeit, passé, déjà planifié ou sans semaine est sauté, avec sa raison ; les autres se créent", () => {
    const r = serieAusPlan({ ...basis, weeks: [WEEKS[0]], heute: "2026-03-10", belegt: ["2026-03-11"], tage: ["2026-03-09", "2026-03-11", "2026-03-12", "2026-03-17", "2026-04-02"] });
    expect(r.angelegt).toBe(1);
    expect(r.wochen[0].daten).toEqual(["2026-03-12"]);
    expect(r.uebersprungen).toEqual([
      { datum: "2026-03-09", grund: "anlegen_vergangen" }, { datum: "2026-03-11", grund: SERIE_GRUND.SCHON },
      { datum: "2026-03-17", grund: SERIE_GRUND.WOCHE }, { datum: "2026-04-02", grund: "anlegen_ausserhalb_geltung" }]);
  });
  it("les refus en entier : sans numéro, exemple, sans droit, sans acteur, sans jour", () => {
    expect(serieAusPlan({ ...basis, soll: {}, tage: ["2026-03-10"] }).fehler).toBe("anlegen_ohne_nummer");
    expect(serieAusPlan({ ...basis, beispiel: true, tage: ["2026-03-10"] }).fehler).toBe("anlegen_beispiel");
    expect(serieAusPlan({ ...basis, darf: false, tage: ["2026-03-10"] }).fehler).toBe("anlegen_kein_recht");
    expect(serieAusPlan({ ...basis, akteur: null, tage: ["2026-03-10"] }).fehler).toBe("anlegen_akteur_fehlt");
    expect(serieAusPlan({ ...basis, tage: [] }).fehler).toBe("anlegen_datum_fehlt");
  });
});

describe("④ la Schicht d'un seul jour", () => {
  it("donne le même Kasten que le geste à plusieurs jours pour ce jour-là", () => {
    const einzel = schichtAusPlan({ soll: SOLL, datum: "2026-03-10", heute: HEUTE, weeks: WEEKS, darf: true, akteur: "Planerin Banc" });
    expect(einzel).toMatchObject({ weekTag: "09.03-15.03.26", tag: 1, uhrzeit: "22:00-05:00" });
    const a = { blocks: [] }; const b = { blocks: [] };
    einzel.mutator(a); kastenAusPlan(SOLL, [1])(b);
    const ohneId = (w) => JSON.parse(JSON.stringify(w.blocks, (k, v) => (k === "id" || k === "sid" || k === "bid" ? undefined : v)));
    expect(ohneId(a)).toEqual(ohneId(b));
    expect(a.blocks).toHaveLength(1);
    kastenAusPlan(SOLL, [])(a);
    expect(a.blocks).toHaveLength(1);                       // aucun jour : aucun Kasten
  });
});

describe("⑤ l'écran", () => {
  const props = { dossier: { modell: { abschnitte1: [] } }, soll: SOLL, schichten: [{ datum: "2026-03-10" }], weeks: WEEKS, heute: HEUTE, darf: true, akteur: { name: "Planerin Banc" }, updateWeek: () => {} };
  it("la clé : éteinte par défaut, et le module seul ne l'allume pas", () => {
    expect(schichtenSerieAn()).toBe(false);
    _readFromFuerBank({ "projektierung:modul": "an" });
    expect(schichtenSerieAn()).toBe(false);
    _readFromFuerBank({ "projektierung:modul": "an", "projektierung:schichten_serie": "an" });
    expect(schichtenSerieAn()).toBe(true);
  });
  it("les jours par Kalenderwoche, la raison d'un jour fermé, et un bouton qui dit pourquoi il attend", () => {
    const html = renderToStaticMarkup(createElement(SchichtenSerie, props));
    expect(html).toContain("Mehrere Schichten auf einmal anlegen");
    expect(html).toContain("KW 11");
    expect(html).toContain("KW 12");
    expect(html).toContain('data-datum="2026-03-10" data-wt="1" data-grund="serie_schon_angelegt"');
    expect(html).toContain("schon angelegt");
    expect(html).toContain("0 Schichten im Wochenplan anlegen");
    expect(html).toContain("Bitte zuerst die Tage wählen.");
    expect(html).not.toMatch(/kf-chip|wchip/);
  });
  it("une semaine entière absente du Wochenplan : une phrase, pas sept cases fermées", () => {
    const html = renderToStaticMarkup(createElement(SchichtenSerie, { ...props, weeks: [WEEKS[0]] }));
    expect(html.split('data-anker="projektierung-serie-woche-fehlt"').length - 1).toBe(1);
    expect(html).not.toContain('data-datum="2026-03-17"');
    expect(html).toContain('data-datum="2026-03-11"');
  });
  it("sans droit d'écriture : le bouton refuse et le dit", () => {
    const html = renderToStaticMarkup(createElement(SchichtenSerie, { ...props, darf: false }));
    expect(html).toContain("Dieses Profil darf den Wochenplan nicht ändern.");
  });
  it("un plan sans jour à venir : rien", () => {
    expect(renderToStaticMarkup(createElement(SchichtenSerie, { ...props, heute: "2026-05-01" }))).toBe("");
  });
});
