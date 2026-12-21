// ============================================================
//  C2-RELECTURE-ECRANS (lot F30, 19.12.2026) — concept 17.3, clé concept:v2_pilot_1219 : l'écran Pilot relit la carte
//  read_from À CHAQUE RENDU. Bug : useMemo([karte, heute]) avec les deux props undefined → la carte et le jour lus une
//  seule fois au montage ; un rerender avec une autre carte gardait l'ancien stand.
//  Banc : un mini-moteur de hooks (useMemo avec cache de dépendances, comme React entre deux rendus) appelle deux fois le
//  même composant ; on lit la carte passée à ProfilPilotTor dans l'arbre rendu.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest"; import "../../../../../lib/rechte.js"; import "../../../../../lib/fixProfileSicht1216.js";   // A61 : comme l'app, les deux se déposent dans kern/appTor.js (V2Pilot les lit par la porte)

const zellen = []; let i = 0;
const gleich = (a, b) => a && b && a.length === b.length && a.every((x, k) => Object.is(x, b[k]));
vi.mock("react", async (orig) => {
  const R = await orig();
  return { ...R, useMemo: (f, deps) => { const z = zellen[i]; i += 1;
    if (z && gleich(z.deps, deps)) return z.wert; const wert = f(); zellen[i - 1] = { deps, wert }; return wert; } };
});

const { schalterLeserSetzen } = await import("../../../../../lib/schalterKarte.js");
const { V2Pilot } = await import("../V2Pilot.jsx");
const { ProfilPilotTor } = await import("../../pilotprofil/ProfilPilot.jsx");
afterEach(() => schalterLeserSetzen(null));

const finde = (el, typ) => {
  if (!el || typeof el !== "object") return null;
  if (Array.isArray(el)) { for (const x of el) { const f = finde(x, typ); if (f) return f; } return null; }
  if (el.type === typ) return el;
  return finde(el.props && el.props.children, typ);
};

describe("concept 17.3 — Pilot : la carte est relue au rendu, pas figée au montage", () => {
  it("deux rendus du même composant, carte A puis carte B : le second montre B", () => {
    const A = { "concept:v2_pilot_1219": "an" };
    const B = { "concept:v2_pilot_1219": "an", "concept:v2_ecran_lage_1217": "an" };
    schalterLeserSetzen(() => A);
    const Kern = V2Pilot({ ich: { drole: "chefin" } }).type;   // clé Nutzen AUS : nutzenDazu rend l'élément lui-même
    const rendu = () => { i = 0; return Kern({ ich: { drole: "chefin" } }); };
    expect(finde(rendu(), ProfilPilotTor).props.karte).toBe(A);
    schalterLeserSetzen(() => B);
    expect(finde(rendu(), ProfilPilotTor).props.karte).toBe(B);
  });
  it("même carte (même objet) : le modèle n'est pas recalculé", () => {
    const A = { "concept:v2_pilot_1219": "an" };
    schalterLeserSetzen(() => A);
    const Kern = V2Pilot({ ich: { drole: "chefin" } }).type;
    zellen.length = 0;
    i = 0; const m1 = finde(Kern({ ich: { drole: "chefin" } }), ProfilPilotTor).props.karte;
    i = 0; const m2 = finde(Kern({ ich: { drole: "chefin" } }), ProfilPilotTor).props.karte;
    expect(m1).toBe(m2);
  });
});
