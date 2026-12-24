// PLAN 1222 · HAND — « Person einplanen » (Zelle frei / statt), « Vorgang weitergeben », et la mémoire. Portes factices, jamais la vraie base.
import { describe, it, expect } from "vitest";
import { handPlan, handAusfuehren, handZurueck } from "../index.js";
import { nurDieseZeile, zeileWeg, zeileZurueck } from "../handgriffe/besetzen.js";
import { planSchreibenTuer } from "../../../../../../lib/assistent/planTuer.js";
import { lehreAus, tagebuchAus, letzteMessung } from "../tagebuch.js";
import { handFuer } from "../gesten.js";
import { falscheWelt, ZELLE } from "./_falsch.js";

const TITEL = { blocks: [{ titles: ["", "Halle", "", "", "", "", ""], pers: [] }] };
const welt = (mehr, zelle) => { const x = falscheWelt(mehr); x.welt.zelle = { ...x.welt.zelle, ...zelle }; Object.assign(x.fenster.week, TITEL); return x; };
const los = async (x, werte, art = "plan.besetzen") => { const plan = await handPlan([{ id: "a", art, werte }], { porten: x.p }); return { plan, erg: await handAusfuehren(plan, { ja: true, porten: x.p }) }; };
const statt = { ...ZELLE, name: "Berta Muster", maId: "m2", statt: "Anton Beispiel" };

