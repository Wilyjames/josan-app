// Z3 (23.12.) — les décisions du Lohn. Noms et montants inventés.
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { lohnFaelle, lohnSicht, wechselImMonat } from "../lohn/faelle.js";
import { ausKette, SCHRITT } from "../lohn/ausKette.js";
import { lohnLesen, lohnMonatAus } from "../lohn/quelle.js";
import { lohnKette } from "../../../lohn/kette1223/kette.js";
import LohnEntscheidungen from "../lohn/LohnEntscheidungen.jsx";
import { abschlussPruefung, abweichungZumSchnappschuss } from "../../../abschluss/logic.js";
import { lohnAnomalien, PRUEF_URSACHE, pruefPunkte } from "../../../lohn/pruefassistent.js";
import { DROLE_LABEL } from "../../../../lib/roles.js";

const html = (p) => renderToStaticMarkup(<LohnEntscheidungen {...p} />), text = (p) => html(p).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
const leer = abschlussPruefung({ monat: "2030-01" });
const voll = (x = {}) => lohnFaelle({ monat: "2030-01", heute: "2030-02-03", satz: {}, pruefung: leer, punkte: [], vorschuesse: [], wechsel: [], ...x });
const art = (r) => r.faelle.map((f) => f.art), eins = (r, a) => r.faelle.find((f) => f.art === a);

