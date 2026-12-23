// ============================================================
//  PROJEKTIERUNG · BANC DE LA PUCE D'UNE SCHICHT (verbindung.js).
//  Numéros, dates et personnes inventés.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  STAND, STAND_WORT, dossierZurNummer, eintraegeMitGeltung, nummernDerSchicht, nummernImPlan, schichtVerbindung, standDerNummer, verbindungLaden,
} from "../verbindung.js";
import { VERBINDUNG_TEXT, verbindungText } from "../hinweisTextVerbindung.js";

const N1 = "XX9-26-00001";
const N2 = "XX9-26-00002";
const G = { von: "2026-03-09", bis: "2026-03-20" };
const zeile = (id, nummer, zustand, extra = {}) => ({ id, nummer, zustand, version: 1, geaendert: "2026-03-01T10:00:00.000Z", ...extra });
const codes = (r) => r.hinweise.map((h) => h.code);

describe("les numéros cités", () => {
  it("se lisent dans les quatre champs de texte du Zusatz, sans doublon", () => {
    expect(nummernDerSchicht({ sipla: `SiPla ${N1}`, unterlagen: `xx9-26-00002 und ${N1}`, betra: "B-12" })).toEqual([N1, N2]);
    expect(nummernDerSchicht({ sipla: "4711" })).toEqual([]);
    expect(nummernDerSchicht(null)).toEqual([]);
  });
  it("tous ceux du Wochenplan, triés", () => {
    const weeks = [{ blocks: [{ days: [{ z: { sipla: N2 } }, null, { z: { artDerArbeit: N1 } }] }] }, { blocks: [{ days: [{ z: { sipla: N2 } }] }] }];
    expect(nummernImPlan(weeks)).toEqual([N1, N2]);
    expect(nummernImPlan(null)).toEqual([]);
  });
});

describe("l'état d'un numéro", () => {
  it("chaque état a son mot", () => {
    for (const s of Object.values(STAND)) expect(STAND_WORT[s]).toBeTruthy();
  });
  it("sans dossier : fehlt", () => {
    expect(standDerNummer(N1, [zeile("a", N2, "entwurf")], { datum: "2026-03-10" })).toMatchObject({ nummer: N1, stand: "fehlt", id: null, hinweise: [] });
  });
  it("l'état du dossier, quand la Schicht tombe dans la validité", () => {
    for (const [zustand, stand] of [["entwurf", "entwurf"], ["zur_pruefung", "zur_pruefung"], ["geprueft", "geprueft"], ["exportiert", "geprueft"]]) {
      const r = standDerNummer(N1, [zeile("a", N1, zustand, { geltung: G })], { datum: "2026-03-10" });
      expect(r).toMatchObject({ stand, zustand, id: "a", imZeitraum: true, geltung: G });
      expect(r.hinweise).toEqual([]);
    }
  });
  it("Schicht après la validité : abgelaufen, quel que soit l'état ; avant : l'état, et l'alerte", () => {
    const e = [zeile("a", N1, "geprueft", { geltung: G })];
    const nach = standDerNummer(N1, e, { datum: "2026-03-21" });
    expect(nach).toMatchObject({ stand: "abgelaufen", zustand: "geprueft", imZeitraum: false });
    expect(codes(nach)).toEqual(["schicht_nach_geltung"]);
    const vor = standDerNummer(N1, e, { datum: "2026-03-08" });
    expect(vor).toMatchObject({ stand: "geprueft", imZeitraum: false });
    expect(codes(vor)).toEqual(["schicht_vor_geltung"]);
    expect(standDerNummer(N1, e, { datum: "2026-03-20" }).stand).toBe("geprueft");
  });
  it("le jour de la Schicht prime sur aujourd'hui ; sans lui, aujourd'hui juge, et cela se dit", () => {
    const e = [zeile("a", N1, "geprueft", { geltung: G })];
    expect(standDerNummer(N1, e, { datum: "2026-03-10", heute: "2026-04-01" }).stand).toBe("geprueft");
    const r = standDerNummer(N1, e, { heute: "2026-04-01" });
    expect(r.stand).toBe("abgelaufen");
    expect(codes(r)).toEqual(["plan_abgelaufen", "schichttag_unbekannt"]);
  });
  it("validité non lue : jamais « abgelaufen », l'alerte le dit ; aucun jour : idem", () => {
    const ohne = standDerNummer(N1, [zeile("a", N1, "geprueft")], { datum: "2030-01-01" });
    expect(ohne).toMatchObject({ stand: "geprueft", imZeitraum: null, geltung: null });
    expect(codes(ohne)).toEqual(["geltung_unbekannt"]);
    expect(codes(standDerNummer(N1, [zeile("a", N1, "geprueft", { geltung: G })], {}))).toEqual(["bezugstag_fehlt"]);
  });
  it("plusieurs dossiers : la lecture la plus récente fait foi, comme au tableau de bord, et l'alerte", () => {
    const e = [
      zeile("a", N1, "entwurf", { geaendert: "2026-03-09T10:00:00.000Z" }),
      zeile("b", N1, "geprueft", { geaendert: "2026-03-02T10:00:00.000Z" }),
      zeile("c", N1, "exportiert", { geaendert: "2026-03-03T10:00:00.000Z" }),
      zeile("x", N1, "unbekannt"),
    ];
    expect(dossierZurNummer(e, N1)).toMatchObject({ eintrag: { id: "a" }, weitere: 2 });
    const r = standDerNummer(N1, e, {});
    expect(r.id).toBe("a");
    expect(r.hinweise[0]).toEqual({ code: "mehrere_dossiers", anzahl: 3 });
  });
  it("chaque alerte rendue a sa phrase allemande", () => {
    for (const code of ["geltung_unbekannt", "bezugstag_fehlt", "schichttag_unbekannt", "schicht_nach_geltung", "schicht_vor_geltung", "plan_abgelaufen", "mehrere_dossiers"]) {
      expect(VERBINDUNG_TEXT[code], code).toMatch(/[A-ZÄÖÜ].+\.$/);
    }
    expect(verbindungText("gibt_es_nicht")).toBe("Hinweis ohne Beschreibung");
  });
});

