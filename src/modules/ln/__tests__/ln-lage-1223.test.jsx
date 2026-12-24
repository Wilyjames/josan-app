// S5-LAGE · 23.12.2026 — Leistungsnachweise : la situation d'abord (clé ln:lage_zuerst_1223, AUS). Personnes et lieux inventés.
import { describe, it, expect, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { zaehlen } from "../../gemeinsam/info/info.js";
import { lnLage, lnLageAn, LN_LAGE_SCHALTER } from "../lnLage1223.js";
import LnLage from "../components/LnLage.jsx";
const e = (key, d, stand, mehr = {}) => ({ key, d, bi: 0, dd: new Date(2030, 0, 7 + d, 12), title: "Musterstadt Gbf", kunde: "Kunde Eins", anr: "A-1", uhrzeit: "07:00-15:00", team: ["A", "B"], teamFns: [{ name: "Mio Muster", funktion: "150 SA" }, { name: "B", funktion: "100 SI" }], sakra: "Mio Muster", nachweisPflichtig: true, zaehlt: true, needsLn: true, needsRe: true, lnStatus: "angefordert", lnStand: stand, ...mehr });
const liste = [e("1", 0, "fehlt"), e("2", 1, "fehlt"), e("3", 1, "fehlt", { title: "Testdorf BÜ", sakra: "Ida Probe", teamFns: [{ name: "Ida Probe", funktion: "150 SA" }] }), e("4", 0, "fehlt", { lnStatus: "abgelehnt", motiv: "Unterschrift fehlt" }),
  e("5", 1, "pruefen", { lnStatus: "eingereicht" }), e("6", 4, "kommt"), e("7", 0, null, { needsLn: false, lnStatus: "akzeptiert" }), e("8", 0, null, { needsLn: false, needsRe: false, lnStatus: "akzeptiert" }), e("9", 2, null, { nachweisPflichtig: false, zaehlt: false, needsLn: false, needsRe: false })];
const file = { karten: [liste[4]], anfragen: [], dossiers: [{ id: "d", baustelle: "Probeheim" }] };
describe("Leistungsnachweise : was jetzt zählt", () => {
  afterEach(() => _readFromFuerBank({}));
  it("ausgeliefert AUS", () => { _readFromFuerBank({}); expect(lnLageAn()).toBe(false); _readFromFuerBank({ [LN_LAGE_SCHALTER]: "an" }); expect(lnLageAn()).toBe(true); });
  it("eine Ursache = eine Zeile : je Sakra, die Absagen, die Prüfung, der Eingang, die Freigabe ; jede Zahl = ihre Liste, kein Tag zweimal bei « fehlt »", () => {
    const { punkte, satz } = lnLage({ liste, file });
    expect(punkte.map((p) => [p.id, p.anzahl])).toEqual([["fehlt:Mio Muster", 2], ["fehlt:Ida Probe", 1], ["abgelehnt", 1], ["pruefen", 1], ["eingang", 1], ["re", 1]]);
    for (const p of punkte) expect(p.eintraege.length).toBe(p.anzahl);
    const fehl = punkte.filter((p) => /^(fehlt|abgelehnt)/.test(p.id)).flatMap((p) => p.eintraege.map((x) => x.id)); expect(fehl.sort()).toEqual(liste.filter((x) => x.lnStand === "fehlt").map((x) => x.key));
    expect(punkte[0]).toMatchObject({ stunden: 32, seit: "07.01.2030", folge: "Ohne Nachweis gibt es keine Rechnung: 32 geplante Std." }); expect(punkte[2].warum).toBe("Unterschrift fehlt");
    expect(satz).toBe("Für 2 von 8 Einsatztagen ist der Leistungsnachweis da, 4 fehlen, 1 wartet auf eine Entscheidung, 1 kommt noch, weil die Schicht nicht beendet ist.");
    // sechs réponses sur sept : l'app ne tient pas d'échéance pour un Nachweis, la ligne le dit
    for (const p of punkte) expect(zaehlen(p)).toBeGreaterThanOrEqual(6);
  });
  it("une heure illisible ne devient pas 0 ; pas lu : rien ; Postfach pas lu : dit", () => {
    expect(lnLage({ liste: [e("1", 0, "fehlt", { uhrzeit: "früh" })] }).punkte[0].folge).toBe("Ohne Nachweis gibt es keine Rechnung"); expect(lnLage({ liste: null })).toBe(null);
    const l = lnLage({ liste, file: { ...file, karten: [{ ...liste[4], key: "07.01-13.01.30|2|1", fileId: "x-1" }] } }); expect(l.deckt.ln_ruecklauf_zu_pruefen).toEqual({ n: 1, ids: ["kl:07.01-13.01.30|2#x-1"] });
    expect(l.menue).toEqual([{ n: 5, dazu: ["Eingänge ohne Tag", "ohne Rechnung"] }, { n: 4, dazu: ["Nachweise zu entscheiden", "Eingänge ohne Tag", "ohne Rechnung"] }]);
    expect(lnLage({ liste, gelesen: false }).hinweis).toContain("noch nicht gelesen"); expect(lnLage({ liste: [] })).toMatchObject({ punkte: [], satz: "In dieser Woche ist kein Leistungsnachweis nötig." });
  });
  it("à l'écran : la phrase, puis les lignes", () => { const h = renderToStaticMarkup(<LnLage liste={liste} file={file} gelesen onSeg={() => {}} />); expect(h.indexOf("ln-lage-satz")).toBeLessThan(h.indexOf("data-info=\"fehlt:Mio Muster\"")); expect(h).toContain("2 Leistungsnachweise fehlen"); });
});