describe("Lohn: ein Monat, seine Entscheidungen", () => {
  it("alles gelesen und erledigt : bereit, mit einem Weg", () => {
    const r = voll(); expect(r).toMatchObject({ name: "Januar 2030", stand: "bereit", nichtGelesen: [] });
    expect(r.faelle).toHaveLength(1); expect(r.faelle[0]).toMatchObject({ titel: "Januar 2030 kann abgeschlossen werden", geste: { ziel: { view: "lohnauto", tab: "monat", monat: "2030-01" } } });
  });
  it("eine fehlende Quelle ist nie « bereit » und wird genannt", () => {
    for (const [k, wort] of [["satz", "Stand des Abschlusses"], ["pruefung", "Prüfung des Monats"], ["punkte", "Prüfung der Personen"], ["vorschuesse", "Vorschüsse"]]) { const r = voll({ [k]: null }); expect([k, r.stand, r.nichtGelesen]).toEqual([k, null, [wort]]); expect(r.faelle).toEqual([]); }
    expect(voll({ wechsel: null }).nichtGelesen).toEqual(["Verträge und Stundenlöhne"]);
    expect(voll({ sperre: "Wochenplan KW 2" })).toMatchObject({ stand: null, faelle: [], nichtGelesen: ["Wochenplan KW 2"] });
  });
  it("ein laufender Monat ist weder bereit noch blockiert", () => { const r = voll({ heute: "2030-01-20" }); expect(r).toMatchObject({ stand: "offen", ab: "01.02.2030", faelle: [] }); });
  it("Stunden nicht freigegeben, Nachweis fehlt : die Zahl und der Hinweis der Prüfung", () => {
    const pruefung = abschlussPruefung({ monat: "2030-01", offeneIstZeiten: 2, offeneBelege: 1, offeneKlaerungen: 1 }), r = voll({ pruefung });
    expect(art(r)).toEqual(["abschluss", "ist", "belege", "klaerung"]); expect(r.stand).toBe("blockiert"); expect(r.faelle[0].geschehen).toBe("3 Punkte sind noch offen.");
    expect(eins(r, "ist")).toMatchObject({ titel: "2 Ist-Zeiten weichen ab und sind nicht entschieden", sonst: pruefung.punkte.find((p) => p.id === "ist").hinweis, geste: { ziel: { view: "cockpit" } } });
    expect(eins(r, "klaerung")).toMatchObject({ titel: "1 Lohn-Klärung ist offen", geste: { ziel: { view: "lohnauto", tab: "klaerung" } } });
  });
  it("der Prüfassistent : eine Zeile je Ursache, das Ziel der Regel, keine Sache zweimal", () => {
    const z = (name, von, bis) => ({ maId: name, name, stunden: 20, schichten: [{ datum: "2030-01-09", baustelle: "Musterstadt", stunden: 15, von, bis, weekTag: "07.01-13.01.30", block: 0, tag: 2, bestaetigt: false }], vorschussOffen: 90 });
    const punkte = pruefPunkte(lohnAnomalien([z("Alba Test", "06:00", "21:00"), z("Zoe Muster", "05:00", "20:00")], null, "2030-02-03"), { rows: [{ name: "Kim Probe", ohneSatz: 2 }] }), r = voll({ punkte });
    expect(art(r)).toEqual(["abschluss", "pruefung", "pruefung"]); const lang = r.faelle.find((f) => /Zu viele/.test(f.titel));
    expect(lang).toMatchObject({ wer: "Alba Test und Zoe Muster", geste: { ziel: { view: "plan", weekTag: "07.01-13.01.30", bi: 0, tag: 2 } } }); expect(r.faelle.find((f) => /Stundensatz/.test(f.titel)).geste.ziel).toEqual({ view: "loehne", name: "Kim Probe" });
  });
  it("jede Regel des Prüfassistenten hat ihren Satz (außer den doppelt gezählten)", () => {
    const ohne = Object.keys(PRUEF_URSACHE).filter((typ) => !voll({ punkte: [{ typ, name: "Alba Test", schwere: "hoch", text: "T" }] }).faelle.some((f) => f.art === "pruefung"));
    expect(ohne.sort()).toEqual(["kraftstoff_ueber_schaetzung", "nicht_bestaetigt", "vorschuss_offen"]);
  });
  it("Vorschuss höher als der Lohn : der Teil, der Rest, nie mehr als verfügbar", () => {
    const v = (x) => eins(voll({ vorschuesse: [{ id: "a", name: "Alba Test", rest: 500, ...x }] }), "vorschuss");
    expect(v({ verfuegbar: 320 })).toMatchObject({ titel: "Vorschuss höher als der Lohn des Monats" }); expect(v({ verfuegbar: 320 }).vorschlag).toMatch(/^Jetzt 320,00\s€ abziehen, den Rest später\.$/); expect(v({ verfuegbar: 320 }).wirkung).toMatch(/^180,00\s€ bleiben offen/);
    expect(v({ verfuegbar: 0 }).vorschlag).toBe("In diesem Monat nichts abziehen."); expect(v({ ohneLohn: true }).geschehen).toMatch(/hat die Person keinen Lohn/); expect(v({ verfuegbar: null })).toMatchObject({ wirkung: "nicht gelesen", titel: "Vorschuss noch nicht abgezogen" });
    expect(v({ verfuegbar: 900 }).vorschlag).toMatch(/^500,00\s€ abziehen\.$/); expect(voll({ vorschuesse: [{ id: "a", name: "A", rest: 0, verfuegbar: 9 }] }).stand).toBe("bereit");
  });
  it("Vertrag oder Satz mitten im Monat ; am 1. ist es keine Frage", () => {
    const mitarbeiter = [{ id: "m1", name: "Alba Test", vertrag: "vollzeit_168", vertragVerlauf: [{ bis: "2029-12-31", vertrag: "teilzeit_80" }, { bis: "2030-01-14", vertrag: "teilzeit_100" }] }, { id: "m2", name: "Zoe Muster", vertrag: "teilzeit_80", vertragVerlauf: [{ bis: "2029-12-31", vertrag: "vollzeit_168" }] }];
    const k = (gueltigAb, wert, m = "m2") => ({ art: "grundlohn", mitarbeiterId: m, schluessel: "100 SI", wert, gueltigAb }), w = wechselImMonat({ mitarbeiter, konditionen: [k("2029-01-01", 1), k("2030-01-20", 2), k("2030-01-10", 3, "m1")], monat: "2030-01" });
    expect(w.map((x) => [x.art, x.name, x.ab])).toEqual([["vertrag", "Alba Test", "2030-01-15"], ["satz", "Zoe Muster", "2030-01-20"]]);
    const r = voll({ wechsel: w }); expect(r.stand).toBe("bereit"); expect(eins(r, "wechsel").geschehen).toBe("Alba Test: Ab 15.01.2030 gilt ein anderer Vertrag (vorher Teilzeit 100 h, jetzt Vollzeit 168 h)."); expect(r.faelle[1].wirkung).toBe("Schichten bis 19.01.2030 zählen mit dem alten Satz, ab 20.01.2030 mit dem neuen.");
  });
  it("abgeschlossen : Export neu, wenn sich der Monat bewegt hat ; sonst nichts", () => {
    const satz = { status: "geschlossen", geschlossenAm: "2030-02-02T09:00:00Z" }, abw = (n) => abweichungZumSchnappschuss({ lohn: { brutto: 1000, auszahlung: 900 } }, { summe: { brutto: n, auszahlung: 900 } }), z = (x) => voll({ satz, ...x });
    const neu = z({ abweichung: abw(1100), exporte: { anzahl: 1, letzterAm: "2030-02-02" } }); expect(neu.stand).toBe("geschlossen"); expect(neu.faelle[0]).toMatchObject({ titel: "Januar 2030: Export neu erstellen", sonst: "Die letzte Datei vom 02.02.2030 kann den alten Stand zeigen." }); expect(neu.faelle[0].geschehen).not.toMatch(/Auszahlung/);
    expect(z({ abweichung: abw(1000), exporte: { anzahl: 1, letzterAm: "2030-02-02" } }).faelle).toEqual([]); expect(z({ abweichung: abw(1000), exporte: { anzahl: 0 } }).faelle[0].titel).toBe("Januar 2030: Export steht aus"); expect(z({ abweichung: abw(1000) })).toMatchObject({ faelle: [], nichtGelesen: ["Lohn-Dateien"] });
  });
});

