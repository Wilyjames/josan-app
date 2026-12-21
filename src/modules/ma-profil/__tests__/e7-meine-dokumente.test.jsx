// ============================================================
//  13.11.2026 · train 39 · E7 · 433050 (K3 04-1) — « Meine Dokumente » au Profil.
//  ① la RPC part dans SA vue, jamais sous viewAs ;
//  ② null (pas de serveur) ou [] (interrupteur AUS) : AUCUNE section, l'écran
//    est celui d'aujourd'hui (mêmes sections, même ordre) ;
//  ③ une liste : le bloc pf-dok DANS la carte « Meine Nachweise » (pf-nachw ;
//    aucune section ni pastille de plus, inventaire n°13), un bouton
//    « ansehen » par pièce qui a un fichier, « keine Datei » sinon ;
//  ④ la forme des lignes (dokAusReihe).
//  Décor repris de profil-maquette.test.jsx (crochets minimaux). DONNÉES INVENTÉES.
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
  ref: { value: "" }, dok: vi.fn(async () => null),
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
vi.mock("../meineDokumente.js", async (orig) => ({ ...(await orig()), meineDokumente: spy.dok }));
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
const ruhe = async () => { for (let i = 0; i < 6; i++) await Promise.resolve(); };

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
const sektionen = (tree) => alle(tree, (e) => e.type === "section").map((e) => e.props.id);
const text = (e) => [].concat(e.props.children).flat(9).filter((x) => typeof x === "string").join("");
const knopf = (tree, re) => alle(tree, (e) => e.type === "button" && re.test(text(e)));
const fpLeer = () => ({ laedt: false, fehler: null, fahrzeuge: [], panneMelden: spy.panne, fahrzeugAnfrageStellen: spy.anfrage });

beforeEach(() => {
  for (const s of Object.values(spy)) if (s && typeof s.mockClear === "function") s.mockClear();
  spy.fp = fpLeer(); spy.ukListe = []; spy.fgListe = []; spy.ref.value = ""; H.vals = []; H.i = 0;
});

describe("E7 433050 · Meine Dokumente au Profil", () => {
  const ORDRE = ["pf-foto", "pf-folgen", "pf-lohn", "pf-daten", "pf-nachw", "pf-schul", "pf-anz", "pf-notf", "pf-verf", "pf-push", "pf-pw", "pf-fz", "pf-unterk", "pf-fg"];
  it("① viewAs : la RPC ne part pas, aucune section", () => {
    spy.dok.mockResolvedValue([{ id: "d1", name: "Arbeitsvertrag", fileId: "f-1", fname: "v.pdf", ausgestellt: "", ablauf: "" }]);
    const tree = Profil(props({ viewAs: "Anna Muster", nurLesen: true }));
    expect(spy.dok).not.toHaveBeenCalled();
    expect(alle(tree, (e) => e.props && e.props.id === "pf-dok")).toHaveLength(0);
  });
  for (const [nom, wert] of [["null (pas de serveur)", null], ["[] (interrupteur AUS)", []]]) {
    it(`② ${nom} : aucune section, l'ordre d'aujourd'hui`, async () => {
      spy.dok.mockResolvedValue(wert);
      Profil(props()); await ruhe();
      expect(spy.dok).toHaveBeenCalledTimes(1);
      const tree = Profil(props());
      expect(sektionen(tree)).toEqual(ORDRE);
      expect(alle(tree, (e) => e.props && e.props.id === "pf-dok")).toHaveLength(0);
    });
  }
  it("③ une liste : le bloc pf-dok dans pf-nachw, mêmes sections, ansehen par fichier, « keine Datei » sinon", async () => {
    spy.dok.mockResolvedValue([
      { id: "d1", name: "Arbeitsvertrag", fileId: "f-1", fname: "vertrag-erfunden.pdf", ausgestellt: "2026-01-02", ablauf: "" },
      { id: "d2", name: "Sipo-Schein", fileId: "", fname: "", ausgestellt: "", ablauf: "2027-03-01" },
    ]);
    Profil(props()); await ruhe();
    const tree = Profil(props());
    expect(sektionen(tree)).toEqual(ORDRE);
    const nachw = alle(tree, (e) => e.type === "section" && e.props.id === "pf-nachw")[0];
    const karte = alle(nachw, (e) => e.props && e.props.id === "pf-dok")[0];
    expect(karte).toBeTruthy();
    expect(knopf(karte, /^ansehen$/)).toHaveLength(1);
    expect(alle(karte, (e) => e.props && e.props["data-wert"] === "ohne-datei")).toHaveLength(1);
    expect(JSON.stringify(alle(karte, (e) => e.type === "b").map(text))).toBe(JSON.stringify(["Meine Dokumente", "Arbeitsvertrag", "Sipo-Schein"]));
  });
  it("④ dokAusReihe : la forme de l'écran", async () => {
    const { dokAusReihe } = await vi.importActual("../meineDokumente.js");
    expect(dokAusReihe({ id: "d1", typ_id: "t", name: "G25", ausgestellt: "2026-03-01", ablauf: null, datei_id: "f-2", fname: "g.pdf" }))
      .toEqual({ id: "d1", name: "G25", ausgestellt: "2026-03-01", ablauf: "", fileId: "f-2", fname: "g.pdf" });
    expect(dokAusReihe(null)).toEqual({ id: "", name: "Dokument", ausgestellt: "", ablauf: "", fileId: "", fname: "" });
  });
});
