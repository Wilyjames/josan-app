// ============================================================
//  07.12.2026 · M3 (W-C) — ABRUF-VORSCHLÄGE : « ÉCHEC ≠ ABSENCE » (S32 ; même famille que n°57 / n°165 / n°339).
//  AbrufVorschlaege lit state:dokumente (useQuery ["ln-abruf-dokumente"]). Avant : lecture tombée (réseau, session morte —
//  sGet rend alors le miroir ou le repli `[]` et ne le dit qu'à qui le demande, cf. sGetStand) → `return null`, l'écran
//  exactement comme « rien à proposer ». Attendu :
//   · lecture tombée → un avis « nicht gelesen » visible (classe hint, role="status", data-testid="lv-abruf-nicht-gelesen"),
//     sans bouton, rien n'est écrit ;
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
// la lecture du magasin, tenue par le banc : `gefallen` = ce que storage.js dit d'une lecture tombée (F27, sGetStand)
vi.mock("../../../lib/storage.js", async (orig) => ({
  ...(await orig()),
  sGet: async (_k, fb, aus) => { if (LESUNG.wirft) throw LESUNG.wirft; if (aus && typeof aus === "object") aus.gefallen = LESUNG.gefallen; return LESUNG.wert ?? fb; },
  sGetStand: async (_k, fb) => { if (LESUNG.wirft) throw LESUNG.wirft; return { wert: LESUNG.wert ?? fb, gefallen: LESUNG.gefallen }; },
}));
const R = await import("react");
const { default: AbrufVorschlaege } = await import("../components/AbrufVorschlaege.jsx");

const POS = [{ nr: "01.01.0010", kurztext: "[h] Einsatz SiAufsicht" }];
const projekt = () => ({ id: "p-n", lose: [{ id: "los-n", positionen: POS, abrufe: [] }] });
let geschrieben = 0;
const el = () => <AbrufVorschlaege projekt={projekt()} losId="los-n" positionen={POS} onLos={async () => { geschrieben++; return true; }} />;
const avis = (b) => finden(b, "data-testid", "lv-abruf-nicht-gelesen");
const knoepfe = (b) => finden(b, "type", "button");

beforeEach(() => { zuruecksetzen(); Q = { data: [] }; OPTS = null; LESUNG = { wert: [], gefallen: null }; geschrieben = 0; });

describe("AbrufVorschlaege · lecture de state:dokumente tombée ≠ rien à proposer", () => {
  it("lecture en erreur (q.isError) → avis « nicht gelesen » visible, hint + role=status, sans bouton, rien d'écrit", async () => {
    Q = { data: undefined, isError: true, error: new Error("Failed to fetch"), isLoading: false, isPending: false };
    const b = await rendern(el(), R);
    expect(b).not.toBeNull();
    const a = avis(b);
    expect(a).toHaveLength(1);
    expect(a[0].props.role).toBe("status");
    expect(String(a[0].props.className).split(/\s+/)).toContain("hint");
    expect(text(a[0])).toMatch(/nicht gelesen/);
    expect(knoepfe(b)).toHaveLength(0);
    expect(geschrieben).toBe(0);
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

  it("la requête : une lecture TOMBÉE (sGet rend le repli `[]`, gefallen netz/sitzung) n'est pas rendue comme une liste vide", async () => {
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

  it("la requête : une lecture réussie rend la liste telle quelle (vide comprise)", async () => {
    await rendern(el(), R);
    const d = [{ id: "dok-n-1" }];
    LESUNG = { wert: d, gefallen: null };
    await expect(OPTS.queryFn()).resolves.toEqual(d);
    LESUNG = { wert: [], gefallen: null };
    await expect(OPTS.queryFn()).resolves.toEqual([]);
  });
});