describe("Lohn: wer es sieht", () => {
  it("nur wer den Lohn-Monat heute öffnet ; der Suivi und jeder andere nichts", () => {
    const sieht = [...Object.keys(DROLE_LABEL), "mitarbeiter", "", null].filter(lohnSicht); expect(sieht).toEqual(expect.arrayContaining(["master", "chefin", "lohn"])); for (const p of ["einsatzleiter", "qm", "mitarbeiter", "fuhrpark", "verwaltung", "kraftstoff"]) expect([p, sieht.includes(p)]).toEqual([p, false]);
    for (const p of ["einsatzleiter", "qm", "mitarbeiter", "verwaltung"]) expect(html({ profil: p, monate: [voll()] })).toBe("");
  });
  it("zu : eine Zeile ohne Betrag ; offen : was geschah, Vorschlag, Danach, Sonst und ein Knopf", () => {
    const r = voll({ vorschuesse: [{ id: "a", name: "Alba Test", rest: 500, verfuegbar: 320 }] }), p = { profil: "lohn", monate: [r] };
    expect(text(p)).toMatch(/Januar 2030: noch nicht bereit/); expect(text(p)).toMatch(/Vorschuss höher als der Lohn des Monats Alba Test Ansehen/); expect(text(p)).not.toMatch(/€|abziehen/);
    expect(text({ ...p, startFall: "lohn:2030-01:vorschuss:a" })).toMatch(/Offen sind 500,00 €.*Vorschlag Es ist noch nichts gemacht\. Jetzt 320,00 € abziehen.*Abzüge öffnen.*Danach 180,00 € bleiben offen.*Sonst Der Vorschuss bleibt offen/);
  });
  it("noch nicht gelesen ist kein « nichts »", () => {
    expect(text({ profil: "lohn", monate: undefined })).toMatch(/Wird gelesen/); expect(text({ profil: "lohn", monate: null })).toMatch(/nicht gelesen : Lohn|nicht gelesen: Lohn/);
    const t = text({ profil: "lohn", monate: [voll({ punkte: null })] }); expect(t).not.toMatch(/nichts zu entscheiden/i); expect(t).toMatch(/nicht gelesen/); expect(t).toMatch(/Prüfung der Personen/); expect(t).not.toMatch(/gerade nichts/);
  });
});

