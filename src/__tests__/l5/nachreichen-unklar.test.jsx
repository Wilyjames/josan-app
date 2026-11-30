// ============================================================
//  M9 L5-v2 (30.11.2026) · C40 — « Datei nachreichen » sur une pièce que la Verwaltung a déclarée « unklar » ou
//  « ungültig » (ProfilMaquette.jsx, Meine Nachweise), sous ma:nachreichen_unklar_1130. Hier : le bouton n'existait
//  que pour une ligne partie sans réseau. Le fichier d'une pièce CONTRÔLÉE part en pièce nouvelle (la ligne tirée du
//  lieu n'est pas écrite dans state:qualis : y poser le fichier le perdrait) ; la cloche Nachweis de L5 suit sous SA
//  clé (verwaltung:nachweis_eingang_glocke_1130), sans nommer la pièce. ROUGE sur b93aeb0367, VERT sur la pointe.
//  AUS = aucun bouton. Harnais repris de src/modules/ma-profil/__tests__/ba04-dok-nachweis-verdikt-offline.test.js.
//  Données inventées.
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
const SCH = vi.hoisted(() => ({ an: {}, sende: vi.fn(async () => ({})) }));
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
const datei = vi.hoisted(() => ({ save: null, prep: null }));
vi.mock("../../lib/files.js", async () => { const { istNetzAusfall } = await import("../../lib/netzAusfall.js");
  return { compressImage: vi.fn(), prepFile: (...a) => datei.prep(...a), saveFile: (...a) => datei.save(...a), getFile: vi.fn(), dateiEntfernen: vi.fn(async () => ({})), downloadDataUrl: vi.fn(),
    // la forme exacte de lib/files.js anhangOderOhneNetz (K1-OFFLINE), sur le saveFile du banc
    anhangOderOhneNetz: async (id, f) => { try { await datei.save(id, f); return { gespeichert: true }; } catch (e) { if (istNetzAusfall(e)) return { gespeichert: false, ohneNetz: true }; throw e; } } }; });
vi.mock("../../lib/frage.js", () => ({ frage: spy.frage }));
vi.mock("../../lib/eigene-unterweisungen.js", () => ({ eigeneUnterweisungen: spy.uw }));
vi.mock("../../modules/lohn/meineAbrechnungen.js", async (orig) => ({ ...(await orig()), meineLohnabrechnungen: spy.lohn }));
vi.mock("../../modules/notifications/push.js", () => ({ getPushStatus: spy.push, subscribeToPush: spy.sub, unsubscribeFromPush: spy.unsub }));
vi.mock("../../modules/notifications/nichtStoeren.js", () => ({ nichtStoerenLesen: spy.ns, nichtStoerenSetzen: spy.nsSet, nichtStoerenToast: () => "" }));
vi.mock("../../modules/notifications/repository.js", () => ({ notificationsRepository: { meldungenVomTyp: spy.glocken, list: spy.liste, sende: SCH.sende } }));
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => SCH.an[d] === "an" }));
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

const KNOPF = (tree) => alle(nachweisKarte(tree), (e) => e.type === "button" && /Datei nachreichen/.test(tief(e)));
const QS = [
  { id: "q-1", maId: "m-1", name: "Sehtest G25", ablauf: "2030-01-01", ausDokument: "dok-1", fileId: "f-alt-1", fname: "alt.jpg" },
  { id: "q-2", maId: "m-1", name: "Erste Hilfe", ablauf: "2030-01-01", ausDokument: "dok-2", fileId: "f-alt-2" },
  { id: "q-3", maId: "m-1", name: "Staplerschein", ablauf: "2030-01-01", ausDokument: "dok-3", fileId: "f-alt-3" },
  { id: "q-4", maId: "m-1", name: "A1-Bescheinigung", ablauf: "2030-01-01", fileId: "f-alt-4" },
];
const DOKS = [
  { id: "dok-1", mitarbeiterId: "m-1", createdAt: "2026-11-10T08:00:00Z", pruefung: { status: "ungueltig" } },
  { id: "dok-2", mitarbeiterId: "m-1", createdAt: "2026-11-10T08:00:00Z", pruefung: { status: "unklar" } },
  { id: "dok-3", mitarbeiterId: "m-1", createdAt: "2026-11-10T08:00:00Z", pruefung: { status: "geprueft" } },
];
const GLOCKEN = [{ id: "dok-pruefung:dok-1", an: "ma:m-1", typ: "dokument_ungueltig", text: "Foto unscharf." }];
const zeilen = (tree) => alle(nachweisKarte(tree), (e) => e.props && e.props.className === "mx-mat");
const zeilenMitKnopf = (tree) => zeilen(tree).filter((e) => /Datei nachreichen/.test(tief(e)))
  .map((e) => (tief(e).match(/^(Sehtest G25|Erste Hilfe|Staplerschein|A1-Bescheinigung)/) || [])[1]);
const nachInput = (tree) => alle(nachweisKarte(tree), (e) => e.type === "input" && e.props.type === "file" && e.props["data-anker"] === "nachweis-datei-nachreichen")[0];

