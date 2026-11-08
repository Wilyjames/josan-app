// 08.11.2026 · LAUF 4 · B2 — remarques de C.aud-droits sur le groupe en viewAs (Nur-Ansicht).
// (1) team_gruppe_lesen juge sur auth.uid : en Nur-Ansicht il rendrait le groupe du compte RÉEL.
//     Le sous-écran ne s'ouvre donc pas, et AUCUN appel ne part. (2) Pas de bouton de confirmation.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import MaTeamUnterSchirm from "../MaTeamUnterSchirm.jsx";
import TeamGruppe from "../TeamGruppe.jsx";
import { ladeGruppe, NICHT_IN_ANSICHT } from "../useMaGruppe.js";
import { maGruppeAnsicht } from "../maGruppeAnsicht.js";
import { SEED_GRUPPE_LESEN } from "../seedPalette.maTeamB2.js";

const spion = () => { const rufe = []; return { rufe, lesen: async (id) => { rufe.push(id); return SEED_GRUPPE_LESEN; }, bestaetigen: async () => {} }; };

describe("groupe en Nur-Ansicht", () => {
  it("aucun appel à team_gruppe_lesen en Nur-Ansicht ; hors Nur-Ansicht, un appel", async () => {
    const s = spion();
    expect(ladeGruppe({ server: s, gruppeId: "g-unt", nurLesen: true })).toBe(null);
    expect(s.rufe).toEqual([]);
    await ladeGruppe({ server: s, gruppeId: "g-unt", nurLesen: false });
    expect(s.rufe).toEqual(["g-unt"]);
  });

  it("le sous-écran ne s'ouvre pas : il montre le motif, sans aucune donnée du groupe", () => {
    const s = spion();
    const h = renderToStaticMarkup(<MaTeamUnterSchirm art="gruppe" id="g-unt" nurLesen server={s} />);
    expect(h).toContain(NICHT_IN_ANSICHT);
    expect(h).not.toContain("Unterweisung Gleisbereich");
    expect(s.rufe).toEqual([]);
  });

  it("TeamGruppe en nurLesen ne monte pas « Gelesen & verstanden »", () => {
    const a = maGruppeAnsicht(SEED_GRUPPE_LESEN, { jetzt: "2026-11-08T06:42:00Z" });
    expect(renderToStaticMarkup(<TeamGruppe ansicht={a} />)).toContain('data-a="w-todo"');
    expect(renderToStaticMarkup(<TeamGruppe ansicht={a} nurLesen />)).not.toContain('data-a="w-todo"');
  });
});
