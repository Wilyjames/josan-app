// ============================================================
//  M9 L5 (30.11.2026) · C40 étape 2 — le Nachweis déposé par le Mitarbeiter sonne la Verwaltung.
//  ROUGE sur eab71a3d38 (aucune cloche : le module n'existe pas, et le dépôt n'appelle aucune porte de cloche),
//  VERT sur la pointe. Interrupteur verwaltung:nachweis_eingang_glocke_1130 : AUS = rien, octet pour octet.
//  Harnais repris de src/__tests__/parcours-006-1111/profil-nachweise-dokument.test.js. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const spy = vi.hoisted(() => ({
  lohn: vi.fn(async () => []), uw: vi.fn(async () => ({ ok: true, zeilen: [] })), sGet: vi.fn(async () => null),
  push: vi.fn(async () => "inaktiv"), ns: vi.fn(async () => ({ moeglich: true, an: false })), from: vi.fn(), pw: vi.fn(async () => ({})),
  glocken: vi.fn(async () => []), liste: vi.fn(async () => []), sub: vi.fn(async () => ({ ok: true })), unsub: vi.fn(async () => ({})), nsSet: vi.fn(async () => ({ ok: true, an: true })),
  sende: vi.fn(async () => ({ ok: true })),
  panne: vi.fn(async () => ({})), anfrage: vi.fn(async () => ({})), fp: null,
  ukListe: [], fgListe: [], ref: { value: "" }, schalter: {},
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
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => spy.schalter[k] === "an" }));
vi.mock("../../i18n.js", async (orig) => ({ ...(await orig()), tt: (s) => s }));
vi.mock("../../supabase.js", () => ({ supabase: { from: spy.from, auth: { updateUser: spy.pw } } }));
vi.mock("../../lib/storage.js", async (orig) => ({ ...(await orig()), sGet: spy.sGet, sSet: vi.fn(), schreibFehlerText: (e) => String(e) }));
vi.mock("../../lib/files.js", () => ({ compressImage: vi.fn(), prepFile: vi.fn(), saveFile: vi.fn(), getFile: vi.fn(), dateiEntfernen: vi.fn(), downloadDataUrl: vi.fn() }));
vi.mock("../../lib/frage.js", () => ({ frage: vi.fn(async () => ({ ok: true, text: "" })) }));
vi.mock("../../lib/eigene-unterweisungen.js", () => ({ eigeneUnterweisungen: spy.uw }));
vi.mock("../../modules/lohn/meineAbrechnungen.js", async (orig) => ({ ...(await orig()), meineLohnabrechnungen: spy.lohn }));
vi.mock("../../modules/notifications/push.js", () => ({ getPushStatus: spy.push, subscribeToPush: spy.sub, unsubscribeFromPush: spy.unsub }));
vi.mock("../../modules/notifications/nichtStoeren.js", () => ({ nichtStoerenLesen: spy.ns, nichtStoerenSetzen: spy.nsSet, nichtStoerenToast: () => "" }));
vi.mock("../../modules/notifications/repository.js", () => ({ notificationsRepository: { meldungenVomTyp: spy.glocken, list: spy.liste, sende: spy.sende, sendeAlle: vi.fn(async () => ({})) } }));
vi.mock("../../modules/fuhrpark/hooks.js", () => ({ useFuhrpark: () => spy.fp }));
vi.mock("../../modules/fuhrpark/logic.js", () => ({ meinFahrzeug: (fp) => (fp.meins ? { fahrzeug: fp.meins } : null), maTuevChip: () => null, maAdacText: () => "", meineFahrzeugProtokolle: () => [] }));
vi.mock("../../modules/fuhrpark/components/FahrzeugProtokollSheet.jsx", () => ({ default: () => null }));
vi.mock("../../modules/unterkunft/repository.js", () => ({ unterkunftRepository: { liste: vi.fn() }, UNTERKUNFT_QK: ["unterkunft"],
  unterkunftProblemMelden: vi.fn(async () => ({})), UNTERKUNFT_PROBLEM_EMPFAENGER: ["verwaltung"] }));
vi.mock("../../modules/fahrgemeinschaft/repository.js", () => ({
  fahrgemeinschaftenRepository: { liste: vi.fn(), empfangBestaetigen: vi.fn(), mitfahrtAbsagen: vi.fn(), empfangZurueckziehen: vi.fn() },
  fgProblemRepository: { melden: vi.fn() }, FG_PROBLEM_EMPFAENGER: ["einsatzleiter"] }));
vi.mock("../../components/DateiVorschau.jsx", () => ({ default: () => null }));

const { default: ProfilFn } = await import("../../modules/ma-profil/ProfilMaquette.jsx");
const Profil = (p) => { H.i = 0; return ProfilFn(p); };
const SCHALTER = "verwaltung:nachweis_eingang_glocke_1130";

const ME = { id: "m-l5", name: "Testa Muster", start: "Weg 1", tel: "+491", geburtstag: "1990-01-01" };
const props = (extra) => ({ me: ME, name: ME.name, data: { stammdaten: { mitarbeiter: [ME] } }, lohn: [], qualis: [],
  verf: {}, ui: {}, toast: vi.fn(), setStammdaten: vi.fn(() => Promise.resolve()), setQualis: vi.fn(() => Promise.resolve()), setVerf: vi.fn(), setUi: vi.fn(), fotos: {}, ...extra });
