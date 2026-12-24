// Z4 · 24.12.2026 (soupçon de A6) — 300 mois inventés, au centime : un décompte qui ferait baisser un salaire sous le minimum de 8 heures demande TOUJOURS un motif.
// La référence est la paie elle-même (`berechneLohnMonat`), avant et après le décompte, minutes inchangées ; l'ancienne somme de l'écran (toutes les Schichten du jour) est rejouée à côté.
import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
// les clés de la paie allumées en production : le décompte trouve sa Schicht (sans sid) et confirme sa case
const AN = vi.hoisted(() => new Set(["zeitbefund:abrechnung_ohne_sid", "lohn:abrechnung_gilt_bestaetigt_1117", "lohn:gilt_case_nach_plan_1119", "lohn:ist_gilt_bestaetigt_1117", "lohn:doppelzeile_einmal_1117"]));
vi.mock("../../../lib/schalterKarte.js", async (o) => ({ ...(await o()), schalterAn: (k) => AN.has(k) }));
import { normSd } from "../../../lib/lohn.js";
import { emptyBlock } from "../../../lib/woche.js";
import { eKey, zeitbefundAus } from "../../zeitbefund/adapter.js";
import { befundKarte } from "../../zeitbefund/leser.js";
import { zeilenAus } from "../../zeitbefund/zeiterfassung.js";
import { berechneLohnMonat } from "../logic.js";
import { lohnMonatKonfig } from "../lohnMonatQuelle.js";
import { mindestGrundPflicht, mitTagBezahlt } from "../mindestGrund.js";
import { andereBezahlt, andereBezahltLesen, wocheMarkiert } from "../tagBezahlt1224.js";

let saat = 1224; const zufall = () => { saat = (saat * 1103515245 + 12345) % 2147483648; return saat / 2147483648; }, aus = (l) => l[Math.floor(zufall() * l.length)];
const NAME = "Nora Erfunden", p2 = (n) => String(n).padStart(2, "0"), cent = (x) => Math.round(x * 100);
const block = (zeit, funktion, D) => { const b = emptyBlock(); b.titles[D] = "Probe"; b.days[D] = { ...b.days[D], uhrzeit: zeit };
  b.pers = [{ perDay: Array(7).fill(null).map((_, d) => ({ funktion: d === D ? funktion : "", gemeldet: d === D ? NAME : "", maId: d === D ? "m0" : "", abgerechnet: "", auto: "" })) }]; return b; };
/** Un mois : une semaine, un jour, une à trois Schichten, chacune payée ou non (refusée = `lohnZaehltNicht`, comme le Lohn-Monat la marque). */
function monatErfinden(i) {
  const montag = new Date(2027, 0, 4 + 7 * (i * 4 + 1)), D = i % 5, tagD = new Date(montag); tagD.setDate(montag.getDate() + D);
  const ende = new Date(montag); ende.setDate(montag.getDate() + 6);
  const week = { tag: `${p2(montag.getDate())}.${p2(montag.getMonth() + 1)}-${p2(ende.getDate())}.${p2(ende.getMonth() + 1)}.${String(ende.getFullYear()).slice(2)}`, monday: montag.toISOString(), blocks: [] };
  const zeiten = [aus(["06:00-08:45", "06:00-10:00", "06:00-12:30"]), aus(["13:00-15:00", "13:00-18:00", "12:30-22:30"]), "18:30-21:00"], n = 1 + (i % 3);
  const funktion = Array.from({ length: n }, () => (zufall() < 0.2 ? "999 Büro" : "100 SI"));
  for (let k = 0; k < n; k++) week.blocks.push(block(zeiten[k], funktion[k], D));
  const unbezahlt = new Set(Array.from({ length: n }, (_, k) => k).filter((k) => k > 0 && zufall() < 0.5).map((k) => eKey(week.tag, k, D, 0)));
  return { week, D, n, funktion, unbezahlt, tag: `${tagD.getFullYear()}-${p2(tagD.getMonth() + 1)}-${p2(tagD.getDate())}`, sd: normSd({ mitarbeiter: [{ id: "m0", name: NAME, vertrag: "vollzeit_168" }], loehne: { m0: { std: 1500 / 100 + Math.floor(zufall() * 900) / 100 } } }) };
}
const konfig = { ...lohnMonatKonfig({ nurBestaetigt: false }, null) };
function brutto(M, zusatz) {
  const mag = { anwesen: {}, ist: {}, durchfuehrung: {}, antraege: [], conf: {}, zusatz };
  const einsaetze = wocheMarkiert({ week: M.week, sd: M.sd, konfig, zusatz: null }).map((e) => (M.unbezahlt.has(e.id) ? { ...e, lohnZaehltNicht: true, wirk: { ...e.wirk, lohn: false, zaehlt: false } } : e)), befund = befundKarte(mag);
  const r = berechneLohnMonat({ einsaetze, sd: M.sd, konfig, monat: M.tag.slice(0, 7), befund }).rows.find((x) => x.name === NAME);
  return { cent: r ? cent(r.brutto) : 0, einsaetze, befund, mag };
}

