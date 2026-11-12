// ============================================================
//  AUDIT MÉTIER ba-16 (12.11.2026) — FAUTE-MA-03, banc ROUGE, aucun correctif.
//  Interrupteur abwesenheit:selbstrueckzug ALLUMÉ. La liste « Meine Anträge » du MA
//  (App.jsx:21477) montre aussi ses demandes d'entretien (typ « gespraech », même
//  magasin state:antraege). Le bouton « ↩ Antrag zurückziehen » y apparaît, et la
//  question posée dit « Urlaub » : le MA croit retirer un congé.
//  Magasin en mémoire, mock de react/frage comme k3-fn-retours. Noms inventés.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo, sSet } from "../../lib/storage.js";
import { setActiveLang } from "../../i18n.js";
import { ABWESENHEIT_KEY } from "../../modules/abwesenheit/repository.js";

const H = vi.hoisted(() => ({ gefragt: [], antworten: [] }));
vi.mock("react", async (orig) => ({ ...(await orig()), useState: (v) => [v, () => {}] }));
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => d === "abwesenheit:selbstrueckzug" }));
vi.mock("../../lib/frage.js", () => ({ frage: async (o) => { H.gefragt.push(o); return H.antworten.shift(); } }));
import MaAntragZurueckziehen from "../../modules/abwesenheit/components/MaAntragZurueckziehen.jsx";

const ICH = "P-Audit-Anna";
const gespraech = { id: "g-1", typ: "gespraech", name: ICH, status: "eingereicht", von: "2026-12-01" };
beforeEach(async () => {
  setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; setActiveLang("de");
  H.gefragt = []; H.antworten = [false];
  await sSet(ABWESENHEIT_KEY, [gespraech]);
});

describe("FAUTE-MA-03 · le retrait d'une demande d'entretien ne doit pas parler de « Urlaub »", () => {
  it("la question de confirmation nomme le bon type (aujourd'hui : « Urlaub · 01.12.2026→… »)", async () => {
    const el = MaAntragZurueckziehen({ antrag: gespraech, name: ICH, toast: () => {} });
    expect(el).not.toBeNull();
    await el.props.onClick();
    expect(H.gefragt[0].text).not.toMatch(/^Urlaub/);
  });
});
