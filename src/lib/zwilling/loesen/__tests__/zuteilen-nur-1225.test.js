// FONCTIONS-1 (25.12.2026) · Ein Fahrzeug, ein Bett, eine Fahrt zuteilen darf nur die Einsatzleitung (und der Administrator). Der Dienst behält, was er ausführt und pflegt. Erfundene Welt.
import { afterEach, describe, expect, it } from "vitest";
import { alleLoesungen, darf, knoepfeFuer, loesungenFuer, planAufgabe, vorschlagSatz } from "../register.js";
import { ausfuehren, tuerenSetzen } from "../ausfuehren.js";
import { PLAN_TUEREN, planungNurSetzen, tuerArt, tuerOffen, teiltZu } from "../../planungNur1225.js";
import { ALLE_TUEREN } from "../tueren.js";
import { TUEREN as AUFGABE } from "../u-aufgabe-tueren.js";
const um = new Date("2026-12-22T08:00:00Z"), wer = (drole) => ({ drole, jetzt: um, name: "Test Person" });
const AUTO = { id: "fz-bedarf:7", name: "Ada Beispiel", tag: "2026-12-23" }, FAELLE = [["fahrzeug", AUTO, "fuhrpark"], ["bett", { id: "belegung:7", name: "Ada Beispiel" }, "unterkunft"], ["fahrt", { id: "ohnefahrt:2026-12-23:Süd", name: "Süd", tag: "2026-12-23" }, "fahrgemeinschaft"]];
const teilt = (u, d, drole) => loesungenFuer(u, [d], wer(drole)).filter((x) => teiltZu(x.loesung)), auf = (u, d, drole) => loesungenFuer(u, [d], wer(drole)).find((x) => x.loesung.aufgabe && !x.loesung.weiter);
afterEach(() => { planungNurSetzen(null); tuerenSetzen(null); });
describe("zuteilen darf nur die Einsatzleitung", () => {
  it("jede Tür der Liste gibt es, und an jeder hängt ein Knopf", () => { for (const p of Object.keys(PLAN_TUEREN)) { expect(ALLE_TUEREN[p], p).toBeTypeOf("function"); expect(alleLoesungen().some((l) => l.porte === p), p).toBe(true); } });
  it("aus : wie bisher ; an : kein anderes Profil teilt zu, Einsatzleitung und Administrator mit ihrem Schreibrecht schon", () => {
    const zut = alleLoesungen().filter((l) => teiltZu(l)); planungNurSetzen(false); expect(zut.filter((l) => l.recht.includes("fuhrpark")).every((l) => darf(l, wer("fuhrpark")))).toBe(true);
    planungNurSetzen(true); for (const d of ["chefin", "fuhrpark", "unterkunft", "fahrgemeinschaft", "verwaltung"]) expect(zut.filter((l) => darf(l, wer(d))).map((l) => l.id), d).toEqual([]);
    expect(zut.every((l) => darf(l, wer("master")))).toBe(true); expect(zut.filter((l) => !l.recht.includes("fuhrpark")).every((l) => darf(l, wer("einsatzleiter")))).toBe(true);
  });
  it("was schon geplant ist, führt der Dienst weiter aus", () => {
    planungNurSetzen(true); const ja = (id, d) => darf(alleLoesungen().find((l) => l.id === id), wer(d));
    for (const id of ["fahrzeug-werkstatt", "fahrzeug-tuev", "fahrzeug-bereit", "uebernahme-weg"]) expect(ja(id, "fuhrpark"), id).toBe(true);
    for (const id of ["aufenthalt-auszug", "haus-uk-bett-gilt", "bett-nicht-noetig"]) expect(ja(id, "unterkunft"), id).toBe(true); expect(ja("zusage-fahrt-eintragen", "fahrgemeinschaft")).toBe(true); expect(ja("planbedarf-ausgeben", "material")).toBe(true);
  });
  it.each(FAELLE)("%s : der Dienst und die Geschäftsführung geben die Aufgabe an die Einsatzleitung und lesen, wer entscheidet", (u, d, dienst) => {
    planungNurSetzen(true); for (const p of [dienst, "chefin"]) { expect(teilt(u, d, p)).toEqual([]); expect(!!vorschlagSatz(u, [d], wer(p))).toBe(true); const a = auf(u, d, p); expect(a.loesung.knopf()).toBe("Aufgabe an die Einsatzleitung"); expect(a.loesung.wirkung(1)).toMatch(/^Die Einsatzleitung bekommt eine Aufgabe (?:bis morgen|für heute): /); }
    expect(!!vorschlagSatz(u, [d], wer("einsatzleiter"))).toBe(false); expect(auf(u, d, dienst).loesung.knopf()).not.toMatch(/meine Aufgaben/); planungNurSetzen(false); expect(!!vorschlagSatz(u, [d], wer(dienst))).toBe(false); expect(teilt(u, d, dienst).length).toBeGreaterThan(0);
  });
  it("Bett und Fahrt teilt die Einsatzleitung selbst zu ; ihr Entscheid über ein Fahrzeug geht an den Fuhrpark, nicht im Kreis", () => {
    planungNurSetzen(true); expect(teilt(...FAELLE[1].slice(0, 2), "einsatzleiter").length).toBeGreaterThan(0); expect(teilt(...FAELLE[2].slice(0, 2), "einsatzleiter").length).toBeGreaterThan(0);
    const a = auf("fahrzeug", AUTO, "einsatzleiter").loesung; expect(a.knopf()).toBe("Aufgabe an den Fuhrpark"); expect(a.args([AUTO])).toMatchObject({ an: "fuhrpark", ursache: "zu_fahrzeug", heute: false, notiz: "Im Auftrag der Einsatzleitung: bitte eintragen." });
  });
  it("die Zeile der Liste trägt die Aufgabe nur, wo die Einsatzleitung entscheidet", () => {
    const t = (d) => planAufgabe("fahrzeug", [AUTO], wer(d)); planungNurSetzen(true); expect(["fuhrpark", "chefin", "einsatzleiter", "master"].map(t)).toEqual([true, true, true, false]); expect(planAufgabe("fahrzeug", [{ id: "tuev:9", name: "XX-AB 123" }], wer("fuhrpark"))).toBe(false); planungNurSetzen(false); expect(t("fuhrpark")).toBe(false);
  });
  it("fehlt das Fahrzeug schon heute, gilt die Aufgabe heute, auch wenn die Zeile keinen Tag nennt", () => {
    planungNurSetzen(true); const h = (von) => auf("fahrzeug", { id: `fz-bedarf:2026-12-21:p-7:${von}_2026-12-27`, name: "Süd" }, "fuhrpark").loesung.args([]).heute; expect([h("2026-12-22"), h("2026-12-23")]).toEqual([true, false]);
  });
  it("die Aufgabe trägt den Vorschlag ; der alte Knopf schreibt nichts mehr", async () => {
    planungNurSetzen(true); const a = auf("fahrzeug", AUTO, "fuhrpark").loesung.args([AUTO]); expect(a.wahl).toEqual([["fz-bedarf:7", "rsBedarfWahl"]]); expect(a.je).toEqual({ "fz-bedarf:7": "Ada Beispiel" });
    const alt = ALLE_TUEREN.rsBedarfWahl, altS = ALLE_TUEREN.rsBedarfWahlSaetze, { koordinationRepository } = await import("../../../../modules/koordination/repository.js"), war = koordinationRepository.todoSpeichern; let t = null;
    const nimm = () => AUFGABE.aufgabeGeben(a, wer("fuhrpark")); try { ALLE_TUEREN.rsBedarfWahlSaetze = async ({ dinge }) => [`Für Ada Beispiel (${dinge.length}) ist kein passendes Fahrzeug frei.`]; koordinationRepository.todoSpeichern = async (x) => { t = x; return { id: "t1" }; }; await nimm(); expect(t.beschreibung).toBe("Für Ada Beispiel (1) ist kein passendes Fahrzeug frei.\nDas entscheidet: Einsatzleitung."); ALLE_TUEREN.rsBedarfWahlSaetze = async () => { throw new Error("ungelesen"); }; ALLE_TUEREN.rsBedarfWahl = async () => [["f1", "XX-AB 123 · Bus", ""]]; koordinationRepository.todoSpeichern = async (x) => { t = x; return { id: "t1" }; }; await AUFGABE.aufgabeGeben(a, wer("fuhrpark")); } finally { ALLE_TUEREN.rsBedarfWahl = alt; ALLE_TUEREN.rsBedarfWahlSaetze = altS; koordinationRepository.todoSpeichern = war; }
    expect(t).toMatchObject({ titel: "Fahrzeug zuteilen: Ada Beispiel", besitzerRolle: "einsatzleiter", deadline: "2026-12-23", beschreibung: "Vorschlag: XX-AB 123 · Bus.\nDas entscheidet: Einsatzleitung." });
    let da = 0; tuerenSetzen({ rsBedarfGeben: async ({ dinge }) => { da += 1; return { getan: dinge, nicht: [], text: "x" }; } }); const r = await ausfuehren({ ursache: "fahrzeug", loesung: "fahrzeug-bedarf-frei", dinge: [AUTO], wer: wer("fuhrpark") }); expect(r.ok).toBe(false); expect(da).toBe(0);
  });
  it("Wily liest dieselbe Liste : zuteilen und planen, Lohn, und was beim Dienst bleibt", () => {
    for (const p of [...Object.keys(PLAN_TUEREN), "planSchreiben", "fahrtenPlanen", "unterkunftBelegen", "materialAusgeben"]) expect(tuerArt(p), p).toBe("planung"); expect(tuerArt("lohnSchritt")).toBe("lohn"); for (const p of ["rsAusgeben", "pbAusgeben", "rsUebergabeNeu", "btGilt", "planungErinnern", ""]) expect(tuerArt(p), p).toBe(null);
    planungNurSetzen(true); expect([tuerOffen("planSchreiben", "chefin"), tuerOffen("planSchreiben", "einsatzleiter"), tuerOffen("lohnSchritt", "chefin"), tuerOffen("planSchreiben", "")]).toEqual([false, true, true, true]); planungNurSetzen(false); expect(tuerOffen("planSchreiben", "chefin")).toBe(true);
  });
  it("der volle Knopf ist nie eine Ablehnung", () => { planungNurSetzen(true); const k = knoepfeFuer("ja", [{ id: "fzwunsch:1", name: "Ada Beispiel" }], wer("fuhrpark")).knoepfe; if (k.length) expect(k[0].id).not.toMatch(/nein$/); });
});