describe("les autres heures du jour, seulement si la paie les paie", () => {
  it("300 mois : aucun salaire ne baisse sans motif ; l'ancienne somme en laissait passer", () => {
    let gefallen = 0, frueherStill = 0;
    for (let i = 0; i < 300; i++) {
      const M = monatErfinden(i), v = brutto(M, null), z = zeilenAus({ zeitbefunde: zeitbefundAus({ ...v.mag, week: M.week }), sicht: "lohn", heute: M.tag }).find((x) => x.ort.bi === 0);
      const min = z.doppel.massgeblich.minuten, istKey = eKey(M.week.tag, 0, M.D, 0);
      const d = { [z.id]: { sid: z.sid, tag: z.tag, person: z.person, ort: z.ort, korrekturen: [{ id: "a1", art: "abrechnung", minuten: min, kategorie: "sonstiges", text: "Probe", akteur: "L", rolle: "lohn", ts: "2027-01-01T08:00:00Z" }] } };
      const n = brutto(M, d); expect(n.befund.istFuer(n.einsaetze.find((e) => e.id === istKey))).toBeTruthy();   // la paie lit bien ce décompte
      const frage = (zeile) => mindestGrundPflicht({ tag: z.tag, minuten: min, funktion: zeile.tagFunktion ?? zeile.plan.funktion, sd: M.sd, name: NAME, andereMinuten: zeile.andereMinutenTag || 0 });
      const neu = frage(mitTagBezahlt(z, andereBezahlt({ einsaetze: v.einsaetze, befund: v.befund, sd: M.sd, tag: z.tag, person: z.person, istKey }))), alt = frage(z);
      if (n.cent !== v.cent) { gefallen++; expect(n.cent, M.tag).toBeLessThan(v.cent); expect(neu, `${M.tag} : ${v.cent} -> ${n.cent}`).toBe(true); if (!alt) frueherStill++; }
      else if (neu) expect(M.funktion[0].startsWith("999"), `${M.tag} : motif demandé sans effet`).toBe(false);
    }
    expect(gefallen).toBeGreaterThan(50); expect(frueherStill).toBeGreaterThan(5);
  }, 120000);

  it("une seule Schicht ce jour-là : rien ne change et rien n'est lu ; pas lu : on demande le motif", () => {
    const z = { andereMinutenTag: 0, plan: { funktion: "100 SI" } }; expect(mitTagBezahlt(z, undefined)).toBe(z);
    expect(mitTagBezahlt({ ...z, andereMinutenTag: 600 }, undefined)).toMatchObject({ andereMinutenTag: 0, tagFunktion: undefined });
    expect(mitTagBezahlt({ ...z, andereMinutenTag: 600 }, { minuten: 600, baustelle: true })).toMatchObject({ andereMinutenTag: 600, tagFunktion: "" });
  });
  it("la lecture : non confirmée = pas payée, confirmée = comptée ; un magasin illisible remonte", async () => {
    const M = monatErfinden(1), w = { ...M.week, blocks: [block("06:00-08:45", "100 SI", M.D), block("12:30-22:30", "100 SI", M.D)] }, z = { id: "x", tag: M.tag, person: { name: NAME, maId: "m0" }, ort: { weekTag: w.tag, bi: 0, d: M.D, pi: 0 } };
    const lies = (k) => async (key, leer) => ({ wert: k[key] ?? leer, gefallen: !!k.gefallen && key === k.gefallen }), holen = async () => [w], sd = { mitarbeiter: [{ id: "m0", name: NAME }] };
    expect(await andereBezahltLesen(z, lies({ "app:stammdaten": sd }), holen)).toEqual({ minuten: 0, baustelle: false });
    const r = await andereBezahltLesen({ ...z }, lies({ "app:stammdaten": sd, "state:lohnkonfig": { nurBestaetigt: false } }), holen); expect(r.minuten === 0 || r.baustelle).toBe(true);
    await expect(andereBezahltLesen(z, lies({ gefallen: "state:conf2" }), holen)).rejects.toThrow("nicht gelesen");
  });
  it("l'écran : les quatre questions passent la ligne corrigée", () => {
    const Z = readFileSync(new URL("../../zeitbefund/components/Zeiterfassung.jsx", import.meta.url), "utf8");
    expect(Z).toContain("const z = offen ? mitTagBezahlt(zRoh, tagQ.data) : zRoh;"); expect(Z.match(/funktion: z\.tagFunktion \?\? \(/g)).toHaveLength(4);
  });
});
