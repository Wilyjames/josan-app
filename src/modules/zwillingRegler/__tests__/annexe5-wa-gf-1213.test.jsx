// ============================================================
//  Z1 · HF3 annexe 5 (13.12.2026) — trois comportements du chapitre 6 (clé zwilling:modul_verhalten_1213).
//   ① WhatsApp « Wann erinnern? » : le moment de la relance d'après l'habitude (lent : maintenant ; sinon 48 Std. avant la
//      première Schicht sans réponse ; sans habitude : le Standard, dit) ; AUS : rien rendu, rien lu
//   ② Zahlen-Cockpit : le Leitstand en tête (les deux clés), monté sur des lignes existantes de GfCockpit.jsx ; AUS : rien
//   ③ « Ersatz nach Wirkung » : l'API pour la couche F5b — la porte serveur nommée, ses arguments, ses refus en allemand,
//      jamais un motif ; le panneau prêt à monter ; AUS : rien demandé
//   ④ le registre : gfcockpit « fait » seulement avec les deux clés ; wa reste « geplant » tant que F5b ne l'a pas monté ;
//      App.jsx sans verhalten/ (la garde de modul-verhalten ① tient)
//  DONNÉES INVENTÉES (personnes désignées « Person A (erfunden) »…).
// ============================================================
import fs from "node:fs";
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const MV = "zwilling:modul_verhalten_1213";
const LS = "zwilling:leitstand_voll_1213";
const JETZT = "2026-12-13T08:00:00Z";
const WOCHE = { tag: "14.12-20.12.26", monday: "2026-12-14" };
const e = (id, name, tag, von = "07:00") => ({ id, name, tag, von, uhrzeit: `${von}-15:00`, baustelle: "Baustelle Nord (erfunden)" });

async function lade(karte) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  const F = await import("../../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  const S = await import("../../../lib/schalterKarte.js");
  S.schalterLeserSetzen(() => karte);
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });
const mitClient = (el) => r(h(QueryClientProvider, { client: new QueryClient({ defaultOptions: { queries: { retry: false } } }) }, el));

// l'habitude : deux semaines passées, envoi le lundi 8 Std. ; « lent » répond 30 Std. après, « rapide » 2 Std. après
const VORHER = [["30.11-06.12.26", "2026-11-30T08:00:00Z"], ["23.11-29.11.26", "2026-11-23T08:00:00Z"]];
const CONF2 = {}; const WA = {};
for (const [tag, gesendet] of VORHER) {
  const plus = (hStd) => new Date(new Date(gesendet).getTime() + hStd * 3600000).toISOString();
  CONF2[`${tag}_person a (erfunden)`] = { schichten: { "b0:t1:p0": { st: "bestaetigt", ts: plus(30) } } };
  WA[`${tag}_person a (erfunden)`] = gesendet;
  CONF2[`${tag}_person b (erfunden)`] = { schichten: { "b0:t1:p1": { st: "bestaetigt", ts: plus(2) } } };
  WA[`${tag}_person b (erfunden)`] = gesendet;
}
const EINS = [e("a1", "Person A (erfunden)", 3), e("b1", "Person B (erfunden)", 4), e("c1", "Person C (erfunden)", 3, "06:00"), e("d1", "Person D (erfunden)", 1)];
const STATUS = (x) => ({ st: x.name === "Person D (erfunden)" ? "bestaetigt" : "offen" });

