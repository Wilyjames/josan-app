// BANC (rouge sur la prod 145305cc56, vert avec le correctif) : le Profil du Mitarbeiter (palette, MQ_PROFIL=true) ment sur sa Fahrgemeinschaft, perd ses Unterkünfte à venir
//   et montre des dates ISO dans les fenêtres de la Fahrgemeinschaft — à verdir par la correction dans
//   src/modules/ma-profil/ProfilMaquette.jsx (l. 681 ; section sUnterk l. 645-662 ; l. 311, 326, 335).
// ============================================================
//  PARCOURS 009 (11.11.2026) · Mitarbeiter · Fuhrpark, Unterkunft, Fahrgemeinschaft.
//  Joué à l'écran (build local, monde de banc, 390×844 et 1366×768), puis réduit ici à son comportement :
//  ① P009-01 · une Fahrt BESTÄTIGT où le MA fait « ✓ Ich komme » affiche « Plan geändert, Fahrt wird geprüft »
//    au lieu de « ✓ Bestätigt — gute Fahrt! » ; le Fahrer lit « Plan geändert » au lieu de « du fährst ».
//    Cause : `fgPlanGeaendert(f)` est appelée SANS les Einträge du plan et rend `[]` — un tableau vide est VRAI.
//  ② P009-02 · un séjour réservé la semaine prochaine n'apparaît nulle part : la section « MEINE UNTERKUNFT »
//    ne montre que la nuit d'aujourd'hui ; « Meine Unterkünfte (kommend) » (R34 · U5) n'est montée que dans
//    l'ancien panneau (App.jsx:20177, rendu seulement si !MQ_PROFIL).
//  ③ P009-05 · « Kann nicht mitfahren », « Doch nicht mitfahren », « Problem melden » : la fenêtre dit
//    « BS Test · 2026-11-12 » alors que la carte dit « 12.11.2026 » (AUD-D12-012 : TT.MM.JJJJ côté salarié).
//  Harnais : celui de src/modules/ma-profil/__tests__/profil-maquette.test.jsx (crochets minimaux). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const spy = vi.hoisted(() => ({
  lohn: vi.fn(async () => []), uw: vi.fn(async () => ({ ok: true, zeilen: [] })), sGet: vi.fn(async () => null),
  push: vi.fn(async () => "inaktiv"), ns: vi.fn(async () => ({ moeglich: true, an: false })), from: vi.fn(), pw: vi.fn(async () => ({})),
  glocken: vi.fn(async () => []), frage: vi.fn(async () => ({ ok: true, text: "Auto kaputt" })),
  fp: null, ukListe: [], ukMelden: vi.fn(async () => ({})),
  fgListe: [], fgKomme: vi.fn(async () => ({})), fgAbsage: vi.fn(async () => ({})), fgZurueck: vi.fn(async () => ({})), fgProblem: vi.fn(async () => ({})),
  ref: { value: "" },
}));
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
vi.mock("../../i18n.js", async (orig) => ({ ...(await orig()), tt: (s) => s }));
vi.mock("../../supabase.js", () => ({ supabase: { from: spy.from, auth: { updateUser: spy.pw } } }));
vi.mock("../../lib/storage.js", async (orig) => ({ ...(await orig()), sGet: spy.sGet, sSet: vi.fn(), schreibFehlerText: (e) => String(e) }));
vi.mock("../../lib/files.js", () => ({ compressImage: vi.fn(), prepFile: vi.fn(), saveFile: vi.fn(), getFile: vi.fn(), dateiEntfernen: vi.fn(), downloadDataUrl: vi.fn() }));
vi.mock("../../lib/frage.js", () => ({ frage: spy.frage }));
vi.mock("../../lib/eigene-unterweisungen.js", () => ({ eigeneUnterweisungen: spy.uw }));
vi.mock("../../modules/lohn/meineAbrechnungen.js", async (orig) => ({ ...(await orig()), meineLohnabrechnungen: spy.lohn }));
vi.mock("../../modules/notifications/push.js", () => ({ getPushStatus: spy.push, subscribeToPush: vi.fn(), unsubscribeFromPush: vi.fn() }));
vi.mock("../../modules/notifications/nichtStoeren.js", () => ({ nichtStoerenLesen: spy.ns, nichtStoerenSetzen: vi.fn(), nichtStoerenToast: () => "" }));
vi.mock("../../modules/notifications/repository.js", () => ({ notificationsRepository: { meldungenVomTyp: spy.glocken } }));
vi.mock("../../modules/fuhrpark/hooks.js", () => ({ useFuhrpark: () => spy.fp }));
vi.mock("../../modules/fuhrpark/logic.js", () => ({ meinFahrzeug: () => null, maTuevChip: () => null, maAdacText: () => "", meineFahrzeugProtokolle: () => [] }));
vi.mock("../../modules/fuhrpark/components/FahrzeugProtokollSheet.jsx", () => ({ default: () => null }));
vi.mock("../../modules/unterkunft/repository.js", () => ({ unterkunftRepository: { liste: vi.fn() }, UNTERKUNFT_QK: ["unterkunft"],
  unterkunftProblemMelden: spy.ukMelden, UNTERKUNFT_PROBLEM_EMPFAENGER: ["verwaltung"] }));
