// ============================================================
//  VERNETZUNG V7 (17.12.2026) — l'événement de fin devient un départ (ereignis.js, ereignisse.gen.js) :
//   ① registre : généré du catalogue (--check), chaque suite = un « weiter » du catalogue, premier pas de la suite,
//      dernier pas de l'Ablauf qui finit ; les prédécesseurs se relisent (ereignisseFuer)
//   ② clé AUS (même avec les exécuteurs AN) : rien n'est lu, rien n'est appelé — ni journal, ni ordre
//   ③ le signal de fin de A : aux niveaux 2, 3 et 4 la suite B est proposée, demandée, démarrée ; 1 signal ; une suite
//      paie ne part jamais ; une suite sans geste chargé : « ohne_geste » ; un même signal rejoué : un seul ordre
//   ④ après un ordre exécuté (ausfuehren.js) : seul le DERNIER pas d'un Ablauf lance ses suites ; clé AUS : rien
//  Données inventées. Rejoué en UTC et Europe/Berlin.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { VERNETZUNG_SCHALTER } from "../stufe.js";
import { vernetzungLeserKarteSetzen, AUSFUEHRER_SCHALTER, EREIGNIS_SCHALTER } from "../leser.js";
import { wirkungKarteSetzen, _bancLaufLeeren } from "../lauf.js";
import { gesteRegistrieren, _bancGestenLeeren } from "../gesten.js";
import { autopilotLeserSetzen, autopilotStufenSetzen, AUTOPILOT_DOMAENEN } from "../../autopilot/autopilot.js";
import { auftragAusfuehren } from "../ausfuehren.js";
import { ABLAUF_DOMAENE } from "../domaenen.gen.js";
import { ENDE, FOLGEN_ROH } from "../ereignisse.gen.js";
import { ereignisMelden, ablaufEndeMelden, folgenVon, ereignisseFuer, istEnde, folgeTun } from "../ereignis.js";

const KATALOG = JSON.parse(readFileSync(new URL("../../../../docs/ablaeufe-1217/KATALOG.json", import.meta.url), "utf8"));
const BY = new Map(KATALOG.ablaeufe.map((a) => [a.id, a]));
const AN = [VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER, EREIGNIS_SCHALTER];
const karte = (keys) => { const f = (k) => keys.includes(k); vernetzungLeserKarteSetzen(f); wirkungKarteSetzen(f); };
// un couple A → B dont la suite B est hors paie et dans un domaine de l'autopilote (son niveau se règle par le domaine)
const [A, B] = (() => { for (const a of Object.keys(FOLGEN_ROH)) for (const [n, , p] of FOLGEN_ROH[a]) if (!p && AUTOPILOT_DOMAENEN.includes(ABLAUF_DOMAENE[n]) && a !== n) return [a, n]; return [null, null]; })();
const DOM = ABLAUF_DOMAENE[B];
const B1 = BY.get(B).schritte[0].geste;
const stufe = (n) => { autopilotLeserSetzen((k) => ["zwilling:autopilot_1214", `autopilot:${DOM}_1214`].includes(k)); autopilotStufenSetzen({ [DOM]: n }); };
const geste = (id, ablauf, schritt, x = {}) => gesteRegistrieren({ id, ablauf, schritt, text: "Testschritt (erfunden)", entwurf: () => ({ k: "v" }),
  ausfuehren: async () => ({ ok: true }), rueckgaengig: async () => ({}), ...x });
function server() {
  const db = new Map(); let n = 0;
  return { db,
    anlegen: vi.fn(async (a) => { const da = [...db.values()].find((x) => x.schluessel === a.p_schluessel); if (da) return { ...da };
      n += 1; const z = { id: `a${n}`, schluessel: a.p_schluessel, geste: a.p_geste, ablauf: a.p_ablauf, schritt: a.p_schritt, stufe: a.p_stufe,
        status: { 2: "vorschlag", 3: "wartet_ja", 4: "einspruch_frist" }[a.p_stufe] }; db.set(z.id, z); return { ...z }; }),
    erledigt: vi.fn(async ({ p_id }) => ({ id: p_id, status: "ausgefuehrt" })) };
}
const journal = () => vi.fn(async () => ({ aus: false, folgen: [] }));

