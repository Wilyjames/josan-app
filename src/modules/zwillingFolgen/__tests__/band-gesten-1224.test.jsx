// T2 · lot 14 · le bandeau du Wochenplan : « personne retirée » et « jour copié ». Monde inventé (simkern/__tests__/_woche.js).
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { voll, KARTE, MI, materialWerkzeuge } from "../../planspiel1215/host/plan1222/simkern/__tests__/_woche.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { v2WerkzeugeSetzen, _werkzeugeLeeren } from "../../v2/anschluss/werkzeugTor.js";
import { fahrzeugNutzungssperre } from "../../fuhrpark/logic.js";
import { ausPlanAenderung, kopierteZellen, ereignisseAus } from "../ereignis.js";
import { aenderungen } from "../../../lib/planung/planWirkung.js";
import { folgenRechnen, kopieRechnen, tauschRechnen, _workerFabrik } from "../rechnen.js";
import { folgenSicht, kopieSicht, tauschSicht, tauschNein } from "../sicht.js";

import { mitAusfall } from "../kette.js";
import { tauschGeste } from "../FolgenKopie.jsx";
import { besterPlanSicht, namenAus } from "../../einsatzsteuerung/besterPlan/sicht.js";
let zurueck; const J = Date.parse("2026-12-21T08:00:00Z");
beforeAll(() => { _readFromFuerBank(KARTE); v2WerkzeugeSetzen({ fahrzeugNutzungssperre, ...materialWerkzeuge }); zurueck = _workerFabrik(null); });
afterAll(() => { _readFromFuerBank({}); _werkzeugeLeeren(); zurueck(); });
const klon = (x) => JSON.parse(JSON.stringify(x));
const geste = (mut) => { const st = voll(), alt = st.weeks[0], neu = klon(alt); mut(neu); return { st, stand: { tag: alt.tag, altWoche: alt, neuWoche: neu, aenderungen: aenderungen(alt, neu), rueckgaengig: false } }; };
const zelle = (w, b, d, name) => { for (const z of w.blocks[b].pers) { const c = z.perDay[d]; if (c && (c.gemeldet || c.abgerechnet) === name) return c; } throw new Error(`pas trouvé : ${name}`); };
const leeren = (c) => { c.gemeldet = ""; c.maId = ""; };

describe("T2 · lot 14 · personne retirée", () => {
  it("un nom effacé dans une case : la même réponse que l'absence de cette personne ce jour-là, que l'app ait déjà déposé la semaine d'après ou pas", async () => {
    const { st, stand } = geste((w) => leeren(zelle(w, 1, 2, "Person p3"))), g = ausPlanAenderung(stand);
    expect(g).toMatchObject({ geste: "person_weg", daten: { block: 1, tage: [2], name: "Person p3", platz: true } });
    const q = ereignisseAus(g.geste, g.daten); expect(q.fall).toBe("Ohne Person p3");
    const soll = await folgenRechnen([{ art: "ausfall", personId: "p3", von: MI, bis: MI }], { standVon: () => st, jetzt: J });
    for (const weeks of [st.weeks, [stand.neuWoche, ...st.weeks.slice(1)]]) {
      const e = await folgenRechnen(q.ereignisse, { standVon: () => ({ ...st, weeks }), jetzt: J });
      expect(folgenSicht(e.r, { wer: q.wer }).satz).toBe(folgenSicht(soll.r, { wer: q.wer }).satz);
      expect(folgenSicht(e.r, { wer: q.wer }).satz).toMatch(/^15 Std\. im Team offen in 1 Schicht, davon 7,5 Std\. von Person p3\./);
    }
  });
  it("la ligne entière retirée du Kasten : le même geste, tous ses jours", () => {
    const { stand } = geste((w) => { const i = w.blocks[1].pers.findIndex((z) => z.perDay.some((c) => c && c.gemeldet === "Person p3")); w.blocks[1].pers.splice(i, 1); });
    expect(ausPlanAenderung(stand)).toMatchObject({ geste: "person_weg", daten: { name: "Person p3", tage: [2], platz: false } });
    // lot 17 : la fonction de la place perdue part avec, la feuille « Übernehmen » la rend
    const f = zelle(voll().weeks[0], 1, 2, "Person p3").funktion; expect(f).toBeTruthy(); expect(ausPlanAenderung(stand).daten.plaetze).toEqual({ 2: f });
  });
  it("remplacée, ou déplacée le même jour dans un autre Kasten, ou « Rückgängig » : pas une personne retirée", () => {
    expect(ausPlanAenderung(geste((w) => { const c = zelle(w, 1, 2, "Person p3"); c.gemeldet = "Person p5"; c.maId = "p5"; }).stand)).toBe(null);
    expect(ausPlanAenderung(geste((w) => { leeren(zelle(w, 1, 2, "Person p3")); w.blocks[0].pers.push({ perDay: Array.from({ length: 7 }, (_, d) => ({ funktion: "", gemeldet: d === 2 ? "Person p3" : "", abgerechnet: "" })) }); }).stand)).toBe(null);
    const { stand } = geste((w) => leeren(zelle(w, 1, 2, "Person p3"))); expect(ausPlanAenderung({ ...stand, rueckgaengig: true })).toBe(null);
  });
});

