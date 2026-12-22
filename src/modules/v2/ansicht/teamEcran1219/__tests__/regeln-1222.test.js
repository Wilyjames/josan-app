// D2 + D4 (RECETTE-60, R04, R40, R41) · la carte « Neue Baustelle » lit les disponibilités et le repos. Données inventées.
import { describe, it, expect } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { kasten, woche, P, stand, verfuegbar } from "../../../../../__tests__/c2-echt-r-serie-1219/_welt.js";
import { ARBZG_MINUTEN } from "../../../../../lib/arbzg.js";
import { RUHE_STANDARD as RUHE_MOTOR } from "../../../personal/motor.js";
import { teamEcranModell } from "../modell.js";
import NeueBaustelleKarte from "../NeueBaustelleKarte.jsx";
import { Variante } from "../../../../planspiel1215/host/NeuAB1221.jsx";
import { VERF_SCHALTER, RUHE_SCHALTER, RUHE_STANDARD, REGEL_TEXT, ruhePlage, regeln1222 } from "../regeln1222.js";

const BASIS = ["concept:v2_team_ecran_1219", "concept:v2_echte_daten_1217", "concept:v2_team_unterkunft_1219"];
const an = (...k) => (x) => BASIS.includes(x) || k.includes(x);
const L = { profil: "chefin", darf: { plan: true, antraege: true, unterkunft: true } };
const lauf = (s, keys, o = {}) => teamEcranModell(s, { L, an: an(...keys), auswahl: ["e01"], ...o });
const alle = [0, 1, 2, 3, 4, 5, 6];
const S = (blocks51, blocks52, o = {}) => stand({ weeks: [woche("KW51", blocks51), ...(blocks52 ? [woche("KW52", blocks52)] : [])], personen: [1, 2], verf: {}, qualis: [], ...o });
const dienst = (tag, uhr, wer = P(1)) => kasten("Nord", [[tag, uhr]], [["SIPO", wer]]);
const mangel = (m) => m.zeitraum.tage.map((t) => (t.konflikte[0] ? t.konflikte[0].was : "frei"));

describe("D2 · disponibilités", () => {
  it("« ja » = libre, « nein » = nicht verfügbar, vide = offen ; rien de vide n'est « frei »", () => {
    const m = lauf(S([], null, { verf: { e01: { "2026-12-14": "ja", "2026-12-15": "nein" } } }), [VERF_SCHALTER]);
    expect(mangel(m)).toEqual(["frei", REGEL_TEXT.NICHT_VERFUEGBAR, ...Array(5).fill(REGEL_TEXT.OFFEN)]);
    expect(m.quellen["Verfügbarkeit"]).toBe("gelesen"); expect(m.zeitraum.fenster).toHaveLength(1);
  });
  it("source non lue : aucune Std. (null, pas 0), dit dans les deux écrans", () => {
    const s = S([], null, { verf: null }), m = lauf(s, [VERF_SCHALTER]);
    expect([m.zeitraum.zustand, m.zeitraum.stundenBereit, m.zeitraum.personentage]).toEqual(["nicht gelesen", null, null]);
    expect(m.texte.join(" ")).toContain("Verfügbarkeit nicht gelesen — kein gemeinsamer Termin bestätigt");
    const html = renderToStaticMarkup(h(NeueBaustelleKarte, { stand: s, L, an: an(VERF_SCHALTER), anfang: { auswahl: ["e01"] } }));
    expect(html).toContain("Verfügbarkeit: nicht gelesen"); expect(html).toMatch(/data-gemeinsam="nein">nicht gelesen</);
    expect(renderToStaticMarkup(h(Variante, { name: "A", stand: s, L, an: an(VERF_SCHALTER) }))).toContain("Variante A");
  });
  it("absence d'abord, jamais remplacée par la disponibilité ; sans droit Anträge : « nicht gelesen » comme hier", () => {
    const s = S([], null, { verf: verfuegbar("KW51", { 1: alle }), antraege: [{ id: "a", typ: "urlaub", status: "genehmigt", mitarbeiterId: "e01", von: "2026-12-15", bis: "2026-12-15" }] });
    expect(mangel(lauf(s, [VERF_SCHALTER])).slice(0, 3)).toEqual(["frei", "Abwesend", "frei"]);
    const m = teamEcranModell(s, { L: { ...L, darf: { plan: true } }, an: an(VERF_SCHALTER), auswahl: ["e01"] });
    expect(m.zeitraum.stundenBereit).toBeNull(); expect(m.texte.join(" ")).toContain("Abwesenheiten nicht gelesen");
  });
});

