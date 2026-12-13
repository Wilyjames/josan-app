// ============================================================
//  Z1 · Q2 ligne 93 (13.12.2026) — 6.P4 « Abwesenheit : couverture » (clé zwilling:q2_konzept_1213) : pour une Urlaub à
//  accorder et pour un Ausfall sans motif, les remplaçants classés par effet — le moteur de HF3 (serveur), jamais un tarif,
//  jamais un motif. Données inventées (hotfix-regler-1213.welt.js).
//   ① les cases d'une personne sur une période : bonne semaine, bon bloc, bon jour, bon rang ; storniert exclue ;
//   ② le panneau : trois Schichten au plus, les rangs du serveur, le refus du serveur en allemand, AUS : rien, rien demandé ;
//      la porte RPC appelée avec la case exacte (Urlaub) ou le fait (Ausfall) ;
//   ③ l'aperçu Urlaub (raccord 7) : AUS = la carte d'hier à l'octet ; AN = la carte d'hier + « Deckung » ;
//      aucune Schicht dans la période : rien de plus ;
//   ④ la bande Zwilling : un fait « ausfall » de la file porte son panneau (classique et premium) ; AUS à l'octet ;
//      un autre fait, ou un écran de paie : rien.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const KARTE = { an: new Set() };
vi.mock("../../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, schalterAn: (k) => KARTE.an.has(k) };
});

import { Q2_SCHALTER } from "../q2/schalter.js";
import { zellenImZeitraum, MAX_SCHICHTEN } from "../q2/abwesenheitErsatz.js";
import AbwesenheitErsatz from "../q2/AbwesenheitErsatz.jsx";
import ImpaktVorschau from "../etape5/ImpaktVorschau.jsx";
import ZwillingModulBand from "../etape5/ZwillingModulBand.jsx";
import { MODUL_BAND_SCHALTER } from "../etape5/schalter.js";
import { PREMIUM_SCHALTER } from "../premium/schalter.js";
import { ersatzNachWirkung, ersatzFuerAusfall } from "../verhalten/ersatzNachWirkung.js";
import { planWochen } from "./hotfix-regler-1213.welt.js";

const HEUTE = "2026-12-16";
const WEEKS = planWochen(HEUTE);   // 07.12., 14.12., 21.12. — « Person n10 (erfunden) » : Baustelle Nord, lundi–jeudi de la semaine du 14.12.
const an = (...k) => { KARTE.an = new Set(k); };
beforeEach(() => { KARTE.an = new Set(); });

const OPT = { optionen: [{ rang: 1, name: "Ersatz A (erfunden)", text: "Woche: 16 h · frei an diesem Tag" }, { rang: 2, name: "Ersatz B (erfunden)", text: "Woche: 24 h" }],
  grund: null, weitere: 2, ausgeschlossen: { eingeplant: 3, abwesend: 1 } };
const REFUS = { fehler: true, code: "55000", text: "Ersatzvorschläge sind gerade ausgeschaltet." };

describe("① les cases d'une personne", () => {
  it("bonne semaine, bloc, jour, rang ; hors période : rien ; nom inconnu : rien", () => {
    const z = zellenImZeitraum(WEEKS, { name: "Person n10 (erfunden)", von: "2026-12-15", bis: "2026-12-16" });
    expect(z).toEqual([
      { tag: "KW-erfunden-1", block: 0, tagnr: 1, pi: 0, datum: "2026-12-15", baustelle: "Baustelle Nord · Gleis 3" },
      { tag: "KW-erfunden-1", block: 0, tagnr: 2, pi: 0, datum: "2026-12-16", baustelle: "Baustelle Nord · Gleis 3" },
    ]);
    expect(zellenImZeitraum(WEEKS, { name: "Person n10 (erfunden)", von: "2026-12-19", bis: "2026-12-20" })).toEqual([]);
    expect(zellenImZeitraum(WEEKS, { name: "Niemand", von: "2026-12-14", bis: "2026-12-20" })).toEqual([]);
    expect(zellenImZeitraum(null, { name: "x", von: "2026-12-14" })).toEqual([]);
  });
  it("une Schicht storniert ne compte pas", () => {
    const w = JSON.parse(JSON.stringify(WEEKS));
    w[1].blocks[0].days[1].status = "storniert";
    expect(zellenImZeitraum(w, { name: "Person n10 (erfunden)", von: "2026-12-15", bis: "2026-12-16" }).map((x) => x.datum)).toEqual(["2026-12-16"]);
  });
});

