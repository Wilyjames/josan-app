// ============================================================
//  Z1 J2 · 13.12.2026 — TABLEAU C, LIGNE 103 (6.T5), CÔTÉ MITARBEITER, dans le Profil › Meine Fahrgemeinschaft :
//  ① clé AN, après SON Absage et un nouveau groupe le même jour : « Neu organisiert: du fährst mit … » ;
//  ② clé AN, l'Absage d'un collègue dans un groupe reconfirmé : « Gruppe neu organisiert » ;
//  ③ clé AUS : les phrases d'avant. Même doublure que audit-1111.test.jsx. DONNÉES INVENTÉES.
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
const text = (e) => [].concat(e.props.children).flat(9).map((x) => (x && x.type && x.type.name === "FgWartet" ? x.props.children : x)).filter((x) => typeof x === "string").join("");

const fpLeer = () => ({ laedt: false, fehler: null, fahrzeuge: [], panneMelden: spy.panne, fahrzeugAnfrageStellen: spy.anfrage });
const { schalterLeserSetzen } = await import("../../../lib/schalterKarte.js");
const { afterEach } = await import("vitest");
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));

const tagPlus = (n) => { const t = new Date(); return isoDay(new Date(t.getFullYear(), t.getMonth(), t.getDate() + n)); };
const TAG = tagPlus(3), BS = "BS-014 · Nordring";
const ALT = { id: "fg-alt", datum: TAG, baustelle: BS, status: "Problem", abfahrtZeit: "06:15", fahrer: { name: "MA-14", maId: "ma-14" },
  mitfahrer: [{ name: ME.name, maId: ME.id }], absagen: { [ME.id]: { ts: "2026-12-13T08:00:00Z", grund: "Termin", name: ME.name } } };
const NEU = { id: "fg-neu", datum: TAG, baustelle: BS, status: "Bestätigt", abfahrtZeit: "05:50", fahrer: { name: "MA-20", maId: "ma-20" },
  mitfahrer: [{ name: ME.name, maId: ME.id }], absagen: { "ma-30": { ts: "2026-12-13T08:00:00Z", grund: "privat", name: "MA-30" } } };
const zeilen = () => alle(Profil(props()), (e) => e.type === "small" && /Du hast abgesagt|Abgesagt:/.test(text(e))).map(text);

describe("Tableau C l. 103 · Profil › Meine Fahrgemeinschaft", () => {
  beforeEach(() => { spy.fp = fpLeer(); spy.ukListe = []; H.vals = []; H.i = 0; spy.fgListe = [ALT, NEU]; });
  it("① + ② clé AN : son nouveau groupe nommé ; le groupe reconfirmé dit « neu organisiert »", () => {
    karte({ "ma:zwilling_einfach_1213": "an" });
    const z = zeilen();
    expect(z).toContain("↩ Du hast abgesagt (Termin) — Neu organisiert: du fährst mit MA-20, Abfahrt 05:50.");
    expect(z.find((x) => x.startsWith("↩ Abgesagt: MA-30"))).toMatch(/— Gruppe neu organisiert; deine Zusage gilt weiter\.$/);
    expect(z.join(" ")).not.toContain("privat");   // le motif d'autrui n'est jamais montré
  });
  it("③ clé AUS : les phrases d'avant", () => {
    karte({});
    const z = zeilen();
    expect(z).toContain("↩ Du hast abgesagt (Termin) — Die Einsatzleitung organisiert neu.");
    expect(z.find((x) => x.startsWith("↩ Abgesagt: MA-30"))).toMatch(/— Die Einsatzleitung organisiert neu; deine Zusage gilt weiter\.$/);
  });
});
