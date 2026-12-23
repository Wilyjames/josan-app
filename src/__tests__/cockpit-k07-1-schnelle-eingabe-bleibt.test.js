// Cockpit-Test K3 · K07.1 — „Eine Schicht enthält … Baustelle, Kunde, Auftragsbezug,
// Uhrzeiten, Treffpunkt, Ansprechpartner …“: was die Einsatzleitung einträgt, bleibt.
//
// Befund am Schirm (Staging, Einsatzleiter, KW45, 30.10.2026): zwölf Felder eines
// Kastens im Abstand von 300 ms getippt → drei still verloren (bei 2,5 s keines).
// Ursache: die Antwort einer Speicherung (`writeWeekZusammengefuehrt`) ersetzte
// die Woche am Schirm (App.jsx, `schreiben` der Schreibfile), auch wenn schon eine
// NEUERE Eingabe wartete. Die nächste Eingabe baute auf dem alten Stand auf und
// verdrängte die wartende in der Schreibfile („last wins“, schreibfile.js).
// K4-Prüfer (#43 6525694388): die Antwort einfach zu verwerfen, verliert dafür
// still die Änderung eines Kollegen, die die Fusion mitgebracht hat.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { schreibFile } from "../lib/schreibfile.js";
import { emptyBlock } from "../lib/woche.js";
import { planZusammenfuehren } from "../lib/planMerge.js";
import { antwortUmbasieren, serverWocheUebernehmen, umbasierteKonflikte, umbasierterKonfliktErledigt, umbasierteKonflikteVerwerfen } from "../lib/planAntwortUebernehmen.js";

const warte = (ms) => new Promise((r) => setTimeout(r, ms));
const TAG = "02.11-08.11.26";
const kopie = (x) => JSON.parse(JSON.stringify(x));
const FELDER = ["kunde", "anr", "tp", "ap"];

function leereWoche() {
  const b = emptyBlock();
  b.titles = Array(7).fill("TEST-COCKPIT K07 Baustelle");
  return { tag: TAG, monday: new Date(2026, 10, 2).toISOString(), blocks: [b] };
}

/** Die Kette des Wochenplans im Kleinen: Schirm (`updateWeek`), die echte
 *  Schreibfile, `schreiben` wie in App.jsx, und ein Server, der wie
 *  `writeWeekZusammengefuehrt` gegen die zuletzt gelesene Basis fusioniert. */
function kette({ verzoegerung = 40, dauer = 100 } = {}) {
  let d = { weeks: [leereWoche()] };
  let server = kopie(d.weeks[0]);
  let basis = kopie(server);
  let file = null;
  umbasierteKonflikteVerwerfen(TAG);
  let panel = [];   // was App.jsx nach JEDER Antwort an `setPlanKonflikte` gibt (ersetzt, nicht angehängt)
  file = schreibFile({
    verzoegerung,
    schreiben: async (tag, w) => {
      await warte(dauer);
      const f = planZusammenfuehren(basis, w, server);
      server = f.ergebnis;
      basis = kopie(server);
      const u = antwortUmbasieren(tag, w, kopie(server), file);
      d = serverWocheUebernehmen(d, tag, u.ersetzt, u.woche);
      panel = umbasierteKonflikte(tag, f.konflikte);
    },
  });
  const eingabe = (tagIdx, feld, wert) => {
    const w = kopie(d.weeks[0]);
    w.blocks[0].days[tagIdx][feld] = wert;
    d = { ...d, weeks: [w] };
    file.plane(TAG, w);
  };
  const kollege = (tagIdx, feld, wert) => { server = kopie(server); server.blocks[0].days[tagIdx][feld] = wert; };
  const lies = (w, tagIdx, feld) => w.blocks[0].days[tagIdx][feld];
  return { eingabe, kollege, file, panel: () => panel, schirm: () => d.weeks[0], server: () => server, lies };
}

