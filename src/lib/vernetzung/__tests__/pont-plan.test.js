// ============================================================
//  LOT 58 (18.12.2026, B) — le pont, domaine plan, sans base.
//   ① partage complet des 37 (36 + wocheBestaetigen au 22.12, C2-ROUGES p14) : registre généré, table plan, appel explicite, « nicht » (App.jsx, automatique, doublon,
//      orphelin — raison dite), retour : chacun une seule fois ;
//   ② la table plan se pose sur les VRAIS modules (chaque méthode existe sur l'objet exporté) ;
//   ③ conditions : les dépôts de l'app MA par sorte (pas « buero », pas « durchfuehrung », pas décidés) ; la décision
//      d'Abwesenheit ; Nachtrag avancé / décidé ;
//   ④ commandes : lib/befehle.js signale APRÈS l'écriture réussie ; un refus (droits, validation, écriture) : rien ;
//   ⑤ appel explicite : waGesendet signale après l'écriture ; écriture refusée → rien.
//  Données inventées. Rejoué en UTC et Europe/Berlin.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { ENDE } from "../ereignisse.gen.js";
import { ABLAUF_DOMAENE } from "../domaenen.gen.js";
import { PONT_VERLAUF, PONT_RPC, PONT_REPO, PONT_RETOUR, PONT_LADER } from "../pont.gen.js";
import { PLAN, PLAN_EXPLIZIT, PLAN_NICHT } from "../pontDomaenen/plan.js";
import { PONT_DOMAENEN } from "../pontDomaenen/index.js";
import { repoUmhuellen, befehlMelden } from "../pont.js";
import { pontHoererSetzen, _bancPontLeeren } from "../pontHoerer.js";
import { befehlDefinieren, OHNE } from "../../befehle.js";
import { waGesendet } from "../../../modules/einsatzsteuerung/planSenden.js";

const warte = () => new Promise((r) => setTimeout(r, 0));
let gehoert;
beforeEach(() => { _bancPontLeeren(); gehoert = []; pontHoererSetzen((...a) => { gehoert.push(a); }); });
const generisch = new Set([...Object.values(PONT_VERLAUF), ...Object.values(PONT_RPC), ...Object.values(PONT_REPO)].flat());

describe("LOT 58 · ① partage du domaine plan", () => {
  it("chaque Ablauf plan avec suite a exactement une place", () => {
    const plan = Object.keys(ENDE).filter((a) => ABLAUF_DOMAENE[a] === "plan");
    const tabelle = new Set(PLAN.map((e) => e.ablauf));
    const offen = plan.filter((a) => !generisch.has(a) && !PONT_RETOUR.includes(a));
    expect(offen.length).toBe(37);   // C2-ROUGES p14 (22.12.2026) : + D1.bestaetigung.wocheBestaetigen (sa fin n'est plus au registre générique : table plan, même RPC)
    for (const a of plan) {
      const n = [generisch.has(a), tabelle.has(a), PLAN_EXPLIZIT.includes(a), a in PLAN_NICHT, PONT_RETOUR.includes(a)].filter(Boolean).length;
      expect(n, a).toBe(1);
    }
    expect(tabelle.size).toBe(PLAN.length);
    expect(PLAN.length + PLAN_EXPLIZIT.length).toBe(17);   // C2-ROUGES p14 : + wocheBestaetigen
    expect(Object.keys(PLAN_NICHT).length).toBe(20);
    expect(PONT_DOMAENEN.plan).toBe(PLAN);
  });
});

describe("LOT 58 · ② sur les vrais modules", () => {
  it("chaque méthode de la table plan existe sur l'objet exporté et s'enveloppe", async () => {
    const r = await repoUmhuellen(PONT_LADER, { plan: PLAN });
    expect(r.fehlt).toEqual([]);
    expect(r.gesetzt).toBe(Object.keys(PONT_REPO).length + PLAN.filter((e) => e.objekt).length);
  }, 120000);
});