describe("① WhatsApp : Wann erinnern?", () => {
  it("lent : maintenant ; rapide : 48 Std. avant ; sans habitude : le Standard ; confirmé : absent", async () => {
    await lade({ [MV]: "an" });
    const { erinnerungsPlan } = await import("../verhalten/erinnerungZeitpunkt.js");
    const p = erinnerungsPlan({ eins: EINS, statusVon: STATUS, conf2: CONF2, waState: WA, monday: WOCHE.monday, jetzt: new Date(JETZT) });
    expect(p.map((x) => [x.name, x.art, x.jetzt])).toEqual([
      ["Person A (erfunden)", "langsam", true],
      ["Person C (erfunden)", "standard", false],
      ["Person B (erfunden)", "vorlauf", false],
    ]);
    const c = p.find((x) => x.name === "Person C (erfunden)");
    expect(c.zeitpunktMs).toBe(c.ersteMs - 48 * 3600000);
  });
  it("O4 (C2-UEBUNG, 23.12) : qui n'a pas reçu le plan ne se relance pas ; il est nommé à part, « erst senden » ; par nom ou par maId", async () => {
    await lade({ [MV]: "an" });
    const { erinnerungsPlan, ohnePlan } = await import("../verhalten/erinnerungZeitpunkt.js"), W = (await import("../verhalten/WaErinnerung.jsx")).default;
    const tag = WOCHE.tag, am = "2026-12-12T08:00:00Z", eins = EINS.map((x) => ({ ...x, weekTag: tag, maId: x.name === "Person B (erfunden)" ? "ma-b" : null }));
    const wa = { ...WA, [`${tag}_person c (erfunden)`]: am, [`${tag}#ma-b`]: { am, s: ["b0:t4:p1"] } }, f = { eins, statusVon: STATUS, conf2: CONF2, waState: wa, monday: WOCHE.monday, jetzt: new Date(JETZT) };
    expect(erinnerungsPlan(f).map((x) => x.name)).toEqual(["Person C (erfunden)", "Person B (erfunden)"]);
    expect(ohnePlan(f).map((x) => [x.name, x.offen])).toEqual([["Person A (erfunden)", 1]]);
    expect(ohnePlan({ ...f, eins: EINS })).toEqual([]);   // semaine inconnue : rien d'inventé
    const x = mitClient(h(W, { week: WOCHE, eins, statusVon: STATUS, waState: wa, an: true, conf2: CONF2, jetzt: JETZT }));
    expect(x).toContain("1 Person hat den Plan noch nicht bekommen"); expect(x).toContain("Person A (erfunden). Erst den Plan senden, dann erinnern."); expect(x).not.toContain("jetzt erinnern");
    const leer = mitClient(h(W, { week: WOCHE, eins, statusVon: STATUS, waState: {}, an: true, conf2: CONF2, jetzt: JETZT }));
    expect(leer).toContain("Noch niemand zu erinnern"); expect(leer).toContain("3 Personen haben den Plan noch nicht bekommen"); expect(leer).not.toContain("beantwortet");
  });
  it("AN : la liste à l'écran ; AUS : rien rendu", async () => {
    await lade({ [MV]: "an" });
    const W = (await import("../verhalten/WaErinnerung.jsx")).default;
    const x = mitClient(h(W, { week: WOCHE, eins: EINS, statusVon: STATUS, waState: WA, an: true, conf2: CONF2, jetzt: JETZT }));
    expect(x).toContain('data-anker="zwilling.wa-erinnern"');
    expect(x).toContain("1 Person jetzt erinnern");
    expect(x).toContain("antwortet meist erst nach mehr als 24 Std.");
    expect(x).toContain("keine Antwortgewohnheit bekannt — Standard: 48 Std. vor der ersten offenen Schicht");
    expect(x).not.toContain("Person D (erfunden)");
    expect(x).not.toMatch(/<select|type="date"|undefined|NaN/);
    expect(mitClient(h(W, { week: WOCHE, eins: EINS, statusVon: STATUS, waState: WA, an: false, conf2: CONF2 }))).toBe("");
  });
});

