// ============================================================
//  VITESSE 1218 — lot 2 (le calcul du démarrage) : trois appelants hors paie lisent `weekEinsaetze` par le cache
//  existant `weekEinsaetzeGemerkt` (lib/weekEinsaetzeCache.js : une fois par semaine ET par état du monde einsatzWelt,
//  copie de chaque Einsatz). Mesuré : `weekEinsaetze` recalculée pour la même semaine par six appelants au démarrage
//  (≈ 1,6 s sous CPU ×4). lib/woche.js (zone paie) : ni lu, ni touché.
//  ① même résultat : chaque appelant rend EXACTEMENT la même chose par le cache et par l'appel direct (semaines de démo) ;
//  ② aucun appelant ne peut modifier le tableau d'un autre : le cache rend une liste et des Einsätze NEUFS à chaque appel ;
//  ③ les trois fichiers lisent le cache sous le même nom local, et plus `weekEinsaetze` de woche.js ;
//  ④ zwillingRegler/leitstand/kette.js RESTE sur l'appel direct : branché sur le cache (même cache toujours recalculé),
//    hf1-zeile44-eine-einheit-1213 change de résultat (Leitstand vs Kette der Stunde) — le cache rend des COPIES, et ce
//    chemin dépend de l'identité des Einsätze. Constaté, non branché.
//    Z4 23.12 : la cause était l'objet NICHT_DURCHGEFUEHRT, comparé par identité ; la copie le garde maintenant (⑤). kette.js reste direct :
//    src/lib/__tests__/lesung-vollstaendig-1222.test.js remplace woche.js, et le cache y resterait lié au vrai module.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi, afterEach } from "vitest";
import { demoData } from "../../lib/demoData.js";

const ROOT = path.resolve(__dirname, "../../..");
const DATEIEN = ["src/lib/checkliste.js", "src/modules/datencenter/deckungLage.js", "src/lib/vorschauAblauf.js"];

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
  it("et le cache sert vraiment : une semaine déjà lue n'est pas recalculée", async () => {
    vi.resetModules();
    const cache = await import("../../lib/weekEinsaetzeCache.js");
    const deckung = await import("../../modules/datencenter/deckungLage.js");
    const d = structuredClone(BASIS);
    const f = { vonIso: "2000-01-01", bisIso: "2100-01-01" };
    const z0 = cache.weekEinsaetzeCacheZaehler();
    const a = deckung.einsaetzeImFenster(d.weeks, f);
    const z1 = cache.weekEinsaetzeCacheZaehler();
    const b = deckung.einsaetzeImFenster(d.weeks, f);
    const z2 = cache.weekEinsaetzeCacheZaehler();
    expect(z1.rechnungen - z0.rechnungen).toBe(d.weeks.length);   // 1er passage : une passe par semaine
    expect(z2.rechnungen - z1.rechnungen).toBe(0);                // 2e passage : rien n'est recalculé
    expect(z2.treffer - z1.treffer).toBe(d.weeks.length);
    expect(JSON.stringify(b)).toBe(JSON.stringify(a));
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

describe("④ kette.js reste sur l'appel direct", () => {
  it("kette.js importe weekEinsaetze de woche.js, pas le cache", () => {
    const s = fs.readFileSync(path.join(ROOT, "src/modules/zwillingRegler/leitstand/kette.js"), "utf8");
    expect(s).toContain('import { weekEinsaetze, geplanteSchicht } from "../../../lib/woche.js";');
    expect(s).not.toContain("weekEinsaetzeCache");
  });
});

describe("⑤ « nicht durchgeführt » garde son identité dans la copie", () => {
  it("wirk === NICHT_DURCHGEFUEHRT, comme un appel direct ; les autres wirk restent des copies", async () => {
    const { setDurchfuehrung, weekEinsaetze, NICHT_DURCHGEFUEHRT } = await import("../../lib/woche.js"); const { weekEinsaetzeGemerkt } = await import("../../lib/weekEinsaetzeCache.js");
    const { dwKey, dsKey } = await import("../../modules/durchfuehrung/logic.js"); const d = structuredClone(BASIS), w = d.weeks.find((x) => weekEinsaetze(x).some((e) => e.wirk.zaehlt)), e0 = weekEinsaetze(w).find((e) => e.wirk.zaehlt);
    try {
      setDurchfuehrung({ [dwKey(w.tag, e0.name)]: { schichten: { [dsKey(e0)]: { st: "nicht_durchgefuehrt" } } } });
      const direkt = weekEinsaetze(w), a = weekEinsaetzeGemerkt(w), b = weekEinsaetzeGemerkt(w); const nd = (l) => l.map((e, i) => (e.wirk === NICHT_DURCHGEFUEHRT ? i : -1)).filter((i) => i >= 0);
      expect(nd(direkt).length).toBeGreaterThan(0); expect(nd(a)).toEqual(nd(direkt)); expect(nd(b)).toEqual(nd(direkt)); expect(a).toEqual(direkt);
      const k = a.findIndex((e) => e.wirk !== NICHT_DURCHGEFUEHRT && typeof e.wirk === "object"); expect(a[k].wirk).not.toBe(b[k].wirk);
    } finally { setDurchfuehrung({}); }
  });
});

describe("③ les trois fichiers passent par le cache", () => {
  for (const f of DATEIEN) it(f, () => {
    const s = fs.readFileSync(path.join(ROOT, f), "utf8");
    expect(s).toMatch(/import \{ weekEinsaetzeGemerkt as weekEinsaetze \} from "[./]+(lib\/)?weekEinsaetzeCache\.js";/);
    expect(s).not.toMatch(/import \{[^}]*\bweekEinsaetze\b[^}]*\} from "[./]+(lib\/)?woche\.js"/);
  });
});
