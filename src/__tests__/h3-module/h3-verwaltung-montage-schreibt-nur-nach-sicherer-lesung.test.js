// ============================================================
//  H3 · AUDIT PROD (06.11.2026), lot « écritures automatiques des modules »
//  — verwaltung/repository.js : LES MIGRATIONS DU MONTAGE N'ÉCRIVENT QU'APRÈS
//  UNE LECTURE SÛRE.
//
//  Déclencheur : VerwaltungBereich.jsx, au montage, pour tout rôle qui
//  entretient le registre — `standardTypenSicherstellen()`, puis
//  `dokumentTypenDublettenZusammenfuehren()`, et `personalakteTrennen()`.
//  Aucun geste de l'utilisateur.
//  Avant : `norm(await sGet(VERWALTUNG_KEY, null))` lisait un repli VIDE quand
//  la lecture tombait (poste neuf, fenêtre privée, délai dépassé) ;
//   ① Dubletten écrivait TOUJOURS state:verwaltung (même sans fusion), donc
//     un registre vide par-dessus le vrai ;
//   ② standardTypenSicherstellen semait le catalogue sur ce vide et l'écrivait ;
//   ③ personalakteTrennen prenait une Personalakte lue en échec pour VIDE et
//     la réécrivait avec les seules pièces du déménagement.
//  Ce banc ne parle à aucun serveur : un faux `window.storage` (mode équipe),
//  `supabase` simulé. Données inventées.
// ============================================================
import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";

vi.mock("../../supabase.js", () => ({
  supabase: {
    rpc: () => ({ then: (ok) => ok({ data: null, error: null }) }),
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null }) }) }) }),
  },
}));

const { MEM, setDemo, setGlobalDemo } = await import("../../lib/storage.js");
const { verwaltungRepository, VERWALTUNG_KEY, PERSONALAKTE_KEY } = await import("../../modules/verwaltung/repository.js");
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { _leseFehlerVergessen } = await import("../../lib/leseFehler.js");
const { sitzungWiederDa } = await import("../../lib/sitzung-tot.js");

const SERVER = new Map();
let GESCHRIEBEN = [];
let KAPUTT_LESEN = new Set();
let ABGELAUFEN = new Set();
let echterWindow;
const lies = (k) => { const r = SERVER.get(k); return r ? JSON.parse(r.value) : undefined; };
const setz = (k, v) => SERVER.set(k, { value: JSON.stringify(v), version: 1 });

// Un registre réel : un type, une pièce, et (pour ③) une part sensible restée dans state:verwaltung.
const TYP = { id: "t-ausweis", name: "Personalausweis", pflicht: true };
const REGISTER = (extra = {}) => ({ dokumentTypen: [TYP, { id: "t-ausweis-2", name: "Personalausweis" }],
  maDokumente: [{ id: "d1", maId: "m1", typId: "t-ausweis" }], urlaubKonto: { m1: { rest: 12 } }, ...extra });
const AKTE = { dokumente: { d0: { dateiId: "f-alt", notiz: "Akte von m0" } },
  medizinischZugriffe: [{ id: "z0", wer: "Büro", am: "2026-10-01" }] };

beforeEach(() => {
  setDemo(false); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  SERVER.clear(); GESCHRIEBEN = []; KAPUTT_LESEN = new Set(); ABGELAUFEN = new Set();
  try { _leseFehlerVergessen(); } catch { /* rien */ }
  setVerlaufAkteur({ name: "Sarah Kim", drole: "master" });
  echterWindow = globalThis.window;
  globalThis.window = { ...(echterWindow || {}), addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
    storage: {
      get: async (key) => {
        if (KAPUTT_LESEN.has(key)) throw Object.assign(new Error("Netzabbruch (Bank): " + key), { status: 503 });
        if (ABGELAUFEN.has(key)) throw Object.assign(new Error("JWT expired (Bank): " + key), { status: 401 });
        const r = SERVER.get(key);
        return r ? { value: r.value, version: r.version } : null;
      },
      set: async (key, json) => {
        GESCHRIEBEN.push(key);
        const v = ((SERVER.get(key) || {}).version || 0) + 1;
        if (json == null || json === "null") SERVER.delete(key); else SERVER.set(key, { value: json, version: v });
        return { version: v };
      },
    } };
});
afterEach(() => {
  globalThis.window = echterWindow; setVerlaufAkteur(null); sitzungWiederDa();
  try { _leseFehlerVergessen(); } catch { /* rien */ }
});

