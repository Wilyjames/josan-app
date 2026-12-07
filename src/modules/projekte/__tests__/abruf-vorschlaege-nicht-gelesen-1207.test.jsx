// ============================================================
//  07.12.2026 · M3 (W-C) — ABRUF-VORSCHLÄGE : « ÉCHEC ≠ ABSENCE » (S32 ; même famille que n°57 / n°165 / n°339).
//  AbrufVorschlaege lit state:dokumente (useQuery ["ln-abruf-dokumente"]). Avant : lecture tombée (réseau, session morte —
//  sGet rend alors le miroir ou le repli `[]` et ne le dit qu'à qui le demande, cf. sGetStand) → `return null`, l'écran
//  exactement comme « rien à proposer ». Attendu :
//   · lecture tombée → un avis « nicht gelesen » visible (data-testid="lv-abruf-nicht-gelesen"), rien n'est écrit ;
//   · relecture M3 (07.12) : forme G6 de la maison (LeseFehlerHinweis : classe hint, role="alert", « Erneut laden » →
//     q.refetch(), cible 44 px) ; le MIROIR n'est pas perdu — tombée avec un miroir non vide, les propositions restent
//     visibles, avis « nicht neu gelesen — … veraltet » (idem relecture tombée après un succès) ; sans rien : « … unbekannt » ;
//   · lecture réussie et vide → toujours rien (null) ;
//   · lecture en cours → rien (pas de faux avis).
//  Clé projekte:ln_abruf_vorschlag_1204 : AUS inchangé (le composant n'est monté que sous AN — banc ln-abruf-vorschlag-1204-aus).
//  DONNÉES INVENTÉES (même monde que d1-abruf-uebernehmen-1206 / d1-rendu-v7-1206).
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { miniReact, rendern, finden, text, zuruecksetzen } from "../../anforderungen/__tests__/miniHooks.js";

let Q = { data: [] };
let OPTS = null;
let LESUNG = { wert: [], gefallen: null };
vi.mock("react", async (orig) => miniReact(await orig()));
vi.mock("@tanstack/react-query", async (orig) => ({ ...(await orig()), useQuery: (o) => { OPTS = o; return Q; } }));
vi.mock("../../gemeinsam/LinienIcon.jsx", () => ({ default: (p) => ({ type: "icon-temoin", props: p }) }));
// le Lesefehler-Stand de la maison (useSyncExternalStore) n'existe pas dans miniHooks : l'avis est forcé par `fehler`
vi.mock("../../../lib/leseFehlerHook.js", () => ({ useLeseFehler: () => null, quelleNeuLaden: async () => {} }));
// la lecture du magasin, tenue par le banc : `gefallen` = ce que storage.js dit d'une lecture tombée (F27, sGetStand)
vi.mock("../../../lib/storage.js", async (orig) => ({
  ...(await orig()),
  sGet: async (_k, fb, aus) => { if (LESUNG.wirft) throw LESUNG.wirft; if (aus && typeof aus === "object") aus.gefallen = LESUNG.gefallen; return LESUNG.wert ?? fb; },
  sGetStand: async (_k, fb) => { if (LESUNG.wirft) throw LESUNG.wirft; return { wert: LESUNG.wert ?? fb, gefallen: LESUNG.gefallen }; },
}));
const R = await import("react");
const { default: AbrufVorschlaege } = await import("../components/AbrufVorschlaege.jsx");

const POS = [{ nr: "01.01.0010", kurztext: "[h] Einsatz SiAufsicht" }, { nr: "01.01.0020", kurztext: "[ZSS] Zulage" }];
const projekt = () => ({ id: "p-n", lose: [{ id: "los-n", positionen: POS, abrufe: [] }] });
const LN = "X-2026-0701";
const zeile = (o) => ({ nr: "1", name: "Person A (erfunden)", datumLang: "16.", tag: "MI", von: "07:00", bis: "16:00", pause: "30", taetigkeit: "C", svs: "8,5", nz: null, fz: null, ...o });
const FREIGABE = { art: "freigabe", am: "2026-12-17T09:30:00.000Z", von: "P-LN-Manager (erfunden)", version: 1 };
const DOK = { id: "dok-n-1", wurzel: "dok-n-1", version: 1, vorlage: "LNW-INFRAGO", zustand: "freigegeben", lnProjekt: "p-n", lnNummer: LN,
  tabellen: { blatt1: [zeile()] }, entscheidungen: [FREIGABE] };
const VERALTET = "Die freigegebenen LN wurden hier nicht neu gelesen — die Vorschläge können veraltet sein.";
const UNBEKANNT = "Die freigegebenen LN wurden hier nicht gelesen — ob es Abruf-Vorschläge gibt, ist unbekannt.";
const vorschlag = (b) => finden(b, "data-testid", `lv-abruf-vorschlag-${LN}`);
const meldung = (b) => { const a = avis(b); expect(a).toHaveLength(1); const al = finden(a[0], "role", "alert"); expect(al).toHaveLength(1); return al[0]; };
let geschrieben = 0;
const el = () => <AbrufVorschlaege projekt={projekt()} losId="los-n" positionen={POS} onLos={async () => { geschrieben++; return true; }} />;
const avis = (b) => finden(b, "data-testid", "lv-abruf-nicht-gelesen");
const knoepfe = (b) => finden(b, "type", "button");

beforeEach(() => { zuruecksetzen(); Q = { data: [] }; OPTS = null; LESUNG = { wert: [], gefallen: null }; geschrieben = 0; });

