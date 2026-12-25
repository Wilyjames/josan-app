// Chef, 25.12. : « la planification et le salaire, c'est toujours des recommandations, jamais automatiquement ; seule l'Einsatzleitung planifie. »
import { describe, expect, it, vi, beforeEach, afterAll } from "vitest"; import fs from "node:fs";
vi.mock("../../modules/assistent/handelnKonto.js", async (o) => ({ ...(await o()), kontoHandelnAn: () => true }));
const { tuerArt, planungNurSetzen } = await import("../../lib/planungNurEl1225.js"); const N = await import("../../modules/assistent/voll1224/nurVorschlag1225.js"); const { bueroBefehl, bueroLesen } = await import("../../modules/assistent/handelnBuero.js");
const karte = (...p) => ({ auftrag: { id: "x", schritte: p.map((porte) => ({ porte, args: {}, text: porte })) }, entwurf: { zeilen: [["Wer", "Cleo Musterfeld"]] }, pruefungen: [] });
const jetzt = new Date("2026-12-25T12:00:00Z"), els = (d) => ({ drole: d, person: { name: "Eva Probe" } });
beforeEach(() => planungNurSetzen(true)); afterAll(() => planungNurSetzen(null));
describe("Planung und Lohn : immer ein Vorschlag", () => {
  it("jede Planungstür und jede Lohntür wartet auf ihren Druck, auch neben einer Nachricht", () => {
    for (const p of ["planSchreiben", "planSchichtAnlegen", "planSenden", "fahrzeugPeriode", "fahrzeugTausch1225", "fahrtBestaetigen", "fahrtenPlanen", "unterkunftBelegen", "wochenzielSetzen"]) { expect(N.vorschlagArt(karte("sende", p)), p).toBe("planung"); expect(N.nurMitDruck(karte(p))).toBe(true); }
    for (const p of ["stundensatzSetzen", "istZeitenFreigeben", "istNachPlan", "vorschussEintragen", "azkMonatsentscheidSetzen", "loehneFreigeben", "monatSchliessen", "bueroStundenEintragen"]) expect(N.vorschlagArt(karte(p)), p).toBe("lohn");
  });
  it("Nachrichten, Erinnerungen, Kraftstoff, TÜV, Aufgaben und was der Mitarbeiter selbst tut : wie gestern", () => {
    for (const p of ["sende", "aufgabeAnlegen", "tankbelegFreigeben", "fahrzeugTuevSetzen", "maAntragSenden", "maTausch", "lohnAufgabe", "rsUebergabeErinnern", "abwesenheitEntscheiden"]) expect(N.nurMitDruck(karte(p)), p).toBe(false);
  });
  it("nur Einsatzleitung und Administrator ; die anderen bekommen den Vorschlag als Aufgabe", () => {
    for (const d of ["einsatzleiter", "master"]) expect(N.nurAlsVorschlag(karte("planSchreiben"), { satz: "x", kontext: els(d), jetzt }).antwort).toBeUndefined();
    for (const d of ["chefin", "teamleiter", "fuhrpark", "verwaltung", "lohn"]) { const b = N.nurAlsVorschlag(karte("planSchreiben"), { satz: "Setz Cleo am Montag auf Musterstadt Gbf ein.", kontext: els(d), jetzt }); expect(b.blockiert).toBe(true); expect(b.antwort.saetze[0].text).toBe("Das entscheidet die Einsatzleitung."); expect(b.antwort.vorschlaege[0].text).toBe("Aufgabe an Einsatzleitung"); expect(bueroBefehl(b.antwort.vorschlaege[0].frage, { welt: { data: { weeks: [] } }, kontext: els(d) }).buero.id).toBe("aufgabe"); }
    expect(N.nurAlsVorschlag(karte("planSchreiben"), { satz: "Setz Cleo ein", kontext: els("qm"), jetzt }).antwort.vorschlaege[0].frage).toMatch(/^Frag die Einsatzleitung: /);
  });
  it("ausgeben, umlagern, mieten : eigener Druck, aber das Fach sagt Ja", () => { for (const p of ["materialAusgeben", "materialUmlagern", "mieteAnlegen", "vorschlagUebernehmen"]) { const k = karte(p); expect([p, N.nurMitDruck(k), N.nurAlsVorschlag(k, { satz: "x", kontext: els("material"), jetzt }) === k]).toEqual([p, true, true]); } });
  it("eine Quelle : die anderen reichen sie nur weiter", async () => { const E = await import("../../lib/planungNurEl1225.js"), Z = await import("../../lib/zwilling/planungNur1225.js"), P = await import("../../modules/planspielFassung/rechte/planspielRechte.js"), A = await import("../../modules/autopilotPlanung/schalter.js"), V = await import("../../lib/vernetzung/nurVorschlag1225.js"); expect(Z.darfPlanen).toBe(E.darfPlanen); expect([P.PLANUNG_SCHALTER, A.NUR_VORSCHLAG_SCHALTER, V.NUR_EINSATZLEITUNG_SCHALTER, P.PLANT_NUR]).toEqual([E.PLANUNG_NUR, E.PLANUNG_NUR, E.PLANUNG_NUR, E.ENTSCHEIDET]); });
  it("Lohn : wer Ja sagt, ändert sich hier nicht", () => { const k = karte("stundensatzSetzen"); expect(N.nurAlsVorschlag(k, { satz: "x", kontext: els("lohn"), jetzt })).toBe(k); });
  it("ein Profil ohne das Recht liest nichts und hört gleich, wer entscheidet", async () => {
    const o = { welt: { data: { stammdaten: { mitarbeiter: [], kunden: [], baustellenAdr: {} }, weeks: [] } }, kontext: els("lohn"), jetzt }, b = bueroBefehl("Weise Cleo Musterfeld am Montag den Kombi 3 zu", o); expect(b.buero.id).toBe("fahrzeug");
    expect((await bueroLesen(b, o)).antwort.saetze[0].text).toBe("Das entscheidet die Einsatzleitung.");
  });
  it("« Ja zu allen » lässt Planung und Lohn stehen und führt den Rest aus", () => { const l = [{ befehl: karte("sende") }, { befehl: karte("planSchreiben") }, { befehl: karte("vorschussEintragen") }], r = N.jaAufteilen(l); expect(r.los).toEqual([l[0]]); expect(r.warten).toEqual([l[1], l[2]]); expect(N.mitEinzeln(N.mitEinzeln(l[1].befehl)).pruefungen).toHaveLength(1); });
  it("Schlüssel aus : alles wie gestern", () => { planungNurSetzen(false); const k = karte("planSchreiben"); expect(N.nurMitDruck(k)).toBe(false); expect(N.nurAlsVorschlag(k, { satz: "x", kontext: els("lohn"), jetzt })).toBe(k); expect(N.jaAufteilen([{ befehl: k }]).warten).toEqual([]); });
  it("die Knöpfe des Zwillings : dieselbe Regel, und « Ja » nach einer Antwort drückt keinen Knopf, der plant", async () => {
    const { darf, alleLoesungen } = await import("../../lib/zwilling/loesen/register.js"), wer = (d) => ({ drole: d, name: "Eva Probe", schreibRechte: null }), plan = alleLoesungen().filter((l) => tuerArt(l.porte) === "planung"); expect(plan.length).toBeGreaterThan(12);
    for (const l of plan) for (const d of ["chefin", "fuhrpark", "verwaltung", "unterkunft", "fahrgemeinschaft", "teamleiter"]) expect([l.id, d, darf(l, wer(d))]).toEqual([l.id, d, false]);
    expect(darf(plan.find((l) => l.id === "plan-senden"), wer("einsatzleiter"))).toBe(true); expect(N.knopfWartet("plan-senden")).toBe(true); expect(N.knopfWartet("zusage-erinnern")).toBe(false);
    planungNurSetzen(false); expect(plan.some((l) => darf(l, wer("fuhrpark")))).toBe(true); expect(N.knopfWartet("plan-senden")).toBe(false);
  });
  it("zurücknehmen einer Planung : dasselbe Recht ; eine Karte, der noch etwas fehlt, sagt es auch", () => { const k = { buero: { id: "uk_buchen", satz: "Bring Cleo im Haus unter" }, auftrag: { schritte: [{ porte: "", args: {} }] }, blockiert: true, pruefungen: [] }; expect(N.planVerboten(k, els("unterkunft"))).toBe(true); expect(N.planVerboten(k, els("einsatzleiter"))).toBe(false); expect(fs.readFileSync("src/modules/assistent/components/AssistentFrage.jsx", "utf8")).toMatch(/befehlZurueck = async[\s\S]{0,120}planVerboten/); });
  it("der Schirm : kein « Ja » im selben Satz, kein fremdes Profil", () => { const t = fs.readFileSync("src/modules/assistent/components/AssistentFrage.jsx", "utf8"); expect(t).toMatch(/if \(sofort && !b2\.blockiert && !nurMitDruck\(b2\)/); expect(t).toMatch(/if \(planVerboten\(x\.befehl, kontext\)\) \{[^\n]*return; \}/); expect(t).toMatch(/jaAufteilen\(u\.alle\)/); });
});
