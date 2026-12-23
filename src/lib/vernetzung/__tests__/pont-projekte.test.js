// ============================================================
//  LOT 60 (18.12.2026, B) — le pont, domaine projekte, sans base.
//   ① partage complet des 21 (table projekte, explicites, « nicht » avec raison, registre, retour : une seule place) ;
//   ② les méthodes des dépôts exportés existent et s'enveloppent ;
//   ③ RPC bautagebuch_schreiben : la réponse sans erreur signale, l'erreur rien ;
//   ④ Nachtrag-Modell : par statut ; l'appel de la commande (avec rechnungNr, LOT 58) n'est pas celui du panneau ;
//   ⑤ Akten, Dokumentation « kunde », mode LN : chacun sa condition ;
//   ⑥ les trois appels explicites sont dans le code et passent par pontEnde.
//  Données inventées. Rejoué en UTC et Europe/Berlin.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { ENDE } from "../ereignisse.gen.js";
import { ABLAUF_DOMAENE } from "../domaenen.gen.js";
import { PONT_VERLAUF, PONT_RPC, PONT_REPO, PONT_RETOUR, PONT_LADER } from "../pont.gen.js";
import { PROJEKTE, PROJEKTE_EXPLIZIT, PROJEKTE_NICHT } from "../pontDomaenen/projekte.js";
import { PONT_DOMAENEN } from "../pontDomaenen/index.js";
import { PLAN } from "../pontDomaenen/plan.js";
import { repoUmhuellen, rpcUmhuellen } from "../pont.js";
import { pontHoererSetzen, pontEnde, _bancPontLeeren } from "../pontHoerer.js";

const warte = () => new Promise((r) => setTimeout(r, 0));
let gehoert;
beforeEach(() => { _bancPontLeeren(); gehoert = []; pontHoererSetzen((...a) => { gehoert.push(a); }); });
const generisch = new Set([...Object.values(PONT_VERLAUF), ...Object.values(PONT_RPC), ...Object.values(PONT_REPO)].flat());
const ende = () => gehoert.filter((g) => g[0] === "ende").map((g) => [g[1], g[2].ref]);
const mitLader = (objekte) => PROJEKTE.filter((e) => e.objekt).map((e) => ({ ...e, lader: async () => objekte }));

describe("LOT 60 · ① partage du domaine projekte", () => {
  it("chaque Ablauf projekte avec suite a exactement une place", () => {
    const pj = Object.keys(ENDE).filter((a) => ABLAUF_DOMAENE[a] === "projekte");
    const tabelle = new Set(PROJEKTE.map((e) => e.ablauf));
    expect(pj.filter((a) => !generisch.has(a) && !PONT_RETOUR.includes(a)).length).toBe(22);   // 23.12 : + projektAufsetzen, dont la fin n'est plus un retour (pas 7)
    for (const a of pj) expect([generisch.has(a), tabelle.has(a), PROJEKTE_EXPLIZIT.includes(a), a in PROJEKTE_NICHT, PONT_RETOUR.includes(a)].filter(Boolean).length, a).toBe(1);
    expect(PROJEKTE.length).toBe(7); expect(PROJEKTE_EXPLIZIT.length).toBe(4); expect(Object.keys(PROJEKTE_NICHT).length).toBe(11);
    expect(PONT_DOMAENEN.projekte).toBe(PROJEKTE);
  });
  it("les doublons nommés sont bien dans la table plan (LOT 58)", () => {
    const plan = new Set(PLAN.map((e) => e.ablauf));
    expect(plan.has("D1.befehle.nachtragEinreichen") && plan.has("D1.befehle.nachtragEntscheiden")).toBe(true);
  });
});

describe("LOT 60 · ② sur les vrais modules", () => {
  it("projekteRepository, aktenRepository, dokumentationRepository : les méthodes existent et s'enveloppent", async () => {
    const r = await repoUmhuellen(PONT_LADER, { projekte: PROJEKTE });
    expect(r.fehlt).toEqual([]); expect(r.gesetzt).toBe(Object.keys(PONT_REPO).length + PROJEKTE.filter((e) => e.objekt).length);
  }, 120000);
});

describe("LOT 60 · ③ RPC bautagebuch_schreiben", () => {
  it("sans erreur → signalé ; erreur → rien", async () => {
    let fehler = false;
    const c = { rpc: () => ({ then: (ok) => Promise.resolve(fehler ? { data: null, error: { code: "42501" } } : { data: { ok: true }, error: null }).then(ok) }) };
    expect(rpcUmhuellen(c, { projekte: PROJEKTE })).toBe(true);
    await c.rpc("bautagebuch_schreiben", { p_id: "BT-1", p_week: "2026-W51", p_bi: 0, p_d: 1, p_eintrag: {} });
    fehler = true; await c.rpc("bautagebuch_schreiben", { p_id: "BT-2" });
    await warte();
    expect(ende()).toEqual([["D2.bautagebuch.eintrag", "BT-1"]]);
  });
});