/** Une cellule libre : la même demande, sans la personne remplacée. */
const ohneStatt = () => { const w = { ...statt }; delete w.statt; return w; };
describe("Person einplanen", () => {
  it("statt : ohne gemeldete Abwesenheit, im Verlauf, und zurück auf den alten Namen", async () => {
    const x = welt({ zugesagt: true }); x.fenster.antraege = [];
    const { plan, erg } = await los(x, statt);
    expect(plan.schritte[0].satz).toBe("Berta Muster arbeitet statt Anton Beispiel am Dienstag, 22.12.2026, auf Halle.");
    expect(erg.stand).toBe("ganz"); expect(x.welt.zelle.abwesender).toBe("Berta Muster");
    expect(erg.schritte[0].grund).toContain("bekommt Bescheid");
    expect(x.namen()).toEqual(["updateWeek", "nichtMehrDabei"]); expect(x.ruf.some(([n, a]) => n === "verlauf" && a.aktion === "schicht_zugewiesen" && a.vorher === "Anton Beispiel" && a.nachher === "Berta Muster")).toBe(true);
    expect((await handZurueck(erg, { porten: x.p })).stand).toBe("zurueck"); expect(x.welt.zelle.abwesender).toBe("Anton Beispiel");
  });
  it("zurück, wenn die alte Person inzwischen woanders steht : nein, kein doppelter Einsatz", async () => {
    const x = welt(), { erg } = await los(x, statt); x.welt.schonDa = true;
    const z = await handZurueck(erg, { porten: x.p }); expect(z.schritte[0].grund).toContain("zuerst den späteren Schritt"); expect(x.welt.zelle.abwesender).toBe("Berta Muster");
  });
  it("Plan senden nach dem Einplanen : bereit, auch wenn jetzt noch niemand wartet ; allein : nein", async () => {
    const x = welt({ gesendet: true }), s = { art: "plan.senden", werte: { weekTag: "KW52" } }, stand = async (l) => (await handPlan(l, { porten: x.p })).schritte.at(-1);
    expect(await stand([{ art: "plan.besetzen", werte: statt }, s])).toMatchObject({ stand: "bereit", satz: expect.stringContaining("geht an 1 Person") }); expect((await stand([s])).stand).toBe("gesperrt");
  });
  it("zurück nach dem Senden : der Satz sagt, dass der Plan noch einmal raus muss ; ohne Senden nicht", async () => {
    const x = welt(), plan = await handPlan([{ id: "a", art: "plan.besetzen", werte: statt }, { id: "b", art: "plan.senden", werte: { weekTag: "KW52" } }], { porten: x.p }), erg = await handAusfuehren(plan, { ja: true, porten: x.p });
    expect(erg.stand).toBe("ganz"); expect((await handZurueck(erg, { porten: x.p })).satz).toContain("Bitte den Plan noch einmal senden");
    const y = welt(), o = await los(y, statt); expect((await handZurueck(o.erg, { porten: y.p })).satz).toBe("Alles ist zurückgenommen.");
  });
  it("freie Zelle : die Tür der App schreibt, und ihr Gegenstück nimmt zurück", async () => {
    const x = welt({}, { abwesender: "" }), frei = ohneStatt(), { erg } = await los(x, frei);
    expect(erg.stand).toBe("ganz"); expect(x.namen()).toEqual(["planSchreiben"]);
    expect(x.ruf[0][1]).toMatchObject({ was: "plane", person: "Berta Muster", ort: "Halle", zeit: { iso: "2026-12-22" }, von: "Dora Leitung" });
    expect((await handZurueck(erg, { porten: x.p })).stand).toBe("zurueck"); expect(x.namen()).toEqual(["planSchreiben", "planZuruecknehmen"]);
  });
  it("der Server lehnt ab : nicht „erledigt“, und der alte Name steht wieder da", async () => {
    const x = welt({ serverNein: true }), { erg } = await los(x, statt);
    expect(erg.stand).toBe("nichts"); expect(erg.schritte[0].grund).toContain("nichts wurde gespeichert"); expect(x.welt.zelle.abwesender).toBe("Anton Beispiel");
  });
  it("keine Antwort : weder „erledigt“ noch „nichts geändert“", async () => {
    const x = welt({ stumm: true }), { erg } = await los(x, statt);
    expect(erg.schritte[0].stand).toBe("nicht_bestaetigt"); expect(erg.stand).toBe("teilweise"); expect(erg.satz).toContain("Bitte prüfen");
    const y = welt({}, { abwesender: "" }), frei = ohneStatt(); y.welt.stumm = true; expect((await los(y, frei)).erg.schritte[0].stand).toBe("nicht_bestaetigt");
  });
  it("nach einer Panne : der Bildschirm trägt die Person schon, der Server nicht → dasselbe geht noch einmal hinaus, keine zweite Einteilung", async () => {
    const x = welt({}, { abwesender: "" }), plan0 = x.p.plan, woche0 = x.p.woche;
    x.p.woche = async (t) => { const w = await woche0(t); return w ? { ...w, vomServer: true } : w; };
    x.p.plan = async () => { const m = await plan0(); return { ...m, lage: (w, o) => { const l = m.lage(w, o); return l && !w.vomServer ? { ...l, abwesender: "Berta Muster" } : l; } }; };
    const { erg } = await los(x, ohneStatt());
    expect(erg.schritte[0]).toMatchObject({ stand: "erledigt", grund: expect.stringContaining("Jetzt gespeichert.") }); expect(x.namen()).toEqual(["updateWeek"]);
    x.welt.stumm = true; expect((await los(x, ohneStatt())).erg.schritte[0].stand).toBe("nicht_bestaetigt");
  });
  it("la base de „Wenn?“ (abwesender) : même personne → bereit ; une autre → geändert", async () => {
    const x = welt(), a = { id: "1", art: "plan.besetzen", werte: statt }, st = async (basis) => (await handPlan([{ ...a, basis }], { porten: x.p, simuliertAm: "2026-12-22T07:00:00Z" })).schritte[0].stand;
    expect(await st({ abwesender: "Anton Beispiel" })).toBe("bereit"); expect(await st({ person: "Anton Beispiel" })).toBe("bereit"); expect(await st({ abwesender: "Wer Anders" })).toBe("veraltet");
  });
  it("déjà prise ce jour-là : dit dès la liste ; pas si une étape d'avant la libère", async () => {
    const x = welt(); x.welt.schonDa = true; const a = { id: "1", art: "plan.besetzen", werte: { weekTag: "KW52", block: 0, tag: 1, pi: 0, name: "Berta Muster", maId: "m2", statt: "Anton Beispiel" } };
    const allein = await handPlan([a], { porten: x.p }); expect(allein.schritte[0].stand).not.toBe("bereit"); expect(JSON.stringify(allein.schritte[0])).toContain("schon eingeplant");
    const danach = await handPlan([{ id: "0", art: "plan.besetzen", werte: { ...a.werte, pi: 1, statt: "Berta Muster", name: "Cem Probe" } }, a], { porten: x.p }); expect(JSON.stringify(danach.schritte[1])).not.toContain("schon eingeplant");
  });
  it.each([["schonDa", true, "schon eingeplant"], ["stundenNein", "Zu wenig Ruhezeit.", "Ruhezeit"], ["monatZu", true, "abgeschlossen"]])("%s : nein, nichts geschrieben", async (k, v, satz) => {
    const x = welt({ [k]: v }), { erg } = await los(x, statt);
    expect(erg.stand).toBe("nichts"); expect(erg.schritte[0].grund).toContain(satz); expect(x.namen()).toEqual([]);
  });
  it("Nachweis fehlt, besetzt, inzwischen jemand anders : gesagt, bevor etwas geschieht", async () => {
    const x = welt(); const stand = async (w) => { const s = (await handPlan([{ art: "plan.besetzen", werte: w }], { porten: x.p })).schritte[0]; return [s.stand, s.grund]; };
    expect(await stand({ ...statt, name: "Carl Probe", maId: "m3" })).toEqual(["gesperrt", "Carl Probe darf für diese Schicht nicht eingeplant werden: Führerschein."]);
    expect((await stand({ ...statt, statt: "" }))[0]).toBe("veraltet"); expect((await stand({ ...statt, statt: "Emil Anders" }))[0]).toBe("veraltet");
    x.welt.rechte = false; expect((await stand(statt))[0]).toBe("ohne_recht");
  });
  it("mit der ECHTEN Tür : zwei gleiche freie Zeilen und zwei gleiche Baustellen, trotzdem genau diese Zelle", async () => {
    const c = (n = "") => ({ gemeldet: n, funktion: "150" }), tage = (z) => ({ perDay: Array.from({ length: 7 }, () => ({ ...z })) }), box = () => ({ titles: Array(7).fill("Halle"), days: Array.from({ length: 7 }, () => ({})), pers: [tage(c()), tage(c())] });
    const woche = { tag: "KW52", monday: new Date(2026, 11, 21), blocks: [box(), box()] }, vorher = structuredClone(woche);
    const tuer = planSchreibenTuer({ weeks: () => [nurDieseZeile(woche, { block: 1, tag: 1, pi: 1 })], stammdaten: () => ({ mitarbeiter: [{ id: "m2", name: "Berta Muster" }] }), darf: () => ({ erlaubt: true, gruende: [] }), updateWeek: (i, f) => f(woche), logEreignis: async () => {}, istGeschlossen: async () => false });
    const r = await tuer({ was: "plane", person: "Berta Muster", ort: "Halle", zeit: { iso: "2026-12-22" }, funktion: "150", von: "Dora" });
    expect(r.geschrieben).toEqual({ woche: "KW52", block: 1, zeile: 1, tag: 1 });
    expect(woche.blocks[1].pers[1].perDay[1].gemeldet).toBe("Berta Muster"); woche.blocks[1].pers[1].perDay[1] = vorher.blocks[1].pers[1].perDay[1]; expect(woche).toEqual(vorher);
  });
  it("die Geste ist an der Schicht : frei → einplanen, besetzt → andere Person", () => {
    expect(handFuer({ typ: "schicht", ...ZELLE }).map((g) => g.name)[0]).toBe("Person einplanen"); expect(handFuer({ typ: "schicht", ...ZELLE, person: "Anton Beispiel" }).map((g) => g.name)).toContain("Andere Person einplanen");
  });
});