const alle = (el, f, out = []) => {
  if (!el || typeof el !== "object") return out;
  if (Array.isArray(el)) { el.forEach((x) => alle(x, f, out)); return out; }
  if (typeof el.type === "function" && el.type.name === "Kopf") { const r = el.type(el.props); if (f(r)) out.push(r); alle(r, f, out); return out; }
  if (el.props) { if (f(el)) out.push(el); alle(el.props.children, f, out); }
  return out;
};
const text = (e) => [].concat(e.props.children).flat(9).filter((x) => typeof x === "string").join("");
const ruhe = async () => { for (let i = 0; i < 8; i++) await Promise.resolve(); };

beforeEach(() => {
  for (const s of Object.values(spy)) if (s && typeof s.mockClear === "function") s.mockClear();
  spy.fp = { laedt: false, fehler: null, fahrzeuge: [], panneMelden: spy.panne, fahrzeugAnfrageStellen: spy.anfrage };
  spy.ukListe = []; spy.fgListe = []; spy.ref.value = ""; spy.schalter = {}; H.vals = []; H.i = 0;
});

const speichern = async (p, bezeichnung) => {
  let tree = Profil(p);
  alle(tree, (e) => e.type === "input" && e.props.id === "nwN")[0].props.onChange({ target: { value: bezeichnung } });
  tree = Profil(p);
  const k = alle(tree, (e) => e.type === "button" && /^Speichern$/.test(text(e))).find((b) => b.props["data-anker"] === "mitarbeiter-nachweise");
  await k.props.onClick(); await ruhe();
};
const nachweisGlocken = () => spy.sende.mock.calls.map((c) => c[0]).filter((m) => m && m.typ === "nachweis_eingereicht");

describe("C40 · « Nachweis eingereicht » → Verwaltung", () => {
  it("interrupteur EIN : le dépôt réussi sonne dispo:verwaltung, vers « dokumente », sans nommer la pièce", async () => {
    spy.schalter = { [SCHALTER]: "an" };
    const p = props();
    await speichern(p, "Sehtest G25");
    expect(p.setQualis).toHaveBeenCalledTimes(1);
    const geschrieben = p.setQualis.mock.calls[0][0].find((q) => q.maId === "m-l5");
    const g = nachweisGlocken();
    expect(g.length).toBe(1);
    expect(g[0]).toMatchObject({ an: "dispo:verwaltung", typ: "nachweis_eingereicht", prioritaet: "info",
      id: "nachweis-eingereicht:" + geschrieben.id, ziel: { view: "dokumente" } });
    expect(g[0].text).toContain("Testa Muster");
    expect(JSON.stringify(g[0])).not.toContain("Sehtest");   // une pièce libre peut être médicale
  });
  it("interrupteur AUS (défaut) : aucune cloche, le dépôt est le même", async () => {
    const p = props();
    await speichern(p, "Sehtest G25");
    expect(p.setQualis).toHaveBeenCalledTimes(1);
    expect(nachweisGlocken()).toEqual([]);
  });
  it("une écriture refusée ne sonne pas", async () => {
    spy.schalter = { [SCHALTER]: "an" };
    const p = props({ setQualis: vi.fn(() => Promise.reject(new Error("Keine Berechtigung"))) });
    await speichern(p, "Sehtest G25");
    expect(nachweisGlocken()).toEqual([]);
  });
});

describe("C40 · le module de la cloche (pur)", () => {
  it("la cloche, la même id pour le fichier nachgereicht, rien sans pièce ni personne, un envoi qui échoue ne lève pas", async () => {
    const mod = await import("../../modules/ma-profil/nachweisEingangGlocke.js");
    expect(mod.NACHWEIS_EINGANG_GLOCKE).toBe(SCHALTER);
    const a = mod.nachweisEingangMeldung({ nachweisId: "q-1", ma: ME });
    const b = mod.nachweisEingangMeldung({ nachweisId: "q-1", ma: ME, nachgereicht: true });
    expect(a.id).toBe(b.id);
    expect(b.titel).toBe("Nachweis: Datei nachgereicht");
    expect(mod.nachweisEingangMeldung({ nachweisId: "", ma: ME })).toBe(null);
    expect(mod.nachweisEingangMeldung({ nachweisId: "q-1", ma: {} })).toBe(null);
    const senden = vi.fn(() => Promise.reject(new Error("offline")));
    expect(mod.nachweisEingangMelden({ nachweisId: "q-1", ma: ME, senden, an: true })).toMatchObject({ id: "nachweis-eingereicht:q-1" });
    expect(mod.nachweisEingangMelden({ nachweisId: "q-1", ma: ME, senden, an: false })).toBe(null);
    expect(mod.nachweisEingangMelden({ nachweisId: "q-1", ma: ME, senden: () => { throw new Error("x"); }, an: true })).not.toBe(null);
    spy.schalter = { [SCHALTER]: "ja" };
    expect(mod.nachweisEingangGlockeAn()).toBe(false);
    spy.schalter = { [SCHALTER]: "an" };
    expect(mod.nachweisEingangGlockeAn()).toBe(true);
  });
});
