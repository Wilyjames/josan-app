// ============================================================
//  TAGESBERICHT · KONZEPT-REST B — k97p R1 : « Frist erneut übertragen » (clé tagesbericht:fristen).
//  Si le report de la Frist échoue après le renommage daté (ou si l'onglet se ferme entre les deux appels), la tâche
//  neuve reste sans Frist. L'éditeur de la tâche neuve offre alors de rejouer le report, tant qu'il n'est pas fait.
//   ① règles pures : fristVorgaenger (même fonction, même place, close la veille), fristNachzuholen (le prédécesseur
//      a une règle active, la neuve aucune), fristUmziehen idempotent (une règle déjà sur la neuve : rien n'est écrit)
//   ② FristStamm : le bouton seulement tant que la Frist n'est pas reportée ; sinon les octets d'avant
//   ③ le geste : rejoue le report (ancienne, neuve, jour, heute), relit ; un refus se dit et le bouton reste ; rejouable
//   ④ StammEditor : la tâche neuve reçoit son prédécesseur ; le message d'échec du renommage nomme le bouton
//  Harnais de fristen-umbenennen.test.jsx (useState en tiroir à cases). Données inventées.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const H = vi.hoisted(() => ({ slots: [], i: 0 }));
vi.mock("react", async (orig) => {
  const m = await orig();
  const useState = (init) => {
    const i = H.i++;
    if (!(i in H.slots)) H.slots[i] = typeof init === "function" ? init() : init;
    return [H.slots[i], (v) => { H.slots[i] = typeof v === "function" ? v(H.slots[i]) : v; }];
  };
  const useMemo = (fn) => fn();
  return { ...m, default: { ...m.default, useState, useMemo }, useState, useMemo };
});

const D = vi.hoisted(() => ({ hook: null, schreiben: null, umzug: [], umzugAntwort: null, neu: 0, regeln: [] }));
vi.mock("../hooks.js", () => ({ useStamm: () => D.hook }));
vi.mock("../repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, tagesberichtRepository: { stammSchreiben: (ops) => D.schreiben(ops) } };
});
vi.mock("../fristenRepository.js", async (orig) => ({ ...(await orig()),
  fristUmziehen: (plan) => { D.umzug.push(plan); return Promise.resolve(D.umzugAntwort); } }));
vi.mock("../fristenHooks.js", () => ({
  useMeineFristen: () => ({ daten: null, laedt: false, fehler: null, neuLaden() {} }),
  useFristRegeln: () => ({ daten: D.regeln, laedt: false, fehler: null, neuLaden() {} }),
  useFristenWoche: () => ({ daten: null, laedt: false, fehler: null, neuLaden() {} }),
  useFristErledigen: () => ({ erledigen: async () => null, laeuft: false, fehler: null }),
  useFristSchreiben: () => ({ schreiben: async () => null, laeuft: false, fehler: null }),
  fristenNeuLaden: () => { D.neu += 1; return Promise.resolve(); },
}));
import StammEditor from "../components/StammEditor.jsx";
import { FristStamm, FristEditor } from "../components/Fristen.jsx";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";

const A = "00000000-0000-4000-8000-0000000000a1";
const T1 = "10000000-0000-4000-8000-000000000001";
const T2 = "10000000-0000-4000-8000-000000000002";
const T3 = "10000000-0000-4000-8000-000000000003";
const Z1 = "20000000-0000-4000-8000-000000000001";
const HEUTE = "2026-11-26";
// T2 « Abrechnung » renommée au 01.12. en T3 « Rechnungen » (même fonction, même place) ; T1 n'a rien à voir.
const ALT = { id: T2, funktion_id: "tank", titel: "Abrechnung", position: 1, gueltig_ab: "2026-01-01", gueltig_bis: "2026-11-30", archiviert: false };
const NEU = { id: T3, funktion_id: "tank", titel: "Rechnungen", position: 1, gueltig_ab: "2026-12-01", gueltig_bis: null, archiviert: false };
const T1_ = { id: T1, funktion_id: "tank", titel: "Bestellungen", position: 0, gueltig_ab: "2026-01-01", gueltig_bis: null, archiviert: false };
const THEMEN = [T1_, ALT, NEU];
const STAMM = {
  einstellungen: { standardzeit: { von: "09:00", bis: "17:30" } },
  funktionen: [{ id: "tank", name: "Tank", position: 0, archiviert: false }],
  themen: THEMEN,
  zuordnungen: [{ id: Z1, profil_id: A, email: "anna.arndt@demo.invalid", funktion_id: "tank", art: "haupt", gueltig_ab: "2026-01-01", gueltig_bis: null, archiviert: false }],
  personen: [],
  signale: [],
};
const KONTEN = [{ profil_id: A, name: "Anna Arndt", email: "anna.arndt@demo.invalid" }];
const REGEL = { art: "woechentlich", wochentag: 5 };
const R_ALT = { id: "f-alt", thema_id: T2, regel: REGEL, gueltig_ab: "2026-11-01", version: 1, archiviert: false };
const R_NEU = { id: "f-neu", thema_id: T3, regel: REGEL, gueltig_ab: "2026-12-01", version: 1, archiviert: false };