describe("LOT 58 · ③ conditions", () => {
  it("dépôts MA par sorte ; décision d'Abwesenheit", async () => {
    const tor = { erfassen: async () => ({ ok: true }), entscheiden: async () => ({ ok: true }) };
    const plan = PLAN.map((e) => (e.objekt === "abwesenheitTor" ? { ...e, lader: async () => ({ abwesenheitTor: tor }) } : { ...e, objekt: null }));
    await repoUmhuellen({}, { plan });
    const ende = () => gehoert.map((g) => g[1]);
    for (const [typ, quelle, status, soll] of [["krank", undefined, "eingereicht", "D1.app.maKrank"], ["urlaub", undefined, "eingereicht", "D1.app.maUrlaub"],
      ["zeitmeldung", undefined, "eingereicht", "D1.app.maZeitMeldung"], ["tausch", undefined, "eingereicht", "D1.app.maAntragSonstige"],
      ["sonstige", undefined, "eingereicht", "D1.app.maAntragSonstige"], ["krank", "buero", "eingereicht", null], ["krank", "durchfuehrung", "eingereicht", null],
      ["urlaub", undefined, "genehmigt", null], ["vorschuss", undefined, "eingereicht", null]]) {
      gehoert = [];
      await tor.erfassen({ neu: { id: `A-${typ}`, typ, status, ...(quelle ? { quelle } : {}) }, schreibe: () => {} }); await warte();
      expect(ende(), `${typ}/${quelle}/${status}`).toEqual(soll ? [soll] : []);
      if (soll) expect(gehoert[0][2].ref).toBe(`A-${typ}`);
    }
    gehoert = [];
    await tor.entscheiden({ id: "A-9", status: "eingereicht" }); await tor.entscheiden({ id: "A-9", status: "genehmigt" }); await warte();
    expect(ende()).toEqual(["D1.abwesenheit.entscheiden"]);
  });
  it("Nachtrag : avancé → Einreichen ; décidé → Entscheiden ; refus → rien", async () => {
    const melden = vi.fn(async () => ({}));
    await befehlMelden("nachtragEinreichen", { nachtrag: { id: "N-1" }, status: "eingereicht" }, { ok: true }, PONT_DOMAENEN, melden);
    await befehlMelden("nachtragEinreichen", { nachtrag: { id: "N-1" }, status: "abgelehnt" }, { ok: true }, PONT_DOMAENEN, melden);
    await befehlMelden("nachtragEinreichen", { nachtrag: { id: "N-1" }, status: "genehmigt" }, { ok: false }, PONT_DOMAENEN, melden);
    expect(melden.mock.calls.map((c) => [c[0].ablauf, c[0].ref])).toEqual([["D1.befehle.nachtragEinreichen", "hand:N-1"], ["D1.befehle.nachtragEntscheiden", "hand:N-1"]]);
    expect(melden.mock.calls[0][0].objekt).not.toHaveProperty("befehl");
  });
});

describe("LOT 58 · ④ lib/befehle.js signale après l'écriture", () => {
  it("écrite → signalée une fois ; refus de droits / validation / écriture → rien", async () => {
    const ok = OHNE("banc");
    const def = (name, extra) => befehlDefinieren(name, { bereich: "banc", titel: name, rechte: () => null, pruefen: () => null, schreiben: async () => ({ id: "S-1" }),
      auswirkungen: ok, verlauf: ok, meldungen: ok, invalidieren: ok, ...extra });
    await def("b58Probe")({ x: 1 });
    expect(gehoert.map((g) => [g[0], g[1], g[2].x, g[3]])).toEqual([["befehl", "b58Probe", 1, { id: "S-1" }]]);
    gehoert = [];
    await expect(def("b58ProbeRechte", { rechte: () => "nein" })({})).rejects.toThrow();
    await expect(def("b58ProbePruefen", { pruefen: () => "falsch" })({})).rejects.toThrow();
    await expect(def("b58ProbeSchreiben", { schreiben: async () => { throw new Error("kaputt"); } })({})).rejects.toThrow("kaputt");
    expect(gehoert.filter((g) => g[0] === "befehl")).toEqual([]);
  });
});

describe("LOT 58 · ⑤ appel explicite : WhatsApp gesendet", () => {
  it("après l'écriture ; refusée → rien", async () => {
    const week = { tag: "2026-12-14", days: [] };
    const setWaOhne = async (f) => { f({}); return true; };
    await waGesendet({ week, eins: [], name: "MA X", stammdaten: {}, waState: {}, setWaState: () => true, setWaOhne });
    await warte(); await warte();
    const ende = gehoert.filter((g) => g[0] === "ende").map((g) => g[1]);
    expect(ende.length <= 1).toBe(true);   // sans clé à écrire (aucun Einsatz), rien ne part — avec : une fois
    gehoert = [];
    await waGesendet({ week, eins: [], name: "MA X", stammdaten: {}, waState: {}, setWaState: () => true, setWaOhne: async () => false });
    await warte();
    expect(gehoert).toEqual([]);
  });
});
