// WILY LÖST (josan:loesung_knopf_1224, 24.12.2026) : après chaque réponse qui montre un problème, un bouton ; sa phrase est un ordre que Wily exécute déjà, pour CE profil. Noms INVENTÉS.
import { describe, it, expect, vi, beforeEach } from "vitest";
const KARTE = {};
vi.mock("../../../../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
import { schalterLeserSetzen } from "../../../../schalterKarte.js";
import { FOLGEN, FOLGEN_STADT, wasJetzt } from "../folgen.js";
import { loesungFuer, worteDerZeile, OEFFNEN, DIREKT, AN, LOESUNG_SCHALTER } from "../loesung1224.js";
import { darfFrage, frageAnsicht, frageAntworten } from "../index.js";
import { LESER } from "../leser/index.js";
import { formulieren } from "../../../formulierung.js";
import { ansichtenVon, DROLE_ORDER, DROLE_LABEL } from "../../../../roles.js";
import { bueroBefehl } from "../../../../../modules/assistent/handelnBuero.js";
import { abteilungIm } from "../../../../../modules/assistent/handelnBueroHilfe.js";
import { empfaengerBefehl } from "../../../../../modules/assistent/handelnEmpfaenger.js";
import { auftragAusSatz } from "../../../auftragAusSatz.js";
import { woerterDerWelt } from "../../../faktenraum.js";
import { unterwegs } from "../../../../../modules/assistent/unterwegs.js";
import { gesteLesen } from "../../../../../modules/planspielFassung/stadtSprechen/frage.js";

const JETZT = new Date("2026-12-24T10:00:00Z"), WELT = { wissen: {}, data: { stammdaten: { mitarbeiter: [{ id: "m1", name: "Alba Testmann" }] }, weeks: [] } };
const ZEILE = { "plan-f4": "Alba Testmann: Freitag, 25.12.2026, 06:00–14:00, Testdorf", "plan-f6": "Freitag, 25.12.2026, Testdorf, 06:00–14:00: 1 × SI offen", "pers-f6": "Alba Testmann: Abwesenheit 24.12.2026 bis 26.12.2026, steht an 2 Tagen noch im Wochenplan", "plan-f8": "Alba Testmann: 24.12.2026 bis 26.12.2026, steht noch im Wochenplan", "pers-f1": "Alba Testmann: Ausweis, bis 30.12.2026 (in 6 Tagen)", "fz-f2": "MU-ST 1: bei Alba Testmann, ohne Protokoll", "unt-f1": "Alba Testmann: Testdorf, 28.12.2026 bis 30.12.2026, 2 Nächte", "fg-f2": "Alba Testmann: Testdorf, dorthin ist keine Fahrt eingetragen", "kom-f3": "Alba Testmann: Freitag, 25.12.2026, Testdorf", "plan-f5": "Alba Testmann: nur 8 Stunden Ruhe, 24.12.2026 14:00–22:00, dann 25.12.2026 06:00–14:00", "mat-f3": "Signalhorn, Testdorf: es fehlen 3 Stück (gebraucht 5 Stück, im Lager 2)", "mat-f7": "Signalhorn: 3 von mindestens 5, 2 Stück fehlen zum Mindestbestand", "lohn-f7": "Tankbeleg: Alba Testmann, 20.12.2026" };
/** Une réponse qui déclenche « Was jetzt? » pour cette question. */
const KOPF = { "pers-f5": "kein Anspruch eingetragen", "ln-f7": "3 warten auf die Prüfung", "lohn-f10": "nicht mehr aktuell", "lohn-f15": "noch abzuziehen", "lohn-f16": "noch nicht freigegeben", "lohn-f17": "Stundensatz fehlt bei 2", "wi-f10": "2 überfällig", "fg-f2": "noch keinen Platz" };
/** L'écran que le lecteur nomme : le premier des siens que ce profil a (koo-f3 : « Meine Aufgaben » pour qui n'a pas « Alle »). */
const schirm = (id, p) => { const l = [].concat((LESER[id] || {}).ansicht || frageAnsicht(id) || []), m = ansichtenVon(p || "chefin") || []; return l.find((v) => m.includes(v)) || l[0]; };
const antwort = (id, p) => ({ gemessen: true, kopf: KOPF[id] || "2 sind offen.", zeilen: [{ text: ZEILE[id] || "Eine Zeile" }], ziel: { view: schirm(id, p) } });
const frag = (id, drole, a = antwort(id, drole)) => loesungFuer(id, a, { kontext: { drole }, titel: LESER[id] ? LESER[id].titel : "", morgen: "25.12.2026", tag: "24.12.2026" });
beforeEach(() => { for (const k of Object.keys(KARTE)) delete KARTE[k]; Object.assign(KARTE, { "josan:zwilling_eins_1223": "an", "smart.staffelstab_lage": "ein", [LOESUNG_SCHALTER]: "an" }); schalterLeserSetzen(() => KARTE); });

/** La phrase est-elle un ordre lisible, permis à ce profil ? */
function istOrdre(satz, drole) {
  const kontext = { drole, person: { name: "X" } }, b = bueroBefehl(satz, { welt: WELT, kontext, jetzt: JETZT });
  if (b) return b.buero ? (b.buero.fremd || b.buero.unklar ? `fremd:${b.buero.id}` : b.buero.id) : (b.entwurf && b.entwurf.art) || "?";
  if (gesteLesen(satz, () => null)) return "genehmigen";
  const a = empfaengerBefehl(auftragAusSatz(satz, { tueren: { sende: async () => ({}), gehZu: () => {}, empfaengerFuer: async () => null }, woerter: woerterDerWelt(WELT), jetzt: JETZT.toISOString() }), satz, { welt: WELT, jetzt: JETZT }); return a && a.gruppe ? "gruppe" : null;
}
describe("der Knopf, der es löst", () => {
  it("clé AUS : aucune réponse ne change", () => { delete KARTE[LOESUNG_SCHALTER]; for (const id of Object.keys(FOLGEN)) for (const p of DROLE_ORDER) expect(frag(id, p)).toBe(null); });
  it("chaque question à problème, chaque profil qui la voit : la phrase est un ordre permis ; sinon c'est à lui et l'écran s'ouvre", async () => {
    const falsch = [], ohne = [], direkt = [], auf = []; let n = 0;
    for (const id of [...Object.keys(FOLGEN), ...Object.keys(FOLGEN_STADT)]) for (const p of DROLE_ORDER) {
      if (FOLGEN[id] ? !darfFrage(id, { drole: p }) : p !== "chefin") continue;
      const e = FOLGEN[id] || FOLGEN_STADT[id]; if (!wasJetzt(id, antwort(id), p).length) { falsch.push(`${id} ${p}: kein Fall im Essai`); continue; }
      n++; const r = frag(id, p); if (!r) { if (e.dran && e.dran !== p && e.dran !== "master") falsch.push(`${id} ${p}: kein Knopf`); else ohne.push(`${id} ${p}`); continue; } if (DIREKT[id] && !/^(Weise|Frag) /.test(r.satz)) direkt.push(`${id} ${p}: ${istOrdre(r.satz, p)}`);
      if (r.ziel) { if (!(ansichtenVon(p) || []).includes(r.ziel.view)) falsch.push(`${id} ${p}: ${r.ziel.view} gehört nicht zu diesem Profil`); auf.push(`${id} ${p}`); expect(r.text).toMatch(/^Ja, .+ öffnen$/); continue; }
      const o = istOrdre(r.satz, p); if (!o || o.startsWith("fremd")) falsch.push(`${id} ${p}: ${o} « ${r.satz} »`);
      expect(r.text).toMatch(/^Ja\b/); expect(r.frage).toMatch(/\?$/);
    }
if (process.env.MESURE) (await import("node:fs")).writeFileSync(process.env.MESURE, `${n} réponses, ${n - ohne.length} avec un bouton\nsans : ${ohne.join(", ")}\nfalsch : ${falsch.join(" | ")}\nouvre : ${auf.join(", ")}\ndirect : ${direkt.join(", ")}\n`);
    expect(ohne).toEqual([]); expect(auf.length).toBeGreaterThan(40); expect(direkt.length).toBeGreaterThan(15);
    expect(falsch).toEqual([]);
  });
  it("la tâche d'un autre service ne porte aucun nom ni aucun mot des lignes", () => {
    for (const id of Object.keys(FOLGEN)) for (const p of DROLE_ORDER) { const r = darfFrage(id, { drole: p }) && frag(id, p); if (r && /^(Weise|Frag) /.test(r.satz)) expect([id, /Alba|Testmann|Eine Zeile|€/.test(r.satz)]).toEqual([id, false]); }
  });
  it("chaque service nommé est celui que Wily lit", () => { for (const [p, l] of Object.entries(AN)) for (const w of l) expect([w, abteilungIm(w)]).toEqual([w, p]); for (const id of Object.keys(DIREKT)) expect([id, !!(FOLGEN[id])]).toEqual([id, true]); expect(Object.keys(AN).every((p) => DROLE_LABEL[p])).toBe(true); });
  it("la phrase finit par la question, et « Mach das » ou « Ja » rend l'ordre", () => {
    const n = frag("ln-f1", "lnb"), f = formulieren({ erkannt: true, refus: null, antwort: { art: "wissen", katalog: "ln-f1", titel: "LN", quelle: "Plan", domain: "x", ...antwort("ln-f1"), nachfrage: n } }, "de");
    expect(f.saetze.at(-1).text).toBe("Soll ich die fehlenden Leistungsnachweise anmahnen?"); expect(f.saetze.some((s) => !s.text)).toBe(false);
    for (const t of ["Mach das", "Ja", "ok"]) expect([t, (unterwegs(t, { kontext: { drole: "lnb" }, welt: null, faden: [{ id: "a", f }] }) || {}).satz]).toEqual([t, "Mahne die fehlenden Leistungsnachweise an"]);
  });
  it("rien à résoudre : pas de bouton (aucune ligne, pas lu, un bouton déjà sur la ligne, app du Mitarbeiter)", () => {
    expect(frag("ln-f1", "lnb", { gemessen: true, zeilen: [] })).toBe(null); expect(frag("ln-f1", "lnb", { gemessen: false, zeilen: [{ text: "a" }] })).toBe(null);
    expect(frag("ln-f1", "lnb", { gemessen: true, zeilen: [{ text: "a", tun: { text: "x" } }] })).toBe(null); expect(frag("ln-f1", null)).toBe(null); expect(typeof frageAntworten).toBe("function");
  });
  it("à toi de décider : la première ligne s'ouvre à l'endroit exact ; « Ja », « Mach das » ouvrent, « Nein » n'ouvre rien ; rien n'est écrit", () => {
    const ziel = { view: "plan", weekTag: "kw52", bi: 3 }, a = { gemessen: true, kopf: "1 Schicht ist unvollständig.", zeilen: [{ text: "Fr 25.12.2026, Testdorf: Uhrzeit fehlt", ziel }], ziel: { view: "plan" } }, r = frag("plan-f7", "einsatzleiter", a);
    expect(r).toEqual({ wer: "", frage: "Soll ich die Schicht öffnen: Testdorf?", text: "Ja, Schicht öffnen", satz: "Öffne Wochenplan", ziel, worte: ["Testdorf"] });
    const f = formulieren({ erkannt: true, refus: null, antwort: { art: "wissen", katalog: "plan-f7", titel: "x", quelle: "Plan", domain: "x", ...a, nachfrage: r } }, "de"), sag = (t) => unterwegs(t, { kontext: { drole: "einsatzleiter" }, welt: null, faden: [{ id: "a", f }] });
    for (const t of ["Mach das", "Ja"]) expect([t, sag(t).genau.ziel]).toEqual([t, ziel]); expect(sag("Nein").f.saetze[0].text).toBe("Gut, ich öffne nichts.");
    expect(loesungFuer("pers-f5", { gemessen: true, kopf: KOPF["pers-f5"], zeilen: [], ziel: { view: "urlaubverw" }, stelle: "Alba Testmann" }, { kontext: { drole: "verwaltung" } }).frage).toBe("Soll ich das Urlaubskonto öffnen: Alba Testmann?");
    expect(frag("lohn-f16", "lohn", { gemessen: true, kopf: KOPF["lohn-f16"], zeilen: [{ text: "x" }], ziel: { view: "gibtesnicht" } })).toBe(null);   // un écran que le profil n'a pas ne se promet pas
  });
  it("les mots d'une ligne la retrouvent, jamais un jour ni une heure ; chaque question qui peut être à soi a son mot", () => {
    expect(worteDerZeile("Alba Testmann, Testdorf: seit 20.12.2026")).toEqual([["Alba Testmann", "Testdorf"], "Alba Testmann", "Testdorf"]); expect(worteDerZeile("Pension Test, November 2026: 400 €, überfällig")).toEqual(["Pension Test"]); expect(worteDerZeile("24.12.2026: x")).toEqual([]);
    expect(worteDerZeile("XX-UE 101 (Kastenwagen 2 (Übung)): bis 18.12.2026")).toEqual(["XX-UE 101"]); expect(worteDerZeile("Panne XX-UE 104 (Bus 5), 23.12.2026: offen")).toEqual(["XX-UE 104"]); expect(worteDerZeile("Gesa Test an das Büro: seit 10:33")).toEqual(["Gesa Test"]); expect(worteDerZeile("Rechnung UE-1 – Testdorf: überfällig")).toEqual([["UE-1", "Testdorf"], "UE-1", "Testdorf"]); expect(worteDerZeile("Zwei Speicher der App stimmen nicht überein, das ist noch nicht geklärt")).toEqual([]);
    for (const id of Object.keys(OEFFNEN)) expect([id, !!(FOLGEN[id] || FOLGEN_STADT[id])]).toEqual([id, true]);
  });
  it("un appui suffit pour une tâche, une demande, un rappel ; jamais pour le plan, l'argent, un lit ou un congé", () => {
    const falsch = []; for (const id of [...Object.keys(FOLGEN), ...Object.keys(FOLGEN_STADT)]) for (const p of DROLE_ORDER) { if (FOLGEN[id] ? !darfFrage(id, { drole: p }) : p !== "chefin") continue; const r = frag(id, p); if (!r || r.ziel) continue; if (!!r.sofort !== /^(?:Weise|Frag|Bestell|Erinnere|Mahne|Fordere)\b/.test(r.satz) && r.satz !== "Fordere die fehlenden Angaben an") falsch.push(`${id} ${p}: ${r.satz}`); }
    expect(falsch).toEqual([]);
  });
  it("le rappel dit combien, ou qui : les personnes montrées", () => {
    const z = (n) => ({ text: `${n}: Freitag, 25.12.2026, 06:00–14:00, Testdorf` }), a = (kopf, ...n) => frag("plan-f4", "einsatzleiter", { gemessen: true, kopf, zeilen: n.map(z) });
    expect(a("2 Zusagen fehlen.", "Alba Testmann", "Joris Probe")).toMatchObject({ text: "Ja, 2 Personen erinnern", sofort: { nur: [z("Alba Testmann").text, z("Joris Probe").text], wer: ["Alba Testmann", "Joris Probe"] } });
    expect(a("1 Zusage fehlt.", "Alba Testmann").text).toBe("Ja, Alba Testmann erinnern"); expect(a("12 Zusagen fehlen.", "Alba Testmann", "Joris Probe").frage).toBe("Soll ich diese 2 Personen jetzt erinnern?");
  });
  it("eine Bitte ist richtiges Deutsch : Verb klein, Nomen groß, das Thema in Klammern", () => {
    const l = [...Object.keys(FOLGEN)].flatMap((id) => DROLE_ORDER.map((p) => (darfFrage(id, { drole: p }) ? null : frag(id, p)))).filter((r) => r && /: Bitte /.test(r.satz || "")).map((r) => r.satz.split(": Bitte ")[1]);
    expect(l.length).toBeGreaterThan(20); for (const t of new Set(l)) { expect(t).not.toMatch(/ – /); expect(t).toMatch(/^(?:\p{Ll}|Ersatz|Beginn|Termin|Material|Rückgabe|Rechnung|Bedarf|Zahlung|Ursache|Dokument|TÜV)/u); expect(t).not.toMatch(/^(?:ersatz|beginn|termin|material|rückgabe|rechnung|bedarf|zahlung|ursache|dokument|tüv|schicht)/); }
  });
});