beforeEach(() => { _bancLaufLeeren(); _bancGestenLeeren(); });
afterEach(() => { karte([]); vernetzungLeserKarteSetzen(null); wirkungKarteSetzen(null); autopilotLeserSetzen(null); autopilotStufenSetzen(null); });

describe("V7 · ① le registre", () => {
  it("généré du catalogue, à jour ; suites = weiter ; premier et dernier pas ; prédécesseurs", () => {
    expect(() => execFileSync("node", ["scripts/vernetzung/ereignisse-bauen.mjs", "--check"], { encoding: "utf8" })).not.toThrow();
    let n = 0;
    for (const a of KATALOG.ablaeufe) {
      const soll = [...new Set((a.weiter || []).filter((w) => BY.has(w) && w !== a.id))].sort();
      expect(folgenVon(a.id).map((f) => f.nach), a.id).toEqual(soll);
      if (soll.length) { expect(ENDE[a.id]).toBe(a.schritte[a.schritte.length - 1].geste); n += soll.length; }
      for (const f of folgenVon(a.id)) { expect(f.schritt).toBe(BY.get(f.nach).schritte[0].geste); expect(f.paie).toBe(!!BY.get(f.nach).paie); }
    }
    expect(n).toBe(419);
    expect(A).toBeTruthy();
    expect(ereignisseFuer(B)).toContain(A);
    expect(istEnde(A, ENDE[A])).toBe(true);
    expect(istEnde(A, "anderer.schritt")).toBe(false);
    expect([0, 1, 2, 3, 4, 5].map(folgeTun)).toEqual(["nichts", "signal", "vorschlagen", "fragen", "starten", "starten"]);
    // « kreis » : la suite revient vers son déclencheur par le catalogue
    const reicht = (von, ziel) => { const seen = new Set([von]); const st = [von]; while (st.length) { const x = st.pop(); if (x === ziel) return true;
      for (const f of folgenVon(x)) if (!seen.has(f.nach)) { seen.add(f.nach); st.push(f.nach); } } return false; };
    let k = 0;
    for (const a of Object.keys(FOLGEN_ROH)) for (const f of folgenVon(a)) { expect(f.kreis, `${a}→${f.nach}`).toBe(reicht(f.nach, a)); if (f.kreis) k += 1; }
    expect(k).toBe(54);
  });
});

describe("V7 · ② clé AUS", () => {
  it("exécuteurs AN, clé de l'événement AUS : null, aucun appel", async () => {
    karte([VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER]); stufe(4); geste("t.b1", B, B1);
    const S = server(); const J = journal();
    expect(await ereignisMelden({ art: "ablauf_ende", ref: "r1", ablauf: A }, S, J)).toBe(null);
    expect(await ablaufEndeMelden({ id: "x", ablauf: A, schritt: ENDE[A] }, S, J)).toBe(null);
    expect(J).not.toHaveBeenCalled(); expect(S.anlegen).not.toHaveBeenCalled();
  });
});

