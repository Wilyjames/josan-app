// ============================================================
//  M9 L5-v2 (30.11.2026) · C20 — la DÉCISION sur une absence (genehmigt / abgelehnt) retire les cloches « Neu: … »
//  `antrag:<id>…` des bureaux, sous abwesenheit:entscheid_glocke_weg_1130 (hier : seul le balai manuel,
//  notifications/aufraeumen.js:284). Même chemin que le retrait du MA (rueckzugGlocke.js), même règle que le balai
//  (une Krankmeldung accordée qui court encore garde sa cloche). ROUGE sur 1b488acf75 (rien n'est retiré), VERT
//  sur la pointe. AUS = rien. Une décision sur une autre demande ne touche pas celle-ci. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo, sSet } from "../../lib/storage.js";
import { queryClient } from "../../data/queryClient.js";
import { antragGlockenIds } from "../../modules/antraege/logic.js";

const H = vi.hoisted(() => ({ schalter: {}, weg: vi.fn(async () => ({ entfernt: 0 })) }));
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => H.schalter[d] === "an" }));
vi.mock("../../modules/notifications/repository.js", async (orig) => {
  const o = await orig();
  return { ...o, notificationsRepository: { ...o.notificationsRepository, zurueckziehenAlle: H.weg } };
});

const { abwesenheitTor, ABWESENHEIT_KEY } = await import("../../modules/abwesenheit/repository.js");
await import("../../modules/notifications/repository.js");   // déjà chargé : l'import dynamique de la porte se résout en quelques tours

const antrag = (extra = {}) => ({ id: "l5v2-u1", typ: "urlaub", name: "Testa Muster", status: "eingereicht",
  von: "2027-02-08", bis: "2027-02-12", ...extra });
const andere = antrag({ id: "l5v2-u2", name: "Erfa Beispiel", von: "2027-03-01", bis: "2027-03-02" });
const ruhe = async () => { for (let i = 0; i < 5; i++) await new Promise((r) => setTimeout(r, 5)); };
const schreibe = async (liste) => { await sSet(ABWESENHEIT_KEY, liste); return true; };
const entscheide = (id, status) => abwesenheitTor.entscheiden({ id, status, schreibe });
const ids = () => H.weg.mock.calls.map((c) => c[0]);

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  queryClient.clear();
  H.schalter = {}; H.weg.mockClear();
});

describe("C20 · la décision retire les cloches « Neu: … » de SA demande", () => {
  it("EIN · genehmigt : les cloches antrag:<id>… de tous les profils se retirent", async () => {
    H.schalter["abwesenheit:entscheid_glocke_weg_1130"] = "an";
    await sSet(ABWESENHEIT_KEY, [antrag(), andere]);
    const r = await entscheide("l5v2-u1", "genehmigt"); await ruhe();
    expect(r.ok).toBe(true);
    expect(ids()).toEqual([antragGlockenIds("l5v2-u1")]);
    expect(ids().flat().some((x) => x.includes("l5v2-u2"))).toBe(false);   // l'autre demande garde les siennes
  });
  it("EIN · abgelehnt : idem (une Krankmeldung refusée aussi)", async () => {
    H.schalter["abwesenheit:entscheid_glocke_weg_1130"] = "an";
    await sSet(ABWESENHEIT_KEY, [antrag({ typ: "krank", von: "2026-12-01", bis: "2026-12-03" }), andere]);
    await entscheide("l5v2-u1", "abgelehnt"); await ruhe();
    expect(ids()).toEqual([antragGlockenIds("l5v2-u1")]);
  });
  it("EIN · une décision sur une AUTRE demande ne retire rien de celle-ci", async () => {
    H.schalter["abwesenheit:entscheid_glocke_weg_1130"] = "an";
    await sSet(ABWESENHEIT_KEY, [antrag(), andere]);
    await entscheide("l5v2-u2", "genehmigt"); await ruhe();
    expect(ids()).toEqual([antragGlockenIds("l5v2-u2")]);
    expect(ids().flat().some((x) => x.includes("l5v2-u1"))).toBe(false);
  });
  it("EIN · un second clic sans effet ne rejoue rien", async () => {
    H.schalter["abwesenheit:entscheid_glocke_weg_1130"] = "an";
    await sSet(ABWESENHEIT_KEY, [antrag({ status: "genehmigt" })]);
    const r = await entscheide("l5v2-u1", "genehmigt"); await ruhe();
    expect(r.unveraendert).toBe(true);
    expect(H.weg).not.toHaveBeenCalled();
  });
  it("AUS (défaut) : la décision est la même, aucune cloche retirée", async () => {
    await sSet(ABWESENHEIT_KEY, [antrag(), andere]);
    const r = await entscheide("l5v2-u1", "genehmigt"); await ruhe();
    expect(r.ok).toBe(true);
    expect(H.weg).not.toHaveBeenCalled();
  });
  it("un écrivain qui échoue : rien n'est retiré", async () => {
    H.schalter["abwesenheit:entscheid_glocke_weg_1130"] = "an";
    await sSet(ABWESENHEIT_KEY, [antrag()]);
    const r = await abwesenheitTor.entscheiden({ id: "l5v2-u1", status: "genehmigt", schreibe: async () => false }); await ruhe();
    expect(r.ok).toBe(false);
    expect(H.weg).not.toHaveBeenCalled();
  });
});

describe("le module (pur) · la règle du balai", () => {
  it("une Krankmeldung ACCORDÉE qui court encore garde sa cloche ; finie, elle part ; autre statut : rien", async () => {
    const m = await import("../../modules/abwesenheit/rueckzugGlocke.js");
    expect(m.ENTSCHEID_GLOCKE_WEG).toBe("abwesenheit:entscheid_glocke_weg_1130");
    const k = antrag({ typ: "krank", von: "2026-11-30", bis: "2026-12-02" });
    expect(m.entscheidGlockenWeg(k, "genehmigt", "2026-12-01")).toEqual([]);
    expect(m.entscheidGlockenWeg(k, "genehmigt", "2026-12-02")).toEqual([]);
    expect(m.entscheidGlockenWeg(k, "genehmigt", "2026-12-03")).toEqual(antragGlockenIds("l5v2-u1"));
    expect(m.entscheidGlockenWeg(k, "abgelehnt", "2026-12-01")).toEqual(antragGlockenIds("l5v2-u1"));
    expect(m.entscheidGlockenWeg(antrag(), "storniert", "2026-12-01")).toEqual([]);
    expect(m.entscheidGlockenWeg({}, "genehmigt", "2026-12-01")).toEqual([]);
    // une porte de cloche qui lève ne fait pas lever la décision ; `ok` rendu tel quel
    const laden = () => ({ zurueckziehenAlle: async () => { throw new Error("offline"); } });
    expect(m.entscheidGlockenWegNach(true, antrag(), "genehmigt", { an: true, laden })).toBe(true);
    expect(m.entscheidGlockenWegNach(false, antrag(), "genehmigt", { an: true, laden })).toBe(false);
    await ruhe();
  });
  it("le jour de Berlin : 23:30Z le 02.12 est déjà le 03.12 à Berlin → la Krankmeldung finie le 02 rend sa cloche", async () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date("2026-12-02T23:30:00Z"));
    try {
      const m = await import("../../modules/abwesenheit/rueckzugGlocke.js");
      const k = antrag({ typ: "krank", von: "2026-11-30", bis: "2026-12-02" });
      expect(m.entscheidGlockenWeg(k, "genehmigt")).toEqual(antragGlockenIds("l5v2-u1"));
    } finally { vi.useRealTimers(); }
  });
});
