// ============================================================
//  BESOIN I120b n° 03 (compte 2, 19.12.2026) — DOSSIER : konfliktAlternative et variantenVerlauf montés à l'écran A2
//  (audit 14-13, 14-18), lecture seule, clé concept:v2_audit_14_15_1219.
//   ① clé AUS : l'écran est identique à l'OCTET (empreintes sha256 de l'arbre rendu, calculées sur la tête AVANT le patch :
//      liste vide, dossier enregistré, après « Quellen neu prüfen ») ; clé AN sans le reste : même chose hors bloc
//   ② clé AN : chaque dossier ouvert montre « Version n » par option et « Konflikt: nicht gemessen » (le dossier stocké ne
//      porte pas ses opérations) ; aucun montant, aucun nom, rien d'écrit (aucun appel en plus)
//   ③ module pur : versions chaînées (« Version 2 (frühere Versionen unverändert) »), conflit + alternative quand la mesure
//      existe, « nicht gemessen » sinon, carte en panne → null
//   ④ règles : ni <select>, ni px (sauf 1px), ni « h », ni lookbehind, ni import de paie
//  Données inventées. Rejoué en UTC et Europe/Berlin.
// ============================================================
import fs from "node:fs";
import crypto from "node:crypto";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
// A8 (compte 3, rebase sur l'essai, 19.12) : sous le surveillant, la chaîne planung.js → sentinelle.js atteint la paie ; attrape PAR NOM,
// mêmes listes que anschluss/__tests__/gesamt-1218.test.js (noms tirés des importeurs hors paie, git grep à exclusions ; aucun fichier de paie ouvert).
vi.mock("../../../../../lib/lohnKontoProfile.js", () => ({ kontoProfile: (d) => [String(d == null ? "" : d)], istLohnRecht: () => false }));   // rechte.js:15, roles.js:1
vi.mock("../../../../../lib/lohnEntscheide1111.js", () => ({ lohnEntscheidAn: () => false, LOHN_ENTSCHEIDE_SCHALTER: "", lohnEntscheideQuelle: () => {} }));   // backendFlag.js:413, lnAbgleich.js:28, lnOptimierung.js:38, zeitbefund/*
vi.mock("../../../../../modules/lohn/lohnGruppeQuelle.js", () => ({ lohnGruppeQuelleSetzen: () => {} }));   // backendFlag.js:413
// lib/woche.js (einsatzsteuerung/wochePruefen.js:23 → lib/zwilling/machbarkeit.js:75) : attrappe NOMMÉE — les 51 noms importés
// de lib/woche.js par ses appelants non-paie (git grep, exclusions de paie) ; le fichier n'est pas ouvert. Chaque nom lève à l'appel
// (sauf une pose …Setzen/…Quelle avec des fonctions), vaut "" comme texte et une liste vide comme itérable. Aucune valeur de paie.
vi.mock("../../../../../lib/woche.js", () => { const A = (n) => { const f = function (...a) { if (/(Quelle|Setzen|setzen|Leser)$/.test(n) && a.every((x) => typeof x === "function" || x == null)) return undefined; throw new Error("banc : appel de paie refusé (src/lib/woche.js · " + n + ")"); }; f.toString = f.valueOf = () => ""; f[Symbol.iterator] = function* () {}; return f; };
  return Object.fromEntries(["DOPPELFUNKTIONEN_STANDARD", "EINGEBAUTE_CODES", "FUNKTIONEN", "FUNKTIONS_KATALOG", "MAT_STATUS", "NICHT_DURCHGEFUEHRT", "UNVOLLSTAENDIG_TEXT", "aktiveBaustellenNamen", "allEinsaetze", "auslastungStufe", "bestaetigungsTorLesen", "blockDays", "blockHatEinsatz", "buildAbsences", "buildICSWecker", "computeWeek", "effektiveZelle", "eigeneFunktionPruefen", "einsaetzeImZeitraum", "emptyBlock", "fingerprint", "funktionAnzeige", "funktionsCode", "funktionsKuerzel", "funktionsLabel", "geplanteSchicht", "gleicherFingerprint", "hinweisFuer", "isAbsent", "markenNormalisieren", "nextShifts", "niemandVorOrt", "normFeld", "normZeit", "packWeek", "problemSchichten", "ruheVerstoesse", "sakraOf", "schichtenVonQuelleSetzen", "schnappschuss", "setBestaetigungsTor", "setDurchfuehrung", "setEigeneFunktionen", "unpackWeek", "weekAuslastung", "weekEinsaetze", "weekEinsaetzeSichtbar", "weekIndexForDate", "zeileUnvollstaendig", "zusatzNormalisieren", "zusatzZusammenfassen"].map((n) => [n, A(n)])); });