describe("T2 · lot 14 · jour copié", () => {
  // jeudi du Kasten Süd = mercredi, avec la marque que pose l'app
  const kopie = (mitLeuten) => geste((w) => { const b = w.blocks[1]; b.titles[3] = b.titles[2]; b.days[3] = { ...klon(b.days[2]), marken: { geplant: true, kopiertVon: 2 } };
    for (const z of b.pers) z.perDay[3] = mitLeuten ? klon(z.perDay[2]) : { ...klon(z.perDay[2]), gemeldet: "", maId: "", abgerechnet: "", abMaId: "" }; });
  it("reconnu à la marque de l'app ; un autre geste ne l'est pas", () => {
    expect(kopierteZellen(kopie(false).stand)).toEqual([{ block: 1, tag: 3 }]);
    expect(kopierteZellen(geste((w) => leeren(zelle(w, 1, 2, "Person p3"))).stand)).toEqual([]);
    expect(kopierteZellen({ ...kopie(false).stand, rueckgaengig: true })).toEqual([]);
  });
  it("copié sans l'équipe : la Schicht copiée est ouverte, avec la raison du moteur ; le nombre est celui du moteur sur la semaine d'après", async () => {
    const { st, stand } = kopie(false), e = await kopieRechnen({ woche: stand.tag, alt: stand.altWoche, neu: stand.neuWoche, zellen: kopierteZellen(stand) }, { standVon: () => st, jetzt: J }), s = e.sicht;
    expect(s.art).toBe("folgen"); expect(s.satz).toMatch(/^15 Std\. offen in 1 kopierten Schicht\. (Beste Lösung|Grund): /); expect(s.teile).toHaveLength(1); expect(s.teile[0].text).toMatch(/^15 Std\. offen: /);
    // lot 16 : la solution ne touche que la Schicht copiée
    expect(s.loesung.da).toBe(true); expect(e.r.optionen[0].schritte.length).toBeGreaterThan(0); for (const q of e.r.optionen[0].schritte) expect(q.schichtId).toBe(`${stand.tag}|1|3`);
  });
  it("semaine pas lue, ou Schicht copiée hors de la fenêtre lue : null, jamais « besetzt »", async () => {
    const { st, stand } = kopie(false), k = { woche: stand.tag, alt: stand.altWoche, neu: stand.neuWoche, zellen: kopierteZellen(stand) };
    expect(await kopieRechnen(k, { standVon: () => ({ ...st, weeks: [] }), jetzt: J })).toBe(null);
    expect(kopieSicht({ gelesen: true, woche: [] }, { gelesen: true, woche: [] }, ["x|0|0"])).toBe(null);
    expect(kopieSicht({ gelesen: false }, { gelesen: true, woche: [] }, ["x|0|0"])).toBe(null);
  });
  it("tout est besetzt : calme ; une AUTRE Schicht s'ouvre à cause de la copie : dit", () => {
    const x = (id, mo) => ({ schichtId: id, baustelle: "Ort", minutenOffen: mo, gruende: [] });
    expect(kopieSicht({ gelesen: true, woche: [] }, { gelesen: true, woche: [x("a", 0)] }, ["a"])).toEqual({ art: "ruhig", satz: "1 kopierte Schicht ist besetzt." });
    expect(kopieSicht({ gelesen: true, woche: [x("b", 0)] }, { gelesen: true, woche: [x("a", 0), x("b", 450)] }, ["a"]).satz).toBe("7,5 Std. offen in 1 anderen Schicht.");
  });
});

