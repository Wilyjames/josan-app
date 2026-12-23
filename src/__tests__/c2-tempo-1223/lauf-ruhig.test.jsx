// C2-VITESSE · 23.12.2026 — perf:app_tempo_1223 : les écrans V2 de la Lage ne calculent plus la semaine pendant le rendu.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { grosseWelt } from "../../modules/v2/anschluss/mess/grosseWelt.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { lauf, laufBereit, _laufLeeren, _laufZaehler } from "../../modules/v2/anschluss/echt.js";
import { _laufWorkerFabrik, LAUF_WORKER_1218 } from "../../modules/v2/anschluss/laufHintergrund.js";
import { gesamtPruefen } from "../../modules/v2/szenario/gesamt.js";
import { useVerdikteRuhig } from "../../modules/v2/anschluss/verdikteRuhig1223.js"; import { useV2Verdikte } from "../../modules/v2/anschluss/EchtAnsicht.jsx"; import { useSpaeter } from "../../hooks/useSpaeter1223.js";
import { appStand, appStandMelden, _appStandLeeren } from "../../modules/v2/anschluss/appStand.js"; import { heuteIso } from "../../modules/v2/anschluss/QuellenBand.jsx";
import { useLaufRuhig, laufRuhigAn, laufVorrechnen, signalStand, signalStandHoeren } from "../../modules/v2/anschluss/laufRuhig1223.js";
import { APP_TEMPO_SCHALTER } from "../../lib/appTempo1223.js"; import { perfStartLeserSetzen } from "../../lib/imLeerlauf.js";

const HEUTE = "2026-12-15", welt = () => grosseWelt({ kaesten: 12, personen: 36, seed: 1218, doppelt: 0.05 });
const fp = (x) => JSON.stringify(x, (_k, v) => (v instanceof Set ? { "§Set": [...v] } : v instanceof Map ? { "§Map": [...v] } : v));
let gerechnet = 0;
const worker = () => ({ postMessage(m) { const d = structuredClone(m); setTimeout(() => { gerechnet += 1; this.onmessage({ data: structuredClone({ nr: d.nr, g: gesamtPruefen(d.welt) }) }); }, 0); } });
const setzen = (k) => { schalterLeserSetzen(() => k); perfStartLeserSetzen((n) => k[n] === "an"); };
const AN = { [APP_TEMPO_SCHALTER]: "an", [LAUF_WORKER_1218]: "an" };
/** Ce que le crochet rend au premier rendu. */
const sehen = (stand, heute = HEUTE) => { let r; const K = () => { r = useLaufRuhig(stand, heute); return null; }; renderToStaticMarkup(<K />); return r; };

beforeEach(() => { _laufLeeren(); gerechnet = 0; _laufWorkerFabrik(worker); setzen({}); });
afterEach(() => { _laufWorkerFabrik(null); schalterLeserSetzen(null); perfStartLeserSetzen(null); });

describe("useLaufRuhig", () => {
  it("une des deux clés éteinte : l'état reçu, le même objet", () => {
    const s = welt();
    for (const k of [{}, { [APP_TEMPO_SCHALTER]: "an" }, { [LAUF_WORKER_1218]: "an" }]) { setzen(k); expect(laufRuhigAn()).toBe(false); expect(sehen(s)).toBe(s); expect(sehen(null)).toBe(null); }
  });
  it("AN, pas encore compté : null, et aucun calcul pendant le rendu", () => {
    setzen(AN); expect(laufRuhigAn()).toBe(true);
    expect(sehen(welt())).toBe(null); expect(_laufZaehler()).toBe(0);
  });
  it("AN, compté par le Worker : l'état lui-même ; le résultat est celui de `lauf`", async () => {
    const s = welt(), soll = fp(lauf(s, { heute: HEUTE }));
    _laufLeeren(); setzen(AN);
    expect(await laufVorrechnen(s, { heute: HEUTE })).toBe(true);
    expect(gerechnet).toBe(1); expect(sehen(s)).toBe(s);
    expect(fp(laufBereit(s, { heute: HEUTE }))).toBe(soll);
    expect(sehen(s, "2026-12-16")).toBe(null);   // un autre jour : pas ce résultat
  });
  it("deux écrans demandent le même état : un seul calcul", async () => {
    setzen(AN); const s = welt();
    await Promise.all([laufVorrechnen(s, { heute: HEUTE }), laufVorrechnen(s, { heute: HEUTE })]);
    expect(gerechnet).toBe(1); expect(_laufZaehler()).toBe(1);
  });
  it("sans Worker : compté dans la page, jamais de trou", async () => {
    setzen(AN); _laufWorkerFabrik(null); const s = welt();
    await laufVorrechnen(s, { heute: HEUTE }); expect(sehen(s)).toBe(s);
  });
});

