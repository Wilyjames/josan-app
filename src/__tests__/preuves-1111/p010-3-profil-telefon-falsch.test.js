// BANC (rouge sur la prod 145305cc56, vert avec le correctif) : « abc » / « 😀 » / 200 chiffres dans « Telefon » (Profil du Mitarbeiter) — le numéro est effacé ou
// faussé dans les Stammdaten avec un « ✓ », ou le bouton ne fait rien — à verdir par la correction dans
// src/modules/ma-profil/ProfilMaquette.jsx (saveTel l.178, saveNotfall l.180-183).
//
// PARCOURS 010 (Mitarbeiter · profil, réglages), 11.11.2026. Joué dans l'app locale (build + monde PGlite,
// Playwright 390×844) : « abc » + Speichern → toast « Telefon aktualisiert — Stammdaten angepasst ✓ », le champ
// garde « abc », et la fiche de la Disposition n'a PLUS de téléphone (normTel("abc") = "") ; « 😀😀 » → rien ne
// part et rien ne se dit ; « 1111…(200) » → 200 chiffres enregistrés. Le même chemin (normTel) sert au contact
// d'urgence (saveNotfall).
// Attendu : une saisie NON VIDE qui ne donne pas un numéro plausible (E.164 : 6 à 15 chiffres) est refusée avec
// un avertissement en allemand et n'écrit rien ; vider le champ volontairement reste possible.
// Banc de COMPORTEMENT : on rend le Profil (crochets React minimaux, comme
// src/modules/ma-profil/__tests__/profil-maquette.test.jsx), on tape, on clique « Speichern ». DONNÉES INVENTÉES.
import { describe, it, expect, vi, beforeEach } from "vitest";

const spy = vi.hoisted(() => ({ ref: { value: "" } }));
const H = vi.hoisted(() => ({ vals: [], i: 0 }));
vi.mock("react", () => ({
  useState: (v) => { const k = H.i++; if (!(k in H.vals)) H.vals[k] = typeof v === "function" ? v() : v;
    return [H.vals[k], (x) => { H.vals[k] = typeof x === "function" ? x(H.vals[k]) : x; }]; },
  useRef: (init) => { const k = H.i++; if (!(k in H.vals)) H.vals[k] = { current: init === undefined || init === null ? spy.ref : init }; return H.vals[k]; },
  useEffect: () => {},
}));
vi.mock("@tanstack/react-query", async (orig) => ({ ...(await orig()), useQuery: () => ({ isLoading: false, data: [] }) }));
vi.mock("../../i18n.js", async (orig) => ({ ...(await orig()), tt: (s) => s }));
vi.mock("../../supabase.js", () => ({ supabase: { from: vi.fn(), auth: { updateUser: vi.fn() } } }));
vi.mock("../../lib/storage.js", async (orig) => ({ ...(await orig()), sGet: vi.fn(async () => null), sSet: vi.fn(), schreibFehlerText: (e) => String(e) }));
vi.mock("../../lib/files.js", () => ({ compressImage: vi.fn(), prepFile: vi.fn(), saveFile: vi.fn(), getFile: vi.fn(), dateiEntfernen: vi.fn(), downloadDataUrl: vi.fn() }));
vi.mock("../../lib/frage.js", () => ({ frage: vi.fn() }));
vi.mock("../../lib/eigene-unterweisungen.js", () => ({ eigeneUnterweisungen: vi.fn(async () => ({ ok: true, zeilen: [] })) }));
vi.mock("../../modules/lohn/meineAbrechnungen.js", async (orig) => ({ ...(await orig()), meineLohnabrechnungen: vi.fn(async () => []) }));
vi.mock("../../modules/notifications/push.js", () => ({ getPushStatus: vi.fn(async () => "inaktiv"), subscribeToPush: vi.fn(), unsubscribeFromPush: vi.fn() }));
vi.mock("../../modules/notifications/nichtStoeren.js", () => ({ nichtStoerenLesen: vi.fn(async () => ({})), nichtStoerenSetzen: vi.fn(), nichtStoerenToast: () => "" }));
vi.mock("../../modules/notifications/repository.js", () => ({ notificationsRepository: { meldungenVomTyp: vi.fn(async () => []) } }));
vi.mock("../../modules/fuhrpark/hooks.js", () => ({ useFuhrpark: () => ({ laedt: false, fehler: null, fahrzeuge: [] }) }));
vi.mock("../../modules/fuhrpark/logic.js", () => ({ meinFahrzeug: () => null, maTuevChip: () => null, maAdacText: () => "", meineFahrzeugProtokolle: () => [] }));
vi.mock("../../modules/fuhrpark/components/FahrzeugProtokollSheet.jsx", () => ({ default: () => null }));
vi.mock("../../modules/unterkunft/repository.js", () => ({ unterkunftRepository: { liste: vi.fn() }, UNTERKUNFT_QK: ["unterkunft"],
  unterkunftProblemMelden: vi.fn(), UNTERKUNFT_PROBLEM_EMPFAENGER: ["verwaltung"] }));
