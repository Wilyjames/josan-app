// ============================================================
//  TERRAIN « DOCUMENTS ET ÉCHÉANCES » (M1.ba-04, 12.11.2026) — Profil du Mitarbeiter, « Meine Nachweise ».
//   ① HORS LIGNE, AVEC PHOTO : la ligne part sans le fichier (dateiNachreichen), l'écran le dit ;
//      prod 33 : message brut, RIEN écrit (ProfilMaquette.jsx l.207, saveFile jette — n°416).
//   ② un refus du SERVEUR sur le fichier (taille, droit) : rien n'est écrit, comme avant.
//   ③ « Datei nachreichen » : le fichier rejoint la ligne, la marque tombe.
//   ④ le verdict du bureau : « ungültig » + le motif de SA cloche ; prod 33 : « gültig » en vert.
//   ⑤ « unklar », « geprüft », « noch nicht geprüft » (ligne libre pas encore reprise par la Verwaltung).
//   ⑥ registre state:verwaltung illisible : aucune pastille de contrôle (on ne devine pas).
//  Harnais repris de src/__tests__/parcours-006-1111/profil-nachweise-dokument.test.js. Données inventées.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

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
vi.mock("../../../i18n.js", async (orig) => ({ ...(await orig()), tt: (s) => s }));
vi.mock("../../../supabase.js", () => ({ supabase: { from: spy.from, auth: { updateUser: spy.pw } } }));
vi.mock("../../../lib/storage.js", async (orig) => ({ ...(await orig()), sGet: spy.sGet, sSet: vi.fn(), schreibFehlerText: (e) => String(e) }));
const datei = vi.hoisted(() => ({ save: null, prep: null }));
vi.mock("../../../lib/files.js", async () => { const { istNetzAusfall } = await import("../../../lib/netzAusfall.js");
  return { compressImage: vi.fn(), prepFile: (...a) => datei.prep(...a), saveFile: (...a) => datei.save(...a), getFile: vi.fn(), dateiEntfernen: vi.fn(async () => ({})), downloadDataUrl: vi.fn(),
    // la forme exacte de lib/files.js anhangOderOhneNetz (K1-OFFLINE), sur le saveFile du banc
    anhangOderOhneNetz: async (id, f) => { try { await datei.save(id, f); return { gespeichert: true }; } catch (e) { if (istNetzAusfall(e)) return { gespeichert: false, ohneNetz: true }; throw e; } } }; });
vi.mock("../../../lib/frage.js", () => ({ frage: spy.frage }));
vi.mock("../../../lib/eigene-unterweisungen.js", () => ({ eigeneUnterweisungen: spy.uw }));
vi.mock("../../lohn/meineAbrechnungen.js", async (orig) => ({ ...(await orig()), meineLohnabrechnungen: spy.lohn }));
vi.mock("../../notifications/push.js", () => ({ getPushStatus: spy.push, subscribeToPush: spy.sub, unsubscribeFromPush: spy.unsub }));
vi.mock("../../notifications/nichtStoeren.js", () => ({ nichtStoerenLesen: spy.ns, nichtStoerenSetzen: spy.nsSet, nichtStoerenToast: () => "" }));
vi.mock("../../notifications/repository.js", () => ({ notificationsRepository: { meldungenVomTyp: spy.glocken, list: spy.liste } }));
vi.mock("../../fuhrpark/hooks.js", () => ({ useFuhrpark: () => spy.fp }));
vi.mock("../../fuhrpark/logic.js", () => ({ meinFahrzeug: (fp) => (fp.meins ? { fahrzeug: fp.meins } : null), maTuevChip: () => null, maAdacText: () => "", meineFahrzeugProtokolle: () => [] }));
vi.mock("../../fuhrpark/components/FahrzeugProtokollSheet.jsx", () => ({ default: () => null }));
vi.mock("../../unterkunft/repository.js", () => ({ unterkunftRepository: { liste: vi.fn() }, UNTERKUNFT_QK: ["unterkunft"],
  unterkunftProblemMelden: spy.ukMelden, UNTERKUNFT_PROBLEM_EMPFAENGER: ["verwaltung"] }));
vi.mock("../../fahrgemeinschaft/repository.js", () => ({
  fahrgemeinschaftenRepository: { liste: vi.fn(), empfangBestaetigen: spy.fgKomme, mitfahrtAbsagen: spy.fgAbsage, empfangZurueckziehen: spy.fgZurueck },
  fgProblemRepository: { melden: spy.fgProblem }, FG_PROBLEM_EMPFAENGER: ["einsatzleiter"] }));
