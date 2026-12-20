// ============================================================
//  TAGESBERICHT · M9 — couture konzept-a × c2c4 : la ligne d'appel de TERMINREF-PATCH.md dans ZielgespraechTermin.jsx.
//  MONDE INVENTÉ (ids neutres). Moteur miniHooks du dépôt (sans navigateur).
//   ① Termin envoyé (ok) : terminRefSchreiben(g, r.id) UNE fois, PUIS zielgespraechNeuLaden, puis le message d'hier ;
//   ② envoi refusé : ni terminRefSchreiben ni relecture, le message d'erreur d'hier ;
//   ③ source : la ligne posée mot pour mot comme dans le patch ; App.jsx n'est pas touché par cette couture.
//  La clé AUS de terminRefSchreiben (aucun appel) est jugée par terminref.test.js.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const Z = vi.hoisted(() => ({ ordre: [], antwort: null }));
vi.mock("../zielgespraechTermin.js", async (original) => ({
  ...(await original()),
  terminVorschlagen: vi.fn(async () => { Z.ordre.push("vorschlagen"); return Z.antwort; }),
}));
vi.mock("../zielgespraechRepository.js", async (original) => {
  const m = await original();
  return { ...m, zielgespraechRepository: { ...m.zielgespraechRepository, terminRefSchreiben: vi.fn(async (g, id) => { Z.ordre.push("ref:" + g.id + ":" + id); return null; }) } };
});
vi.mock("../zielgespraechHooks.js", async (original) => ({ ...(await original()), zielgespraechNeuLaden: vi.fn(() => { Z.ordre.push("neuLaden"); }) }));

const G = { id: "zg-1", version: 3, status: "geplant", profil_id: "p-b", datum: "2026-12-03", eigen_gf: true };

describe("M9 · termin_ref branché dans « Termin senden »", async () => {
  vi.resetModules();
  const { miniReact, rendern, text, zuruecksetzen } = await import("../../anforderungen/__tests__/miniHooks.js");
  vi.doMock("react", async () => miniReact(await vi.importActual("react")));
  const R = await import("react");
  const { default: ZielgespraechTermin } = await import("../components/ZielgespraechTermin.jsx");
  const { zielgespraechRepository } = await import("../zielgespraechRepository.js");
  const { zielgespraechNeuLaden } = await import("../zielgespraechHooks.js");

  const alle = (b, pred) => { const r = []; const geh = (n) => { if (Array.isArray(n)) return n.forEach(geh); if (!n || typeof n !== "object") return; if (pred(n)) r.push(n); (n.kinder || []).forEach(geh); }; geh(b); return r; };
  const knopf = (b, t) => { const k = alle(b, (n) => n.type === "button" && text(n) === t); expect(k.length, t).toBe(1); return k[0]; };
  const senden = async () => {
    const e = <ZielgespraechTermin g={G} heute="2026-11-26" />;
    let b = await rendern(e, R);
    knopf(b, "Termin vorschlagen").props.onClick(); b = await rendern(e, R, 1);
    await knopf(b, "Termin senden").props.onClick();
    return rendern(e, R, 1);
  };
  beforeEach(() => { zuruecksetzen(); Z.ordre = []; vi.clearAllMocks(); });

  it("① ok : terminRefSchreiben(g, r.id) une fois, puis la relecture, puis « Termin im Chat vorgeschlagen »", async () => {
    Z.antwort = { ok: true, id: "t-77" };
    const b = await senden();
    expect(zielgespraechRepository.terminRefSchreiben).toHaveBeenCalledTimes(1);
    expect(zielgespraechRepository.terminRefSchreiben).toHaveBeenCalledWith(G, "t-77");
    expect(zielgespraechNeuLaden).toHaveBeenCalledTimes(1);
    expect(Z.ordre).toEqual(["vorschlagen", "ref:zg-1:t-77", "neuLaden"]);
    expect(text(b)).toContain("Termin im Chat vorgeschlagen");
  });
  it("② refus : ni référence ni relecture, le message d'erreur d'hier", async () => {
    Z.antwort = { fehler: "Kein gemeinsamer Chat-Faden" };
    const b = await senden();
    expect(zielgespraechRepository.terminRefSchreiben).not.toHaveBeenCalled();
    expect(zielgespraechNeuLaden).not.toHaveBeenCalled();
    expect(text(b)).toContain("Kein gemeinsamer Chat-Faden");
  });
  it("③ source : la ligne du patch mot pour mot", () => {
    const src = readFileSync(fileURLToPath(new URL("../components/ZielgespraechTermin.jsx", import.meta.url)), "utf8");
    expect(src).toContain('import { zielgespraechRepository } from "../zielgespraechRepository.js";\nimport { zielgespraechNeuLaden } from "../zielgespraechHooks.js";');
    // M3 dispo-verw-fix-1208 (08.12, constat 22) : la ligne devient un bloc — même appel, même ordre (vorschlagen → terminRef → neu laden),
    // et l'inscription au Gespräch est désormais VÉRIFIÉE avant de dire « vorgeschlagen » ; une exception se dit (try/finally).
    expect(src).toContain('      if (r && r.ok) {\n        let ref = null;\n        try { ref = await zielgespraechRepository.terminRefSchreiben(g, r.id); } catch { ref = { fehler: true }; }\n        zielgespraechNeuLaden(); setOffen(false); setId(terminId());');
    expect(src).toContain('} catch { setM({ text: tt("Termin nicht gesendet"), fehler: true }); } finally { setLaeuft(false); }');
    expect(src.match(/terminRefSchreiben\(/g)).toHaveLength(1);
  });
});