describe("D4 · 11 Std. de repos", () => {
  it("la constante est celle de la maison", () => { expect(RUHE_STANDARD).toBe(ARBZG_MINUTEN.ruhe); expect(RUHE_STANDARD).toBe(RUHE_MOTOR); });
  it("nuit de dimanche 22–6, semaine voisine : lundi pas libre et la plage est dite ; mardi libre", () => {
    const m = lauf(S([dienst(6, "22:00-06:00")], []), [RUHE_SCHALTER]);
    expect(mangel(m).slice(0, 2)).toEqual(["wegen 11 Std. Ruhe nur 17:00–24:00 Uhr möglich", "frei"]);
  });
  it("6 Std. par jour tiennent après 17:00 : libre, avec la plage en clair", () => {
    const m = lauf(S([dienst(6, "22:00-06:00")], []), [RUHE_SCHALTER], { stundenJeTag: 6 });
    expect(mangel(m)[0]).toBe("frei"); expect(m.texte).toContain("Ruhe, Mo 21.12.2026: Person MA-01 nur 17:00–24:00 Uhr.");
  });
  it("Schicht du soir puis Schicht tôt le lendemain : les deux côtés comptent", () => {
    const s = (a, b) => lauf(S([dienst(0, a), dienst(2, b)]), [RUHE_SCHALTER]);
    const mitte = s("14:00-22:00", "06:00-14:00"); expect(mangel(mitte)[1]).toBe("frei"); expect(mitte.texte).toContain("Ruhe, Di 15.12.2026: Person MA-01 nur 09:00–19:00 Uhr.");
    expect(mangel(s("16:00-24:00", "04:00-12:00"))[1]).toBe("wegen 11 Std. Ruhe nur 11:00–17:00 Uhr möglich");
    expect(mangel(s("22:00-10:00", "00:00-08:00"))[1]).toBe("wegen 11 Std. Ruhe nicht möglich");
    expect(mangel(s("08:00-16:00", "18:00-24:00"))[1]).toBe("frei");
  });
  it("Schicht annulée, ou d'un homonyme : aucun effet ; l'identité est le maId", () => {
    const ab = dienst(0, "22:00-06:00"); ab.days[0].status = "Storniert";
    expect(mangel(lauf(S([ab]), [RUHE_SCHALTER]))[1]).toBe("frei");
    expect(mangel(lauf(S([dienst(0, "22:00-06:00", ["Person MA-01", "e02"])]), [RUHE_SCHALTER])).slice(0, 2)).toEqual(["frei", "frei"]);
  });
  it("semaine voisine non lue et heure illisible : dit, jamais tu", () => {
    const t = lauf(S([dienst(1, "abends")]), [RUHE_SCHALTER]).texte.join(" ");
    expect(t).toContain("Ruhe am Mo 14.12.2026: Woche davor nicht gelesen, nicht geprüft."); expect(t).toContain("Woche danach nicht gelesen");
    expect(t).toContain("nicht geprüft, Uhrzeit der Nachbarschicht fehlt.");
  });
  it("nuit du changement d'heure : le repos se compte en heures réelles de Berlin", () => {
    const seg = (von, bis) => ({ von: Date.parse(von) / 6e4, bis: Date.parse(bis) / 6e4 });
    const p = ruhePlage([seg("2027-03-27T21:00:00Z", "2027-03-28T00:30:00Z")], "2027-03-28");
    expect(p.von).toBe(Date.parse("2027-03-28T11:30:00Z") / 6e4);
  });
});

describe("clés", () => {
  const s = () => S([dienst(0, "22:00-06:00")], null, { verf: { e01: { "2026-12-15": "nein" } } });
  it("AUS : rien n'est ajouté, le modèle d'hier ; lecteur en panne = AUS", () => {
    expect(regeln1222(s(), { an: an(), team: [], tage: [], montage: [] })).toEqual({});
    expect(regeln1222(s(), { an: () => { throw new Error("x"); }, team: [], tage: [], montage: [] })).toEqual({});
    const m = lauf(s(), []); expect(mangel(m)).toEqual(["schon eingeplant", ...Array(6).fill("frei")]); expect(Object.keys(m.quellen)).not.toContain("Verfügbarkeit");
  });
  it("chaque clé agit seule ; ensemble, « nicht verfügbar » passe devant le repos ; le plan ne change pas", () => {
    const x = s(), vor = JSON.stringify(x);
    expect(mangel(lauf(x, [RUHE_SCHALTER]))[1]).toContain("11 Std. Ruhe"); expect(mangel(lauf(x, [VERF_SCHALTER]))[1]).toBe(REGEL_TEXT.NICHT_VERFUEGBAR);
    expect(mangel(lauf(x, [RUHE_SCHALTER, VERF_SCHALTER]))[1]).toBe(REGEL_TEXT.NICHT_VERFUEGBAR); expect(JSON.stringify(x)).toBe(vor);
  });
});
