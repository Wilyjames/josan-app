// ============================================================
//  H3 (verwaltung) · 06.11.2026 — UNE LECTURE TOMBÉE N'EST PAS UN MAGASIN VIDE.
//
//  Les gestes que l'écran Verwaltung joue AU MONTAGE
//  (`standardTypenSicherstellen`, `dokumentTypenDublettenZusammenfuehren`,
//  `personalakteTrennen`) lisaient `state:verwaltung` / `state:personalakte`
//  par `sGet`, qui ne lève jamais : sur une lecture tombée (réseau, 5xx,
//  délai) sans miroir ni mémoire, il rend le repli (`null`), que le dépôt
//  normalisait en magasin VIDE — puis réécrivait la clé ENTIÈRE.
//    · la fusion des doublons écrivait une Verwaltung vide, même sans fusion ;
//    · le semis des types standard semait sur un catalogue « vide » ;
//    · la séparation de la Personalakte partait de `LEERE_AKTE()` et
//      écrasait les fichiers et le journal des accès médicaux.
//
//  CE QUE CE BANC PROUVE (vrai storage.js, vrai dépôt, magasin d'équipe
//  simulé en mémoire — aucun réseau) :
//    ① lecture de state:verwaltung tombée → la fusion n'écrit rien, refuse ;
//    ② lecture réussie sans doublon → la fusion n'écrit rien ;
//    ③ lecture de state:verwaltung tombée → le semis n'écrit rien, refuse ;
//    ④ lecture de state:personalakte tombée → la séparation n'écrit ni
//       la Personalakte ni la Verwaltung, la Personalakte reste intacte ;
//    ⑤ Personalakte ABSENTE (le serveur rend « pas de ligne ») → la
//       séparation se fait comme avant (LEERE_AKTE n'est pris qu'ici) ;
//    ⑥ ouverture médicale avec Personalakte illisible → aucun journal vide
//       n'est écrit par-dessus l'existant.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const VK = "state:verwaltung";
const PK = "state:personalakte";

