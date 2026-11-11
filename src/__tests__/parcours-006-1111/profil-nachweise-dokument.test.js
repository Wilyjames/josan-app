// ROUGE VOULU : Profil du Mitarbeiter (ProfilMaquette), zone Dokumente/Pflichten — trois fautes trouvées en
//   parcours (PARCOURS 006, Mitarbeiter au téléphone 390×844 et au bureau 1366×768, monde de banc local) —
//   à verdir par la correction dans src/modules/ma-profil/ProfilMaquette.jsx.
// ============================================================
//  P006-F2 · « MEINE NACHWEISE » : le Mitarbeiter ne peut plus ni OUVRIR la pièce
//    qu'il a jointe, ni RETIRER un Nachweis saisi par erreur. L'ancien écran
//    (App.jsx MaProfil, l. 21757-21759) avait « 👁 ansehen » et « × » ;
//    ProfilMaquette (MQ_PROFIL = true, App.jsx l. 654) les a perdus
//    (ProfilMaquette.jsx l. 441-452). Joué : un Nachweis de 300 caractères, ou
//    « Tauglichkeit G41 😀 » sans échéance, reste pour toujours.
//  P006-F3 · « Dokument angefordert » : le bandeau ne dit pas QUELLE pièce la
//    Verwaltung réclame. La cloche ne la nomme pas (Art. 9, n°483 : « l'écran de
//    l'homme montre laquelle ») ; l'id porte le type
//    (`dokument-angefordert:<maId>:<typId>`, verwaltung/repository.js l. 1364),
//    l'écran ne le résout pas (ProfilMaquette.jsx l. 430-439).
//  P006-F4 · le bandeau « Dokument angefordert » ne s'éteint jamais : il filtre
//    `!n.gelesen_am` sur `meldungenVomTyp`, la lecture de l'ÉMETTEUR, qui ne porte
//    aucun état lu (notifications/repository.js l. 1016-1021 ; mode tables :
//    glocke_meldungen ne rend aucune colonne lue). Joué : « Alle als gelesen
//    markieren » puis rechargement → le bandeau est toujours là.
//  P006-F5 · double tap sur « Speichern » (Nachweise) : deux écritures de
//    state:qualis, deux toasts « Nachweis gespeichert » ; la seconde part de la
//    même liste périmée et ÉCRASE la première (une ligne reste, une pièce jointe
//    téléversée par le premier tap reste orpheline). addQuali n'a aucun verrou
//    (ProfilMaquette.jsx l. 194-204), comme le reste de la maison en a
//    (doppelklick.frei, App.jsx l. 8142).
//  P006-F6 · une ligne Nachweis sans échéance dit « ohne Ablauf » DEUX fois
//    (sous-titre l. 447 et pastille l. 443/449). Correction : l. 447,
//    `<small>{q.ablauf ? tt("gültig bis") + " " + anzeigeTag(q.ablauf) : tt("kein Ablaufdatum hinterlegt")}</small>`.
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

