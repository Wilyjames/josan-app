// MA-1 25.12.2026 (josan:wily_trainiert_1225) : der trainierte Leser und die Gegenprobe. Alle Namen erfunden. Die Trefferquote misst scripts/wily-trainiert-1225/pruefen.mjs, nicht dieser Test.
import { describe, it, expect, vi, beforeAll, beforeEach } from "vitest"; import fs from "fs";
const K = {}; vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => K, schalterAn: (k) => K[k] === "an" }));
import * as leser from "../../lib/assistent/trainiert/leser1225.js"; import { marken, auftragSatz, tafel } from "../../lib/assistent/trainiert/marken1225.js"; import { worte } from "../../lib/assistent/trainiert/merkmale1225.js";
const { NUR_LEER, trainiertAn, bleibtGanz, gegenprobe, trainiertLesen, leserSetzen, sagbar, liestNeu } = await import("../../modules/assistent/trainiert1225.js");
const W = { personen: ["Dario Beispiel", "Piet Entwurf", "Max Muster"], baustellen: ["Modellingen Hbf", "Testdorf BÜ"], kunden: [] }, jetzt = new Date("2026-12-25T09:00:00");
beforeAll(async () => { await leser.laden(); }); beforeEach(() => { K["josan:wily_trainiert_1225"] = "an"; leserSetzen(leser); });
describe("Marken : nur, was gesagt wurde", () => {
  it("Person, Ort, Zeit, Uhr, Geld", () => {
    expect(marken("der piet soll am montag nach modellingen", W)).toMatchObject({ p: "Piet Entwurf", o: "Modellingen Hbf", z: "am Montag" });
    expect(marken("piet dienstag von 7 bis 15:30", W)).toMatchObject({ u: "7:00 Uhr", v: "15:30 Uhr" }); expect(marken("dario will 200 euro", W).n).toBe("200 Euro");
    expect(marken("verschieb piet von montag auf mittwoch", W)).toMatchObject({ y: "Montag", x: "Mittwoch" }); expect(marken("wer ist da", W).p).toBeUndefined();
  });
  it("fehlt etwas Nötiges, gibt es keinen Satz ; die Klammer fällt einfach weg", () => {
    expect(auftragSatz("g:vorschuss-ja", marken("gib ihm vorschuss", W))).toBeNull(); expect(auftragSatz("g:vorschuss-ja", marken("dario braucht 200 euro vorschuss", W))).toBe("Zahl Dario Beispiel einen Vorschuss von 200 Euro");
    expect(auftragSatz("g:lohn-freigeben", {})).toBe("Gib alle Löhne frei"); for (const [id, x] of tafel()) for (const s of x.saetze) expect(`${id} ${s.replace(/\{[pqreokhfznuvwmxytci]\}/g, "").replace(/[[\]]/g, "")}`).not.toMatch(/[{}]/);
  });
  it("das Modell sieht keinen Namen", () => { expect(worte("Dario Beispiel fehlt am Montag in Testdorf", W)).toEqual(["qp", "fehlt", "am", "qt", "in", "qo"]); });
});
describe("wer geht, wer kommt", () => {
  for (const [s, r] of [["dario raus piet rein am montag", "Dario Beispiel"], ["schick piet statt dario nach testdorf", "Dario Beispiel"], ["piet springt für dario ein", "Dario Beispiel"], ["dario kann dienstag nicht, nimm piet", "Dario Beispiel"], ["piet soll dario am mittwoch ablösen", "Dario Beispiel"], ["ersetz mir den piet durch dario", "Piet Entwurf"], ["dario ist krank, dafür piet", "Dario Beispiel"]]) it(s, () => { expect(marken(s, W).r).toBe(r); });
});
describe("der Leser", () => {
  const eins = (s, drole = "chefin") => leser.trainiert(s, { drole, jetzt, woerter: W })[0];
  it("liest, was keine Regel kennt, und gibt die Nummer mit dem gesagten Satz", () => {
    expect(eins("wie viel urlaub hat der piet eigentlich noch übrig")).toMatchObject({ art: "frage", ruf: expect.stringMatching(/^⇢pers-f(?:5|34) /) }); expect(eins("dario liegt flach, krank bis freitag")).toMatchObject({ id: "g:krank_eintragen", art: "auftrag" });
  });
  it("die App des Mitarbeiters bekommt nur ihre eigenen Lesarten", () => { for (const s of ["bin krank kann nicht kommen", "brauch 200 euro vorschuss", "wo muss ich morgen hin"]) for (const x of leser.trainiert(s, { drole: null, woerter: W })) expect(x.id).toMatch(/^(?:ma[-_]|wetter)/); });
  it("Plauderei ist nichts", () => { expect(leser.trainiert("erzähl mir mal einen witz", { drole: "chefin", woerter: W })).toEqual([]); });
  it("schnell und klein genug", () => { const t = performance.now(); for (let i = 0; i < 50; i++) leser.trainiert(`wer hat nächste woche urlaub ${i}`, { drole: "chefin", woerter: W }); expect((performance.now() - t) / 50).toBeLessThan(20); expect(fs.statSync(new URL("../../lib/assistent/trainiert/gewichte1225.js", import.meta.url)).size).toBeLessThan(4e6); });
});
describe("die Gegenprobe", () => {
  it("eine Frage, die nur als Ganzes sicher ist, wird nicht geteilt ; zwei sichere Hälften schon", () => {
    const o = { drole: "chefin", woerter: W }; expect(bleibtGanz("Wer nemmt de Dario mit, un wann holt der en ab", ["Wer nemmt de Dario mit", "Wann holt der en ab"], o)).toBe(true); expect(bleibtGanz("Wer hat morgen Urlaub und welche Rechnungen sind offen", ["Wer hat morgen Urlaub", "Welche Rechnungen sind offen"], o)).toBe(false);
    expect(bleibtGanz("Meld Dario krank und schreib Piet", ["Meld Dario krank", "Schreib Piet"], o)).toBe(false); K["josan:wily_trainiert_1225"] = "aus"; expect(bleibtGanz("Wer nemmt de Dario mit, un wann holt der en ab", ["a", "b"], o)).toBe(false);
  });
  const S = "der piet hat fieber und fällt bis freitag aus", mach = (heute, l, s = S, drole = "chefin", art = "frage") => { leserSetzen({ ...leser, klassen: () => l.map(([id, sicher]) => ({ id, sicher })), trainiert: () => l.map(([id, sicher]) => ({ id, sicher, satz: `Satz ${id}`, ruf: `⇢${id}`, art })) }); return gegenprobe(s, { drole, jetzt, woerter: W, heute: () => heute, lies: () => "ja" }); };
  it("was Wily fand, bleibt stehen : Karte, Auftrag, Antwort ; der Leser ist höchstens ein Knopf (Z0 und COORD, 25.12, 18:25)", () => {
    const l = [["g:krank_eintragen", 0.99]], knopf = { oder: ["⇢g:krank_eintragen"] }; for (const h of ["g:po_ein", "auftrag", "plan-f1", "wissen:etwas"]) expect(mach(h, l), h).toEqual(knopf);
    expect(mach(null, l)).toEqual({ satz: "⇢g:krank_eintragen" });
  });
  it("auch ein AUFTRAG des Lesers nimmt einer gefundenen Karte nie den Platz (beim Zusammenführen von Zug 53 verloren, zurück)", () => {
    const l = [["g:krank_eintragen", 0.99]]; for (const h of ["g:po_ein", "auftrag", "plan-f1", "wissen:etwas"]) expect(mach(h, l, S, "chefin", "auftrag"), h).toEqual({ oder: ["⇢g:krank_eintragen"] });
    expect(mach(null, l, S, "chefin", "auftrag")).toEqual({ satz: "⇢g:krank_eintragen" });
  });
  it("auch eine BITTE nimmt die Karte nicht weg, die Wily schon hat (Z0 25.12 : beim Zusammenführen im Train 55 verloren)", () => {
    leserSetzen({ ...leser, klassen: () => [{ id: "g:krank_eintragen", sicher: 0.99 }], trainiert: () => [{ id: "g:krank_eintragen", sicher: 0.99, satz: "Trag Piet krank ein", ruf: "⇢g:krank_eintragen", art: "auftrag" }] });
    for (const h of ["g:po_ein", "auftrag", "plan-f1"]) { const r = gegenprobe("trag bitte den piet bis freitag krank ein", { drole: "chefin", jetzt, woerter: W, heute: () => h, lies: () => "ja" }); expect(r && r.satz, h).toBeFalsy(); }
  });
  it("ohne diese Regel (NUR_LEER aus) : gleich gelesen : nichts ; sehr sicher anders : das Modell, die Regel als Knopf ; halb sicher : die Regel bleibt, das Modell als Knopf", () => {
    NUR_LEER.an = false; try {
    expect(mach("g:krank_eintragen", [["g:krank_eintragen", 0.95]])).toBeNull(); expect(mach("plan-f1", [["g:krank_eintragen", 0.95], ["plan-f8", 0.02]])).toEqual({ satz: "⇢g:krank_eintragen" });
    expect(mach("plan-f1", [["g:krank_eintragen", 0.95], ["plan-f1", 0.03]])).toEqual({ satz: "⇢g:krank_eintragen", oder: "⇢plan-f1" });
    expect(mach("plan-f1", [["g:krank_eintragen", 0.4], ["plan-f8", 0.2]])).toBeNull(); /* S5 25.12 : ab 0,45 ein Knopf (FRAGEN.knopf, an 3880 Fragen gemessen) */ expect(mach("plan-f1", [["g:krank_eintragen", 0.65], ["plan-f8", 0.2], ["plan-f1", 0.05]])).toEqual({ oder: ["⇢g:krank_eintragen"] }); expect(mach("wissen:etwas", [["g:krank_eintragen", 0.6], ["plan-f8", 0.38]])).toEqual({ oder: ["⇢g:krank_eintragen", "⇢plan-f8"] });   // ein zweiter Knopf nur, wenn er fast so sicher ist (Z0, 25.12.) expect(mach("plan-f1", [["g:krank_eintragen", 0.25], ["plan-f8", 0.2]])).toBeNull();
    expect(mach("plan-f1", [["g:krank_eintragen", 0.65], ["plan-f8", 0.2], ["plan-f1", 0.05]])).toEqual({ oder: ["⇢g:krank_eintragen"] }); expect(mach("wissen:etwas", [["g:krank_eintragen", 0.6], ["plan-f8", 0.38]])).toEqual({ oder: ["⇢g:krank_eintragen", "⇢plan-f8"] });   // ein zweiter Knopf nur, wenn er fast so sicher ist (Z0, 25.12.) expect(mach("plan-f1", [["g:krank_eintragen", 0.25], ["plan-f8", 0.2]])).toBeNull();
    expect(mach("plan-f1", [["g:krank_eintragen", 0.35], ["plan-f8", 0.2]])).toBeNull(); expect(mach("auftrag", [["g:krank_eintragen", 0.35], ["plan-f8", 0.28], ["plan-f2", 0.05]])).toEqual({ oder: ["⇢g:krank_eintragen", "⇢plan-f8"], schwach: true });   // reicht die Regel den Satz nur weiter, kommen die Knöpfe früher
    expect(mach("plan-f1", [["g:krank_eintragen", 0.99]], "mach nei jetzt")).toBeNull(); expect(mach("koo-f7", [["w:mahnung", 0.99]])).toBeNull();
    } finally { NUR_LEER.an = true; }
  });
  it("nie bei einem Notfall, nie ohne Schlüssel, nie beim Mitarbeiter ; hat Wily nichts gefunden, spricht der Leser", () => {
    const l = [["pers-f1", 0.99]]; expect(mach("ma_unfall", l, "der piet ist gestürzt und blutet")).toBeNull(); expect(mach("plan-f1", l, S, null)).toBeNull(); expect(mach(null, l)).toEqual({ satz: "⇢pers-f1" }); K["josan:wily_trainiert_1225"] = "aus"; expect(mach("plan-f1", l)).toBeNull();
  });
  it("der Mensch sieht den sauberen Satz, nie die Nummer", () => { leserSetzen(leser); const r = gegenprobe("wie viel resturlaub hat der piet noch", { drole: "chefin", jetzt, woerter: W, heute: () => "plan-f1", lies: () => "ja" }); expect(r).toBeTruthy(); for (const s of [r.satz, r.oder].filter(Boolean)) expect(sagbar(s)).not.toMatch(/⇢/); });
  it("was die App nicht führt, sagt Wily mit seinem eigenen Satz", () => { const l = leser.trainiert("bei wem ist die probezeit bald rum", { drole: "chefin", jetzt, woerter: W }); expect(l[0]).toMatchObject({ id: "w:probezeit", ruf: "⇢koo-f7 probezeit" }); });
  it("niemand hat ihn verstanden : ein Satz ohne Sache bleibt unverstanden ; ein verlorener Tag gilt nie allein", () => {
    const lies = () => "ja", mit = (l) => leserSetzen({ ...leser, trainiert: () => l }); mit([{ id: "plan-a4", art: "auftrag", sicher: 0.95, satz: "Fülle die offenen Posten" }]); expect(trainiertLesen("mach nei", { drole: "chefin", jetzt, woerter: W, lies })).toBeNull(); expect(trainiertLesen("posten auffüllen", { drole: "chefin", jetzt, woerter: W, lies })).toEqual({ satz: "Fülle die offenen Posten" });
    mit([{ id: "ma-f19", art: "frage", sicher: 0.95, satz: "Wann ist mein nächster freier Tag?", verliert: true }]); expect(trainiertLesen("silvester frei?", { drole: null, jetzt, woerter: W, lies })).toEqual({ auswahl: ["Wann ist mein nächster freier Tag?"] });
  });
});
describe("App der Mitarbeiter und Büro (COORD, 25.12, 19:47)", () => {
  const ma = (h, id, sicher = 0.97, satz = "gitter in beispielhausen umgefallen muss einer kommen") => { leserSetzen({ ...leser, klassen: () => [{ id, sicher }], trainiert: () => [{ id, sicher, satz: "Problem auf der Baustelle", titel: "Problem melden", ruf: `⇢g:${id} ${satz}`, art: "auftrag" }] }); return gegenprobe(satz, { drole: null, zeichen: (s) => (s.startsWith("⇢") ? `g:${id}` : h), jetzt, woerter: W, heute: () => h, lies: () => "ja" }); };
  it("eine Karte, auch der Brief ans Büro, wird nie ersetzt ; eine Antwort nur, wenn der Leser sicher ist ; Krank, Unfall und Kündigung nie von selbst", () => {
    for (const h of ["g:Nachricht an das Büro", "g:Krankenschein senden"]) expect(Object.keys(ma(h, "ma_problem")), h).toEqual(["oder"]);
    expect(ma("ma-f1", "ma_problem")).toHaveProperty("satz"); expect(ma("ma-f1", "ma_problem", 0.7)).not.toHaveProperty("satz"); expect(ma("offen", "ma_problem")).toHaveProperty("satz"); for (const h of ["offen", "ma-f1"]) expect(ma(h, "ma_krank"), h).not.toHaveProperty("satz");
  });
  it("der Schlüssel : « buero » nur das Büro, « an » beide, sonst niemand", () => { K["josan:wily_trainiert_1225"] = "buero"; expect([trainiertAn(), trainiertAn(true)]).toEqual([true, false]); expect(ma("offen", "ma_problem")).toBeNull(); K["josan:wily_trainiert_1225"] = "an"; expect([trainiertAn(), trainiertAn(true)]).toEqual([true, true]); K["josan:wily_trainiert_1225"] = "aus"; expect([trainiertAn(), trainiertAn(true)]).toEqual([false, false]); });
});
describe("eine neue Bitte unter einer offenen Karte", () => {
  it("füllt sie nicht und verneint sie nicht ; ein nackter Wert schon", () => {
    expect(liestNeu("bin fertig für heute", { offen: "ma_vorschuss" })).toBe(true); expect(liestNeu("ich fahre morgen nicht mit", { offen: "ma_vorschuss" })).toBe(true); expect(liestNeu("ich fahre morgen nicht mit", { offen: "ma_fahrt_nein" })).toBe(false);
    for (const s of ["200 Euro", "am Montag", "nein, lieber am Dienstag", "weil ich krank bin", "⇢g:ma_ist heute sieben bis drei"]) expect(liestNeu(s, { offen: "ma_vorschuss" }), s).toBe(false);
    K["josan:wily_trainiert_1225"] = "aus"; expect(liestNeu("bin fertig für heute", { offen: "ma_vorschuss" })).toBe(false);
  });
  it("die Nummer der Karte steht nie am Schirm, auch wenn der saubere Satz fehlt", () => { expect(sagbar("⇢g:kg_fordern rückzahlung piet anfordern")).toBe("rückzahlung piet anfordern"); });
});
