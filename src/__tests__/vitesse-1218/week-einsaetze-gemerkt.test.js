// ============================================================
//  VITESSE 1218 — lot 2 (le calcul du démarrage) : quatre appelants hors paie lisent `weekEinsaetze` par le cache
//  existant `weekEinsaetzeGemerkt` (lib/weekEinsaetzeCache.js : une fois par semaine ET par état du monde einsatzWelt,
//  copie de chaque Einsatz). Mesuré : `weekEinsaetze` recalculée pour la même semaine par six appelants au démarrage
//  (≈ 1,6 s sous CPU ×4). lib/woche.js (zone paie) : ni lu, ni touché.
//  ① même résultat : chaque appelant rend EXACTEMENT la même chose par le cache et par l'appel direct (semaines de démo) ;
//  ② aucun appelant ne peut modifier le tableau d'un autre : le cache rend une liste et des Einsätze NEUFS à chaque appel ;
//  ③ les quatre fichiers lisent le cache sous le même nom local, et plus `weekEinsaetze` de woche.js.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi, afterEach } from "vitest";
import { demoData } from "../../lib/demoData.js";

const ROOT = path.resolve(__dirname, "../../..");
const DATEIEN = ["src/modules/zwillingRegler/leitstand/kette.js", "src/lib/checkliste.js", "src/modules/datencenter/deckungLage.js", "src/lib/vorschauAblauf.js"];

const BASIS = demoData();   // UNE démo (ses identifiants sont tirés au hasard) ; chaque passage en reçoit une copie profonde
async function laufen() {   // les quatre appelants, sur les mêmes semaines de démo
  const d = structuredClone(BASIS);
  const weeks = d.weeks;
  const kette = await import("../../modules/zwillingRegler/leitstand/kette.js");
  const deckung = await import("../../modules/datencenter/deckungLage.js");
  const vorschau = await import("../../lib/vorschauAblauf.js");
  const C = await import("../../lib/checkliste.js");
  const gruppen = (C.postfachBaustellen ? C.postfachBaustellen(weeks) : []).slice(0, 4);
  return JSON.stringify({
    kette: weeks.map((w) => kette.wocheMessenVoll(w, { bis: "2026-12-31" })),
    deckung: deckung.einsaetzeImFenster(weeks, { vonIso: "2000-01-01", bisIso: "2100-01-01" }),
    vorschau: vorschau.ablaufVorschau({ weeks, sd: d.stammdaten, jetzt: "2026-12-18T10:00:00Z", horizontTage: 60 }),
    postfach: gruppen.map((g) => C.postfachDerGruppe(weeks, g)),
    n: weeks.length, gruppen: gruppen.length,
  });
}

afterEach(() => { vi.doUnmock("../../lib/einsatzWelt.js"); vi.resetModules(); });

describe("① même résultat par le cache et par l'appel direct", () => {
  it("kette.wocheMessenVoll, deckungLage.einsaetzeImFenster, vorschauAblauf.ablaufVorschau, checkliste.postfachDerGruppe", async () => {
    vi.resetModules();
    const mitCache = await laufen();
    vi.resetModules();
    // appel direct : l'état du monde change à chaque lecture → le cache ne sert jamais, chaque appel calcule weekEinsaetze
    let n = 0; vi.doMock("../../lib/einsatzWelt.js", () => ({ einsatzWeltStand: () => ++n, einsatzWeltGeaendert: () => n }));
    const direkt = await laufen();
    expect(JSON.parse(mitCache).n).toBeGreaterThan(0);
    expect(JSON.parse(mitCache).deckung.length).toBeGreaterThan(0);   // le banc compare des listes non vides
    expect(mitCache).toBe(direkt);
  }, 180000);
  it("et le cache sert vraiment : les quatre appelants ne recalculent pas une semaine déjà lue", async () => {
    vi.resetModules();
    const cache = await import("../../lib/weekEinsaetzeCache.js");
    const vor = cache.weekEinsaetzeCacheZaehler();
    await laufen(); await laufen();   // deux passages : le 2e est servi (mêmes objets semaine ? non : demoData() neuf) — on compte par passage
    const d = demoData();
    const kette = await import("../../modules/zwillingRegler/leitstand/kette.js");
    const deckung = await import("../../modules/datencenter/deckungLage.js");
    const r0 = cache.weekEinsaetzeCacheZaehler().rechnungen;
    for (const w of d.weeks) kette.wocheMessenVoll(w, { bis: "2026-12-31" });
    deckung.einsaetzeImFenster(d.weeks, { vonIso: "2000-01-01", bisIso: "2100-01-01" });
    for (const w of d.weeks) kette.wocheMessenVoll(w, { bis: "2026-12-31" });
    const r1 = cache.weekEinsaetzeCacheZaehler().rechnungen;
    expect(r1 - r0).toBeLessThanOrEqual(d.weeks.length);   // une seule passe par semaine pour les trois lectures
    expect(cache.weekEinsaetzeCacheZaehler().treffer).toBeGreaterThan(vor.treffer);
  }, 180000);
});

describe("② aucune mutation partagée", () => {
  it("chaque appel rend une liste neuve et des Einsätze neufs (et leur wirk), égaux à l'appel direct", async () => {
    vi.resetModules();
    const { weekEinsaetzeGemerkt } = await import("../../lib/weekEinsaetzeCache.js");
    const { weekEinsaetze } = await import("../../lib/woche.js");
    const w = demoData().weeks.find((x) => weekEinsaetze(x).length > 0);
    const a = weekEinsaetzeGemerkt(w); const b = weekEinsaetzeGemerkt(w);
    expect(a).not.toBe(b);
    expect(a[0]).not.toBe(b[0]);
    if (a[0].wirk && typeof a[0].wirk === "object") expect(a[0].wirk).not.toBe(b[0].wirk);
    a[0].name = "VERÄNDERT"; a.length = 0;   // un appelant qui trie, filtre ou annote : les suivants ne le voient pas
    expect(JSON.stringify(weekEinsaetzeGemerkt(w))).toBe(JSON.stringify(weekEinsaetze(w)));
  });
});

describe("③ les quatre fichiers passent par le cache", () => {
  for (const f of DATEIEN) it(f, () => {
    const s = fs.readFileSync(path.join(ROOT, f), "utf8");
    expect(s).toMatch(/import \{ weekEinsaetzeGemerkt as weekEinsaetze \} from "[./]+(lib\/)?weekEinsaetzeCache\.js";/);
    expect(s).not.toMatch(/import \{[^}]*\bweekEinsaetze\b[^}]*\} from "[./]+(lib\/)?woche\.js"/);
  });
});
