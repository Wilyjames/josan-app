// ============================================================
//  Z1 J2 · 13.12.2026 — TABLEAU C, LIGNE 101 : « Profil, Nachweise : prévenu
//  avec les Schichten qu'il perdrait ». Heute le disait ; le Profil, là où le
//  Mitarbeiter renouvelle sa pièce, ne disait que « noch N Tage ».
//  ① la règle (nachweisFolgen) : les Schichten APRÈS la fin de la pièce, et
//     seulement celles dont la fonction exige la pièce — c'est la Vorschau
//     (vorschauFuerPerson), pas une deuxième règle ;
//  ② « pas lu » (Plan ou pièces absents) → null, jamais « rien en jeu » ;
//  ③ le Profil, clé ma:zwilling_einfach_1213 AN : la phrase sous la pièce ;
//  ④ clé AUS : l'écran d'avant, à l'octet près pour cette carte.
//  Même doublure que audit-1111.test.jsx. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const spy = vi.hoisted(() => ({
  lohn: vi.fn(async () => []), uw: vi.fn(async () => ({ ok: true, zeilen: [] })), sGet: vi.fn(async () => null),
  push: vi.fn(async () => "inaktiv"), ns: vi.fn(async () => ({ moeglich: true, an: false })), from: vi.fn(), pw: vi.fn(async () => ({})),
  glocken: vi.fn(async () => []), sub: vi.fn(async () => ({ ok: true })), unsub: vi.fn(async () => ({})), nsSet: vi.fn(async () => ({ ok: true, an: true })),
  frage: vi.fn(async () => ({ ok: true, text: "Heizung kaputt" })),
  panne: vi.fn(async () => ({})), anfrage: vi.fn(async () => ({})), fp: null,
  ukListe: [], ukMelden: vi.fn(async () => ({})),
  fgListe: [], fgKomme: vi.fn(async () => ({})), fgAbsage: vi.fn(async () => ({})), fgZurueck: vi.fn(async () => ({})), fgProblem: vi.fn(async () => ({})),
  ref: { value: "" },
}));
// Émulateur minimal de crochets : l'état survit d'un rendu au suivant (indice d'appel).
const H = vi.hoisted(() => ({ vals: [], i: 0 }));
vi.mock("react", () => ({
  useState: (v) => { const k = H.i++; if (!(k in H.vals)) H.vals[k] = typeof v === "function" ? v() : v;
    return [H.vals[k], (x) => { H.vals[k] = typeof x === "function" ? x(H.vals[k]) : x; }]; },
  useRef: (init) => { const k = H.i++; if (!(k in H.vals)) H.vals[k] = { current: init === undefined || init === null ? spy.ref : init }; return H.vals[k]; },
  useEffect: (fn) => { fn(); },
}));
vi.mock("@tanstack/react-query", async (orig) => ({ ...(await orig()),
  useQuery: ({ queryKey }) => ({ isLoading: false, data: queryKey[0] === "fahrgemeinschaft" ? spy.fgListe : spy.ukListe }),
}));
vi.mock("../../../i18n.js", async (orig) => ({ ...(await orig()), tt: (s) => s }));
vi.mock("../../../supabase.js", () => ({ supabase: { from: spy.from, auth: { updateUser: spy.pw } } }));
vi.mock("../../../lib/storage.js", async (orig) => ({ ...(await orig()), sGet: spy.sGet, sSet: vi.fn(), schreibFehlerText: (e) => String(e) }));
vi.mock("../../../lib/files.js", () => ({ compressImage: vi.fn(), prepFile: vi.fn(), saveFile: vi.fn(), getFile: vi.fn(), dateiEntfernen: vi.fn(), downloadDataUrl: vi.fn() }));
vi.mock("../../../lib/frage.js", () => ({ frage: spy.frage }));
vi.mock("../../../lib/eigene-unterweisungen.js", () => ({ eigeneUnterweisungen: spy.uw }));
vi.mock("../../lohn/meineAbrechnungen.js", async (orig) => ({ ...(await orig()), meineLohnabrechnungen: spy.lohn }));
vi.mock("../../notifications/push.js", () => ({ getPushStatus: spy.push, subscribeToPush: spy.sub, unsubscribeFromPush: spy.unsub }));
vi.mock("../../notifications/nichtStoeren.js", () => ({ nichtStoerenLesen: spy.ns, nichtStoerenSetzen: spy.nsSet, nichtStoerenToast: () => "" }));
vi.mock("../../notifications/repository.js", () => ({ notificationsRepository: { meldungenVomTyp: spy.glocken } }));
vi.mock("../../fuhrpark/hooks.js", () => ({ useFuhrpark: () => spy.fp }));
vi.mock("../../fuhrpark/logic.js", () => ({ meinFahrzeug: (fp) => (fp.meins ? { fahrzeug: fp.meins } : null), maTuevChip: () => null, maAdacText: () => "", meineFahrzeugProtokolle: () => [] }));
vi.mock("../../fuhrpark/components/FahrzeugProtokollSheet.jsx", () => ({ default: () => null }));
vi.mock("../../unterkunft/repository.js", () => ({ unterkunftRepository: { liste: vi.fn() }, UNTERKUNFT_QK: ["unterkunft"],
  unterkunftProblemMelden: spy.ukMelden, UNTERKUNFT_PROBLEM_EMPFAENGER: ["verwaltung"] }));