describe("H3 verwaltung · le montage n'écrit qu'après une lecture sûre", () => {
  it("① Dubletten : lecture tombée → state:verwaltung n'est PAS écrit", async () => {
    setz(VERWALTUNG_KEY, REGISTER());
    KAPUTT_LESEN.add(VERWALTUNG_KEY);
    await verwaltungRepository.dokumentTypenDublettenZusammenfuehren().catch(() => null);
    expect(GESCHRIEBEN, "aucune écriture du registre").not.toContain(VERWALTUNG_KEY);
    expect(lies(VERWALTUNG_KEY), "le registre réel est intact").toEqual(REGISTER());
  });
  it("① Dubletten : lecture sûre SANS doublon → aucune écriture (pas de registre réécrit pour une seule marque)", async () => {
    setz(VERWALTUNG_KEY, { dokumentTypen: [TYP], maDokumente: [], urlaubKonto: { m1: { rest: 12 } } });
    const r = await verwaltungRepository.dokumentTypenDublettenZusammenfuehren();
    expect(r.zusammengefuehrt).toBe(0);
    expect(GESCHRIEBEN, "rien à fusionner, rien d'écrit").not.toContain(VERWALTUNG_KEY);
  });
  it("① témoin : lecture sûre AVEC doublon → la fusion s'écrit, rien n'est perdu", async () => {
    setz(VERWALTUNG_KEY, REGISTER());
    const r = await verwaltungRepository.dokumentTypenDublettenZusammenfuehren();
    expect(r.zusammengefuehrt).toBe(1);
    const S = lies(VERWALTUNG_KEY);
    expect(S.urlaubKonto).toEqual({ m1: { rest: 12 } });
    expect(S.dokumentTypen.map((t) => t.id)).toEqual(["t-ausweis"]);
    expect(S.dokumentTypenDublettenVersion).toBeGreaterThan(0);
  });
  it("① Dubletten : lecture tombée, l'onglet garde une copie ANCIENNE avec doublon → cette copie n'est PAS réécrite par-dessus le serveur", async () => {
    MEM[VERWALTUNG_KEY] = REGISTER({ urlaubKonto: { m1: { rest: 30 } } });   // la copie de l'onglet, d'avant
    setz(VERWALTUNG_KEY, REGISTER());                                          // le serveur, à jour
    KAPUTT_LESEN.add(VERWALTUNG_KEY);
    await verwaltungRepository.dokumentTypenDublettenZusammenfuehren().catch(() => null);
    expect(GESCHRIEBEN, "aucune écriture depuis le repli").not.toContain(VERWALTUNG_KEY);
    expect(lies(VERWALTUNG_KEY)).toEqual(REGISTER());
  });
  it("② standardTypenSicherstellen : lecture tombée → pas de semis sur un registre vide", async () => {
    setz(VERWALTUNG_KEY, REGISTER());
    KAPUTT_LESEN.add(VERWALTUNG_KEY);
    await verwaltungRepository.standardTypenSicherstellen().catch(() => null);
    expect(GESCHRIEBEN, "aucune écriture du registre").not.toContain(VERWALTUNG_KEY);
    expect(lies(VERWALTUNG_KEY)).toEqual(REGISTER());
  });
  it("② témoin : registre que le serveur dit ABSENT → le semis s'écrit", async () => {
    const r = await verwaltungRepository.standardTypenSicherstellen();
    expect(r.angelegt).toBeGreaterThan(0);
    expect(GESCHRIEBEN).toContain(VERWALTUNG_KEY);
  });
  it("③ personalakteTrennen : Personalakte lue en échec → elle n'est PAS réécrite, la part sensible reste où elle est", async () => {
    setz(VERWALTUNG_KEY, REGISTER({ maDokumente: [{ id: "d1", maId: "m1", typId: "t-ausweis", dateiId: "f-neu", notiz: "neu" }] }));
    setz(PERSONALAKTE_KEY, AKTE);
    KAPUTT_LESEN.add(PERSONALAKTE_KEY);
    await verwaltungRepository.personalakteTrennen().catch(() => null);
    expect(GESCHRIEBEN, "la Personalakte n'est pas touchée").not.toContain(PERSONALAKTE_KEY);
    expect(lies(PERSONALAKTE_KEY), "les dossiers des autres et le journal médical restent").toEqual(AKTE);
    expect(GESCHRIEBEN, "et la part sensible n'est pas retirée de state:verwaltung").not.toContain(VERWALTUNG_KEY);
  });
  it("③ personalakteTrennen : state:verwaltung lu en échec → rien ne bouge", async () => {
    setz(VERWALTUNG_KEY, REGISTER({ maDokumente: [{ id: "d1", maId: "m1", typId: "t-ausweis", dateiId: "f-neu" }] }));
    setz(PERSONALAKTE_KEY, AKTE);
    KAPUTT_LESEN.add(VERWALTUNG_KEY);
    await verwaltungRepository.personalakteTrennen().catch(() => null);
    expect(GESCHRIEBEN).toEqual([]);
  });
  it("③ personalakteTrennen : state:verwaltung lu en échec, l'onglet garde une copie ANCIENNE avec une part sensible → rien ne bouge", async () => {
    MEM[VERWALTUNG_KEY] = REGISTER({ maDokumente: [{ id: "d1", maId: "m1", typId: "t-ausweis", dateiId: "f-alt" }] });
    setz(VERWALTUNG_KEY, REGISTER());
    setz(PERSONALAKTE_KEY, AKTE);
    KAPUTT_LESEN.add(VERWALTUNG_KEY);
    await verwaltungRepository.personalakteTrennen().catch(() => null);
    expect(GESCHRIEBEN, "ni la Personalakte ni le registre").toEqual([]);
    expect(lies(VERWALTUNG_KEY)).toEqual(REGISTER());
  });
  it("③ témoin : tout est lisible — la pièce rejoint la Personalakte SANS effacer celles des autres", async () => {
    setz(VERWALTUNG_KEY, REGISTER({ maDokumente: [{ id: "d1", maId: "m1", typId: "t-ausweis", dateiId: "f-neu", notiz: "neu" }] }));
    setz(PERSONALAKTE_KEY, AKTE);
    const r = await verwaltungRepository.personalakteTrennen();
    expect(r.verschoben).toBe(1);
    const A = lies(PERSONALAKTE_KEY);
    expect(A.dokumente.d0).toEqual(AKTE.dokumente.d0);
    expect(A.dokumente.d1).toEqual({ dateiId: "f-neu", notiz: "neu" });
    expect(A.medizinischZugriffe).toEqual(AKTE.medizinischZugriffe);
  });
});

