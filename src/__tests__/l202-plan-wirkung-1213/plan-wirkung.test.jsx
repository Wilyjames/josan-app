// ============================================================
//  Z1 · LIGNE 202 ⑤ (13.12.2026) — « WIRKUNG DIESER ÄNDERUNG » DANS LE WOCHENPLAN (clé zwilling:plan_wirkung_1213).
//   ① AUS : planWirkungMerken ne retient rien, ne monte rien, ne charge rien — le chemin d'écriture est celui d'hier ;
//   ② AN : le geste est retenu juste après saveWeekDebounced (chemins changés, ancienne valeur) ; hors Wochenplan : rien ;
//   ③ la frappe d'un nom lettre après lettre garde la valeur d'AVANT le premier caractère ;
//   ④ « Rückgängig » rejoue l'ancienne valeur PAR LE MÊME CHEMIN (updateWeek → wocheAendern → saveWeekDebounced),
//      et ne remet jamais en arrière une cellule réécrite entre-temps ;
//   ⑤ l'effet : heures (weekAuslastung), ArbZG (arbzgMap), Sollbesetzung (sollAbgleich), LV (projets) ;
//   ⑥ le bandeau : allemand, sans <select> ni champ de date, bouton « Rückgängig » ;
//   ⑦ App.jsx : 22520 lignes, saveWeekDebounced inchangé (400 ms), l'annonce APRÈS l'écriture confiée ; rien de la paie.
//  DONNÉES INVENTÉES. Bancs UTC et Europe/Berlin.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { emptyBlock } from "../../lib/woche.js";
import { wocheAendern } from "../../lib/wocheEntwurf.js";
import * as PW from "../../lib/planung/planWirkung.js";
import { wirkungRechnen, betroffeneZellen, stundenText } from "../../modules/einsatzsteuerung/planWirkung/wirkungRechnen.js";
import { PlanWirkungInhalt } from "../../modules/einsatzsteuerung/planWirkung/PlanWirkungBand.jsx";

const ROOT = process.cwd();
const lies = (...t) => fs.readFileSync(path.join(ROOT, ...t), "utf8");
const PERDAY = () => Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" }));

function woche() {
  const b = emptyBlock();
  b.titles[0] = "Landau Hbf"; b.titles[1] = "Landau Hbf";
  b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:30", status: "" };
  b.days[1] = { ...b.days[1], uhrzeit: "07:00-15:30", status: "" };
  b.soll = [{ funktion: "100 SI", anzahl: 2 }];
  b.pers = [{ perDay: PERDAY() }, { perDay: PERDAY() }];
  b.pers[0].perDay[0] = { funktion: "100 SI", gemeldet: "Anton Brede", abgerechnet: "", auto: "" };
  b.pers[1].perDay[0] = { funktion: "100 SI", gemeldet: "", abgerechnet: "", auto: "" };
  const n = emptyBlock();   // une nuit longue le lundi, pour l'ArbZG
  n.titles[0] = "Kaiserslautern"; n.days[0] = { ...n.days[0], uhrzeit: "16:00-22:00", status: "" };
  n.pers = [{ perDay: PERDAY() }];
  n.pers[0].perDay[0] = { funktion: "150 SA", gemeldet: "", abgerechnet: "", auto: "" };
  return { tag: "KW50", monday: new Date(2026, 11, 7).toISOString(), blocks: [b, n] };
}

/** La coque, en miniature : le MÊME chemin qu'App.jsx l.2409-2410 (wocheAendern → saveWeekDebounced, puis l'annonce). */
function coque(start) {
  const s = { weeks: [start], gespeichert: [] };
  const saveWeekDebounced = (w) => s.gespeichert.push(w);
  const updateWeek = (i, mut) => {
    const weeks = s.weeks.slice(); const ix = typeof i === "string" ? weeks.findIndex((w) => w && w.tag === i) : i;
    const alt = s.weeks[ix]; const w = wocheAendern(weeks[ix], mut);
    weeks[ix] = w; saveWeekDebounced(w); PW.planWirkungMerken({ i, alt, neu: w, zurueck: updateWeek });
    s.weeks = weeks;
  };
  s.updateWeek = updateWeek;
  return s;
}
const setzeZelle = (s, bi, pi, d, f, v) => s.updateWeek(0, (m) => { m.blocks[bi].pers[pi].perDay[d][f] = v; });

let karte = {};
async function schalter(an) {
  karte = an ? { "zwilling:plan_wirkung_1213": "an" } : {};
  const bf = await import("../../data/backendFlag.js");
  bf._readFromFuerBank(karte);
}
const altesDoc = globalThis.document;
function planAmSchirm(ja) {
  globalThis.document = { body: null, querySelector: (sel) => (ja && /wochenplan\.tage/.test(sel) ? {} : null) };
}

