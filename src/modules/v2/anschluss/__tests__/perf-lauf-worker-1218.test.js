// ============================================================
//  PERF-LAUF (18.12.2026, clé perf:lauf_worker_1218) — BANC D'ÉGALITÉ AUS / AN, trois tailles (12/36, 30/90, 60/180).
//  ① AUS = octet : `lauf` coupé en trois (préparer · gesamtPruefen · assembler) rend EXACTEMENT ce que rendait l'ancienne
//     formule (gesamtRechnen d'un seul tenant) — empreinte complète (Set/Map compris) ; même cache, même compteur.
//  ② AN = même résultat : le gros calcul passé par un aller-retour de clonage structuré (ce que fait le Worker) rend la
//     même semaine, le même Vergleich, la même Krise, le même calcul par étapes que AUS.
//  ③ Repli : sans Worker (jsdom, vieux navigateur) ou Worker en panne, AN calcule dans la page — même résultat, jamais de trou.
//  ④ Gardes : clé AUS → personne n'appelle le Worker ni la lecture en tranches ; le Worker n'importe rien de la paie.
//  Le banc navigateur (Worker réel, longues tâches, texte final de l'écran) : scripts/recette-r7-1218/rechnen-blockiert-nicht.mjs
//  --worker an (mesures dans docs/schalter/perf-lauf-worker-1218.md).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { grosseWelt } from "../mess/grosseWelt.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { lauf, _laufLeeren, _laufZaehler, laufVorbereiten, laufAbschliessen, laufBereit, echtLesen, echtLesenVorab, echtLesenVorabSchritte,
  echterVergleich, echteKrise, vergleichWelt, wocheWaehlen } from "../echt.js";
import { gesamtRechnen, bueroVerdikte, v1Machbarkeit } from "../gesamtEcht.js";
import { anschlussLesen } from "../lesen.js";
import { RICHTER_OHNE_LOHN, hfAbdeckungAn, serverSperreAn } from "../juges/index.js";
import { v2Werkzeuge } from "../werkzeugTor.js";
import { plusTage, berlinTeile } from "../../kern/index.js";
import { rechnenSchrittweise, _rechnenPauseSetzen } from "../rechnen.js";
import { LAUF_WORKER_1218, laufWorkerAn, laufImHintergrund, vergleichImHintergrund, _laufWorkerFabrik } from "../laufHintergrund.js";
import { gesamtPruefen } from "../../szenario/gesamt.js";

const HEUTE = "2026-12-15";
const GROESSEN = [["klein", 12, 36], ["voll", 30, 90], ["gross", 60, 180]];
const welt = ([, k, p]) => grosseWelt({ kaesten: k, personen: p, seed: 1218, doppelt: 0.05 });
/** L'empreinte complète : Set et Map compris, ordre compris. */
const fp = (x) => JSON.stringify(x, (_k, v) => (v instanceof Set ? { "§Set": [...v] } : v instanceof Map ? { "§Map": [...v] } : v));
let karte = {};
const setzen = (k) => { karte = k; schalterLeserSetzen(() => karte); };
/** Un faux Worker : le même message, cloné aller et retour (structuredClone), réponse au tour suivant — comme le vrai. */
const echterKlon = () => ({ onmessage: null, onerror: null, postMessage(m) { const d = structuredClone(m); setTimeout(() => { schalterLeserSetzen(() => d.karte); const g = gesamtPruefen(d.welt); schalterLeserSetzen(() => karte); this.onmessage({ data: structuredClone({ nr: d.nr, g }) }); }, 0); } });

beforeEach(() => { _laufLeeren(); setzen({}); _laufWorkerFabrik(echterKlon); });
afterEach(() => { _rechnenPauseSetzen(null); _laufWorkerFabrik(() => new Worker(new URL("../laufWorker.js", import.meta.url), { type: "module" })); schalterLeserSetzen(null); });

