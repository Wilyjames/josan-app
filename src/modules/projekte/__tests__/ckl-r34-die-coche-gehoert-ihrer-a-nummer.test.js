// ============================================================
//  27.10.2026 · R34 VORLAGEN-PRÜFUNG — BAUSTELLEN-CHECKLISTE.
//  EINE ABGEZEICHNETE ZEILE GEHÖRT IHRER A-NUMMER.
//
//  Le défaut : les contrôles (A14) vivent sur l'entrée de l'AKTE, rangés sous
//  la seule clé de ligne (« A.1.1 », « n:fa … »). Une AKTE couvre une grappe,
//  une grappe peut porter plusieurs A-Nummern, et chaque A-Nummer a SA
//  Checkliste (clause 246). Le point abgezeichnet sur la Checkliste de
//  A-4103 s'affichait donc coché — nom et heure du contrôleur compris — sur
//  celle de A-4104, que personne n'avait contrôlée.
//
//  Le banc joue la VRAIE porte (`aktenRepository.punktGeprueft`, storage en
//  mémoire, droits réels) avec la clé que l'hôte lui passe, puis relit le
//  registre comme l'hôte le relit et le donne à l'écran.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";

vi.mock("../../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test",
  sitzungOertlichSchliessen: () => {},
}));

const { MEM, setDemo, sSet, sGet } = await import("../../../lib/storage.js");
const { AKTEN_KEY } = await import("../../../lib/akte.js");
const { setVerlaufAkteur } = await import("../../../lib/verlauf.js");
const { aktenRepository } = await import("../repository.js");
const L = await import("../../../lib/checkliste.js");

const NR = "AKTE-2026-0034";
const PRUEFER = { name: "Jürgen O’Brien", rolle: "Projektmanager", drole: "projektmanager" };
const DROIT = { drole: "projektmanager" };

async function akte(pruefungen) {
  await sSet(AKTEN_KEY, { eintraege: [{
    nummer: NR, schluessel: ["a:a-4103", "a:a-4104", "n:köln süd"], baustelle: "Köln Süd",
    ...(pruefungen ? { pruefungen } : {}),
  }] });
}
const registerPruefungen = async () =>
  ((await sGet(AKTEN_KEY, null)).eintraege.find((e) => e.nummer === NR) || {}).pruefungen || null;

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  setVerlaufAkteur(PRUEFER);
});

describe("Checkliste · eine Abzeichnung gilt nur für die Checkliste ihrer A-Nummer", () => {
  it("abgezeichnet auf A-4103 → auf A-4104 bleibt die Zeile offen, auf A-4103 steht der Prüfer", async () => {
    await akte(null);
    // So ruft die Phase-C-Hülle die Pforte auf (PhaseCSchirme, punktPruefen).
    await aktenRepository.punktGeprueft(NR, L.pruefSchluessel("A-4103", "A.1.1"), true, DROIT);
    await aktenRepository.punktGeprueft(NR, L.pruefSchluessel("A-4103", "n:fa 600"), true, DROIT);
    const roh = await registerPruefungen();

    const x = L.pruefungenDerAnr(roh, "A-4103", { einzigeAnr: false });
    expect(x["A.1.1"].geprueft).toBe(true);
    expect(x["A.1.1"].geprueftVon).toBe("Jürgen O’Brien");
    expect(x["n:fa 600"].geprueft).toBe(true);

    const y = L.pruefungenDerAnr(roh, "A-4104", { einzigeAnr: false });
    expect(y["A.1.1"], "A-4104 wurde von niemandem geprüft").toBeUndefined();
    expect(y["n:fa 600"]).toBeUndefined();
    expect(Object.keys(y)).toEqual([]);
  });

  it("die A-Nummer wird wie überall ohne Groß-/Kleinschreibung verglichen", async () => {
    await akte(null);
    await aktenRepository.punktGeprueft(NR, L.pruefSchluessel(" a-4103 ", "B.3.2"), true, DROIT);
    const x = L.pruefungenDerAnr(await registerPruefungen(), "A-4103");
    expect(x["B.3.2"].geprueftVon).toBe("Jürgen O’Brien");
  });

  it("eine alte Abzeichnung ohne A-Nummer gilt nur, wenn die Baustelle nur EINE A-Nummer hat", async () => {
    await akte({ "A.2.1": { geprueft: true, geprueftVon: "Ältere Prüferin", geprueftAm: "2026-10-23T08:00:00.000Z", rolle: "QM" } });
    const roh = await registerPruefungen();
    expect(L.pruefungenDerAnr(roh, "A-4103", { einzigeAnr: true })["A.2.1"].geprueftVon).toBe("Ältere Prüferin");
    expect(L.pruefungenDerAnr(roh, "A-4103", { einzigeAnr: false })["A.2.1"]).toBeUndefined();
  });

  it("die Rücknahme auf A-4103 lässt die Abzeichnung auf A-4104 stehen", async () => {
    await akte(null);
    await aktenRepository.punktGeprueft(NR, L.pruefSchluessel("A-4103", "A.3.1"), true, DROIT);
    await aktenRepository.punktGeprueft(NR, L.pruefSchluessel("A-4104", "A.3.1"), true, DROIT);
    await aktenRepository.punktGeprueft(NR, L.pruefSchluessel("A-4103", "A.3.1"), false, DROIT);
    const roh = await registerPruefungen();
    expect(L.pruefungenDerAnr(roh, "A-4103")["A.3.1"].geprueft).toBe(false);
    expect(L.pruefungenDerAnr(roh, "A-4103")["A.3.1"].zurueckVon).toBe("Jürgen O’Brien");
    expect(L.pruefungenDerAnr(roh, "A-4104")["A.3.1"].geprueft).toBe(true);
  });

  it("die Hülle schreibt und liest mit der A-Nummer der gewählten Checkliste", () => {
    const src = readFileSync("src/modules/phasec/PhaseCSchirme.jsx", "utf8");
    // R35 · 27.10.2026 : l'A-Nummer porte en plus le Zeitraum choisi (pruefAnr) — la chaîne standard garde l'A-Nummer seule.
    expect(src).toMatch(/punktGeprueft\(a\.nummer, pruefSchluessel\(pruefAnr\(gewaehlteAnr, checklistenGruppe\.zeitraum\), schluessel\)/);
    expect(src).toMatch(/pruefungenDerAnr\(a\.pruefungen, pruefAnr\(gewaehlteAnr, checklistenGruppe\.zeitraum\),/);
  });
});