describe("Lohn: aus der Kette von Z4", () => {
  const st = (id, stand, x = {}) => ({ id, name: `S ${id}`, stand, zahl: null, dran: "lohn", grund: [], blockiert: [], geste: { text: "Öffnen", view: "lohnauto", lohnSeg: "monat", anker: `lohn.${id}` }, personen: [], ...x }), k = (schritte, x = {}) => ({ monat: "2030-01", schritte, nichtGelesen: [], ...x }), aus = (l, o) => ausKette(k(l), { heute: "2030-02-03", ...o });
  it("offen und hängt sind Entscheidungen ; fertig und wartet nicht", () => {
    const r = aus([st("stunden", "offen", { zahl: 3, grund: ["3 Schichten ohne Freigabe"], personen: [{ name: "Alba Test" }, "Zoe Muster"] }), st("abzuege", "fertig"), st("pruefung", "haengt", {}), st("abschluss", "wartet", { blockiert: ["Freigabe je Person"] }), st("datev", "wartet")]);
    expect(r.faelle.map((f) => [f.art, f.titel])).toEqual([["pruefung", "S pruefung: hängt"], ["stunden", "S stunden: 3 offen"], ["abschluss", "Januar 2030 kann noch nicht abgeschlossen werden"]]); expect(r.stand).toBe("blockiert"); expect(r.faelle[1]).toMatchObject({ geschehen: "3 Schichten ohne Freigabe.", wer: "Alba Test und Zoe Muster", sonst: "Januar 2030 bleibt offen.", geste: { ziel: { view: "lohnauto", tab: "monat", anker: "lohn.stunden", monat: "2030-01" } } });
  });
  it("nicht gelesen wird genannt, nie « bereit », nie 0", () => {
    const r = aus([st("stunden", "nicht_gelesen"), st("abschluss", "offen")]); expect(r).toMatchObject({ stand: null, nichtGelesen: ["S stunden"] }); expect(JSON.stringify(r)).not.toMatch(/: 0 offen/); expect(aus([st("abschluss", "offen")]).stand).toBe("bereit"); expect(aus([st("abschluss", "nicht_gelesen")]).stand).toBe(null);
  });
  it("ohne Recht nichts ; der laufende Monat wird nicht abgeschlossen ; der Export aus lohnFaelle kommt dazu", () => {
    expect(ausKette({ darf: false })).toBe(null); expect(ausKette(null)).toBe(null); expect(aus([st("abschluss", "offen")], { heute: "2030-01-20" })).toMatchObject({ stand: "offen", faelle: [] });
    const mehr = voll({ satz: { status: "geschlossen" }, exporte: { anzahl: 0 } }).faelle; expect(aus([st("abschluss", "fertig")], { mehr })).toMatchObject({ stand: "geschlossen", faelle: [{ art: "export" }] });
    expect(Object.keys(SCHRITT)).toEqual(["stunden", "abwesenheit", "abzuege", "vorschuss", "azk", "pruefung", "freigabe", "abschluss", "datev", "abrechnung", "auszahlung"]);
  });
});