/** L'ANCIENNE formule de `lauf` (avant PERF-LAUF), d'un seul tenant — le témoin AUS. */
function laufAlt(stand, heute) {
  const s = stand || {};
  const { week, von, bis } = wocheWaehlen(stand, heute);
  const W = v2Werkzeuge();
  const a = anschlussLesen({ weeks: s.weeks ?? null, sd: s.sd ?? null, verf: s.verf ?? null, antraege: s.antraege ?? null, qualis: s.qualis ?? null,
    fuhrpark: s.fuhrpark ?? null, material: s.material ?? null, unterkuenfte: s.unterkuenfte ?? null, katalog: s.katalog ?? null, schulungen: s.schulungen ?? null,
    maDokumente: s.maDokumente ?? null, dokumentTypen: s.dokumentTypen ?? null, vertretungsplan: s.vertretungsplan ?? null },
  { von: von ? plusTage(von, -1) : "", bis: bis ? plusTage(bis, 1) : "", richter: RICHTER_OHNE_LOHN, abdeckungAn: hfAbdeckungAn(), serverSperreAn: serverSperreAn(), werkzeuge: W });
  const { g, pruef, welt: w } = gesamtRechnen(a, s, { werkzeuge: W });
  const woche = new Set(a.eingabe.bedarfe.filter((b) => { const t = berlinTeile(b.segment.von).tag; return !von || (t >= von && t <= bis); }).map((b) => b.engagementId));
  return { a, von, bis, gelesen: !!stand, r: g.personal, g, pruef, woche, welt: w, buero: bueroVerdikte(s, von, bis), v1: v1Machbarkeit(s, week, W) };
}

vi.setConfig({ testTimeout: 120000 });   // C2 22.12 : le « gros » monde calcule deux fois ; 21,7 s sous charge (délai commun 20 s), le résultat est le même

describe("① AUS = octet : lauf en trois temps rend ce que rendait l'ancienne formule", () => {
  for (const G of GROESSEN) {
    it(`${G[0]} : empreinte identique, un seul calcul, cache relu`, () => {
      const s = welt(G);
      const alt = fp(laufAlt(s, HEUTE));
      const l = lauf(s, { heute: HEUTE });
      expect(fp(l)).toBe(alt);
      expect(_laufZaehler()).toBe(1);
      expect(lauf(s, { heute: HEUTE })).toBe(l);
      expect(laufBereit(s, { heute: HEUTE })).toBe(l);
      expect(_laufZaehler()).toBe(1);
      expect(laufWorkerAn()).toBe(false);
    });
  }
});

describe("② AN = même résultat (aller-retour cloné du gros calcul)", () => {
  for (const G of GROESSEN) {
    it(`${G[0]} : semaine, Vergleich, Krise, bandeau des sources et calcul par étapes identiques à AUS`, async () => {
      const s = welt(G);
      const aus = { l: fp(lauf(s, { heute: HEUTE })), vg: fp(echterVergleich(s, { heute: HEUTE })), kr: fp(echteKrise(s, { heute: HEUTE })), q: fp(echtLesen(s, { heute: HEUTE })) };
      _laufLeeren();
      const ausSchritte = await rechnenSchrittweise(s, { heute: HEUTE, pause: () => Promise.resolve() });
      _laufLeeren();
      setzen({ [LAUF_WORKER_1218]: "an" });
      expect(laufWorkerAn()).toBe(true);
      expect(laufBereit(s, { heute: HEUTE })).toBe(null);
      expect(fp(echtLesenVorab(s, { heute: HEUTE }))).toBe(aus.q);            // le bandeau, sans le gros calcul
      expect(fp(await echtLesenVorabSchritte(s, { heute: HEUTE, pause: () => Promise.resolve() }))).toBe(aus.q);
      expect(_laufZaehler()).toBe(0);                                         // … qui n'a RIEN calculé de lourd
      const l = await laufImHintergrund(s, { heute: HEUTE });
      expect(fp(l)).toBe(aus.l);
      expect(laufBereit(s, { heute: HEUTE })).toBe(l);
      expect(fp(await vergleichImHintergrund(s, { heute: HEUTE }))).toBe(aus.vg);
      expect(fp(echteKrise(s, { heute: HEUTE }))).toBe(aus.kr);
      _laufLeeren();
      const anSchritte = await rechnenSchrittweise(s, { heute: HEUTE, pause: () => Promise.resolve() });
      const ohneDauer = (e) => fp({ ...e, dauer: Object.keys(e.dauer) });
      expect(ohneDauer(anSchritte)).toBe(ohneDauer(ausSchritte));
      expect(anSchritte.status).toBe("fertig");
    }, 120000);
  }
  it("deux demandes du même état : un seul envoi au Worker, le même objet pour les deux", async () => {
    const s = welt(GROESSEN[0]);
    setzen({ [LAUF_WORKER_1218]: "an" });
    let posts = 0;
    _laufWorkerFabrik(() => { const w = echterKlon(); const p = w.postMessage.bind(w); w.postMessage = (m) => { posts += 1; p(m); }; return w; });
    const [a, b] = await Promise.all([laufImHintergrund(s, { heute: HEUTE }), laufImHintergrund(s, { heute: HEUTE })]);
    expect(a).toBe(b);
    expect(posts).toBe(1);
  });
  it("les clés de la page vont au Worker (les moteurs lisent la même carte)", async () => {
    const s = welt(GROESSEN[0]);
    setzen({ [LAUF_WORKER_1218]: "an", "hotfix:uhrzeit_lesen_1215": "an" });
    let gesehen = null;
    _laufWorkerFabrik(() => { const w = echterKlon(); const p = w.postMessage.bind(w); w.postMessage = (m) => { gesehen = m.karte; p(m); }; return w; });
    await laufImHintergrund(s, { heute: HEUTE });
    expect(gesehen).toMatchObject({ "hotfix:uhrzeit_lesen_1215": "an" });
  });
});