describe("C40 · « Datei nachreichen » sur une pièce unklar / ungültig", () => {
  beforeEach(() => {
    SCH.an = {}; SCH.sende.mockClear();
    datei.prep = vi.fn(async (f) => ({ ...f, data: "data:image/jpeg;base64,AAAA" }));
    datei.save = vi.fn(async (id) => id);
  });

  it("AUS (défaut) : le verdict s'affiche, mais aucun bouton « Datei nachreichen »", async () => {
    const p = props({ qualis: QS });
    const txt = await mitVerwaltung(p, VERW(DOKS), GLOCKEN);
    expect(txt).toContain("ungültig");
    expect(txt).toContain("unklar");
    expect(KNOPF(Profil(p))).toHaveLength(0);
    expect(nachInput(Profil(p))).toBeFalsy();
  });

  it("AN : le bouton est là sur « ungültig » et « unklar » — pas sur « geprüft » ni sur « noch nicht geprüft »", async () => {
    SCH.an["ma:nachreichen_unklar_1130"] = "an";
    const p = props({ qualis: QS });
    await mitVerwaltung(p, VERW(DOKS), GLOCKEN);
    expect(zeilenMitKnopf(Profil(p)).sort()).toEqual(["Erste Hilfe", "Sehtest G25"]);
  });

  it("AN : le fichier d'une pièce « ungültig » part en pièce NOUVELLE (l'ancienne intacte), la cloche Nachweis suit sous sa clé, sans nommer la pièce", async () => {
    SCH.an["ma:nachreichen_unklar_1130"] = "an"; SCH.an["verwaltung:nachweis_eingang_glocke_1130"] = "an";
    const p = props({ qualis: QS });
    await mitVerwaltung(p, VERW(DOKS), GLOCKEN);
    const zeile = zeilen(Profil(p)).find((e) => /^Sehtest G25/.test(tief(e)));
    alle(zeile, (e) => e.type === "button" && /Datei nachreichen/.test(tief(e)))[0].props.onClick();
    const input = nachInput(Profil(p));
    expect(input, "un champ fichier pour la ligne").toBeTruthy();
    await input.props.onChange({ target: { files: [FOTO], value: "x" } });
    await ruhe();
    const geschrieben = p.setQualis.mock.calls.at(-1)?.[0];
    expect(geschrieben.slice(0, 4)).toEqual(QS);
    expect(geschrieben).toHaveLength(5);
    const neu = geschrieben[4];
    expect(neu).toMatchObject({ maId: "m-1", name: "Sehtest G25", ablauf: "2030-01-01", fname: "fuehrerschein.jpg", nachgereichtFuer: "dok-1" });
    expect(neu.fileId).toBeTruthy();
    expect(neu.id).not.toBe("q-1");
    expect("ausDokument" in neu).toBe(false);
    expect(SCH.sende).toHaveBeenCalledTimes(1);
    const g = SCH.sende.mock.calls[0][0];
    expect(g).toMatchObject({ an: "dispo:verwaltung", typ: "nachweis_eingereicht", id: "nachweis-eingereicht:" + neu.id, titel: "Nachweis: Datei nachgereicht" });
    expect(JSON.stringify(g)).not.toContain("Sehtest");
  });

  it("AN : une ligne partie sans réseau garde le chemin d'hier (le fichier rejoint SA ligne)", async () => {
    SCH.an["ma:nachreichen_unklar_1130"] = "an";
    const offen = { id: "q-9", maId: "m-1", name: "Führerschein Klasse B", ablauf: "2030-01-01", dateiNachreichen: true };
    const p = props({ qualis: [offen] });
    KNOPF(Profil(p))[0].props.onClick();
    await nachInput(Profil(p)).props.onChange({ target: { files: [FOTO], value: "x" } });
    await ruhe();
    const geschrieben = p.setQualis.mock.calls.at(-1)?.[0];
    expect(geschrieben).toHaveLength(1);
    expect(geschrieben[0]).toMatchObject({ id: "q-9", fname: "fuehrerschein.jpg" });
    expect("dateiNachreichen" in geschrieben[0]).toBe(false);
  });
});

describe("le module (pur)", () => {
  it("dateiNachreichenMoeglich / nachreichenZiel", async () => {
    const m = await import("../../modules/ma-profil/nachweisStand.js");
    expect(m.NACHREICHEN_UNKLAR).toBe("ma:nachreichen_unklar_1130");
    expect(m.dateiNachreichenMoeglich({ id: "a" }, { status: "unklar" }, false)).toBe(false);
    expect(m.dateiNachreichenMoeglich({ id: "a" }, { status: "unklar" }, true)).toBe(true);
    expect(m.dateiNachreichenMoeglich({ id: "a" }, { status: "ungueltig" }, true)).toBe(true);
    expect(m.dateiNachreichenMoeglich({ id: "a" }, { status: "geprueft" }, true)).toBe(false);
    expect(m.dateiNachreichenMoeglich({ id: "a", dateiNachreichen: true }, null, false)).toBe(true);
    expect(m.nachreichenZiel(null, "a", "f", "n", { neuId: "b", an: true })).toEqual({ liste: null, nachweisId: "a" });
    expect(m.nachreichenZiel([QS[0]], "q-1", "f", "n", { neuId: "b", an: false })).toEqual({ liste: [{ ...QS[0], fileId: "f", fname: "n" }], nachweisId: "q-1" });
  });
});