describe("H3 — les gestes de montage ne réécrivent jamais après une lecture tombée", () => {
  let lager, faellt, gesetzt, VW;
  beforeEach(async () => {
    lager = new Map(); faellt = new Set(); gesetzt = [];
    const teamSpeicher = {
      async get(k) {
        if (faellt.has(k)) { const e = new Error("Service Unavailable"); e.status = 503; throw e; }
        return lager.has(k) ? { value: lager.get(k), version: 1, da: true } : null;
      },
      async set(k, v) { gesetzt.push(k); lager.set(k, v); return { version: 2 }; },
      sitzungBeenden() {}, subscribe() { return () => {}; },
    };
    const m = new Map();
    vi.stubGlobal("window", {});
    vi.stubGlobal("localStorage", {
      getItem: (k) => (m.has(k) ? m.get(k) : null),
      setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k),
    });
    vi.resetModules();
    const S = await import("../../../lib/storage.js");
    S.setDemo(false);
    window.storage = teamSpeicher;
    VW = (await import("../repository.js")).verwaltungRepository;
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.spyOn(console, "info").mockImplementation(() => {});
  });
  afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

  const T = (id, name) => ({ id, name, kategorie: "schein", pflicht: true, warnungTage: [30, 7],
    voraussetzungFuerFunktionen: [], deletedAt: null });

  it("① state:verwaltung illisible : la fusion des doublons refuse et n'écrit rien", async () => {
    faellt.add(VK);
    await expect(VW.dokumentTypenDublettenZusammenfuehren()).rejects.toThrow(/Lesefehler/);
    expect(gesetzt).toEqual([]);
  });

  it("② lecture réussie, aucun doublon : la fusion ne réécrit pas le magasin", async () => {
    lager.set(VK, JSON.stringify({ dokumentTypen: [T("a", "Psychologische Untersuchung"), T("b", "Prüfungsschein")],
      maDokumente: [], dokumentTypenPapierkorb: [] }));
    const r = await VW.dokumentTypenDublettenZusammenfuehren();
    expect(r.zusammengefuehrt).toBe(0);
    expect(gesetzt).toEqual([]);
  });

  it("③ state:verwaltung illisible : le semis des types standard refuse et n'écrit rien", async () => {
    faellt.add(VK);
    await expect(VW.standardTypenSicherstellen()).rejects.toThrow(/Lesefehler/);
    expect(gesetzt).toEqual([]);
  });

  const MIT_SENSIBLEM = () => JSON.stringify({
    dokumentTypen: [T("t1", "Bahnarzt-Untersuchung")],
    maDokumente: [{ id: "d-neu", mitarbeiterId: "ma-1", typId: "t1", dateiId: "f-neu", fname: "neu.pdf", deletedAt: null }],
    medizinischZugriffe: [],
  });
  const AKTE = () => JSON.stringify({
    dokumente: { "d-alt": { dateiId: "f-alt", fname: "alt.pdf" } },
    medizinischZugriffe: [{ id: "z1", dokumentId: "d-alt", mitarbeiterId: "ma-1", akteur: "Banc", ts: "2026-10-01T00:00:00.000Z" }],
  });

  it("④ state:personalakte illisible : la séparation refuse, n'écrit rien, la Personalakte reste intacte", async () => {
    lager.set(VK, MIT_SENSIBLEM());
    lager.set(PK, AKTE());
    faellt.add(PK);
    const vorher = lager.get(PK);
    await expect(VW.personalakteTrennen()).rejects.toThrow(/Lesefehler/);
    expect(gesetzt).toEqual([]);
    expect(lager.get(PK)).toBe(vorher);
    // la part sensible n'a pas quitté state:verwaltung : rien n'est perdu
    expect(JSON.parse(lager.get(VK)).maDokumente[0].dateiId).toBe("f-neu");
  });

  it("⑤ Personalakte ABSENTE (aucune ligne) : la séparation se fait comme avant", async () => {
    lager.set(VK, MIT_SENSIBLEM());
    const r = await VW.personalakteTrennen();
    expect(r.verschoben).toBe(1);
    const A = JSON.parse(lager.get(PK));
    expect(A.dokumente["d-neu"].dateiId).toBe("f-neu");
    expect(JSON.parse(lager.get(VK)).maDokumente[0].dateiId).toBeUndefined();
  });

  it("⑥ ouverture médicale, Personalakte illisible : aucun journal vide n'écrase l'existant", async () => {
    lager.set(VK, JSON.stringify({
      dokumentTypen: [{ ...T("tm", "Attest"), kategorie: "medizinisch" }],
      maDokumente: [{ id: "d-alt", mitarbeiterId: "ma-1", typId: "tm", deletedAt: null }],
    }));
    lager.set(PK, AKTE());
    faellt.add(PK);
    const vorher = lager.get(PK);
    await expect(VW.medizinischOeffnen({ dokumentId: "d-alt", akteur: "Banc" })).rejects.toThrow(/Lesefehler/);
    expect(gesetzt).not.toContain(PK);
    expect(lager.get(PK)).toBe(vorher);
  });

  it("⑦ enregistrement d'un document, Personalakte illisible : refus, rien d'écrit ni mis en file sur la Personalakte", async () => {
    lager.set(VK, JSON.stringify({ dokumentTypen: [T("t1", "Bahnarzt-Untersuchung")], maDokumente: [] }));
    lager.set(PK, AKTE());
    faellt.add(PK);
    const vorher = lager.get(PK);
    const S = await import("../../../lib/storage.js");
    await expect(VW.dokumentSpeichern({ mitarbeiterId: "ma-1", typId: "t1", ausgestelltAm: "2026-09-01",
      ablaufAm: "2027-09-01", fname: "neu.pdf" })).rejects.toThrow(/Lesefehler/);
    expect(gesetzt).toEqual([]);
    expect(lager.get(PK)).toBe(vorher);
    expect(S.ausstehendeSchreibungen().some((x) => x.key === PK || x.key === VK)).toBe(false);
  });
});
