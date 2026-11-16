// ma-v22-k6 — Nur-Ansicht (viewAs) : le héros ne lit JAMAIS au nom du compte connecté.
// `fuerDich` (team_fuer_dich_lesen) et `uebersicht` (check-ins) lisent auth.uid(), pas le MA regardé :
// sous nurLesen le héros ne se monte pas (modèle k5 d48e0813a8) — ni lecture, ni « Ich bin da ».
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const fuerDich = vi.fn(async () => []);
const uebersicht = vi.fn(async () => ({ antraege: [], checkins: [] }));
vi.mock("../../anforderungen/index.js", () => ({ anforderungenRepository: { fuerDich } }));
vi.mock("../../antraege/repository.js", async (orig) => {
  const m = await orig();
  return { ...m, sonstigeAntraegeRepository: { ...m.sonstigeAntraegeRepository, uebersicht } };
});

const { MaTeamHeld } = await import("../components/MaTeamHeld.jsx");
const heute = new Date();
const S = [{ id: "s1", weekTag: "2026-W45", block: 0, tag: 0, datum: new Date(heute.getFullYear(), heute.getMonth(), heute.getDate()), baustelle: "BS-014 Nordring", uhrzeit: "07:00-15:00" }];
const props = { alleSchichten: S, me: { id: "ma-x", name: "Testa Muster" }, tt: (s) => s };

describe("ma-v22-k6 · Nur-Ansicht (viewAs)", () => {
  it("sous nurLesen : rien n'est rendu (ni héros, ni « Ich bin da »)", () => {
    const html = renderToStaticMarkup(<MaTeamHeld {...props} nurLesen />);
    expect(html).toBe("");
  });
  it("sous nurLesen : aucune lecture au nom du compte connecté (sources montées = aucune)", async () => {
    const { readFileSync } = await import("node:fs");
    const src = readFileSync(new URL("../components/MaTeamHeld.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/if \(props\.nurLesen\) return null;/);
    expect(src).toMatch(/MaTeamHeldInnen \{\.\.\.props\}/);
  });
  it("hors Nur-Ansicht, le héros se rend (contre-preuve : la garde ne masque pas tout)", () => {
    const html = renderToStaticMarkup(<MaTeamHeld {...props} nurLesen={false} />);
    expect(html).toContain("ma-team.held");
  });
});
