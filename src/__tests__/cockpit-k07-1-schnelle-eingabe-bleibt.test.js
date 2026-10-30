// Cockpit-Test K3 · K07.1 — „Eine Schicht enthält … Baustelle, Kunde, Auftragsbezug,
// Uhrzeiten, Treffpunkt, Ansprechpartner …“: was die Einsatzleitung einträgt, bleibt.
//
// Befund am Schirm (Staging, Einsatzleiter, KW45, 30.10.2026): zwölf Felder eines
// Kastens im Abstand von 300 ms getippt → drei still verloren (bei 2,5 s keines).
// Ursache: die Antwort einer Speicherung (`writeWeekZusammengefuehrt`) ersetzte
// die Woche am Schirm (App.jsx, `schreiben` der Schreibfile), auch wenn dort schon
// eine NEUERE Eingabe stand. Die nächste Eingabe baute auf dem alten Stand auf und
// verdrängte die wartende in der Schreibfile („last wins“, schreibfile.js).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { schreibFile } from "../lib/schreibfile.js";
import { serverWocheUebernehmen } from "../lib/planAntwortUebernehmen.js";

const warte = (ms) => new Promise((r) => setTimeout(r, ms));
const TAG = "02.11-08.11.26";

/** Die Kette des Wochenplans im Kleinen: Schirm-Zustand, `updateWeek`, die echte
 *  Schreibfile und ein Server, der die gesendete Woche als Antwort zurückgibt. */
function kette({ verzoegerung = 40, dauer = 30 } = {}) {
  let d = { weeks: [{ tag: TAG, felder: {} }] };
  let server = { tag: TAG, felder: {} };
  const file = schreibFile({
    verzoegerung,
    schreiben: async (tag, w) => {
      await warte(dauer);
      server = JSON.parse(JSON.stringify(w));
      const antwort = JSON.parse(JSON.stringify(server));
      d = serverWocheUebernehmen(d, tag, w, antwort);
    },
  });
  const eingabe = (feld, wert) => {
    const w = JSON.parse(JSON.stringify(d.weeks[0]));
    w.felder[feld] = wert;
    d = { ...d, weeks: [w] };
    file.plane(TAG, w);
  };
  return { eingabe, file, schirm: () => d.weeks[0].felder, server: () => server.felder };
}

describe("K07.1 · schnell getippte Kasten-Felder gehen nicht verloren", () => {
  it("eine Eingabe während einer laufenden Speicherung bleibt am Schirm und im Speicher", async () => {
    const k = kette();
    k.eingabe("kunde", "TEST-COCKPIT Kunde");      // t=0, Schreiben startet bei 40, Antwort bei 70
    await warte(55);
    k.eingabe("treffpunkt", "TEST-COCKPIT Tor 3"); // während der Speicherung
    await warte(25);                               // t≈80: Antwort der ersten Speicherung ist da
    k.eingabe("ap", "TEST-COCKPIT AP");            // baut auf dem Schirm auf
    await k.file.fertig(TAG);
    const soll = { kunde: "TEST-COCKPIT Kunde", treffpunkt: "TEST-COCKPIT Tor 3", ap: "TEST-COCKPIT AP" };
    expect(k.schirm()).toEqual(soll);
    expect(k.server()).toEqual(soll);
  });
  it("zwölf Felder im 300-ms-Takt (Maßstab 1:10): keines geht verloren", async () => {
    const k = kette();
    const soll = {};
    for (let i = 0; i < 12; i++) { soll["f" + i] = "TEST-COCKPIT " + i; k.eingabe("f" + i, soll["f" + i]); await warte(30); }
    await k.file.fertig(TAG);
    expect(k.schirm()).toEqual(soll);
    expect(k.server()).toEqual(soll);
  });
});

describe("K07.1 · serverWocheUebernehmen", () => {
  const w = { tag: TAG, felder: { a: 1 } };
  it("übernimmt die Antwort des Servers, wenn der Schirm noch die gesendete Woche zeigt (Fusion W2 ① bleibt)", () => {
    const antwort = { tag: TAG, felder: { a: 1, vomKollegen: 2 } };
    expect(serverWocheUebernehmen({ weeks: [w] }, TAG, w, antwort).weeks[0]).toBe(antwort);
  });
  it("lässt eine neuere Eingabe am Schirm stehen", () => {
    const neuer = { tag: TAG, felder: { a: 1, b: 2 } };
    const d = { weeks: [neuer] };
    expect(serverWocheUebernehmen(d, TAG, w, { tag: TAG, felder: { a: 1 } })).toBe(d);
  });
  it("ohne Woche, ohne Antwort oder fremder Tag: nichts ändert sich", () => {
    const d = { weeks: [w] };
    expect(serverWocheUebernehmen(d, TAG, w, null)).toBe(d);
    expect(serverWocheUebernehmen(d, "09.11-15.11.26", w, w)).toBe(d);
    expect(serverWocheUebernehmen(null, TAG, w, w)).toBe(null);
  });
});

describe("K07.1 · der Wochenplan benutzt den Helfer", () => {
  it("App.jsx übernimmt die Antwort der Schreibfile nur über serverWocheUebernehmen", () => {
    const src = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8");
    const i = src.indexOf("const r=await planungRepository.writeWeekZusammengefuehrt(tag,w);");
    expect(i).toBeGreaterThan(0);
    const fenster = src.slice(i, i + 900);
    expect(fenster).toMatch(/setData\(d=>serverWocheUebernehmen\(d,tag,w,r\.woche\)\)/);
  });
});
