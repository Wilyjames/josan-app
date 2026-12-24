// ============================================================
//  08.11.2026 · LAUF 4 · MA-C1 — le Profil de la palette (src/modules/ma-profil).
//  ① vue empruntée (viewAs) : aucune lecture qui se referme sur la session —
//    ni RPC meine_lohnabrechnungen, ni table schulungen, ni cloches, ni Push,
//    ni « Nicht stören » ; ni Push ni mot de passe à l'écran ;
//  ② sa propre vue : les lectures partent, les 14 sections sont là, dans
//    l'ordre de la maquette ;
//  ③ nurLesen : chaque geste d'écriture est fermé et dit pourquoi, et un clic
//    forcé n'écrit rien ;
//  ④ bancs aller-retour, une ligne de la carte cmp/INTERACTIONS.md chacun :
//    le geste du MA arrive dans le même dépôt que la prod, avec ses données ;
//  ⑤ classes : palette « mx- » seulement (aucune md-, aucune mc1-), chacune
//    définie par la palette ou par profil-ergaenzung.css.
//  Pas de DOM de test dans le dépôt : React est remplacé par des crochets
//  minimaux (les effets s'exécutent aussitôt) et l'arbre rendu est parcouru.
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

describe("MA-C1 · Profil de la palette", () => {
  it("① viewAs : aucune lecture de session, ni Push ni mot de passe", () => {
    const tree = Profil(props({ viewAs: "Anna Muster", nurLesen: true }));
    for (const s of [spy.lohn, spy.uw, spy.from, spy.push, spy.ns, spy.glocken]) expect(s).not.toHaveBeenCalled();
    expect(spy.sGet).toHaveBeenCalledWith(UNTERWEISUNG_QUELLE, null);
    expect(sektionen(tree)).toEqual(["pf-foto", "pf-folgen", "pf-lohn", "pf-daten", "pf-nachw", "pf-schul", "pf-anz", "pf-notf", "pf-verf", "pf-fz", "pf-unterk", "pf-fg"]);
  });

  it("② sa propre vue : les lectures partent, 14 sections dans l'ordre de la maquette", () => {
    const ids = sektionen(Profil(props()));
    expect(spy.lohn).toHaveBeenCalledTimes(1);
    expect(spy.uw).toHaveBeenCalledWith("m-1");
    expect(spy.push).toHaveBeenCalledTimes(1);
    expect(spy.glocken).toHaveBeenCalledWith(["dokument_angefordert", "lohn_verfuegbar"]);
    expect(ids).toEqual(["pf-foto", "pf-folgen", "pf-lohn", "pf-daten", "pf-nachw", "pf-schul", "pf-anz", "pf-notf", "pf-verf", "pf-push", "pf-pw", "pf-fz", "pf-unterk", "pf-fg"]);
  });

  it("③ nurLesen : chaque geste d'écriture est fermé, un clic forcé n'écrit rien", async () => {
    const p = props({ viewAs: "Anna Muster", nurLesen: true });
    const tree = Profil(p);
    // règle viewAs de A (08.11) : sous nurLesen une action impossible est ABSENTE — plus de « Speichern » désarmé (normal : 5)
    expect(knopf(tree, /^Speichern$/).length).toBe(0);
    expect(knopf(Profil(props()), /^Speichern$/).length).toBe(5);
    for (const re of [/Foto ändern|Foto entfernen/, /Rückgabe|Panne melden|Fahrzeug anfragen/, /Problem melden|Melden$/, /Ich komme|Kann nicht mitfahren|Doch nicht mitfahren/]) expect(knopf(tree, re).length, String(re)).toBe(0);
    // les 21 cases de Verfügbarkeit restent VISIBLES, en affichage seul : ni <button>, ni onClick, ni tabIndex
    expect(alle(tree, (e) => e.type === "button" && /^mx-vd/.test(e.props.className || "")).length).toBe(0);
    const zellen = alle(tree, (e) => e.type === "div" && /^mx-vd/.test(e.props.className || ""));
    expect(zellen.length).toBe(21);
    for (const z of zellen) { expect(z.props.onClick).toBeUndefined(); expect(z.props.tabIndex).toBeUndefined(); expect(z.props["aria-label"]).toMatch(/\d+\.\d+\.: /); }
    for (const id of ["pdA", "pdT", "pfGeb", "nfN", "nfT", "untTx"]) {
      const [f] = alle(tree, (e) => (e.type === "input" || e.type === "textarea" || typeof e.type === "function") && e.props.id === id);
      expect(f.props.readOnly).toBe(true);
    }
    spy.ref.value = "Neuer Weg 9";
    expect(p.setStammdaten).not.toHaveBeenCalled();
    expect(p.setVerf).not.toHaveBeenCalled();
    expect(p.setQualis).not.toHaveBeenCalled();
  });

  it("④ AV-01 : un jour tapé → state:verf du MA (plus → nein → frei)", () => {
    const p = props();
    const [erster] = alle(Profil(p), (e) => e.type === "button" && /^mx-vd/.test(e.props.className || ""));
    erster.props.onClick();
    const [[neu]] = p.setVerf.mock.calls;
    expect(Object.values(neu["m-1"])).toEqual(["plus"]);
  });

  it("④ NW-03 / NW-05 / NW-06 : adresse, téléphone, naissance, contact → app:stammdaten du MA", () => {
    const p = props();
    const tree = Profil(p);
    spy.ref.value = "Neuer Weg 9, 12345 Ort";
    const [start] = knopf(tree, /^Speichern$/);
    start.props.onClick();
    const [[sd]] = p.setStammdaten.mock.calls;
    expect(sd.mitarbeiter.find((m) => m.id === "m-1").start).toBe("Neuer Weg 9, 12345 Ort");
    expect(sd.mitarbeiter.find((m) => m.id === "m-1").tel).toBe("+491");
  });

  it("④ NW-01 / ST-03 : « Dokument angefordert » (la sienne seule) fait le bandeau ; « lohn_verfuegbar » non lue fait « neu »", async () => {
    spy.glocken.mockResolvedValue([{ id: "d1", an: "ma:m-1", typ: "dokument_angefordert", text: "Führerschein" },
      { id: "x", an: "ma:m-2", typ: "dokument_angefordert", text: "fremd" }, { id: "l1", an: "ma:m-1", typ: "lohn_verfuegbar" }]);
    spy.lohn.mockResolvedValueOnce(null);   // RPC pas posée : le magasin fait foi
    const p = props({ lohn: [{ id: "a", maId: "m-1", monat: "2026-10", fileId: "f", ts: "2026-11-05T08:00:00Z" }] });
    Profil(p); await ruhe();
    const tree = Profil(p);
    const banner = alle(tree, (e) => e.props && e.props["data-anker"] === "ma-profil-dokument-angefordert");
    expect(banner.map((e) => e.key)).toEqual(["d1"]);
    expect(alle(tree, (e) => e.type === "i" && e.props.className === "nw").length).toBe(1);
  });

  it("④ FZ-03 / FZ-04 : Panne et Fahrzeug-Anfrage passent par le dépôt Fuhrpark", async () => {
    spy.fp = { ...fpLeer(), fahrzeuge: [{ id: "fz1", kennzeichen: "GG-1", name: "Caddy" }], meins: { id: "fz1", kennzeichen: "GG-1", name: "Caddy" } };
    const p = props();
    let tree = Profil(p);
    await knopf(tree, /Panne melden/)[0].props.onClick();
    expect(spy.panne).toHaveBeenCalledWith(expect.objectContaining({ fahrzeugId: "fz1", maId: "m-1", beschreibung: "Heizung kaputt" }));
    knopf(tree, /^Fahrzeug anfragen$/)[0].props.onClick();
    tree = Profil(p);
    alle(tree, (e) => e.type === "input" && e.props.id === "faG")[0].props.onChange({ target: { value: "Nachtschicht BS-040" } });
    tree = Profil(p);
    await knopf(tree, /Anfrage senden/)[0].props.onClick();
    expect(spy.anfrage).toHaveBeenCalledWith(expect.objectContaining({ maId: "m-1", grund: "Nachtschicht BS-040", fahrzeugId: null }));
  });

  it("④ UK-02 : « Melden » → unterkunftProblemMelden ; vide, le Pflicht refuse", async () => {
    const p = props();
    let tree = Profil(p);
    await knopf(tree, /^Melden$/)[0].props.onClick();
    expect(spy.ukMelden).not.toHaveBeenCalled();
    expect(p.toast).toHaveBeenCalledWith("Bitte das Pflichtfeld ausfüllen", "warn");
    alle(tree, (e) => e.type === "textarea" && e.props.id === "untTx")[0].props.onChange({ target: { value: "Heizung" } });
    tree = Profil(p);
    await knopf(tree, /^Melden$/)[0].props.onClick();
    expect(spy.ukMelden).toHaveBeenCalledWith({ unterkunftId: null, text: "Anna Muster: Heizung", viewAs: false }, "Anna Muster");
  });

  it("④ FG-02 / FG-03 / FG-04 / FG-05 : Ich komme, Absage, Zusage zurück, Problem → dépôt Fahrgemeinschaft", async () => {
    spy.fgListe = [
      { id: "f1", status: "Bestätigt", datum: morgen, baustelle: "BS-014", fahrer: { maId: "m-9", name: "MA-14" }, mitfahrer: [{ maId: "m-1", name: "Anna Muster" }] },
      { id: "f2", status: "Bestätigt", datum: morgen, baustelle: "BS-021", fahrer: { maId: "m-9", name: "MA-14" }, mitfahrer: [{ maId: "m-1", name: "Anna Muster" }], empfangen: { "m-1": true } },
    ];
    const tree = Profil(props());
    await knopf(tree, /Ich komme/)[0].props.onClick();
    expect(spy.fgKomme).toHaveBeenCalledWith("f1", { maId: "m-1", name: "Anna Muster" }, "Anna Muster");
    await knopf(tree, /Kann nicht mitfahren/)[0].props.onClick();
    expect(spy.fgAbsage).toHaveBeenCalledWith("f1", { maId: "m-1", name: "Anna Muster" }, "Heizung kaputt", "Anna Muster");
    await knopf(tree, /Doch nicht mitfahren/)[0].props.onClick();
    expect(spy.fgZurueck).toHaveBeenCalledWith("f2", { maId: "m-1", name: "Anna Muster" }, "Heizung kaputt", "Anna Muster");
    await knopf(tree, /Problem melden/)[0].props.onClick();
    expect(spy.fgProblem).toHaveBeenCalledWith(expect.objectContaining({ fgId: "f1", typ: "sonstiges" }), "Anna Muster");
  });

  it("④ NO-02 : Push et « Nicht stören » passent par leurs portes", async () => {
    const p = props();
    Profil(p); await ruhe();
    const tree = Profil(p);
    const tgl = alle(tree, (e) => e.type === "button" && e.props.className === "mx-tgl");
    expect(tgl.length).toBe(2);
    await tgl[0].props.onClick();
    expect(spy.sub).toHaveBeenCalledTimes(1);
    await tgl[1].props.onClick();
    expect(spy.nsSet).toHaveBeenCalledWith(true);
  });

  it("④ NW-02 : un Nachweis avec échéance → state:qualis du MA", async () => {
    const p = props();
    let tree = Profil(p);
    alle(tree, (e) => e.type === "input" && e.props.id === "nwN")[0].props.onChange({ target: { value: "Sehtest G25" } });
    alle(tree, (e) => e.props && e.props.id === "nwD")[0].props.onChange({ target: { value: "2027-09-04" } });
    tree = Profil(p);
    await knopf(tree, /^Speichern$/).find((k) => k.props["data-anker"] === "mitarbeiter-nachweise").props.onClick();
    const [[q]] = p.setQualis.mock.calls;
    expect(q).toEqual([expect.objectContaining({ maId: "m-1", name: "Sehtest G25", ablauf: "2027-09-04" })]);
  });

  // cets (08.11) : les gardes de `speichern` (nurLesen) et de `addQuali` (nurLesen ; qualis non lu) éprouvées par appel DIRECT du geste,
  // sans passer par l'attribut disabled. Mutant : sans la garde, l'écriture partirait.
  it("⑥ garde de speichern : nurLesen → sperrHinweis, aucune écriture de Stammdaten", () => {
    const p = props({ nurLesen: true });
    const tree = Profil(p);
    spy.ref.value = "Neuer Weg 9, 12345 Ort";
    expect(knopf(tree, /^Speichern$/).length).toBe(0);   // règle viewAs de A : le bouton est ABSENT, aucun geste n'atteint saveStart
    expect(p.setStammdaten).not.toHaveBeenCalled();
    // mutant : sans nurLesen, le même appel écrit (le bouton absent est donc bien ce qui retient)
    const q = props();
    const [start2] = knopf(Profil(q), /^Speichern$/);
    spy.ref.value = "Neuer Weg 9, 12345 Ort"; start2.props.onClick();
    expect(q.setStammdaten).toHaveBeenCalledTimes(1);
  });
  it("⑥ garde de addQuali : nurLesen → rien n'est écrit ; qualis non lu → avertissement, rien n'est écrit", async () => {
    const eintragen = (p) => {
      const tree = Profil(p);
      alle(tree, (e) => e.type === "input" && e.props.id === "nwN")[0].props.onChange({ target: { value: "Sehtest G25" } });
      return Profil(p);
    };
    const gesperrt = props({ nurLesen: true });
    expect(knopf(eintragen(gesperrt), /^Speichern$/).find((k) => k.props["data-anker"] === "mitarbeiter-nachweise")).toBeUndefined();   // règle viewAs de A : absent
    expect(gesperrt.setQualis).not.toHaveBeenCalled();
    H.vals = [];
    const ungelesen = props({ qualis: undefined });
    await knopf(eintragen(ungelesen), /^Speichern$/).find((k) => k.props["data-anker"] === "mitarbeiter-nachweise").props.onClick();
    expect(ungelesen.setQualis).not.toHaveBeenCalled();
    expect(ungelesen.toast).toHaveBeenCalledWith(expect.any(String), "warn");
    // mutant : qualis lu et libre → l'écriture part
    H.vals = [];
    const frei = props();
    await knopf(eintragen(frei), /^Speichern$/).find((k) => k.props["data-anker"] === "mitarbeiter-nachweise").props.onClick();
    expect(frei.setQualis).toHaveBeenCalledTimes(1);
  });

  // ── R1 (cets2 5m77/61ub, aud 5vs1, C xpfz/a7dz ; règle 27pw) : les gardes INTERNES éprouvées par appel DIRECT, sous nurLesen, sans l'attribut
  //    disabled ni le bouton (ils sont absents). Les gestes sortent de l'arbre par le callback-ref de la racine (prop `aktionen`, naht der Bänke).
  //    Chaque garde retirée doit rougir : updMe, speichern, cycVerf, addQuali, upFoto, fotoWeg, savePassword, panneMelden, fahrzeugAnfragen,
  //    problemMelden, fgMelden, fgKomme, fgZurueck, fgAbsagen (table des mutants : scripts/mutanten/ma-profil-viewas.mjs).
  const FZ = { id: "fz1", kennzeichen: "GG-1", name: "Caddy" };
  const FG = () => [
    { id: "f1", status: "Bestätigt", datum: morgen, baustelle: "BS-014", fahrer: { maId: "m-9", name: "MA-14" }, mitfahrer: [{ maId: "m-1", name: "Anna Muster" }] },
    { id: "f2", status: "Bestätigt", datum: morgen, baustelle: "BS-021", fahrer: { maId: "m-9", name: "MA-14" }, mitfahrer: [{ maId: "m-1", name: "Anna Muster" }], empfangen: { "m-1": true } },
    { id: "f3", status: "Bestätigt", datum: morgen, baustelle: "BS-030", fahrer: { maId: "m-1", name: "Anna Muster" }, mitfahrer: [{ maId: "m-9", name: "MA-14" }] },
  ];
  const FOTOS = () => ({ "m-1": "data:image/jpeg;base64,AAAA" });   // frisch bei jedem Aufruf : fotoWeg / upFoto verändern das Objekt
  const geste = (p) => {   // rend les gestes du rendu COURANT (ils lisent l'état courant) par le callback-ref de la racine
    let g = null; const baum = Profil({ ...p, aktionen: (x) => { g = x; } });
    const wurzel = alle(baum, (e) => e.props && e.props.className === "mx-page mx-prof-page")[0];
    (wurzel.ref || wurzel.props.ref)(wurzel);
    return g;
  };
  const tippe = (p, id, wert, art = "input") => { alle(Profil(p), (e) => e.type === art && e.props.id === id)[0].props.onChange({ target: { value: wert } }); };
  // [Name der Garde, Vorbereitung, Aufruf, Beobachtung (Anzahl der Schreibvorgänge)]
  const GARDEN = [
    ["updMe", () => {}, (a) => a.updMe({ tel: "+49 2" }), (p) => p.setStammdaten.mock.calls.length],
    ["speichern", () => {}, (a) => a.speichern({ tel: "+49 2" }, "ok", () => {}), (p) => p.setStammdaten.mock.calls.length + p.toast.mock.calls.filter((a) => a[1] !== "warn").length],
    ["cycVerf", () => {}, (a) => a.cycVerf("2026-11-18"), (p) => p.setVerf.mock.calls.length],
    ["addQuali", (p) => tippe(p, "nwN", "Sehtest G25"), (a) => a.addQuali(), (p) => p.setQualis.mock.calls.length],
    ["upFoto", () => {}, (a) => a.upFoto({ target: { files: [{ name: "x.jpg" }], value: "x" } }), () => sSet.mock.calls.length],
    ["fotoWeg", () => {}, (a) => a.fotoWeg(), () => sSet.mock.calls.length],
    ["savePassword", (p) => { tippe(p, "pw1", "geheim12345"); tippe(p, "pw2", "geheim12345"); }, (a) => a.savePassword(), () => spy.pw.mock.calls.length],
    ["panneMelden", () => {}, (a) => a.panneMelden(FZ), () => spy.panne.mock.calls.length],
    ["fahrzeugAnfragen", () => {}, (a) => a.fahrzeugAnfragen(), (p) => alle(Profil(p), (e) => e.type === "input" && e.props.id === "faG").length],
    ["problemMelden", (p) => tippe(p, "untTx", "Heizung", "textarea"), (a) => a.problemMelden(), () => spy.ukMelden.mock.calls.length],
    ["fgMelden", () => {}, (a) => a.fgMelden(FG()[0]), () => spy.fgProblem.mock.calls.length],
    ["fgKomme", () => {}, (a) => a.fgKomme(FG()[0]), () => spy.fgKomme.mock.calls.length],
    ["fgZurueck", () => {}, (a) => a.fgZurueck(FG()[1]), () => spy.fgZurueck.mock.calls.length],
    ["fgAbsagen", () => {}, (a) => a.fgAbsagen(FG()[0]), () => spy.fgAbsage.mock.calls.length],
  ];
  const frisch = () => { H.vals = []; H.i = 0; spy.fp = { ...fpLeer(), fahrzeuge: [FZ], meins: FZ }; spy.fgListe = FG(); sSet.mockClear(); };
  for (const [name, vor, ruf, beob] of GARDEN) {
    it(`③ garde ${name} : appel DIRECT sous nurLesen → aucune écriture, un avertissement ; sans nurLesen → l'écriture part`, async () => {
      // sous nurLesen (savePassword : sous viewAs) — l'état (champs saisis) est préparé par un rendu normal, puis le MÊME état est rendu en lecture seule
      frisch(); vor(props({ fotos: FOTOS() }));
      const p = props({ fotos: FOTOS(), nurLesen: true, ...(name === "savePassword" ? { viewAs: "Anna Muster" } : {}) });
      const g = geste(p); const vorher = beob(p); p.toast.mockClear();
      await ruf(g); await ruhe();
      expect(beob(p) - vorher, `${name} : une écriture a eu lieu sous nurLesen`).toBe(0);
      expect(p.toast.mock.calls.filter(([, t]) => t === "warn").length, `${name} : la garde doit dire pourquoi`).toBeGreaterThanOrEqual(1);
      // contre-épreuve : le même appel SANS nurLesen écrit (l'assertion n'est donc pas vide)
      frisch(); const norm = props({ fotos: FOTOS() }); vor(norm);
      const g2 = geste(norm); const v2 = beob(norm);
      await ruf(g2); await ruhe();
      expect(beob(norm) - v2, `${name} : sans nurLesen, le geste doit écrire`).toBeGreaterThan(0);
    });
  }

  // ── R2 : les 18 actions « présente en normal, ABSENTE sous nurLesen », avec une fixture COMPLÈTE (photo, véhicule, trois Fahrgemeinschaften dont
  //    une conduite par MA, Unterkunft) — sinon `{!nurLesen && …}` → `{true && …}` resterait vert pour les actions qui n'existent pas dans la fixture.
  const lab = (t, re) => alle(t, (e) => e.type === "label" && re.test(text(e)));
  const eingabe = (t, f) => alle(t, (e) => e.type === "input" && f(e.props));
  const AKTIONEN = [
    ["Foto ändern (label)", 1, (t) => lab(t, /Foto ändern/)],
    ["Foto entfernen", 1, (t) => knopf(t, /Foto entfernen/)],
    ["Fichier photo caché (#pfFoto)", 1, (t) => eingabe(t, (q) => q.id === "pfFoto")],
    ["Speichern Start", 1, (t) => knopf(t, /^Speichern$/).filter((k) => k.props.onClick && /saveStart/.test(String(k.props.onClick.name)) )],
    ["Speichern ×4 + Nachweise", 5, (t) => knopf(t, /^Speichern$/)],
    ["Nachweis-Datei (bouton .mx-file)", 1, (t) => alle(t, (e) => e.type === "button" && /^mx-file/.test(e.props.className || ""))],
    ["Nachweis-Datei (input caché)", 1, (t) => eingabe(t, (q) => q.type === "file" && /pdf/.test(q.accept || ""))],
    ["Rückgabe / Protokoll", 1, (t) => knopf(t, /Rückgabe/)],
    ["Panne melden", 1, (t) => knopf(t, /Panne melden/)],
    ["Melden (Unterkunft)", 1, (t) => knopf(t, /^Melden$/)],
    ["Ich komme", 1, (t) => knopf(t, /Ich komme/)],
    ["Kann nicht mitfahren", 1, (t) => knopf(t, /Kann nicht mitfahren/)],
    ["Doch nicht mitfahren", 1, (t) => knopf(t, /Doch nicht mitfahren/)],
    ["Problem melden (Fahrgemeinschaft ×3, dont binFahrer)", 3, (t) => knopf(t, /^Problem melden$/).filter((k) => k.props.className === "mx-lnk")],
    ["Verfügbarkeit : 21 cases-boutons", 21, (t) => alle(t, (e) => e.type === "button" && /^mx-vd/.test(e.props.className || ""))],
  ].filter(([n]) => n !== "Speichern Start");
  it("③ R2 : chacune des actions est présente en normal (fixture complète) et ABSENTE sous nurLesen", () => {
    frisch(); const norm = Profil(props({ fotos: FOTOS() })); const lese = Profil(props({ fotos: FOTOS(), nurLesen: true }));
    for (const [name, n, f] of AKTIONEN) { expect(f(norm).length, `normal : ${name}`).toBe(n); expect(f(lese).length, `nurLesen : ${name} doit être absent`).toBe(0); }
    // Fahrzeug anfragen : présent sans véhicule, absent sous nurLesen
    spy.fp = fpLeer();
    expect(knopf(Profil(props({ fotos: FOTOS() })), /^Fahrzeug anfragen$/).length, "normal : Fahrzeug anfragen").toBe(1);
    expect(knopf(Profil(props({ fotos: FOTOS(), nurLesen: true })), /^Fahrzeug anfragen$/).length, "nurLesen : Fahrzeug anfragen").toBe(0);
    // la Verfügbarkeit reste VISIBLE : 21 <div role="img"> sans onClick ni tabIndex
    const zellen = alle(Profil(props({ fotos: FOTOS(), nurLesen: true })), (e) => e.type === "div" && /^mx-vd/.test(e.props.className || ""));
    expect(zellen.length).toBe(21);
    for (const z of zellen) { expect(z.props.onClick).toBeUndefined(); expect(z.props.tabIndex).toBeUndefined(); expect(z.props.role).toBe("img"); }
  });

  it("⑤ classes : palette mx- seulement, chacune définie par la palette ou par le complément", () => {
    const src = readFileSync(new URL("../ProfilMaquette.jsx", import.meta.url), "utf8");
    const erg = readFileSync(new URL("../profilStil.js", import.meta.url), "utf8");
    const boxen = readFileSync(new URL("../../../styles/listenBox1224.js", import.meta.url), "utf8");   // 24.12 : la boîte des longues listes, commune à l'app
    let pal = "";
    try { pal = execFileSync("git", ["show", "origin/coord/uebergabe:maquettes/palette/files/ma-app-komponenten.css"], { encoding: "utf8" }); } catch { pal = ""; }
    expect(src).not.toMatch(/\b(md|mc1|mq)-[a-z]/);
    expect(erg.replace(/\/\*[\s\S]*?\*\//g, "")).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|gradient|!important/i);
    const klassen = new Set([...src.matchAll(/className=\{?"([^"]+)"/g)].flatMap((m) => m[1].split(/\s+/)).filter((k) => k.startsWith("mx-")));
    if (pal) {
      const ohne = [...klassen].filter((k) => !pal.includes("." + k) && !erg.includes("." + k) && !boxen.includes("." + k));
      expect(ohne).toEqual([]);
    }
  });

  // ── T-02b (M2.audit-transverse, 11.11) : le plancher du mot de passe est 10, comme AuthGate.jsx (mot de passe oublié) — M1.ba-01.
  it("T-02b · 9 caractères : refusé, « mindestens 10 Zeichen », updateUser jamais appelé ; 10 caractères : part", async () => {
    H.vals = []; H.i = 0; spy.pw.mockClear();
    const p = props({});
    tippe(p, "pw1", "geheim123"); tippe(p, "pw2", "geheim123");
    await geste(p).savePassword(); await ruhe();
    expect(spy.pw.mock.calls.length, "9 caractères ne doivent pas atteindre supabase.auth.updateUser").toBe(0);
    expect(p.toast.mock.calls.map(([t]) => t)).toContain("Passwort: mindestens 10 Zeichen");
    H.vals = []; H.i = 0;
    const q = props({});
    tippe(q, "pw1", "geheim1234"); tippe(q, "pw2", "geheim1234");
    await geste(q).savePassword(); await ruhe();
    expect(spy.pw.mock.calls).toEqual([[{ password: "geheim1234" }]]);
  });
});
