// N4 (13.12) · app-B MOYEN — UnterkunftWaechter.jsx:133-135 · pruefung.js:258,278-296 : tant que les
// Fahrgemeinschaften (et leurs Vorschläge) ne sont pas lues, le veilleur n'inscrit, ne retire, ne sonne
// et ne balaie RIEN. Avant : `(qFg.isSuccess && qFg.data) || []` → « pas de covoiturage » inventé, puis écritures.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { hakenReact, haken } from "./_haken.js";
vi.mock("react", async (orig) => hakenReact(await orig()));
const Q = {};   // état de chaque lecture, par clé
vi.mock("@tanstack/react-query", async (orig) => ({ ...(await orig()),
  useQuery: ({ queryKey, select }) => { const z = Q[JSON.stringify(queryKey)] || { isSuccess: true, data: [] };
    return { ...z, data: select && z.isSuccess ? select(z.data) : z.data }; },
  useQueryClient: () => ({ setQueryData: () => {}, invalidateQueries: () => {} }) }));
const ruf = { an: [], weg: [], glocke: [], auf: [] };
vi.mock("../../modules/unterkunft/repository.js", async (orig) => { const m = await orig(); return { ...m,
  unterkunftEntscheidungRepository: { ...m.unterkunftEntscheidungRepository, kandidatHinzufuegen: async (k) => ruf.an.push(k),
    kandidatEntfernen: async (e) => ruf.weg.push(e), beides: async () => ({}) } }; });
vi.mock("../../modules/notifications/repository.js", () => ({ notificationsRepository: {
  sendeAlle: async (l) => ruf.glocke.push(...l), raeumeAuf: async (x) => ruf.auf.push(x), sende: async () => ({}) } }));
vi.mock("../../modules/notifications/waechterUhr.js", async (orig) => ({ ...(await orig()), waechterUhrLesen: async () => null, serverFuehrt: () => true }));
vi.mock("../../lib/torwache.js", async (orig) => ({ ...(await orig()), torWache: () => ({ still: () => null }) }));
vi.mock("../../modules/fuhrpark/hooks.js", async (orig) => ({ ...(await orig()), useVerbrauchEinstellungen: () => ({}) }));
// La décision du tour est figée (anlegen + entfernen + un candidat auto ouvert) ; les PRÉMISSES restent les vraies.
vi.mock("../../modules/unterkunft/pruefung.js", async (orig) => { const m = await orig(); return { ...m,
  pruefungLauf: (q) => ({ am: "x", praemissen: m.praemissenLesen({ ...q }), faelle: [], uebergangen: [], bericht: [],
    anlegen: [{ mitarbeiterName: "Ana Muster", baustelle: "B1", tage: ["2026-12-14"], quelle: "automatisch" }],
    entfernen: [{ id: "k-alt", grund: "Nicht mehr im Plan" }] }) }; });
const { default: Waechter } = await import("../../modules/unterkunft/components/UnterkunftWaechter.jsx");
const { praemissenLesen, fgGelesen } = await import("../../modules/unterkunft/pruefung.js");
const FG = JSON.stringify(["fahrgemeinschaft", "bestaetigt"]), FGV = JSON.stringify(["fahrgemeinschaft", "vorschlaege"]);
const KAND = JSON.stringify(["unterkunft", "entscheidung-roh"]);
const lauf = async () => { const h = haken(() => Waechter({ aktiv: true, weeks: [], mitarbeiter: [], baustellenAdr: {} })); await h.ruhe(); };

describe("veilleur Unterkunft · Fahrgemeinschaften non lues = rien", () => {
  beforeEach(() => { for (const k of Object.keys(Q)) delete Q[k]; for (const k of Object.keys(ruf)) ruf[k] = [];
    Q[JSON.stringify(["unterkunft", "entscheidung-regeln"])] = { isSuccess: true, data: {} }; });
  it("prémisse : `null` → fehlt « fahrgemeinschaften » / « fg-vorschlaege » ; absente → aucune prétention", () => {
    const p = praemissenLesen({ weeks: [], regeln: {}, fahrgemeinschaften: null, fgVorschlaege: null });
    expect(p.fehlt).toEqual(expect.arrayContaining(["fahrgemeinschaften", "fg-vorschlaege"]));
    expect(fgGelesen(p)).toBe(false);
    expect(fgGelesen(praemissenLesen({ weeks: [], regeln: {}, fahrgemeinschaften: [], fgVorschlaege: [] }))).toBe(true);
    expect(praemissenLesen({ weeks: [], regeln: {} }).fehlt).not.toContain("fahrgemeinschaften");
  });
  it("lecture des Fahrgemeinschaften en erreur : ni inscription, ni retrait, ni cloche, ni balayage", async () => {
    Q[FG] = { isSuccess: false, isError: true, data: undefined };
    await lauf();
    expect(ruf).toEqual({ an: [], weg: [], glocke: [], auf: [] });
  });
  it("Vorschläge encore en chargement : rien non plus", async () => {
    Q[FGV] = { isSuccess: false, isPending: true, data: undefined };
    await lauf();
    expect(ruf).toEqual({ an: [], weg: [], glocke: [], auf: [] });
  });
  it("tout lu : le veilleur inscrit et retire (le banc n'est pas vide)", async () => {
    await lauf();
    expect(ruf.an.length).toBe(1);
    expect(ruf.weg.length).toBe(1);
    expect(ruf.auf.length).toBeGreaterThan(0);
  });
});