vi.mock("../../../../../lib/lohn.js", () => { const A = (n) => { const f = function (...a) { if (/(Quelle|Setzen|setzen|Leser)$/.test(n) && a.every((x) => typeof x === "function" || x == null)) return undefined; throw new Error("banc : appel de paie refusé (src/lib/lohn.js · " + n + ")"); }; f.toString = f.valueOf = () => ""; f[Symbol.iterator] = function* () {}; return f; };
  return Object.fromEntries(["LNW_BIS_2400", "LNW_ZUSCHLAEGE_WIE_PAIE", "LOHNART_GRUNDLOHN", "MINDEST_PFLICHT_AB", "PAUSENREGEL", "RENTABILITAET_WIE_PAIE", "ZUSCHLAG_DEF", "ZUSCHLAG_TYP", "deutscheFeiertage", "einsatzAnzeigeTotal", "feiertageFuerJahr", "geldLinie", "gueltigAbVon", "isSakraEinsatz", "isSakraFn", "istEinsatz", "istTagVersatz", "kategorienLohn", "konstatOffen", "lohnMonatSperrtKosten", "lohnSchalterAn", "lohnStamm", "lohnVoll", "lohnartFuerRegel", "lohnartKollisionen", "maByName", "mitFestenLohnarten", "mitUezTagesVorlauf", "naechsteFreieLohnart", "netMinutes", "normSd", "pauseMinFor", "rateFor", "regelGiltAm", "satzHerkunft", "setAusfallBezahltZuschlaege", "setPausenregel", "statusWirkung", "vmaRegelAm", "vmaTagesSatz", "zuschlaegeFuer", "zuschlagPflicht", "zuschlagRegelnAm"].map((n) => [n, A(n)])); });
vi.mock("../../../../../lib/lohnEinstellungenWirkung.js", () => { const A = (n) => { const f = function (...a) { if (/(Quelle|Setzen|setzen|Leser)$/.test(n) && a.every((x) => typeof x === "function" || x == null)) return undefined; throw new Error("banc : appel de paie refusé (src/lib/lohnEinstellungenWirkung.js · " + n + ")"); }; f.toString = f.valueOf = () => ""; f[Symbol.iterator] = function* () {}; return f; };
  return Object.fromEntries(["lohnEinstellungWert"].map((n) => [n, A(n)])); });
vi.mock("../../../../lohn/nachweis.js", () => { const A = (n) => { const f = function (...a) { if (/(Quelle|Setzen|setzen|Leser)$/.test(n) && a.every((x) => typeof x === "function" || x == null)) return undefined; throw new Error("banc : appel de paie refusé (src/modules/lohn/nachweis.js · " + n + ")"); }; f.toString = f.valueOf = () => ""; f[Symbol.iterator] = function* () {}; return f; };
  return Object.fromEntries(["KATEGORIE_VORRANG", "arbeitsTageVon", "einTagEineKategorie", "istLeserFuer", "kategorienAusDaten", "kategorienVerlauf", "vmaRegel"].map((n) => [n, A(n)])); });
vi.mock("../../../../../lib/lohnMineurs.js", () => { const A = (n) => { const f = function (...a) { if (/(Quelle|Setzen|setzen|Leser)$/.test(n) && a.every((x) => typeof x === "function" || x == null)) return undefined; throw new Error("banc : appel de paie refusé (src/lib/lohnMineurs.js · " + n + ")"); }; f.toString = f.valueOf = () => ""; f[Symbol.iterator] = function* () {}; return f; };
  return Object.fromEntries(["LOHN_MINEURS", "lohnMineurAn"].map((n) => [n, A(n)])); });