describe("T2 · lot 15 · Schicht abgesagt : l'équipe libérée", () => {
  // mercredi, Nord a une Schicht sans personne ; Süd mercredi est annulée
  const welt = () => { const st = voll(), w = klon(st.weeks[0]), b = w.blocks[0]; b.titles[2] = b.titles[0]; b.days[2] = klon(b.days[0]); for (const z of b.pers) z.perDay[2] = { ...klon(z.perDay[0]), gemeldet: "", maId: "", abgerechnet: "" }; return { ...st, weeks: [w, ...st.weeks.slice(1)] }; };
  const absage = async (st) => folgenRechnen([{ art: "plan_aenderung", schicht: { woche: st.weeks[0].tag, block: 1, tag: 2 }, faelltAus: true }], { standVon: () => st, jetzt: J });
  it("une autre Schicht est ouverte et l'équipe libérée peut la tenir : dit, avec ce qui reste ouvert après", async () => {
    const e = await absage(welt()), s = folgenSicht(e.r);
    expect(e.r.optionen[0].schritte.map((q) => q.personId).sort()).toEqual(["p3", "p4"]);   // les deux personnes de la Schicht annulée
    expect(s.loesung.da).toBe(true);
    expect(s.satz).toBe("15 Std. fallen aus dem Auftrag. 2 Personen werden frei. Beste Lösung für andere offene Schichten: 2 Personen springen ein. Danach ist alles besetzt.");
  });
  it("l'option n'emploie personne de l'équipe libérée : pas présentée comme sa suite", async () => {
    const e = await absage(welt()), r = { ...e.r, optionen: e.r.optionen.map((o) => ({ ...o, schritte: o.schritte.map((q) => ({ ...q, personId: "fremd" })) })) };
    expect(folgenSicht(r).loesung.da).toBe(false); expect(folgenSicht(r).satz).toMatch(/^15 Std\. fallen aus dem Auftrag\. 2 Personen werden frei\. Betroffen: /);
  });
  it("rien d'autre d'ouvert : la phrase d'avant", async () => {
    const e = await absage(voll()); expect(folgenSicht(e.r).satz).toMatch(/^15 Std\. fallen aus dem Auftrag\. 2 Personen werden frei\. Betroffen: /);
  });
});

