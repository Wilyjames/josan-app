// ============================================================
//  PERF 03.11.2026 — la connexion Statistiker (12,1 s en prod, 8 s de long
//  tasks). Le Cockpit calcule `firmenErgebnisse` sur 12 semaines ; chaque
//  semaine dépliait à nouveau toutes les positions de coûts et chaque
//  Belegung parcourait tous les Einsätze. Deux remèdes, mêmes chiffres :
//   ① `unterkunftBelegungenAufloesen` lit un index par personne (même règle) ;
//   ② les positions dépliées sont gardées par (geld, st, horizon).
//  Ce banc compare au calcul d'avant (copie de l'ancienne boucle ; `st`
//  recopié par période pour contourner le mémo) et mesure les deux.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { demoData } from "../../lib/demoData.js";
import { firmenErgebnisse } from "../../modules/statistik/firmenkosten.js";
import { unterkunftBelegungenAufloesen } from "../../modules/statistik/sammler.js";
import { buildGeld } from "../../lib/geld.js";
import { clean } from "../../lib/format.js";
import { dayDate } from "../../lib/dates.js";

vi.setConfig({ testTimeout: 180000 });   // la référence (sans mémo) est lente par construction, et la machine est chargée

/** L'ancienne boucle, mot pour mot (avant le 03.11.2026). */
function altAufloesen(positionen = [], einsaetze = []) {
  const einsatzTag = (d) => {
    if (typeof d === "string") return d.slice(0, 10);
    const x = d instanceof Date ? d : null;
    return x && !isNaN(x) ? `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}` : "";
  };
  const zahl = (x) => (x == null || x === "" || isNaN(+x) ? 0 : +x);
  const out = [];
  for (const kp of positionen || []) {
    const b = kp && kp.belegung;
    if (!b) { out.push(kp); continue; }
    const name = clean(b.name).toLowerCase();
    const je = new Map();
    for (const e of einsaetze || []) {
      if (!e || (e.wirk && e.wirk.zaehlt === false)) continue;
      const wer = (b.maId && clean(e.maId) === b.maId) || (!b.maId && name && clean(e.name).toLowerCase() === name)
        || (b.maId && !clean(e.maId) && name && clean(e.name).toLowerCase() === name);
      if (!wer) continue;
      const t = einsatzTag(e.date || (e.monday ? dayDate(e.monday, e.tag) : null));
      if (!t || t < b.von || t > b.bis) continue;
      const bs = clean(e.baustelle);
      if (!bs || bs === "—") continue;
      je.set(bs, (je.get(bs) || 0) + 1);
    }
    if (!je.size) { out.push(kp); continue; }
    const ziele = [...je.keys()].sort();
    const gesamt = ziele.reduce((a, k) => a + je.get(k), 0);
    const gesamtCt = Math.round(zahl(kp.betrag) * 100);
    let kum = 0;
    for (const bs of ziele) {
      const vorher = Math.round(gesamtCt * kum / gesamt);
      kum += je.get(bs);
      const teilCt = Math.round(gesamtCt * kum / gesamt) - vorher;
      out.push({ ...kp, id: ziele.length > 1 ? `${kp.id}:${bs}` : kp.id, betrag: teilCt / 100,
        baustelle: bs, zuordnung: "automatisch", bezeichnung: `${kp.bezeichnung} (${bs})` });
    }
  }
  return out;
}

/** La démo, étirée sur `n` semaines (les lundis reculent d'une semaine chacun). */
function grosseWelt(n = 40) {
  const d = demoData();
  const basis = d.weeks;
  const weeks = [];
  for (let k = n - 1; k >= 0; k--) for (const w of basis) {
    const m = new Date(w.monday); m.setDate(m.getDate() - 21 * k);
    weeks.push({ ...JSON.parse(JSON.stringify(w)), monday: m.toISOString(), tag: w.tag + "-" + k });
  }
  return { ...d, weeks };
}

function belegungen(einsaetze, n = 120) {
  const namen = [...new Set(einsaetze.map((e) => e.name).filter(Boolean))];
  const ids = [...new Set(einsaetze.map((e) => e.maId).filter(Boolean))];
  const out = [];
  for (let i = 0; i < n; i++) {
    const tage = einsaetze.map((e) => (e.date ? e.date.toISOString().slice(0, 10) : "")).filter(Boolean).sort();
    const von = tage[(i * 37) % tage.length] || "2026-01-01";
    const bis = tage[Math.min(tage.length - 1, ((i * 37) % tage.length) + 40)] || "2026-12-31";
    out.push({ id: "bel-" + i, kategorie: "unterkunft", bezeichnung: "Unterkunft " + i, betrag: 100 + i, datum: von.slice(0, 7) + "-01",
      belegung: { maId: i % 3 === 0 ? (ids[i % (ids.length || 1)] || null) : null,
        name: i % 3 === 1 ? null : (namen[i % (namen.length || 1)] || "").toUpperCase(), von, bis } });
  }
  out.push({ id: "ohne", kategorie: "sonstiges", bezeichnung: "x", betrag: 5, datum: "2026-01-01" });
  return out;
}

describe("perf-0311 · Statistik / Cockpit", () => {
  const welt = grosseWelt(20);
  const geld = buildGeld(welt, {}, {});
  const posten = belegungen(geld.all, 60);

  it("① l'index rend exactement les parts de l'ancienne boucle", () => {
    expect(geld.all.length).toBeGreaterThan(200);
    const neu = unterkunftBelegungenAufloesen(posten, geld.all);
    expect(neu).toEqual(altAufloesen(posten, geld.all));
    expect(neu.some((p) => p.zuordnung === "automatisch")).toBe(true);
    // un Einsatz sans maId, une Belegung avec maId : le nom décide encore
    const e = [{ name: "Anna", maId: "", baustelle: "B1", date: "2026-03-02" }, { name: "anna", maId: "m9", baustelle: "B2", date: "2026-03-03" },
      { name: "Anna", maId: "m1", baustelle: "B3", date: "2026-03-04", wirk: { zaehlt: false } }];
    const p = [{ id: "p", betrag: 10, bezeichnung: "U", belegung: { maId: "m1", name: "ANNA", von: "2026-03-01", bis: "2026-03-31" } },
      { id: "q", betrag: 10, bezeichnung: "U", belegung: { maId: null, name: "anna", von: "2026-03-01", bis: "2026-03-31" } }];
    expect(unterkunftBelegungenAufloesen(p, e)).toEqual(altAufloesen(p, e));
  });

  it("② 12 semaines : mêmes résultats qu'un calcul sans mémo, et plus vite", () => {
    const st = { alleKosten: posten, einstellungen: {}, zuordnungen: {}, fahrzeugPlan: {} };
    const perioden = welt.weeks.slice(-12).map((w) => ({ periode: "woche", anker: w.monday.slice(0, 10) }));
    const args = { data: welt, fin: {}, fuelwk: {}, rechnreg: null, ist: {}, quellen: null, perioden };
    const t0 = performance.now();
    const neu = firmenErgebnisse({ ...args, st });
    const tNeu = performance.now() - t0;
    // la référence : chaque période voit un `st` neuf (aucune position partagée), donc l'ancien chemin
    const t1 = performance.now();
    const ref = perioden.map((p) => firmenErgebnisse({ ...args, st: { ...st }, perioden: [p] })[0]);
    const tRef = performance.now() - t1;
    expect(neu.map((e) => e.res)).toEqual(ref.map((e) => e.res));
    expect(neu.every((e) => e.res && e.res.summe)).toBe(true);
    expect(tNeu).toBeLessThan(tRef);
  });
});