describe("LOT 60 · ④ Nachtrag-Modell", () => {
  it("eingereicht → beantragt ; genehmigt/abgelehnt → entschieden ; pas intermédiaire et appel de la commande → rien", async () => {
    const repo = { nachtragStatus: async (id, status) => ({ id, status }) };
    await repoUmhuellen({}, { projekte: mitLader({ projekteRepository: repo }) });
    await repo.nachtragStatus("N-1", "pruefung", "PM", "", { istGf: false });
    await repo.nachtragStatus("N-1", "eingereicht", "PM", "", { istGf: false, preiseFix: {} });
    await repo.nachtragStatus("N-2", "genehmigt", "GF", "ok", { istGf: true });
    await repo.nachtragStatus("N-3", "abgelehnt", "GF", "zu teuer", { istGf: true });
    await repo.nachtragStatus("N-4", "eingereicht", "PM", "", { istGf: false, rechnungNr: "" });   // la commande (LOT 58)
    await repo.nachtragStatus("N-5", "genehmigt", "GF", "", { istGf: true, rechnungNr: "" });
    await warte();
    expect(ende()).toEqual([["projekte.ablauf.nachtragBeantragen", "N-1"], ["projekte.ablauf.nachtragEntscheiden", "N-2"], ["projekte.ablauf.nachtragEntscheiden", "N-3"]]);
  });
  it("un refus du dépôt (exception) → rien", async () => {
    const repo = { nachtragStatus: async () => { throw new Error("Unbekannter Status"); } };
    await repoUmhuellen({}, { projekte: mitLader({ projekteRepository: repo }) });
    await expect(repo.nachtragStatus("N-9", "eingereicht", "PM", "", {})).rejects.toThrow();
    await warte();
    expect(ende()).toEqual([]);
  });
});

describe("LOT 60 · ⑤ Akten, Dokumentation, mode LN", () => {
  it("chacun sa condition", async () => {
    const akten = { konsolidieren: async ({ gruppe }) => (gruppe === "neu" ? { neu: true, eintrag: { nummer: "AKTE-7" } } : gruppe === "alt" ? { neu: false, eintrag: { nummer: "AKTE-1" } } : { mehrdeutig: ["AKTE-1", "AKTE-2"] }),
      setzen: async (register) => register };
    const doku = { erstellen: async (a) => ({ id: `DOK-${a.variante || "intern"}` }) };
    const projekte = { aendern: async (id, patch) => ({ id, ...patch }), nachtragStatus: async () => ({}) };
    await repoUmhuellen({}, { projekte: mitLader({ aktenRepository: akten, dokumentationRepository: doku, projekteRepository: projekte }) });
    for (const g of ["neu", "alt", "mehr"]) await akten.konsolidieren({ gruppe: g });
    await akten.setzen({ eintraege: [] }, { grund: "Akte AKTE-7 gewählt (mehrere Akten berührt)" });
    await akten.setzen({ eintraege: [] }, { grund: "Register bereinigt" });
    await doku.erstellen({ abteilungId: "A-1", datum: "2026-12-18" });
    await doku.erstellen({ abteilungId: "A-1", datum: "2026-12-18", variante: "kunde" });
    await projekte.aendern("P-1", { name: "X" });
    await projekte.aendern("P-1", { ln_modus: "infrago_buero" });
    await projekte.aendern("P-2", { ln_buchstabe: "B" });
    await warte();
    expect(ende()).toEqual([["projekte.ablauf.akteAnlegen", "AKTE-7"], ["projekte.ablauf.akteWaehlen", "Akte AKTE-7 gewählt (mehrere Akten berührt)"],
      ["D2.bautagebuch.freigabe", "DOK-kunde"], ["projekte.ablauf.projektModusSetzen", "P-1"], ["projekte.ablauf.projektModusSetzen", "P-2"]]);
  });
});

describe("LOT 60 · ⑥ appels explicites", () => {
  it("chaque fin explicite est appelée dans son module", () => {
    const ORT = {
      "D2.anschlaege.erinnern": "src/modules/anschlaege/hooks.js",
      "D2.projektierung.schichtAusPlan": "src/modules/projektierung/components/PlanungAusSipla.jsx",
      "D2.projektierung.planLesen": "src/modules/projektierung/components/ProjektierungBereich.jsx",
      "projekte.ablauf.projektAufsetzen": "src/modules/projekte/vertragsdaten.js",
    };
    expect(Object.keys(ORT).sort()).toEqual([...PROJEKTE_EXPLIZIT].sort());
    for (const [a, f] of Object.entries(ORT)) {
      const code = readFileSync(f, "utf8");
      expect(code.includes(`pontEnde("${a}"`), a).toBe(true);
      expect(code.includes('from "../../lib/vernetzung/pontHoerer.js"') || code.includes('from "../../../lib/vernetzung/pontHoerer.js"'), f).toBe(true);
    }
  });
  it("pontEnde passe par l'oreille (et rien sans oreille)", () => {
    pontEnde("D2.anschlaege.erinnern", "A-1");
    expect(ende()).toEqual([["D2.anschlaege.erinnern", "A-1"]]);
    _bancPontLeeren(); gehoert = [];
    pontEnde("D2.anschlaege.erinnern", "A-2");
    expect(ende()).toEqual([]);
  });
});
