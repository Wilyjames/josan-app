// 09.11.2026 · KOMM-12 — le propriétaire : « ceux qui sont planifiés, on doit pouvoir cliquer sur leur nom et ça mène à un chat dans Team ;
// et dans Team, le Baustelle du jour doit être mis en exergue ».
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { planChatZiel } from "../planChatZiel.js";
import { baustelleKonvId } from "../../chat/logic.js";

const lies = (r) => readFileSync(fileURLToPath(new URL(r, import.meta.url)), "utf8");

describe("KOMM-12 · Plan → nom → chat privé dans Team", () => {
  it("planChatZiel : la Schicht porte l'id du fil Baustelle (même chemin que « Privat schreiben »), sinon null", () => {
    const z = planChatZiel({ tag: "09.11.-15.11.26" }, { block: 2, baustelle: "BS-014" }, " MA-14 ");
    expect(z).toEqual({ direkt: { partner: "MA-14", schicht: { id: baustelleKonvId("09.11.-15.11.26", 2), baustelle: "BS-014", weekTag: "09.11.-15.11.26", block: 2 } } });
    expect(planChatZiel({ tag: "x" }, { block: 0 }, "MA-1").direkt.schicht.block).toBe(0);
    expect(planChatZiel(null, { block: 1 }, "MA-1")).toBe(null);
    expect(planChatZiel({ tag: "x" }, { block: 1 }, "")).toBe(null);
    expect(planChatZiel({ tag: "x" }, { block: null }, "MA-1")).toBe(null);
  });
  it("Plan : chaque collègue planifié est un bouton vers son chat (jamais « Du », muet en Nur-Ansicht) ; le Chat du Sakra aussi", () => {
    const s = lies("../../maDesign2/plan/Plan.jsx");
    expect(s).toContain('<TeamPerson key={p.name} an={!!k.onChat && !nurLesen} onClick={() => k.onChat(e, planChatZiel(week, e, p.name))} name={p.name}>');
    expect(s).toContain('if (!an) return <div className="mx-tm">{children}</div>;');
    expect(s).toContain('data-anker="ma-plan-team-chat"');
    expect(s).toContain("k.onChat(e, planChatZiel(week, e, sak.name))");
    expect(s).toContain('<div className="mx-tm"><span className="mx-av sm mx-q-ich">');   // « Du » reste une ligne
  });
  it("Team : venu du Plan, le chat privé s'ouvre une fois (et pas le chantier d'office)", () => {
    const s = lies("../TeamMaB1.jsx");
    expect(s).toContain("const standardOffen = useRef(!!(startAbteilung && startAbteilung.direkt));");
    expect(s).toContain("useEffect(() => { const d = startDirekt.current; if (!d) return; startDirekt.current = null; oeffneDirekt(d.schicht, d.partner); }, [oeffneDirekt]);");
  });
  it("Team : la ligne du chantier du jour porte data-heute et « Heute », stylée (voile ≤ 14 %)", () => {
    const s = lies("../TeamChats.jsx");
    expect(s).toContain('data-heute={heute ? "" : undefined}');
    expect(s).toContain('heute={istHeute(r, held)}');
    expect(s).toMatch(/!held\.keinEinsatz && r\.art === "bau"/);
    const css = lies("../../../lib/komm12-ma-premium.css");
    const regel = css.match(/\.mx-trow\[data-heute\]\{[^}]*\}/);
    expect(regel).toBeTruthy();
    const voile = regel[0].match(/background-image:[^;]*/)[0];   // le voile (le halo et le trait sont à part)
    const prozente = [...voile.matchAll(/(\d+)%,transparent/g)].map((m) => +m[1]);
    expect(prozente.length).toBe(3);
    expect(Math.max(...prozente)).toBeLessThanOrEqual(14);
    expect(regel[0]).toMatch(/12%,transparent\) 0%/);
    expect(css).toMatch(/\.mx-team-heute\{/);
    expect(css).not.toMatch(/!important/);
  });
});
