// P040-03 (PATCHS-APPJSX/P040-03.md) — le « Retour » du navigateur vers une vue que le profil n'a pas
// ne passe plus par `go` : ni toast de refus, ni ligne « Zugriff verweigert ». Une adresse tapée, un lien,
// un favori passent toujours par `go` (la trace S83 reste).
import { describe, it, expect } from "vitest";
import { APP, zeileNr, ausfuehren, ausfuehrenStumm } from "./_app.js";

const a0 = zeileNr("const ortAnwenden=(a");
const a1 = zeileNr("const ortAnwendenRef=useRef(ortAnwenden);");
const CODE = APP.slice(a0, a1).join("\n") + "\nreturn ortAnwenden;";
function welt({ allow = ["konto", "plan"], recht = true, view = "konto" } = {}) {
  const rufe = { go: [], geschrieben: [] };
  const ortZiel = { current: null };
  const ortAnwenden = ausfuehrenStumm(CODE, { adresseNormal: (a) => "/" + a.view, ortZiel, ortGeschrieben: { current: false }, ortPfadRef: { current: "/konto" }, view, allow,
    rechtNochDa: () => recht, go: (v) => { rufe.go.push(v); return recht && allow.includes(v); }, ortSchreiben: (p, ersetzen) => rufe.geschrieben.push([p, ersetzen]),
    setTimeout: () => 0, wi: 0, data: { weeks: [] }, wocheAusSegment: () => -1, setWi: () => {}, props: {}, tt: (s) => s });
  return { ortAnwenden, rufe, ortZiel };
}
describe("A.u-prep1 · P040-03 — Retour vers une vue refusée", () => {
  it("Retour (popstate) vers une vue hors du profil : `go` n'est pas appelé, l'adresse revient à l'écran courant", () => {
    const w = welt();
    w.ortAnwenden({ view: "fahrzeuge" }, true);
    expect(w.rufe.go).toEqual([]);
    expect(w.rufe.geschrieben).toEqual([["/konto", true]]);
    expect(w.ortZiel.current).toBeNull();
  });
  it("l'écouteur popstate annonce le retour à `ortAnwenden`", () => {
    const i = zeileNr("// Retour et Avance du navigateur, geste retour du téléphone.");   // l'écouteur du Dispo (pas la relecture du montage, pas l'app Mitarbeiter)
    const code = APP.slice(i + 2, i + 6).join("\n");
    expect(code).toContain('window.addEventListener("popstate",an)');
    expect(code.startsWith("  useEffect(()=>{if(typeof window===\"undefined\")return undefined;")).toBe(true);
    const rufe = []; let hoerer = null;
    ausfuehren(code, { useEffect: (f) => f(), window: { location: { pathname: "/fahrzeuge" }, addEventListener: (n, f) => { if (n === "popstate") hoerer = f; }, removeEventListener: () => {} },
      ortAnwendenRef: { current: (a, z) => rufe.push([a, z]) }, adresseLesen: (p) => ({ view: p.slice(1) }) });
    hoerer({});
    expect(rufe).toEqual([[{ view: "fahrzeuge" }, true]]);
  });
});
describe("A.u-prep1 · P040-03 — témoins : tout le reste passe par `go`", () => {
  it("adresse tapée / lien / favori (pas un retour) vers une vue refusée : `go` refuse et trace", () => {
    const w = welt();
    w.ortAnwenden({ view: "fahrzeuge" });
    expect(w.rufe.go).toEqual(["fahrzeuge"]);
    expect(w.rufe.geschrieben).toEqual([["/konto", true]]);
  });
  it("Retour vers une vue permise : `go` l'ouvre", () => {
    const w = welt();
    w.ortAnwenden({ view: "plan" }, true);
    expect(w.rufe.go).toEqual(["plan"]);
    expect(w.rufe.geschrieben).toEqual([]);
  });
  it("Retour quand le profil lui-même a été retiré : `go` le dit (« Deine Rolle wurde geändert »)", () => {
    const w = welt({ recht: false });
    w.ortAnwenden({ view: "fahrzeuge" }, true);
    expect(w.rufe.go).toEqual(["fahrzeuge"]);
  });
});