vi.mock("../../../../statistik/lohnSichtbarkeit.js", () => { const A = (n) => { const f = function (...a) { if (/(Quelle|Setzen|setzen|Leser)$/.test(n) && a.every((x) => typeof x === "function" || x == null)) return undefined; throw new Error("banc : appel de paie refusé (src/modules/statistik/lohnSichtbarkeit.js · " + n + ")"); }; f.toString = f.valueOf = () => ""; f[Symbol.iterator] = function* () {}; return f; };
  return Object.fromEntries(["KLEINE_GRUPPE_HINWEIS", "LOHN_NICHT_SICHTBAR", "istKleineGruppe"].map((n) => [n, A(n)])); });
vi.mock("../../../../../lib/lohnarten.js", () => { const A = (n) => { const f = function (...a) { if (/(Quelle|Setzen|setzen|Leser)$/.test(n) && a.every((x) => typeof x === "function" || x == null)) return undefined; throw new Error("banc : appel de paie refusé (src/lib/lohnarten.js · " + n + ")"); }; f.toString = f.valueOf = () => ""; f[Symbol.iterator] = function* () {}; return f; };
  return Object.fromEntries(["ABZUG_LOHNARTEN", "VMA_LOHNART"].map((n) => [n, A(n)])); });
import { createElement } from "react";
import { zeichnen, abbauen, ruhe } from "../../../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import { VERNETZUNG_SCHALTER } from "../../../../../lib/vernetzung/stufe.js";
import { vernetzungLeserKarteSetzen, AUSFUEHRER_SCHALTER } from "../../../../../lib/vernetzung/leser.js";
import { gesteRegistrieren, gestenAlle, _bancGestenLeeren } from "../../../../../lib/vernetzung/gesten.js";
import { stufeHandeln, neinSagen } from "../../../../../lib/vernetzung/ausfuehren.js";
import { SPEICHER_SCHALTER, VORPRUEFUNG_SCHALTER, ZWEI_TABS_SCHALTER } from "../../../dossier/speicher.js";
import { ANLEGEN_SCHALTER } from "../schalter.js";
import { EntscheidungAnlegen } from "../EntscheidungAnlegen.jsx";

const DIR = "src/modules/v2/ansicht/entscheidung";
const AUDIT = "concept:v2_audit_14_15_1219";
const BASIS = [ANLEGEN_SCHALTER, SPEICHER_SCHALTER, VORPRUEFUNG_SCHALTER, ZWEI_TABS_SCHALTER];
const karte = (an) => (k) => an.includes(k);
const LESUNG = { stand: [{ quelle: "Wochenplan", stand: "gelesen", version: "v1" }] };
const modul = () => import("../dossierVerlauf.js");

function server() {
  const dossiers = new Map();
  const rpc = vi.fn(async (name, a) => {
    if (name === "zwilling_entscheidung_speichern") {
      if (!dossiers.has(a.p_id)) dossiers.set(a.p_id, { id: a.p_id, objekt: a.p_objekt, diagnose: a.p_diagnose, mandat: a.p_mandat, optionen: a.p_optionen, phase: "gespeichert" });
      return { ...dossiers.get(a.p_id) };
    }
    if (name === "zwilling_entscheidungen_lesen") return [...dossiers.values()].map((d) => ({ ...d, optionen: d.optionen.map((o) => ({ ...o })) }));
    if (name === "zwilling_entscheidung_vorpruefen") return { gueltig: true, geaendert: [], nicht_gelesen: [], ohne_quellen: false };
    return { fehler: true, code: "42883" };
  });
  return { dossiers, rpc };
}
let S;
const porten = { anlegen: async () => ({ id: "a1" }), nein: async () => ({}) };
const dienste = () => ({ rpc: S.rpc, gesten: () => gestenAlle(), lesung: async () => LESUNG,
  handeln: (a) => stufeHandeln(a, { ablauf: { "D9.e.zeuge": 3 } }, porten), nein: (a, g) => neinSagen(a, g, porten),
  jetzt: () => Date.UTC(2026, 11, 19, 9, 30), buero: () => true, bueroProfile: ["master"] });