beforeEach(() => { PW._planWirkungZuruecksetzen(); });
afterEach(() => { if (altesDoc === undefined) delete globalThis.document; else globalThis.document = altesDoc; });

describe("① AUS : rien retenu, rien monté, rien chargé", () => {
  it("la clé absente ou ≠ « an » : planWirkungMerken rend null, le stand reste vide", async () => {
    for (const v of [undefined, "aus", "AN", true]) {
      const bf = await import("../../data/backendFlag.js"); bf._readFromFuerBank(v === undefined ? {} : { "zwilling:plan_wirkung_1213": v });
      planAmSchirm(true);
      const s = coque(woche());
      setzeZelle(s, 0, 1, 0, "gemeldet", "Berit Kolm");
      expect(PW.planWirkungAn()).toBe(false);
      expect(PW.planWirkungJetzt()).toBe(null);
      expect(PW._planWirkungMontiert()).toBe(null);
      expect(s.gespeichert.length).toBe(1);   // l'écriture d'hier, une fois
    }
  });
});

describe("② AN : le geste retenu juste après l'écriture confiée", () => {
  it("on quitte le Wochenplan : le bandeau se ferme ; une autre semaine du plan : il reste (P1, 24.12)", async () => {
    await schalter(true); planAmSchirm(true); const altOrt = Object.getOwnPropertyDescriptor(globalThis, "location");
    Object.defineProperty(globalThis, "location", { value: { pathname: "/plan/kw50-2026/kasten-0" }, configurable: true });
    try {
      setzeZelle(coque(woche()), 0, 1, 0, "gemeldet", "Berit Kolm");
      PW.planWirkungSchirmPruefen("/plan/kw51-2026"); expect(PW.planWirkungJetzt()).not.toBe(null);
      PW.planWirkungSchirmPruefen("/projekte"); expect(PW.planWirkungJetzt()).toBe(null);
    } finally { if (altOrt) Object.defineProperty(globalThis, "location", altOrt); else delete globalThis.location; }
  });
  it("chemin changé, ancienne et nouvelle valeur ; l'écriture reste saveWeekDebounced, une fois", async () => {
    await schalter(true); planAmSchirm(true);
    const s = coque(woche());
    setzeZelle(s, 0, 1, 0, "gemeldet", "Berit Kolm");
    const st = PW.planWirkungJetzt();
    expect(st).not.toBe(null);
    expect(st.tag).toBe("KW50");
    expect(st.aenderungen).toEqual([{ pfad: ["blocks", "0", "pers", "1", "perDay", "0", "gemeldet"], alt: "", neu: "Berit Kolm" }]);
    expect(s.gespeichert.length).toBe(1);
    expect(s.gespeichert[0].blocks[0].pers[1].perDay[0].gemeldet).toBe("Berit Kolm");
  });
  it("hors du Wochenplan (aucun nœud du plan à l'écran) : rien", async () => {
    await schalter(true); planAmSchirm(false);
    const s = coque(woche());
    setzeZelle(s, 0, 1, 0, "gemeldet", "Berit Kolm");
    expect(PW.planWirkungJetzt()).toBe(null);
    expect(s.gespeichert.length).toBe(1);
  });
});

describe("③ la frappe d'un nom", () => {
  it("lettre après lettre : un seul geste, valeur d'avant le premier caractère", async () => {
    await schalter(true); planAmSchirm(true);
    const s = coque(woche());
    for (const t of ["B", "Be", "Ber", "Berit"]) setzeZelle(s, 0, 1, 0, "gemeldet", t);
    const st = PW.planWirkungJetzt();
    expect(st.id).toBe(1);
    expect(st.aenderungen).toEqual([{ pfad: ["blocks", "0", "pers", "1", "perDay", "0", "gemeldet"], alt: "", neu: "Berit" }]);
    expect(s.gespeichert.length).toBe(4);   // chaque frappe part comme hier (la file fusionne à 400 ms)
  });
  it("une autre cellule ensuite : un nouveau geste", async () => {
    await schalter(true); planAmSchirm(true);
    const s = coque(woche());
    setzeZelle(s, 0, 1, 0, "gemeldet", "Berit Kolm");
    setzeZelle(s, 1, 0, 0, "gemeldet", "Anton Brede");
    expect(PW.planWirkungJetzt().id).toBe(2);
    expect(PW.planWirkungJetzt().aenderungen[0].pfad).toEqual(["blocks", "1", "pers", "0", "perDay", "0", "gemeldet"]);
  });
});