vi.mock("../../../components/DateiVorschau.jsx", () => ({ default: () => null }));

const { default: ProfilFn } = await import("../../ma-profil/ProfilMaquette.jsx");
const Profil = (p) => { H.i = 0; return ProfilFn(p); };
const ruhe = async () => { for (let i = 0; i < 6; i++) await Promise.resolve(); };
const { UNTERWEISUNG_QUELLE } = await import("../../../lib/unterweisung-zeilen.js");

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
const knopf = (tree, re) => alle(tree, (e) => e.type === "button" && re.test(text(e)));
const fpLeer = () => ({ laedt: false, fehler: null, fahrzeuge: [], panneMelden: spy.panne, fahrzeugAnfrageStellen: spy.anfrage });

beforeEach(() => {
  for (const s of Object.values(spy)) if (s && typeof s.mockClear === "function") s.mockClear();
  spy.fp = fpLeer(); spy.ukListe = []; spy.fgListe = []; spy.ref.value = ""; H.vals = []; H.i = 0;
});


const tief = (e) => { if (e == null || typeof e === "boolean") return ""; if (typeof e === "string" || typeof e === "number") return String(e);
  if (Array.isArray(e)) return e.map(tief).join(""); if (typeof e.type === "function" && e.type.name === "Kopf") return tief(e.type(e.props));
  return e.props ? tief(e.props.children) : ""; };
const nachweisKarte = (tree) => alle(tree, (e) => e.type === "section" && e.props.id === "pf-nachw")[0];

const netzWeg = () => Object.assign(new TypeError("Failed to fetch"), {});
const serverNein = () => Object.assign(new Error("Datei zu groß"), { status: 413 });
const FOTO = { name: "fuehrerschein.jpg", type: "image/jpeg" };
const nwTasten = (tree) => {
  const karte = nachweisKarte(tree);
  return {
    karte,
    name: alle(karte, (e) => e.type === "input" && e.props.id === "nwN")[0],
    datei: alle(karte, (e) => e.type === "input" && e.props.type === "file" && e.props["data-anker"] !== "nachweis-datei-nachreichen")[0],
    speichern: alle(karte, (e) => e.type === "button" && e.props["data-anker"] === "mitarbeiter-nachweise")[0],
  };
};
async function nachweisMitFoto(p) {
  let t = nwTasten(Profil(p));
  t.name.props.onChange({ target: { value: "Führerschein Klasse B" } });
  t = nwTasten(Profil(p));
  t.datei.props.onChange({ target: { files: [FOTO], value: "x" } });
  t = nwTasten(Profil(p));
  await t.speichern.props.onClick();
  await ruhe();
}
const VERW = (maDokumente) => ({ schulungen: [], dokumentTypen: [], maDokumente });
async function mitVerwaltung(p, verw, glocken = []) {
  spy.sGet.mockImplementation(async (k, fb) => (k === UNTERWEISUNG_QUELLE ? verw : fb));
  spy.glocken.mockResolvedValue(glocken);
  spy.liste.mockResolvedValue(glocken);
  Profil(p); await ruhe(); await ruhe();
  return tief(nachweisKarte(Profil(p)));
}

