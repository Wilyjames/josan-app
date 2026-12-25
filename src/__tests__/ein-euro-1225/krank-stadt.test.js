// Z2, 25.12.2026 — in der Bank gesehen : die Stadt nannte 84,39 €, die Statistik 84,53 €. Eine kranke Person zählte in der Stadt noch als Einsatz, also ein Kopf-Tag mehr in der Umlage. Erfundene Firma.
import { afterAll, beforeAll, expect, it, vi } from "vitest";
import { MEM, setDemo, sGet } from "../../lib/storage.js"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { normSd } from "../../lib/lohn.js"; import { buildGeld, normFin } from "../../lib/geld.js"; import { weekEinsaetze } from "../../lib/woche.js";
import { firmaAnlegen, HEUTE } from "./_welt.js"; import { statistikDatenLaden } from "../../modules/statistik/hooks.js"; import { firmenErgebnisse } from "../../modules/statistik/firmenkosten.js"; import { firmenQuellenLesen } from "../../modules/statistik/firmenQuellen.js"; import { lohnQuellenLesen } from "../../modules/statistik/lohnPforte.js";
import { baustellenKostenLesen, KOSTEN_TUEREN } from "../../modules/statistik/baustellenKosten1222.js";

let W, sd, st, quellen; const ct = (x) => Math.round((+x || 0) * 100), KRANK = [{ id: "k1", typ: "krank", maId: "a", name: "Probe Eins", status: "genehmigt", von: "2026-10-13", bis: "2026-10-14", erstellt: "2026-10-12T08:00:00Z" }];
beforeAll(async () => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date(`${HEUTE}T10:00:00.000Z`)); W = await firmaAnlegen(); sd = normSd(W.werte["app:stammdaten"]); const K = { "statistik:kosten_voll_1224": "an", "lohn:abwesend_sofort_1224": "an" }; schalterLeserSetzen(() => K);
  MEM["state:lohnkonfig"] = { nurBestaetigt: true }; const conf2 = {}; for (const w of W.wochen) for (const e of weekEinsaetze(w)) { const k = `${w.tag}_${e.name.toLowerCase()}`; (conf2[k] || (conf2[k] = { ts: "2026-09-01", schichten: {} })).schichten[`b${e.block}:t${e.tag}:p${e.pi}`] = { st: "bestaetigt", ts: "2026-09-01" }; } MEM["state:conf2"] = conf2;
  st = await statistikDatenLaden(); quellen = await firmenQuellenLesen();
}, 60000);
afterAll(() => { vi.useRealTimers(); setDemo(false); });
const statistik = async () => { const data = { weeks: W.wochen, stammdaten: sd }, lq = await lohnQuellenLesen(sGet, data), geld = buildGeld(data, normFin(MEM["state:finanzen"]), { fuelwk: MEM["state:fuelwk"], rechnreg: MEM["state:rechnreg"], ist: {}, befund: lq.befund, lohnZaehlt: lq.lohnZaehlt }); return firmenErgebnisse({ data, ist: {}, st, quellen, geld, befund: lq.befund, perioden: [{ periode: "jahr", anker: new Date("2026-07-01T12:00:00") }] })[0].res.zeilen; };
const stadt = async (gerufen = []) => (await baustellenKostenLesen({ weeks: W.wochen, rechnreg: MEM["state:rechnreg"], heute: HEUTE, tueren: { ...KOSTEN_TUEREN, kv: async (k, leer) => { gerufen.push(k); return MEM[k] ?? leer; }, statistik: async () => st, arbeit: async () => ({}), arbeitMonate: () => null } })).jahre.at(-1).zeilen;
const ohneLohn = (l, stadtBild) => Object.fromEntries(l.map((z) => [z.baustelle, { schichten: z.anzahl, umlage: stadtBild ? z._ct.pauschal : ct(z.pauschalUmlage), rest: ct(z.kosten) - (stadtBild ? 0 : ct(z.lohn)) }]));

it("krank : Stadt und Statistik zählen dieselben Schichten und verteilen dieselbe Umlage", async () => {
  MEM["state:antraege"] = []; const vorher = ohneLohn(await stadt(), true); expect(vorher).toEqual(ohneLohn(await statistik()));
  MEM["state:antraege"] = KRANK; const gerufen = [], jetzt = ohneLohn(await stadt(gerufen), true); expect(jetzt["Bau A"].schichten).toBe(vorher["Bau A"].schichten - 2); expect(jetzt["Bau B"].umlage).not.toBe(vorher["Bau B"].umlage);
  expect(jetzt).toEqual(ohneLohn(await statistik())); expect(gerufen.filter((k) => /lohn/i.test(k))).toEqual([]);
  const { LESER_FUER_TEST } = await import("../../modules/dokumentation/repository.js"), { rent } = await LESER_FUER_TEST.statistik({ art: "jahr", von: "2026-01-01", bis: "2026-12-31" }, { ohnePaie: true, lohnSumme: false }); expect(Object.fromEntries(rent.zeilen.map((z) => [z.baustelle, { schichten: z.anzahl, umlage: ct(z.pauschalUmlage), rest: ct(z.kosten) - ct(z.lohn) }])), "die Räume der Stadt").toEqual(jetzt);
});
it("Anträge nicht gelesen : das Bild bleibt, wie ohne die Regel", async () => { MEM["state:antraege"] = null; expect((await stadt()).find((z) => z.baustelle === "Bau A").anzahl).toBeGreaterThan(0); });
