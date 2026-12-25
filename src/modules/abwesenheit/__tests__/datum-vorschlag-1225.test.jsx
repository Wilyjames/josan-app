// A1 · 25.12.2026 — « Anderes Datum vorschlagen » de bout en bout, par les vraies portes : le bureau propose, la personne répond par un bouton, le bureau décide.
// Et « Ablehnen » sans motif pour Urlaub, Krank, Vorschuss. Tout est inventé.
import { it, describe, expect, vi, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
const KARTE = {};
vi.mock("../../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
vi.mock("../../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }), auth: { getSession: async () => ({ data: { session: null } }) } } }));
schalterLeserSetzen(() => KARTE);
const { MEM, setDemo, sSet } = await import("../../../lib/storage.js"), { setVerlaufAkteur } = await import("../../../lib/verlauf.js"), { ausfuehren, zuruecknehmen, wissenLesen } = await import("../../../lib/zwilling/loesen/ausfuehren.js"), { knoepfeFuer } = await import("../../../lib/zwilling/loesen/register.js"), { verwWissenSetzen } = await import("../../../lib/zwilling/loesen/u-verwaltung.js");
const { notificationsRepository } = await import("../../notifications/repository.js"), { abwesenheitTor, abwesenheitAenderungTor, zeilenSchreiber } = await import("../repository.js"), V = await import("../datumVorschlag.js"), { default: MaAntragAktionen } = await import("../components/MaAntragAktionen.jsx");

const JETZT = new Date("2026-12-24T09:00:00Z"), MA = [{ id: "ma-1", name: "Bruno Vorlage", vertrag: "vollzeit_168" }, { id: "ma-2", name: "Kira Muster", vertrag: "vollzeit_168" }];
const A = (id, typ, m, von, bis, mehr = {}) => ({ id, typ, name: m.name, maId: m.id, von, bis, status: "eingereicht", erstellt: "2026-12-20T08:00:00Z", ...mehr });
const C = { drole: "chefin", name: "Vera Büro", schreibRechte: null, jetzt: JETZT }, zeile = (i) => MEM["state:antraege"].find((a) => a.id === i), NEU = { von: "2027-01-18", bis: "2027-01-19" };
const druck = (loesung, ding, eingabe = "", wer = C) => { setVerlaufAkteur({ name: wer.name, drole: wer.drole }); return ausfuehren({ ursache: "ja", loesung, dinge: [ding], eingabe, wer }); };
const antworten = (ja, mehr = {}) => abwesenheitAenderungTor.datumAntworten({ id: "u1", wer: "Bruno Vorlage", ja, maId: "ma-1", schreibe: zeilenSchreiber("u1"), ...mehr });
let glocken;
beforeEach(async () => {
  verwWissenSetzen(null); for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); schalterLeserSetzen(() => KARTE); Object.assign(KARTE, { "josan:zwilling_eins_1223": "an" }); glocken = [];
  await sSet("app:stammdaten", { mitarbeiter: MA, kunden: [] }); await sSet("state:msgs", []); await sSet("plan:index", []); await sSet("state:verwaltung", { dokumentTypen: [], maDokumente: [], schulungen: [], urlaubKonto: {} });
  await sSet("state:antraege", [A("u1", "urlaub", MA[0], "2027-01-11", "2027-01-12"), A("u2", "urlaub", MA[0], "2027-02-01", "2027-02-02"), A("k1", "krank", MA[1], "2026-12-24", "2026-12-26"), A("g1", "gespraech", MA[1], null, null)]);
  await sSet("state:sonstige_antraege", { antraege: [["v1", "vorschuss", { betrag: 200 }], ["t1", "tausch", {}]].map(([id, typ, m]) => ({ id, typ, mitarbeiterId: "ma-2", name: "Kira Muster", status: "beantragt", createdAt: "2026-12-20T08:00:00Z", updatedAt: "2026-12-20T08:00:00Z", ...m })), checkins: [] });
  vi.restoreAllMocks(); vi.spyOn(notificationsRepository, "sende").mockImplementation(async (n) => { glocken.push(n); return n; }); vi.spyOn(notificationsRepository, "sendeAlle").mockImplementation(async (l) => { glocken.push(...l); return l; }); vi.spyOn(notificationsRepository, "zurueckziehen").mockResolvedValue(true);
});

describe("Ablehnen ohne Grund", () => {
  it("Urlaub, Krank und Vorschuss gehen ohne Grund ; das Feld darf leer bleiben", async () => {
    expect(knoepfeFuer("ja", ["abwesenheit:u1"], C).knoepfe.find((k) => k.id === "ja-ablehnen").eingabe[0]).toMatchObject({ frei: true });
    for (const d of ["abwesenheit:u1", "abwesenheit:k1", "antrag:v1"]) { const r = await druck("ja-ablehnen", d); expect(r.getan, r.text).toEqual([d]); }
    expect(zeile("u1").status).toBe("abgelehnt"); expect(zeile("u1").grund).toBeUndefined(); expect(zeile("k1").status).toBe("abgelehnt");
    expect(MEM["state:sonstige_antraege"].antraege[0]).toMatchObject({ status: "abgelehnt", bearbeitungNotiz: "Kein Grund angegeben." });
  });
  it("mit Grund steht er da ; Tausch und Gespräch brauchen ihn weiter", async () => {
    await druck("ja-ablehnen", "abwesenheit:u1", "Zu wenig Leute"); expect(zeile("u1").grund).toBe("Zu wenig Leute");
    for (const d of ["antrag:t1", "abwesenheit:g1"]) { const r = await druck("ja-ablehnen", d); expect(r.getan).toEqual([]); expect(r.text).toBe("Hier braucht es einen Grund. Er geht an die Person."); } expect(zeile("g1").status).toBe("eingereicht");
  });
});

describe("Anderes Datum vorschlagen", () => {
  it("nur bei Urlaub, und nicht, wenn schon eine Frage wartet", async () => {
    const ids = async (d) => { verwWissenSetzen(null); await wissenLesen({ ursache: "ja", dinge: [d], wer: C }); return knoepfeFuer("ja", [d], C).knoepfe.map((k) => k.id); };
    expect(await ids("abwesenheit:u1")).toContain("ja-andere-tage"); expect(await ids("abwesenheit:k1")).not.toContain("ja-andere-tage"); expect(await ids("antrag:v1")).not.toContain("ja-andere-tage");
    expect((await druck("ja-andere-tage", "abwesenheit:k1", NEU)).text).toBe("Andere Tage gehen nur bei Urlaub."); await druck("ja-andere-tage", "abwesenheit:u1", NEU); expect(await ids("abwesenheit:u1")).not.toContain("ja-andere-tage");
  });
  it("die Person bekommt die Tage, sagt Ja, und erst die Zusage des Büros schreibt sie", async () => {
    const r = await druck("ja-andere-tage", "abwesenheit:u1", NEU); expect(r.getan, r.text).toEqual(["abwesenheit:u1"]); expect(r.text).toBe("Neue Tage vorgeschlagen, 10:00");
    expect(zeile("u1")).toMatchObject({ status: "rueckfrage", von: "2027-01-11", grund: "Geht dein Urlaub auch vom 18.01.2027 bis 19.01.2027?", datumVorschlag: NEU }); expect(glocken.find((g) => g.an === "ma:ma-1").text).toContain("vom 18.01.2027 bis 19.01.2027");
    const vor = { ...zeile("u1") }; glocken = []; expect((await antworten(true)).ok).toBe(true); const nach = zeile("u1");
    expect(Object.keys({ ...vor, ...nach }).filter((k) => JSON.stringify(vor[k]) !== JSON.stringify(nach[k])).sort()).toEqual(["rueckfrageAntwort", "rueckfrageAntwortAm", "status"]);   // genau das Gestell, das der Server dem Mitarbeiter erlaubt
    expect(nach.status).toBe("eingereicht"); expect(nach.von).toBe("2027-01-11"); expect(glocken.map((g) => g.an)).toContain("dispo:chefin"); expect(glocken[0].text).toBe("Bruno Vorlage · Ja, vom 18.01.2027 bis 19.01.2027 passt.");
    expect((await abwesenheitTor.liste()).find((a) => a.id === "u1")).toMatchObject(NEU); const g = await druck("ja-genehmigen", "abwesenheit:u1"); expect(g.getan, g.text).toEqual(["abwesenheit:u1"]);
    expect(zeile("u1")).toMatchObject({ status: "genehmigt", ...NEU, datumVorschlag: { alt: { von: "2027-01-11", bis: "2027-01-12" }, uebernommen: true } });
  });
  it("Nein : die alten Tage bleiben, das Büro kann noch einmal vorschlagen", async () => {
    await druck("ja-andere-tage", "abwesenheit:u1", NEU); await antworten(false); expect(V.vorschlagStand(zeile("u1"))).toBe("nein"); expect((await abwesenheitTor.liste())[0].von).toBe("2027-01-11");
    const r = await druck("ja-andere-tage", "abwesenheit:u1", { von: "2027-01-25", bis: "" }); expect(r.getan).toEqual(["abwesenheit:u1"]); expect(zeile("u1").rueckfrageAntwort).toBeUndefined(); expect(V.vorschlagOffen(zeile("u1"))).toMatchObject({ von: "2027-01-25", bis: "2027-01-25" }); expect(zeile("u1").grund).toBe("Geht dein Urlaub auch am 25.01.2027?");
  });
  it("Rückgängig nimmt die Frage zurück ; dann geht keine Antwort mehr, und eine spätere Frage zeigt keine alten Tage", async () => {
    const r = await druck("ja-andere-tage", "abwesenheit:u1", NEU); await zuruecknehmen(r.zurueck, r.getan, C); expect(zeile("u1").status).toBe("eingereicht"); expect(await antworten(true)).toMatchObject({ ok: false, text: "Diese Frage ist nicht mehr offen." });
    await druck("ja-nachfragen", "abwesenheit:u1", "Ganzer Tag?"); expect(zeile("u1").datumVorschlag).toBeUndefined();
  });
  it("was nicht geht, sagt warum und schreibt nichts", async () => {
    const vor = JSON.stringify(MEM["state:antraege"]);
    for (const [e, t] of [[{ von: "", bis: "" }, "Es fehlt: Erster Tag."], [{ von: "2026-12-01", bis: "" }, "Diese Tage sind schon vorbei."], [{ von: "2027-01-19", bis: "2027-01-18" }, "Der letzte Tag liegt vor dem ersten Tag."], [{ von: "2027-01-11", bis: "2027-01-12" }, "Das sind die Tage, die schon im Antrag stehen."], [{ von: "2027-02-01", bis: "" }, "An diesen Tagen hat die Person schon einen anderen Urlaub oder Antrag."]]) expect((await druck("ja-andere-tage", "abwesenheit:u1", e)).text).toBe(t);
    expect(JSON.stringify(MEM["state:antraege"])).toBe(vor);
  });
  it("niemand antwortet für eine andere Person", async () => { await druck("ja-andere-tage", "abwesenheit:u1", NEU); expect((await antworten(true, { wer: "Kira Muster", maId: "ma-2" })).text).toBe("Dieser Antrag gehört nicht dir"); expect((await antworten(true, { maId: "ma-9" })).ok).toBe(false); expect(zeile("u1").status).toBe("rueckfrage"); });
  it("auf dem Telefon : zwei Knöpfe, nach der Antwort ein Satz ; in der Ansicht des Büros nur lesen", async () => {
    const bild = (mehr = {}) => renderToStaticMarkup(createElement(MaAntragAktionen, { antrag: zeile("u1"), name: "Bruno Vorlage", maId: "ma-1", ...mehr })); expect(bild()).not.toContain("ma-datum");
    await druck("ja-andere-tage", "abwesenheit:u1", NEU); const b = bild(); for (const w of ["Neue Tage: vom 18.01.2027 bis 19.01.2027", "Ja, passt", "Nein, passt nicht"]) expect(b).toContain(w); expect(b).not.toContain("disabled"); expect(bild({ nurLesen: true }).match(/disabled/g)).toHaveLength(2);
    await antworten(true); expect(bild()).toContain("Du hast Ja gesagt. Das Büro entscheidet jetzt."); expect(bild()).not.toContain("Ja, passt"); await druck("ja-genehmigen", "abwesenheit:u1"); expect(bild()).not.toContain("ma-datum");
  });
  it("die Glocke sagt der Person, dass eine Antwort fehlt ; die Stadt zeigt nach dem Ja die neuen Tage", async () => {
    const { abwesenheitenAuszug } = await import("../../planspiel1215/host/innenW3Auszug1222.js"), { sorteVon } = await import("../../notifications/infoSorten1223.js"), { istOffen } = await import("../../notifications/logic.js");
    await druck("ja-andere-tage", "abwesenheit:u1", NEU); const g = glocken.find((x) => x.an === "ma:ma-1"); expect(g).toMatchObject({ typ: "antrag_rueckfrage", prioritaet: "wichtig" }); expect(istOffen(g)).toBe(true); expect(sorteVon(g).tun).toBe("Rückfrage beantworten");
    const stadt = () => abwesenheitenAuszug(MEM["state:antraege"]).find((a) => a.id === "u1"); expect(stadt().von).toBe("2027-01-11"); await antworten(true); expect(stadt()).toMatchObject(NEU);
  });
  it("das Büro liest den Stand unter dem Antrag", async () => {
    await druck("ja-andere-tage", "abwesenheit:u1", NEU); expect(V.vorschlagBueroWort(zeile("u1"))).toBe("Neue Tage vorgeschlagen, vom 18.01.2027 bis 19.01.2027. Die Antwort fehlt noch."); await antworten(true);
    expect(V.vorschlagBueroWort((await abwesenheitTor.liste())[0])).toBe("Neue Tage: Die Person sagt Ja. Vorher vom 11.01.2027 bis 12.01.2027."); expect(V.listeMitVorschlag([zeile("u2")])[0]).toBe(zeile("u2"));
  });
});
