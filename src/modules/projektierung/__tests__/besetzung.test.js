// ============================================================
//  16.11.2026 · PROJEKTIERUNG · BANC DU PERSONNEL (besetzung.js)
//
//  ① le besoin que le plan calculé impose, rôle par rôle, avec sa source ;
//  ② qui est posé sur une Schicht (abgerechnet prime, poste sans nom) ;
//  ③ besoin contre posé : manque, surplus, titre échu, registre non lu ;
//  ④ une donnée absente du Wochenplan sort en Hinweis, jamais en supposition.
//  Personnes, titres et plan inventés.
// ============================================================
import { describe, it, expect } from "vitest";
import { ROLLE, ROLLEN_QUELLE, bedarfKurz, bedarfVon, besetzungPruefen, personalDerSchicht } from "../besetzung.js";
import { siplaModell } from "../siplaModell.js";
import { planen } from "../logic.js";
import { emptyBlock } from "../../../lib/woche.js";
import { schulfall } from "./siplaFixture.js";

const OHNE_LA = { vzul: { agl1: 120, ngl1: 110, ngl2: 80 } };
const plan = (mehr = {}, optionen = {}) => planen(siplaModell(schulfall({ ...mehr, tabellen: { ...OHNE_LA, ...mehr.tabellen } })), optionen);
const kasten = (zeilen) => { const b = emptyBlock(); b.pers = zeilen.map(([funktion, gemeldet, mehr = {}]) => ({ perDay: Array(7).fill(null).map(() => ({ funktion, gemeldet, abgerechnet: "", auto: "", ...mehr })) })); return b; };
const rolle = (r, name) => r.zeilen.find((z) => z.rolle === name);
const codes = (r) => r.befunde.map((b) => b.code);

describe("① le besoin que le plan impose", () => {
  it("Handschalter sur une voie voisine : une Aufsicht, un Bediener, deux postes à Handschalter", () => {
    const b = bedarfVon(plan());
    expect(b.rollen.map((r) => [r.rolle, r.anzahl, r.mindestens, r.offen])).toEqual([
      [ROLLE.AUFSICHT, 1, true, false], [ROLLE.BEDIENER, 1, true, false], [ROLLE.HFE, 2, false, false],
    ]);
    for (const r of b.rollen) expect(r.quelle, r.rolle).toBe(ROLLEN_QUELLE[r.rolle]);
    expect(bedarfKurz(b)).toEqual(["1 SA", "1 ATWS BED", "2 Sipo HFE"]);
    expect(b.personalNoetig).toBe(true);
  });

  it("rien que des voies fermées : aucun poste, et la Sicherungsaufsicht ne se déduit pas", () => {
    const b = bedarfVon(plan({ ngl1: { massnahme: 1 } }));
    expect(b.rollen).toEqual([]);
    expect(b.hinweise.map((h) => h.code)).toContain("aufsicht_nicht_ableitbar");
  });

  it("Absperrposten : le nombre vient des Versicherten ; sans eux il reste ouvert", () => {
    const b = bedarfVon(plan({ ngl1: { massnahme: 8 } }));
    const asp = b.rollen.find((r) => r.rolle === ROLLE.ABSPERR);
    expect(asp.anzahl).toBe(2);
    const offen = bedarfVon({ blaetter: [], weitere: { absperrposten: [{ gleis: "ngl1", fehler: "versicherte_fehlen" }] } });
    expect(offen.rollen.find((r) => r.rolle === ROLLE.ABSPERR)).toMatchObject({ anzahl: null, offen: true });
    expect(offen.hinweise.map((h) => h.code)).toContain("bedarf_offen");
  });

  it("sans plan : un Hinweis, pas un besoin inventé", () => {
    expect(bedarfVon(null)).toEqual({ rollen: [], hinweise: [{ code: "bedarf_plan_fehlt" }], personalNoetig: false });
  });
});

