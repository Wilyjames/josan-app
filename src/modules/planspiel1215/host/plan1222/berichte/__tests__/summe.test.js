// C2-PLAN-QUELLEN 1222 — R53 (fix:planspiel_tagesberichte_1222) : 43 von 176, le retard séparé d'aujourd'hui. Données inventées.
import { describe, expect, it } from "vitest";
import { tagesberichteDazu, tagesberichteSatz, tagesberichteSumme } from "../summe.js";
import { hinweiseImHaus } from "../../innen/haus.js";

const tage = (n) => Array.from({ length: n }, (_, i) => `2026-11-${String((i % 28) + 1).padStart(2, "0")}`);
const TB = { heute: "2026-12-22", von: "2026-11-23", bis: "2026-12-27", personen: [
  { profil_id: "a", soll: 88, erfasst: 20, offen: [...tage(67), "2026-12-22"] }, { profil_id: "b", soll: 88, erfasst: 23, offen: [...tage(63), "2026-12-21", "2026-12-22"] }] };
const an = () => true, rechte = ["berichte"];

describe("R53", () => {
  it("43 von 176 : 24 %, 133 ouverts = 131 en retard + 2 aujourd'hui", () => {
    expect(tagesberichteSumme(TB)).toMatchObject({ soll: 176, erfasst: 43, offen: 133, ueberfaellig: 131, heuteOffen: 2, quote: 24 });
    expect(tagesberichteSatz(TB)).toBe("Tagesberichte vom 23.11.2026 bis 22.12.2026: 43 von 176 Tagen eingetragen (24 %), 131 überfällig, 2 heute noch offen, noch nicht fällig.");
  });
  it("jamais un total partiel ni un faux 0", () => {
    expect(tagesberichteSatz(null)).toBeNull(); expect(tagesberichteSatz({ fehler: "403" })).toBeNull();
    expect(tagesberichteSatz({ ...TB, personen: [...TB.personen, { profil_id: "c", soll: null, erfasst: 1, offen: [] }] })).toBeNull();
    expect(tagesberichteSatz({ ...TB, personen: [] })).toMatch(/niemand muss einen Tag eintragen\.$/);
  });
  it("AUS, autre lieu, sans droit, non lu : le même objet", () => {
    const m = { quellenTexte: [] }, q = { tbStand: TB };
    expect(tagesberichteDazu("berichte", m, q, { an: () => false, rechte })).toBe(m); expect(tagesberichteDazu("qm", m, q, { an, rechte })).toBe(m);
    expect(tagesberichteDazu("berichte", m, q, { an, rechte: ["ln"] })).toBe(m); expect(tagesberichteDazu("berichte", m, {}, { an, rechte })).toBe(m);
  });
  it("le bâtiment dessiné reçoit la phrase ; un motif écrit n'est plus répété ; sans phrase : le même objet", () => {
    const m = tagesberichteDazu("berichte", { quellenTexte: ["Baustellen: kein Recht für dein Profil."], modell1222: { nichtGelesen: [{ id: "baustellen", name: "Baustellen" }, { id: "kontoMa", name: "Konten" }] } }, { tbStand: TB }, { an, rechte });
    const h = hinweiseImHaus(m).modell1222;
    expect(h.hinweise).toHaveLength(2); expect(h.hinweise[0]).toMatch(/43 von 176/); expect(h.nichtGelesen.map((x) => x.id)).toEqual(["kontoMa"]);
    const leer = { modell1222: { nichtGelesen: [] } }; expect(hinweiseImHaus(leer)).toBe(leer);
  });
  it("la nouvelle ville : une phrase nue de l'ancien modèle ne contredit pas ce que le bâtiment a lu ; un motif, et sa propre liste, restent (K7, 24.12.)", () => {
    const m = { quellenTexte: ["Einweisungen: nicht gelesen.", "Fahrten: nicht gelesen. Keine Antwort."], modell1222: { hinweise: [], nichtGelesen: ["Schulungen"] } };
    expect(hinweiseImHaus(m, { ohneGrundWeg: true }).modell1222).toEqual({ hinweise: ["Fahrten: nicht gelesen. Keine Antwort."], nichtGelesen: ["Schulungen"] });
    expect(hinweiseImHaus(m).modell1222.hinweise).toHaveLength(2);
    const nackt = { quellenTexte: ["Live-Zustand: nicht gelesen."], modell1222: { nichtGelesen: [] } }; expect(hinweiseImHaus(nackt, { ohneGrundWeg: true })).toBe(nackt);
  });
});