describe("Vorgang weitergeben", () => {
  const w = { ketteId: "v1", nr: 2 };
  it("wartet → die Leitung gibt weiter ; nicht rückgängig, und das steht vorher da", async () => {
    const x = falscheWelt(), { plan, erg } = await los(x, w, "ablauf.weitergeben");
    expect(plan.schritte[0]).toMatchObject({ satz: "„Krankmeldung“: der Schritt „Ersatz suchen“ geht an Einsatzleitung.", zurueck: { moeglich: false } }); expect(erg.stand).toBe("ganz"); expect(x.namen()).toEqual(["leitungWeitergeben"]);
  });
  it("ohne Leitung : der wartende Schritt bleibt liegen, der Grund steht da, nichts wird gerufen ; mein eigener geht", async () => {
    const x = falscheWelt({ drole: "einsatzleiter" }), { plan } = await los(x, w, "ablauf.weitergeben");
    expect(plan.schritte[0]).toMatchObject({ stand: "ohne_recht", grund: "Diesen Schritt gibt nur die Geschäftsführung weiter." }); expect(x.namen()).toEqual([]);
    const y = falscheWelt({ drole: "einsatzleiter", lage: [{ nr: 1, titel: "Prüfen", stand: "offen", aufgabe: { id: "t" } }] }); expect((await los(y, { ketteId: "v1", nr: 1 }, "ablauf.weitergeben")).erg.stand).toBe("ganz");
  });
  it("mein offener Schritt → erledigt und weiter", async () => {
    const x = falscheWelt({ lage: [{ nr: 1, titel: "Prüfen", stand: "offen", aufgabe: { id: "t" } }, { nr: 2, titel: "Ersatz", stand: "spaeter", funktion_name: "Einsatzleitung" }] }), { erg } = await los(x, { ketteId: "v1", nr: 1 }, "ablauf.weitergeben");
    expect(erg.stand).toBe("ganz"); expect(x.ruf[0][1]).toMatchObject({ aufgabeId: "t", mitWeitergabe: true });
  });
  it("Lohn nie, Nein der App im Klartext, nicht gelesen bleibt nicht gelesen", async () => {
    const lohn = falscheWelt({ lage: [{ nr: 2, titel: "x", stand: "wartet", funktion_id: "personal_lohn" }] }); expect((await los(lohn, w, "ablauf.weitergeben")).plan.schritte[0].stand).toBe("nur_bildschirm"); expect(lohn.namen()).toEqual([]);
    expect((await los(falscheWelt({ nein: "Das ist nicht dein Schritt." }), w, "ablauf.weitergeben")).erg.schritte[0].grund).toBe("Das ist nicht dein Schritt.");
    expect((await los(falscheWelt({ ablaufWeg: true }), w, "ablauf.weitergeben")).plan.schritte[0].stand).toBe("nicht_gelesen");
  });
});