describe("② qui est posé", () => {
  it("abgerechnet prime, un poste sans nom ne compte pas, un nom sans fonction se signale", () => {
    const b = kasten([["150 SA", "Anna Beispiel"], ["425 WS HFE", "Bert Muster", { abgerechnet: "Cem Probe" }], ["100 SI", ""], ["", "Dora Test"]]);
    const p = personalDerSchicht(b, 2);
    expect(p.personen.map((x) => [x.name, x.code])).toEqual([["Anna Beispiel", "150"], ["Cem Probe", "425"]]);
    expect(p.offenePositionen).toEqual([{ pi: 2, funktion: "100 SI", code: "100" }]);
    expect(p.ohneFunktion).toEqual([{ pi: 3, name: "Dora Test" }]);
  });
});

describe("③ besoin contre posé", () => {
  const bedarf = bedarfVon(plan());
  const voll = [["150 SA", "Anna Beispiel"], ["400 ATWS BED", "Emil Probe"], ["425 WS HFE", "Bert Muster"], ["425 WS HFE", "Cem Probe"]];

  // Le registre complet : un justificatif valable par personne, pour sa fonction.
  const REGISTER = [["anna-beispiel", "150"], ["emil-probe", "400"], ["bert-muster", "425"], ["cem-probe", "425"]].map(([maId, code]) => ({ id: `q-${maId}`, maId, name: `Nachweis ${code}`, ablauf: "2027-12-31", fuerFunktionen: [code] }));

  it("cas nominal : tout est couvert, rien à dire", () => {
    const r = besetzungPruefen(bedarf, personalDerSchicht(kasten(voll), 0), { datum: "2026-03-10", qualis: REGISTER, sipoAls425: false });
    expect(r.zeilen.map((z) => [z.rolle, z.ist, z.status])).toEqual([[ROLLE.AUFSICHT, 1, "gedeckt"], [ROLLE.BEDIENER, 1, "gedeckt"], [ROLLE.HFE, 2, "gedeckt"]]);
    expect(r.zaehler).toMatchObject({ fehlt: 0, ueberzaehlig: 0, abgelaufen: 0 });
    expect(r.befunde.filter((b) => b.stufe === "abweichung")).toEqual([]);
    expect(r.ok).toBe(true);
  });

  it("manque et surplus : un Handschalter de moins, un de trop", () => {
    const wenig = besetzungPruefen(bedarf, personalDerSchicht(kasten(voll.slice(0, 3)), 0), { datum: "2026-03-10", qualis: [], sipoAls425: false });
    expect(rolle(wenig, ROLLE.HFE)).toMatchObject({ soll: 2, ist: 1, fehlt: 1, status: "fehlt" });
    expect(wenig.befunde.find((b) => b.code === "besetzung_fehlt")).toMatchObject({ rolle: ROLLE.HFE, fehlt: 1, stufe: "abweichung" });
    expect(wenig.ok).toBe(false);
    const viel = besetzungPruefen(bedarf, personalDerSchicht(kasten([...voll, ["425 WS HFE", "Dora Test"], ["200 HELFER", "Fritz Egal"]]), 0), { datum: "2026-03-10", qualis: [], sipoAls425: false });
    expect(viel.befunde.find((b) => b.code === "besetzung_ueberzaehlig")).toMatchObject({ funktion: "425 WS HFE", anzahl: 1, stufe: "hinweis" });
    expect(viel.sonstige.map((p) => p.name)).toEqual(["Fritz Egal"]);
  });

  it("un 100 SI ne tient le Handschalter que si l'interrupteur de la maison le dit", () => {
    const leute = personalDerSchicht(kasten([...voll.slice(0, 3), ["100 SI", "Gerd Sipo"]]), 0);
    const aus = besetzungPruefen(bedarf, leute, { datum: "2026-03-10", qualis: [], sipoAls425: false });
    expect(rolle(aus, ROLLE.HFE).fehlt).toBe(1);
    expect(codes(aus)).toContain("funktion_ohne_bedarf");
    const ein = besetzungPruefen(bedarf, leute, { datum: "2026-03-10", qualis: [], sipoAls425: true });
    expect(rolle(ein, ROLLE.HFE).fehlt).toBe(0);
    expect(codes(ein)).toContain("handschalter_durch_sipo");
  });

  it("titre échu le jour de la Schicht : un écart nommé, avec la pièce et sa date", () => {
    const qualis = [
      { id: "q1", maId: "anna-beispiel", name: "Sakra Befähigung", ablauf: "2026-03-09" },
      { id: "q2", maId: "bert-muster", name: "HFE Weichenschließer", ablauf: "2027-01-01" },
    ];
    const leute = personalDerSchicht(kasten(voll), 0);
    const r = besetzungPruefen(bedarf, leute, { datum: "2026-03-10", qualis, sipoAls425: false });
    expect(r.befunde.find((b) => b.code === "qualifikation_abgelaufen")).toMatchObject({ name: "Anna Beispiel", schein: "Sakra Befähigung", ablauf: "2026-03-09", stufe: "abweichung" });
    expect(r.befunde.filter((b) => b.code === "qualifikation_nicht_hinterlegt").map((b) => b.name)).toEqual(["Emil Probe", "Cem Probe"]);
    expect(r.zaehler.abgelaufen).toBe(1);
    // La veille, le titre vaut encore.
    expect(codes(besetzungPruefen(bedarf, leute, { datum: "2026-03-09", qualis, sipoAls425: false }))).not.toContain("qualifikation_abgelaufen");
  });

  it("registre lu, personne sans justificatif pour sa fonction : une Abweichung nommée (décision du 17.11.2026), pas une remarque", () => {
    const r = besetzungPruefen(bedarf, personalDerSchicht(kasten(voll), 0), { datum: "2026-03-10", qualis: REGISTER.filter((q) => q.maId !== "cem-probe"), sipoAls425: false });
    expect(r.befunde.filter((b) => b.code === "qualifikation_nicht_hinterlegt")).toEqual([{ code: "qualifikation_nicht_hinterlegt", stufe: "abweichung", rolle: ROLLE.HFE, name: "Cem Probe", funktion: "425 WS HFE" }]);
    expect(r.zaehler.nichtHinterlegt).toBe(1);
    expect(r.ok).toBe(false);
    // Registre lu mais vide : chacun des quatre postes est sans preuve.
    const leer = besetzungPruefen(bedarf, personalDerSchicht(kasten(voll), 0), { datum: "2026-03-10", qualis: [], sipoAls425: false });
    expect(leer.befunde.filter((b) => b.code === "qualifikation_nicht_hinterlegt" && b.stufe === "abweichung")).toHaveLength(4);
  });

  it("registre des titres non lu : personne n'est jugé, un seul Hinweis", () => {
    const r = besetzungPruefen(bedarf, personalDerSchicht(kasten(voll), 0), { datum: "2026-03-10", qualis: null, sipoAls425: false });
    expect(codes(r).filter((c) => c === "qualis_nicht_gelesen")).toHaveLength(1);
    expect(codes(r)).not.toContain("qualifikation_abgelaufen");
    expect(codes(r)).not.toContain("qualifikation_nicht_hinterlegt");
  });
});

