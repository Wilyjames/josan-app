// ============================================================
//  NUIT 21.11.2026 (M8.lohn) — BULLETIN A : LA PASTILLE « neu » DE MEINE LOHNABRECHNUNGEN S'ALLUME.
//  OUI de M3 (bus 607w, point 5) : sous clé neuve `ma:lohn_neu_marke_1121`, AUS à la pose.
//
//  Constat (M8.personal, bus al63) : le dépôt d'un bulletin (App.jsx, LohnView) émet la cloche typ
//  « lohn_abrechnung », id « lohn:<maId>:<mois>:<fichier> ». Le Profil ne demande que le typ
//  « lohn_verfuegbar », que personne n'émet : la pastille « neu » ne s'allume jamais.
//
//  Sous la clé "an" : le Profil demande aussi « lohn_abrechnung », et un bulletin porte « neu » tant que
//  SA cloche (même id) n'est pas lue. Clé éteinte : la lecture et l'écran d'aujourd'hui, octet pour octet.
//  Harnais du banc profil-maquette.test.jsx (crochets React minimaux, aucun DOM). MONDE INVENTÉ.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";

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
vi.mock("../../i18n.js", async (orig) => ({ ...(await orig()), tt: (s) => s }));
vi.mock("../../supabase.js", () => ({ supabase: { from: spy.from, auth: { updateUser: spy.pw } } }));
vi.mock("../../lib/storage.js", async (orig) => ({ ...(await orig()), sGet: spy.sGet, sSet: vi.fn(), schreibFehlerText: (e) => String(e) }));
vi.mock("../../lib/files.js", () => ({ compressImage: vi.fn(), prepFile: vi.fn(), saveFile: vi.fn(), getFile: vi.fn(), dateiEntfernen: vi.fn(), downloadDataUrl: vi.fn() }));
vi.mock("../../lib/frage.js", () => ({ frage: spy.frage }));
vi.mock("../../lib/eigene-unterweisungen.js", () => ({ eigeneUnterweisungen: spy.uw }));
vi.mock("../../modules/lohn/meineAbrechnungen.js", async (orig) => ({ ...(await orig()), meineLohnabrechnungen: spy.lohn }));
vi.mock("../../modules/notifications/push.js", () => ({ getPushStatus: spy.push, subscribeToPush: spy.sub, unsubscribeFromPush: spy.unsub }));
vi.mock("../../modules/notifications/nichtStoeren.js", () => ({ nichtStoerenLesen: spy.ns, nichtStoerenSetzen: spy.nsSet, nichtStoerenToast: () => "" }));
vi.mock("../../modules/notifications/repository.js", () => ({ notificationsRepository: { meldungenVomTyp: spy.glocken } }));
vi.mock("../../modules/fuhrpark/hooks.js", () => ({ useFuhrpark: () => spy.fp }));
vi.mock("../../modules/fuhrpark/logic.js", () => ({ meinFahrzeug: (fp) => (fp.meins ? { fahrzeug: fp.meins } : null), maTuevChip: () => null, maAdacText: () => "", meineFahrzeugProtokolle: () => [] }));
vi.mock("../../modules/fuhrpark/components/FahrzeugProtokollSheet.jsx", () => ({ default: () => null }));
vi.mock("../../modules/unterkunft/repository.js", () => ({ unterkunftRepository: { liste: vi.fn() }, UNTERKUNFT_QK: ["unterkunft"],
  unterkunftProblemMelden: spy.ukMelden, UNTERKUNFT_PROBLEM_EMPFAENGER: ["verwaltung"] }));
vi.mock("../../modules/fahrgemeinschaft/repository.js", () => ({
  fahrgemeinschaftenRepository: { liste: vi.fn(), empfangBestaetigen: spy.fgKomme, mitfahrtAbsagen: spy.fgAbsage, empfangZurueckziehen: spy.fgZurueck },
  fgProblemRepository: { melden: spy.fgProblem }, FG_PROBLEM_EMPFAENGER: ["einsatzleiter"] }));
vi.mock("../../components/DateiVorschau.jsx", () => ({ default: () => null }));

const { default: ProfilFn } = await import("../../modules/ma-profil/ProfilMaquette.jsx");
const Profil = (p) => { H.i = 0; return ProfilFn(p); };
const ruhe = async () => { for (let i = 0; i < 6; i++) await Promise.resolve(); };
const { UNTERWEISUNG_QUELLE } = await import("../../lib/unterweisung-zeilen.js");
const { isoDay } = await import("../../lib/dates.js");
const { sSet } = await import("../../lib/storage.js");

