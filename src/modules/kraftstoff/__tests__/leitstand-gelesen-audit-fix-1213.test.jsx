// ============================================================
//  Z1 AUDIT-FIX 13.12.2026 (audit B HAUT 1) — useLeitstand rend fehler /
//  gelesen (modèle fuhrpark/hooks.js leseFehler) ; le Leitstand non lu dit
//  « — » et LeseFehlerHinweis, plus « Alles erledigt » ni « 0 offen ».
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import fs from "node:fs";

let antwort = {};
let lf = null;
vi.mock("react", async (orig) => ({ ...(await orig()), useMemo: (f) => f() }));
vi.mock("@tanstack/react-query", async (orig) => ({ ...(await orig()), useQuery: () => antwort }));
vi.mock("../../../lib/leseFehler.js", async (orig) => ({ ...(await orig()), leseFehlerFuer: () => lf }));

const { useLeitstand } = await import("../hooks.js");
const lies = (p) => fs.readFileSync(new URL(p, import.meta.url), "utf8");

describe("Z1 audit-fix 13.12 — Kraftstoff-Leitstand lu / non lu", () => {
  beforeEach(() => { lf = null; });
  it("lecture en échec sans données : fehler, pas gelesen", () => {
    antwort = { isError: true, isSuccess: false, isLoading: false, data: undefined, refetch: () => Promise.resolve() };
    const lt = useLeitstand();
    expect(lt.fehler).toBe(true); expect(lt.gelesen).toBe(false); expect(lt.anfragen).toEqual([]);
    expect(typeof lt.erneut).toBe("function");
  });
  it("sGet tombé (leseFehler) sans anfragen : fehler", () => {
    lf = { key: "state:fuelreq" };
    antwort = { isError: false, isSuccess: true, isLoading: false, data: { anfragen: [] }, refetch: () => Promise.resolve() };
    const lt = useLeitstand();
    expect(lt.fehler).toBe(true); expect(lt.gelesen).toBe(false);
  });
  it("lu : gelesen, pas fehler", () => {
    antwort = { isError: false, isSuccess: true, isLoading: false, data: { anfragen: [] }, refetch: () => Promise.resolve() };
    const lt = useLeitstand();
    expect(lt.fehler).toBe(false); expect(lt.gelesen).toBe(true);
  });
  it("en chargement : ni fehler ni gelesen", () => {
    antwort = { isError: false, isSuccess: false, isLoading: true, data: undefined, refetch: () => Promise.resolve() };
    const lt = useLeitstand();
    expect(lt.fehler).toBe(false); expect(lt.gelesen).toBe(false); expect(lt.laedt).toBe(true);
  });
  it("Leitstand : « — » au lieu du chiffre et de « Alles erledigt », LeseFehlerHinweis sur fehler", () => {
    const src = lies("../components/KraftstoffLeitstand.jsx");
    expect(src).toMatch(/satz=\{lt\.gelesen === false \? "—" : leitstandKopfSatz\(/);
    expect(src).toMatch(/kennzahl=\{\{ wert: lt\.gelesen === false \? "—" :/);
    expect(src).toMatch(/\{lt\.fehler && <LeseFehlerHinweis fehler onErneut=\{lt\.erneut\} \/>\}/);
  });
});
