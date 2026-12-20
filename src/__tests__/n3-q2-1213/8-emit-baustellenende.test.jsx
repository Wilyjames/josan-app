// ============================================================
//  N3 A5 suite — ÉMETTEUR « baustellenende » : le geste « Archivieren » du panneau des Baustellen (la clôture de l'app :
//  la Baustelle quitte les listes, rien n'est effacé). Données INVENTÉES. Sans jsdom : le panneau est appelé comme une
//  fonction (crochets de React remplacés), le bouton est trouvé dans l'arbre et cliqué (modèle : r33-schichtdetail).
//   AUS : l'archivage comme hier, aucun événement ; AN : un événement, nom haché ; « Zurückholen » n'émet rien (gardé par
//   le sens du geste) ; l'écriture refusée n'émet rien ; un second archivage du même nom n'émet rien de plus (une fois par objet).
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
vi.mock("react", async (orig) => {
  const vrai = await orig();
  return { ...vrai, useState: (a) => [typeof a === "function" ? a() : a, () => {}], useRef: (a) => ({ current: a }), useEffect: () => {}, useMemo: (f) => f(), useCallback: (f) => f };
});
vi.mock("../../lib/frage.js", () => ({ frage: async () => true }));
vi.mock("../../modules/rueckgaengig/RueckgaengigLeiste.jsx", () => ({ default: () => null, useRueckgaengig: () => ({ angebot: null, anbieten: () => {}, annehmen: () => {} }) }));
const { default: Panel } = await import("../../modules/stammdaten/BaustellenAdressenPanel.jsx");
const { mitBaustelleArchiviert } = await import("../../lib/baustellenArchiv.js");
const { rpc, AN, karte, aus, gesendet, warten, HEX16 } = await import("./_8-emit-welt.js");

beforeEach(() => rpc.mockClear());
afterEach(() => aus());

const istEl = (x) => !!x && typeof x === "object" && "type" in x && "props" in x;
function alle(el, pred, out = []) {
  if (Array.isArray(el)) { for (const k of el) alle(k, pred, out); return out; }
  if (!istEl(el)) return out;
  if (pred(el)) out.push(el);
  alle(el.props.children, pred, out);
  return out;
}
const NAME = "Bf Musterheim (erfunden)";
const leerTag = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
const WEEKS = [{ tag: "KW51", monday: "2026-12-14", blocks: [{ titles: [NAME, "", "", "", "", "", ""], addr: "", days: Array.from({ length: 7 }, () => ({})),
  pers: [{ perDay: Array.from({ length: 7 }, (_, d) => (d === 0 ? { ...leerTag(), funktion: "300 SAS", gemeldet: "Ina Test (erfunden)" } : leerTag())) }], mat: [] }] }];
const SD = () => ({ baustellenAdr: { [NAME]: "Beispielweg 1, 00000 Musterheim" }, mitarbeiter: [] });

async function archivieren({ sd = SD(), tuer = null } = {}) {
  const porte = tuer || (async (fn) => fn(sd));
  const tree = Panel({ weeks: WEEKS, stammdaten: sd, mutiereStammdaten: porte, drole: "chefin", toast: () => {} });
  const knoepfe = alle(tree, (e) => e.props && e.props["data-testid"] === "baustelle-archivieren");
  expect(knoepfe.length, "le bouton Archivieren").toBeGreaterThan(0);
  await knoepfe[0].props.onClick();
  await warten();
}

describe("baustellenende à l'archivage d'une Baustelle", () => {
  it("AUS : l'archivage, aucun événement", async () => {
    aus();
    let geschrieben = 0;
    await archivieren({ tuer: async (fn) => { geschrieben += 1; return fn(SD()); } });
    expect(geschrieben).toBe(1);
    expect(rpc).not.toHaveBeenCalled();
  });
  it("AN : un événement, le nom haché ; un second archivage du même nom : rien de plus", async () => {
    karte(AN);
    await archivieren();
    const e = gesendet(rpc);
    expect(e).toEqual([{ art: "baustellenende", objektArt: "baustelle", objektRef: expect.stringMatching(HEX16), titel: "Baustellenende" }]);
    expect(JSON.stringify(e)).not.toMatch(/musterheim/i);
    await archivieren();
    expect(rpc).toHaveBeenCalledTimes(1);
  });
  it("l'écriture refusée n'émet rien", async () => {
    karte(AN);
    await archivieren({ tuer: async () => { throw new Error("Nicht gespeichert."); } });
    expect(rpc).not.toHaveBeenCalled();
  });
  it("« Zurückholen » n'émet rien : l'émission est gardée par le sens du geste (une Baustelle archivée est masquée du panneau)", () => {
    const src = fs.readFileSync(path.join(process.cwd(), "src/modules/stammdaten/BaustellenAdressenPanel.jsx"), "utf8");
    expect(src).toMatch(/mitBaustelleArchiviert\(sd, name, \{ wer: drole \}\)\)\); if \(!zurueck\) n3Emittieren\(baustelleEreignis\(name\)\);/);
    expect(mitBaustelleArchiviert(SD(), NAME, { am: "2026-12-01T08:00:00Z", wer: "chefin" }).baustellenArchiv).toBeTruthy();
  });
});
