// ============================================================
//  TAGESBERICHT · A-ersatz (fiche TB.2 FICHE 1, 25.11.2026) — « Mein Tagesbericht » REMPLACE le Bericht an die
//  Leitung, période Tag, pour le profil principal d'un compte bureau. MONDE INVENTÉ : rôles seulement, aucune personne.
//
//  Règle : ersatz = tagesberichtAn() && istHauptprofil(account, drole) && une affectation en vigueur ce jour-là
//  (décision TB.2 n° 1 : sans affectation, le Tag reste — aucune perte d'écriture).
//   ① AUS identique : clé absente / « aus » → BerichtFormular et BerichtBox rendus octet pour octet comme la base
//      (34f37f969b, reconstruite ligne pour ligne), et « ＋ Bericht » ouvre en `tag`
//   ③ AN + profil principal bureau + affectation → un seul choix « Wochenbericht », ouverture sur le lundi, hint + bouton
//   ④ refus · profil secondaire  ⑤ refus · compte non bureau  ⑥ refus · tagesberichtHaupt absent (montage hors coque)
//   ⑥bis refus · aucune affectation en vigueur (vide, échue, future, lecture en cours, lecture en échec)
//   ⑦ formulaire ouvert en `tag`, clé basculée pendant la frappe → la période reste `tag`, l'envoi part
//   ⑧ lisible : un ancien Bericht `tag` reste dans « Meine Berichte » avec « ☀ Tagesbericht »
//   ⑪ App.jsx : le patch docs/tagesbericht/AERSATZ-APP-PATCH.md se pose sur la ligne 6126 seule, après A10 et A12
//  Remplacement de lignes seulement : TodoEcke.jsx garde son nombre de lignes ; seules les lignes de la fiche changent.
// ============================================================
import { vorParcours } from "../../../__tests__/c2-parcours-1222/_komplemente.js";
import { describe, it, expect, vi, beforeEach, afterEach, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { ohneReiterEmoji, reiterKomplementListe } from "../../../__tests__/c2-reiter-emoji-1222/_komplemente.js";   // css:v2_reiter_ohne_emoji_1222 (P6b, choix (a) COORD2 22.12)

const D = vi.hoisted(() => ({ ko: null, lesen: null, gelesen: [], abfragen: [], cache: new Map(), offen: [] }));
vi.mock("../../koordination/hooks.js", async (orig) => ({ ...(await orig()), useKoordination: () => D.ko }));
// le dépôt du module : SA lecture (tagesbericht_lesen) est le double ; le reste est l'original
vi.mock("../../tagesbericht/repository.js", async (orig) => { const o = await orig(); return { ...o,
  tagesberichtRepository: { ...o.tagesberichtRepository, lesen: (a) => { D.gelesen.push(a); return D.lesen(a); } } }; });
// TanStack sans navigateur : une requête par clé, éteinte = aucun appel ; les promesses en vol sont gardées (D.offen)
vi.mock("@tanstack/react-query", async (orig) => ({ ...(await orig()), useQuery: (o) => {
  D.abfragen.push({ key: o.queryKey, enabled: o.enabled });
  if (!o.enabled) return { data: undefined, error: null, isLoading: false };
  const k = JSON.stringify(o.queryKey);
  let e = D.cache.get(k);
  if (!e) { e = { data: undefined, error: null }; D.cache.set(k, e); D.offen.push(Promise.resolve().then(o.queryFn).then((v) => { e.data = v; }, (f) => { e.error = f; })); }
  return { data: e.data, error: e.error, isLoading: e.data === undefined && !e.error };
} }));

const ROOT = process.cwd();
const lies = (...t) => fs.readFileSync(path.join(ROOT, ...t), "utf8");
const DATEI = path.join(ROOT, "src", "modules", "todo", "components", "TodoEcke.jsx");
const QUELLE = fs.readFileSync(DATEI, "utf8");
const ZEILEN = QUELLE.split("\n");

// Les lignes de la base (34f37f969b) que la fiche fait REMPLACER — mot pour mot. Rien d'autre ne change.
const AVANT = Object.freeze({
  "15": "import { useCallback, useMemo, useRef, useState } from \"react\"; import { secIkone } from \"../../gemeinsam/SecIkone.jsx\"; import BerichtKennzahlenBand, { BerichtKachelKontext } from \"./BerichtKennzahlenBand.jsx\"; import { berichtKennzahlenAn } from \"../../koordination/kachelKennzahlen.js\";   // GF-20 K23.13b (koordination:bericht_kennzahlen)",
  "90": "function BerichtBox({ drole, toast, akteur = \"\" }) {",
  "158": "          onClick={() => setF({ periode: \"tag\", datum: isoDay(new Date()), titel: \"\", text: \"\", baustelle: \"\", sid: \"\", anlagen: [] })}>＋ {tt(\"Bericht\")}</button>}",
  "161": "        <BerichtFormular f={f} patch={patch} onSenden={senden} onAbbrechen={() => setF(null)} toast={toast} />{kzAn && <BerichtKennzahlenBand drole={drole} onGemessen={kennzahlenGemessen} />}",
  "192": "export function BerichtFormular({ f, patch, onSenden, onAbbrechen, toast }) {",
  "236": "          <span className=\"lbl\">{tt(\"Zeitraum\")} *</span>",
  "237": "          <div className=\"seg2 no-print\">",
  "238": "            {BERICHT_PERIODEN.map((p) => (",
  "239": "              <button key={p} type=\"button\" className={f.periode === p ? \"on\" : \"\"}",
  "240": "                onClick={() => waehle(p)}>",
  "241": "                {p === \"tag\" ? \"☀ \" + tt(\"Tagesbericht\") : \"🗓 \" + tt(\"Wochenbericht\")}",
  "242": "              </button>",
  "243": "            ))}",
  "244": "          </div>",
  "245": "        </div>",
  "747": "export default function TodoEcke({ drole, kontoId, toast, week, lnState, mitarbeiter, data = null }) {   // GF-20 : `data` (semaines + Stammdaten) pour les chiffres de la tuile",
  "933": "      <BerichtKachelKontext.Provider value={{ week, lnState, mitarbeiter, data }}><BerichtBox drole={drole} toast={toast} akteur={kontoId || \"\"} /></BerichtKachelKontext.Provider>"
});
const BASIS_ZEILEN = ZEILEN.length;   // 974 lignes + la fin de fichier
const BASIS = ZEILEN.map((z, i) => (AVANT[i + 1] !== undefined ? AVANT[i + 1] : z)).join("\n");
// la copie de la base vit À CÔTÉ de l'original (ses imports sont relatifs), puis disparaît
const KOPIE = path.join(path.dirname(DATEI), `.tb-ersatz-basis-${process.pid}-${Math.random().toString(36).slice(2, 8)}.jsx`);
fs.writeFileSync(KOPIE, BASIS + "\nexport { BerichtBox as __BerichtBoxBasis };\n");
const weg = () => { try { fs.rmSync(KOPIE, { force: true }); } catch { /* déjà parti */ } };
afterAll(weg); process.once("exit", weg);

const HEUTE = new Date("2026-11-25T09:00:00Z");   // mercredi 25.11.2026, Berlin
const TAG = "2026-11-25", MONTAG = "2026-11-23";
const KARTE_AN = { "tagesbericht:modul": "an" };
const IN_KRAFT = { zuordnungen: [{ funktion_id: "f-tank", art: "haupt", gueltig_ab: "2026-01-01", gueltig_bis: null }] };
const ALT_TAG = { id: "b-alt", abteilung: "kraftstoff", autor: "konto-a", titel: "Lage (erfunden)", periode: "tag", datum: "2026-11-20", createdAt: "2026-11-20T15:00:00.000Z", status: "neu" };
const ALT_WOCHE = { id: "b-woche", abteilung: "kraftstoff", autor: "konto-a", titel: "Woche (erfunden)", periode: "woche", datum: "2026-11-16", createdAt: "2026-11-16T15:00:00.000Z", status: "neu" };
const neuesKo = () => ({ berichte: [ALT_TAG, ALT_WOCHE], todos: [], berichtSpeichern: vi.fn(async (x) => ({ id: "b-neu", ...x })), berichtAnlageEntfernen: vi.fn(async () => ({})) });

const gibt = (b) => () => Promise.resolve(b);
beforeEach(() => { D.ko = neuesKo(); D.gelesen.length = 0; D.abfragen.length = 0; D.cache.clear(); D.offen.length = 0; D.lesen = gibt(IN_KRAFT); vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(HEUTE); });
/** Les lectures en vol répondent (ou restent en vol : on n'attend pas plus de 2 s réelles). */
const antworten = () => Promise.race([Promise.allSettled(D.offen), new Promise((r) => setTimeout(r, 2000))]);
afterEach(() => { vi.useRealTimers(); });

// ------------------------------------------------------------------------------------------------
describe("remplacement de lignes seulement", () => {
  it("TodoEcke.jsx garde son nombre de lignes ; les lignes changées sont celles de la fiche, et elles ont changé", () => {
    expect(BASIS.split("\n").length).toBe(BASIS_ZEILEN);
    expect(ZEILEN.length).toBe(975);
    const geaendert = ZEILEN.map((z, i) => (z === BASIS.split("\n")[i] ? null : i + 1)).filter(Boolean);
    expect(geaendert).toEqual(Object.keys(AVANT).map(Number).filter((n) => ZEILEN[n - 1] !== AVANT[n]));
    expect(geaendert).toEqual([15, 90, 158, 161, 192, 237, 238, 244, 747, 933]);
  });

  it("le câblage : TodoEcke reçoit tagesberichtHaupt / onGoto (défauts : rien) et les passe par le contexte, BerichtBox reste monté tel quel", () => {
    expect(ZEILEN[746]).toContain("tagesberichtHaupt = false, onGoto = null }) { const tbErsatz = useBerichtErsatz(tagesberichtHaupt, onGoto);");
    expect(ZEILEN[932]).toBe('      <BerichtKachelKontext.Provider value={{ week, lnState, mitarbeiter, data }}><BerichtErsatzKontext.Provider value={tbErsatz}><BerichtBox drole={drole} toast={toast} akteur={kontoId || ""} /></BerichtErsatzKontext.Provider></BerichtKachelKontext.Provider>');
    expect(ZEILEN[14]).toContain('import { tagesberichtAn, TAGESBERICHT_ANSICHT } from "../../tagesbericht/schalter.js";');
    // le dépôt, les hooks et la démo du module ne sont PAS embarqués par le coin todo : chargés à la demande, sous la clé
    expect(QUELLE).not.toMatch(/from "\.\.\/\.\.\/tagesbericht\/(repository|hooks|demo|logic|index)\.js"/);
    expect(ZEILEN[89]).toContain('import("../../tagesbericht/repository.js"), import("../../tagesbericht/logic.js")');
  });
});

// ① ------------------------------------------------------------------------------------------------
describe("① AUS identique (react-dom/server, la base reconstruite à côté)", async () => {
  const { createElement: h } = await import("react");
  const { renderToStaticMarkup } = await import("react-dom/server");
  const M = await import("../components/TodoEcke.jsx");
  const B = await import(/* @vite-ignore */ KOPIE);
  const { schalterLeserSetzen } = await import("../../../lib/schalterKarte.js");
  const { _readFromFuerBank, readFromKarte } = await import("../../../data/backendFlag.js");
  const { BERICHT_PERIODEN } = await import("../../koordination/logic.js");
  const karte = (k) => { schalterLeserSetzen(readFromKarte); _readFromFuerBank(k); };
  afterEach(() => { _readFromFuerBank(null); });
  const FORMEN = [{ periode: "tag", datum: TAG, titel: "", text: "" }, { periode: "woche", datum: MONTAG, titel: "T", text: "x" },
    { periode: "woche", datum: TAG, titel: "", text: "", anlagen: [{ dateiId: "d1", dateiName: "a.pdf" }] }];
  const formular = (X, f, extra = {}) => renderToStaticMarkup(h(X.BerichtFormular, { f, patch: () => {}, onSenden: () => {}, onAbbrechen: () => {}, ...extra }));

  it.each([["clé absente", null], ["carte vide", {}], ["« aus »", { "tagesbericht:modul": "aus" }]])("%s : BerichtFormular = la base, octet pour octet", (_n, k) => {
    karte(k);
    for (const f of FORMEN) {
      const basis = formular(B, f);
      expect(formular(M, f)).toBe(basis);
      expect(formular(M, f, { perioden: BERICHT_PERIODEN, onGoto: null })).toBe(basis);
      expect(basis).toContain("☀ Tagesbericht");
      expect(basis).not.toContain("Mein Tagesbericht");
    }
  });

  it.each([["clé absente", null], ["« aus »", { "tagesbericht:modul": "aus" }], ["AN sans contexte (montage hors coque)", KARTE_AN]])("%s : BerichtBox = la base, octet pour octet", (_n, k) => {
    karte(k);
    const p = { drole: "kraftstoff", toast: () => {}, akteur: "konto-a" };
    const basis = renderToStaticMarkup(h(B.__BerichtBoxBasis, p));
    expect(renderToStaticMarkup(h(M.BerichtBox, p))).toBe(basis);
    expect(renderToStaticMarkup(h(M.BerichtErsatzKontext.Provider, { value: { ersatz: false, onGoto: null } }, h(M.BerichtBox, p)))).toBe(basis);
    expect(basis).toContain("＋ Bericht");
    expect(basis).toContain("☀ Tagesbericht");
  });

  it("clé AUS : useBerichtErsatz ne lit rien (aucune requête) et rend « pas de remplacement »", () => {
    karte(null);
    let wert = null;
    const Sonde = () => { wert = M.useBerichtErsatz(true, () => {}); return null; };
    renderToStaticMarkup(h(Sonde));
    expect(wert).toEqual({ ersatz: false, onGoto: null });
    expect(D.abfragen).toEqual([{ key: ["tagesbericht", "bericht", "ich", TAG, TAG, "ersatz"], enabled: false }]);
    expect(D.gelesen).toEqual([]);
    // la clé de cache vit sous ["tagesbericht", "bericht"] : chaque écriture du module (tagesberichtNeuLaden) la relit
    expect(M.ersatzSchluessel(TAG).slice(0, 2)).toEqual(["tagesbericht", "bericht"]);
  });
});

// ② ------------------------------------------------------------------------------------------------
describe("③–⑧ comportement (miniHooks, sans navigateur)", async () => {
  vi.resetModules();
  const { miniReact, rendern, text, zuruecksetzen } = await import("../../anforderungen/__tests__/miniHooks.js");
  // le moteur lit useContext(c) = c._currentValue : le fournisseur de ce banc le pose au rendu de ses enfants
  vi.doMock("react", async () => {
    const m = miniReact(await vi.importActual("react"));
    const createContext = (vorgabe) => { const c = { _currentValue: vorgabe }; c.Provider = function KontextGeber({ value, children }) { c._currentValue = value; return children; }; return c; };
    return { ...m, createContext, default: { ...m.default, createContext } };
  });
  const R = await import("react");
  const M = await import("../components/TodoEcke.jsx");
  const B = await import(/* @vite-ignore */ KOPIE);
  const { schalterLeserSetzen } = await import("../../../lib/schalterKarte.js");
  const { _readFromFuerBank, readFromKarte } = await import("../../../data/backendFlag.js");
  const { istHauptprofil } = await import("../../tagesbericht/schalter.js");
  // chargés à la demande par TodoEcke : déjà transformés ici, la première lecture ne mesure pas le transformateur
  await import("../../tagesbericht/repository.js"); await import("../../tagesbericht/logic.js");
  const karte = (k) => { schalterLeserSetzen(readFromKarte); _readFromFuerBank(k); };
  afterEach(() => { _readFromFuerBank(null); });
  const K = M.BerichtErsatzKontext || {};   // absent avant la pose : les cas rougissent un à un, la collecte tient
  const VORGABE = K._currentValue;
  beforeEach(() => { zuruecksetzen(); K._currentValue = VORGABE; });

  const alle = (b, pred) => { const r = []; const geh = (n) => { if (Array.isArray(n)) return n.forEach(geh); if (!n || typeof n !== "object") return; if (pred(n)) r.push(n); (n.kinder || []).forEach(geh); }; geh(b); return r; };
  const knoepfe = (b, wort) => alle(b, (n) => n.type === "button" && text(n).includes(wort));
  const knopf = (b, wort) => { const k = knoepfe(b, wort); expect(k.length, wort).toBeGreaterThan(0); return k[0]; };
  const datum = (b) => alle(b, (n) => n.type === "input" && n.props.type === "date")[0].props.value;
  // la forme RENDUE : React ne peint ni false, ni null, ni true — ils ne sont pas dans le DOM
  const form = (n) => (Array.isArray(n) ? n.flat(Infinity).filter((x) => x !== false && x !== null && x !== true && x !== undefined).map(form) : !n || typeof n !== "object" ? n
    : { t: String(n.type), p: Object.fromEntries(Object.entries(n.props || {}).filter(([k, v]) => k !== "children" && typeof v !== "function")), k: form(n.kinder || []) });
  const ruhe = async () => { for (let k = 0; k < 10; k++) await Promise.resolve(); };

  // la ligne 933 de TodoEcke, rejouée : la valeur de useBerichtErsatz descend par le contexte vers BerichtBox tel quel
  const goto = vi.fn();
  function Ecke({ haupt }) {
    const tbErsatz = M.useBerichtErsatz(haupt, goto);
    return <M.BerichtErsatzKontext.Provider value={tbErsatz}><M.BerichtBox drole="kraftstoff" toast={() => {}} akteur="konto-a" /></M.BerichtErsatzKontext.Provider>;
  }
  const oeffnen = async (el) => { await rendern(el, R, 2); await antworten(); knopf(await rendern(el, R, 2), "Bericht").props.onClick(); return rendern(el, R, 2); };
  const zweiPerioden = (b) => {
    expect(knoepfe(b, "☀ Tagesbericht").length).toBe(1);
    expect(knoepfe(b, "🗓 Wochenbericht").length).toBe(1);
    expect(text(b)).not.toContain("Mein Tagesbericht");
  };

  it("① AUS : « ＋ Bericht » ouvre en `tag` sur aujourd'hui — le formulaire ouvert = celui de la base", async () => {
    karte(null);
    const neu = await oeffnen(<Ecke haupt />);
    zweiPerioden(neu);
    expect(knopf(neu, "☀ Tagesbericht").props.className).toBe("on");
    expect(datum(neu)).toBe(TAG);
    zuruecksetzen();
    const basis = await oeffnen(<B.__BerichtBoxBasis drole="kraftstoff" toast={() => {}} akteur="konto-a" />);
    expect(JSON.stringify(form(neu))).toBe(JSON.stringify(form(basis)));
  });

  it("③ AN + profil principal bureau + affectation en vigueur : un seul choix « Wochenbericht », lundi, hint + bouton", async () => {
    karte(KARTE_AN);
    D.lesen = gibt(IN_KRAFT);
    const konto = { role: "disposition", drole: "kraftstoff", droles: ["kraftstoff", "material"] };
    const b = await oeffnen(<Ecke haupt={istHauptprofil(konto, "kraftstoff")} />);
    expect(D.gelesen).toEqual([{ profil: null, von: TAG, bis: TAG }]);   // SON rapport, ce jour-là, une fois
    expect(knoepfe(b, "Tagesbericht").filter((n) => text(n).includes("☀")).length).toBe(0);
    expect(alle(b, (n) => n.props && n.props.className === "seg2 no-print").length).toBe(0);   // une seule période : pas de seg2
    const zeitraum = alle(b, (n) => n.type === "div" && (n.kinder || []).some((k) => k && k.type === "span" && k.props.className === "lbl" && text(k).startsWith("Zeitraum")))[0];
    expect(alle(zeitraum, (n) => n.type === "span" && /^kf-chip /.test(n.props.className || "") && text(n) === "🗓 Wochenbericht").length).toBe(1);   // la puce seule
    expect(knoepfe(zeitraum, "Wochenbericht").length).toBe(0);
    expect(datum(b)).toBe(MONTAG);
    expect(text(b)).toContain("Deinen Tagesbericht schreibst du jetzt in „Mein Tagesbericht“.");
    const zu = knopf(b, "Zu „Mein Tagesbericht“");
    expect(zu.props.type).toBe("button");
    zu.props.onClick();
    expect(goto).toHaveBeenLastCalledWith("tagesbericht");
  });

  it("③ une affectation de vertretung en vigueur compte aussi", async () => {
    karte(KARTE_AN);
    D.lesen = gibt({ zuordnungen: [{ funktion_id: "f-ln", art: "vertretung", gueltig_ab: "2026-11-01", gueltig_bis: "2026-11-30" }] });
    const b = await oeffnen(<Ecke haupt />);
    expect(datum(b)).toBe(MONTAG);
    expect(knoepfe(b, "☀ Tagesbericht").length).toBe(0);
  });

  it("④ refus · profil secondaire du même compte : les deux périodes (pas de remplacement sans remplaçant)", async () => {
    karte(KARTE_AN);
    D.lesen = gibt(IN_KRAFT);
    const konto = { role: "disposition", drole: "kraftstoff", droles: ["kraftstoff", "material"] };
    expect(istHauptprofil(konto, "material")).toBe(false);
    const b = await oeffnen(<Ecke haupt={istHauptprofil(konto, "material")} />);
    zweiPerioden(b);
    expect(datum(b)).toBe(TAG);
    expect(D.gelesen).toEqual([]);                                    // aucune lecture
    expect(D.abfragen.every((a) => a.enabled === false)).toBe(true);
  });

  it("⑤ refus · compte non bureau (role ≠ disposition) : les deux périodes", async () => {
    karte(KARTE_AN);
    D.lesen = gibt(IN_KRAFT);
    const konto = { role: "mitarbeiter", drole: "kraftstoff" };
    expect(istHauptprofil(konto, "kraftstoff")).toBe(false);
    zweiPerioden(await oeffnen(<Ecke haupt={istHauptprofil(konto, "kraftstoff")} />));
  });

  it("⑥ refus · clé AN mais tagesberichtHaupt absent (montage hors coque) : les deux périodes", async () => {
    karte(KARTE_AN);
    D.lesen = gibt(IN_KRAFT);
    zweiPerioden(await oeffnen(<Ecke />));
    zuruecksetzen(); K._currentValue = VORGABE;
    // BerichtBox sans contexte ni props : le défaut, aucun remplacement
    zweiPerioden(await oeffnen(<M.BerichtBox drole="kraftstoff" toast={() => {}} akteur="konto-a" />));
  });

  it.each([
    ["aucune affectation", { zuordnungen: [] }],
    ["affectation échue hier", { zuordnungen: [{ funktion_id: "f", art: "haupt", gueltig_ab: "2026-01-01", gueltig_bis: "2026-11-24" }] }],
    ["affectation qui commence demain", { zuordnungen: [{ funktion_id: "f", art: "haupt", gueltig_ab: "2026-11-26", gueltig_bis: null }] }],
    ["lecture en cours", "laeuft"],
  ])("⑥bis refus · %s (décision TB.2 n° 1) : le Tag reste", async (_n, bericht) => {
    karte(KARTE_AN);
    D.lesen = bericht === "laeuft" ? () => new Promise(() => {}) : gibt(bericht);
    zweiPerioden(await oeffnen(<Ecke haupt />));
  });

  it.each([["refus du serveur", () => gibt({ fehler: "Tagesbericht konnte nicht geladen werden.", code: "42501" })],
    ["réseau tombé", () => () => Promise.reject(new Error("Keine Verbindung"))]])("⑥bis refus · lecture en échec (%s) : le Tag reste", async (_n, f) => {
    karte(KARTE_AN);
    D.lesen = f();
    zweiPerioden(await oeffnen(<Ecke haupt />));
    expect(D.gelesen.length).toBe(1);
  });

  it("⑦ formulaire ouvert en `tag`, clé basculée pendant la frappe : la période reste `tag`, l'envoi part", async () => {
    karte(null);
    const el = <Ecke haupt />;
    let b = await oeffnen(el);
    knopf(b, "☀ Tagesbericht");
    alle(b, (n) => n.type === "input" && n.props.placeholder && n.props.placeholder.includes("Lage des Tages"))[0].props.onChange({ target: { value: "Lage (erfunden)" } });
    karte(KARTE_AN);
    D.lesen = gibt(IN_KRAFT);
    await rendern(el, R, 2); await antworten(); b = await rendern(el, R, 2);
    expect(D.gelesen.length).toBe(1);                                 // la clé est bien prise : SON jour est lu
    zweiPerioden(b);                                                  // rien de retiré sous les doigts
    expect(knopf(b, "☀ Tagesbericht").props.className).toBe("on");
    expect(datum(b)).toBe(TAG);
    knopf(b, "Senden").props.onClick();
    await ruhe();
    expect(D.ko.berichtSpeichern).toHaveBeenCalledTimes(1);
    expect(D.ko.berichtSpeichern.mock.calls[0][0]).toMatchObject({ abteilung: "kraftstoff", periode: "tag", datum: TAG, titel: "Lage (erfunden)" });
    // le formulaire suivant, lui, s'ouvre en semaine
    b = await rendern(el, R, 2);
    knopf(b, "Bericht").props.onClick();
    b = await rendern(el, R, 2);
    expect(datum(b)).toBe(MONTAG);
    expect(knoepfe(b, "☀ Tagesbericht").length).toBe(0);
  });

  it("⑦ sous le remplacement, le formulaire en semaine part en semaine, au lundi", async () => {
    karte(KARTE_AN);
    D.lesen = gibt(IN_KRAFT);
    const el = <Ecke haupt />;
    const b = await oeffnen(el);
    alle(b, (n) => n.type === "input" && n.props.placeholder && n.props.placeholder.includes("Lage der Woche"))[0].props.onChange({ target: { value: "Woche (erfunden)" } });
    knopf(await rendern(el, R, 2), "Senden").props.onClick();
    await ruhe();
    expect(D.ko.berichtSpeichern.mock.calls[0][0]).toMatchObject({ periode: "woche", datum: MONTAG });
  });

  it("⑧ lisible : sous le remplacement, l'ancien Bericht `tag` reste dans « Meine Berichte », avec « ☀ Tagesbericht »", async () => {
    karte(KARTE_AN);
    D.lesen = gibt(IN_KRAFT);
    const el = <Ecke haupt />;
    await rendern(el, R, 2); await antworten();
    const b = await rendern(el, R, 2);
    knopf(b, "Bericht");
    const liste = alle(b, (n) => n.props && n.props["data-testid"] === "meine-berichte")[0];
    expect(text(liste)).toContain("Lage (erfunden)");
    expect(text(liste)).toContain("☀ Tagesbericht");
    expect(text(liste)).toContain("🗓 Wochenbericht");
  });
});

// ⑪ ------------------------------------------------------------------------------------------------
describe("⑪ App.jsx : la ligne 6126, posée APRÈS A10 et A12, et rien d'autre", () => {
  const APP = ohneReiterEmoji(vorParcours("src/legacy/App.jsx", lies("src", "legacy", "App.jsx")), "src/legacy/App.jsx");   // css:v2_reiter_ohne_emoji_1222 : ses compléments nommés défaits d'abord (liste fermée)
  const Z = APP.split("\n");
  const bloecke = (md) => {
    const out = [];
    const re = /## Ligne (\d+)\n[\s\S]*?#### avant\n\n~~~~text\n([\s\S]*?)\n~~~~\n\n#### après\n\n~~~~text\n([\s\S]*?)\n~~~~/g;
    for (const m of md.matchAll(re)) out.push({ n: Number(m[1]), vorher: m[2], nachher: m[3] });
    return out;
  };
  const A10 = bloecke(lies("docs", "tagesbericht", "A10-APP-PATCH.md").split("# Seconde pièce")[0]);
  const A12 = bloecke(lies("docs", "tagesbericht", "A12-APP-PATCH.md").split("# Seconde pièce")[0]);
  const ERSATZ = bloecke(lies("docs", "tagesbericht", "AERSATZ-APP-PATCH.md"));
  const C = bloecke(lies("docs", "tagesbericht", "C-APP-PATCH.md"));   // 4e couche (jeton M8, 26.11) : App.jsx l.6127 seule, sur l'« après » d'A12
  const C2 = bloecke(lies("docs", "tagesbericht", "C2-APP-PATCH.md"));   // 5e couche (jeton M8, m3/tb-app2) : l.200, 4524, 4577
  // 6e couche (jeton M8, m3/tb-app2) : SIGNALE, UN remplacement DANS la ligne 6127, sur l'« après » de C (deux extraits ```js)
  const SIG = (() => { const m = /```js\n([^\n]+)\n```[\s\S]*?```js\n([^\n]+)\n```/.exec(lies("docs", "tagesbericht", "SIGNALE-APP-PATCH.md")); return [{ n: 6127, vorher: C[0].nachher, nachher: C[0].nachher.replace(m[1], m[2]) }]; })(); const HER = (() => { const m = /```js\n([^\n]+)\n```[\s\S]*?```js\n([^\n]+)\n```/.exec(lies("docs", "tagesbericht", "HERKUNFT-APP-PATCH.md")); return [{ n: 6127, vorher: SIG[0].nachher, nachher: SIG[0].nachher.replace(m[1], m[2]) }]; })();   // M9 : 7e couche, sur SIGNALE ; HO : 8e couche (M9, HINTORANGE), un extrait par section « ## Ligne N », sur la ligne de la base (aucune couche ne la touche)
  const HO = (basis) => lies("docs", "tagesbericht", "HINTORANGE-APP-PATCH.md").split(/^(?=## Ligne \d+\n)/m).map((t) => /^## Ligne (\d+)\n[\s\S]*?```js\n([^\n]+)\n```[\s\S]*?```js\n([^\n]+)\n```/.exec(t)).filter(Boolean).map((m) => ({ n: Number(m[1]), vorher: basis[m[1] - 1], nachher: basis[m[1] - 1].replace(m[2], m[3]) })); const B6 = (basis) => lies("docs", "einsatzsteuerung", "B6BIS-APP-PATCH.md").split(/^(?=## Ligne \d+\n)/m).map((t) => /^## Ligne (\d+)\n[\s\S]*?```js\n([^\n]+)\n```[\s\S]*?```js\n([^\n]+)\n```/.exec(t)).filter(Boolean).map((m) => ({ n: Number(m[1]), vorher: basis[m[1] - 1], nachher: basis[m[1] - 1].replace(m[2], m[3]) }));   /* M9 B6bis-2 (30.11) : 9e couche (B6BIS, docs/einsatzsteuerung), un extrait par section « ## Ligne N », sur la ligne de la base */ const L1P = (basis) => lies("docs", "tagesbericht", "L1PLAN-APP-PATCH.md").split(/^(?=## Ligne \d+\n)/m).map((t) => /^## Ligne (\d+)\n[\s\S]*?```js\n([^\n]+)\n```[\s\S]*?```js\n([^\n]+)\n```/.exec(t)).filter(Boolean).map((m) => ({ n: Number(m[1]), vorher: basis[m[1] - 1], nachher: basis[m[1] - 1].replace(m[2], m[3]) }));   /* L1 (30.11) : 10e couche, L1PLAN, même forme que HO (l.413, 8882, 8908, 21582), après B6BIS */ const A1P = (basis) => lies("docs", "tagesbericht", "AUDITA1-APP-PATCH.md").split(/^(?=## Ligne \d+\n)/m).map((t) => /^## Ligne (\d+)\n[\s\S]*?```js\n([^\n]+)\n```[\s\S]*?```js\n([^\n]+)\n```/.exec(t)).filter(Boolean).map((m) => ({ n: Number(m[1]), vorher: basis[m[1] - 1], nachher: basis[m[1] - 1].replace(m[2], m[3]) }));   /* vague 3 F2 (30.11) : 12e couche, F2FLOTTE (l.7746, 7754), même forme que HO, après AUDITA1 */ const F2F = (basis) => lies("docs", "tagesbericht", "F2FLOTTE-APP-PATCH.md").split(/^(?=## Ligne \d+\n)/m).map((t) => /^## Ligne (\d+)\n[\s\S]*?```js\n([^\n]+)\n```[\s\S]*?```js\n([^\n]+)\n```/.exec(t)).filter(Boolean).map((m) => ({ n: Number(m[1]), vorher: basis[m[1] - 1], nachher: basis[m[1] - 1].replace(m[2], m[3]) }));   /* AUDIT A1 (30.11) : 11e couche, AUDITA1 (l.332, 20067), même forme que HO, après L1PLAN */ const posen = (zeilen, B) => zeilen.map((z, i) => { const b = B.find((x) => x.n === i + 1); if (!b) return z; if (z === b.vorher) return b.nachher; return z; }); const KO = (basis) => lies("docs", "tagesbericht", "KRANKOFFEN-APP-PATCH.md").split(/^(?=## Ligne \d+\n)/m).map((t) => /^## Ligne (\d+)\n[\s\S]*?```js\n([^\n]+)\n```[\s\S]*?```js\n([^\n]+)\n```/.exec(t)).filter(Boolean).map((m) => ({ n: Number(m[1]), vorher: basis[m[1] - 1], nachher: basis[m[1] - 1].replace(m[2], m[3]) })); const G2M = (basis) => lies("docs", "tagesbericht", "G2MSGS-APP-PATCH.md").split(/^(?=## Ligne \d+\n)/m).map((t) => /^## Ligne (\d+)\n[\s\S]*?```js\n([^\n]+)\n```[\s\S]*?```js\n([^\n]+)\n```/.exec(t)).filter(Boolean).map((m) => ({ n: Number(m[1]), vorher: basis[m[1] - 1], nachher: basis[m[1] - 1].replace(m[2], m[3]) })); const GS2 = (basis) => lies("docs", "tagesbericht", "GESPRAECH2-APP-PATCH.md").split(/^(?=## Ligne \d+\n)/m).map((t) => /^## Ligne (\d+)\n[\s\S]*?```js\n([^\n]+)\n```[\s\S]*?```js\n([^\n]+)\n```/.exec(t)).filter(Boolean).map((m) => ({ n: Number(m[1]), vorher: basis[m[1] - 1], nachher: basis[m[1] - 1].replace(m[2], m[3]) }));   /* vague 4 G2 (30.11) : G2MSGS (l.1965), même forme que KO */ const MB = (basis) => lies("docs", "tagesbericht", "MOBILB-APP-PATCH.md").split(/^(?=## Ligne \d+\n)/m).map((t) => /^## Ligne (\d+)\n[\s\S]*?```js\n([^\n]+)\n```[\s\S]*?```js\n([^\n]+)\n```/.exec(t)).filter(Boolean).map((m) => ({ n: Number(m[1]), vorher: basis[m[1] - 1], nachher: basis[m[1] - 1].replace(m[2], m[3]) })); const MZ = (basis) => lies("docs", "tagesbericht", "MEINZWILLING-APP-PATCH.md").split(/^(?=## Ligne \d+\n)/m).map((t) => /^## Ligne (\d+)\n[\s\S]*?```js\n([^\n]+)\n```[\s\S]*?```js\n([^\n]+)\n```/.exec(t)).filter(Boolean).map((m) => ({ n: Number(m[1]), vorher: basis[m[1] - 1], nachher: basis[m[1] - 1].replace(m[2], m[3]) }));   // M40-R17 (05.12) : + MEINZWILLING (MEINZWILLING-APP-PATCH.md, l.719 et l.6129)   /* MOBIL-B (30.11) : MOBILB (l.110, 3154, 15314, 15690, 17001, 17588, 17626, 22062), même forme que G2M */   /* M9 (30.11) : 11e couche, KRANKOFFEN, même forme que L1P (l.404, 10845), après L1PLAN */   // M9 C24-2 (30.11) : + GESPRAECH2 (GESPRAECH2-APP-PATCH.md, l.403 et l.13540) (hier : jusqu'à G2MSGS)
  const RN = (basis) => lies("docs", "tagesbericht", "RECHNUNGNR-APP-PATCH.md").split(/^(?=## Ligne \d+\n)/m).map((t) => /^## Ligne (\d+)\n[\s\S]*?```js\n([^\n]+)\n```[\s\S]*?```js\n([^\n]+)\n```/.exec(t)).filter(Boolean).map((m) => ({ n: Number(m[1]), vorher: basis[m[1] - 1], nachher: basis[m[1] - 1].replace(m[2], m[3]) }));   // M10-L (06.12, mission 21 pt 4) : + RECHNUNGNR (RECHNUNGNR-APP-PATCH.md, l.17071, 17347, 17353), même forme que MZ
  const ZX = (doc) => (basis) => lies("docs", "tagesbericht", doc).split(/^(?=## Ligne \d+\n)/m).map((t) => /^## Ligne (\d+)\n[\s\S]*?```js\n([^\n]+)\n```[\s\S]*?```js\n([^\n]+)\n```/.exec(t)).filter(Boolean).map((m) => ({ n: Number(m[1]), vorher: basis[m[1] - 1], nachher: basis[m[1] - 1].replace(m[2], m[3]) }));   // Z1 (13.12) : Z1MODULBAND (étape 5, l.80, 5683) puis Z1LUECKEN (étapes 6 et 7, l.225, 5697, 6130), lignes disjointes
  const ZST = ZX("ZWSTEUERUNG-APP-PATCH.md"), ZMB = ZX("Z1MODULBAND-APP-PATCH.md"), ZL = ZX("Z1LUECKEN-APP-PATCH.md"), ZR7 = ZX("Z1R7-APP-PATCH.md"), ZAU = ZX("Z1AUDIT-APP-PATCH.md"), ZMC = ZX("Z1MACHAT-APP-PATCH.md"), ZKT = ZX("Z1KLARTEXT-APP-PATCH.md"), ZAM = ZX("Z1ANTRAGMODAL-APP-PATCH.md"), N2E = ZX("N2ECRANS-APP-PATCH.md"), F5B = ZX("F5B-APP-PATCH.md"), Q10 = ZX("Q10A11Y-APP-PATCH.md"), Z202 = ZX("Z1L202-APP-PATCH.md"), Z1W = ZX("Z1WIRKUNG-APP-PATCH.md"), V394 = ZX("V394-APP-PATCH.md"), VSP = ZX("VORSPEICHERN-APP-PATCH.md"), ENT = ZX("ENTLASTEN-APP-PATCH.md"), WPL = ZX("WOCHENPLAN1215-APP-PATCH.md");   // Z1 lot N2 écrans (13.12) : l.738, 13912   // Z1 raccordement 7 (13.12) : l.266, 10947, 13596, 19961, après Z1LUECKEN

  it("un seul remplacement, ligne 6126 ; l'« avant » est la ligne d'App.jsx mot pour mot (ou l'« après » déjà posé)", () => {
    expect(ERSATZ.map((b) => b.n)).toEqual([6126]);
    const [b] = ERSATZ;
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    expect(Z[6125] === b.vorher || Z[6125] === b.nachher).toBe(true);
    expect(b.vorher).toBe('        {view==="todos"&&<TodoEcke drole={drole} kontoId={emLow(props.account?.email)||null} toast={props.toast}');
    expect(b.nachher).toBe(b.vorher + " tagesberichtHaupt={tagesberichtHauptprofil(props.account,drole)} onGoto={go}");
    expect(b.vorher.includes("\n") || b.nachher.includes("\n")).toBe(false);
  });

  it("posé sur une copie en mémoire après A10 puis A12 : 22520 lignes, seule 6126 change, l'alias vient de la ligne 717 d'A10", () => {
    expect(A10.map((b) => b.n)).toEqual([717, 4037, 4041, 6127]);
    expect(A12.map((b) => b.n)).toEqual([717, 4037, 6127]);
    expect(A10.concat(A12).some((b) => b.n === 6126)).toBe(false);
    const basisZ = Z.map((z, i) => (i === 6125 && z === ERSATZ[0].nachher ? ERSATZ[0].vorher : i === 6126 && (z === C[0].nachher || z === SIG[0].nachher || z === HER[0].nachher) ? C[0].vorher : z));   // déjà posé (AERSATZ, C, SIGNALE) : on repart d'avant
    const nachA10 = posen(basisZ, A10);
    const nachA12 = posen(nachA10, A12);
    for (const b of A12) expect(nachA12[b.n - 1], `A12 ligne ${b.n}`).toBe(b.nachher);
    const fertig = posen(nachA12, ERSATZ);
    expect(fertig.length).toBe(Z.length);
    const diff = fertig.map((z, i) => (z === nachA12[i] ? null : i + 1)).filter(Boolean);
    expect(diff).toEqual([6126]);
    expect(fertig[6125]).toBe(ERSATZ[0].nachher);
    expect(fertig[716]).toContain("istHauptprofil as tagesberichtHauptprofil");
    // le reste de la ligne du coin todo : la ligne 6127 d'A10/A12 ferme la balise, intacte
    expect(fertig[6126]).toBe(A12.find((b) => b.n === 6127).nachher);
    const g = fertig.join("\n");
    // les épingles des autres bancs (agenten-jede-abteilung-meldet / -ziele, d5-menue-kette, A10)
    expect(g).toMatch(/\{view==="todos"&&<TodoEcke drole=\{drole\}/);
    expect(g).toContain("week={week} lnState={props.lnState} mitarbeiter={data.stammdaten.mitarbeiter}/>}");
    expect(g).toMatch(/const TodoEcke=faul\(\(\)=>import\("\.\.\/modules\/todo\/components\/TodoEcke\.jsx"\)\);/);
    // `go` est la porte de la coque (elle refuse une vue hors menu), déclarée avant le rendu
    expect(g.split("\n").findIndex((z) => z.startsWith("  const go=(v,ziel)=>{if(rechtNochDa()&&allow.includes(v))"))).toBeLessThan(6125);
  });

  it("l'« après » se joue : il passe à TodoEcke le profil principal (istHauptprofil d'A3) et la porte `go`", async () => {
    const { istHauptprofil } = await import("../../tagesbericht/schalter.js");
    const attr = /tagesberichtHaupt=\{([^}]*\))\} onGoto=\{(\w+)\}$/.exec(ERSATZ[0].nachher);
    expect(attr).not.toBeNull();
    const haupt = new Function("tagesberichtHauptprofil", "props", "drole", `return (${attr[1]});`);
    const konto = { role: "disposition", drole: "kraftstoff", droles: ["kraftstoff", "material"] };
    expect(haupt(istHauptprofil, { account: konto }, "kraftstoff")).toBe(true);
    expect(haupt(istHauptprofil, { account: konto }, "material")).toBe(false);
    expect(haupt(istHauptprofil, { account: { ...konto, role: "mitarbeiter" } }, "kraftstoff")).toBe(false);
    expect(haupt(istHauptprofil, { account: null }, "kraftstoff")).toBe(false);
    expect(attr[2]).toBe("go");
  });

  // A-ersatz posé (25.11.2026, AX, jeton M8.ctrl) : l'aide _patchStand.js porte la troisième couche ; App.jsx est
  // « offen » (l'« avant » à 6126, rien d'autre de posé) ou « gesetzt » (base + A10 + A12 + AERSATZ, l'« après » à 6126)
  it("l'état d'App.jsx (aide _patchStand.js) : « offen » = l'« avant » à 6126, « gesetzt » = l'« après » — jamais A10 + A12 sans la ligne", async () => {
    const { patchStand } = await import("../../tagesbericht/__tests__/_patchStand.js");
    const S = patchStand();
    expect(S.fehler, `état « ${S.zustand} »`).toEqual([]);
    expect(["offen", "gesetzt"]).toContain(S.zustand);
    const app = S.dateien.app;
    expect(app.aersatz.map((b) => b.n)).toEqual([6126]);
    expect(app.aersatz[0].nachher).toBe(ERSATZ[0].nachher);
    expect(app.basisZeilen[6125]).toBe(ERSATZ[0].vorher);
    expect(Z[6125]).toBe(S.zustand === "gesetzt" ? ERSATZ[0].nachher : ERSATZ[0].vorher);
    // Z2 (23.12) : + ZWSTEUERUNG (l.225, 6130), posée sur l'« après » de Z1LUECKEN
    const vorZst = S.zustand === "gesetzt" ? posen(posen(posen(posen(posen(posen(posen(posen(posen(posen(posen(posen(posen(posen(posen(posen(posen(posen(posen(posen(posen(posen(posen(posen(posen(posen(posen(posen(posen(posen(posen(posen(posen(posen(app.basisZeilen, A10), A12), ERSATZ), C), C2), SIG), HER), HO(app.basisZeilen)), B6(app.basisZeilen)), L1P(app.basisZeilen)), A1P(app.basisZeilen)), F2F(app.basisZeilen)), KO(app.basisZeilen)), G2M(app.basisZeilen)), GS2(app.basisZeilen)), MB(app.basisZeilen)), MZ(app.basisZeilen)), RN(app.basisZeilen)), ZMB(app.basisZeilen)), ZL(app.basisZeilen)), ZR7(app.basisZeilen)), ZAU(app.basisZeilen)), ZMC(app.basisZeilen)), ZKT(app.basisZeilen)), ZAM(app.basisZeilen)), N2E(app.basisZeilen)), F5B(app.basisZeilen)), Q10(app.basisZeilen)), Z202(app.basisZeilen)), Z1W(app.basisZeilen)), V394(app.basisZeilen)), VSP(app.basisZeilen)), ENT(app.basisZeilen)), WPL(app.basisZeilen)) : null;
    if (S.zustand === "gesetzt") expect(posen(vorZst, ZST(vorZst)).join("\n") === APP, "App.jsx = base + A10 + A12 + AERSATZ + C + C2 + SIGNALE + HERKUNFT + HINTORANGE + B6BIS + L1PLAN + AUDITA1 + F2FLOTTE + KRANKOFFEN + G2MSGS + GESPRAECH2 + MOBILB + MEINZWILLING + RECHNUNGNR + Z1MODULBAND + Z1LUECKEN + Z1R7 + Z1AUDIT + Z1MACHAT + Z1KLARTEXT + Z1ANTRAGMODAL + N2ECRANS + F5B + Q10A11Y + Z1L202").toBe(true);   // M9 B6bis-2 (30.11) : + B6BIS (docs/einsatzsteuerung/B6BIS-APP-PATCH.md, l.74 et l.13024) (hier : jusqu'à HINTORANGE) ; L1 (30.11) : + L1PLAN   // M9 C24-2 (30.11) : + GESPRAECH2 (GESPRAECH2-APP-PATCH.md, l.403 et l.13540) (hier : jusqu'à G2MSGS)
  });

});
