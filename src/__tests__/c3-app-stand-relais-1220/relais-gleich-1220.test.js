// ============================================================
//  fix:app_stand_relais_1220 (20.12.2026) — LES MÊMES VALEURS LUES, MOINS DE RÉVEILS. Une même suite de dépôts du relais du
//  Wochenplan (appStandMelden), jouée clé AUS puis clé AN (concept:v2_echte_daten_1217 AN des deux côtés) :
//   ① après CHAQUE dépôt, ce que lisent les écrans V2 — appStand(), appStandSelbst(), appStandZeiten() — est identique (toEqual) ;
//   ② AN ne réveille jamais plus que AUS, et ne réveille PAS quand l'app redonne des copies au contenu identique ;
//   ③ un vrai changement (un élément de plus, un élément remplacé, un champ d'objet changé, null) réveille et se lit ;
//   ④ AUS : la clé éteinte, chaque nouvelle référence réveille, comme avant.
//  La suite : 2 000 dépôts tirés (graine fixe) mêlant mêmes références, copies égales en surface et vrais changements, plus
//  des dépôts partiels (appStandTeilMelden) et des minutes qui avancent.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { appStandMelden, appStandTeilMelden, appStand, appStandSelbst, appStandZeiten, appStandAbonnieren, _appStandLeeren } from "../../modules/v2/anschluss/appStand.js";
import { APP_STAND_RELAIS, V2_ECHTE_DATEN } from "../../modules/v2/anschluss/schalter.js";

afterEach(() => { schalterLeserSetzen(null); _appStandLeeren(); });
const zufall = (s) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const ruhe = () => new Promise((r) => setTimeout(r, 0));

/** La suite de dépôts : chaque pas = { art, p | t, minute }. Les objets sont construits UNE fois, pour les deux courses. */
function folge(n = 2000, saat = 1220) {
  const r = zufall(saat); const el = Array.from({ length: 40 }, (_, i) => ({ id: `e${i}` }));
  let weeks = [el[0], el[1], el[2]], sd = { mitarbeiter: [el[3]], stand: 1 }, verf = { a: el[4] }, antraege = [], qualis = [el[5]], week = el[0];
  const schritte = []; let minute = 29000000;
  for (let i = 0; i < n; i++) {
    const w = r(); if (r() < 0.05) minute += 1;
    if (w < 0.3) { /* mêmes références */ }
    else if (w < 0.7) { weeks = [...weeks]; sd = { ...sd }; verf = { ...verf }; antraege = [...antraege]; qualis = [...qualis]; }   // copies égales en surface
    else if (w < 0.78) weeks = [...weeks, el[Math.floor(r() * 40)]];
    else if (w < 0.84) { const c = [...weeks]; c[Math.floor(r() * c.length)] = el[Math.floor(r() * 40)]; weeks = c; }
    else if (w < 0.88) sd = { ...sd, stand: sd.stand + 1 };
    else if (w < 0.91) verf = r() < 0.5 ? null : { a: el[Math.floor(r() * 40)] };
    else if (w < 0.94) week = weeks[Math.floor(r() * weeks.length)];
    else if (w < 0.97) { schritte.push({ art: "teil", t: r() < 0.5 ? { material: [el[Math.floor(r() * 40)]] } : { fuhrpark: { x: el[Math.floor(r() * 40)] } }, minute }); continue; }
    else antraege = r() < 0.5 ? [...antraege, el[Math.floor(r() * 40)]] : [];
    schritte.push({ art: "plan", p: { weeks, sd, verf, antraege, qualis, week, vw: { nie: true } }, minute });
  }
  return schritte;
}
async function spielen(schritte, an) {
  _appStandLeeren();
  const karte = { [V2_ECHTE_DATEN]: "an", ...(an ? { [APP_STAND_RELAIS]: "an" } : {}) };
  schalterLeserSetzen(() => karte);
  let weckrufe = 0; const ab = appStandAbonnieren(() => { weckrufe += 1; });
  const gelesen = [], rufe = [];
  for (const s of schritte) {
    const vor = weckrufe;
    if (s.art === "plan") appStandMelden(s.p, { jetzt: () => s.minute }); else appStandTeilMelden(s.t, { jetzt: () => s.minute });
    await ruhe();
    gelesen.push({ stand: appStand(), selbst: appStandSelbst(), zeiten: appStandZeiten() });
    rufe.push(weckrufe - vor);
  }
  ab(); return { gelesen, rufe, weckrufe };
}