beforeEach(() => {
  S = server(); _bancGestenLeeren();
  gesteRegistrieren({ id: "e.erinnern", ablauf: "D9.e.zeuge", text: "Erinnerung senden", entwurf: () => ({ tage: 3 }), ausfuehren: async () => ({}) });
  vernetzungLeserKarteSetzen((k) => [VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER].includes(k));
});
afterEach(() => { abbauen(); vernetzungLeserKarteSetzen(null); _bancGestenLeeren(); });

/** L'empreinte de l'arbre rendu : balise, attributs simples (triés), texte. Les fonctions et objets sont ignorés. */
function abdruck(z) {
  const zeilen = z.alle.map((k) => [k.tag, Object.entries(k.props || {}).filter(([n, v]) => n !== "children" && ["string", "number", "boolean"].includes(typeof v)).sort(([a], [b]) => (a < b ? -1 : 1)), z.text(k)]);
  return crypto.createHash("sha256").update(JSON.stringify(zeilen)).digest("hex").slice(0, 16);
}
/** Le parcours : liste vide → un dossier (deux options) → « Quellen neu prüfen ». Rend les trois empreintes et l'écran. */
async function parcours(k) {
  const el = createElement(EntscheidungAnlegen, { dienste: dienste(), karte: k });
  zeichnen(el); await ruhe(); await ruhe();
  let z = zeichnen(el); const a = [abdruck(z)];
  const neu = () => { z = zeichnen(el); return z; };
  const feld = (n) => z.finde((x) => x.tag === "input" && x.props["data-feld"] === n)[0];
  feld("objekt").props.onChange({ target: { value: "Baustelle B-7: Fahrer fehlt" } }); neu();
  feld("option-0").props.onChange({ target: { value: "Erinnern" } }); neu();
  z.finde((x) => x.tag === "button" && x.props["data-geste-wahl"] === "e.erinnern")[0].props.onClick(); neu();
  feld("option-1").props.onChange({ target: { value: "Abwarten" } }); neu();
  await z.finde((x) => x.tag === "button" && x.props["data-v2a"] === "speichern")[0].props.onClick(); await ruhe(); await ruhe(); neu();
  a.push(abdruck(z));
  await z.finde((x) => x.tag === "button" && x.props["data-v2a"] === "pruefen")[0].props.onClick(); await ruhe(); await ruhe(); neu();
  a.push(abdruck(z));
  return { a, z };
}

// Empreintes de la tête reprise/pose-1218-n-essai AVANT le patch (même parcours, même fuseau-indépendant).
const KOPF = ["4c55358b578dffe7", "6a73c150b4d3fbe8", "3558df209997d533"];

describe("I120b · ① clé AUS : l'écran A2 identique à l'octet", () => {
  it("sans la clé d'audit : 3 empreintes = la tête", async () => {
    const { a } = await parcours(karte(BASIS));
    expect(a).toEqual(KOPF);
  });
  it("carte en panne pour la clé d'audit seulement : identique aussi", async () => {
    const k = (n) => { if (n === AUDIT) throw new Error("x"); return BASIS.includes(n); };
    const { a } = await parcours(k);
    expect(a).toEqual(KOPF);
  });
});

describe("I120b · ② clé AN : versions et conflit, lecture seule", () => {
  it("Version 1 par option, « Konflikt: nicht gemessen », aucun montant, aucun appel en plus", async () => {
    const aus = await parcours(karte(BASIS)); const rufeAus = S.rpc.mock.calls.map((c) => c[0]);
    abbauen(); S = server();
    const { z } = await parcours(karte([...BASIS, AUDIT]));
    const bloc = z.finde((x) => x.props["data-v2a"] === "verlauf");
    expect(bloc.length).toBe(1);
    const t = z.text(bloc[0]);
    expect(t).toContain("Erinnern: Version 1");
    expect(t).toContain("Abwarten: Version 1");
    expect(t).toContain("Konflikt: nicht gemessen");
    expect(t).not.toMatch(/€|\d+[.,]\d{2}\b|Kein Konflikt/);
    expect(S.rpc.mock.calls.map((c) => c[0])).toEqual(rufeAus);
    expect(aus.z.finde((x) => x.props["data-v2a"] === "verlauf").length).toBe(0);
  });
});