describe("V7 · ③ le signal de fin de A lance B selon le niveau", () => {
  it("2 vorschlagen · 3 fragen · 4 starten · 1 signal ; héritage noté (ausgeloestVon) ; rejoué : un seul ordre", async () => {
    karte(AN); geste("t.b1", B, B1);
    const J = journal();
    for (const [n, tun, status] of [[2, "vorschlagen", "vorschlag"], [3, "fragen", "wartet_ja"], [4, "starten", "einspruch_frist"]]) {
      stufe(n); const S = server();
      const r = await ereignisMelden({ art: "ablauf_ende", ref: `r${n}`, ablauf: A }, S, J);
      expect(r.lief).toBe(true);
      expect(r.folgen.find((f) => f.folge === B)).toEqual({ folge: B, tun, stufe: n });
      const o = [...S.db.values()].find((x) => x.ablauf === B);
      expect(o.status).toBe(status); expect(o.schritt).toBe(B1); expect(o.schluessel).toBe(`ereignis:${A}:r${n}:${B}`);
      await ereignisMelden({ art: "ablauf_ende", ref: `r${n}`, ablauf: A }, S, J);
      expect([...S.db.values()].filter((x) => x.ablauf === B).length).toBe(1);
    }
    expect(J).toHaveBeenCalledWith({ p_art: "ablauf_ende", p_ref: "r2", p_ablauf: A, p_ausgeloest_von: null });
    stufe(1); const S1 = server();
    expect((await ereignisMelden({ art: "ablauf_ende", ref: "r1", ablauf: A }, S1, J)).folgen.find((f) => f.folge === B).tun).toBe("signal");
    expect(S1.anlegen).not.toHaveBeenCalled();
  });
  it("suite paie : jamais ; suite sans geste chargé : ohne_geste ; entrée incomplète : rien", async () => {
    karte(AN); stufe(4);
    const P = Object.keys(FOLGEN_ROH).find((a) => FOLGEN_ROH[a].some(([, , p]) => p === 1));
    const S = server();
    const r = await ereignisMelden({ art: "ablauf_ende", ref: "p1", ablauf: P }, S, journal());
    expect(r.folgen.filter((f) => f.tun === "paie").length).toBeGreaterThan(0);
    expect(r.folgen.every((f) => f.tun === "paie" || f.tun === "ohne_geste")).toBe(true);
    expect(S.anlegen).not.toHaveBeenCalled();
    expect(await ereignisMelden({ art: "", ref: "x", ablauf: A }, S, journal())).toEqual({ lief: false, grund: "eingabe" });
  });
  it("journal serveur absent (migration pas appliquée) : le départ ne s'en soucie pas", async () => {
    karte(AN); stufe(3); geste("t.b1", B, B1);
    const S = server();
    const r = await ereignisMelden({ art: "ablauf_ende", ref: "j1", ablauf: A }, S, async () => ({ fehler: true, code: "PGRST202" }));
    expect(r.journal).toBe(null);
    expect(r.folgen.find((f) => f.folge === B).tun).toBe("fragen");
  });
});

describe("V7 · ③bis une suite « kreis » ne part jamais seule", () => {
  it("niveau 4 réglé, suite qui revient vers son déclencheur : plafonnée à 3 (fragen)", async () => {
    karte(AN);
    const [KA, KB] = (() => { for (const a of Object.keys(FOLGEN_ROH)) for (const [n, , p, kr] of FOLGEN_ROH[a]) if (kr && !p && AUTOPILOT_DOMAENEN.includes(ABLAUF_DOMAENE[n])) return [a, n]; return [null, null]; })();
    expect(KA).toBeTruthy();
    const d = ABLAUF_DOMAENE[KB];
    autopilotLeserSetzen((k) => ["zwilling:autopilot_1214", `autopilot:${d}_1214`].includes(k)); autopilotStufenSetzen({ [d]: 4 });
    geste("t.kb1", KB, BY.get(KB).schritte[0].geste);
    const S = server();
    const r = await ereignisMelden({ art: "ablauf_ende", ref: "k1", ablauf: KA }, S, journal());
    expect(r.folgen.find((f) => f.folge === KB)).toEqual({ folge: KB, tun: "fragen", stufe: 3 });
    expect([...S.db.values()].find((x) => x.ablauf === KB).status).toBe("wartet_ja");
  });
});

describe("V7 · ④ après un ordre exécuté", () => {
  it("dernier pas de A : B part ; autre pas : rien ; clé AUS : rien", async () => {
    karte(AN); stufe(3); geste("t.b1", B, B1); geste("t.aende", A, ENDE[A]); geste("t.aanders", A, "anderer.schritt");
    const S = server();
    expect(await ablaufEndeMelden({ id: "z1", ablauf: A, schritt: "anderer.schritt" }, S, journal())).toBe(null);
    await auftragAusfuehren({ id: "z2", status: "faellig", geste: "t.aende", ablauf: A, schritt: ENDE[A], entwurf: {} }, {}, S);
    await vi.waitFor(() => expect([...S.db.values()].some((x) => x.ablauf === B && x.schluessel === `ereignis:${A}:auftrag:z2:${B}`)).toBe(true), { timeout: 55000 });
    karte([VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER]); const S2 = server();
    await auftragAusfuehren({ id: "z3", status: "faellig", geste: "t.aende", ablauf: A, schritt: ENDE[A], entwurf: {} }, {}, S2);
    await new Promise((r) => setTimeout(r, 50));
    expect(S2.anlegen).not.toHaveBeenCalled();
  }, 60000);   // premier import du morceau wirkung : lent sous charge
});