describe("Gedächtnis", () => {
  const e = (id, ts, verlust, mehr = {}) => ({ id, ref: id, ts, aktion: "szenario_uebernommen", nachher: "ganz", details: { messung: { kw: "KW 52", verlust }, schritte: [{ art: "plan.ersatz", stand: "erledigt" }, { art: "plan.senden", stand: "erledigt" }], ...mehr } });
  const L = [e("a", "2026-12-21T08:00:00Z", 40), e("b", "2026-12-21T12:00:00Z", 30), { id: "r", ref: "b", ts: "2026-12-21T13:00:00Z", aktion: "szenario_zurueckgenommen", nachher: "zurueck", details: {} }];
  it("derselbe Fall : wie oft, wann, ob es half, was zurückgenommen wurde", () => {
    const x = lehreAus(L, ["plan.ersatz"], null);
    expect(x).toMatchObject({ anzahl: 2, zurueck: 1, besser: 1, gemessen: 1 }); expect(x.satz).toBe("So wurde schon 2-mal entschieden, zuletzt am 21.12.2026. 1 von 2 wurden wieder zurückgenommen. Danach gingen weniger Stunden verloren.");
    expect(lehreAus(L, ["antrag.entscheiden"], null)).toBeNull(); expect(lehreAus(null, ["plan.ersatz"], null)).toBeNull();
  });
  it("eine vergangene Woche behält ihre Wirkung ; ohne spätere Messung heißt es nicht gemessen", () => {
    expect(letzteMessung(L[0], L, { kw: "KW 53", verlust: 5 })).toMatchObject({ verlust: 30 });
    expect(lehreAus([L[0]], ["plan.ersatz"], null).satz).toContain("nicht gemessen");
  });
  it("das Tagebuch zeigt nur Gemachtes, und „x von n“", () => {
    const z = tagebuchAus([e("a", "2026-12-21T08:00:00Z", 40, { schritte: [{ art: "plan.ersatz", stand: "erledigt" }, { art: "rechnung.lexoffice", stand: "nur_bildschirm" }] })], null)[0];
    expect(z.schritte).toBe("Ersatz einsetzen"); expect(z.offen).toBe("1 von 2 Schritten gemacht. Offen: Rechnung an Lexoffice.");
  });
});

