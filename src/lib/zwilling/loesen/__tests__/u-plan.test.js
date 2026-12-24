// A1 24.12.2026 — die Knöpfe des Zwillings für den Plan : Zusage, Plan senden, Uhrzeit, Sakra. Alles erfunden.
import { it, expect, vi, beforeEach } from "vitest";
import { schalterLeserSetzen } from "../../../schalterKarte.js"; import { SD, FN, wochen, JETZT, VON } from "../../../../__tests__/wily-plan-1224/_welt.js";
const KARTE = { "josan:zwilling_eins_1223": "an" };
vi.mock("../../../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
vi.mock("../../../../modules/notifications/repository.js", async (o) => ({ ...(await o()), schichtGlockenErledigen: async () => {}, notificationsRepository: { list: async () => [], zurueckziehenAlle: async () => {} } }));
vi.mock("../../../../modules/einsatzsteuerung/logic.js", async (o) => { const e = await o(); return { ...e, darfEingeplantWerden: (ma, { funktion }) => { const c = String(funktion || "").slice(0, 3); return ma && FN[ma.id].some((f) => f.startsWith(c)) ? { erlaubt: true, gruende: [] } : { erlaubt: false, gruende: [{ code: "qualifikation", text: `keine Qualifikation für ${funktion}` }] }; } }; });
const { planLoesenTueren, schichtVon, zeitraum } = await import("../u-plan-tueren.js"), { PLAN_LOESUNGEN, PLAN_LOESEN: T, planDing } = await import("../u-plan.js"), { planSchreibenTuer } = await import("../../../assistent/planTuer.js"), { planZuruecknehmenTuer } = await import("../../../assistent/planZurueck.js"), { darfEingeplantWerden, personDerZelle } = await import("../../../../modules/einsatzsteuerung/logic.js"), { weekEinsaetze } = await import("../../../woche.js");
let weeks, post, erinnert, ist, erinnerungen, frei, eingetragen, gesendet, plaene, aufgaben, leute, H, wer, jetzt;
const klar = (o) => JSON.parse(JSON.stringify(o)), Z = (w, b, p, d) => weeks[w].blocks[b].pers[p].perDay[d];
beforeEach(() => { schalterLeserSetzen(() => KARTE); weeks = wochen(); post = []; erinnert = []; ist = {}; erinnerungen = {}; frei = () => true; eingetragen = []; gesendet = []; plaene = null; aufgaben = []; leute = ["Kira Vorlage", "Ida Entwurf", "Sverre Morgental"]; jetzt = JETZT;
  const h = { weeks: () => weeks, anzeige: () => 0, stammdaten: () => SD, darf: (n, dd, f, z) => darfEingeplantWerden(personDerZelle(SD, { gemeldet: n }).ma, { datum: dd, funktion: f, name: n, zweitfunktion: z }), statusMap: async () => new Map(), bestaetigt: async () => false, istGeschlossen: async () => false,
    updateWeek: (wi, m) => { const w = structuredClone(weeks[wi]); m(w); weeks = weeks.map((x, i) => (i === wi ? w : x)); }, logEreignis: async () => {}, sende: async () => {} };
  wer = { drole: "einsatzleiter", name: VON, haus: () => ({ welt: () => ({ data: { weeks, stammdaten: SD }, antraege: [], ctxFuer: () => ({ tuerKontext: { stammdaten: SD, maFunktionen: FN } }) }), tueren: { planSchreiben: planSchreibenTuer(h), planZuruecknehmen: planZuruecknehmenTuer(h), empfaengerFuer: async () => null } }) };
  H = { jetzt: () => jetzt, status: async (w) => ({ map: new Map(weekEinsaetze(w).map((e) => [e.id, { st: ist[`${e.name}|${e.tag}`] || "bestaetigt" }])), erinnerungen }), abwesend: async () => () => false, gesendet: async () => frei, sende: async (n) => { post.push(n); }, erinnert: async (tag, n) => { erinnert.push([tag, n]); },
    zusagen: async ({ e, week }) => { eingetragen.push([week.tag, e.name, e.tag]); return { id: `r${eingetragen.length}` }; }, zusageZurueck: async ({ id }) => { eingetragen = eingetragen.filter((_, i) => `r${i + 1}` !== id); return true; }, neuLesen: async () => {},
    planLage: async (tag, nur) => plaene || { stempel: "s", abwesend: [], lage: { zuSenden: nur.viele.map((p) => p.name) } }, planSenden: async (a) => { gesendet.push(a); return { ok: true }; },
    ersatz: async () => ({ gelesen: true, stellen: [{ baustelle: "Testdorf BÜ", personen: leute.map((name) => ({ name, gut: ["am nächsten"], offen: [] })), keiner: "" }] }), koordination: async () => ({ todoSpeichern: async (t) => { aufgaben.push(t); return { id: "t1", ...t }; } }) }; });
const tu = (name, a) => planLoesenTueren(H)[name](a, wer), S1 = "schicht:2026-12-28:3-1", S2 = "schicht:2026-12-28:3-2";
const nurPlan = (d) => ({ dinge: d });

it("jede Lösung ist ein ganzer Knopf : eine Tür, ein Satz, ein Hauptknopf je Ursache, für jede Rolle etwas", () => {
  const T2 = planLoesenTueren(H); for (const l of PLAN_LOESUNGEN) { expect(typeof T2[l.porte], l.id).toBe("function"); expect(l.knopf(1, [S1]).length, l.id).toBeGreaterThan(5); expect(l.knopf(4, [S1, S2])).not.toMatch(/undefined/); expect(l.wirkung(4, [])).toMatch(/\.$/); if (l.eingabe && l.eingabe.quelle) expect(typeof T2[l.eingabe.quelle]).toBe("function"); }
  for (const u of ["zusage", "plan", "uhrzeit", "sakra"]) { const l = PLAN_LOESUNGEN.filter((x) => x.ursache === u); expect(l.filter((x) => x.haupt).length, u).toBe(1); expect(l.length, u).toBeGreaterThan(1); expect(l.some((x) => !x.recht), u).toBe(true); }
  expect(PLAN_LOESUNGEN[0].knopf(6, ["mitarbeiter:a", "mitarbeiter:b"])).toBe("6 Personen jetzt erinnern"); expect(planDing("schicht:3-1")).toEqual({ montag: "", bi: 3, d: 1 }); expect(planDing("ohne-sakra:2026-12-28:3-1")).toEqual({ montag: "2026-12-28", bi: 3, d: 1 }); expect(planDing("sakra:2026-12-28:3-1-0").d).toBe(1); expect(planDing("ln:x")).toBe(null);
});
it("die Schicht hinter dem Ding : ohne Montag diese Woche ; steht dort etwas anderes, passiert nichts", () => {
  expect(schichtVon("schicht:0-3", weeks, "2026-12-24")).toMatchObject({ iso: "2026-12-24", ort: "Musterstadt Gbf" }); expect(schichtVon(S1, weeks, "2026-12-24", "Testdorf BÜ")).toMatchObject({ iso: "2026-12-29", uhr: "06:00-14:00" });
  expect(schichtVon(S1, weeks, "2026-12-24", "Musterstadt Gbf").grund).toContain("andere Baustelle"); expect(schichtVon("schicht:2026-12-28:3-0", weeks, "2026-12-24").grund).toContain("nicht mehr");
});
it("Zusage : eine Person mit zwei Schichten bekommt eine Erinnerung ; nur, wer fehlt ; der Vermerk ; gleich noch einmal geht nicht", async () => {
  ist = { "Gesa Muster|1": "offen", "Gesa Muster|2": "offen", "Joris Fernbach|1": "offen", "Bruno Probst-Probe|1": "offen" }; const r = await tu(T.ERINNERN, nurPlan([S1, S2, "schicht:2026-12-28:3-3"]));
  expect(post.map((n) => [n.an, n.typ])).toEqual([["ma:m7", "erinnerung"], ["ma:joris-fernbach", "erinnerung"]]); expect(post[0].text).toBe("Bitte bestätige diese 2 Schichten: Di 29.12.2026, Testdorf BÜ, 06:00 bis 14:00; Mi 30.12.2026, Testdorf BÜ, 06:00 bis 14:00.");
  expect(r).toMatchObject({ getan: [S1, S2], nicht: [["schicht:2026-12-28:3-3", "Alle haben schon geantwortet."]], text: "2 Personen erinnert, 09:10.", namen: ["Gesa Muster", "Joris Fernbach"], zurueck: null }); expect(erinnert).toEqual([["KW53", ["Gesa Muster", "Joris Fernbach"]]]);
  frei = () => false; expect((await tu(T.ERINNERN, nurPlan([S1]))).text).toContain("noch nicht gesendet"); frei = () => true; wer.drole = "material"; erinnert = []; expect((await tu(T.ERINNERN, nurPlan([S1]))).getan).toEqual([S1]); expect(erinnert).toEqual([]);
  const { wKey } = await import("../../../../modules/bestaetigung/logic.js"); erinnerungen = { [wKey("KW53", "Gesa Muster")]: [new Date(+JETZT - 60000).toISOString()] }; post = []; expect(await tu(T.ERINNERN, nurPlan([S2]))).toMatchObject({ getan: [], text: "Schon erinnert, 09:09." }); expect(post).toEqual([]);
});
it("Zusage je Person ; selbst eintragen und zurück ; ohne Recht nichts", async () => {
  ist = { "Gesa Muster|1": "offen", "Gesa Muster|4": "offen", "Joris Fernbach|1": "offen" }; const e = await tu(T.ERINNERN, nurPlan(["mitarbeiter:m7"])); expect(e.getan).toEqual(["mitarbeiter:m7"]); expect(post.length).toBe(1);
  const r = await tu(T.BESTAETIGEN, nurPlan([S1])); expect(eingetragen).toEqual([["KW53", "Gesa Muster", 1], ["KW53", "Joris Fernbach", 1]]); expect(r.text).toBe("2 Zusagen eingetragen, 09:10."); expect(await tu(r.zurueck.porte, klar(r.zurueck.args))).toMatchObject({ getan: [S1], nicht: [] });
  wer.drole = "material"; expect((await tu(T.BESTAETIGEN, nurPlan([S1]))).nicht[0][1]).toContain("Aufgabe");
});
it("Ersatz : die Liste, die Wahl, der Plan, zurück", async () => {
  ist = { "Gesa Muster|1": "offen" }; const vorher = klar(weeks), l = await tu(T.ERSATZ_LISTE, nurPlan([S1])); expect(l.map((x) => x.text)).toEqual(["Kira Vorlage", "Ida Entwurf", "Sverre Morgental"]);
  const r = await tu(T.ERSATZ, { dinge: [S1], eingabe: l[0].id }); expect(r.text).toBe("Kira Vorlage steht jetzt für Gesa Muster im Plan, 09:10. Der Plan ist noch zu senden."); expect(Z(1, 3, 1, 1).gemeldet).toBe("Kira Vorlage"); expect(await tu(r.zurueck.porte, klar(r.zurueck.args))).toMatchObject({ getan: [S1] }); expect(klar(weeks)).toEqual(vorher);
});
it("Plan : genau die Personen dieser Schichten, einmal je Woche ; schon gesendet wird gesagt", async () => {
  const r = await tu(T.SENDEN, nurPlan([S1, S2, "schicht:0-0"])); expect(gesendet.length).toBe(1); expect(gesendet[0]).toMatchObject({ weekTag: "KW53", wi: 1, stempel: "s", namen: ["Joris Fernbach", "Gesa Muster"] }); expect(gesendet[0].nur.viele.map((p) => p.maId)).toEqual(["joris-fernbach", "m7"]);
  expect(r).toMatchObject({ getan: [S1, S2], nicht: [["schicht:0-0", "Diese Schicht ist vorbei."]], text: "Plan an 2 Personen gesendet, 09:10." }); plaene = { stempel: "s", abwesend: [], lage: { zuSenden: [] } }; expect((await tu(T.SENDEN, nurPlan([S1]))).text).toBe("Alle haben ihren Plan schon.");
});
it("Uhrzeit : wie bei der letzten Schicht, oder selbst eingetragen ; genau zurück ; nie über eine vorhandene", async () => {
  weeks[1].blocks[3].days[1].uhrzeit = ""; weeks[1].blocks[3].days[2].uhrzeit = "06:00"; const vorher = klar(weeks), r = await tu(T.ZEIT, nurPlan([S1, S2, "schicht:2026-12-28:3-3"]));
  expect([1, 2].map((d) => weeks[1].blocks[3].days[d].uhrzeit)).toEqual(["06:00-14:00", "06:00-14:00"]); expect(r.getan).toEqual([S1, S2]); expect(r.nicht[0][1]).toContain("schon eine Uhrzeit"); await tu(r.zurueck.porte, klar(r.zurueck.args)); expect(klar(weeks)).toEqual(vorher);
  const e = await tu(T.ZEIT, { dinge: [S1], eingabe: "7 bis 15:30" }); expect(e.text).toBe("Eingetragen: Testdorf BÜ, Di 29.12.2026: 07:00 bis 15:30, 09:10."); expect(weeks[1].blocks[3].days[1].uhrzeit).toBe("07:00-15:30"); expect((await tu(T.ZEIT, { dinge: [S1], eingabe: "morgens" })).getan).toEqual([]);
  expect(zeitraum("ab 22:00")).toEqual({ von: "22:00", bis: "" }); weeks = weeks.map((w) => ({ ...w, blocks: w.blocks.map((b, i) => (i === 3 ? { ...b, days: b.days.map((D) => ({ ...D, uhrzeit: "" })) } : b)) })); expect((await tu(T.ZEIT, nurPlan([S1]))).text).toContain("noch keine Schicht mit Uhrzeit");
});
it("Sakra : die erste Freie, die alles besteht ; nie zweimal am selben Tag ; einzeln gewählt, auch aus dem Team ; zurück", async () => {
  const vorher = klar(weeks), l = await tu(T.SAKRA_LISTE, nurPlan([S1])); expect(l.map((x) => x.text)).toEqual(["Ida Entwurf"]);   // Kira darf es nicht, Sverre steht in Modellingen
  const r = await tu(T.SAKRA, nurPlan([S1])); expect(r.text).toBe("Sakra eingeteilt: Ida Entwurf, Di 29.12.2026, Testdorf BÜ, 06:00-14:00, 09:10. Der Plan ist noch zu senden."); expect(weeks[1].blocks[3].pers[2].perDay[1]).toMatchObject({ gemeldet: "Ida Entwurf", funktion: expect.stringMatching(/^150/) });
  expect((await tu(T.SAKRA, nurPlan([S1]))).text).toContain("schon eine Sakra"); await tu(r.zurueck.porte, klar(r.zurueck.args)); expect(klar(weeks)).toEqual(vorher);
  leute = ["Kira Vorlage"]; weeks[1].blocks[0].pers[0].perDay[1].funktion = "100 SI"; const m = await tu(T.SAKRA_LISTE, nurPlan(["schicht:2026-12-28:0-1"])); expect(m.map((x) => x.text)).toEqual(["Enno Sandmark, aus dem Team"]); expect((await tu(T.SAKRA, nurPlan(["schicht:2026-12-28:0-1"]))).text).toContain("Im Team"); const w = await tu(T.SAKRA, { dinge: ["schicht:2026-12-28:0-1"], eingabe: m[0].id }); expect(w.getan.length).toBe(1); expect(Z(1, 0, 0, 1).funktion).toMatch(/^150/);
});
it("Aufgabe : eine einzige, sie nennt jede Schicht", async () => { const r = await tu(T.AUFGABE, { dinge: [S1, S2], art: "sakra" }); expect(aufgaben[0]).toMatchObject({ besitzerRolle: "einsatzleiter", deadline: "2026-12-25", titel: "Eine Person mit Sakra einteilen: Di 29.12.2026, Testdorf BÜ, 06:00-14:00; Mi 30.12.2026, Testdorf BÜ, 06:00-14:00" }); expect(r.zurueck.args.id).toBe("t1"); });
