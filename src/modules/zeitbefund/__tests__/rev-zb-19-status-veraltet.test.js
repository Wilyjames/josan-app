// REVUE zeitbefund (M1.c-zeit, 11.11, passe 2 : statuts posés sans savoir ce que l'écran voyait).
// A pose « abwesend » (motif) ; B, écran encore « offen », touche « anwesend » ou « Alle anwesend » :
// la présence de A était remplacée en silence (paie). Même chose pour la Durchführung (« nicht
// durchgeführt » remplacé par « durchgeführt »). Désormais l'écran dit ce qu'il voyait (`erwartet`) ;
// si un autre a posé autre chose depuis, refus dit, rien n'est écrit. Sans `erwartet` : inchangé.
// MONDE INVENTÉ.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository, sende: async (n) => n, zurueckziehen: async () => {} } };
});
const { MEM, setDemo, setGlobalDemo, sGet, sSet } = await import("../../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../../lib/verlauf.js");
const { setSchreibRechteAktuell } = await import("../../../lib/roles.js");
const { zeitbefundRepository, PRAESENZ_INZWISCHEN, DURCHFUEHRUNG_INZWISCHEN } = await import("../repository.js");
const { kastenAnwesendAuftrag, kastenDurchfuehrungAuftrag } = await import("../zeiterfassung.js");

const ORT = { weekTag: "09.11-15.11.26", bi: 0, d: 0, pi: 0 };
const BASIS = { sid: "sid-rzb19", tag: "2026-11-09", person: { name: "Muster, Erika (erfunden)" }, ort: ORT, rolle: "einsatzleiter" };
const praesenz = async () => Object.values((await sGet("state:anwesen", {})) || {})[0] || null;
const durch = async () => { const e = Object.values((await sGet("state:durchfuehrung", {})) || {})[0]; return e ? Object.values(e.schichten || {})[0] : null; };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); setVerlaufAkteur(null); setSchreibRechteAktuell(null);
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-11T10:00:00.000Z"));
});
afterEach(() => { vi.useRealTimers(); });

describe("REV-ZB-19 · Präsenz", () => {
  it("B (écran « offen ») ne remplace pas le « abwesend » posé par A entre-temps", async () => {
    await zeitbefundRepository.qualifizieren({ ...BASIS, status: "abwesend", grund: "krank", akteur: "A (erfunden)", erwartet: "offen" });
    await expect(zeitbefundRepository.qualifizieren({ ...BASIS, status: "anwesend", grund: "", akteur: "B (erfunden)", erwartet: "offen" }))
      .rejects.toThrow(PRAESENZ_INZWISCHEN);
    expect((await praesenz()).st).toBe("abwesend");
  });
  it("25.12. : « unterwegs », « vorort », « feierabend » du téléphone ne sont pas une présence : l'écran voit « offen », le bureau peut noter « anwesend »", async () => {
    for (const st of ["unterwegs", "vorort", "feierabend"]) {
      await zeitbefundRepository.qualifizieren({ ...BASIS, status: "abwesend", grund: "krank", akteur: "A (erfunden)" });
      const alle = await sGet("state:anwesen", {}), k = Object.keys(alle)[0]; await sSet("state:anwesen", { ...alle, [k]: { ...alle[k], st, grund: "" } });
      await zeitbefundRepository.qualifizieren({ ...BASIS, status: "anwesend", grund: "", akteur: "B (erfunden)", erwartet: "offen" });
      expect((await praesenz()).st).toBe("anwesend");
    }
  });
  it("« Alle anwesend » porte « offen » comme état vu", () => {
    const z = { sid: "s", tag: "2026-11-09", person: { name: "X (erfunden)" }, ort: ORT, praesenz: { status: "offen" }, durchfuehrung: { status: "offen" } };
    expect(kastenAnwesendAuftrag({ zeilen: [z] }, { heute: "2026-11-11" }).auftraege[0].erwartet).toBe("offen");
    expect(kastenDurchfuehrungAuftrag({ zeilen: [z] }, { heute: "2026-11-11" }).auftraege[0].erwartet).toBe("offen");
  });
  it("témoin : B voyait « abwesend » et pose « anwesend » — passe ; sans `erwartet` — passe", async () => {
    await zeitbefundRepository.qualifizieren({ ...BASIS, status: "abwesend", grund: "krank", akteur: "A (erfunden)" });
    await zeitbefundRepository.qualifizieren({ ...BASIS, status: "anwesend", grund: "", akteur: "B (erfunden)", erwartet: "abwesend" });
    expect((await praesenz()).st).toBe("anwesend");
    await zeitbefundRepository.qualifizieren({ ...BASIS, status: "abwesend", grund: "krank", akteur: "A (erfunden)" });
    expect((await praesenz()).st).toBe("abwesend");
  });
});

describe("REV-ZB-19 · Durchführung", () => {
  const setzen = (status, akteur, extra = {}) => zeitbefundRepository.durchfuehrungSetzen({ ...BASIS, schichtDatum: BASIS.tag, status, akteur, ...extra });
  it("B (écran « offen ») ne remplace pas le « nicht durchgeführt » posé par A entre-temps", async () => {
    await setzen("nicht_durchgefuehrt", "A (erfunden)", { grundId: "krank", notiz: "krank (erfunden)", erwartet: "offen" });
    expect((await durch()).st).toBe("nicht_durchgefuehrt");
    await expect(setzen("durchgefuehrt", "B (erfunden)", { erwartet: "offen" })).rejects.toThrow(DURCHFUEHRUNG_INZWISCHEN);
    expect((await durch()).st).toBe("nicht_durchgefuehrt");
  });
  it("témoin : B voyait « nicht durchgeführt » — passe", async () => {
    await setzen("nicht_durchgefuehrt", "A (erfunden)", { grundId: "krank", notiz: "krank (erfunden)" });
    await setzen("durchgefuehrt", "B (erfunden)", { erwartet: "nicht_durchgefuehrt" });
    expect((await durch()).st).toBe("durchgefuehrt");
  });
});

describe("REV-ZB-19 · Ist « Speichern »", () => {
  const ist = async () => Object.values((await sGet("state:ist", {})) || {}).filter(Boolean)[0] || null;
  it("case vide à l'écran, un autre a saisi 07:00–17:00 entre-temps : refus, sa saisie reste", async () => {
    await zeitbefundRepository.istSetzen({ ...BASIS, von: "07:00", bis: "17:00", akteur: "A (erfunden)" });
    await expect(zeitbefundRepository.istSetzen({ ...BASIS, von: "07:00", bis: "15:00", akteur: "B (erfunden)", erwartet: { von: "", bis: "", pause: null } }))
      .rejects.toThrow(/inzwischen geändert/);
    expect((await ist()).bis).toBe("17:00");
  });
  it("témoin : case vide vue, case vide en magasin — la saisie passe", async () => {
    await zeitbefundRepository.istSetzen({ ...BASIS, von: "07:00", bis: "15:00", akteur: "B (erfunden)", erwartet: { von: "", bis: "", pause: null } });
    expect((await ist()).bis).toBe("15:00");
  });
});