describe("T2 · lot 16 · Schichttausch : jugé avant d'être genehmigt", () => {
  const pi = (w, b, d, name) => w.blocks[b].pers.findIndex((z) => z.perDay[d] && z.perDay[d].gemeldet === name);
  const antrag = (st, ziel, x = {}) => { const w = st.weeks[0]; return { id: "t1", typ: "tausch", name: "Person p3", mitarbeiterId: "p3", zielMitarbeiterId: ziel, schichtRef: { weekTag: w.tag, block: 1, tag: 2, pi: pi(w, 1, 2, "Person p3"), datum: MI }, ...x }; };
  const lauf = (st, a) => tauschRechnen(a, { standVon: () => st, jetzt: J });
  it("un collègue libre reprend la place : le plan reste besetzt, et rien n'est écrit dans la semaine de l'app", async () => {
    const st = voll(), vorher = JSON.stringify(st.weeks), frei = ["p5", "p6", "p7", "p8", "p9"].filter((id) => st.sd.mitarbeiter.some((m) => m.id === id) && !JSON.stringify(st.weeks[0].blocks.map((b) => b.pers.map((z) => z.perDay[2]))).includes(id));
    expect(frei.length).toBeGreaterThan(0);
    const e = await lauf(st, antrag(st, frei[0]));
    expect(e.sicht).toEqual({ art: "ruhig", satz: `Mit Person ${frei[0]} bleibt der Plan so besetzt wie jetzt.` });
    expect(JSON.stringify(st.weeks)).toBe(vorher);
  });
  it("le collègue travaille déjà ce jour-là : la règle de l'app refuse, avec son nom et son chantier", async () => {
    const st = voll(), e = await lauf(st, antrag(st, "p4"));
    expect(e.r).toBe(null); expect(e.sicht).toMatchObject({ art: "ruhig", ton: "nein" }); expect(e.sicht.satz).toMatch(/^Person p4 ist an diesem Tag schon eingeplant \(.+\)\. Dieser Tausch lässt sich nicht in den Plan eintragen\.$/);
  });
  it("le collègue est absent ce jour-là : les heures ouvertes et la meilleure solution", async () => {
    const st = voll(), e = await lauf({ ...st, antraege: [...(st.antraege || []), { id: "u", typ: "urlaub", status: "genehmigt", maId: "p5", name: "Person p5", von: MI, bis: MI }] }, antrag(st, "p5"));
    expect(e.sicht.art).toBe("folgen"); expect(e.sicht.satz).toMatch(/^[\d,]+ Std\. mit Person p5 offen in 1 Schicht\. (Beste Lösung|Grund): /);
    // qui veut rendre sa Schicht n'est jamais proposé pour la reprendre
    expect(e.r.optionen.length).toBeGreaterThan(0); for (const o of e.r.optionen) for (const q of o.schritte) expect(q.personId).not.toBe("p3");
    expect(JSON.stringify(e.r.optionen[0].handarbeit)).not.toMatch(/Zuerst die Abwesenheit/);
    // lot 18 : « Übernehmen » met la solution à la place de qui rend sa Schicht, dans cette Schicht seulement
    const A = antrag(st, "p5"), plan = besterPlanSicht(e.r, { name: namenAus(e.stand), titelVon: e.titelVon }), g = tauschGeste(e, plan, A, "r");
    expect(g.faelltAus).toEqual([{ name: "Person p3", id: "p3", von: MI, bis: MI }]); expect(g.schichten.map((x) => x.id)).toEqual([`${st.weeks[0].tag}|1|2`]);
    expect(tauschGeste(e, plan, { ...A, schichtRef: { ...A.schichtRef, tag: 3 } }, "r")).toBe(null); expect(tauschGeste({ ...e, datum: "" }, plan, A, "r")).toBe(null);
  });
  it("semaine pas lue, collègue inconnu : null, l'écran d'hier", async () => {
    const st = voll(); expect(await lauf({ ...st, weeks: [] }, antrag(st, "p5"))).toBe(null); expect(await lauf(st, antrag(st, "niemand"))).toBe(null);
    expect(tauschSicht({ gelesen: true, woche: [] }, { gelesen: true, woche: [] }, "x|0|0")).toBe(null);
  });
  it("les mots : mieux besetzt, déjà abgerechnet, place disparue", () => {
    const x = (m) => ({ gelesen: true, woche: [{ schichtId: "a", baustelle: "Ort", minutenOffen: m, gruende: [] }] });
    expect(tauschSicht(x(450), x(0), "a", { wer: "Person p5" }).satz).toBe("Mit Person p5 ist die Schicht besser besetzt: 7,5 Std. weniger offen.");
    expect(tauschNein({ grund: "abgerechnet", wer: "Person p4" }).satz).toBe("Die Schicht ist schon auf Person p4 abgerechnet. Dieser Tausch lässt sich nicht in den Plan eintragen.");
    expect(tauschNein(null).satz).toMatch(/^Die Schicht steht nicht mehr an ihrer Stelle im Plan\. /);
  });
});

describe("T2 · lot 19 · wer seinen Platz verlässt, ohne gemeldete Abwesenheit", () => {
  it("Präsenz „abwesend“ : la même réponse que l'absence de ce jour ; le motif n'entre pas", async () => {
    const st = voll(), q = ereignisseAus("praesenz_fehlt", { datum: MI, name: "Person p3", grund: "geheim" });
    expect(q.fall).toBe("Person p3 fehlt"); expect(JSON.stringify(q)).not.toMatch(/geheim/); expect(ereignisseAus("praesenz_fehlt", { name: "Person p3" })).toBe(null);
    const e = await folgenRechnen(q.ereignisse, { standVon: () => st, jetzt: J }), s = await folgenRechnen([{ art: "ausfall", personId: "p3", von: MI, bis: MI }], { standVon: () => st, jetzt: J });
    expect(folgenSicht(e.r).satz).toBe(folgenSicht(s.r).satz);
  });
  it("la feuille apprend qui laisse la place, le bon jour, et rien quand le nom ou la semaine manquent", async () => {
    const st = voll(), e = await folgenRechnen([{ art: "ausfall", personId: "p3", von: MI, bis: MI }], { standVon: () => st, jetzt: J }), id = `${st.weeks[0].tag}|1|2`, g = { schichten: [{ id }] };
    expect(mitAusfall(g, e.r, namenAus(st), st.weeks).faelltAus).toEqual([{ name: "Person p3", id: "p3", von: MI, bis: MI }]);
    expect(mitAusfall(g, e.r, () => "", st.weeks)).toBe(g); expect(mitAusfall(g, e.r, namenAus(st), [])).toBe(g); expect(mitAusfall(g, null, namenAus(st), st.weeks)).toBe(g);
  });
});
