// ============================================================
//  REVUE diagnose-demo (11.11.2026) · second tour — F05 et décisions
//  E1-E3 / rôle, bancs de COMPORTEMENT sur les aides pures de l'écran
//  (diagnose/sicherungHilfen.js) et ce que DiagnoseView en fait.
//  Mondes inventés.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import {
  speicherMitWarnung, abbruchQuittieren, dateiFehlerMelden, DATEI_UNLESBAR,
  fotoZeit, geraetZusatz,
} from "../../modules/diagnose/sicherungHilfen.js";

const VUE = readFileSync(new URL("../../modules/diagnose/components/DiagnoseView.jsx", import.meta.url), "utf8");

describe("F05-1 · le Speicher se calcule sur la photo du stockage, pas sur une relecture", () => {
  it("compte la photo donnée et élève à warn sur une alerte mémoire du journal", () => {
    const snap = { "state:a": "x".repeat(10), "diag:errors": "[]" };
    const ohne = speicherMitWarnung(snap, []);
    expect(ohne.eintraege).toBe(2);
    expect(ohne.stufe).toBe("ok");
    expect(speicherMitWarnung(snap, [{ kategorie: "speicher" }]).stufe).toBe("warn");
  });
  it("l'écran le prend sur `schnappschuss` (relu au seul « neu prüfen »), plus sur speicherSnapshot()", () => {
    const i = VUE.indexOf("const speicher = useMemo(");
    const bloc = VUE.slice(i, VUE.indexOf("}, [", i) + 40);
    expect(bloc).toContain("speicherMitWarnung(schnappschuss, fehler)");
    expect(bloc).not.toContain("speicherSnapshot()");
    expect(bloc).toContain("[schnappschuss, fehler]");
  });
});

describe("F05-2 · « Zur Kenntnis genommen » dit son échec", () => {
  it("échec → le bandeau reste et le motif est dit", async () => {
    const fertig = vi.fn(); const melden = vi.fn();
    const r = await abbruchQuittieren(() => Promise.reject(new Error("Quota")), { fertig, melden });
    expect(r).toBe(false);
    expect(fertig).not.toHaveBeenCalled();
    expect(melden).toHaveBeenCalledWith(expect.stringContaining("Quota"));
  });
  it("réussite → le bandeau part, rien n'est dit", async () => {
    const fertig = vi.fn(); const melden = vi.fn();
    expect(await abbruchQuittieren(async () => true, { fertig, melden })).toBe(true);
    expect(fertig).toHaveBeenCalledTimes(1);
    expect(melden).not.toHaveBeenCalled();
  });
  it("l'écran passe par elle", () => {
    expect(VUE).toContain("abbruchQuittieren(wiederherstellungAbbruchQuittieren,");
  });
});

describe("F05-3 / E3 · un fichier de sauvegarde illisible le dit", () => {
  it("onerror et onabort du lecteur disent DATEI_UNLESBAR", () => {
    const leser = {}; const melden = vi.fn();
    dateiFehlerMelden(leser, melden);
    leser.onerror(); leser.onabort();
    expect(melden).toHaveBeenCalledTimes(2);
    expect(melden).toHaveBeenCalledWith(DATEI_UNLESBAR);
  });
  it("l'écran l'attache au FileReader de la restauration", () => {
    expect(VUE).toMatch(/const reader = new FileReader\(\); dateiFehlerMelden\(reader,/);
  });
});

describe("E1 · les dates des photos : fuseau de Berlin, jamais « Invalid Date »", () => {
  it("23:30 UTC le 15.01 est le 16.01 à Berlin ; une date abîmée rend « ? »", () => {
    const t = fotoZeit("2026-01-15T23:30:00Z");
    expect(t).toMatch(/16/);
    expect(t).toMatch(/00:30/);
    expect(fotoZeit("kaputt")).toBe("?");
    expect(fotoZeit(null)).toBe("?");
  });
  it("les quatre boîtes de restauration passent par fotoZeit", () => {
    expect(VUE).not.toMatch(/new Date\([^)]*erstelltAm\)\.toLocaleString\(\)/);
    expect((VUE.match(/fotoZeit\([a-zA-Z.]*erstelltAm\)/g) || []).length).toBe(4);
  });
});

describe("E2 · les contrôles qui ne lisent que l'appareil le disent", () => {
  it("demo_in_prod, schluessel, legacy : « nur auf diesem Gerät » hors démo", () => {
    for (const p of ["demo_in_prod", "schluessel", "legacy"]) expect(geraetZusatz(p, false)).toBe("nur auf diesem Gerät");
    expect(geraetZusatz("sync", false)).toBe("");
    expect(geraetZusatz("schluessel", true)).toBe("");
  });
  it("la liste des contrôles de l'écran porte le mot", () => {
    expect(VUE).toContain("geraetZusatz(b.pruefung, DEMO)");
  });
});

describe("Rôle · les trois gestes lourds passent le rôle de la session, plus « master » en dur", () => {
  it("globalDemoAktivieren / Deaktivieren / werksReset reçoivent props.drole", () => {
    expect(VUE).toContain("globalDemoDeaktivieren(wer, props.drole)");
    expect(VUE).toContain("globalDemoAktivieren(wer, props.drole)");
    expect(VUE).toContain('werksReset(adminName() || "Administrator", props.drole, a.text)');
    expect(VUE).not.toMatch(/(globalDemo\w+|werksReset)\([^)]*"master"/);
  });
});
