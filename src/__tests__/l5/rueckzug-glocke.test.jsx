// ============================================================
//  M9 L5 (30.11.2026) · C20/C21 étape 4 — le Mitarbeiter reprend sa demande d'absence non tranchée : sous
//  abwesenheit:rueckzug_glocke_1130, les cloches « Neu: … » du cycle se retirent et chaque décideur reçoit
//  « … zurückgezogen » (typ antrag_entfallen, comme entfallenFolgen des sonstige Anträge ; B05 du réseau l'entend).
//  ROUGE sur eab71a3d38 (aucune cloche n'est retirée ni envoyée), VERT sur la pointe. AUS = rien. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo, sSet } from "../../lib/storage.js";
import { queryClient } from "../../data/queryClient.js";
import { setActiveLang } from "../../i18n.js";
import { ABWESENHEIT_KEY } from "../../modules/abwesenheit/repository.js";
import { antragGlockenEmpfaenger, antragGlockenIds } from "../../modules/antraege/logic.js";

const H = vi.hoisted(() => ({ schalter: {}, antworten: [], toasts: [],
  weg: vi.fn(async () => ({ entfernt: 0 })), sende: vi.fn(async () => ({})) }));
vi.mock("react", async (orig) => ({ ...(await orig()), useState: (v) => [v, () => {}] }));
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => H.schalter[d] === "an" }));
vi.mock("../../lib/frage.js", () => ({ frage: async () => H.antworten.shift() }));
vi.mock("../../modules/notifications/repository.js", async (orig) => {
  const o = await orig();
  return { ...o, notificationsRepository: { ...o.notificationsRepository, zurueckziehenAlle: H.weg, sendeAlle: H.sende } };
});

const { default: MaAntragZurueckziehen } = await import("../../modules/abwesenheit/components/MaAntragZurueckziehen.jsx");

const ICH = "Testa Muster";
const antrag = (extra = {}) => ({ id: "l5-u1", typ: "urlaub", name: ICH, status: "eingereicht",
  von: "2026-12-07", bis: "2026-12-11", grund: "erfunden", ...extra });
const klick = (a = antrag()) => MaAntragZurueckziehen({ antrag: a, name: ICH, toast: (t, x) => H.toasts.push([t, x]), nurLesen: false }).props.onClick();
const ruhe = async () => { for (let i = 0; i < 10; i++) await Promise.resolve(); };
const glocken = () => H.sende.mock.calls.flatMap((c) => c[0] || []);

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  queryClient.clear(); setActiveLang("de");
  H.schalter = { "abwesenheit:selbstrueckzug": "an" }; H.antworten = []; H.toasts = [];
  H.weg.mockClear(); H.sende.mockClear();
});

describe("C20/C21 · retrait d'une demande d'absence non tranchée", () => {
  it("EIN : les cloches du cycle se retirent, chaque décideur reçoit « Urlaubsantrag zurückgezogen », sans le motif", async () => {
    H.schalter["abwesenheit:rueckzug_glocke_1130"] = "an";
    await sSet(ABWESENHEIT_KEY, [antrag()]);
    H.antworten = [true, { ok: true, text: "Motif privé erfunden" }];
    await klick(); await ruhe();
    expect(H.weg).toHaveBeenCalledTimes(1);
    expect(H.weg.mock.calls[0][0]).toEqual(antragGlockenIds("l5-u1"));
    const g = glocken();
    expect(g.map((x) => x.an).sort()).toEqual(antragGlockenEmpfaenger("urlaub").map((d) => "dispo:" + d).sort());
    expect(g.length).toBeGreaterThan(0);
    for (const x of g) {
      expect(x).toMatchObject({ typ: "antrag_entfallen", prioritaet: "info", titel: "Urlaubsantrag zurückgezogen", ziel: { view: "antr" } });
      expect(x.text).toBe("Testa Muster · 07.12.2026 – 11.12.2026 — vom Mitarbeiter zurückgezogen");
      expect(x.id.startsWith("antrag-entfallen:l5-u1:dispo")).toBe(true);
      expect(JSON.stringify(x)).not.toContain("Motif");
      expect(antragGlockenIds("l5-u1")).not.toContain(x.id);
    }
  });
  it("une Krankmeldung reprise : « Krankmeldung zurückgezogen », jamais le motif", async () => {
    H.schalter["abwesenheit:rueckzug_glocke_1130"] = "an";
    await sSet(ABWESENHEIT_KEY, [antrag({ typ: "krank", von: "2026-12-07", bis: "2026-12-07" })]);
    H.antworten = [true, { ok: true, text: "Gesundheit erfunden" }];
    await klick(antrag({ typ: "krank", von: "2026-12-07", bis: "2026-12-07" })); await ruhe();
    const g = glocken();
    expect(g.length).toBeGreaterThan(0);
    for (const x of g) {
      expect(x.titel).toBe("Krankmeldung zurückgezogen");
      expect(x.text).toBe("Testa Muster · 07.12.2026 — vom Mitarbeiter zurückgezogen");
      expect(JSON.stringify(x)).not.toContain("Gesundheit");
    }
  });
  it("AUS (défaut) : le retrait est le même, aucune cloche retirée ni envoyée", async () => {
    await sSet(ABWESENHEIT_KEY, [antrag()]);
    H.antworten = [true, { ok: true, text: "erfunden" }];
    await klick(); await ruhe();
    expect(H.toasts.map((t) => t[0])).toContain("Antrag zurückgezogen");
    expect(H.weg).not.toHaveBeenCalled();
    expect(H.sende).not.toHaveBeenCalled();
  });
  it("un retrait refusé (demande tranchée entre-temps) ne sonne pas", async () => {
    H.schalter["abwesenheit:rueckzug_glocke_1130"] = "an";
    await sSet(ABWESENHEIT_KEY, [antrag({ status: "genehmigt" })]);   // l'écran montre encore « eingereicht »
    H.antworten = [true, { ok: true, text: "erfunden" }];
    await klick(antrag()); await ruhe();
    expect(H.toasts.map((t) => t[0])).toContain("Über diesen Antrag ist schon entschieden");
    expect(H.weg).not.toHaveBeenCalled();
    expect(H.sende).not.toHaveBeenCalled();
  });
});

describe("le module (pur)", () => {
  it("rien sans id ; une porte de cloche qui lève ne fait pas lever le retrait", async () => {
    const m = await import("../../modules/abwesenheit/rueckzugGlocke.js");
    expect(m.RUECKZUG_GLOCKE).toBe("abwesenheit:rueckzug_glocke_1130");
    expect(m.rueckzugGlocken({})).toEqual({ weg: [], neu: [] });
    const repo = { zurueckziehenAlle: async () => { throw new Error("offline"); }, sendeAlle: async () => { throw new Error("offline"); } };
    await expect(m.rueckzugMelden(antrag(), { repo, an: true })).resolves.toMatchObject({ weg: antragGlockenIds("l5-u1") });
    await expect(m.rueckzugMelden(antrag(), { repo, an: false })).resolves.toBe(null);
  });
});
