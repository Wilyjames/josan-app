// BANC (vert sur la prod 145305cc56, la faute est corrigée) : dans le protocole véhicule ouvert PAR le Mitarbeiter lui-même (Profil › Rückgabe / Protokoll,
//   `selbst`), un permis absent lui dit « …im Fuhrpark unter „Führerscheine“ eintragen, dann erneut zuordnen » —
//   une consigne qu'il ne peut pas suivre — à verdir par la correction dans
//   src/modules/fuhrpark/components/FahrzeugProtokollSheet.jsx:164 (et le title l. 231) : sous `selbst`,
//   un texte pour lui (« Melde dich beim Fuhrpark … »), la consigne au Fuhrpark restant pour le Fuhrpark.
// ============================================================
//  PARCOURS 009 (11.11.2026) · P009-07 · Mitarbeiter sans permis au registre ; texte d'origine :
//  src/modules/fuhrpark/logic.js:876 (fuehrerscheinSperre). Le REFUS reste (décision du 07.08, JOSAN-P1-033) :
//  ce banc l'exige aussi (bouton fermé). Seul le MOT change, et seulement pour le Mitarbeiter.
//  Harnais : crochets minimaux, l'arbre rendu est parcouru. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const H = vi.hoisted(() => ({ vals: [], i: 0 }));
vi.mock("react", async (orig) => ({ ...(await orig()),
  useState: (v) => { const k = H.i++; if (!(k in H.vals)) H.vals[k] = typeof v === "function" ? v() : v;
    return [H.vals[k], (x) => { H.vals[k] = typeof x === "function" ? x(H.vals[k]) : x; }]; },
  useRef: (init) => { const k = H.i++; if (!(k in H.vals)) H.vals[k] = { current: init }; return H.vals[k]; },
  useEffect: () => {}, useMemo: (f) => f(), useCallback: (f) => f,
}));
vi.mock("../../i18n.js", async (orig) => ({ ...(await orig()), tt: (s) => s }));
vi.mock("../../lib/files.js", () => ({ saveFile: vi.fn() }));
vi.mock("../../lib/storage.js", async (orig) => ({ ...(await orig()), ausstehendeSchreibungen: () => [] }));
vi.mock("../../modules/fuhrpark/repository.js", () => ({ FUHRPARK_KEY: "state:fuhrpark" }));

const { default: SheetFn } = await import("../../modules/fuhrpark/components/FahrzeugProtokollSheet.jsx");
const Sheet = (p) => { H.i = 0; return SheetFn(p); };
const alle = (el, f, out = []) => {
  if (!el || typeof el !== "object") return out;
  if (Array.isArray(el)) { el.forEach((x) => alle(x, f, out)); return out; }
  if (el.props) { if (f(el)) out.push(el); alle(el.props.children, f, out); }
  return out;
};
const text = (e) => [].concat(e && e.props ? e.props.children : e).flat(9).map((x) => (typeof x === "string" || typeof x === "number" ? String(x) : x && x.props ? text(x) : "")).join("");

const FZ = { id: "fz-1", kennzeichen: "XX-AB 101", name: "Transporter 1", mitarbeiterId: "m-1", tuev: "2030-01-01" };
const fp = () => ({ fahrzeuge: [FZ], zuordnungen: [], protokolle: [], fuehrerscheine: {}, einstellungen: {}, ereignisse: [], protokollAnlegen: vi.fn() });
const props = (extra) => ({ fahrzeug: FZ, fp: fp(), wer: "Anna Muster", toast: vi.fn(), onClose: vi.fn(), ...extra });

beforeEach(() => { H.vals = []; H.i = 0; });

describe("PARCOURS 009 · P009-07 · le refus du permis parle au Mitarbeiter qui signe lui-même", () => {
  it("selbst : le refus reste, mais il dit au Mitarbeiter quoi faire — pas la consigne du Fuhrpark", () => {
    const tree = Sheet(props({ selbst: true, palette: true, maVorgabe: { id: "m-1", name: "Anna Muster" } }));
    const alles = alle(tree, () => true).map(text).join(" ");
    expect(alles, "le refus est dit").toContain("Übernahme nicht möglich");
    expect(alles, "consigne du Fuhrpark montrée au Mitarbeiter").not.toContain("unter „Führerscheine“ eintragen");
    const [knopf] = alle(tree, (e) => e.type === "button" && /Übernahme verbindlich/.test(text(e)));
    expect(knopf.props.disabled, "le refus tient (bouton fermé)").toBe(true);
    expect(String(knopf.props.title || ""), "title du bouton").not.toContain("unter „Führerscheine“ eintragen");
  });

  it("témoin · ouvert par le Fuhrpark (sans selbst), la consigne au Fuhrpark reste", () => {
    const tree = Sheet(props({ rolle: "fuhrpark", mitarbeiter: [{ id: "m-1", name: "Anna Muster" }] }));
    expect(alle(tree, () => true).map(text).join(" ")).toContain("unter „Führerscheine“ eintragen");
  });
});
