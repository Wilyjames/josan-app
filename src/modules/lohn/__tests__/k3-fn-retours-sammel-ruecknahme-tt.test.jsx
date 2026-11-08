// K3/fn-retours tour 3 (b) — les textes d'erreur de l'écran passent par tt().
// `tt` est l'identité (allemand seul) : on le remplace par un marqueur « §… » pour VOIR
// quel texte le traverse. Un texte qui arrive au toast sans « § » n'est pas passé par tt().
import { describe, it, expect, beforeEach, vi } from "vitest";
const H = vi.hoisted(() => ({ an: true, antworten: [], toasts: [], spy: null }));
vi.mock("react", async (orig) => ({ ...(await orig()), useState: (v) => [v, () => {}] }));
vi.mock("../../../i18n.js", async (orig) => ({ ...(await orig()), tt: (s) => "§" + s }));
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: () => H.an }));
vi.mock("../../../lib/frage.js", () => ({ frage: async () => H.antworten.shift() }));
vi.mock("../sammelfreigabe.js", async (orig) => {
  const echt = await orig();
  return { ...echt, lohnSammelRepository: { sammelZuruecknehmen: (a) => H.spy(a) } };
});
import SammelRuecknahmeKnopf from "../components/SammelRuecknahmeKnopf.jsx";

const baum = () => SammelRuecknahmeKnopf({ monat: "2026-09", zeilen: [{ name: "RN-MA 01" }], darf: true, drole: "lohn",
  maIdVon: () => "ma-rn-1", freigaben: { "2026-09|ma-rn-1": { status: "freigegeben" } },
  toast: (t, a) => H.toasts.push([t, a]) });
beforeEach(() => { H.toasts = []; H.antworten = [true, { ok: true, text: "g" }]; });

describe("(b) tt() sur les textes d'erreur", () => {
  it("l'erreur levée par la porte passe par tt()", async () => {
    H.spy = async () => { throw new Error("Rolle fehlt"); };
    await baum().props.children.props.onClick();
    expect(H.toasts[0][0]).toBe("§Rolle fehlt");
  });
  it("le grund d'un homme sauté passe par tt()", async () => {
    H.spy = async () => ({ aus: false, monat: "2026-09", zurueckgenommen: [],
      uebersprungen: [{ name: "RN-MA 01", mitarbeiterId: "ma-rn-1", grund: "Monat zu" }] });
    await baum().props.children.props.onClick();
    expect(H.toasts[0][0]).toContain("— §Monat zu");
  });
});
