// ============================================================
//  VERNETZUNG V8 · socle (17.12.2026) — les trous qui sont des données (luecken.gen.js, ereignis.js) :
//   ① généré à jour (--check) ; chaque suite ajoutée vient d'un trou E1 avec cible, hors catalogue, hors paie, hors
//      échange de service, et ne referme aucune boucle ; chaque fin de chaîne vient d'un trou E4 sans suite au catalogue
//   ② clé du domaine AUS (V7 AN) : aucune suite ajoutée, aucune fin confirmée ; AN : elles comptent, pour CE domaine seulement
//   ③ une suite ajoutée part comme une suite du catalogue (niveau 3 → fragen) ; le dernier pas d'un Ablauf qui n'a de suite
//      que par V8 lance la suite seulement sous la clé
//  Données inventées. Rejoué en UTC et Europe/Berlin.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { VERNETZUNG_SCHALTER } from "../stufe.js";
import { vernetzungLeserKarteSetzen, AUSFUEHRER_SCHALTER, EREIGNIS_SCHALTER, lueckenSchalter } from "../leser.js";
import { wirkungKarteSetzen, _bancLaufLeeren } from "../lauf.js";
import { gesteRegistrieren, _bancGestenLeeren } from "../gesten.js";
import { autopilotLeserSetzen, autopilotStufenSetzen, AUTOPILOT_DOMAENEN } from "../../autopilot/autopilot.js";
import { ABLAUF_DOMAENE } from "../domaenen.gen.js";
import { FOLGEN_ROH, ENDE } from "../ereignisse.gen.js";
import { FOLGEN_V8, ENDE_V8, KETTENENDE } from "../luecken.gen.js";
import { ereignisMelden, folgenVon, kettenende, istEnde } from "../ereignis.js";

const lies = (f) => JSON.parse(readFileSync(new URL(`../../../../docs/ablaeufe-1217/${f}`, import.meta.url), "utf8"));
const KATALOG = lies("KATALOG.json"); const BY = new Map(KATALOG.ablaeufe.map((a) => [a.id, a]));
const LUECKEN = lies("VERNETZUNG-ZUORDNUNG.json").luecken.filter((e) => e.lot !== "V11");
const V7 = [VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER, EREIGNIS_SCHALTER];
const karte = (keys) => { const f = (k) => keys.includes(k); vernetzungLeserKarteSetzen(f); wirkungKarteSetzen(f); };
const PAARE = Object.entries(FOLGEN_V8).flatMap(([a, l]) => l.map(([b, s, d]) => ({ a, b, s, d })));
const server = () => { const db = new Map(); let n = 0; return { db,
  anlegen: vi.fn(async (x) => { const da = [...db.values()].find((y) => y.schluessel === x.p_schluessel); if (da) return { ...da }; n += 1;
    const z = { id: `a${n}`, schluessel: x.p_schluessel, ablauf: x.p_ablauf, stufe: x.p_stufe, status: { 2: "vorschlag", 3: "wartet_ja", 4: "einspruch_frist" }[x.p_stufe] }; db.set(z.id, z); return { ...z }; }) }; };
const journal = async () => ({ aus: false, folgen: [] });

beforeEach(() => { _bancLaufLeeren(); _bancGestenLeeren(); });
afterEach(() => { karte([]); vernetzungLeserKarteSetzen(null); wirkungKarteSetzen(null); autopilotLeserSetzen(null); autopilotStufenSetzen(null); });