const ME = { id: "m-1", name: "Anna Muster", start: "Weg 1", tel: "+491", geburtstag: "1990-01-01" };
const morgen = isoDay(new Date(Date.now() + 864e5));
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

const KLE = "ma:lohn_neu_marke_1121";
const { _readFromFuerBank } = await import("../../data/backendFlag.js");
afterEach(() => { _readFromFuerBank(null); });
const LOHN = [{ id: "a", maId: "m-1", monat: "2026-10", fileId: "f-10", ts: "2026-11-05T08:00:00Z" },
  { id: "b", maId: "m-1", monat: "2026-09", fileId: "f-09", ts: "2026-10-05T08:00:00Z" }];
const glocke = (monat, datei, extra = {}) => ({ id: `lohn:m-1:${monat}:${datei}`, an: "ma:m-1", typ: "lohn_abrechnung", titel: "Deine Lohnabrechnung ist da", ...extra });
/** Les mois dont la ligne porte la pastille « neu », dans l'ordre de l'écran. */
async function neuMonate(glocken, lohn = LOHN) {
  spy.glocken.mockResolvedValue(glocken);
  spy.lohn.mockResolvedValueOnce(null);   // RPC pas posée : le magasin fait foi
  const p = props({ lohn });
  Profil(p); await ruhe();
  const tree = Profil(p);
  return alle(tree, (e) => e.type === "b" && alle(e.props.children, (x) => x.type === "i" && x.props.className === "nw").length > 0).map(text);
}

describe("NUIT 21.11 · Lohnabrechnung A — la pastille « neu » suit la cloche du dépôt", () => {
  it("clé AN : le Profil demande aussi « lohn_abrechnung » ; le bulletin dont la cloche n'est pas lue porte « neu »", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    expect(await neuMonate([glocke("2026-10", "f-10")])).toEqual(["Oktober 2026"]);
    expect(spy.glocken).toHaveBeenCalledWith(["dokument_angefordert", "lohn_verfuegbar", "lohn_abrechnung"]);
  });

  it("clé AN : chaque bulletin a SA cloche — deux non lues, deux pastilles ; une lue, aucune pour lui", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    expect(await neuMonate([glocke("2026-10", "f-10"), glocke("2026-09", "f-09")])).toEqual(["Oktober 2026", "September 2026"]);
    H.vals = [];
    expect(await neuMonate([glocke("2026-10", "f-10", { gelesen_am: "2026-11-06T07:00:00Z" }), glocke("2026-09", "f-09")])).toEqual(["September 2026"]);
  });

  it("clé AN : la cloche d'un AUTRE Mitarbeiter, ou d'un autre fichier du même mois, n'allume rien", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    expect(await neuMonate([{ ...glocke("2026-10", "f-10"), an: "ma:m-2", id: "lohn:m-2:2026-10:f-10" }, glocke("2026-10", "f-autre")])).toEqual([]);
  });

  it("clé AN : « lohn_verfuegbar » (l'ancien nom) garde son effet d'aujourd'hui — « neu » sur le plus récent", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    expect(await neuMonate([{ id: "l1", an: "ma:m-1", typ: "lohn_verfuegbar" }])).toEqual(["Oktober 2026"]);
  });

  it("témoin des cartes : absente, \"\", \"aus\", \"ein\", true, \"AN\" → éteint : la lecture d'aujourd'hui, aucune pastille", async () => {
    for (const karte of [null, {}, { [KLE]: "" }, { [KLE]: "aus" }, { [KLE]: "ein" }, { [KLE]: true }, { [KLE]: "AN" }]) {
      _readFromFuerBank(karte); H.vals = []; spy.glocken.mockClear();
      expect(await neuMonate([glocke("2026-10", "f-10")]), JSON.stringify(karte)).toEqual([]);
      expect(spy.glocken, JSON.stringify(karte)).toHaveBeenCalledWith(["dokument_angefordert", "lohn_verfuegbar"]);
    }
    H.vals = []; _readFromFuerBank({ [KLE]: "an" });
    expect(await neuMonate([glocke("2026-10", "f-10")])).toEqual(["Oktober 2026"]);
  });

  it("ProfilMaquette.jsx garde ses 929 lignes (remplacement pur)", () => {
    expect(readFileSync("src/modules/ma-profil/ProfilMaquette.jsx", "utf8").split("\n").length - 1).toBe(929);
  });
});