const M = "tagesbericht:modul", F = "tagesbericht:fristen";
const karte = (k) => schalterLeserSetzen(k === undefined ? null : () => k);

beforeEach(() => {
  D.umzug = []; D.neu = 0; D.umzugAntwort = { uebertragen: true, regel: R_NEU }; D.regeln = [R_ALT];
  D.schreiben = vi.fn(async (ops) => ({ angewendet: ops.length }));
  D.hook = { data: STAMM, isLoading: false, error: null, refetch: vi.fn() };
});
afterEach(() => { karte(undefined); });

const html = (el) => { H.slots = []; H.i = 0; return renderToStaticMarkup(el); };
const baumKnoten = (baum) => {
  const out = [];
  const lauf = (n) => {
    if (Array.isArray(n)) return n.forEach(lauf);
    if (!n || typeof n !== "object" || !n.props) return;
    out.push(n);
    lauf(n.props.children);
  };
  lauf(baum);
  return out;
};

describe("① règles pures", async () => {
  const R = await vi.importActual("../fristenRepository.js");
  it("fristVorgaenger : même fonction, même place, close la veille — sinon null", () => {
    expect(R.fristVorgaenger(NEU, THEMEN)).toBe(ALT);
    expect(R.fristVorgaenger(T1_, THEMEN)).toBeNull();
    expect(R.fristVorgaenger(ALT, THEMEN)).toBeNull();
    expect(R.fristVorgaenger(NEU, [T1_, { ...ALT, position: 2 }, NEU])).toBeNull();
    expect(R.fristVorgaenger(NEU, [T1_, { ...ALT, funktion_id: "verwaltung" }, NEU])).toBeNull();
    expect(R.fristVorgaenger(NEU, [T1_, { ...ALT, gueltig_bis: "2026-11-29" }, NEU])).toBeNull();
    expect(R.fristVorgaenger(NEU, [T1_, { ...ALT, archiviert: true }, NEU])).toBeNull();
    expect(R.fristVorgaenger(NEU, null)).toBeNull();
  });
  it("fristNachzuholen : vrai tant que le prédécesseur a une règle active et la neuve aucune", () => {
    expect(R.fristNachzuholen(NEU, ALT, [R_ALT])).toBe(true);
    expect(R.fristNachzuholen(NEU, ALT, [R_ALT, R_NEU])).toBe(false);
    expect(R.fristNachzuholen(NEU, ALT, [])).toBe(false);
    expect(R.fristNachzuholen(NEU, ALT, [{ ...R_ALT, archiviert: true }])).toBe(false);
    expect(R.fristNachzuholen(NEU, null, [R_ALT])).toBe(false);
    expect(R.fristNachzuholen(NEU, ALT, null)).toBe(false);
  });
  it("fristUmziehen idempotent : une règle déjà sur la neuve → rendue telle quelle, rien n'est écrit", async () => {
    const aufrufe = [];
    const repo = (regeln) => ({ regeln: async () => regeln, schreiben: async (a) => { aufrufe.push(a); return { id: "x", ...a.frist }; } });
    expect(await R.fristUmziehen({ alt: T2, neu: T3, ab: "2026-12-01" }, repo([R_ALT, R_NEU]))).toEqual({ uebertragen: true, regel: R_NEU, schon: true });
    expect(aufrufe).toEqual([]);
    const erst = await R.fristUmziehen({ alt: T2, neu: T3, ab: "2026-12-01" }, repo([R_ALT]));
    expect(erst).toMatchObject({ uebertragen: true });
    expect(aufrufe).toHaveLength(1);
  });
});

describe("② FristStamm : le bouton tant que la Frist n'est pas reportée", () => {
  it("prédécesseur avec règle, la neuve sans : « Frist erneut übertragen »", () => {
    const h = html(<FristStamm thema={NEU} heute={HEUTE} vorgaenger={ALT} />);
    expect(h).toContain("Frist erneut übertragen");
    expect(h).toContain("Die Frist der bisherigen Aufgabe ist noch nicht übertragen.");
    expect(h).toContain(`data-aktion="fnachholen.${T3}"`);
  });
  it("report fait, aucun prédécesseur, ou prédécesseur sans règle : les octets d'avant (l'éditeur seul)", () => {
    const seul = (regel) => html(<FristEditor key="x" thema={NEU} regel={regel} heute={HEUTE} />);
    D.regeln = [R_ALT, R_NEU];
    expect(html(<FristStamm thema={NEU} heute={HEUTE} vorgaenger={ALT} />)).toBe(seul(R_NEU));
    D.regeln = [R_ALT];
    expect(html(<FristStamm thema={NEU} heute={HEUTE} />)).toBe(seul(null));
    D.regeln = [];
    expect(html(<FristStamm thema={NEU} heute={HEUTE} vorgaenger={ALT} />)).toBe(seul(null));
    expect(html(<FristStamm thema={NEU} heute={HEUTE} vorgaenger={ALT} />)).not.toContain("erneut");
  });
});