describe("③ repli : pas de Worker, ou Worker en panne → calcul dans la page, même résultat", () => {
  it("sans Worker (ReferenceError) et Worker qui échoue : résultat identique à AUS", async () => {
    const s = welt(GROESSEN[1]);
    const aus = fp(lauf(s, { heute: HEUTE }));
    const vg = fp(echterVergleich(s, { heute: HEUTE }));
    _laufLeeren();
    setzen({ [LAUF_WORKER_1218]: "an" });
    _laufWorkerFabrik(() => { throw new ReferenceError("Worker is not defined"); });
    expect(fp(await laufImHintergrund(s, { heute: HEUTE }))).toBe(aus);
    _laufLeeren();
    _laufWorkerFabrik(() => ({ onmessage: null, onerror: null, postMessage(m) { setTimeout(() => this.onmessage({ data: { nr: m.nr, fehler: "kaputt" } }), 0); } }));
    expect(fp(await laufImHintergrund(s, { heute: HEUTE }))).toBe(aus);
    expect(fp(await vergleichImHintergrund(s, { heute: HEUTE }))).toBe(vg);
  }, 120000);
  it("aucun poste ouvert : pas de second calcul (P1 = P0), comme AUS", () => {
    const s = welt(GROESSEN[0]);
    const l = lauf(s, { heute: HEUTE });
    const w1 = vergleichWelt(l);
    expect(w1 === null || (w1.personal.ressourcen.length > l.welt.personal.ressourcen.length)).toBe(true);
  });
});

describe("④ gardes", () => {
  it("clé AUS : laufVorbereiten sans `merken` ne garde rien ; les écrans gardent leur appel d'avant", () => {
    const s = welt(GROESSEN[0]);
    const v1 = laufVorbereiten(s, { heute: HEUTE }), v2 = laufVorbereiten(s, { heute: HEUTE });
    expect(v1).not.toBe(v2);
    expect(fp(laufAbschliessen(v1, gesamtPruefen(v1.welt)))).toBe(fp(laufAlt(s, HEUTE)));
    const fort = readFileSync("src/modules/v2/anschluss/Fortschritt.jsx", "utf8");
    expect(fort).toMatch(/laufWorkerAn\(\) \? laufBereit\(stand, \{ heute \}\) : lauf\(stand, \{ heute \}\)/);
    const band = readFileSync("src/modules/v2/anschluss/QuellenBand.jsx", "utf8");
    expect(band).toMatch(/!laufWorkerAn\(\) \|\| laufBereit\(stand, \{ heute: heuteIso\(\) \}\)\) \? echtLesen\(stand/);
    const re = readFileSync("src/modules/v2/anschluss/rechnen.js", "utf8");
    expect(re).toMatch(/\} else l = mess\("lage", \(\) => lauf\(stand, \{ heute \}\)\);/);
    expect(re).toMatch(/else ergebnis\.vergleich = mess\("vergleich", \(\) => echterVergleich\(stand, \{ heute \}\)\);/);
  });
  it("le Worker n'importe que le moteur et la carte des clés ; rien de la paie", () => {
    const w = readFileSync("src/modules/v2/anschluss/laufWorker.js", "utf8");
    const imports = [...w.matchAll(/from "([^"]+)"/g)].map((m) => m[1]);
    expect(imports).toEqual(["../szenario/gesamt.js", "../../../lib/schalterKarte.js"]);
    expect(w).not.toMatch(/lohn|woche\.js|vertretungQuelle|AbwesenheitenView/i);
  });
});