describe("④ Rückgängig : l'ancienne valeur par le même chemin", () => {
  it("rejoue updateWeek : la cellule revient, l'écriture repart par saveWeekDebounced", async () => {
    await schalter(true); planAmSchirm(true);
    const s = coque(woche());
    setzeZelle(s, 0, 1, 0, "gemeldet", "Berit Kolm");
    expect(PW.planWirkungRueckgaengig()).toBe(true);
    expect(s.weeks[0].blocks[0].pers[1].perDay[0].gemeldet).toBe("");
    expect(s.gespeichert.length).toBe(2);
    expect(s.gespeichert[1].blocks[0].pers[1].perDay[0].gemeldet).toBe("");
    const st = PW.planWirkungJetzt();
    expect(st.rueckgaengig).toBe(true);
    expect(PW.planWirkungRueckgaengig()).toBe(false);   // pas de second Rückgängig
  });
  it("une cellule réécrite entre-temps n'est pas écrasée", async () => {
    await schalter(true); planAmSchirm(true);
    const s = coque(woche());
    setzeZelle(s, 0, 1, 0, "gemeldet", "Berit Kolm");
    const st = PW.planWirkungJetzt();
    s.weeks = [wocheAendern(s.weeks[0], (m) => { m.blocks[0].pers[1].perDay[0].gemeldet = "Cora Feldt"; })];   // un autre geste, hors bandeau
    expect(PW.nochAktuell(st, s.weeks[0])).toBe(false);
    PW.planWirkungRueckgaengig(st);
    expect(s.weeks[0].blocks[0].pers[1].perDay[0].gemeldet).toBe("Cora Feldt");
  });
  it("la frappe défaite d'un coup : la valeur d'avant le premier caractère", async () => {
    await schalter(true); planAmSchirm(true);
    const s = coque(woche());
    for (const t of ["C", "Co", "Cora"]) setzeZelle(s, 0, 1, 0, "gemeldet", t);
    PW.planWirkungRueckgaengig();
    expect(s.weeks[0].blocks[0].pers[1].perDay[0].gemeldet).toBe("");
  });
});

describe("⑤ l'effet calculé avec les calculs de l'écran", () => {
  it("heures, ArbZG, Sollbesetzung, LV", () => {
    const alt = woche();
    const neu = wocheAendern(wocheAendern(alt, (m) => { m.blocks[0].pers[1].perDay[0].gemeldet = "Berit Kolm"; }),
      (m) => { m.blocks[1].pers[0].perDay[0].gemeldet = "Anton Brede"; });
    const aenderungen = PW.aenderungen(alt, neu);
    expect([...betroffeneZellen(aenderungen).keys()].sort()).toEqual([0, 1]);
    const projekte = [{ id: "p1", name: "Landau Hbf", baustellen: ["Landau Hbf"], sollStunden: { 150: 100 } }];
    const w = wirkungRechnen({ alt, neu, aenderungen, projekte });
    const anton = w.stunden.find((x) => x.name === "Anton Brede");
    const berit = w.stunden.find((x) => x.name === "Berit Kolm");
    expect(berit.vorMin).toBe(0); expect(berit.deltaMin).toBeGreaterThan(0);
    expect(anton.deltaMin).toBeGreaterThan(0);
    // Anton : 07:00-15:30 puis 16:00-22:00 le lundi → plus de 10 h ce jour-là
    expect(w.arbzg.neu.some((a) => a.name === "Anton Brede" && a.art === ">10h" && a.tagKurz === "Mo")).toBe(true);
    expect(w.arbzg.behoben).toEqual([]);
    expect(w.abdeckung).toEqual([expect.objectContaining({ block: 0, tag: 0, fehltVor: 1, fehltNach: 0, titel: "Landau Hbf" })]);
    expect(w.lv.gelesen).toBe(true);
    expect(w.lv.zeilen).toEqual([expect.objectContaining({ projekt: "Landau Hbf", code: "100", imLv: false })]);
    expect(stundenText(90, true)).toBe("+1,5 h"); expect(stundenText(-30, true)).toBe("−0,5 h");
  });
  it("projets pas encore lus : LV « wird gelesen », le reste calculé", () => {
    const alt = woche(); const neu = wocheAendern(alt, (m) => { m.blocks[0].pers[1].perDay[0].gemeldet = "Berit Kolm"; });
    const w = wirkungRechnen({ alt, neu, aenderungen: PW.aenderungen(alt, neu), projekte: null });
    expect(w.lv).toEqual({ gelesen: false, zeilen: [] });
    expect(w.stunden.length).toBe(1);
  });
});

