// ============================================================
//  05.11.2026 — LE SECOND CLIC NE LAISSE PAS DE PIÈCE ORPHELINE.
//
//  MESURÉ AU BANC (LAUF 4, Gate Sweep, 06.12, dokumentationRepository.
//  erstellen / archivieren / senden, DOUBLE CLICK) : deux appels en vol
//  d'`archivieren` pour le MÊME contenu lisent tous deux le carnet vide,
//  déposent chacun leur PDF (file:doku-…, une ligne au fileindex), puis
//  passent l'un après l'autre dans la file du carnet. Le second y trouve la
//  pièce du premier : refus « Kollision », et SON fichier restait au magasin
//  et à l'index, sans aucune entrée qui le nomme. Même fait au STALE
//  VERSION/CAS : l'autre onglet a rangé la même pièce, mon écriture était
//  refusée, et ma ligne de fileindex restait au serveur.
//
//  LA RÈGLE (fiche, doppel/idempotenz : « le registre reconnaît l'empreinte
//  déjà rangée et rend la version existante (neu:false) sans redéposer de
//  fichier ») : dans la file, le carnet RELU qui porte déjà la même empreinte
//  rend cette pièce-là (neu:false) ; et tout dépôt que le registre ne nomme
//  pas (second clic, ou vraie collision) est retiré (dateiEntfernen).
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { KOLLISION_MELDUNG } from "../../../lib/storage.js";
import { normArchiv, archivEintragBauen } from "../archiv.js";

vi.mock("../../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test",
  sitzungOertlichSchliessen: () => {},
}));
await import("../repository.js");
await import("../../../lib/files.js");
vi.resetModules();

const CARNET = "state:dokumentationen";
const JETZT = new Date("2026-12-06T08:00:00.000Z");
const SPANNE = { art: "monat", schluessel: "2026-11", label: "November 2026" };
const stueck = (titel) => ({
  dok: { titel, meta: [["Nummer", "vorläufig"]], dateiname: titel + ".pdf",
    bloecke: [{ typ: "abschnitt", ebene: 1, titel: "Inhalt" }, { typ: "tabelle", zeilen: [["Anna", "40"]] }] },
  datei: { name: titel + ".pdf", type: "application/pdf", data: "data:application/pdf;base64,JVBERi0=" },
});
const args = (abteilungId, titel, extra = {}) =>
  ({ abteilungId, spanne: SPANNE, ...stueck(titel), akteur: "Chefin", drole: "chefin", jetzt: JETZT, ...extra });

function welt() {
  const tisch = new Map(); const lager = new Map();
  const zustand = { vorSchreiben: null };
  vi.stubGlobal("localStorage", {
    getItem: (k) => (lager.has(k) ? lager.get(k) : null),
    setItem: (k, v) => lager.set(k, String(v)),
    removeItem: (k) => lager.delete(k),
  });
  vi.stubGlobal("window", {
    addEventListener: () => {},
    storage: {
      async get(key) { const r = tisch.get(key); return r ? { value: r.value, version: r.version, da: true } : null; },
      async set(key, value, erwartung) {
        if (zustand.vorSchreiben) zustand.vorSchreiben(key);
        const r = tisch.get(key);
        if (erwartung && erwartung.v != null && erwartung.da && (!r || r.version !== erwartung.v)) {
          const k = new Error("Kollision: " + key); k.kollision = true; throw k;
        }
        tisch.set(key, { value, version: (r ? r.version : 0) + 1 });
        return { version: (r ? r.version : 0) + 1 };
      },
      subscribe() { return () => {}; },
    },
  });
  const lies = (key) => { const r = tisch.get(key); return r && r.value != null ? JSON.parse(r.value) : null; };
  return {
    tisch, zustand, lies,
    saeen: (key, wert) => tisch.set(key, { value: JSON.stringify(wert), version: 1 }),
    andererSchreibt: (key, wert) => { const r = tisch.get(key); tisch.set(key, { value: JSON.stringify(wert), version: (r ? r.version : 0) + 1 }); },
    dateien: () => [...tisch.keys()].filter((k) => k.startsWith("file:") && lies(k) != null),
  };
}
const fremd = (abteilungId, titel, fokus = "") =>
  archivEintragBauen(normArchiv(null), { abteilungId, art: SPANNE.art, schluessel: SPANNE.schluessel, fokus, dok: stueck(titel).dok, jetzt: JETZT });

afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

describe("archivieren : un dépôt que le registre ne nomme pas ne reste pas au magasin", () => {
  it("① deux clics en vol, même contenu : une pièce, un fichier, une ligne d'index ; le second rend la pièce du premier", async () => {
    const U = welt();
    U.saeen(CARNET, { eintraege: [], zaehler: {} });
    const { dokumentationRepository: doku } = await import("../repository.js");
    const [a, b] = await Promise.all([doku.archivieren(args("verwaltung", "Personalbuch November 2026")),
      doku.archivieren(args("verwaltung", "Personalbuch November 2026"))]);
    expect([a.neu, b.neu].sort()).toEqual([false, true]);
    expect(a.eintrag.id).toBe(b.eintrag.id);
    expect(U.lies(CARNET).eintraege).toHaveLength(1);
    const datei = U.lies(CARNET).eintraege[0].dateiId;
    expect(U.dateien(), "un seul binaire au magasin").toEqual(["file:" + datei]);
    expect(U.lies("state:fileindex"), "une seule ligne d'index").toEqual([datei]);
  });

  it("② l'autre onglet a rangé la même pièce pendant mon dépôt : je reçois la sienne, mon fichier part", async () => {
    const U = welt();
    U.saeen(CARNET, { eintraege: [], zaehler: {} });
    const { dokumentationRepository: doku } = await import("../repository.js");
    const ihre = fremd("verwaltung", "Personalbuch November 2026");
    let fois = 0;
    U.zustand.vorSchreiben = (key) => { if (key.startsWith("file:") && !fois++) U.andererSchreibt(CARNET, ihre.archiv); };
    const r = await doku.archivieren(args("verwaltung", "Personalbuch November 2026"));
    expect(r.neu).toBe(false);
    expect(r.eintrag.id).toBe(ihre.eintrag.id);
    expect(U.lies(CARNET)).toEqual(ihre.archiv);
    expect(U.dateien()).toEqual([]);
    expect(U.lies("state:fileindex") || []).toEqual([]);
  });

  it("③ vraie collision (numéro tiré ailleurs) : refus dit, et mon fichier ne reste pas orphelin", async () => {
    const U = welt();
    U.saeen(CARNET, { eintraege: [], zaehler: {} });
    const { dokumentationRepository: doku } = await import("../repository.js");
    let fois = 0;
    U.zustand.vorSchreiben = (key) => { if (key.startsWith("file:") && !fois++) U.andererSchreibt(CARNET, fremd("verwaltung", "Personalbuch Anna", "Anna").archiv); };
    await expect(doku.archivieren(args("verwaltung", "Personalbuch November 2026")))
      .rejects.toMatchObject({ kollision: true, message: KOLLISION_MELDUNG, grund: "zaehler:2026|VW" });
    expect(U.dateien()).toEqual([]);
    expect(U.lies("state:fileindex") || []).toEqual([]);
  });
});
