// ============================================================
//  Nuit 21.11 · M8.personal — LE CARTON « DOKUMENT ANGEFORDERT » RESTE JUSQU'À LA PIÈCE.
//
//  Circuit : la Verwaltung réclame une pièce (cloche `dokument-angefordert:<maId>:<typId>`) ;
//  le profil du Mitarbeiter en fait un carton rouge « Dokument angefordert … · von der
//  Verwaltung ». P006-F4 (11.11) l'a fait s'éteindre dès que l'homme a LU sa cloche —
//  parce que rien d'autre ne le retirait alors. « Alle als gelesen markieren » ferme donc
//  la réclamation d'une pièce qui n'est toujours pas au dossier.
//  Sous la clé `verwaltung:anforderung_erledigt_1121` la pièce enregistrée retire la
//  cloche ; le carton peut alors vivre aussi longtemps que la cloche EXISTE.
//  Clé neuve AUS `ma:anforderung_karte_bis_dokument_1121` ; elle n'agit que si la première
//  est allumée aussi (sinon le carton ne s'éteindrait plus jamais — le défaut d'avant P006-F4).
//  Harnais : celui de parcours-006-1111/profil-nachweise-dokument.test.js.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const spy = vi.hoisted(() => ({
  lohn: vi.fn(async () => []), uw: vi.fn(async () => ({ ok: true, zeilen: [] })), sGet: vi.fn(async () => null),
  push: vi.fn(async () => "inaktiv"), ns: vi.fn(async () => ({ moeglich: true, an: false })), from: vi.fn(), pw: vi.fn(async () => ({})),
  glocken: vi.fn(async () => []), liste: vi.fn(async () => []), sub: vi.fn(async () => ({ ok: true })), unsub: vi.fn(async () => ({})), nsSet: vi.fn(async () => ({ ok: true, an: true })),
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
vi.mock("../../modules/notifications/repository.js", () => ({ notificationsRepository: { meldungenVomTyp: spy.glocken, list: spy.liste } }));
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
const { _readFromFuerBank } = await import("../../data/backendFlag.js");
const Profil = (p) => { H.i = 0; return ProfilFn(p); };
const ruhe = async () => { for (let i = 0; i < 6; i++) await Promise.resolve(); };
const ME = { id: "m-1", name: "Bank Person", start: "Weg 1", tel: "+491", geburtstag: "1990-01-01" };
const props = () => ({ me: ME, name: ME.name, data: { stammdaten: { mitarbeiter: [ME], social: {} } }, lohn: [], qualis: [],
  verf: {}, ui: {}, toast: vi.fn(), setStammdaten: vi.fn(() => Promise.resolve()), setQualis: vi.fn(() => Promise.resolve()), setVerf: vi.fn(), setUi: vi.fn(), fotos: {} });
const alle = (el, f, out = []) => {
  if (!el || typeof el !== "object") return out;
  if (Array.isArray(el)) { el.forEach((x) => alle(x, f, out)); return out; }
  if (typeof el.type === "function" && el.type.name === "Kopf") { const r = el.type(el.props); if (f(r)) out.push(r); alle(r, f, out); return out; }
  if (el.props) { if (f(el)) out.push(el); alle(el.props.children, f, out); }
  return out;
};
const KARTE = "ma:anforderung_karte_bis_dokument_1121", ERLEDIGT = "verwaltung:anforderung_erledigt_1121";
const ROH = { id: "dokument-angefordert:m-1:t-fs", an: "ma:m-1", typ: "dokument_angefordert", text: "Bitte hochladen." };
const GELESEN = { ...ROH, gelesen_am: "2026-11-20T23:01:48.898Z" };

/** Les cartons du profil : `glocken` = ce que la porte rend (cloches existantes), `eigene` = l'état lu du MA. */
async function kartons(karte, glocken, eigene) {
  _readFromFuerBank(karte);
  spy.glocken.mockResolvedValue(glocken); spy.liste.mockResolvedValue(eigene);
  H.vals = []; H.i = 0;
  const p = props();
  Profil(p); await ruhe(); await ruhe();
  return alle(Profil(p), (e) => e.props && e.props["data-anker"] === "ma-profil-dokument-angefordert").length;
}

beforeEach(() => {
  for (const s of Object.values(spy)) if (s && typeof s.mockClear === "function") s.mockClear();
  spy.fp = { laedt: false, fehler: null, fahrzeuge: [], panneMelden: spy.panne, fahrzeugAnfrageStellen: spy.anfrage };
  spy.ukListe = []; spy.fgListe = []; spy.ref.value = "";
});
afterEach(() => { _readFromFuerBank(null); });

describe("profil MA · le carton « Dokument angefordert » et la lecture de la cloche", () => {
  it("les DEUX clés « an » : la cloche LUE garde le carton (la pièce n'est pas au dossier)", async () => {
    expect(await kartons({ [KARTE]: "an", [ERLEDIGT]: "an" }, [ROH], [GELESEN])).toBe(1);
  });

  it("les deux clés « an » : la cloche RETIRÉE (pièce enregistrée) éteint le carton", async () => {
    expect(await kartons({ [KARTE]: "an", [ERLEDIGT]: "an" }, [], [])).toBe(0);
  });

  it("TÉMOIN — AUS : aujourd'hui, la cloche lue éteint le carton, la cloche non lue le montre", async () => {
    for (const karte of [{}, { [KARTE]: "aus", [ERLEDIGT]: "an" }, { [KARTE]: "ein", [ERLEDIGT]: "an" }]) {
      expect(await kartons(karte, [ROH], [GELESEN]), JSON.stringify(karte)).toBe(0);
      expect(await kartons(karte, [ROH], [{ ...ROH, gelesen_am: null }]), JSON.stringify(karte)).toBe(1);
    }
  });

  it("la clé du carton SEULE ne fait rien : sans le retrait par la pièce, il ne s'éteindrait plus jamais", async () => {
    expect(await kartons({ [KARTE]: "an" }, [ROH], [GELESEN])).toBe(0);
    expect(await kartons({ [KARTE]: "an", [ERLEDIGT]: "aus" }, [ROH], [GELESEN])).toBe(0);
  });
});