describe("② Zahlen-Cockpit : la chaîne et ses exceptions", () => {
  it("les deux clés : le Leitstand ; une seule, ou un compte hors Leitung : rien", async () => {
    for (const [karte, akteur, da] of [[{ [MV]: "an", [LS]: "an" }, "chefin", true], [{ [MV]: "an" }, "chefin", false], [{ [LS]: "an" }, "chefin", false], [{ [MV]: "an", [LS]: "an" }, "einsatzleiter", false]]) {
      await lade(karte);
      const G = (await import("../verhalten/GfKette.jsx")).default;
      const x = mitClient(h(G, { kompass: { gelesen: true, aufgaben: [] }, akteur, oeffne: () => {}, heute: "2026-12-10" }));
      expect(x.includes('data-anker="zwilling.gfcockpit-kette"'), `${JSON.stringify(karte)} ${akteur}`).toBe(da);
    }
  });
  it("monté sur des lignes existantes de GfCockpit.jsx (aucune ligne neuve)", () => {
    const t = fs.readFileSync("src/modules/koordination/components/GfCockpit.jsx", "utf8");
    for (const s of ['import GfKette from "../../zwillingRegler/verhalten/GfKette.jsx";', '<GfKette kompass={kompass} akteur={akteur} oeffne={oeffne} />']) {
      expect(t.split(s).length - 1, s).toBe(1);
      const l = t.split("\n").find((x) => x.includes(s));
      expect(l.replace(s, "").replace(/\/\*[^*]*\*\//g, "").trim().length, s).toBeGreaterThan(5);
    }
  });
});

describe("③ Ersatz nach Wirkung : l'API pour F5b", () => {
  it("la porte et ses arguments ; refus en allemand ; case invalide sans appel ; lignes sans motif", async () => {
    const A = await import("../verhalten/ersatzNachWirkung.js");
    const rufe = [];
    const rpc = async (n, a) => { rufe.push([n, a]); return { grund: null, optionen: [{ rang: 1, name: "Person A (erfunden)", text: "Übernimmt die Schicht (8 Std.) · keine andere Schicht wird verschoben · Woche danach 8 Std. in 1 Einsätzen" }], weitere: 2, ausgeschlossen: { abwesend: 1, eingeplant: 3 } }; };
    const x = await A.ersatzNachWirkung({ tag: "kw51", block: 0, tagnr: 1, pi: 2 }, { rpc });
    expect(rufe).toEqual([["zwilling_ersatz_optionen", { p_tag: "kw51", p_block: 0, p_tagnr: 1, p_pi: 2 }]]);
    expect(A.ersatzZeilen(x)).toEqual({ zeilen: [{ rang: 1, name: "Person A (erfunden)", text: x.optionen[0].text }], hinweis: null, fuss: "2 weitere frei · 3 schon eingeplant · 1 abwesend" });
    expect(await A.ersatzNachWirkung({ tag: "kw51", block: 0, tagnr: 7, pi: 0 }, { rpc })).toMatchObject({ fehler: true, code: "22023" });
    expect(rufe.length).toBe(1);
    for (const code of ["42501", "55000"]) {
      const f = await A.ersatzNachWirkung({ tag: "kw51", block: 0, tagnr: 1, pi: 0 }, { rpc: async () => { const err = new Error("x"); err.code = code; throw err; } });
      expect(f).toMatchObject({ fehler: true, code, text: A.ERSATZ_REFUS[code] });
    }
    await A.ersatzFuerAusfall("ereignis:ausfall:schicht:abc", { rpc });
    expect(rufe[1]).toEqual(["zwilling_ersatz_fuer_fakt", { p_fakt: "ereignis:ausfall:schicht:abc" }]);
    expect(A.ersatzZeilen({ optionen: [], grund: "niemand_frei", ausgeschlossen: {} }).hinweis).toBe(A.ERSATZ_GRUND.niemand_frei);
  });
  it("le panneau : AN les trois propositions ; AUS rien, rien demandé", async () => {
    await lade({ [MV]: "an" });
    const P = (await import("../verhalten/ErsatzNachWirkung.jsx")).default;
    const start = { optionen: [{ rang: 1, name: "Person A (erfunden)", text: "Übernimmt die Schicht" }, { rang: 2, name: "Person B (erfunden)", text: "Übernimmt die Schicht" }], grund: null, weitere: 0, ausgeschlossen: {} };
    const zelle = { tag: "kw51", block: 0, tagnr: 1, pi: 0 };
    const x = r(h(P, { zelle, an: true, start }));
    expect(x).toContain('data-anker="zwilling.ersatz-nach-wirkung"');
    expect(x).toContain("2 Vorschläge");
    let gerufen = 0;
    expect(r(h(P, { zelle, an: false, rpc: async () => { gerufen += 1; return {}; } }))).toBe("");
    expect(gerufen).toBe(0);
  });
});

describe("④ le registre", () => {
  it("gfcockpit : fait seulement avec les deux clés ; App.jsx sans verhalten/ (wa : l'entrée de F5b fait foi, arbitrage Z1)", async () => {
    await lade({});
    const { satzStand, VERHALTEN } = await import("../verhalten/register.js");
    expect(satzStand("gfcockpit", { an: true, leitstand: true })).toBe("fait");
    expect(satzStand("gfcockpit", { an: true, leitstand: false })).toBe("geplant");
    expect(satzStand("gfcockpit", { an: false, leitstand: true })).toBe("geplant");
    expect(fs.readFileSync("src/legacy/App.jsx", "utf8")).not.toContain("zwillingRegler/verhalten");
  });
});