describe("T2 lot 17 · eine gelöschte Zeile kommt als freier Platz zurück", () => {
  const c = (gemeldet, funktion) => ({ gemeldet, funktion, abgerechnet: "" }), woche = () => ({ blocks: [{ titles: ["", "Halle"], pers: [{ perDay: [c("", ""), c("Carl Probe", "100 SI"), c("", ""), c("", ""), c("", ""), c("", ""), c("", "")] }] }] });
  it("am Ende des Kastens, nur an diesem Tag, und ein zweites Mal ändert nichts", () => {
    const w = woche(), o = { block: 0, tag: 1, pi: 1, neueZeile: "150 SA" }; zeileZurueck(w, o);
    expect(w.blocks[0].pers).toHaveLength(2); expect(w.blocks[0].pers[1].perDay.map((z) => z.funktion)).toEqual(["", "150 SA", "", "", "", "", ""]); expect(w.blocks[0].pers[0]).toEqual(woche().blocks[0].pers[0]);
    const einmal = JSON.stringify(w); zeileZurueck(w, o); expect(JSON.stringify(w)).toBe(einmal);
  });
  it("nie über einen Namen, nie ohne Angabe, nie in einen Kasten, den es nicht gibt", () => {
    for (const o of [{ block: 0, tag: 1, pi: 0, neueZeile: "150 SA" }, { block: 0, tag: 1, pi: 1 }, { block: 4, tag: 1, pi: 0, neueZeile: "150 SA" }]) expect(zeileZurueck(woche(), o)).toEqual(woche());
  });
  it("„Rückgängig“ nimmt genau diese Zeile wieder weg, nie eine benutzte und nie eine, die nicht die letzte ist", () => {
    const o = { block: 0, tag: 1, pi: 1, neueZeile: "150 SA" }, mit = () => zeileZurueck(woche(), o); expect(zeileWeg(mit(), o)).toEqual(woche());
    const name = mit(); name.blocks[0].pers[1].perDay[3].gemeldet = "Dora Probe"; expect(zeileWeg(name, o).blocks[0].pers).toHaveLength(2);
    const mehr = mit(); mehr.blocks[0].pers.push(woche().blocks[0].pers[0]); expect(zeileWeg(mehr, o).blocks[0].pers).toHaveLength(3);
    expect(zeileWeg(woche(), { ...o, pi: 0 })).toEqual(woche());
  });
});
