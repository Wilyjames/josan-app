// ============================================================
//  ZWILLING · STEUERUNG SCHNELL (M10, 04.12 ; lot P, clé client zwilling:steuerung_tempo_1204) — ÉGALITÉ À L'OCTET, au volume.
//  Le monde PGlite du banc du lot R (netzVolumen : 48 Abläufe, 28 jours ; ici 120 dossiers, 360 étapes faites, 800 notifications
//  pour que l'ANCIEN jumeau tienne dans le banc — le volume entier, 300/900/2 000, avec TEMPO_VOLL=1 : ~10 min pour l'ancien),
//  lu par netz_zwilling_verlauf(28) comme la Leitung. Pour plusieurs réglages (délai d'Einspruch, niveaux 2/3, plafonds serrés,
//  paliers) : JSON.stringify(ancien) === JSON.stringify(rapide) pour simuliereEinstellung (test et réel) et simuliereEchtbetrieb
//  (keine / alle) ; simulierenZerlegt (par tranches, rejeu « en vigueur » gardé) rend les mêmes octets, progresse, s'arrête.
//  Rien n'est écrit : lecture seule du verlauf. DONNÉES INVENTÉES (ids et nombres).
// ============================================================
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { netzVolumen } from "./_netz-volumen.js";
import { simuliereEinstellung, simuliereEchtbetrieb, werteVon } from "../reglerSimulation.js";
import { simuliereEinstellungSchnell, simuliereEchtbetriebSchnell, simulierenZerlegt, altCacheNeu, simulierenPassagen } from "../reglerSimulationSchnell.js";

const VOLL = process.env.TEMPO_VOLL === "1";
let db; let verlauf; let basis; const neu = {};
const J = (x) => JSON.stringify(x);