describe("K07.1 · schnell getippte Kasten-Felder gehen nicht verloren", () => {
  it("eine Eingabe während einer laufenden Speicherung bleibt am Schirm und im Speicher", async () => {
    const k = kette();
    k.eingabe(0, "kunde", "TEST-COCKPIT Kunde");   // Speicherung 40–140 ms
    await warte(60);
    k.eingabe(0, "tp", "TEST-COCKPIT Tor 3");      // während der Speicherung
    await warte(100);                              // Antwort der ersten Speicherung ist da
    k.eingabe(0, "ap", "TEST-COCKPIT AP");         // baut auf dem Schirm auf
    await k.file.fertig(TAG);
    for (const w of [k.schirm(), k.server()])
      expect([k.lies(w, 0, "kunde"), k.lies(w, 0, "tp"), k.lies(w, 0, "ap")])
        .toEqual(["TEST-COCKPIT Kunde", "TEST-COCKPIT Tor 3", "TEST-COCKPIT AP"]);
  });
  it("zwölf Felder im Takt schneller als eine Speicherung (Maßstab 1:10): keines geht verloren", async () => {
    const k = kette({ verzoegerung: 20, dauer: 100 });   // Ruhe 20 ms < Takt 30 ms < Speicherung 100 ms
    const soll = [];
    for (let t = 0; t < 3; t++) for (const f of FELDER) {
      const v = `TEST-COCKPIT ${f} ${t}`; soll.push([t, f, v]);
      k.eingabe(t, f, v); await warte(30);
    }
    await k.file.fertig(TAG);
    const fehlt = (w) => soll.filter(([t, f, v]) => k.lies(w, t, f) !== v).map(([t, f]) => `${f}${t}`);
    expect(fehlt(k.schirm())).toEqual([]);
    expect(fehlt(k.server())).toEqual([]);
  });
  it("die Änderung eines Kollegen, die die Fusion mitbringt, wird von der wartenden Eingabe nicht zurückgesetzt (Klausel 241 ②)", async () => {
    const k = kette();
    k.eingabe(0, "kunde", "TEST-COCKPIT EIGEN-1");  // Speicherung 40–140 ms
    await warte(50);
    k.kollege(2, "tp", "TEST-COCKPIT KOLLEGE");     // ein anderes Gerät schreibt einen anderen Tag
    await warte(10);
    k.eingabe(0, "anr", "TEST-COCKPIT EIGEN-2");    // während der Speicherung
    await warte(100);
    k.eingabe(0, "ap", "TEST-COCKPIT EIGEN-3");
    await k.file.fertig(TAG);
    for (const w of [k.schirm(), k.server()]) {
      expect([k.lies(w, 0, "kunde"), k.lies(w, 0, "anr"), k.lies(w, 0, "ap")])
        .toEqual(["TEST-COCKPIT EIGEN-1", "TEST-COCKPIT EIGEN-2", "TEST-COCKPIT EIGEN-3"]);
      expect(k.lies(w, 2, "tp")).toBe("TEST-COCKPIT KOLLEGE");
    }
    expect(k.panel()).toEqual([]);
  });
  it("ändern Kollege und Einsatzleitung während der Speicherung DASSELBE Feld, kommt der Konflikt auf den Schirm (W2 ②, K3-Prüfer)", async () => {
    const k = kette();
    k.eingabe(0, "kunde", "TEST-COCKPIT EIGEN-1");    // Speicherung 40–140 ms
    await warte(50);
    k.kollege(0, "tp", "TEST-COCKPIT KOLLEGE");       // derselbe Treffpunkt …
    await warte(10);
    k.eingabe(0, "tp", "TEST-COCKPIT EIGEN-TP");       // … wartet hier bei mir
    await k.file.fertig(TAG);
    // Die Folgespeicherung der umbasierten Woche meldet selbst keinen Konflikt mehr:
    // das Panel ist trotzdem noch offen (K1-Prüfer, #43 6527375865) …
    const tp = k.panel().filter((x) => /tp/.test(JSON.stringify(x.pfad)));
    expect(tp.length).toBe(1);
    expect(JSON.stringify(tp[0])).toContain("TEST-COCKPIT EIGEN-TP");
    expect(JSON.stringify(tp[0])).toContain("TEST-COCKPIT KOLLEGE");
    // … und das Repository kennt den Pfad (dieselbe Vereinigung wie planung.js:998)
    expect(umbasierteKonflikte(TAG, []).map((x) => x.pfad)).toContain(tp[0].pfad);
    // „meins“ oder „server“ erledigt ihn, Schließen verwirft alle
    umbasierterKonfliktErledigt(TAG, tp[0].pfad);
    expect(umbasierteKonflikte(TAG, [])).toEqual([]);
  });
  it("Kollege schreibt, EINE Eingabe wartet, danach keine weitere: beide bleiben (K1-Prüfer N1)", async () => {
    const k = kette();
    k.eingabe(0, "kunde", "TEST-COCKPIT EIGEN-1");    // Speicherung 40–140 ms
    await warte(50);
    k.kollege(2, "tp", "TEST-COCKPIT KOLLEGE");
    await warte(10);
    k.eingabe(0, "anr", "TEST-COCKPIT EIGEN-2");       // wartet, danach Ruhe
    await k.file.fertig(TAG);
    for (const w of [k.schirm(), k.server()]) {
      expect([k.lies(w, 0, "kunde"), k.lies(w, 0, "anr"), k.lies(w, 2, "tp")])
        .toEqual(["TEST-COCKPIT EIGEN-1", "TEST-COCKPIT EIGEN-2", "TEST-COCKPIT KOLLEGE"]);
    }
    expect(k.panel()).toEqual([]);
  });
  it("Schließen des Panels verwirft die offenen Konflikte des Umbasierens", () => {
    umbasierteKonflikteVerwerfen(TAG);
    const basis = leereWoche();
    const offen = kopie(basis); offen.blocks[0].days[0].tp = "A";
    const antwort = kopie(basis); antwort.blocks[0].days[0].tp = "B";
    antwortUmbasieren(TAG, basis, antwort, { offenerWert: () => offen, plane: () => {} });
    expect(umbasierteKonflikte(TAG, []).length).toBe(1);
    umbasierteKonflikteVerwerfen(TAG);
    expect(umbasierteKonflikte(TAG, [])).toEqual([]);
  });
});