describe("H3 verwaltung · tour 2 — les GESTES sur la Personalakte refusent une lecture tombée", () => {
  const MED = { id: "t-med", name: "Bahnarzt-Untersuchung", kategorie: "medizinisch", pflicht: true };
  const REG_MED = () => ({ dokumentTypen: [MED], maDokumente: [{ id: "dm", mitarbeiterId: "m1", typId: "t-med" }], urlaubKonto: {} });
  const oeffnen = () => verwaltungRepository.medizinischOeffnen({ dokumentId: "dm", akteur: "Sarah Kim" });
  it("④ medizinischOeffnen : Personalakte lue en échec (503) → refusé avec un message, la Personalakte n'est PAS réécrite", async () => {
    setz(VERWALTUNG_KEY, REG_MED()); setz(PERSONALAKTE_KEY, AKTE);
    KAPUTT_LESEN.add(PERSONALAKTE_KEY);
    const e = await oeffnen().then(() => null, (x) => x);
    expect(e && e.personalakteUnlesbar, "refus dit").toBe(true);
    expect(String(e.message)).toMatch(/nicht sicher gelesen/);
    expect(GESCHRIEBEN).not.toContain(PERSONALAKTE_KEY);
    expect(lies(PERSONALAKTE_KEY)).toEqual(AKTE);
  });
  it("④ medizinischOeffnen : session expirée (401) à la lecture de la Personalakte → refusé, rien n'est écrit", async () => {
    setz(VERWALTUNG_KEY, REG_MED()); setz(PERSONALAKTE_KEY, AKTE);
    ABGELAUFEN.add(PERSONALAKTE_KEY);
    const e = await oeffnen().then(() => null, (x) => x);
    expect(e && e.personalakteUnlesbar).toBe(true);
    expect(GESCHRIEBEN).not.toContain(PERSONALAKTE_KEY);
  });
  it("④ témoin : Personalakte lisible → l'ouverture est journalisée, les dossiers des autres restent", async () => {
    setz(VERWALTUNG_KEY, REG_MED()); setz(PERSONALAKTE_KEY, AKTE);
    await oeffnen();
    const A = lies(PERSONALAKTE_KEY);
    expect(A.dokumente.d0).toEqual(AKTE.dokumente.d0);
    expect(A.medizinischZugriffe.length).toBe(2);
  });
  it("④ témoin : Personalakte que le serveur dit ABSENTE → l'ouverture passe (Akte vide, comme avant)", async () => {
    setz(VERWALTUNG_KEY, REG_MED());
    await oeffnen();
    expect(lies(PERSONALAKTE_KEY).medizinischZugriffe.length).toBe(1);
  });
});

