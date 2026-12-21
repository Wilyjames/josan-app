// FIX-VITESSE 1216 · point 8 (audit 3 D3) — clé perf:wochenplan_impakt_1216. DONNÉES INVENTÉES (Person 1…n, Baustelle 1…n).
// ① le chemin court rend EXACTEMENT ce que rend le calcul d'hier, case par case (semaines inventées, horaires variés,
//    Soll, jours sans horaire, personne « comme si » déjà au plan → repli sur le calcul d'hier)
// ② la base de la semaine : une fois par objet semaine ; la file de décisions : une fois par (monde, profil), 2 s au plus
// ③ AN = AUS au rendu (hors balise <style>, dédoublonnée sous AN) : WirkungVorab et ImpaktVorschau
// ④ la mesure : toutes les cases d'une grande semaine, AUS puis AN (temps écrit dans le rapport et la fiche)
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import fs from "node:fs";

const KARTE = { an: new Set() };
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => KARTE.an.has(k) }));
// K-ROUGE-IMPAKT 1221 — UNE SEMAINE MODÈLE INVENTÉE à la place de lib/woche.js (fichier de PAIE, jamais lu ni chargé ici).
// Preuve que le banc était périmé : depuis be5b6b196f1 / 9683a976dbf (19.12, garde de paie, scripts/paie-garde.vite.mjs),
// sous vitest tout import de lib/woche.js par du code non-paie reçoit un bouchon NEUTRE (chaque fonction rend undefined) :
// weekEinsaetze/weekAuslastung ne calculaient plus rien → ① « expected false to be true » (aucune minute), ② TypeError
// (undefined non itérable dans wochenBasis), ④ le chrono d'un bouchon (AUS 3–6 ms, AN 4–9 ms, AN repris par le calcul d'hier).
// Ce banc vise impaktSchnell1216.js et WirkungVorab.jsx, pas la paie : il les nourrit d'un modèle inventé qui garde la seule
// propriété dont dépend le chemin court (les Einsätze d'une personne ne lisent que week.tag, week.monday et SON Kasten ; un
// Kasten absent du tableau est sauté). vi.mock d'un module de paie : voie prévue par la garde (paie-garde.vite.mjs, en-tête).
// Les autres noms restent ceux du bouchon. Aucun seuil ni assertion touchés.
vi.mock("../../lib/woche.js", async (orig) => {
  const { namensSchluessel } = await import("../../lib/format.js");
  const minuten = (hm) => { const m = /^(\d{1,2}):(\d{2})$/.exec(hm || ""); return m ? Number(m[1]) * 60 + Number(m[2]) : null; };
  const zeit = (u) => {   // « 06:00-14:30 », « 07:00-15:00 P45 » (Pause), sinon rien
    const m = /^\s*(\d{1,2}:\d{2})\s*-\s*(\d{1,2}:\d{2})(?:\s+P(\d+))?\s*$/.exec(String(u || ""));
    if (!m) return { von: "", bis: "", net: 0 };
    let dauer = minuten(m[2]) - minuten(m[1]); if (dauer <= 0) dauer += 24 * 60;
    return { von: m[1], bis: m[2], net: Math.max(0, dauer - Number(m[3] || 0)) };
  };
  const weekEinsaetze = (week) => {
    const out = []; if (!week) return out;
    (week.blocks || []).forEach((b, bi) => {
      if (!b) return;
      for (let d = 0; d < 7; d++) {
        const D = (b.days && b.days[d]) || {};
        if (!(String(D.uhrzeit || "").trim() || (b.titles && b.titles[d]))) continue;
        const { von, bis, net } = zeit(D.uhrzeit);
        (b.pers || []).forEach((p, pi) => {
          const pd = (p && p.perDay && p.perDay[d]) || {}; const name = String(pd.gemeldet || "").trim();
          if (!name) return;
          out.push({ id: `${week.tag}_${bi}_${d}_${pi}`, weekTag: week.tag, tag: d, name, funktion: String(pd.funktion || ""), von, bis, net, block: bi, pi, uhrzeit: D.uhrzeit });
        });
      }
    });
    return out;
  };
  const geplanteSchicht = (e) => !!(e && e.von && e.bis);
  const weekAuslastung = (week) => { const m = {}; for (const e of weekEinsaetze(week)) if (geplanteSchicht(e)) { const k = namensSchluessel(e.name); m[k] = (m[k] || 0) + e.net; } return m; };
  const auslastungStufe = (min) => ((min || 0) >= 48 * 60 ? "over" : (min || 0) >= 40 * 60 ? "warn" : "ok");
  return { ...(await orig()), weekEinsaetze, weekAuslastung, geplanteSchicht, auslastungStufe };
});

