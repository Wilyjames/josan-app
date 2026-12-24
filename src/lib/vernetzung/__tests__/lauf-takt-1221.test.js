// C2-PS-EING paquet 4 (21.12.2026) — planspiel:ablaeufe_takt_1221 : les Auslöser passent seuls (à chaque carte, ≤ 1 / 5 min).
// Aucune base : le passage est remplacé par une doublure. DONNÉES INVENTÉES.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { laufTaktKarte, taktFaellig, TAKT_SCHALTER, TAKT_MS, _bancTaktLeeren } from "../laufTakt1221.js";

const AN = { [TAKT_SCHALTER]: "an" };
const doublure = () => { const r = { wirkungLaden: vi.fn(async () => []), vernetzungLauf: vi.fn(async () => ({ gelesen: 1, faelle: 0, ergebnisse: {}, fehler: 0 })) }; const a = { faelligeAusfuehren: vi.fn(async () => ({})) }; return { r, a, laden: async () => [r, a] }; };
const fenster = { document: { hidden: false } };
beforeEach(() => _bancTaktLeeren());

describe("laufTakt1221", () => {
  it("clé AUS : rien n'est chargé", async () => {
    const d = doublure(); const laden = vi.fn(d.laden);
    expect(laufTaktKarte({}, { laden, umgebung: fenster, jetzt: 1e12 })).toBeNull();
    expect(laufTaktKarte(null, { laden, umgebung: fenster, jetzt: 1e12 })).toBeNull();
    expect(laden).not.toHaveBeenCalled();
  });
  it("clé AN : le passage de Mein Zwilling (laden → lauf → fällige)", async () => {
    const d = doublure();
    await laufTaktKarte(AN, { laden: d.laden, umgebung: fenster, jetzt: 1e12 });
    expect(d.r.wirkungLaden).toHaveBeenCalledTimes(1); expect(d.r.vernetzungLauf).toHaveBeenCalledTimes(1); expect(d.a.faelligeAusfuehren).toHaveBeenCalledTimes(1);
  });
  it("au plus une fois par TAKT_MS ; hors navigateur ou onglet caché : rien", async () => {
    const d = doublure();
    await laufTaktKarte(AN, { laden: d.laden, umgebung: fenster, jetzt: 1e12 });
    expect(laufTaktKarte(AN, { laden: d.laden, umgebung: fenster, jetzt: 1e12 + 1000 })).toBeNull();
    expect(taktFaellig(AN, 1e12 + TAKT_MS, 1e12)).toBe(true);
    _bancTaktLeeren();
    expect(laufTaktKarte(AN, { laden: d.laden, umgebung: null, jetzt: 1e12 })).toBeNull();
    expect(laufTaktKarte(AN, { laden: d.laden, umgebung: { document: { hidden: true } }, jetzt: 1e12 })).toBeNull();
  });
  it("Z1 24.12 : des ordres retenus parce que leur fait manque ne font pas un second passage ; un ordre resté pour autre chose, oui", async () => {
    const fois = async (f) => { _bancTaktLeeren(); const d = doublure(); d.a.faelligeAusfuehren = vi.fn(async () => f); await laufTaktKarte(AN, { laden: d.laden, umgebung: fenster, jetzt: 1e12 }); return d.a.faelligeAusfuehren.mock.calls.length; };
    expect(await fois({ gelesen: 69, ausgefuehrt: 0, fehler: 69, fakt_weg: 69 })).toBe(1);
    expect(await fois({ gelesen: 70, ausgefuehrt: 0, fehler: 69, fakt_weg: 69 })).toBe(2);
    expect(await fois({ gelesen: 2, ausgefuehrt: 1, fehler: 1 })).toBe(2);
  });
  it("une panne du passage ne lève jamais", async () => {
    await expect(laufTaktKarte(AN, { laden: async () => { throw new Error("x"); }, umgebung: fenster, jetzt: 1e12 })).resolves.toBeNull();
  });
});
