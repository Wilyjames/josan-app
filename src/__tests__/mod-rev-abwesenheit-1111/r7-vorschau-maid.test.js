// REVUE 1111 · (TRANCHÉ) — la carte « Rest vorher → nachher » lit le compte du
// Mitarbeiter que la réservation débitera (`maVonAntrag` : maId d'abord, le nom
// sinon). Deux homonymes : la carte montrait le compte du premier trouvé.
import { describe, it, expect, vi } from "vitest";
// N4 (13.12) : `state:buero` part de `null` (pas encore lu) ; ce banc simule « lu, vide » — le 1er useState (buero) vaut [].
let n4Etat = 0;
vi.mock("react", async (orig) => ({ ...(await orig()), useState: (v) => [n4Etat++ === 0 && v === null ? [] : v, () => {}], useEffect: () => {}, useCallback: (f) => f }));
vi.mock("../../modules/verwaltung/hooks.js", () => ({ useVerwaltung: () => ({ laedt: false, schulungen: [],
  urlaubKonto: { m1: { jahr: 2026, anspruch: 30, genommen: 0, uebertrag: 0 }, m2: { jahr: 2026, anspruch: 20, genommen: 0, uebertrag: 0 } } }) }));
import { useUrlaubVorschau as vorschauHaken } from "../../modules/abwesenheit/useUrlaubVorschau.js";
import { maVonAntrag } from "../../modules/abwesenheit/wirkung.js";

const SD = { mitarbeiter: [{ id: "m1", name: "Kim Bank" }, { id: "m2", name: "Kim Bank" }] };
const vorschau = vorschauHaken({ stammdaten: SD, weeks: [] }, []);
const antrag = (extra) => ({ id: "u", typ: "urlaub", art: "Urlaub", name: "Kim Bank", status: "eingereicht", von: "2026-11-16", bis: "2026-11-16", ...extra });

describe("Vorschau · le même Mitarbeiter que la réservation", () => {
  it("Antrag à maId m2 → la carte lit le compte de m2 (20 jours), comme maVonAntrag", () => {
    expect(maVonAntrag(antrag({ maId: "m2" }), SD).id).toBe("m2");
    expect(vorschau(antrag({ maId: "m2" })).vorher).toBe(20);
  });
  it("Antrag sans maId → le nom, comme avant", () => {
    expect(vorschau(antrag({})).vorher).toBe(30);
  });
});