describe("PARCOURS 006 · Profil du Mitarbeiter — Nachweise et pièce réclamée", () => {
  it("F2 · un Nachweis à soi, avec pièce jointe : on peut l'ouvrir et le retirer", async () => {
    const eigen = { id: "q-1", maId: "m-1", name: "Tauglichkeit G41 😀", ablauf: "", fileId: "f-1", fname: "g41.pdf" };
    const fremd = { id: "q-2", maId: "m-2", name: "fremd", ablauf: "" };
    const p = props({ qualis: [eigen, fremd] });
    const karte = nachweisKarte(Profil(p));
    const ansehen = alle(karte, (e) => e.type === "button" && /ansehen/.test(tief(e)));
    expect(ansehen.length, "la pièce jointe s'ouvre depuis la ligne du Nachweis").toBe(1);
    const weg = alle(karte, (e) => e.type === "button" && (/^×$|entfernen|löschen/i.test(tief(e).trim()) || /entfernen|löschen/i.test(String(e.props["aria-label"] || e.props.title || ""))));
    expect(weg.length, "un Nachweis saisi par erreur se retire").toBe(1);
    await weg[0].props.onClick();
    await ruhe();
    const geschrieben = p.setQualis.mock.calls.at(-1)?.[0];
    expect(geschrieben, "le retrait écrit state:qualis").toBeTruthy();
    expect(geschrieben.map((q) => q.id)).toEqual(["q-2"]);   // le sien parti, celui d'un autre intact
  });

  it("F3 · « Dokument angefordert » nomme la pièce réclamée (type résolu depuis l'id de la cloche)", async () => {
    spy.glocken.mockResolvedValue([{ id: "dokument-angefordert:m-1:t-fs", an: "ma:m-1", typ: "dokument_angefordert",
      text: "Die Verwaltung erwartet ein Dokument — bitte in deiner Personalakte hochladen." }]);
    spy.liste.mockResolvedValue([{ id: "dokument-angefordert:m-1:t-fs", an: "ma:m-1", typ: "dokument_angefordert", gelesen_am: null,
      text: "Die Verwaltung erwartet ein Dokument — bitte in deiner Personalakte hochladen." }]);
    spy.sGet.mockImplementation(async (k, fb) => (k === UNTERWEISUNG_QUELLE
      ? { schulungen: [], dokumentTypen: [{ id: "t-fs", name: "Führerschein Klasse B", kategorie: "qualifikation" }] } : fb));
    const p = props();
    Profil(p); await ruhe(); await ruhe();
    const tree = Profil(p);
    const banner = alle(tree, (e) => e.props && e.props["data-anker"] === "ma-profil-dokument-angefordert");
    expect(banner.length).toBe(1);
    expect(tief(banner[0]), "le Mitarbeiter doit savoir QUOI déposer").toContain("Führerschein Klasse B");
  });

  it("F4 · une demande dont il a lu la cloche ne refait plus le bandeau rouge", async () => {
    const roh = { id: "dokument-angefordert:m-1:t-fs", an: "ma:m-1", typ: "dokument_angefordert", text: "Bitte Führerschein hochladen." };
    spy.glocken.mockResolvedValue([roh]);                                                   // lecture de l'émetteur : jamais d'état lu
    spy.liste.mockResolvedValue([{ ...roh, gelesen_am: "2026-11-10T23:01:48.898Z" }]);      // la cloche du MA : lue
    const p = props();
    Profil(p); await ruhe(); await ruhe();
    const tree = Profil(p);
    const banner = alle(tree, (e) => e.props && e.props["data-anker"] === "ma-profil-dokument-angefordert");
    expect(banner.length, "« Alle als gelesen markieren » puis rechargement : le bandeau reste — il ne devrait plus").toBe(0);
  });

  it("F5 · double tap sur « Speichern » : une seule écriture du Nachweis", async () => {
    const p = props();
    let tree = Profil(p);
    alle(tree, (e) => e.type === "input" && e.props.id === "nwN")[0].props.onChange({ target: { value: "Sehtest G25" } });
    tree = Profil(p);
    const k = knopf(tree, /^Speichern$/).find((b) => b.props["data-anker"] === "mitarbeiter-nachweise");
    await Promise.all([k.props.onClick(), k.props.onClick()]);
    expect(p.setQualis, "le second tap ne doit rien écrire tant que le premier vole").toHaveBeenCalledTimes(1);
  });

  it("F6 · un Nachweis sans échéance ne dit « ohne Ablauf » qu'une fois", () => {
    const karte = nachweisKarte(Profil(props({ qualis: [{ id: "q-1", maId: "m-1", name: "Tauglichkeit G41", ablauf: "" }] })));
    const zeile = alle(karte, (e) => e.props && e.props.className === "mx-mat")[0];
    expect(tief(zeile).split("ohne Ablauf").length - 1).toBe(1);
  });
});