describe("H3 verwaltung · l'abandon du montage se DIT (mineur de la relecture)", () => {
  it("⑤ lecture pas sûre → les trois migrations rendent `abgebrochen`, et rien n'est écrit", async () => {
    setz(VERWALTUNG_KEY, REGISTER()); KAPUTT_LESEN.add(VERWALTUNG_KEY);
    expect((await verwaltungRepository.standardTypenSicherstellen()).abgebrochen).toBe("verwaltung_unlesbar");
    expect((await verwaltungRepository.dokumentTypenDublettenZusammenfuehren()).abgebrochen).toBe("verwaltung_unlesbar");
    expect((await verwaltungRepository.personalakteTrennen()).abgebrochen).toBe("verwaltung_unlesbar");
    expect(GESCHRIEBEN).not.toContain(VERWALTUNG_KEY);
  });
  it("⑤ le message part UNE fois par page, en allemand, et dit que rien n'a changé ; un montage sans abandon se tait", async () => {
    const { montageMelden, MONTAGE_UNLESBAR, _montageMeldungVergessen } = await import("../../modules/verwaltung/montageMeldung.js");
    _montageMeldungVergessen();
    const toasts = []; const toast = (t, art) => toasts.push([t, art]);
    montageMelden(toast)({ angelegt: 2 });
    montageMelden(toast)({ verschoben: 0 });
    expect(toasts, "rien à dire").toEqual([]);
    montageMelden(toast)({ angelegt: 0, abgebrochen: "verwaltung_unlesbar" });
    montageMelden(toast)({ verschoben: 0, abgebrochen: "personalakte_unlesbar" });
    expect(toasts).toEqual([[MONTAGE_UNLESBAR, "warn"]]);
    expect(MONTAGE_UNLESBAR).toMatch(/nicht sicher gelesen.*nichts geändert/);
    _montageMeldungVergessen();
  });
  it("⑤ l'écran lit le résultat des TROIS migrations (plus de `.catch(() => {})` muet)", async () => {
    const { readFileSync } = await import("node:fs");
    const src = readFileSync(new URL("../../modules/verwaltung/components/VerwaltungBereich.jsx", import.meta.url), "utf8");
    expect(src).toContain("vw.standardTypenSicherstellen().then(montageMelden(toast, tt), () => {})");
    expect(src).toContain(".then(() => vw.dokumentTypenDublettenZusammenfuehren && vw.dokumentTypenDublettenZusammenfuehren())\n      .then(montageMelden(toast, tt), () => {});");
    expect(src).toContain("vw.personalakteTrennen().then(montageMelden(toast, tt), () => {});");
    expect(src).not.toMatch(/standardTypenSicherstellen\(\)\.catch\(\(\) => \{\}\)|personalakteTrennen\(\)\.catch\(\(\) => \{\}\)/);
  });
});