describe("② le panneau", () => {
  const Z = zellenImZeitraum(WEEKS, { name: "Person n10 (erfunden)", von: "2026-12-14", bis: "2026-12-17" });
  const schl = (z) => `${z.tag}|${z.block}|${z.tagnr}|${z.pi}`;
  it("AUS : rien rendu", () => {
    expect(r(h(AbwesenheitErsatz, { zellen: Z, start: {} }))).toBe("");
    expect(r(h(AbwesenheitErsatz, { faktId: "ereignis:ausfall:x", start: {} }))).toBe("");
  });
  it("AN : trois Schichten au plus, les rangs du serveur, le refus en allemand, « weitere »", () => {
    an(Q2_SCHALTER);
    expect(Z.length).toBe(4);
    const x = r(h(AbwesenheitErsatz, { zellen: Z, start: { [schl(Z[0])]: OPT, [schl(Z[1])]: REFUS } }));
    expect(x).toContain("Deckung: Ersatz nach Wirkung");
    expect((x.match(/class="zae-schicht"/g) || []).length).toBe(MAX_SCHICHTEN);
    expect(x).toContain("Ersatz A (erfunden)"); expect(x).toContain("Woche: 16 h · frei an diesem Tag");
    expect(x).toContain("2 weitere frei · 3 schon eingeplant · 1 abwesend");
    expect(x).toContain("Ersatzvorschläge sind gerade ausgeschaltet.");
    expect(x).toContain("Wird gerechnet");   // la 3e case : pas encore de réponse
    expect(x).toContain("1 weitere Schicht — im Wochenplan");
    expect(x).toContain("14.12. · Baustelle Nord · Gleis 3");
    expect(x.replace("Kein Abwesenheitsgrund, kein Lohnsatz.", "")).not.toMatch(/\bLohn|\bSatz|€|krank|Urlaub/i);   // seule la phrase qui le promet (« Ersatz » n est pas un Satz)
    const a = r(h(AbwesenheitErsatz, { faktId: "ereignis:ausfall:schicht:abc", start: { "fakt:ereignis:ausfall:schicht:abc": OPT } }));
    expect(a).toContain("Ersatz B (erfunden)");
  });
  it("la porte RPC : la case exacte (Urlaub), le fait (Ausfall) ; une case hors borne n'appelle rien", async () => {
    const rpc = vi.fn(async () => ({ data: { optionen: [], grund: "niemand_frei" }, error: null }));
    await ersatzNachWirkung(Z[0], { rpc });
    await ersatzFuerAusfall("ereignis:ausfall:schicht:abc", { rpc });
    const calls = rpc.mock.calls.map((c) => c.slice(0, 2));
    expect(calls[0][0]).toBe("zwilling_ersatz_optionen");
    expect(calls[0][1]).toEqual({ p_tag: "KW-erfunden-1", p_block: 0, p_tagnr: 0, p_pi: 0 });
    expect(calls[1]).toEqual(["zwilling_ersatz_fuer_fakt", { p_fakt: "ereignis:ausfall:schicht:abc" }]);
    const n = rpc.mock.calls.length;
    expect((await ersatzNachWirkung({ tag: "x", block: 0, tagnr: 9, pi: 0 }, { rpc })).code).toBe("22023");
    expect(rpc.mock.calls.length).toBe(n);
  });
});

describe("③ l'aperçu Urlaub (raccord 7)", () => {
  const P = { geste: "urlaub", antrag: { id: "u1", typ: "urlaub", name: "Person n10 (erfunden)", von: "2026-12-15", bis: "2026-12-16" }, weeks: WEEKS, an: true, welt: {}, profil: "verwaltung", lektionen: [] };
  it("AUS : la carte d'hier à l'octet ; AN : la carte d'hier + « Deckung »", () => {
    const hier = r(h(ImpaktVorschau, P));
    expect(hier).toContain("Was diese Entscheidung bewirkt");
    an(Q2_SCHALTER);
    const x = r(h(ImpaktVorschau, P));
    const karte = x.slice(0, x.indexOf('<section class="zae"'));   // la carte AN porte aussi la 3e option (ligne 89) : sans elle, celle d'hier
    expect(hier).not.toContain("zwilling.abwesenheit-ersatz");
    expect((karte.match(/class="ziv-o"/g) || []).length).toBe(3);   // Genehmigen, Ablehnen, In Prüfung lassen (ligne 89)
    expect(karte).toContain("Was diese Entscheidung bewirkt");
    expect(x.slice(karte.length)).toMatch(/^<section class="zae" data-anker="zwilling.abwesenheit-ersatz"/);
    expect(x).toContain("15.12. · Baustelle Nord · Gleis 3");
  });
  it("aucune Schicht dans la période : rien de plus", () => {
    an(Q2_SCHALTER);
    const leer = { ...P, antrag: { ...P.antrag, von: "2026-12-19", bis: "2026-12-20" } };
    expect(r(h(ImpaktVorschau, leer))).not.toContain("Deckung");
  });
});

describe("④ la bande Zwilling : le fait « ausfall »", () => {
  const AUSFALL = { id: "ereignis:ausfall:schicht:0a1b2c3d4e5f6a7b", regel: "ausfall", schwere: "orange", text: "Schicht am 15.12. ist offen", ziel: "plan",
    anker: null, anzahl: null, beleg: {}, nichtGemessen: false, zwillingVia: "zustand", zustandQuelle: "ereignis" };
  const ANDER = { ...AUSFALL, id: "x2", regel: "einweisung_fehlt", text: "Einweisung fehlt" };
  const band = (p = {}) => r(h(ZwillingModulBand, { view: "plan", drole: "einsatzleiter", faelle: [AUSFALL, ANDER], ansichten: ["plan"], listeOffen: true, go: () => {}, ...p }));
  it("AUS à l'octet ; AN : le panneau sous le fait « ausfall » seul ; classique et premium ; paie : rien", () => {
    for (const premium of [[], [PREMIUM_SCHALTER]]) {
      an(MODUL_BAND_SCHALTER, ...premium);
      const hier = band();
      an(MODUL_BAND_SCHALTER, ...premium, Q2_SCHALTER);
      const x = band();
      expect((x.match(/data-anker="zwilling.abwesenheit-ersatz"/g) || []).length).toBe(1);
      expect(x.replace(/<section class="zae"[\s\S]*?<\/section>/, "")).toBe(hier);
      expect(band({ view: "lohn", faelle: [AUSFALL] })).not.toContain("zwilling.abwesenheit-ersatz");
    }
  });
});