import { WOCHENPLAN_IMPAKT_1216, wochenBasis, fileGemerkt, FILE_MS, wochenplanImpakt1216An } from "../../modules/zwillingRegler/vorSpeichern/impaktSchnell1216.js";
import WirkungVorab, { wirkungVorab, IMPAKT_VOR_SPEICHERN_SCHALTER, VORSCHAU_NAME } from "../../modules/zwillingRegler/vorSpeichern/WirkungVorab.jsx";
import ImpaktVorschau from "../../modules/zwillingRegler/etape5/ImpaktVorschau.jsx";

const S = WOCHENPLAN_IMPAKT_1216;
const UHR = ["06:00-14:30", "22:00-06:00", "07:00-15:00 P45", "", "05:30-18:00", "13:00-21:00", "x"];
function woche(nBl, nPers, { tag = "KW-erfunden", monday = "2026-12-14", vorschauSchon = false } = {}) {
  const blocks = [];
  for (let bi = 0; bi < nBl; bi++) {
    const days = Array.from({ length: 7 }, (_, d) => ({ uhrzeit: (bi + d) % 5 === 3 ? "" : UHR[(bi * 3 + d) % UHR.length], kunde: "", anr: `A${bi}`, sid: `s${bi}-${d}` }));
    const pers = Array.from({ length: nPers }, (_, pi) => ({ perDay: Object.fromEntries(Array.from({ length: 7 }, (_, d) => [d, (pi + d + bi) % 4 === 0 ? {} : { gemeldet: `Person ${(bi * nPers + pi) % 37} (erfunden)`, funktion: ["100", "120", "150", "200"][(pi + d) % 4] }])) }));
    if (vorschauSchon && bi === 1) pers.push({ perDay: { 2: { gemeldet: VORSCHAU_NAME, funktion: "100" } } });
    blocks.push({ titles: Array.from({ length: 7 }, (_, d) => (d === 6 && bi % 2 ? "" : `Baustelle ${bi}`)), days, pers, ...(bi % 3 === 0 ? { soll: [{ funktion: "100", anzahl: 3 }, { funktion: "150", anzahl: 1 }] } : {}) });
  }
  return { tag, monday, blocks };
}
const alleZellen = (w, schnell) => { const out = []; for (let bi = 0; bi < w.blocks.length; bi++) for (let d = 0; d < 7; d++) out.push(wirkungVorab(w, bi, d, schnell)); return out; };

beforeEach(() => { KARTE.an = new Set(); });

describe("① chemin court = calcul d'hier, case par case", () => {
  it("semaines inventées (2, 8, 20 Kästen ; personne « comme si » déjà au plan)", () => {
    for (const w of [woche(2, 3), woche(8, 6), woche(20, 5, { monday: "2026-03-30" }), woche(5, 4, { vorschauSchon: true })]) {
      const alt = alleZellen(w, false); const neu = alleZellen(w, true);
      expect(neu).toEqual(alt);
      expect(alt.filter(Boolean).length).toBeGreaterThan(0);
      expect(alt.some((x) => x && x.minuten)).toBe(true);
      expect(alt.some((x) => x && x.besetzung)).toBe(true);
    }
  });
});