describe("les écrans de la Lage passent par lui", () => {
  const V = "src/modules/v2/ansicht/";
  for (const p of ["heuteBuero/HeuteBuero.jsx", "zeitluecken1220/Naechste24.jsx", "zeitluecken1220/GesamtFrisch.jsx"]) it(p, () => {
    const s = readFileSync(V + p, "utf8"); expect(s).toMatch(/= useLaufRuhig\(/);
    expect(s).not.toMatch(/(?:v2LageFuerLeser|lauf|echtLesen)\(stand,/);
  });
  it("Lage et Tafel : `stand` vient de lui", () => { for (const p of ["lage/V2LageVoll.jsx", "tafel/V2Tafel.jsx"]) expect(readFileSync(V + p, "utf8"), p).toContain("const stand = useLaufRuhig(useAppStand(), heuteIso());"); });
  it("Einsatzleitung (Terrain) : AUS et AN compté = useV2Verdikte ; AN pas encore compté : rien, et `stand` null le dit", async () => {
    const fiktiv = () => []; let a, b; const K = () => { a = useVerdikteRuhig(fiktiv); b = useV2Verdikte(fiktiv); return null; }, Nur = () => { a = useVerdikteRuhig(fiktiv); return null; };
    const echt = { "concept:v2_echte_daten_1217": "an" };
    try {
      setzen(echt); appStandMelden(welt(), { an: () => true }); renderToStaticMarkup(<K />); expect(a.verdikte).toEqual(b); expect(a.stand).toBe(appStand());
      _laufLeeren(); setzen({ ...echt, ...AN }); renderToStaticMarkup(<Nur />); expect(a.stand).toBe(null); expect(a.verdikte).toEqual([]);
      await laufVorrechnen(appStand(), { heute: heuteIso() }); renderToStaticMarkup(<K />); expect(a.stand).toBe(appStand()); expect(a.verdikte).toEqual(b);
    } finally { _appStandLeeren(); }
  });
  it("Meine Signale : sans auditeur ou AUS l'état du relais ; AN : jamais compté pendant le rendu, le dernier compté reste", async () => {
    const echt = { "concept:v2_echte_daten_1217": "an" }, heute = heuteIso(); let stopp = null;
    try {
      setzen({ ...echt, ...AN }); appStandMelden(welt(), { an: () => true }); const eins = appStand(); expect(signalStand()).toBe(eins);
      stopp = signalStandHoeren(); expect(signalStand()).toBe(null); setzen(echt); expect(signalStand()).toBe(eins); setzen({ ...echt, ...AN });
      await laufVorrechnen(eins, { heute }); expect(signalStand()).toBe(eins);
      appStandMelden({ ...eins, antraege: [] }, { an: () => true }); const zwei = appStand(); expect(zwei).not.toBe(eins); expect(signalStand()).toBe(eins);
      await laufVorrechnen(zwei, { heute }); expect(signalStand()).toBe(zwei); expect(_laufZaehler()).toBe(2);
      stopp(); stopp = null; expect(signalStand()).toBe(zwei);
    } finally { if (stopp) stopp(); _appStandLeeren(); }
  });
  it("useSpaeter : AUS la valeur, AN rien au premier rendu", () => {
    let r; const K = () => { r = useSpaeter("wert"); return null; };
    renderToStaticMarkup(<K />); expect(r).toBe("wert"); setzen(AN); renderToStaticMarkup(<K />); expect(r).toBe(null);
  });
});