describe("la puce d'une Schicht", () => {
  it("une ligne par numéro cité, dans l'ordre du texte", () => {
    const r = schichtVerbindung({ sipla: `${N2} / ${N1}` }, [zeile("a", N1, "zur_pruefung", { geltung: G })], { datum: "2026-03-10" });
    expect(r.nummern).toEqual([N2, N1]);
    expect(r.zeilen.map((z) => [z.nummer, z.stand, z.id])).toEqual([[N2, "fehlt", null], [N1, "zur_pruefung", "a"]]);
    expect(schichtVerbindung({ sipla: "ohne Nummer" }, [])).toEqual({ nummern: [], zeilen: [] });
  });
});

describe("la lecture (porte reçue)", () => {
  const kopf = { nummer: N1, inKraft: { datum: "09.03.2026", uhrzeit: "08:00" }, ausserKraft: { datum: "20.03.2026", uhrzeit: "17:00" } };
  const repo = (eintraege, extra = {}) => {
    const geladen = [];
    return {
      geladen,
      async auflisten() { return { eintraege, frisch: true, ...extra }; },
      async laden(id) { geladen.push(id); if (id === "kaputt") return { fehler: "dossier_unlesbar" }; if (id === "wirft") throw new Error("x"); return { dossier: { modell: { kopf } }, frisch: true }; },
    };
  };
  it("ne charge que les dossiers des numéros demandés, et pose leur validité", async () => {
    const r = repo([zeile("a", N1, "geprueft"), zeile("b", N2, "entwurf"), zeile("c", N1, "entwurf", { geltung: { von: "2026-01-01", bis: "2026-01-02" } })]);
    const aus = await verbindungLaden([N1.toLowerCase()], r);
    expect(r.geladen).toEqual(["a"]);
    expect(aus).toMatchObject({ frisch: true, fehler: null });
    expect(aus.eintraege.map((e) => [e.id, e.geltung])).toEqual([["a", G], ["b", null], ["c", { von: "2026-01-01", bis: "2026-01-02" }]]);
  });
  it("un dossier illisible garde sa ligne, sans validité", async () => {
    const aus = await verbindungLaden([N1], repo([zeile("kaputt", N1, "entwurf"), zeile("wirft", N1, "entwurf")]));
    expect(aus.eintraege.map((e) => e.geltung)).toEqual([null, null]);
  });
  it("une liste refusée est « pas lu », jamais « aucun dossier » ; un miroir se dit", async () => {
    expect(await verbindungLaden([N1], { async auflisten() { return { fehler: "keine_berechtigung" }; } })).toEqual({ eintraege: null, frisch: false, fehler: "keine_berechtigung" });
    expect((await verbindungLaden([N1], repo([], { frisch: false }))).frisch).toBe(false);
  });
  it("eintraegeMitGeltung : la validité de la ligne prime, une validité incomplète vaut inconnue", () => {
    expect(eintraegeMitGeltung([zeile("a", N1, "entwurf", { geltung: G })], { a: { von: "2000-01-01", bis: "2000-01-02" } })[0].geltung).toEqual(G);
    expect(eintraegeMitGeltung([zeile("a", N1, "entwurf")], { a: { von: "2026-03-09" } })[0].geltung).toBeNull();
    expect(eintraegeMitGeltung(null)).toEqual([]);
  });
});