describe("② une fois par semaine, une fois par monde", () => {
  it("wochenBasis : le même objet pour la même semaine, un autre pour une autre", () => {
    const w = woche(3, 3); expect(wochenBasis(w)).toBe(wochenBasis(w)); expect(wochenBasis({ ...w })).not.toBe(wochenBasis(w));
  });
  it("fileGemerkt : (monde, profil) gardé FILE_MS", () => {
    const welt = {}; let n = 0; const f = () => ++n;
    expect(fileGemerkt(welt, "chefin", f, "", 0)).toBe(1); expect(fileGemerkt(welt, "chefin", f, "", FILE_MS - 1)).toBe(1);
    expect(fileGemerkt(welt, "teamleiter", f, "", 1)).toBe(2); expect(fileGemerkt(welt, "chefin", f, "", FILE_MS)).toBe(3);
    expect(fileGemerkt({}, "chefin", f, "", 1)).toBe(4); expect(fileGemerkt(null, "chefin", f)).toBe(5);
  });
  it("seul « an » allume", () => { expect(wochenplanImpakt1216An()).toBe(false); KARTE.an = new Set([S]); expect(wochenplanImpakt1216An()).toBe(true); });
});

describe("③ AN = AUS au rendu (hors <style>)", () => {
  const ohneStil = (x) => x.replace(/<style[^>]*>[\s\S]*?<\/style>/g, "");
  it("WirkungVorab, chaque case d'une semaine", () => {
    const w = woche(6, 4);
    const html = (extra) => { KARTE.an = new Set([IMPAKT_VOR_SPEICHERN_SCHALTER, ...extra]); return Array.from({ length: 42 }, (_, i) => r(h(WirkungVorab, { week: w, bi: Math.floor(i / 7), d: i % 7 }))).join("\n"); };
    const aus = html([]), an = html([S]);
    expect(aus).toContain("zwilling.vor-speichern");
    expect(ohneStil(an)).toBe(ohneStil(aus));
  });
  it("ImpaktVorschau schicht_besetzung (monde et profil donnés)", () => {
    const welt = { jetzt: "2026-12-16T08:00:00.000Z", weeks: [woche(3, 3)] };
    const html = (extra) => { KARTE.an = new Set(extra); return r(h(ImpaktVorschau, { geste: "schicht_besetzung", an: true, welt, profil: "chefin", lektionen: [], schicht: { baustelle: "Baustelle 1", datum: "2026-12-15", uhrzeit: "06:00-14:30", sid: "s1-1", personen: 2 } })); };
    const aus = html([]), an = html([S]);
    expect(aus).toContain("zwilling.impakt");
    expect(ohneStil(an)).toBe(ohneStil(aus));
  });
});

describe("④ mesure (toutes les cases, une grande semaine)", () => {
  it("AUS puis AN", () => {
    const zeit = (f, n = 3) => { const t = []; for (let i = 0; i < n; i++) { const a = performance.now(); f(); t.push(performance.now() - a); } return Math.round(t.sort((x, y) => x - y)[Math.floor(n / 2)]); };
    const mess = {};
    for (const [nBl, nPers] of [[15, 6], [25, 8]]) {
      const aus = zeit(() => alleZellen(woche(nBl, nPers), false));
      const an = zeit(() => alleZellen(woche(nBl, nPers), true));   // semaine NEUVE à chaque tour : la base est recalculée, comme après une frappe
      mess[`${nBl}x7_cases_${nPers}_pers`] = { aus_ms: aus, an_ms: an };
    }
    if (process.env.FIX_VITESSE_MESSUNG) fs.writeFileSync(process.env.FIX_VITESSE_MESSUNG, JSON.stringify(mess));
    for (const m of Object.values(mess)) expect(m.an_ms).toBeLessThan(m.aus_ms);
  });
});