describe("fix:app_stand_relais_1220 — mêmes valeurs lues, AN contre AUS", () => {
  it("① ② 2 000 dépôts tirés : après chaque dépôt, les mêmes valeurs ; AN ne réveille jamais plus que AUS", async () => {
    const s = folge();
    const aus = await spielen(s, false), an = await spielen(s, true);
    expect(an.gelesen.length).toBe(s.length);
    for (let i = 0; i < s.length; i++) expect(an.gelesen[i], `pas ${i}`).toEqual(aus.gelesen[i]);
    for (let i = 0; i < s.length; i++) expect(an.rufe[i], `pas ${i}`).toBeLessThanOrEqual(aus.rufe[i]);
    expect(an.weckrufe).toBeLessThan(aus.weckrufe * 0.6);   // suite tirée : ≈ 30 % de vrais changements (mesuré : 712 contre 1384)
  }, 120000);
  it("② des copies au contenu identique, dans la même minute : AUS réveille à chaque dépôt, AN jamais", async () => {
    const e = [{ id: 1 }, { id: 2 }]; const basis = { weeks: e, sd: { m: e[0] }, verf: null, antraege: [], qualis: [], week: e[0] };
    const s = [{ art: "plan", p: basis, minute: 7 }, ...Array.from({ length: 20 }, () => ({ art: "plan", p: { ...basis, weeks: [...e], sd: { m: e[0] }, antraege: [], qualis: [] }, minute: 7 }))];
    const aus = await spielen(s, false), an = await spielen(s, true);
    expect(aus.rufe.slice(1)).toEqual(Array(20).fill(1));
    expect(an.rufe.slice(1)).toEqual(Array(20).fill(0));
    expect(an.gelesen).toEqual(aus.gelesen);
    expect(an.gelesen[20].stand.weeks).toBe(an.gelesen[0].stand.weeks);   // AN : l'ancienne référence est gardée
  });
  it("② la minute avance : AN réveille une fois (l'heure de lecture change), avec la même heure que AUS", async () => {
    const e = [{ id: 1 }]; const s = [{ art: "plan", p: { weeks: e }, minute: 1 }, { art: "plan", p: { weeks: [...e] }, minute: 1 }, { art: "plan", p: { weeks: [...e] }, minute: 2 }];
    const aus = await spielen(s, false), an = await spielen(s, true);
    expect(an.rufe).toEqual([1, 0, 1]); expect(aus.rufe).toEqual([1, 1, 1]);
    expect(an.gelesen.map((g) => g.zeiten)).toEqual(aus.gelesen.map((g) => g.zeiten));
    expect(an.gelesen[2].zeiten.weeks).toBe(2);
  });
  it("③ un vrai changement réveille et se lit (élément ajouté, remplacé, champ changé, null)", async () => {
    const a = { id: "a" }, b = { id: "b" };
    const s = [{ art: "plan", p: { weeks: [a], sd: { x: a } }, minute: 1 }, { art: "plan", p: { weeks: [a, b], sd: { x: a } }, minute: 1 },
      { art: "plan", p: { weeks: [b, b], sd: { x: a } }, minute: 1 }, { art: "plan", p: { weeks: [b, b], sd: { x: b } }, minute: 1 }, { art: "plan", p: { weeks: null, sd: { x: b } }, minute: 1 }];
    const an = await spielen(s, true), aus = await spielen(s, false);
    expect(an.rufe).toEqual([1, 1, 1, 1, 1]);
    expect(an.gelesen).toEqual(aus.gelesen);
    expect(an.gelesen.map((g) => g.stand.weeks && g.stand.weeks.map((x) => x.id))).toEqual([["a"], ["a", "b"], ["b", "b"], ["b", "b"], null]);
    expect(an.gelesen[3].stand.sd.x).toBe(b);
  });
  it("④ AUS : la clé éteinte, chaque nouvelle référence réveille (le comportement d'avant)", async () => {
    const e = [{ id: 1 }]; const s = [{ art: "plan", p: { weeks: e }, minute: 1 }, { art: "plan", p: { weeks: e }, minute: 1 }, { art: "plan", p: { weeks: [...e] }, minute: 1 }];
    const aus = await spielen(s, false);
    expect(aus.rufe).toEqual([1, 0, 1]);
    expect(aus.gelesen[2].stand.weeks).not.toBe(aus.gelesen[0].stand.weeks);
  });
});