vi.mock("../../fahrgemeinschaft/repository.js", () => ({
  fahrgemeinschaftenRepository: { liste: vi.fn(), empfangBestaetigen: spy.fgKomme, mitfahrtAbsagen: spy.fgAbsage, empfangZurueckziehen: spy.fgZurueck },
  fgProblemRepository: { melden: spy.fgProblem }, FG_PROBLEM_EMPFAENGER: ["einsatzleiter"] }));
vi.mock("../../../components/DateiVorschau.jsx", () => ({ default: () => null }));

const { default: ProfilFn } = await import("../ProfilMaquette.jsx");
const Profil = (p) => { H.i = 0; return ProfilFn(p); };
const { isoDay } = await import("../../../lib/dates.js");

const ME = { id: "m-1", name: "Anna Muster", start: "Weg 1", tel: "+491", geburtstag: "1990-01-01" };
const props = (extra) => ({ me: ME, name: ME.name, data: { stammdaten: { mitarbeiter: [ME], social: { facebook: "fb.com/x" } } }, lohn: [], qualis: [],
  verf: {}, ui: {}, toast: vi.fn(), setStammdaten: vi.fn(() => Promise.resolve()), setQualis: vi.fn(() => Promise.resolve()), setVerf: vi.fn(), setUi: vi.fn(), fotos: {}, ...extra });
const alle = (el, f, out = []) => {
  if (!el || typeof el !== "object") return out;
  if (Array.isArray(el)) { el.forEach((x) => alle(x, f, out)); return out; }
  if (typeof el.type === "function" && el.type.name === "Kopf") { const r = el.type(el.props); if (f(r)) out.push(r); alle(r, f, out); return out; }
  if (el.props) { if (f(el)) out.push(el); alle(el.props.children, f, out); }
  return out;
};
const text = (e) => [].concat(e.props.children).flat(9).filter((x) => typeof x === "string").join("");

const fpLeer = () => ({ laedt: false, fehler: null, fahrzeuge: [], panneMelden: spy.panne, fahrzeugAnfrageStellen: spy.anfrage });
const { schalterLeserSetzen } = await import("../../../lib/schalterKarte.js");
const { nachweisFolgen, nachweisFolgeText } = await import("../nachweisFolgen.js");
const { afterEach } = await import("vitest");

