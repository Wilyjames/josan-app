// Z4 · 24.12.2026 (trou trouvé et corrigé par A6) — 300 mois inventés, au centime : un décompte qui ferait baisser un salaire sous le minimum de 8 heures demande TOUJOURS un motif.
// La référence est la paie elle-même (`berechneLohnMonat`), avant et après le décompte, minutes inchangées ; l'ancienne somme de l'écran (toutes les Schichten du jour) est rejouée à côté.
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
import { lohnEinsaetzeAus, lohnMonatKonfig, lohnZaehltMarkiert } from "../lohnMonatQuelle.js";
import { mindestGrundPflicht } from "../mindestGrund.js";
import { andereMinutenBezahlt } from "../tagBezahlt1224.js";

let saat = 1224; const zufall = () => { saat = (saat * 1103515245 + 12345) % 2147483648; return saat / 2147483648; }, aus = (l) => l[Math.floor(zufall() * l.length)];
const NAME = "Nora Erfunden", p2 = (n) => String(n).padStart(2, "0"), cent = (x) => Math.round(x * 100);
const block = (zeit, funktion, D) => { const b = emptyBlock(); b.titles[D] = "Probe"; b.days[D] = { ...b.days[D], uhrzeit: zeit };
  b.pers = [{ perDay: Array(7).fill(null).map((_, d) => ({ funktion: d === D ? funktion : "", gemeldet: d === D ? NAME : "", maId: d === D ? "m0" : "", abgerechnet: "", auto: "" })) }]; return b; };
/** Un mois : une semaine, un jour, une à trois Schichten, chacune confirmée ou non (« nur bestätigt » : pas confirmée = pas payée). */
function monatErfinden(i) {
  const montag = new Date(2027, 0, 4 + 7 * (i * 4 + 1)), D = i % 5, tagD = new Date(montag); tagD.setDate(montag.getDate() + D);
  const ende = new Date(montag); ende.setDate(montag.getDate() + 6);
  const week = { tag: `${p2(montag.getDate())}.${p2(montag.getMonth() + 1)}-${p2(ende.getDate())}.${p2(ende.getMonth() + 1)}.${String(ende.getFullYear()).slice(2)}`, monday: montag.toISOString(), blocks: [] };
  const zeiten = [aus(["06:00-08:45", "06:00-10:00", "06:00-12:30"]), aus(["13:00-15:00", "13:00-18:00", "12:30-22:30"]), "18:30-21:00"], n = 1 + (i % 3);
  const funktion = Array.from({ length: n }, () => (zufall() < 0.2 ? "300 SAS" : "100 SI"));
  for (let k = 0; k < n; k++) week.blocks.push(block(zeiten[k], funktion[k], D));
  const unbezahlt = new Set(Array.from({ length: n }, (_, k) => k).filter((k) => k > 0 && zufall() < 0.5).map((k) => eKey(week.tag, k, D, 0)));
  return { week, D, n, funktion, unbezahlt, tag: `${tagD.getFullYear()}-${p2(tagD.getMonth() + 1)}-${p2(tagD.getDate())}`, sd: normSd({ mitarbeiter: [{ id: "m0", name: NAME, vertrag: "vollzeit_168" }], loehne: { m0: { std: 1500 / 100 + Math.floor(zufall() * 900) / 100 } } }) };
}
const konfig = { ...lohnMonatKonfig({}, null), bisTag: null, bisJetzt: null };
const karte = (M) => new Map(M.week.blocks.map((_, k) => eKey(M.week.tag, k, M.D, 0)).filter((id) => !M.unbezahlt.has(id)).map((id) => [id, { st: "bestaetigt" }]));
function brutto(M, zusatz) {
  const mag = { anwesen: {}, ist: {}, durchfuehrung: {}, antraege: [], conf: {}, zusatz }, statusMap = karte(M);
  const einsaetze = lohnZaehltMarkiert(lohnEinsaetzeAus({ weeks: [M.week], stammdaten: M.sd }), konfig, statusMap), befund = befundKarte(mag);
  const r = berechneLohnMonat({ einsaetze, sd: M.sd, konfig, monat: M.tag.slice(0, 7), statusMap, befund }).rows.find((x) => x.name === NAME);
  return { cent: r ? cent(r.brutto) : 0, einsaetze, befund, mag, statusMap };
}

describe("les autres heures du jour, seulement si la paie les paie", () => {
  it("300 mois : aucun salaire ne baisse sans motif ; l'ancienne somme en laissait passer", () => {
    let gefallen = 0, frueherStill = 0;
    for (let i = 0; i < 300; i++) {
      const M = monatErfinden(i), v = brutto(M, null), alle = zeilenAus({ zeitbefunde: zeitbefundAus({ ...v.mag, week: M.week }), sicht: "lohn", heute: M.tag }), erste = (l) => l.find((x) => x.ort.bi === 0), z = erste(alle);
      const min = z.doppel.massgeblich.minuten, istKey = eKey(M.week.tag, 0, M.D, 0);
      const d = { [z.id]: { sid: z.sid, tag: z.tag, person: z.person, ort: z.ort, korrekturen: [{ id: "a1", art: "abrechnung", minuten: min, kategorie: "sonstiges", text: "Probe", akteur: "L", rolle: "lohn", ts: "2027-01-01T08:00:00Z" }] } };
      const n = brutto(M, d); expect(n.befund.istFuer(n.einsaetze.find((e) => e.id === istKey))).toBeTruthy();   // la paie lit bien ce décompte
      const frage = (zeile) => mindestGrundPflicht({ tag: z.tag, minuten: min, funktion: zeile.plan.funktion, sd: M.sd, name: NAME, andereMinuten: zeile.andereMinutenTag || 0 });
      const neu = frage(erste(andereMinutenBezahlt(alle, { weeks: [M.week], magazine: v.mag, konfig, statusMap: v.statusMap }))), alt = frage(z);
      if (n.cent !== v.cent) { gefallen++; expect(n.cent, M.tag).toBeLessThan(v.cent); expect(neu, `${M.tag} : ${v.cent} -> ${n.cent}`).toBe(true); if (!alt) frueherStill++; }
      else expect(neu, `${M.tag} : motif demandé sans effet`).toBe(false);
    }
    expect([gefallen, frueherStill]).toEqual([230, 92]);   // 230 baisseraient, toutes avec motif ; 92 passaient hier sans un mot
  }, 120000);
});
