// ============================================================
//  11.11.2026 · AUDIT DU DOMAINE ma-profil — un banc de COMPORTEMENT par faute
//  corrigée dans ProfilMaquette.jsx / ProfilTeamNachweise.jsx (rouge avant, vert après).
//  Même doublure que profil-maquette.test.jsx : crochets minimaux, arbre parcouru.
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
const { isoDay } = await import("../../../lib/dates.js");
const { formatTel } = await import("../../../lib/format.js");
const { renderToStaticMarkup } = await vi.importActual("react-dom/server");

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


const tagPlus = (n) => { const t = new Date(); return isoDay(new Date(t.getFullYear(), t.getMonth(), t.getDate() + n)); };
const tippe = (p, id, wert) => { alle(Profil(p), (e) => e.type === "input" && e.props.id === id)[0].props.onChange({ target: { value: wert } }); };
const nwKnopf = (tree) => knopf(tree, /^Speichern$/).find((k) => k.props["data-anker"] === "mitarbeiter-nachweise");
const offen = () => { let los; const z = new Promise((r) => { los = r; }); return { z, los }; };

describe("AUDIT 1111 · Profil du Mitarbeiter", () => {
  it("A1 double tap sur « Speichern » d'un Nachweis : UNE écriture, pas deux Nachweise", async () => {
    const o = offen();
    const p = props({ setQualis: vi.fn(() => o.z) });
    tippe(p, "nwN", "Sehtest G25");
    const k = nwKnopf(Profil(p));
    const a = k.props.onClick(), b = k.props.onClick();   // deux taps avant que la première écriture ne revienne
    await ruhe();
    expect(p.setQualis).toHaveBeenCalledTimes(1);
    o.los(true); await a; await b;
    // la porte se rouvre : un DEUXIÈME Nachweis, saisi après, part bien
    tippe(p, "nwN", "Tauglichkeit");
    await nwKnopf(Profil(p)).props.onClick();
    expect(p.setQualis).toHaveBeenCalledTimes(2);
  });

  it("A2 le fichier d'un Nachweis : le champ caché se vide après lecture, le MÊME fichier se rechoisit", () => {
    const p = props();
    const [datei] = alle(Profil(p), (e) => e.type === "input" && e.props.type === "file" && /pdf/.test(e.props.accept || ""));
    const ziel = { files: [{ name: "sehtest.pdf" }], value: "C:\\fakepath\\sehtest.pdf" };
    datei.props.onChange({ target: ziel });
    expect(ziel.value).toBe("");   // sinon le navigateur n'émet plus « change » pour le même fichier
    const [knopfDatei] = alle(Profil(p), (e) => e.type === "button" && /^mx-file/.test(e.props.className || ""));
    expect(knopfDatei.props.className).toBe("mx-file ok");   // le fichier lu reste tenu
  });

  it("A3 mot de passe : le réseau LÈVE → un mot à l'écran, le bouton redevient actif ; double tap → un seul appel", async () => {
    const p = props();
    tippe(p, "pw1", "geheim12345"); tippe(p, "pw2", "geheim12345");   // 11 caractères : le plancher est 10 (T-02b, AuthGate.jsx:974) ; ce banc teste la panne réseau, pas la longueur
    spy.pw.mockRejectedValueOnce(new Error("Failed to fetch"));
    await expect(knopf(Profil(p), /Passwort speichern|^…$/)[0].props.onClick()).resolves.not.toThrow();
    expect(p.toast).toHaveBeenCalledWith("Failed to fetch", "warn");
    const [nachher] = knopf(Profil(p), /Passwort speichern|^…$/);
    expect(nachher.props.disabled).toBe(false);
    expect(text(nachher)).toBe("Passwort speichern");
    // double tap : le second ne repart pas tant que le premier n'est pas revenu
    spy.pw.mockClear(); const o = offen(); spy.pw.mockReturnValueOnce(o.z);
    const k = knopf(Profil(p), /Passwort speichern/)[0];
    const a = k.props.onClick(), b = k.props.onClick();
    await ruhe();
    expect(spy.pw).toHaveBeenCalledTimes(1);
    o.los({}); await a; await b;
  });

  it("A4 Lohnabrechnung déposée à 00:30 (Berlin) le 01.11 : « bereitgestellt am 01.11.2026 », pas la veille (UTC)", () => {
    const p = props({ lohn: [{ id: "a", maId: "m-1", monat: "2026-10", fileId: "f", ts: "2026-10-31T23:30:00.000Z" }] });
    const klein = alle(Profil(p), (e) => e.type === "small").map(text).filter((s) => /bereitgestellt am/.test(s));
    expect(klein).toEqual(["Vom Büro bereitgestellt am 01.11.2026"]);
  });

  it("A5 un Nachweis qui expire AUJOURD'HUI : « läuft heute ab », pas « noch 0 Tage » ; demain : « noch 1 Tag »", () => {
    const p = props({ qualis: [{ id: "q0", maId: "m-1", name: "Sehtest", ablauf: tagPlus(0) }, { id: "q1", maId: "m-1", name: "G25", ablauf: tagPlus(1) }, { id: "q2", maId: "m-1", name: "Alt", ablauf: tagPlus(-1) }] });
    const st = alle(Profil(p), (e) => e.type === "span" && /^mx-mst /.test(e.props.className || "")).map((e) => [e.props.className, text(e)]);
    expect(st).toEqual([["mx-mst r", "abgelaufen"], ["mx-mst o", "läuft heute ab"], ["mx-mst o", "noch 1 Tag"]]);
  });

  it("A6 légende de la Verfügbarkeit : elle compte les 21 jours AFFICHÉS, pas les marques passées restées au magasin", () => {
    const p = props({ verf: { "m-1": { [tagPlus(-20)]: "plus", [tagPlus(-3)]: "plus", [tagPlus(-2)]: "nein", [tagPlus(2)]: "plus", [tagPlus(5)]: "nein", [tagPlus(6)]: "nein" } } });
    const tree = Profil(p);
    const zeile = (kl) => { const [e] = alle(tree, (x) => x.type === "span" && x.props.className === kl); return [].concat(e.props.children).flat(9).filter((x) => typeof x === "string" || typeof x === "number").join(""); };
    expect(alle(tree, (e) => e.type === "button" && e.props.className === "mx-vd b").length).toBe(1);
    expect(alle(tree, (e) => e.type === "button" && e.props.className === "mx-vd r").length).toBe(2);
    expect(zeile("mx-b")).toBe("1 Tag möchte arbeiten");
    expect(zeile("mx-r")).toBe("2 Tage nicht verfügbar");
  });

  it("A7 Notfall-Telefon : affiché comme le Telefon (« +49 … »), pas la suite de chiffres du magasin", () => {
    const p = props({ me: { ...ME, notfallName: "Eva", notfallTel: "491701234567" } });
    const [nfT] = alle(Profil(p), (e) => e.type === "input" && e.props.id === "nfT");
    expect(nfT.props.defaultValue).toBe(formatTel("491701234567"));
    expect(nfT.props.defaultValue).toMatch(/^\+49 170 /);
    // sans changement, « Speichern » n'écrit rien (le champ formaté se relit au même numéro)
    spy.ref.value = nfT.props.defaultValue;
    const q = props({ me: { ...ME, notfallName: nfT.props.defaultValue, notfallTel: "491701234567" } });
    knopf(Profil(q), /^Speichern$/).find((k) => /full/.test(k.props.className) && !k.props["data-anker"]).props.onClick();
    expect(q.setStammdaten).not.toHaveBeenCalled();
  });
});

describe("AUDIT 1111 · Lesebestätigungen du Team-Chat", () => {
  it("A8 une ligne sans date (ou date illisible) : ni « Invalid Date » ni « 01.01.1970 », le groupe reste", async () => {
    const { default: TN } = await vi.importActual("../ProfilTeamNachweise.jsx");
    const React = await vi.importActual("react");
    const zeile = (bestaetigt) => renderToStaticMarkup(React.createElement(TN, { anfang: [{ nachricht_id: "n0", gruppe: "Halle 3", text: "Schranke", bestaetigt }] }));
    for (const b of [null, undefined, "", "kaputt"]) {
      const h = zeile(b);
      expect(h, String(b)).not.toMatch(/Invalid Date|1970|bestätigt am/);
      expect(h).toContain("Halle 3");
      expect(h).toContain("✓ bestätigt");
    }
    expect(zeile("2026-11-06T15:00:00Z")).toContain("Halle 3 · bestätigt am 06.11.2026, 16:00");
  });
});
