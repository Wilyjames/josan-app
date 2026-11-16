// ============================================================
//  08.11.2026 · LAUF 4 · MA-2 — relecture C.rel-k4 (MAJEUR) : « Heute frei »
//  ne dit plus « Nichts mit Frist heute » sans donnée. Le compte vient des
//  mêmes sources que la liste à faire (useHeuteAufgaben) et que Für dich.
//  ① le compte pur ; ② le rendu : 0 / n / inconnu ; ③ le câblage réel
//  (HeuteFreiQuellen, mêmes lignes que la liste) ; ④ l'hôte donne à la liste
//  et à Heute frei le MÊME objet de sources.
// ============================================================
import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { fristHeuteZahl } from "../logic.js";
import { HeuteFrei } from "../components/HeuteKarten.jsx";

const NICHTS = "Nichts mit Frist heute";
const NAECHSTE = { wochentag: "Mo", von: "07:00", baustelle: "BS-014" };

describe("Heute frei · Fristen du jour", () => {
  it("① le compte : Dringend ou `heute` dans la liste ; überfällig / « heute HH:MM » dans Für dich", () => {
    const L = [{ id: "unterschreiben", g: 0 }, { id: "fg", g: 1, heute: true }, { id: "bestaetigen", g: 1 }, { id: "verfuegbarkeit", g: 2 }];
    const F = [{ etikett: "heute 14:00" }, { etikett: "Überfällig", ueberfaellig: true }, { etikett: "in 2 Std.", dringend: true }, { etikett: "morgen" }, { etikett: "12.11." }];
    expect(fristHeuteZahl({ aufgaben: L, fuerDich: F })).toBe(4);   // « in 2 Std. » sans Frist : pas « heute » (strict, 08.11)
    expect(fristHeuteZahl({ aufgaben: [{ g: 1 }, { g: 2 }], fuerDich: [{ etikett: "morgen" }] })).toBe(0);
    expect(fristHeuteZahl({ aufgaben: [], fuerDich: null })).toBeNull();          // Für dich illisible : on ne sait pas
    expect(fristHeuteZahl({ aufgaben: [{ g: 0 }], fuerDich: null })).toBe(1);
  });
  it("② rien aujourd'hui → « Erhol dich gut. Nichts mit Frist heute. »", () => {
    const h = renderToStaticMarkup(<HeuteFrei naechste={NAECHSTE} fristHeute={0} />);
    expect(h).toContain("Erhol dich gut. " + NICHTS + ".");
  });
  it("② n Fristen aujourd'hui → « Erhol dich gut. » + « n mit Frist heute », jamais « Nichts »", () => {
    const h = renderToStaticMarkup(<HeuteFrei naechste={NAECHSTE} fristHeute={2} />);
    expect(h).toContain("Erhol dich gut.");
    expect(h).toMatch(/data-anker="heute\.frei\.frist" data-n="2">2 mit Frist heute</);
    expect(h).not.toContain(NICHTS);
  });
  it("② on ne sait pas (null) → seulement « Erhol dich gut. »", () => {
    const h = renderToStaticMarkup(<HeuteFrei naechste={NAECHSTE} />);
    expect(h).toContain("Erhol dich gut.");
    expect(h).not.toContain(NICHTS);
    expect(h).not.toContain("mit Frist heute");
  });
  it("④ l'hôte passe le même objet `quellen` à la liste et à Heute frei", () => {
    const q = readFileSync(new URL("../../smart/components/LageMitarbeiter.jsx", import.meta.url), "utf8");
    expect(q).toMatch(/<HeuteFreiQuellen [^\n]*quellen=\{quellen\}/);
    expect(q).toMatch(/<HeuteAufgabenQuellen [^\n]*\{\.\.\.quellen\}/);
    expect(q).not.toMatch(/<HeuteFrei /);
  });
});

describe("Heute frei · câblage réel (HeuteFreiQuellen)", () => {
  let h, prerenderToNodeStream, QueryClient, QueryClientProvider, HeuteFreiQuellen;
  const noop = () => {};
  beforeAll(async () => {
    vi.spyOn(console, "warn").mockImplementation(noop);
    vi.spyOn(console, "error").mockImplementation(noop);
    ({ createElement: h } = await import("react"));
    ({ prerenderToNodeStream } = await import("react-dom/static"));
    ({ QueryClient, QueryClientProvider } = await import("@tanstack/react-query"));
    ({ default: HeuteFreiQuellen } = await import("../components/HeuteFreiQuellen.jsx"));
  }, 120000);
  afterAll(() => { vi.restoreAllMocks(); });
  const rendern = async (quellen, repo) => {
    const { prelude } = await prerenderToNodeStream(h(QueryClientProvider, { client: new QueryClient() }, h(HeuteFreiQuellen, { naechste: NAECHSTE, quellen, repo })));
    let s = ""; for await (const t of prelude) s += t; return s.replace(/<!-- -->/g, "");
  };
  const REPO = { fuerDich: () => new Promise(() => {}) };   // Für dich pas encore lu au rendu
  it("③ une ligne Dringend de la liste (Dokument unterschreiben) → « 1 mit Frist heute », pas « Nichts »", async () => {
    const s = await rendern({ basis: [{ id: "unterschreiben", g: 0, verb: "Dokument unterschreiben" }], me: { id: "ma-1" }, name: "Erika Muster", verf: { "ma-1": { x: 1 } } }, REPO);
    expect(s).toMatch(/data-n="1">1 mit Frist heute/);
    expect(s).not.toContain(NICHTS);
  });
  it("③ rien de daté et Für dich pas lu → pas de « Nichts mit Frist heute » (on ne sait pas)", async () => {
    const s = await rendern({ basis: [{ id: "bestaetigen", g: 1 }], me: { id: "ma-1" }, name: "Erika Muster", verf: { "ma-1": { x: 1 } } }, REPO);
    expect(s).toContain("Erhol dich gut.");
    expect(s).not.toContain(NICHTS);
  });
});