describe("I120b · ③ module pur", () => {
  const AN = (k) => k === AUDIT;
  it("clé AUS ou carte en panne → null", async () => {
    const { dossierVerlauf, verlaufAn } = await modul();
    expect(dossierVerlauf({ optionen: [{ id: "v1", name: "A" }] }, null, () => false)).toBe(null);
    expect(dossierVerlauf({ optionen: [{ id: "v1", name: "A" }] }, null, () => { throw new Error("x"); })).toBe(null);
    expect(verlaufAn(AN)).toBe(true);
  });
  it("versions chaînées ; options absentes → « Varianten: nicht gemessen »", async () => {
    const { dossierVerlauf } = await modul();
    const d = { optionen: [{ id: "v1", name: "Umplanen" }, { id: "v2", name: "Umplanen", parent: "v1" }, { id: "v3", name: "Abwarten" }] };
    const r = dossierVerlauf(d, null, AN);
    expect(r.varianten.map((v) => v.text)).toEqual(["Umplanen: Version 2 (frühere Versionen unverändert)", "Abwarten: Version 1"]);
    expect(r.konflikt).toEqual({ gemessen: false, text: "Konflikt: nicht gemessen", zeilen: [] });
    expect(dossierVerlauf({}, null, AN).variantenText).toBe("Varianten: nicht gemessen");
  });
  it("conflit mesuré : la réservation compte, une alternative préparée, rien envoyé", async () => {
    const { dossierVerlauf } = await modul();
    const { dossierOeffnen, operationPlanen } = await import("../../../dossier/entscheidung.js");
    let d = dossierOeffnen({ mandat: { objekt: "B-7", verantwortlich: "Büro" }, ausgang: { stichtag: 1, versionen: {}, quellen: {} } });
    d = operationPlanen(d, { schritt: "bett", modul: "unterkunft", geste: "aufgabe", art: "vorbereitend", ziel: "Zimmer 3", extern: true }).dossier;
    const op = d.operationen[0];
    const r = dossierVerlauf({ ...d, optionen: [] }, { konflikt: [{ op: op.id, objekt: "Zimmer 3", durch: "ent-anderes" }] }, AN);
    expect(r.konflikt.gemessen).toBe(true);
    expect(r.konflikt.text).toBe("1 Konflikt · je eine Alternative vorbereitet, nichts gesendet");
    expect(r.konflikt.zeilen[0].text).toBe("Zimmer 3: schon von einer anderen Entscheidung belegt (die Reservierung im Modul zählt).");
    expect(r.konflikt.zeilen[0].alternative).toMatch(/^Anderes Bett suchen/);
    expect(dossierVerlauf({ ...d, optionen: [] }, { konflikt: [] }, AN).konflikt.text).toBe("Kein Konflikt");
  });
});

describe("I120b · ④ règles", () => {
  it("ni <select>, ni px, ni « h », ni lookbehind, ni paie", () => {
    for (const f of ["dossierVerlauf.js", "EntscheidungAnlegen.jsx"]) {
      const src = fs.readFileSync(`${DIR}/${f}`, "utf8").replace(/\/\/.*$/gm, "");
      expect(/<select\b/.test(src)).toBe(false); expect(/\b(?!1px)\d+px\b/.test(src)).toBe(false); expect(/\d\s?h\b/.test(src)).toBe(false);
      expect(/\(\?<[=!]/.test(src)).toBe(false);
      expect(/from\s+["'][^"']*(lohn|woche\.js|vertretungQuelle|maLohnSicht|AbwesenheitenView)/i.test(src)).toBe(false);
      expect(/gehalt|stundensatz|betrag/i.test(src)).toBe(false);
    }
  });
});