describe("⑥ le bandeau", () => {
  it("allemand, Rückgängig, aucun <select> ni champ de date", async () => {
    await schalter(true); planAmSchirm(true);
    const s = coque(woche());
    setzeZelle(s, 1, 0, 0, "gemeldet", "Anton Brede");
    const html = renderToStaticMarkup(createElement(PlanWirkungInhalt, { stand: PW.planWirkungJetzt(), projekte: [] }));
    expect(html).toContain("Wirkung dieser Änderung");
    expect(html).toContain("Rückgängig");
    expect(html).toContain('data-anker="plan-wirkung.arbzg"');
    expect(html).toContain("über 10 Stunden am Tag");
    expect(html).not.toMatch(/<select|type="date"|undefined|NaN|\[object/);
    const nach = renderToStaticMarkup(createElement(PlanWirkungInhalt, { stand: null, projekte: [] }));
    expect(nach).toBe("");
  });
});

describe("⑦ App.jsx et la paie", () => {
  const app = lies("src", "legacy", "App.jsx");
  const Z = app.split("\n");
  it("22520 lignes ; saveWeekDebounced inchangé ; l'annonce après l'écriture confiée", () => {
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    expect(app).toContain("verzoegerung:400,");
    expect(app).toContain("const saveWeekDebounced=(w)=>saveT.current.plane(w.tag,w);");
    expect(Z[2409]).toContain("weeks[ix]=w;saveWeekDebounced(w);planWirkungMerken({i,alt:d.weeks[ix],neu:w,zurueck:updateWeek});");
    expect(Z[524]).toContain('import { planWirkungMerken } from "../lib/planung/planWirkung.js";');
    expect(app.split("planWirkung").length - 1).toBe(3);
  });
  it("aucun import de la paie", () => {
    for (const f of ["src/lib/planung/planWirkung.js", "src/modules/einsatzsteuerung/planWirkung/wirkungRechnen.js", "src/modules/einsatzsteuerung/planWirkung/PlanWirkungBand.jsx"]) {
      expect(lies(f)).not.toMatch(/lohn|Lohn|rateFor|AbwesenheitenView/);
    }
  });
});

describe("④bis une ligne ajoutée, le réducteur différé, le réducteur rejoué", () => {
  /** Comme React : updateWeek pose un réducteur, exécuté plus tard (et deux fois, comme StrictMode). */
  function coqueReact(start) {
    const s = { weeks: [start], gespeichert: [], warte: [] };
    const updateWeek = (i, mut) => { s.warte.push((weeks0) => {
      const weeks = weeks0.slice(); const ix = typeof i === "string" ? weeks.findIndex((w) => w && w.tag === i) : i;
      const w = wocheAendern(weeks[ix], mut); weeks[ix] = w; s.gespeichert.push(w); PW.planWirkungMerken({ i, alt: weeks0[ix], neu: w, zurueck: updateWeek });
      return weeks; }); };
    s.rendern = () => { while (s.warte.length) { const f = s.warte.shift(); f(s.weeks); s.weeks = f(s.weeks); } };   // deux passages
    s.updateWeek = updateWeek;
    return s;
  }
  it("« + Mitarbeiter » puis Rückgängig : la ligne est retirée, pas laissée en trou ; un seul geste malgré le double passage", async () => {
    await schalter(true); planAmSchirm(true);
    const s = coqueReact(woche());
    s.updateWeek(0, (m) => { m.blocks[0].pers.push({ perDay: PERDAY() }); });
    s.rendern();
    expect(s.weeks[0].blocks[0].pers.length).toBe(3);
    const st = PW.planWirkungJetzt();
    expect(st.id).toBe(1);
    expect(st.aenderungen.map((a) => a.pfad.join("."))).toEqual(["blocks.0.pers.2"]);
    planAmSchirm(false);   // même si le plan venait d'être quitté, le geste inverse est reconnu
    PW.planWirkungRueckgaengig();
    s.rendern();
    expect(s.weeks[0].blocks[0].pers.length).toBe(2);
    expect(PW.planWirkungJetzt().rueckgaengig).toBe(true);
    expect(PW.planWirkungJetzt().id).toBe(2);
  });
  it("la frappe, réducteurs doublés : toujours la valeur d'avant le premier caractère", async () => {
    await schalter(true); planAmSchirm(true);
    const s = coqueReact(woche());
    for (const t of ["D", "Da", "Dana"]) { s.updateWeek(0, (m) => { m.blocks[0].pers[1].perDay[0].gemeldet = t; }); s.rendern(); }
    expect(PW.planWirkungJetzt().id).toBe(1);
    expect(PW.planWirkungJetzt().aenderungen).toEqual([{ pfad: ["blocks", "0", "pers", "1", "perDay", "0", "gemeldet"], alt: "", neu: "Dana" }]);
    PW.planWirkungRueckgaengig(); s.rendern();
    expect(s.weeks[0].blocks[0].pers[1].perDay[0].gemeldet).toBe("");
  });
});