describe("Lohn: was gelesen wurde → der Monat", () => {
  const heute = "2030-02-03", D = (x = {}) => ({ darf: true, jePerson: true, monat: "2030-01", sd: { mitarbeiter: [] }, abschluss: {}, antraege: [], freigaben: {}, exporte: [], abrechnungen: [], konditionen: [], klaerungen: [], vorschussBeantragt: [], vorschuesseOffen: [], kraftstoffOffen: [], fuhrparkOffen: [], azk: [], abweichung: null,
    res: { rows: [{ maId: "m1", name: "Alba Test", brutto: 400, abzuege: 80, auszahlung: 320, ohneSatz: 0 }] }, zeilen: [{ maId: "m1", name: "Alba Test", vorschussOffen: 500 }], anomalien: [], blocker: { gesamt: 1, anomalienHoch: 1, ohneSatz: 0, namen: ["Alba Test"] }, pruefung: abschlussPruefung({ monat: "2030-01", lohnBlocker: 1 }), offen: { bestaetigung: [], istOffen: [], istFehlt: [] }, ...x });
  const M = (x) => { const d = D(x); return lohnMonatAus(d, lohnKette(d, { monat: d.monat, heute, profil: "lohn" }), heute); };
  it("Vorschuss : Brutto weniger schon Abgezogenes ist die Grenze ; eine Zeile, nicht zwei", () => {
    const v = M().faelle.filter((f) => f.art === "vorschuss"); expect(v).toHaveLength(1); expect(v[0].geschehen).toMatch(/höchstens 320,00\s€/);
    const o = M({ zeilen: [], vorschuesseOffen: [{ id: "a9", typ: "vorschuss", status: "genehmigt", name: "Kim Probe", betrag: 90, abzugFaellig: "2030-01-15" }] }).faelle.find((f) => f.art === "vorschuss"); expect(o.geschehen).toMatch(/Kim Probe.*90,00.*keinen Lohn/);
  });
  it("ohne Recht auf den Lohn je Person kein Betrag", () => { expect(JSON.stringify(M({ jePerson: false }))).not.toMatch(/€/); });
  it("abgeschlossen und verändert : Export neu ; nichts gelesen : genannt, nie bereit", () => {
    const abschluss = { "2030-01": { status: "geschlossen", geschlossenAm: "2030-02-02T09:00:00Z" } }, r = M({ abschluss, abweichung: { auffaellig: true, damals: 300, jetzt: 400 }, exporte: [{ monat: "2030-01", typ: "DATEV", status: "aktuell", ts: "2030-02-02T10:00:00Z" }] });
    expect(r.stand).toBe("geschlossen"); expect(r.faelle.find((f) => f.art === "export")).toMatchObject({ titel: "Januar 2030: Export neu erstellen", sonst: "Die letzte Datei vom 02.02.2030 kann den alten Stand zeigen." });
    const leer = M({ res: null, zeilen: null, anomalien: null, blocker: null, pruefung: null, offen: null, azk: null, konditionen: null }); expect(leer.stand).not.toBe("bereit"); expect(leer.nichtGelesen).toEqual(expect.arrayContaining(["Nachweise und Stunden", "Prüfung", "Verträge und Stundenlöhne"]));
  });
  it("ohne Recht wird nichts gelesen ; eine Panne ist « nicht gelesen »", async () => {
    let n = 0; const kette = async () => { n += 1; throw new Error("weg"); }; expect(await lohnLesen({ profil: "qm", porten: { kette } })).toBe(undefined); expect(n).toBe(0); expect(await lohnLesen({ profil: "lohn", porten: { kette } })).toBe(null); expect(n).toBe(1);
  });
});

describe("deux personnes au même nom", () => {
  const N = "Ali Beispiel", A = { name: N, maId: "h-a", brutto: 3000, abzuege: 0 }, B = { name: N, maId: "h-b", brutto: 200, abzuege: 0 }, v = { id: "v1", typ: "vorschuss", status: "genehmigt", name: N, mitarbeiterId: "h-b", betrag: 500, abzuege: [] };
  const faelle = (rows, zeilen, vor = v) => { const D = { darf: true, jePerson: true, monat: "2030-01", sd: { mitarbeiter: [] }, res: { rows }, zeilen, vorschuesseOffen: [vor], abschluss: {}, konditionen: [] }; return lohnMonatAus(D, lohnKette(D, { monat: "2030-01", heute: "2030-02-05", profil: "lohn" }), "2030-02-05").faelle.filter((f) => f.art === "vorschuss"); };
  it("le Lohn disponible est celui de la personne, pas de son homonyme", () => {
    const [f] = faelle([A, B], [{ name: N, maId: "h-b", vorschussOffen: 500 }]);
    expect(f.vorschlag).toMatch(/^Jetzt 200,00\s€ abziehen, den Rest später\.$/); expect(f.wirkung).toMatch(/^300,00\s€ bleiben offen/);
  });
  it("sans Lohn ce mois : c'est dit, même si l'homonyme en a un", () => { expect(faelle([A], [])[0].geschehen).toMatch(/hat die Person keinen Lohn/); });
  it("un Vorschuss sans numéro se lit encore par le nom", () => { expect(faelle([A], [], { ...v, mitarbeiterId: null })).toEqual([]); });
});