// La semaine qui commence au prochain lundi (jamais aujourd'hui : la Vorschau regarde devant).
const t = new Date(); const bisMo = ((8 - t.getDay()) % 7) || 7;
const MO = new Date(t.getFullYear(), t.getMonth(), t.getDate() + bisMo);
const tagIso = (n) => isoDay(new Date(MO.getFullYear(), MO.getMonth(), MO.getDate() + n));
const leerTag = () => ({ uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "" });
function woche(name, fn, idx) {
  const b = { addr: "", rechnr: "", titles: Array(7).fill("Musterstadt"), days: Array(7).fill(null).map(() => leerTag()), pers: [], mat: [] };
  const p = { perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) };
  for (const i of idx) { b.days[i] = { ...b.days[i], uhrzeit: "22:00 - 06:00", kunde: "Musterkunde" }; p.perDay[i] = { funktion: fn, gemeldet: name, abgerechnet: "", auto: "" }; }
  b.pers.push(p);
  const d = (n) => tagIso(n).split("-");
  return { tag: `${d(0)[2]}.${d(0)[1]}-${d(6)[2]}.${d(6)[1]}.${d(6)[0].slice(2)}`, monday: `${tagIso(0)}T00:00:00.000Z`, blocks: [b] };
}
const SIPO = { id: "q-sipo", maId: "m-1", name: "Prüfungsschein 100 SI Sicherungsposten", ablauf: tagIso(1) };   // tombe le mardi
const SEH = { id: "q-seh", maId: "m-1", name: "Sehtest G25", ablauf: tagIso(1) };                             // aucune fonction ne l'exige ici
const WEEKS = [woche("Anna Muster", "100 SI", [0, 2, 3])];                                                      // lundi, mercredi, jeudi
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));

describe("Tableau C l. 101 · la règle", () => {
  it("① les Schichten après la fin de la pièce, celles que sa fonction exige — rien pour une pièce qu'aucune Schicht n'exige", () => {
    const f = nachweisFolgen({ qualis: [SIPO, SEH], weeks: WEEKS, sd: { mitarbeiter: [ME] }, name: ME.name, maId: ME.id });
    expect(f).toEqual({ "q-sipo": [tagIso(2), tagIso(3)] });
    expect(nachweisFolgeText(f["q-sipo"])).toMatch(/^Sonst fällt deine Schicht am (Mo|Di|Mi|Do|Fr|Sa|So) \d\d\.\d\d\. weg \(und 1 weitere Schicht\)\.$/);
    expect(nachweisFolgeText(f["q-seh"])).toBe(null);
    expect(nachweisFolgeText([tagIso(2)], { vorbei: true })).toMatch(/^Deine Schicht am .* fällt weg — bitte erneuern\.$/);
  });
  it("② pas lu → null (jamais « rien en jeu »)", () => {
    expect(nachweisFolgen({ qualis: null, weeks: WEEKS, name: ME.name, maId: ME.id })).toBe(null);
    expect(nachweisFolgen({ qualis: [SIPO], weeks: undefined, name: ME.name, maId: ME.id })).toBe(null);
    expect(nachweisFolgen({ qualis: [SIPO], weeks: WEEKS })).toBe(null);
  });
});

describe("Tableau C l. 101 · le Profil", () => {
  beforeEach(() => { spy.fp = fpLeer(); H.vals = []; H.i = 0; });
  const p = () => props({ qualis: [SIPO, SEH], data: { weeks: WEEKS, stammdaten: { mitarbeiter: [ME], social: {} } } });
  const folgen = (tree) => alle(tree, (e) => e.props && e.props["data-anker"] === "ma-profil.nachweis-folge").map(text);

  it("③ clé AN : sous le Schein qui tombe, la Schicht perdue ; rien sous le Sehtest", () => {
    karte({ "ma:zwilling_einfach_1213": "an" });
    const z = folgen(Profil(p()));
    expect(z).toHaveLength(1);
    expect(z[0]).toMatch(/^Sonst fällt deine Schicht am .* weg \(und 1 weitere Schicht\)\.$/);
    expect(z[0]).not.toMatch(/Funktion|Ablauf|Vorschau|Profil/);   // mots de chantier, comme la carte d'Heute
  });
  it("④ clé AUS : aucune phrase, la carte d'avant", () => {
    karte({});
    expect(folgen(Profil(p()))).toEqual([]);
  });
});
