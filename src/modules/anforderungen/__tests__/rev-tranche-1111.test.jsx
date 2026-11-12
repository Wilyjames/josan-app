// REVUE anforderungen 11.11 · second tour — les décisions TRANCHÉES (délégation de le propriétaire du 10.11), bancs de COMPORTEMENT.
//  D1 · « Erinnerung » : le Mitarbeiter répond « Gesehen » (team_anforderung_antworten(id, {}), migration 260100) ;
//       « Dokument senden » : le tap mène au Profil (Meine Nachweise), il ne ferme rien sans document.
//  D3 · Tausch : la Schicht se lit en date (« Di, 03.11. »), plus « 02.11-08.11.26 · Di (KW+1) ».
//  D4 · Frist : 12:00 par défaut ; un jour d'aujourd'hui où 12:00 est passé prend le prochain créneau.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { miniReact, rendern, finden, zuruecksetzen } from "./miniHooks.js";

vi.mock("react", async (orig) => miniReact(await orig()));
const R = await import("react");
const { default: MaFuerDich } = await import("../components/MaFuerDich.jsx");
const { fuerDichKarte } = await import("../fuerDichAnsicht.js");
const { tauschKarte } = await import("../tauschAnsicht.js");
const { fristStandardZeit } = await import("../dispoAnsicht.js");

beforeEach(() => zuruecksetzen());
const ruhe = async () => { for (let k = 0; k < 20; k++) await Promise.resolve(); };
const F = { gruppe: "spaeter", etikett: "morgen" };

describe("D1 · Erinnerung et Dokument senden", () => {
  it("modèle : Erinnerung → gesehen ; Dokument → Profil ; les sept types ne changent pas", () => {
    expect(fuerDichKarte({ id: "e", typ: "erinnerung", titel: "Erinnerung", fluss: null, details: {}, faelligkeit: F })).toMatchObject({ gesehen: true, ziel: null });
    expect(fuerDichKarte({ id: "d", typ: "dokument_anfordern", titel: "Dokument senden", fluss: null, details: { dokument: "Führerschein" }, faelligkeit: F })).toMatchObject({ gesehen: false, ziel: "profil" });
    expect(fuerDichKarte({ id: "l", typ: "ln_anfordern", details: {}, faelligkeit: F })).toMatchObject({ gesehen: false, ziel: "plan" });
    expect(fuerDichKarte({ id: "c", typ: "checkliste", details: { punkte: ["A"] }, faelligkeit: F })).toMatchObject({ gesehen: false, ziel: null });
  });
  it("« Gesehen » : une seule réponse vide au double tap, toast, relecture ; le Dokument n'a pas ce bouton", async () => {
    let fertig; const antworten = vi.fn(() => new Promise((r) => { fertig = r; }));
    const lesung = { offen: [
      { id: "e1", typ: "erinnerung", titel: "Erinnerung", details: { text: "Helm mitbringen" }, faelligkeit: F },
      { id: "d1", typ: "dokument_anfordern", titel: "Dokument senden", details: { dokument: "Führerschein" }, faelligkeit: F }] };
    let gelesen = 0;
    const repo = { fuerDich: async () => { gelesen += 1; return lesung; }, antworten };
    const toast = vi.fn(); const onZiel = vi.fn();
    const el = <MaFuerDich repo={repo} tauschRepo={{ lesen: async () => ({}) }} toast={toast} onZiel={onZiel} />;
    let b = await rendern(el, R);
    const knopf = finden(b, "data-anker", "fuer-dich-gesehen");
    expect(knopf).toHaveLength(1);
    knopf[0].props.onClick(); knopf[0].props.onClick(); await ruhe();
    expect(antworten).toHaveBeenCalledTimes(1);
    expect(antworten).toHaveBeenCalledWith("e1", {});
    b = await rendern(el, R, 1);
    expect(finden(b, "data-anker", "fuer-dich-gesehen")[0].props.disabled).toBe(true);
    fertig({ id: "e1", status: "erledigt" }); await ruhe(); await rendern(el, R);
    expect(toast).toHaveBeenCalledWith("Gesehen gemeldet");
    expect(gelesen).toBeGreaterThanOrEqual(2);
    finden(b, "data-typ", "dokument_anfordern")[0].props.onClick();
    expect(onZiel).toHaveBeenCalledWith("profil", expect.objectContaining({ id: "d1" }));
    expect(antworten).toHaveBeenCalledTimes(1);   // le Dokument ne se ferme pas d'un tap
  });
  it("« Gesehen » en échec : toast d'erreur, le bouton se rouvre", async () => {
    const antworten = vi.fn().mockRejectedValueOnce(new Error("Zurückgezogen"));
    const lesung = { offen: [{ id: "e1", typ: "erinnerung", titel: "Erinnerung", details: {}, faelligkeit: F }] };
    const toast = vi.fn();
    const el = <MaFuerDich repo={{ fuerDich: async () => lesung, antworten }} tauschRepo={{ lesen: async () => ({}) }} toast={toast} />;
    let b = await rendern(el, R);
    finden(b, "data-anker", "fuer-dich-gesehen")[0].props.onClick(); await ruhe();
    b = await rendern(el, R);
    expect(toast).toHaveBeenCalledWith("Zurückgezogen", "err");
    expect(finden(b, "data-anker", "fuer-dich-gesehen")[0].props.disabled).toBe(false);
  });
});

describe("D3 · Tausch : la Schicht en date lisible", () => {
  const k = (woche, d) => tauschKarte({ id: "x", schicht: { woche, d } }).schicht;
  it("clé « TT.MM-TT.MM.JJ » : jour + date, semaine suivante sans « KW+1 »", () => {
    expect(k("02.11-08.11.26", 1)).toBe("Di, 03.11.");
    expect(k("02.11-08.11.26", 6)).toBe("So, 08.11.");
    expect(k("02.11-08.11.26", 7)).toBe("Mo, 09.11.");
    expect(k("28.12-03.01.27", 4)).toBe("Fr, 01.01.");   // passage d'année
  });
  it("clé illisible : l'ancien libellé, rien d'inventé", () => {
    expect(k("KW45", 1)).toBe("KW45 · Di");
    expect(k("KW45", 7)).toBe("KW45 · Mo (KW+1)");
    expect(k("31.02-06.03.26", 1)).toBe("31.02-06.03.26 · Di");
    expect(k("02.11-08.11.26", 14)).toBe("02.11-08.11.26");
  });
});

describe("D4 · Frist : l'heure par défaut", () => {
  const um = (h, m) => new Date(2026, 10, 11, h, m);
  it("un autre jour : 12:00", () => {
    expect(fristStandardZeit("2026-11-12", um(15, 10))).toBe("12:00");
    expect(fristStandardZeit("2026-11-11", um(9, 0))).toBe("12:00");
  });
  it("aujourd'hui après 12:00 : le prochain créneau d'une demi-heure", () => {
    expect(fristStandardZeit("2026-11-11", um(15, 10))).toBe("15:30");
    expect(fristStandardZeit("2026-11-11", um(15, 30))).toBe("16:00");
    expect(fristStandardZeit("2026-11-11", um(12, 0))).toBe("12:30");
  });
  it("aujourd'hui après le dernier créneau : 20:00 (le serveur dira « in der Vergangenheit »)", () => {
    expect(fristStandardZeit("2026-11-11", um(21, 0))).toBe("20:00");
    expect(fristStandardZeit("", um(21, 0))).toBe("12:00");
  });
});