vi.mock("../../modules/fahrgemeinschaft/repository.js", () => ({
  fahrgemeinschaftenRepository: { liste: vi.fn(), empfangBestaetigen: spy.fgKomme, mitfahrtAbsagen: spy.fgAbsage, empfangZurueckziehen: spy.fgZurueck },
  fgProblemRepository: { melden: spy.fgProblem }, FG_PROBLEM_EMPFAENGER: ["einsatzleiter"] }));
vi.mock("../../components/DateiVorschau.jsx", () => ({ default: () => null }));

const { default: ProfilFn } = await import("../../modules/ma-profil/ProfilMaquette.jsx");
const Profil = (p) => { H.i = 0; return ProfilFn(p); };
const { isoDay } = await import("../../lib/dates.js");

const ME = { id: "m-1", name: "Anna Muster", start: "Weg 1", tel: "+491" };
const tagIn = (n) => isoDay(new Date(Date.now() + n * 864e5));
const deTag = (iso) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}`;
const props = () => ({ me: ME, name: ME.name, data: { stammdaten: { mitarbeiter: [ME], social: {} } }, lohn: [], qualis: [],
  verf: {}, ui: {}, toast: vi.fn(), setStammdaten: vi.fn(() => Promise.resolve()), setQualis: vi.fn(() => Promise.resolve()), setVerf: vi.fn(), setUi: vi.fn(), fotos: {} });
// Parcourt l'arbre rendu ; les composants-fonctions du Profil (Kopf) et de l'Unterkunft sont rendus — c'est ce que l'écran montre.
const alle = (el, f, out = []) => {
  if (!el || typeof el !== "object") return out;
  if (Array.isArray(el)) { el.forEach((x) => alle(x, f, out)); return out; }
  if (typeof el.type === "function" && /^Kopf$|Unterkunft/.test(el.type.name || "")) { const r = el.type(el.props); if (r && f(r)) out.push(r); alle(r, f, out); return out; }
  if (el.props) { if (f(el)) out.push(el); alle(el.props.children, f, out); }
  return out;
};
const text = (e) => [].concat(e && e.props ? e.props.children : e).flat(9).map((x) => (typeof x === "string" || typeof x === "number" ? String(x) : x && x.props ? text(x) : "")).join("");
const knopf = (tree, re) => alle(tree, (e) => e.type === "button" && re.test(text(e)));
const sektion = (tree, id) => alle(tree, (e) => e.type === "section" && e.props.id === id)[0];
const statusMarken = (tree) => alle(tree, (e) => e.type === "span" && /^mx-mst /.test(e.props.className || "")).map(text);

beforeEach(() => {
  for (const s of Object.values(spy)) if (s && typeof s.mockClear === "function") s.mockClear();
  spy.fp = { laedt: false, fehler: null, fahrzeuge: [] }; spy.ukListe = []; spy.fgListe = []; H.vals = []; H.i = 0;
});

describe("PARCOURS 009 · Profil du Mitarbeiter — Fahrgemeinschaft et Unterkunft", () => {
  it("P009-01 · une Fahrt bestätigt dit son vrai état (Ich komme confirmé / je conduis), jamais « Plan geändert » sans changement de plan", () => {
    const d = tagIn(2);
    spy.fgListe = [
      { id: "f1", status: "Bestätigt", datum: d, baustelle: "BS-014", fahrer: { maId: "m-9", name: "Bert Beispiel" }, mitfahrer: [{ maId: "m-1", name: "Anna Muster" }], empfangen: { "m-1": "2026-11-10T08:00:00Z" } },
      { id: "f2", status: "Bestätigt", datum: tagIn(3), baustelle: "BS-021", fahrer: { maId: "m-1", name: "Anna Muster" }, mitfahrer: [{ maId: "m-9", name: "Bert Beispiel" }] },
      { id: "f3", status: "Bestätigt", datum: tagIn(4), baustelle: "BS-030", fahrer: { maId: "m-9", name: "Bert Beispiel" }, mitfahrer: [{ maId: "m-1", name: "Anna Muster" }] },
    ];
    const marken = statusMarken(Profil(props()));
    expect(marken).toEqual(["✓ Bestätigt — gute Fahrt!", "du fährst", "du fährst mit"]);
  });

  it("P009-02 · un séjour réservé la semaine prochaine se lit au Profil (« Meine Unterkünfte (kommend) »)", () => {
    const von = tagIn(9), bis = tagIn(13);
    spy.ukListe = [{ id: "uk-1", name: "Pension Beispielhaus", adresse: "Beispielweg 1", belegungen: [{ id: "b1", maId: "m-1", name: "Anna Muster", von, bis }] }];
    const tree = Profil(props());
    const s = text(sektion(tree, "pf-unterk")) + alle(sektion(tree, "pf-unterk"), () => true).map(text).join(" ");
    expect(s, "aujourd'hui : rien, c'est juste").toContain("Aktuell ist dir keine Unterkunft zugeordnet.");
    expect(s, "la maison à venir").toContain("Pension Beispielhaus");
    expect(s, "et ses dates").toContain(deTag(von));
  });

  it("P009-05 · les fenêtres de la Fahrgemeinschaft disent la date comme la carte (TT.MM.JJJJ), pas en ISO", async () => {
    const d = tagIn(2);
    spy.fgListe = [
      { id: "f1", status: "Bestätigt", datum: d, baustelle: "BS-014", fahrer: { maId: "m-9", name: "Bert Beispiel" }, mitfahrer: [{ maId: "m-1", name: "Anna Muster" }] },
      { id: "f2", status: "Bestätigt", datum: d, baustelle: "BS-021", fahrer: { maId: "m-9", name: "Bert Beispiel" }, mitfahrer: [{ maId: "m-1", name: "Anna Muster" }], empfangen: { "m-1": true } },
    ];
    const tree = Profil(props());
    await knopf(tree, /Kann nicht mitfahren/)[0].props.onClick();
    await knopf(tree, /Doch nicht mitfahren/)[0].props.onClick();
    await alle(tree, (e) => e.type === "button" && /^Problem melden$/.test(text(e)))[0].props.onClick();
    expect(spy.frage).toHaveBeenCalledTimes(3);
    for (const [arg] of spy.frage.mock.calls) {
      expect(arg.text, arg.titel).toContain(deTag(d));
      expect(arg.text, arg.titel).not.toContain(d);
    }
  });
});