describe("AbrufVorschlaege · lecture de state:dokumente tombée ≠ rien à proposer", () => {
  it("lecture en erreur sans donnée (q.isError) → avis « unbekannt » (hint, role=alert), seul bouton « Erneut laden », rien d'écrit", async () => {
    Q = { data: undefined, isError: true, error: new Error("Failed to fetch"), isLoading: false, isPending: false, refetch: vi.fn(async () => {}) };
    const b = await rendern(el(), R);
    expect(b).not.toBeNull();
    const m = meldung(b);
    expect(String(m.props.className).split(/\s+/)).toContain("hint");
    expect(text(m)).toContain(UNBEKANNT);
    expect(vorschlag(b)).toHaveLength(0);
    const k = knoepfe(b);
    expect(k).toHaveLength(1);
    expect(text(k[0])).toBe("Erneut laden");
    expect(geschrieben).toBe(0);
  });

  it("« Erneut laden » → q.refetch() appelé, rien d'écrit ; cible 44 px (CSS locale du bloc)", async () => {
    const refetch = vi.fn(async () => {});
    Q = { data: undefined, isError: true, error: new Error("Failed to fetch"), isLoading: false, isPending: false, refetch };
    const b = await rendern(el(), R);
    const k = finden(avis(b)[0], "type", "button");
    expect(k).toHaveLength(1);
    await k[0].props.onClick(); await Promise.resolve();
    expect(refetch).toHaveBeenCalledTimes(1);
    expect(geschrieben).toBe(0);
    const css = b.kinder.filter((n) => n && n.type === "style").map((n) => String(n.props.children)).join("");
    expect(css).toContain(".abv-nicht-gelesen button{min-height:44px}");
    expect(css).toContain(".shell .abv .abv-nicht-gelesen .btn-ghost.sm{min-height:44px}");
  });

  it("miroir d'une lecture tombée ({ doks, gefallen }) → les propositions du miroir restent visibles, avis « veraltet » au-dessus", async () => {
    Q = { data: { doks: [DOK], gefallen: "netz" }, isError: false, isSuccess: true, isLoading: false, isPending: false, refetch: vi.fn() };
    const b = await rendern(el(), R);
    expect(vorschlag(b)).toHaveLength(1);
    expect(text(meldung(b))).toContain(VERALTET);
    const kinder = b.kinder.filter((n) => n && typeof n === "object" && n.props);
    const iAvis = kinder.findIndex((n) => n.props["data-testid"] === "lv-abruf-nicht-gelesen");
    const iListe = kinder.findIndex((n) => n.props["data-testid"] === "lv-abruf-vorschlaege");
    expect(iAvis).toBeGreaterThanOrEqual(0);
    expect(iAvis).toBeLessThan(iListe);
    expect(geschrieben).toBe(0);
  });

  it("relecture tombée après un succès (q.isError + ancien q.data) → propositions gardées, avis « veraltet »", async () => {
    Q = { data: [DOK], isError: true, error: new Error("Failed to fetch"), isLoading: false, isPending: false, refetch: vi.fn() };
    const b = await rendern(el(), R);
    expect(vorschlag(b)).toHaveLength(1);
    expect(text(meldung(b))).toContain(VERALTET);
  });

  it("lecture réussie avec propositions → propositions, aucun avis", async () => {
    Q = { data: [DOK], isError: false, isSuccess: true, isLoading: false, isPending: false };
    const b = await rendern(el(), R);
    expect(vorschlag(b)).toHaveLength(1);
    expect(avis(b)).toHaveLength(0);
  });

  it("lecture réussie et vide → rien (null), aucun avis", async () => {
    Q = { data: [], isError: false, isSuccess: true, isLoading: false, isPending: false };
    const b = await rendern(el(), R);
    expect(b).toBeNull();
  });

  it("lecture en cours → rien (null), pas de faux avis", async () => {
    Q = { data: undefined, isError: false, isLoading: true, isPending: true };
    const b = await rendern(el(), R);
    expect(b).toBeNull();
  });

  it("la requête : une lecture TOMBÉE sans miroir (sGet rend le repli `[]`, gefallen netz/sitzung) n'est pas rendue comme une liste vide", async () => {
    await rendern(el(), R);
    expect(OPTS && typeof OPTS.queryFn).toBe("function");
    expect(OPTS.queryKey).toEqual(["ln-abruf-dokumente"]);
    LESUNG = { wert: [], gefallen: "netz" };
    await expect(OPTS.queryFn()).rejects.toBeTruthy();
    LESUNG = { wert: [], gefallen: "sitzung" };
    await expect(OPTS.queryFn()).rejects.toBeTruthy();
    LESUNG = { wirft: new Error("kaputt") };
    await expect(OPTS.queryFn()).rejects.toBeTruthy();
  });

  it("la requête : une lecture TOMBÉE avec un miroir non vide rend le miroir MARQUÉ ({ doks, gefallen }), pas une erreur", async () => {
    await rendern(el(), R);
    LESUNG = { wert: [DOK], gefallen: "netz" };
    await expect(OPTS.queryFn()).resolves.toEqual({ doks: [DOK], gefallen: "netz" });
  });

  it("la requête : une lecture réussie rend la liste telle quelle (vide comprise)", async () => {
    await rendern(el(), R);
    const d = [{ id: "dok-n-1" }];
    LESUNG = { wert: d, gefallen: null };
    await expect(OPTS.queryFn()).resolves.toEqual(d);
    LESUNG = { wert: [], gefallen: null };
    await expect(OPTS.queryFn()).resolves.toEqual([]);
  });
});
