// AUDIT PLANUNG 08.12 · P1 — « Vorschlag übernehmen » (Planungsassistent) pose une proposition sur les
// lignes du Kasten. Le corps RÉEL de `vorschlagAnwenden` (App.jsx) est rejoué ici avec un plan en mémoire :
// `mut` applique à la semaine fraîche, `setP` écrit la case (et lève si la ligne n'existe pas, comme la
// mise à jour de la semaine). Rouge sur de68a37eea : « Stammteam übernehmen » écrivait B PAR-DESSUS A sur
// la seule ligne ouverte, et une ligne neuve après une ligne reprise visait un index inexistant.
import { describe, it, expect } from "vitest";
import { appAllein } from "../_quelle.js";
import { clean } from "../../lib/format.js";
import { leereZeile } from "../../modules/einsatzsteuerung/logic.js";

function koerper(start, ende) {
  const src = appAllein();
  const a = src.indexOf(start); expect(a, start).toBeGreaterThan(0);
  const b = src.indexOf(ende, a); expect(b, ende).toBeGreaterThan(a);
  return src.slice(a + start.length, b).replace(/\};(?:\s*\/\*[\s\S]*?\*\/)?\s*$/, "");
}
const zelle = (funktion = "", gemeldet = "") => ({ funktion, gemeldet, abgerechnet: "", auto: "" });
const zeile = (z) => { const r = leereZeile(); r.perDay[0] = z; return r; };

async function bereit() {
  let vz = null; try { vz = (await import("../../modules/einsatzsteuerung/vorschlagZeilen.js")).vorschlagZeilen; } catch { /* de68a37eea : absent */ }
  return vz;
}
function anwenden(v, week, { sim = null, vz = null } = {}) {
  let stand = JSON.parse(JSON.stringify(week));
  const toasts = [], fehler = [];
  const body = koerper("const vorschlagAnwenden=(v)=>{", "  /** Les fonctions OUVERTES du jour");
  const f = new Function("v", "nurLesen", "monatSperrt", "week", "mut", "setP", "clean", "vorschlagUebernommen", "drole",
    "sim", "simAus", "toast", "tt", "leereZeile", "vorschlagZeilen", "auditFix1208An", "akteurPerson", "verlaufAkteur", body);
  const mut = (fn) => { const w = JSON.parse(JSON.stringify(stand)); try { fn(w); stand = w; } catch (e) { fehler.push(e); } };
  const setP = (bi, pi, d, feld, wert) => {
    if (sim) return false;
    mut((w) => { Object.assign(w.blocks[bi].pers[pi].perDay[d], { [feld]: wert }); }); return true; };
  f(v, false, () => false, week, mut, setP, clean, () => {}, "dispo", sim, { current: false },
    (t) => toasts.push(t), (x) => x, leereZeile, vz, () => true, () => "Person", () => ({}));
  return { stand, toasts, fehler };
}

describe("P1 · Vorschlag übernehmen pose chaque personne sur SA ligne", () => {
  it("Stammteam : A vise la ligne ouverte, B une ligne neuve — A reste, B arrive sur une ligne neue", async () => {
    const vz = await bereit();
    const week = { tag: "07.12-13.12.26", monday: "2026-12-06T23:00:00.000Z",
      blocks: [{ titles: ["X"], days: [{}], pers: [zeile(zelle("100 SI", ""))] }] };
    const v = { bi: 0, d: 0, aenderungen: [
      { bi: 0, pi: 0, d: 0, feld: "gemeldet", wert: "Anna A", neueZeile: false, zeileRef: "pi:0" },
      { bi: 0, pi: null, d: 0, feld: "funktion", wert: "150 SA", neueZeile: true, zeileRef: "neu:Bert B" },
      { bi: 0, pi: null, d: 0, feld: "gemeldet", wert: "Bert B", neueZeile: true, zeileRef: "neu:Bert B" } ] };
    const { stand, fehler } = anwenden(v, week, { vz });
    expect(fehler).toEqual([]);
    const namen = stand.blocks[0].pers.map((p) => p.perDay[0].gemeldet);
    expect(namen).toEqual(["Anna A", "Bert B"]);
    expect(stand.blocks[0].pers[0].perDay[0].funktion).toBe("100 SI");
  });

  it("une ligne reprise puis une ligne neuve : l'index de la ligne neuve existe", async () => {
    const vz = await bereit();
    const week = { tag: "07.12-13.12.26", monday: "2026-12-06T23:00:00.000Z",
      blocks: [{ titles: ["X"], days: [{}], pers: [zeile(zelle("100 SI", ""))] }] };
    const v = { bi: 0, d: 0, aenderungen: [
      { bi: 0, pi: null, d: 0, feld: "gemeldet", wert: "Anna A", neueZeile: true, zeileRef: "neu:Anna A" },
      { bi: 0, pi: null, d: 0, feld: "funktion", wert: "100 SI", neueZeile: true, zeileRef: "neu:Bert B" },
      { bi: 0, pi: null, d: 0, feld: "gemeldet", wert: "Bert B", neueZeile: true, zeileRef: "neu:Bert B" } ] };
    const { stand, fehler } = anwenden(v, week, { vz });
    expect(fehler, "une écriture visait une ligne qui n'existe pas").toEqual([]);
    expect(stand.blocks[0].pers.map((p) => p.perDay[0].gemeldet)).toEqual(["Anna A", "Bert B"]);
  });

  it("en Zwilling, une proposition qui demande une ligne neuve n'écrit RIEN dans le vrai plan", async () => {
    const vz = await bereit();
    const week = { tag: "07.12-13.12.26", monday: "2026-12-06T23:00:00.000Z",
      blocks: [{ titles: ["X"], days: [{}], pers: [] }] };
    const v = { bi: 0, d: 0, aenderungen: [
      { bi: 0, pi: null, d: 0, feld: "gemeldet", wert: "Anna A", neueZeile: true, zeileRef: "neu:Anna A" } ] };
    const { stand, toasts } = anwenden(v, week, { vz, sim: { aktionen: [] } });
    expect(stand.blocks[0].pers.length, "une ligne vide entrait dans le plan réel pendant la simulation").toBe(0);
    expect(toasts.join(" ")).toMatch(/Zwilling/);
  });
});
