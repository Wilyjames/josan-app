// ============================================================
//  REV-FUHRPARK 1 (11.11.2026, n° 9 de l'audit) — un protocole REFUSÉ par la
//  porte (compteur qui recule, km manquant) n'enregistre plus la signature PNG.
//  Avant : `saveFile` partait AVANT `protokollAnlegen` → une image orpheline
//  par essai refusé. Harnais de P009-07 (crochets minimaux). DONNÉES INVENTÉES.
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
const F = vi.hoisted(() => ({ saveFile: null }));
vi.mock("../../lib/files.js", () => { F.saveFile = vi.fn(async () => {}); return { saveFile: F.saveFile }; });
vi.mock("../../lib/storage.js", async (orig) => ({ ...(await orig()), ausstehendeSchreibungen: () => [] }));
vi.mock("../../modules/fuhrpark/repository.js", () => ({ FUHRPARK_KEY: "state:fuhrpark" }));

const { default: SheetFn } = await import("../../modules/fuhrpark/components/FahrzeugProtokollSheet.jsx");
const { default: SignaturPad } = await import("../../components/SignaturPad.jsx");
const { default: ZahlFeld } = await import("../../components/ZahlFeld.jsx");
const Sheet = (p) => { H.i = 0; return SheetFn(p); };
const alle = (el, f, out = []) => {
  if (!el || typeof el !== "object") return out;
  if (Array.isArray(el)) { el.forEach((x) => alle(x, f, out)); return out; }
  if (el.props) { if (f(el)) out.push(el); alle(el.props.children, f, out); }
  return out;
};
const text = (e) => [].concat(e && e.props ? e.props.children : e).flat(9).map((x) => (typeof x === "string" || typeof x === "number" ? String(x) : x && x.props ? text(x) : "")).join("");

const FZ = { id: "fz-1", kennzeichen: "XX-AB 101", name: "Transporter 1", mitarbeiterId: "m-1", tuevBis: "2030-01-01" };
const PV = { id: "pv-1", fahrzeugId: "fz-1", art: "uebernahme", km: 50000, maId: "m-1", maName: "Anna Muster", createdAt: "2026-11-01T08:00:00Z" };
const anlegen = vi.fn(async () => ({}));
const props = () => ({ fahrzeug: FZ, fp: { fahrzeuge: [FZ], zuordnungen: [], protokolle: [PV], fuehrerscheine: {}, einstellungen: {}, ereignisse: [], protokollAnlegen: anlegen },
  wer: "Anna Muster", selbst: true, palette: true, maVorgabe: { id: "m-1", name: "Anna Muster" }, toast: vi.fn(), onClose: vi.fn() });

async function ausfuellen(km) {
  let t = Sheet(props());
  alle(t, (e) => e.type === SignaturPad)[0].props.onChange("data:image/png;base64,AAAA");
  alle(t, (e) => e.type === ZahlFeld)[0].props.onChange({ target: { value: km } });
  alle(t, (e) => e.type === "textarea")[0].props.onChange({ target: { value: "sauber" } });
  t = Sheet(props());
  const knopf = alle(t, (e) => e.type === "button" && /verbindlich unterschreiben/.test(text(e)))[0];
  expect(text(knopf)).toContain("Rückgabe");
  await knopf.props.onClick();
  return Sheet(props());
}

beforeEach(() => { H.vals = []; H.i = 0; F.saveFile.mockClear(); anlegen.mockClear(); });

describe("REV-FUHRPARK 1 · la signature ne s'enregistre qu'après la vérification", () => {
  it("compteur qui recule (40 000 < 50 000) → refus écrit, AUCUNE image enregistrée", async () => {
    const t = await ausfuellen("40000");
    expect(F.saveFile).not.toHaveBeenCalled();
    expect(anlegen).not.toHaveBeenCalled();
    expect(alle(t, () => true).map(text).join(" ")).toContain("Kilometerstand kann nicht zurückgehen");
  });
  it("km vide → refus, aucune image", async () => {
    await ausfuellen("");
    expect(F.saveFile).not.toHaveBeenCalled();
  });
  it("témoin · protocole valable (50 120 km) → l'image puis le protocole", async () => {
    await ausfuellen("50120");
    expect(F.saveFile).toHaveBeenCalledTimes(1);
    expect(anlegen).toHaveBeenCalledTimes(1);
  });
});