describe("H3 verwaltung · tour 3 — un registre lu en échec n'est jamais réécrit par un GESTE", () => {
  const DOK = { mitarbeiterId: "m1", typId: "t-ausweis", ausgestelltAm: "2026-09-01", ablaufAm: "2027-09-01", fname: "p-h3.pdf" };
  const GESTEN = [
    ["dokumentSpeichern", () => verwaltungRepository.dokumentSpeichern({ ...DOK })],
    ["funktionenSetzen", () => verwaltungRepository.funktionenSetzen("m1", ["150 SA"], "Sarah Kim")],
    ["urlaubSpeichern", () => verwaltungRepository.urlaubSpeichern("m1", { jahr: 2026, anspruch: 30 }, "Sarah Kim")],
    ["dokumentTypSpeichern", () => verwaltungRepository.dokumentTypSpeichern({ name: "P-Neuer Typ", kategorie: "sonstiges", akteur: "Sarah Kim" })],
    ["dokumentLoeschen", () => verwaltungRepository.dokumentLoeschen("d1", { akteur: "Sarah Kim", grund: "erfunden" })],
  ];
  for (const [name, geste] of GESTEN) {
    it(`⑥ ${name} : state:verwaltung lu en échec (503), Personalakte lisible → refus nommé, le registre n'est PAS réécrit`, async () => {
      setz(VERWALTUNG_KEY, REGISTER()); setz(PERSONALAKTE_KEY, AKTE);
      KAPUTT_LESEN.add(VERWALTUNG_KEY);
      const e = await geste().then(() => null, (x) => x);
      expect(e && e.verwaltungUnlesbar, "refusé, et le refus dit pourquoi").toBe(true);
      expect(String(e.message)).toMatch(/Verwaltungsdaten konnten nicht sicher gelesen werden — es wurde nichts geändert/);
      expect(GESCHRIEBEN, "ni le registre ni la Personalakte").toEqual([]);
      expect(lies(VERWALTUNG_KEY)).toEqual(REGISTER());
    });
  }
  it("⑥ session expirée (401) sur le registre → refus nommé, rien n'est écrit", async () => {
    setz(VERWALTUNG_KEY, REGISTER()); setz(PERSONALAKTE_KEY, AKTE);
    ABGELAUFEN.add(VERWALTUNG_KEY);
    const e = await verwaltungRepository.dokumentSpeichern({ ...DOK }).then(() => null, (x) => x);
    expect(e && e.verwaltungUnlesbar).toBe(true);
    expect(GESCHRIEBEN).toEqual([]);
  });
  it("⑥ témoin : registre et Personalakte lisibles → la pièce s'enregistre, rien n'est perdu", async () => {
    setz(VERWALTUNG_KEY, REGISTER()); setz(PERSONALAKTE_KEY, AKTE);
    await verwaltungRepository.dokumentSpeichern({ ...DOK });
    const S = lies(VERWALTUNG_KEY);
    expect(S.urlaubKonto).toEqual({ m1: { rest: 12 } });
    expect(S.maDokumente.length).toBe(2);
    expect(lies(PERSONALAKTE_KEY).dokumente.d0).toEqual(AKTE.dokumente.d0);
  });
  it("⑦ dokumentEndgueltigLoeschen et dokumentPruefen : Personalakte lue en échec → refus nommé, la Personalakte n'est pas réécrite", async () => {
    setz(VERWALTUNG_KEY, REGISTER({ maDokumente: [{ id: "d1", maId: "m1", mitarbeiterId: "m1", typId: "t-ausweis", deletedAt: "2026-11-01T10:00:00.000Z" },
      { id: "d2", maId: "m1", mitarbeiterId: "m1", typId: "t-ausweis" }] }));
    setz(PERSONALAKTE_KEY, AKTE);
    KAPUTT_LESEN.add(PERSONALAKTE_KEY);
    const a = await verwaltungRepository.dokumentEndgueltigLoeschen({ id: "d1", grund: "erfunden", akteur: "Sarah Kim", drole: "master" }).then(() => null, (x) => x);
    const b = await verwaltungRepository.dokumentPruefen({ id: "d2", status: "geprueft", akteur: "Sarah Kim", notiz: "ok" }).then(() => null, (x) => x);
    expect(a && a.personalakteUnlesbar, "endgültig löschen : refusé, nommé").toBe(true);
    expect(b && b.personalakteUnlesbar, "prüfen : refusé, nommé").toBe(true);
    expect(GESCHRIEBEN).not.toContain(PERSONALAKTE_KEY);
    expect(lies(PERSONALAKTE_KEY)).toEqual(AKTE);
  });
});

describe("H3 verwaltung · tour 3 — la semence de contrôle (einsatzsteuerung/saat.js) ne réécrit rien depuis un repli", () => {
  it("⑧ personalaktePurgieren : Personalakte lue en échec, l'onglet garde une copie ANCIENNE → refus nommé, rien n'est écrit", async () => {
    const { personalaktePurgieren } = await import("../../modules/einsatzsteuerung/saat.js");
    setz(VERWALTUNG_KEY, REGISTER()); setz(PERSONALAKTE_KEY, AKTE);
    MEM[PERSONALAKTE_KEY] = { dokumente: {}, medizinischZugriffe: [] };   // la copie de l'onglet, d'avant
    KAPUTT_LESEN.add(PERSONALAKTE_KEY);
    const e = await personalaktePurgieren().then(() => null, (x) => x);
    expect(String(e && e.message)).toMatch(/Personalakte konnte nicht sicher gelesen werden/);
    expect(GESCHRIEBEN).toEqual([]);
    expect(lies(PERSONALAKTE_KEY)).toEqual(AKTE);
  });
  it("⑧ personalakteSaen : registre lu en échec → rien n'est semé, le registre reste", async () => {
    const { personalakteSaen } = await import("../../modules/einsatzsteuerung/saat.js");
    setz(VERWALTUNG_KEY, REGISTER());
    MEM[VERWALTUNG_KEY] = REGISTER({ urlaubKonto: {} });
    KAPUTT_LESEN.add(VERWALTUNG_KEY);
    const r = await personalakteSaen();
    expect(r.gesaet).toBe(false);
    expect(GESCHRIEBEN).toEqual([]);
    expect(lies(VERWALTUNG_KEY)).toEqual(REGISTER());
  });
});

