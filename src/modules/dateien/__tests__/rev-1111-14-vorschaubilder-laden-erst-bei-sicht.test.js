// REV 14 (11.11.2026) — LENTEUR : les vignettes du Baustellen-Postfach lisaient TOUS les binaires à l'ouverture.
// `FotoThumb` appelait `getFile` dans son effet de montage : un Kasten de 40 photos + 12 à la corbeille (repliée,
// `<details>` fermé) lançait 52 lectures `file:<id>` (image entière, jusqu'à 1600 px) avant que l'écran serve,
// alors que la section FOTOS est tout en bas du dossier. Attendu : une vignette ne lit son fichier qu'en entrant
// en vue (règle de la maison `lib/sichtBeobachten.js`) ; sans IntersectionObserver (banc, vieux navigateur) elle
// lit tout de suite, comme hier. Un clic avant le chargement ouvre quand même la pièce — ou DIT pourquoi non.
import { describe, it, expect, vi } from "vitest";
import fs from "node:fs";
import { fotoBeiSichtLaden, fotoOeffnen, DATEI_OFFLINE, DATEI_FEHLT } from "../logic.js";

// Un IntersectionObserver de banc : rien n'est « en vue » tant qu'on ne le dit pas.
function ioBank() {
  const alle = [];
  class IO {
    constructor(cb, opt) { this.cb = cb; this.opt = opt; this.els = []; this.zu = false; alle.push(this); }
    observe(el) { this.els.push(el); }
    disconnect() { this.zu = true; }
  }
  const zeigen = (el) => alle.filter((o) => !o.zu && o.els.includes(el)).forEach((o) => o.cb([{ isIntersecting: true, target: el }]));
  return { IO, zeigen, alle };
}

describe("REV 14 · une vignette ne lit son fichier qu'en entrant en vue", () => {
  it("chiffre : 40 photos + 12 à la corbeille montées → 0 lecture à l'ouverture (avant : 52)", async () => {
    const { IO } = ioBank();
    const laden = vi.fn(async (id) => ({ name: id, data: "data:image/png;base64,AAAA" }));
    for (let i = 0; i < 52; i++) fotoBeiSichtLaden({ id: i }, "f" + i, laden, () => {}, { IO });
    await Promise.resolve();
    expect(laden).toHaveBeenCalledTimes(0);
  });

  it("la vignette qui entre en vue lit SON fichier, une seule fois, et le rend", async () => {
    const { IO, zeigen } = ioBank();
    const laden = vi.fn(async (id) => ({ name: id, data: "data:x" }));
    const el1 = {}, el2 = {}; const da = [];
    fotoBeiSichtLaden(el1, "f1", laden, (d) => da.push(d), { IO });
    fotoBeiSichtLaden(el2, "f2", laden, (d) => da.push(d), { IO });
    zeigen(el1); zeigen(el1);
    await new Promise((r) => setTimeout(r, 0));
    expect(laden.mock.calls.map((c) => c[0])).toEqual(["f1"]);
    expect(da).toEqual([{ name: "f1", data: "data:x" }]);
  });

  it("sans IntersectionObserver : lecture immédiate, comme avant (aucune vignette ne reste vide)", async () => {
    const laden = vi.fn(async () => ({ data: "data:x" })); const da = [];
    fotoBeiSichtLaden({}, "f1", laden, (d) => da.push(d), { IO: null });
    await new Promise((r) => setTimeout(r, 0));
    expect(laden).toHaveBeenCalledTimes(1);
    expect(da.length).toBe(1);
  });

  it("démontée avant la réponse : rien n'est rendu ; démontée avant la vue : rien n'est lu", async () => {
    const { IO, zeigen } = ioBank();
    let los; const laden = vi.fn(() => new Promise((r) => { los = r; })); const da = [];
    const el = {}; const ab = fotoBeiSichtLaden(el, "f1", laden, (d) => da.push(d), { IO });
    zeigen(el); ab(); los({ data: "data:x" });
    await new Promise((r) => setTimeout(r, 0));
    expect(da).toEqual([]);
    const el2 = {}; const ab2 = fotoBeiSichtLaden(el2, "f2", laden, (d) => da.push(d), { IO });
    ab2(); zeigen(el2);
    expect(laden).toHaveBeenCalledTimes(1);
  });

  it("une lecture qui rejette ne lâche pas de promesse sans catch (REV 3 gardé)", async () => {
    const da = [];
    fotoBeiSichtLaden({}, "f1", async () => { throw new Error("réseau"); }, (d) => da.push(d), { IO: null });
    await new Promise((r) => setTimeout(r, 0));
    expect(da).toEqual([null]);
  });
});

describe("REV 14 · le clic sur une vignette pas encore chargée", () => {
  it("déjà chargée : ouvre sans relire", async () => {
    const laden = vi.fn();
    expect(await fotoOeffnen({ data: "d" }, "f1", laden)).toEqual({ datei: { data: "d" }, fehler: "" });
    expect(laden).not.toHaveBeenCalled();
  });
  it("pas encore chargée : lit puis ouvre (avant : le clic ne faisait RIEN)", async () => {
    const r = await fotoOeffnen(null, "f1", async () => ({ data: "d" }));
    expect(r.datei).toEqual({ data: "d" });
  });
  it("hors ligne / fichier absent : le motif est rendu pour l'écran", async () => {
    expect((await fotoOeffnen(null, "f1", async () => null, false)).fehler).toBe(DATEI_OFFLINE);
    expect((await fotoOeffnen(null, "f1", async () => null, true)).fehler).toBe(DATEI_FEHLT);
  });
});

describe("REV 14 · l'écran passe par la règle", () => {
  const src = fs.readFileSync(new URL("../components/BaustellenPostfach.jsx", import.meta.url), "utf8");
  const thumb = src.slice(src.indexOf("function FotoThumb("), src.indexOf("const EREIGNIS_C"));
  it("FotoThumb charge par fotoBeiSichtLaden et ouvre par fotoOeffnen", () => {
    expect(thumb).toContain("fotoBeiSichtLaden(");
    expect(thumb).toContain("fotoOeffnen(");
    expect(thumb).not.toMatch(/useEffect\(\(\) => \{ let a = true; dateiLaden\(getFile, fileId\)/);
  });
  it("les deux grilles (dossier et corbeille) donnent à la vignette de quoi dire l'erreur", () => {
    expect((src.match(/<FotoThumb [^>]*onFehler=/g) || []).length).toBe(2);
  });
});