describe("V8 · ① le socle généré", () => {
  it("à jour ; suites : trou E1, hors catalogue, hors paie et échange, sans boucle ; fins : trou E4 sans suite", () => {
    expect(() => execFileSync("node", ["scripts/vernetzung/luecken-bauen.mjs", "--check"], { encoding: "utf8" })).not.toThrow();
    expect(PAARE.length).toBe(18);
    const kante = (x) => [...(FOLGEN_ROH[x] || []).map(([n]) => n), ...(FOLGEN_V8[x] || []).map(([n]) => n)];
    const reicht = (von, ziel) => { const seen = new Set([von]); const st = [von]; while (st.length) { const x = st.pop(); if (x === ziel) return true;
      for (const y of kante(x)) if (!seen.has(y)) { seen.add(y); st.push(y); } } return false; };
    for (const { a, b, s, d } of PAARE) {
      expect(LUECKEN.some((e) => e.art.startsWith("E1") && e.ablauf === a && e.ziel === b && e.domaene === d), `${a}→${b}`).toBe(true);
      expect((BY.get(a).weiter || []).includes(b)).toBe(false);
      expect(BY.get(a).paie || BY.get(b).paie).toBe(false);
      expect(/tausch/i.test(b)).toBe(false);
      expect(s).toBe(BY.get(b).schritte[0].geste);
      expect(reicht(b, a), `boucle ${a}→${b}`).toBe(false);
      expect(ENDE_V8[a] ?? ENDE[a]).toBe(BY.get(a).schritte[BY.get(a).schritte.length - 1].geste);
    }
    expect(Object.keys(KETTENENDE).length).toBe(139); // C2-ROUGES p14 (22.12.2026) : D1 réassemblé (488 gestes) — 134 + 5 fins de chaîne (les 5 Abläufe nouveaux, sans suite)
    for (const [a, d] of Object.entries(KETTENENDE)) {
      expect(LUECKEN.some((e) => e.art.startsWith("E4") && e.ablauf === a && e.domaene === d), a).toBe(true);
      expect((BY.get(a).weiter || []).filter((w) => BY.has(w) && w !== a)).toEqual([]);
      expect(FOLGEN_V8[a]).toBeUndefined();
    }
  });
});

describe("V8 · ② les clés par domaine", () => {
  it("AUS : rien ; AN : ce domaine seulement", () => {
    const { a, b, d } = PAARE[0];
    const ke = Object.keys(KETTENENDE).find((x) => KETTENENDE[x] === d) || Object.keys(KETTENENDE)[0];
    karte(V7);
    expect(folgenVon(a).some((f) => f.nach === b)).toBe(false);
    expect(kettenende(ke)).toBe(false);
    const anderer = ["verw", "plan", "terrain", "ln", "projekte", "res", "komm", "netz", "geld", "notation"].find((x) => x !== d);
    karte([...V7, lueckenSchalter(anderer)]);
    expect(folgenVon(a).some((f) => f.nach === b)).toBe(false);
    karte([...V7, lueckenSchalter(d), lueckenSchalter(KETTENENDE[ke])]);
    expect(folgenVon(a).find((f) => f.nach === b)).toMatchObject({ nach: b, paie: false, kreis: false, luecke: d });
    expect(kettenende(ke)).toBe(true);
    karte([VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER, lueckenSchalter(d)]);   // sans V7 : rien
    expect(folgenVon(a).some((f) => f.nach === b)).toBe(false);
  });
});

describe("V8 · ③ une suite ajoutée part comme une suite du catalogue", () => {
  it("niveau 3 → fragen, sous la clé ; dernier pas d'un Ablauf sans suite au catalogue : seulement sous la clé", async () => {
    const p = PAARE.find((x) => AUTOPILOT_DOMAENEN.includes(ABLAUF_DOMAENE[x.b]) && !FOLGEN_ROH[x.a]) || PAARE.find((x) => AUTOPILOT_DOMAENEN.includes(ABLAUF_DOMAENE[x.b]));
    const dom = ABLAUF_DOMAENE[p.b];
    autopilotLeserSetzen((k) => ["zwilling:autopilot_1214", `autopilot:${dom}_1214`].includes(k)); autopilotStufenSetzen({ [dom]: 3 });
    gesteRegistrieren({ id: "t.v8b", ablauf: p.b, schritt: p.s, text: "Testschritt (erfunden)", entwurf: () => ({}), ausfuehren: async () => ({}), rueckgaengig: async () => ({}) });
    karte(V7);
    const S0 = server();
    const r0 = await ereignisMelden({ art: "ablauf_ende", ref: "v1", ablauf: p.a }, S0, journal);
    expect(r0.folgen.some((f) => f.folge === p.b)).toBe(false);
    if (!FOLGEN_ROH[p.a]) expect(istEnde(p.a, ENDE_V8[p.a])).toBe(false);
    karte([...V7, lueckenSchalter(p.d)]);
    const S = server();
    const r = await ereignisMelden({ art: "ablauf_ende", ref: "v1", ablauf: p.a }, S, journal);
    expect(r.folgen.find((f) => f.folge === p.b)).toEqual({ folge: p.b, tun: "fragen", stufe: 3 });
    expect(istEnde(p.a, ENDE_V8[p.a] ?? ENDE[p.a])).toBe(true);
  });
});