describe("④ ce que le Wochenplan ne dit pas", () => {
  const bedarf = bedarfVon(plan());
  it("aucun personnel posé : tout manque, et le Hinweis le dit", () => {
    const r = besetzungPruefen(bedarf, personalDerSchicht(emptyBlock(), 0), { datum: "2026-03-10", qualis: [] });
    expect(r.zaehler.fehlt).toBe(4);
    expect(codes(r)).toContain("kein_personal_gesetzt");
  });
  it("des postes sans nom ne comptent pas comme pourvus", () => {
    const r = besetzungPruefen(bedarf, personalDerSchicht(kasten([["150 SA", ""], ["425 WS HFE", ""]]), 0), { datum: "2026-03-10", qualis: [] });
    expect(r.zaehler.ist).toBe(0);
    expect(r.befunde.find((b) => b.code === "position_ohne_name")).toMatchObject({ anzahl: 2 });
  });
  it("sans date, les titres ne se jugent pas", () => {
    const r = besetzungPruefen(bedarf, personalDerSchicht(kasten([["150 SA", "Anna Beispiel"]]), 0), { qualis: [{ id: "q", maId: "anna-beispiel", name: "Sakra", ablauf: "2020-01-01" }] });
    expect(codes(r)).toContain("datum_der_schicht_fehlt");
    expect(codes(r)).not.toContain("qualifikation_abgelaufen");
  });
});