describe("TERRAIN documents · Meine Nachweise — hors ligne avec photo, et le verdict du bureau", () => {
  beforeEach(() => {
    datei.prep = vi.fn(async (f) => ({ ...f, data: "data:image/jpeg;base64,AAAA" }));
    datei.save = vi.fn(async (id) => id);
  });

  it("① hors ligne, avec photo : la ligne part SANS le fichier, marquée « nachreichen », l'écran le dit en allemand", async () => {
    datei.save = vi.fn(async () => { throw netzWeg(); });
    const p = props({ qualis: [] });
    await nachweisMitFoto(p);
    const geschrieben = p.setQualis.mock.calls.at(-1)?.[0];
    expect(geschrieben, "la ligne est écrite (elle attend en file comme toute saisie)").toBeTruthy();
    expect(geschrieben).toHaveLength(1);
    expect(geschrieben[0]).toMatchObject({ maId: "m-1", name: "Führerschein Klasse B", dateiNachreichen: true });
    expect(geschrieben[0].fileId).toBeUndefined();
    const meldung = p.toast.mock.calls.map((c) => c[0]).join(" | ");
    expect(meldung).toContain("Datei konnte ohne Netz nicht hochgeladen werden");
    expect(meldung).not.toMatch(/Failed to fetch|TypeError/);
  });

  it("② refus du serveur sur le fichier : rien n'est écrit, le motif est dit", async () => {
    datei.save = vi.fn(async () => { throw serverNein(); });
    const p = props({ qualis: [] });
    await nachweisMitFoto(p);
    expect(p.setQualis).not.toHaveBeenCalled();
    expect(p.toast.mock.calls.map((c) => c[0]).join(" | ")).toContain("Datei zu groß");
  });

  it("③ « Datei nachreichen » : le fichier rejoint la ligne, la marque tombe, l'ordre du registre est gardé", async () => {
    const offen = { id: "q-1", maId: "m-1", name: "Führerschein Klasse B", ablauf: "2030-01-01", dateiNachreichen: true };
    const andere = { id: "q-2", maId: "m-2", name: "fremd", ablauf: "" };
    const p = props({ qualis: [offen, andere] });
    const karte = nachweisKarte(Profil(p));
    const knopfNach = alle(karte, (e) => e.type === "button" && /Datei nachreichen/.test(tief(e)));
    expect(knopfNach.length, "la ligne sans fichier offre « Datei nachreichen »").toBe(1);
    knopfNach[0].props.onClick();
    const input = alle(nachweisKarte(Profil(p)), (e) => e.type === "input" && e.props.type === "file" && e.props["data-anker"] === "nachweis-datei-nachreichen")[0];
    expect(input, "un champ fichier pour la ligne").toBeTruthy();
    await input.props.onChange({ target: { files: [FOTO], value: "x" } });
    await ruhe();
    const geschrieben = p.setQualis.mock.calls.at(-1)?.[0];
    expect(geschrieben.map((q) => q.id)).toEqual(["q-1", "q-2"]);
    expect(geschrieben[0].fileId).toBeTruthy();
    expect(geschrieben[0].fname).toBe("fuehrerschein.jpg");
    expect("dateiNachreichen" in geschrieben[0]).toBe(false);
    expect(geschrieben[1]).toEqual(andere);
  });

  it("④ le bureau a déclaré la pièce UNGÜLTIG : la ligne le dit, avec le motif de sa cloche", async () => {
    const q = { id: "q-1", maId: "m-1", name: "Führerschein Klasse B", ablauf: "2030-01-01", ausDokument: "dok-1" };
    const p = props({ qualis: [q] });
    const txt = await mitVerwaltung(p, VERW([{ id: "dok-1", mitarbeiterId: "m-1", typId: "t", createdAt: "2026-11-10T08:00:00Z", pruefung: { status: "ungueltig" } }]),
      [{ id: "dok-pruefung:dok-1", an: "ma:m-1", typ: "dokument_ungueltig", text: "Foto unscharf — bitte neu fotografieren." }]);
    expect(txt).toContain("ungültig");
    expect(txt).toContain("Foto unscharf — bitte neu fotografieren.");
  });

  it("⑤ unklar / geprüft / noch nicht geprüft", async () => {
    const qs = [
      { id: "q-1", maId: "m-1", name: "Sehtest G25", ablauf: "2030-01-01", ausDokument: "dok-1" },
      { id: "q-2", maId: "m-1", name: "Erste Hilfe", ablauf: "2030-01-01", ausDokument: "dok-2" },
      { id: "q-3", maId: "m-1", name: "A1-Bescheinigung", ablauf: "2030-01-01" },
    ];
    const p = props({ qualis: qs });
    const txt = await mitVerwaltung(p, VERW([
      { id: "dok-1", mitarbeiterId: "m-1", createdAt: "2026-11-10T08:00:00Z", pruefung: { status: "unklar" } },
      { id: "dok-2", mitarbeiterId: "m-1", createdAt: "2026-11-10T08:00:00Z", pruefung: { status: "geprueft" } },
    ]), [{ id: "dok-pruefung:dok-1", an: "ma:m-1", typ: "dokument_unklar", text: "Datum nicht lesbar." }]);
    expect(txt).toContain("unklar");
    expect(txt).toContain("Datum nicht lesbar.");
    expect(txt).toContain("geprüft");
    expect(txt).toContain("noch nicht geprüft");
  });

  it("⑥ state:verwaltung illisible : aucune pastille de contrôle", async () => {
    const q = { id: "q-1", maId: "m-1", name: "Sehtest G25", ablauf: "2030-01-01", ausDokument: "dok-1" };
    const p = props({ qualis: [q] });
    const txt = await mitVerwaltung(p, null);
    expect(txt).not.toMatch(/geprüft|ungültig|unklar/);
  });
});