beforeAll(async () => {
  db = await weltAufbauen();
  await netzVolumen(db, VOLL ? { ablaeufe: 48, tage: 28, dossiers: 300, erledigt: 900, notifications: 2000 } : { ablaeufe: 48, tage: 28, dossiers: 120, erledigt: 360, notifications: 800 });
  await db.exec("begin");
  await db.query("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN.chefin.sub, role: "authenticated" })]);
  await db.exec("set local role authenticated");
  verlauf = (await db.query("select public.netz_zwilling_verlauf(28) r")).rows[0].r;
  await db.exec("commit");
  basis = { werte: werteVon(verlauf.einstellungen && verlauf.einstellungen.werte), stufen: verlauf.stufen || [] };
  const [a0, a1, a2] = verlauf.ablaeufe.map((a) => a.id);
  neu.einspruch = { werte: { ...basis.werte, einspruch_stunden: 12 }, stufen: basis.stufen };
  neu.stufen = { werte: { ...basis.werte, testmodus: false }, stufen: [...basis.stufen, { art: "ablauf", element: a0, aktion: "alle", stufe: 3 },
    { art: "ablauf", element: a1, aktion: "erinnern", stufe: 2 }, { art: "schritt", element: `${a2}#1`, aktion: "schliessen", stufe: 3 }] };
  neu.eng = { werte: { ...basis.werte, max_aktionen_pro_lauf: 5, max_glocken_pro_lauf: 2, max_glocken_pro_empfaenger_tag: 1,
    paliers: { erinnerung: 1, vertretung: 1, leitung: 2, gf: 3 } }, stufen: [...basis.stufen, { art: "ablauf", element: a0, aktion: "alle", stufe: 3 }] };
}, 900000);
afterAll(async () => { if (db) await db.close(); });

describe("ZWILLING · Steuerung schnell — égalité à l'octet au volume (ancien jumeau = rapide)", () => {
  it("le verlauf est au volume (48 Abläufe, étapes, gestes, propositions)", () => {
    expect(verlauf.ablaeufe).toHaveLength(48);
    expect(verlauf.vorgaenge.length).toBeGreaterThan(VOLL ? 3000 : 1000);
    expect(verlauf.aktionen.length).toBeGreaterThan(VOLL ? 4000 : 1000);
    expect(verlauf.vorschlaege.length).toBeGreaterThan(VOLL ? 2500 : 500);
    console.log(`[tempo-gleich] vorgaenge ${verlauf.vorgaenge.length} · aktionen ${verlauf.aktionen.length} · vorschlaege ${verlauf.vorschlaege.length} · passages ${simulierenPassagen(verlauf, verlauf.stichtag) / 6}`);
  });

  for (const [name, modus] of [["einspruch", "einstellung"], ["stufen", "einstellung"], ["eng", "einstellung"], ["stufen", "aus"], ["eng", "aus"]]) {
    it(`simuliereEinstellung (${name}, testmodus ${modus}) : mêmes octets`, () => {
      const o = { stichtag: verlauf.stichtag, testmodus: modus };
      let t = performance.now(); const a = J(simuliereEinstellung(verlauf, basis, neu[name], o)); const ta = performance.now() - t;
      t = performance.now(); const b = J(simuliereEinstellungSchnell(verlauf, basis, neu[name], o)); const tb = performance.now() - t;
      console.log(`[tempo-gleich] Einstellung ${name}/${modus} : ancien ${ta.toFixed(0)} ms · rapide ${tb.toFixed(0)} ms · ${a.length} octets`);
      expect(b.length).toBe(a.length);
      expect(b === a).toBe(true);
    }, 1800000);
  }

  for (const name of ["stufen", "eng"]) {
    it(`simuliereEchtbetrieb (${name}, keine / alle) : mêmes octets`, () => {
      const o = { stichtag: verlauf.stichtag };
      let t = performance.now(); const a = J(simuliereEchtbetrieb(verlauf, basis, neu[name], o)); const ta = performance.now() - t;
      t = performance.now(); const b = J(simuliereEchtbetriebSchnell(verlauf, basis, neu[name], o)); const tb = performance.now() - t;
      console.log(`[tempo-gleich] Echtbetrieb ${name} : ancien ${ta.toFixed(0)} ms · rapide ${tb.toFixed(0)} ms · ${a.length} octets`);
      expect(b === a).toBe(true);
    }, 3600000);
  }

  it("simulierenZerlegt : mêmes octets que l'écran d'hier (Einstellung + Echtbetrieb), rejeu « en vigueur » gardé, progression, arrêt", async () => {
    const o = { stichtag: verlauf.stichtag };
    const cache = altCacheNeu();
    const schritte = [];
    const r1 = await simulierenZerlegt({ verlauf, alt: basis, neu: neu.einspruch, stichtag: verlauf.stichtag, cache, budgetMs: 5, fortschritt: (f, g) => schritte.push([f, g]) });
    expect(r1.abgebrochen).toBe(false);
    expect(J(r1.ergebnis)).toBe(J(simuliereEinstellungSchnell(verlauf, basis, neu.einspruch, o)));
    expect(J(r1.echt)).toBe(J(simuliereEchtbetriebSchnell(verlauf, basis, neu.einspruch, o)));
    expect(schritte.length).toBeGreaterThan(2);
    expect(schritte.every(([f, g], i) => f <= g && (i === 0 || f >= schritte[i - 1][0]))).toBe(true);
    expect(schritte.at(-1)).toEqual([simulierenPassagen(verlauf, verlauf.stichtag), simulierenPassagen(verlauf, verlauf.stichtag)]);
    // second « Simulieren » : le rejeu « en vigueur » vient de la mémoire — mêmes octets que sans elle
    const t = performance.now();
    const r2 = await simulierenZerlegt({ verlauf, alt: basis, neu: neu.eng, stichtag: verlauf.stichtag, cache });
    const t2 = performance.now() - t;
    expect(J(r2.ergebnis)).toBe(J(simuliereEinstellung(verlauf, basis, neu.eng, o)));
    expect(J(r2.echt)).toBe(J(simuliereEchtbetrieb(verlauf, basis, neu.eng, o)));
    console.log(`[tempo-gleich] second Simulieren (alt gardé) ${t2.toFixed(0)} ms`);
    // l'arrêt
    const ctrl = new AbortController();
    let n = 0;
    const r3 = await simulierenZerlegt({ verlauf, alt: basis, neu: neu.stufen, stichtag: verlauf.stichtag, budgetMs: 1, signal: ctrl.signal, fortschritt: () => { n += 1; if (n === 3) ctrl.abort(); } });
    expect(r3).toEqual({ abgebrochen: true });
  }, 3600000);

  it("rien n'est écrit : le verlauf relu est le même", async () => {
    await db.exec("begin");
    await db.query("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN.chefin.sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const v2 = (await db.query("select public.netz_zwilling_verlauf(28) r")).rows[0].r;
    await db.exec("commit");
    expect(v2.stand).toBe(verlauf.stand);
  });
});