describe("la puce et le raccord, derrière l'interrupteur", async () => {
  const { createElement } = await import("react");
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { QueryClient, QueryClientProvider } = await import("@tanstack/react-query");
  const { _readFromFuerBank } = await import("../../../data/backendFlag.js");
  const { default: SchichtProjektierung, ProjektierungAnschluss } = await import("../components/SchichtProjektierung.jsx");
  const html = (el) => renderToStaticMarkup(createElement(QueryClientProvider, { client: new QueryClient() }, el));
  const z = { sipla: `SiPla ${N1}` };

  it("AUS : rien, pour aucun profil, et sans fournisseur de requêtes (aucun hook ne tourne)", () => {
    _readFromFuerBank(null);
    for (const drole of ["master", "einsatzleiter", "lohn", null]) {
      expect(renderToStaticMarkup(createElement(SchichtProjektierung, { z, drole }))).toBe("");
      expect(renderToStaticMarkup(createElement(ProjektierungAnschluss, { weeks: [], drole, oeffneZiel: () => true }))).toBe("");
    }
  });
  it("AN : la puce pour un profil qui écrit le Wochenplan seulement, et seulement si un numéro est cité", () => {
    _readFromFuerBank({ "projektierung:modul": "an" });
    try {
      const an = html(createElement(SchichtProjektierung, { z, drole: "einsatzleiter", baustelleKey: "09.03-15.03.26|0", tag: 1 }));
      expect(an).toContain('data-anker="schicht-detail.projektierung"');
      expect(an).toContain("Projektierung");
      expect(html(createElement(SchichtProjektierung, { z, drole: "lohn" }))).toBe("");
      expect(html(createElement(SchichtProjektierung, { z: { sipla: "4711" }, drole: "einsatzleiter" }))).toBe("");
      // « Chaque planification commence par le Sicherungsplan » : dans le détail d'une Schicht (le personnel
      // du jour est donné), une Schicht sans numéro de plan le dit ; pas pour un profil sans la vue.
      const ohne = html(createElement(SchichtProjektierung, { z: { sipla: "" }, drole: "einsatzleiter", datum: "2026-03-10", personen: [] }));
      expect(ohne).toContain('data-stand="ohne_sipla"');
      expect(ohne).toContain("Kein Sicherungsplan eingetragen");
      expect(ohne).toContain("Jede Planung beginnt mit dem Sicherungsplan");
      expect(html(createElement(SchichtProjektierung, { z: { sipla: "" }, drole: "lohn", datum: "2026-03-10", personen: [] }))).toBe("");
      expect(html(createElement(ProjektierungAnschluss, { weeks: [], drole: "einsatzleiter", oeffneZiel: () => true }))).toBe("");
    } finally { _readFromFuerBank(null); }
  });
});
