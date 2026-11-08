// ============================================================
//  08.11.2026 · LAUF 4 · MA-C1 — le Profil de la maquette, branché.
//  ① vue empruntée (viewAs) : aucune lecture qui se referme sur la session —
//    ni la RPC `meine_lohnabrechnungen`, ni la table `schulungen`, ni Push,
//    ni « Nicht stören » ; ni Push ni mot de passe à l'écran ;
//  ② sa propre vue : ces lectures partent, les deux sections sont là ;
//  ③ nurLesen : les gestes d'écriture sont fermés, avec le mot de la maison ;
//  ④ le JSX ne porte que des classes préfixées `mc1-`, toutes définies par le
//    CSS recopié de la maquette (ou absentes de la maquette elle-même).
//  Pas de DOM de test dans le dépôt : React est remplacé par des crochets
//  minimaux (les effets s'exécutent aussitôt) et l'arbre rendu est parcouru.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync } from "node:fs";

const spy = vi.hoisted(() => ({
  lohn: vi.fn(async () => []), uw: vi.fn(async () => ({ ok: true, zeilen: [] })), sGet: vi.fn(async () => null),
  push: vi.fn(async () => "inaktiv"), ns: vi.fn(async () => ({ moeglich: true, an: false })), from: vi.fn(), pw: vi.fn(async () => ({})),
}));
vi.mock("react", () => ({
  useState: (v) => [typeof v === "function" ? v() : v, () => {}],
  useRef: () => ({ current: null }),
  useEffect: (fn) => { fn(); },
}));
vi.mock("../../../i18n.js", () => ({ tt: (s) => s }));
vi.mock("../../../supabase.js", () => ({ supabase: { from: spy.from, auth: { updateUser: spy.pw } } }));
vi.mock("../../../lib/storage.js", () => ({ sGet: spy.sGet, sSet: vi.fn(), schreibFehlerText: (e) => String(e) }));
vi.mock("../../../lib/files.js", () => ({ compressImage: vi.fn(), prepFile: vi.fn(), saveFile: vi.fn(), getFile: vi.fn(), dateiEntfernen: vi.fn(), downloadDataUrl: vi.fn() }));
vi.mock("../../../lib/eigene-unterweisungen.js", () => ({ eigeneUnterweisungen: spy.uw }));
vi.mock("../../lohn/meineAbrechnungen.js", async (orig) => ({ ...(await orig()), meineLohnabrechnungen: spy.lohn }));
vi.mock("../../notifications/push.js", () => ({ getPushStatus: spy.push, subscribeToPush: vi.fn(), unsubscribeFromPush: vi.fn() }));
vi.mock("../../notifications/nichtStoeren.js", () => ({ nichtStoerenLesen: spy.ns, nichtStoerenSetzen: vi.fn(), nichtStoerenToast: () => "" }));
vi.mock("../../../components/DateiVorschau.jsx", () => ({ default: () => null }));

const { default: Profil } = await import("../ma-c1-profil.roh.jsx");
const { UNTERWEISUNG_QUELLE } = await import("../../../lib/unterweisung-zeilen.js");

const ME = { id: "m-1", name: "Anna Muster", start: "Weg 1", tel: "+491", geburtstag: "1990-01-01" };
const props = (extra) => ({ me: ME, data: { stammdaten: { mitarbeiter: [ME], social: { facebook: "fb.com/x" } } }, lohn: [], qualis: [],
  verf: {}, ui: {}, toast: () => {}, setStammdaten: () => {}, setQualis: () => {}, setVerf: () => {}, setUi: () => {}, fotos: {}, ...extra });
const alle = (el, f, out = []) => {
  if (!el || typeof el !== "object") return out;
  if (Array.isArray(el)) { el.forEach((x) => alle(x, f, out)); return out; }
  if (el.props) { if (f(el)) out.push(el); alle(el.props.children, f, out); }
  return out;
};
const sektionen = (tree) => alle(tree, (e) => e.type === "section").map((e) => e.props.id);

beforeEach(() => { Object.values(spy).forEach((s) => s.mockClear()); });

describe("MA-C1 · Profil de la maquette", () => {
  it("① viewAs : aucune lecture de session, ni Push ni mot de passe", () => {
    const tree = Profil(props({ viewAs: "Anna Muster", nurLesen: true }));
    expect(spy.lohn).not.toHaveBeenCalled();
    expect(spy.uw).not.toHaveBeenCalled();
    expect(spy.from).not.toHaveBeenCalled();
    expect(spy.push).not.toHaveBeenCalled();
    expect(spy.ns).not.toHaveBeenCalled();
    expect(spy.sGet).toHaveBeenCalledWith(UNTERWEISUNG_QUELLE, null);
    const ids = sektionen(tree);
    expect(ids).not.toContain("pf-push");
    expect(ids).not.toContain("pf-pw");
    expect(ids).toEqual(["pf-foto", "pf-folgen", "pf-lohn", "pf-daten", "pf-nachw", "pf-schul", "pf-anz", "pf-notf", "pf-verf"]);
  });

  it("② sa propre vue : les lectures partent, Push et mot de passe sont là", () => {
    const ids = sektionen(Profil(props()));
    expect(spy.lohn).toHaveBeenCalledTimes(1);
    expect(spy.uw).toHaveBeenCalledWith("m-1");
    expect(spy.push).toHaveBeenCalledTimes(1);
    expect(ids).toEqual(["pf-foto", "pf-folgen", "pf-lohn", "pf-daten", "pf-nachw", "pf-schul", "pf-anz", "pf-notf", "pf-verf", "pf-push", "pf-pw"]);
  });

  it("③ nurLesen : chaque « Speichern » est fermé et dit pourquoi", () => {
    const tree = Profil(props({ viewAs: "Anna Muster", nurLesen: true }));
    const knoepfe = alle(tree, (e) => e.type === "button" && e.props.children === "Speichern");
    expect(knoepfe.length).toBe(5);
    for (const k of knoepfe) { expect(k.props.disabled).toBe(true); expect(k.props.title).toMatch(/Nur-Ansicht/); }
    const felder = alle(tree, (e) => e.type === "input" && ["pdA", "pdT", "pfGeb", "nfN", "nfT"].includes(e.props.id));
    expect(felder.length).toBe(5);
    for (const f of felder) expect(f.props.readOnly).toBe(true);
  });

  it("④ classes préfixées mc1- et définies par le CSS recopié", () => {
    const src = readFileSync(new URL("../ma-c1-profil.roh.jsx", import.meta.url), "utf8");
    const css = readFileSync(new URL("../ma-c1-profil.css", import.meta.url), "utf8");
    const klassen = new Set([...src.matchAll(/className=\{?"([^"]+)"/g)].flatMap((m) => m[1].split(/\s+/)).filter(Boolean));
    for (const k of klassen) expect(k).toMatch(/^mc1(-|$)/);
    // La maquette elle-même ne stylise pas ces trois-là dans le Profil (.ri hors .row, .pf-page, .tx hors .mat).
    const sansRegle = [...klassen].filter((k) => k !== "mc1" && !css.includes("." + k));
    expect(sansRegle.sort()).toEqual(["mc1-pf-page", "mc1-ri"]);
  });
});