describe("③ le geste : rejouable", () => {
  const nachholen = () => {
    const frag = FristStamm({ thema: NEU, heute: HEUTE, vorgaenger: ALT });
    const kind = baumKnoten(frag).find((n) => typeof n.type === "function" && n.type !== FristEditor);
    expect(kind, "FristNachholen monté").toBeTruthy();
    H.slots = [];
    const zeichne = () => { H.i = 0; return kind.type(kind.props); };
    return { zeichne, knopf: () => baumKnoten(zeichne()).find((n) => n.type === "button") };
  };
  it("rejoue le report (ancienne, neuve, jour, heute) et relit les Fristen", async () => {
    const n = nachholen();
    await n.knopf().props.onClick();
    expect(D.umzug).toEqual([{ alt: T2, neu: T3, ab: "2026-12-01", heute: HEUTE }]);
    expect(D.neu).toBe(1);
    expect(renderToStaticMarkup(n.zeichne())).not.toContain("role=\"alert\"");
  });
  it("un refus se dit ; le bouton reste et se rejoue", async () => {
    D.umzugAntwort = { fehler: "Ein anderes Gerät war schneller — bitte neu laden", code: "PT409" };
    const n = nachholen();
    await n.knopf().props.onClick();
    const h = renderToStaticMarkup(n.zeichne());
    expect(h).toContain("role=\"alert\"");
    expect(h).toContain("Ein anderes Gerät war schneller");
    expect(n.knopf().props.disabled).toBe(false);
    D.umzugAntwort = { uebertragen: true, regel: R_NEU };
    await n.knopf().props.onClick();
    expect(D.umzug).toHaveLength(2);
    expect(renderToStaticMarkup(n.zeichne())).not.toContain("role=\"alert\"");
  });
});

describe("④ StammEditor : la tâche neuve connaît son prédécesseur", () => {
  beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date(`${HEUTE}T10:00:00Z`)); });
  afterEach(() => { vi.useRealTimers(); });
  function montieren() {
    H.slots = [];
    let baum = null;
    const rendern = () => { H.i = 0; baum = StammEditor({ konten: KONTEN }); return baum; };
    rendern();
    const finde = (pred, was) => { const e = baumKnoten(baum).find(pred); if (!e) throw new Error(`introuvable : ${was}`); return e; };
    return {
      baum: () => baum,
      reiter: (k) => { finde((e) => e.props["data-reiter"] === k, k).props.onClick(); rendern(); },
      tippe: (name, wert) => { finde((e) => e.props.name === name && e.props.onChange, name).props.onChange({ target: { value: wert } }); rendern(); },
      klick: async (aktion) => { const k = finde((e) => e.type === "button" && e.props["data-aktion"] === aktion, aktion); await k.props.onClick(); await new Promise((r) => setTimeout(r, 0)); rendern(); },
      html: () => renderToStaticMarkup(baum),
    };
  }
  it("clé AN : FristStamm de T3 reçoit T2, ceux de T1 et T2 aucun ; le bouton se voit sous T3", () => {
    karte({ [M]: "an", [F]: "an" });
    const m = montieren();
    m.reiter("aufgaben");
    const fs = baumKnoten(m.baum()).filter((n) => n.type === FristStamm);
    const von = Object.fromEntries(fs.map((n) => [n.props.thema.id, n.props.vorgaenger ? n.props.vorgaenger.id : null]));
    expect(von).toEqual({ [T1]: null, [T2]: null, [T3]: T2 });
    expect(m.html()).toContain("Frist erneut übertragen");
  });
  it("clé AUS : aucun FristStamm, aucun bouton", () => {
    karte({ [M]: "an" });
    const m = montieren();
    m.reiter("aufgaben");
    expect(baumKnoten(m.baum()).filter((n) => n.type === FristStamm)).toEqual([]);
    expect(m.html()).not.toContain("erneut");
  });
  it("l'échec du report après le renommage nomme le geste de rattrapage", async () => {
    karte({ [M]: "an", [F]: "an" });
    D.hook = { ...D.hook, data: { ...STAMM, themen: [T1_, { ...ALT, gueltig_bis: null }] } };
    D.umzugAntwort = { fehler: "Keine Berechtigung", code: "42501" };
    const m = montieren();
    m.reiter("aufgaben");
    m.tippe(`ttitel.${T2}`, "Rechnungen");
    m.tippe(`tab.${T2}`, "2026-12-01");
    await m.klick(`tumbenennen.${T2}`);
    await m.klick("speichern");
    expect(m.html()).toContain("Frist nicht übertragen:");
    expect(m.html()).toContain("„Frist erneut übertragen“ an der neuen Aufgabe");
  });
});