vi.mock("../../modules/fahrgemeinschaft/repository.js", () => ({
  fahrgemeinschaftenRepository: { liste: vi.fn() }, fgProblemRepository: { melden: vi.fn() }, FG_PROBLEM_EMPFAENGER: ["einsatzleiter"] }));
vi.mock("../../components/DateiVorschau.jsx", () => ({ default: () => null }));

const { default: ProfilFn } = await import("../../modules/ma-profil/ProfilMaquette.jsx");
const Profil = (p) => { H.i = 0; return ProfilFn(p); };
const ruhe = async () => { for (let i = 0; i < 8; i++) await Promise.resolve(); };

const ME = { id: "m-1", name: "Anna Muster", start: "Weg 1", tel: "491701234567", notfallName: "Bert Muster", notfallTel: "491609876543" };
const props = () => ({ me: ME, name: ME.name, data: { stammdaten: { mitarbeiter: [ME] } }, lohn: [], qualis: [], verf: {}, ui: {},
  toast: vi.fn(), setStammdaten: vi.fn(() => Promise.resolve()), setQualis: vi.fn(() => Promise.resolve()), setVerf: vi.fn(), setUi: vi.fn(), fotos: {} });
const alle = (el, f, out = []) => {
  if (!el || typeof el !== "object") return out;
  if (Array.isArray(el)) { el.forEach((x) => alle(x, f, out)); return out; }
  if (typeof el.type === "function" && el.type.name === "Kopf") { const r = el.type(el.props); if (f(r)) out.push(r); alle(r, f, out); return out; }
  if (el.props) { if (f(el)) out.push(el); alle(el.props.children, f, out); }
  return out;
};
const text = (e) => [].concat(e.props.children).flat(9).filter((x) => typeof x === "string").join("");
// Les « Speichern » du Profil dans l'ordre de l'écran : Startpunkt, Telefon, Nachweis, Geburtstag, Notfallkontakt.
const speichern = (tree, n) => alle(tree, (e) => e.type === "button" && /^Speichern$/.test(text(e)))[n];

/** Tape `wert` dans le champ, clique « Speichern » n°`n` ; rend ce que l'app a fait. */
async function tippen(wert, n) {
  const p = props();
  spy.ref.value = wert;
  speichern(Profil(p), n).props.onClick();
  await ruhe();
  const geschrieben = p.setStammdaten.mock.calls.map(([sd]) => sd.mitarbeiter.find((m) => m.id === "m-1"));
  const warnungen = p.toast.mock.calls.filter(([, art]) => art === "warn" || art === "err").map(([t]) => t);
  const ok = p.toast.mock.calls.filter(([, art]) => !art).map(([t]) => t);
  return { geschrieben, warnungen, ok };
}

beforeEach(() => { H.vals = []; H.i = 0; spy.ref.value = ""; });

describe("Parcours 010 · Profil · Telefon : une saisie fausse n'efface pas le numéro", () => {
  it("« abc » : rien n'est écrit, un avertissement dit pourquoi (aujourd'hui : téléphone effacé + « ✓ »)", async () => {
    const r = await tippen("abc", 1);
    expect(r.geschrieben, "aucune écriture des Stammdaten").toEqual([]);
    expect(r.ok.join(" "), "pas de « Telefon aktualisiert ✓ »").not.toMatch(/Telefon aktualisiert/);
    expect(r.warnungen.length, "un avertissement").toBeGreaterThan(0);
  });

  it("« 😀😀 » : le geste ne reste pas muet — un avertissement (aujourd'hui : ni écriture ni mot)", async () => {
    const r = await tippen("😀😀", 1);
    expect(r.geschrieben).toEqual([]);
    expect(r.warnungen.length, "le Mitarbeiter apprend que sa saisie n'est pas un numéro").toBeGreaterThan(0);
  });

  it("200 chiffres : refusé (E.164 : 15 chiffres au plus) — aujourd'hui enregistré tel quel", async () => {
    const r = await tippen("1".repeat(200), 1);
    expect(r.geschrieben).toEqual([]);
    expect(r.warnungen.length).toBeGreaterThan(0);
  });

  it("témoin vert : un vrai numéro s'enregistre, normalisé", async () => {
    const r = await tippen("0171 5550000", 1);
    expect(r.geschrieben.map((m) => m.tel)).toEqual(["491715550000"]);
    expect(r.warnungen).toEqual([]);
  });

  it("témoin vert : vider le champ volontairement reste possible", async () => {
    const r = await tippen("", 1);
    expect(r.geschrieben.map((m) => m.tel)).toEqual([""]);
  });

  it("contact d'urgence : « abc » n'efface pas son téléphone (même chemin normTel)", async () => {
    const r = await tippen("abc", 4);   // nfN et nfT lisent le même champ simulé : nom « abc », téléphone « abc »
    for (const m of r.geschrieben) expect(m.notfallTel, "le numéro d'urgence n'est pas effacé par une saisie fausse").toBe(ME.notfallTel);
    expect(r.warnungen.length).toBeGreaterThan(0);
  });
});
