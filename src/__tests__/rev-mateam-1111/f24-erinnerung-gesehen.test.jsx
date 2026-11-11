// rev-mateam (F24, revue anforderungen) : une Anforderung « Erinnerung » n'avait aucun geste dans Team › Für dich — le tap ne
// faisait rien et elle finissait « überfällig ». Elle porte maintenant « Gesehen » : team_anforderung_antworten(id, {}) (260100),
// une seule fois au double tap, toast « Gesehen gemeldet », relecture ; jamais en Nur-Ansicht ; pas pour les autres types.
import { describe, it, expect, vi } from "vitest";

// React minimal pour UN rendu : les hooks rendent leur état de départ, un ref vit le temps du test (pas de DOM ici).
vi.mock("react", async (orig) => {
  const R = await orig();
  return { ...R, useState: (i) => [typeof i === "function" ? i() : i, () => {}], useRef: (i) => ({ current: i }),
    useEffect: () => {}, useCallback: (f) => f, useMemo: (f) => f() };
});
const { default: TeamFuerDich } = await import("../../modules/maTeamB1/TeamFuerDich.jsx");
const { useTeamFuerDich, fuerDichStand } = await import("../../modules/maTeamB1/useTeamFuerDich.js");

const ok = (value) => ({ status: "fulfilled", value });
const F = { gruppe: "spaeter", etikett: "morgen" };
const daten = fuerDichStand([ok({ offen: [
  { id: "e1", typ: "erinnerung", titel: "Erinnerung", details: { text: "Helm mitbringen" }, faelligkeit: F },
  { id: "c1", typ: "checkliste", titel: "Checkliste", details: { punkte: ["A"] }, faelligkeit: F }] }), ok(null), ok(null)], "m1", true);

const alle = (el, out = []) => {
  if (!el || typeof el !== "object") return out;
  if (Array.isArray(el)) { el.forEach((x) => alle(x, out)); return out; }
  out.push(el); alle(el.props && el.props.children, out); return out;
};
const knoepfe = (props) => alle(TeamFuerDich({ daten, ...props })).filter((e) => e.props && e.props["data-anker"] === "ma-team-b1.gesehen");

describe("rev-mateam F24 · Erinnerung → « Gesehen »", () => {
  it("le bouton existe pour l'Erinnerung seule, et le tap appelle onGesehen avec la carte", () => {
    const onGesehen = vi.fn();
    const k = knoepfe({ onGesehen });
    expect(k).toHaveLength(1);
    expect(k[0].props["data-v"]).toBe("e1");
    k[0].props.onClick();
    expect(onGesehen).toHaveBeenCalledWith(expect.objectContaining({ id: "e1", typ: "erinnerung" }));
  });
  it("Nur-Ansicht ou sans geste branché : aucun bouton ; pendant l'envoi : désactivé", () => {
    expect(knoepfe({ onGesehen: () => {}, nurLesen: true })).toHaveLength(0);
    expect(knoepfe({})).toHaveLength(0);
    expect(knoepfe({ onGesehen: () => {}, sendet: { e1: true } })[0].props.disabled).toBe(true);
  });
  it("le geste : UNE réponse vide au double tap, puis le toast", async () => {
    let fertig; const antworten = vi.fn(() => new Promise((r) => { fertig = r; }));
    const toast = vi.fn();
    const fd = useTeamFuerDich({ me: { id: "m1" }, toast, schreiber: { anforderung: { antworten }, tausch: {}, antraege: {} } });
    const a = fd.gesehen({ id: "e1" }); const b = fd.gesehen({ id: "e1" });
    expect(antworten).toHaveBeenCalledTimes(1);
    expect(antworten).toHaveBeenCalledWith("e1", {});
    fertig(); await a; await b;
    expect(toast).toHaveBeenCalledWith("Gesehen gemeldet");
  });
  it("Nur-Ansicht : aucun appel", async () => {
    const antworten = vi.fn();
    const fd = useTeamFuerDich({ me: { id: "m1" }, nurLesen: true, schreiber: { anforderung: { antworten }, tausch: {}, antraege: {} } });
    await fd.gesehen({ id: "e1" });
    expect(antworten).not.toHaveBeenCalled();
  });
});