describe("K07.1 · Helfer", () => {
  const w = leereWoche();
  const ohneOffen = { offenerWert: () => undefined, plane: () => { throw new Error("nicht planen"); } };
  it("ohne wartende Eingabe kommt die Antwort des Servers auf den Schirm (Fusion W2 ①)", () => {
    const antwort = kopie(w); antwort.blocks[0].days[1].tp = "TEST-COCKPIT KOLLEGE";
    const u = antwortUmbasieren(TAG, w, antwort, ohneOffen);
    expect(u).toEqual({ woche: antwort, ersetzt: w, konflikte: [] });
    expect(serverWocheUebernehmen({ weeks: [w] }, TAG, u.ersetzt, u.woche).weeks[0]).toBe(antwort);
  });
  it("eine wartende Eingabe wird auf die Antwort umbasiert und neu eingeplant", () => {
    const offen = kopie(w); offen.blocks[0].days[0].kunde = "TEST-COCKPIT EIGEN";
    const antwort = kopie(w); antwort.blocks[0].days[1].tp = "TEST-COCKPIT KOLLEGE";
    const geplant = [];
    const u = antwortUmbasieren(TAG, w, antwort, { offenerWert: () => offen, plane: (t, x) => geplant.push([t, x]) });
    expect(u.ersetzt).toBe(offen);
    expect(u.woche.blocks[0].days[0].kunde).toBe("TEST-COCKPIT EIGEN");
    expect(u.woche.blocks[0].days[1].tp).toBe("TEST-COCKPIT KOLLEGE");
    expect(geplant).toEqual([[TAG, u.woche]]);
    expect(serverWocheUebernehmen({ weeks: [offen] }, TAG, u.ersetzt, u.woche).weeks[0]).toBe(u.woche);
  });
  it("zeigt der Schirm etwas anderes, bleibt er stehen; ohne Woche, Antwort oder Tag ändert sich nichts", () => {
    const anders = kopie(w);
    const d = { weeks: [anders] };
    expect(serverWocheUebernehmen(d, TAG, w, kopie(w))).toBe(d);
    expect(serverWocheUebernehmen(d, TAG, anders, null)).toBe(d);
    expect(serverWocheUebernehmen(d, "09.11-15.11.26", anders, w)).toBe(d);
    expect(serverWocheUebernehmen(null, TAG, w, w)).toBe(null);
  });
});

describe("K07.1 · der Wochenplan benutzt die Helfer", () => {
  it("App.jsx legt die Antwort der Schreibfile nur über antwortUmbasieren und serverWocheUebernehmen auf den Schirm", () => {
    const src = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8");
    const i = src.indexOf("const r=await planungRepository.writeWeekZusammengefuehrt(tag,w);");
    expect(i).toBeGreaterThan(0);
    const fenster = src.slice(i, i + 1400);
    expect(fenster).toContain("const u=r&&r.woche?antwortUmbasieren(tag,w,r.woche,saveT.current):null;if(u)setData(d=>serverWocheUebernehmen(d,tag,u.ersetzt,u.woche));");
    expect(fenster).toContain("const ko=umbasierteKonflikte(tag,(kl&&kl.liste)||[]);setPlanKonflikte(v=>ko.length?{tag,liste:ko}:v&&v.tag!==tag&&umbasierteKonflikte(v.tag).length?v:null);");
    expect(src).toContain("onSchliessen={()=>{umbasierteKonflikteVerwerfen(week.tag);setPlanKonflikte&&setPlanKonflikte(null);}}");
    const repo = readFileSync(new URL("../data/repositories/planung.js", import.meta.url), "utf8");
    expect(repo).toContain("_konflikte.set(tag, umbasierteKonflikte(tag, f.konflikte));");
    expect(repo).toContain("const offen = umbasierteKonflikte(tag, _konflikte.get(tag) || []);");
    expect(repo).toContain("const k = offen[wo]; if (wahl !== \"meins\") { umbasierterKonfliktErledigt(tag, pfad); konfliktHalten(tag); }");
    expect(repo).toContain("return _konflikte.has(tag) ? umbasierteKonflikte(tag, _konflikte.get(tag)) : null;");
    expect(fenster).not.toMatch(/weeks\[i\]=r\.woche/);
  });
});
