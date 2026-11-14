// ============================================================
//  T41 · P57-B — câblage de src/ma/MaProfilDokumente.jsx dans ProfilMaquette, sous
//  read_from["ma:meine_dokumente"] (clé de la migration 433050). AUS = l'écran d'aujourd'hui, mot pour mot.
//  Échafaudage repris de profil-maquette.test.jsx (crochets minimaux, arbre parcouru).
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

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
const karte = vi.hoisted(() => ({}));
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => karte[d] === "an" }));
vi.mock("../../../components/DateiVorschau.jsx", () => ({ default: () => null }));

const { default: ProfilFn } = await import("../ProfilMaquette.jsx");
const Profil = (p) => { H.i = 0; return ProfilFn(p); };
const ruhe = async () => { for (let i = 0; i < 6; i++) await Promise.resolve(); };
const { UNTERWEISUNG_QUELLE } = await import("../../../lib/unterweisung-zeilen.js");
const { isoDay } = await import("../../../lib/dates.js");
const { sSet } = await import("../../../lib/storage.js");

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

const { MeineDokumente, AenderungMeldenKnopf, MaOhneAkte } = await import("../../../ma/MaProfilDokumente.jsx");
const { MEINE_DOKUMENTE_SCHALTER, meineDokumenteAn } = await import("../p57Schalter.js");
const vomTyp = (tree, T) => alle(tree, (e) => e.type === T);
const an = () => { karte[MEINE_DOKUMENTE_SCHALTER] = "an"; };
const SEKT = ["pf-foto", "pf-folgen", "pf-lohn", "pf-daten", "pf-nachw", "pf-schul", "pf-anz", "pf-notf", "pf-verf", "pf-push", "pf-pw", "pf-fz", "pf-unterk", "pf-fg"];

describe("P57-B · ma:meine_dokumente dans ProfilMaquette", () => {
  beforeEach(() => { delete karte[MEINE_DOKUMENTE_SCHALTER]; });

  it("la clé : AUS par défaut, EIN par la carte", () => {
    expect(meineDokumenteAn()).toBe(false); an(); expect(meineDokumenteAn()).toBe(true);
  });
  it("AUS : l'écran d'aujourd'hui — ni Dokumente, ni Änderung melden, compte sans fiche = « Profil nicht gefunden. »", () => {
    const tree = Profil(props({ onAenderungMelden: vi.fn() }));
    expect(vomTyp(tree, MeineDokumente)).toHaveLength(0);
    expect(vomTyp(tree, AenderungMeldenKnopf)).toHaveLength(0);
    const leer = Profil(props({ me: null }));
    expect(vomTyp(leer, MaOhneAkte)).toHaveLength(0);
    expect(text(alle(leer, (e) => e.props && e.props.className === "mx-none")[0])).toBe("Profil nicht gefunden.");
  });
  it("EIN : « Meine Dokumente » se peint juste après les Lohnabrechnungen, avec ansehen du profil", () => {
    an(); const tree = Profil(props());
    const d = vomTyp(tree, MeineDokumente);
    expect(d).toHaveLength(1);
    expect(d[0].props.meId).toBe("m-1");
    expect(typeof d[0].props.onAnsehen).toBe("function");
    const top = tree.props.children[1].props.children[0];
    expect(top.indexOf(d[0])).toBe(top.indexOf(alle(tree, (e) => e.type === "section" && e.props.id === "pf-lohn")[0]) + 1);
    expect(sektionen(tree)).toEqual(SEKT);   // les sections de l'hôte n'ont pas bougé
  });
  it("EIN, viewAs : pas de « Meine Dokumente » (la RPC se referme sur la session)", () => {
    an(); expect(vomTyp(Profil(props({ viewAs: "Anna Muster", nurLesen: true })), MeineDokumente)).toHaveLength(0);
  });
  it("EIN : « Änderung melden » dans MEINE DATEN, ouvre ce que l'App lui donne ; absent sous nurLesen", () => {
    an(); const oeffnen = vi.fn();
    const k = vomTyp(Profil(props({ onAenderungMelden: oeffnen })), AenderungMeldenKnopf);
    expect(k).toHaveLength(1); expect(k[0].props.onOeffnen).toBe(oeffnen);
    H.vals = []; expect(vomTyp(Profil(props({ onAenderungMelden: oeffnen, nurLesen: true })), AenderungMeldenKnopf)).toHaveLength(0);
  });
  it("EIN : le compte sans fiche n'est plus une impasse — MaOhneAkte, mot de passe par supabase.auth", async () => {
    an(); const tree = Profil(props({ me: null }));
    const o = vomTyp(tree, MaOhneAkte);
    expect(o).toHaveLength(1);
    await o[0].props.passwortAendern("geheim-123456");
    expect(spy.pw).toHaveBeenCalledWith({ password: "geheim-123456" });
  });
});