// ---------- 08.11 · relecture C.rel-k4 tête 2 (M1 viewAs, M2 sources pas lues) ----------
describe("Heute frei · M2 : rien n'est dit « Nichts » tant qu'une source n'est pas lue", () => {
  it("le compte : sources pas lues → null (ou n s'il y a déjà du daté), jamais 0", () => {
    expect(fristHeuteZahl({ aufgaben: [], fuerDich: [], gelesen: false })).toBeNull();
    expect(fristHeuteZahl({ aufgaben: [{ g: 0 }], fuerDich: [], gelesen: false })).toBe(1);
    expect(fristHeuteZahl({ aufgaben: [], fuerDich: [], gelesen: true })).toBe(0);
  });
  it("useHeuteAufgaben dit `gelesen` : Mappe + LN (basisGelesen), Fahrgemeinschaft, Kraftstoff et Unterweisung de Team lus", async () => {
    const { createElement: h } = await import("react");
    const { prerenderToNodeStream } = await import("react-dom/static");
    const { QueryClient, QueryClientProvider } = await import("@tanstack/react-query");
    const { useHeuteAufgaben } = await import("../aufgabenQuellen.js");
    const ME = { id: "ma-1", name: "Erika Muster" };
    const lies = async (quellen, vorab) => {
      const qc = new QueryClient(); if (vorab) vorab(qc);
      function Sonde() { const r = useHeuteAufgaben(quellen); return h("i", { "data-g": String(r.gelesen) }); }
      const { prelude } = await prerenderToNodeStream(h(QueryClientProvider, { client: qc }, h(Sonde)));
      let s = ""; for await (const t of prelude) s += t; return /data-g="(\w+)"/.exec(s)[1];
    };
    const ohneLnTeam = (qc) => { qc.setQueryData(["fahrgemeinschaft", "bestaetigt"], []); qc.setQueryData(["kraftstoff", "uebersicht", "ma-1"], { anfragen: [] }); };
    const ohneTeam = (qc) => { ohneLnTeam(qc); qc.setQueryData(["ln", "state"], {}); };   // A 12:28Z : state:ln lu aussi
    // C 11:06Z : la Unterweisung de Team (team_gruppen_meine) compte aussi.
    const geladen = (qc) => { ohneTeam(qc); qc.setQueryData(["team-gruppen-meine", "heute"], null); };
    expect(await lies({ me: ME, name: ME.name, basisGelesen: true }, geladen)).toBe("true");
    expect(await lies({ me: ME, name: ME.name, basisGelesen: false }, geladen)).toBe("false");   // Mappe / LN pas lues
    expect(await lies({ me: ME, name: ME.name, basisGelesen: true }, null)).toBe("false");      // FG et Kraftstoff en chargement
    expect(await lies({ me: ME, name: ME.name, basisGelesen: true }, ohneTeam)).toBe("false");  // Team en chargement
    expect(await lies({ me: ME, name: ME.name, basisGelesen: true, nurLesen: true }, ohneTeam)).toBe("true");   // viewAs : jamais lue
    expect(await lies({ me: ME, name: ME.name, basisGelesen: true }, (qc) => { ohneLnTeam(qc); qc.setQueryData(["team-gruppen-meine", "heute"], null); })).toBe("false");   // state:ln en chargement
  });
  it("l'hôte : basisGelesen = la règle de tunLeer (zurUnterschrift.gemessen && Array.isArray(lnFehlt)) ; HeuteFreiQuellen passe `gelesen`", () => {
    const q = readFileSync(new URL("../../smart/components/LageMitarbeiter.jsx", import.meta.url), "utf8");
    expect(q).toMatch(/basisGelesen: !!\(zurUnterschrift && zurUnterschrift\.gemessen && Array\.isArray\(lnFehlt\)\)/);
    const f = readFileSync(new URL("../components/HeuteFreiQuellen.jsx", import.meta.url), "utf8");
    expect(f).toMatch(/fristHeuteZahl\(\{ aufgaben: liste, fuerDich, gelesen[,}]/);
  });
});

describe("Heute frei · M1 : en vue empruntée (nurLesen = viewAs), aucune lecture de Für dich", () => {
  it("fuerDichLaden : inactif → aucun appel RPC, karten = null ; actif → un appel", async () => {
    const { fuerDichLaden } = await import("../aufgabenQuellen.js");
    const repo = { fuerDich: vi.fn(() => Promise.resolve({ offen: [] })) };
    const gesetzt = [];
    fuerDichLaden({ repo, aktiv: false, setzen: (x) => gesetzt.push(x) });
    await new Promise((r) => setTimeout(r, 0));
    expect(repo.fuerDich).not.toHaveBeenCalled();
    expect(gesetzt).toEqual([null]);
    fuerDichLaden({ repo, aktiv: true, setzen: noop2 });
    await new Promise((r) => setTimeout(r, 0));
    expect(repo.fuerDich).toHaveBeenCalledTimes(1);
  });
  it("HeuteFreiQuellen lit Für dich seulement hors nurLesen ; LageMitarbeiter donne nurLesen dans `quellen`", () => {
    const f = readFileSync(new URL("../components/HeuteFreiQuellen.jsx", import.meta.url), "utf8");
    expect(f).toMatch(/useFuerDichKarten\(repo, !quellen\.nurLesen\)/);
    const q = readFileSync(new URL("../../smart/components/LageMitarbeiter.jsx", import.meta.url), "utf8");
    expect(q).toMatch(/const quellen = q \? \{[^}]*nurLesen: !!q\.nurLesen/);
  });
  it("FuerDichPlatz (Für dich monté dans Heute, déjà en prod) : rien en nurLesen, MaFuerDich n'est pas monté", async () => {
    const { default: FuerDichPlatz } = await import("../components/FuerDichPlatz.jsx");
    expect(renderToStaticMarkup(<FuerDichPlatz nurLesen onZiel={() => {}} />)).toBe("");
    const src = readFileSync(new URL("../components/FuerDichPlatz.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/if \(nurLesen\) return null;/);
  });
});
const noop2 = () => {};

describe("Heute frei · « heute » strict (décision A, réserve 1)", () => {
  const J19 = new Date("2026-11-09T19:00:00+01:00"), J13 = new Date("2026-11-09T13:00:00+01:00"), J22 = new Date("2026-11-09T22:00:00+01:00");
  it("une Frist de demain 06:00 vue à 19:00 ne compte pas", () => {
    expect(fristHeuteZahl({ aufgaben: [], fuerDich: [{ etikett: "morgen", frist: "2026-11-10T06:00:00+01:00" }], jetzt: J19 })).toBe(0);
  });
  it("« dringend » (< 6 h) ne suffit pas : demain 02:00 vu à 22:00 (« in 4 Std. ») ne compte pas", () => {
    expect(fristHeuteZahl({ aufgaben: [], fuerDich: [{ etikett: "in 4 Std.", dringend: true, frist: "2026-11-10T02:00:00+01:00" }], jetzt: J22 })).toBe(0);
  });
  it("aujourd'hui compte, même étiquetée « in 2 Std. » ; überfällig compte", () => {
    expect(fristHeuteZahl({ aufgaben: [], fuerDich: [{ etikett: "in 2 Std.", dringend: true, frist: "2026-11-09T15:00:00+01:00" }], jetzt: J13 })).toBe(1);
    expect(fristHeuteZahl({ aufgaben: [], fuerDich: [{ etikett: "Überfällig", ueberfaellig: true, frist: "2026-11-08T10:00:00+01:00" }], jetzt: J13 })).toBe(1);
    expect(fristHeuteZahl({ aufgaben: [], fuerDich: [{ etikett: "heute 18:00" }], jetzt: J13 })).toBe(1);   // sans frist : l'étiquette du serveur
  });
  it("fuerDichLaden garde la Frist du serveur sur chaque carte", async () => {
    const { fuerDichLaden } = await import("../aufgabenQuellen.js");
    const lesung = { offen: [{ id: "a1", typ: "checkliste", faelligkeit: { gruppe: "dringend", etikett: "in 2 Std.", frist: "2026-11-09T15:00:00+01:00" } }] };
    let karten = null;
    fuerDichLaden({ repo: { fuerDich: () => Promise.resolve(lesung) }, aktiv: true, setzen: (k) => { karten = k; } });
    await new Promise((r) => setTimeout(r, 0));
    expect(karten.map((k) => k.frist)).toEqual(["2026-11-09T15:00:00+01:00"]);
  });
  it("HeuteFreiQuellen passe l'heure de la page (jetzt) au compte", () => {
    const f = readFileSync(new URL("../components/HeuteFreiQuellen.jsx", import.meta.url), "utf8");
    expect(f).toMatch(/fristHeuteZahl\(\{ aufgaben: liste, fuerDich, gelesen, jetzt: quellen\.jetzt \}\)/);
  });
});
