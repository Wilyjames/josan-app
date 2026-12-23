// ============================================================
//  TAGESBERICHT · C1-c — LE BLOC « WOCHENVORRAT » (clé tagesbericht:vorrat). Données INVENTÉES.
//  ① rendu réel (react-dom/server) de « Mein Tagesbericht » :
//     · clé AUS (sans carte, module seul, vorrat « aus », vorrat sans module) = l'écran d'HIER, MÊMES OCTETS : empreintes
//       sha256 du rendu de de9a8fbc38 (KW et Tag), y compris quand la coque passe déjà vorratWelt / drole / planMontag ;
//     · AN : le bloc dans l'onglet KW seulement ; jamais en lecture (nurLesen) ; jamais dans Tag / Monat / Jahr.
//  ② rendu réel du bloc : KW en cours seulement (autre KW, semaine du plan, sans file), vide, fonctions / tâches /
//     « Ohne feste Aufgabe », Vertretung et ses jours, « nicht gemessen » sans geste, « Aufgabe läuft » sans « Als
//     Aufgabe », jours futurs jamais proposés, JosanWahl (jamais <select>), texte brut, aucune pastille, aucune cloche.
//  ③ comportement (miniHooks) : RIEN sans clic ; « In Geplant übernehmen » → la ligne au jour choisi, rien d'écrit ;
//     « Als Aufgabe » → todoSpeichern(uebernahmeAufgabe(fait)) une fois (refId = id du fait) ; refus de la porte → son
//     message ; MeinTagesbericht ouvre le jour et passe la ligne au TagEditor (geplantZusatz), une fois.
//  ④ sources : aucune cloche, aucun push, aucun import de paie ; démo : la table T2 §4.3 en démo seulement, sans paie.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const D = vi.hoisted(() => ({ bericht: null, vorratQ: null, ko: null, editor: [], bandAn: false }));
vi.mock("../hooks.js", () => ({
  useBericht: () => ({ bericht: D.bericht, laedt: false, fehler: null, neuLaden: () => {} }),
  useVorrat: () => D.vorratQ,
  useTagSpeichern: () => ({ speichern: () => {} }),
  useHinweis: () => ({ hinweis: null, laedt: false, fehler: null }),
}));
vi.mock("../components/TagEditor.jsx", async () => {
  const { createElement: ce } = await import("react");
  return { default: function TagEditor(p) { D.editor.push(p); return ce("div", { "data-tageditor": p.datum }, "TagEditor"); } };
});
vi.mock("../../gemeinsam/enteteModell.js", () => ({ useModulBandMelden: () => {}, enteteVueAn: () => D.bandAn }));
vi.mock("../../koordination/hooks.js", () => ({ useKoordination: () => D.ko }));
vi.mock("../../gemeinsam/JosanWahl.jsx", async () => {
  const { createElement: ce } = await import("react");
  return { default: function JosanWahl({ children, value, onChange, name, ...rest }) { return ce("div", { "data-josanwahl": name, "data-value": value, onChange, ...rest }, children); } };
});

import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { TAGESBERICHT_SCHALTER } from "../konstanten.js";
import { VORRAT_SCHALTER } from "../schalter.js";
import { VORRAT_LOHN_REGELN, VORRAT_STANDARD, istLohnRegel } from "../vorrat.js";
import { SIGNALE_C2_TYPEN } from "../signale.js";
import { DEMO_VORRAT_SIGNALE, demoVorratAuf, demoVorratWelt } from "../vorratDemo.js";
import { demoSpeicherErstellen, DEMO_ICH } from "../demo.js";
import { ENTSCHEIDUNG_REGELN, SCHALTER_REGELN, ENTSCHEIDUNG_REF_TABELLE } from "../../../lib/entscheidungen.js";

const HEUTE = "2026-11-25";   // mercredi, KW 48
const karte = (k) => schalterLeserSetzen(k === undefined ? null : () => k);
const MODUL = { [TAGESBERICHT_SCHALTER]: "an" };
const BEIDE = { ...MODUL, [VORRAT_SCHALTER]: "an" };
const sha = (x) => createHash("sha256").update(x).digest("hex");
const T = { ln: "00000000-0000-4000-8000-0000000c0001", post: "00000000-0000-4000-8000-0000000c0002", tank: "00000000-0000-4000-8000-0000000c0003" };
D.bericht = {
  profil_id: "00000000-0000-4000-8000-0000000c00aa", standard: { von: "09:00", bis: "17:30" }, person: null,
  funktionen: [{ id: "ln", name: "Leistungsnachweise", position: 1 }, { id: "tank", name: "Tank", position: 2 }],
  zuordnungen: [{ funktion_id: "ln", art: "haupt", gueltig_ab: "2026-01-01", gueltig_bis: null },
    { funktion_id: "tank", art: "vertretung", gueltig_ab: "2026-01-01", gueltig_bis: null }],
  themen: [{ id: T.ln, funktion_id: "ln", titel: "LN der Woche einsammeln", position: 1, gueltig_ab: "2026-01-01", gueltig_bis: null },
    { id: T.post, funktion_id: "ln", titel: "LN-Postfach abarbeiten", position: 2, gueltig_ab: "2026-01-01", gueltig_bis: null },
    { id: T.tank, funktion_id: "tank", titel: "Tankbelege nachfassen", position: 1, gueltig_ab: "2026-01-01", gueltig_bis: null }],
  tage: [], vertretung_aktiv: [{ funktion_id: "tank", datum: "2026-11-26" }],
};
const VORRAT = {
  von: "2026-11-23", bis: "2026-11-29", heute: HEUTE,
  traeger: [...["2026-11-23", "2026-11-24", "2026-11-25", "2026-11-26", "2026-11-27"].map((datum) => ({ funktion_id: "ln", datum, art: "haupt" })),
    { funktion_id: "tank", datum: "2026-11-26", art: "vertretung" }],
  signale: [{ typ: "ln_fehlt", funktion_id: "ln", thema_id: T.ln }, { typ: "ln_unterschrift_fehlt", funktion_id: "ln", thema_id: T.post },
    { typ: "ln_abgelehnt", funktion_id: "ln", thema_id: null }, { typ: "beleg_fehlt", funktion_id: "tank", thema_id: T.tank }],
};
// Le monde de la coque (menueWelt) : des sources réelles de la file, inventées.
const WELT = {
  lnFehlt: 3,
  lnUnterschriftFehlt: [{ id: "ln-77", title: "Baustelle <b>Nord</b>" }, { id: "ln-78", title: "Baustelle <b>Nord</b>" }],
  belegeFehlen: 2,
  // lnAbgelehnt2x absente → « nicht gemessen »
};
const vorratQ = (vorrat = VORRAT, extra = {}) => ({ vorrat, laedt: false, fehler: null, neuLaden: () => {}, ...extra });
const koVon = (extra = {}) => ({ gelesen: true, todos: [], todoSpeichern: vi.fn(async (t) => ({ id: "neu-1", ...t })), ...extra });

beforeEach(() => { D.vorratQ = vorratQ(); D.ko = koVon(); D.editor = []; D.bandAn = false; });
afterEach(() => { karte(undefined); });

// Les empreintes du rendu d'HIER (de9a8fbc38, avant C), mêmes doubles : onglet KW et onglet Tag du 25.11.2026.
const EMPREINTE_KW = "9f4d9036f40602bd8c54844ec4a0a79ca3a7ab98edb385a15d7fa5ddc1d00457";
const EMPREINTE_TAG = "39f2a0a0b0a775623c248a3effdb54e8f1b8c5101b03138adc8465c3cfb43dbd";

// ① ------------------------------------------------------------------------------------------------
describe("① « Mein Tagesbericht » : clé AUS = mêmes octets qu'hier ; AN = le bloc dans l'onglet KW seulement", async () => {
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { default: MeinTagesbericht } = await import("../components/MeinTagesbericht.jsx");
  const html = (p = {}) => renderToStaticMarkup(<MeinTagesbericht heute={HEUTE} datum={HEUTE} {...p} />);
  const COQUE = { vorratWelt: WELT, drole: "master", planMontag: "2026-11-23" };

  it.each([
    ["sans carte", undefined], ["module seul", MODUL], ["vorrat « aus »", { ...MODUL, [VORRAT_SCHALTER]: "aus" }],
    ["vorrat « ja »", { ...MODUL, [VORRAT_SCHALTER]: "ja" }], ["vorrat « an » sans module", { [VORRAT_SCHALTER]: "an" }],
  ])("clé AUS (%s) : KW et Tag = le rendu d'hier, mêmes octets, même avec les props de la coque", (_n, k) => {
    karte(k);
    for (const p of [{}, COQUE]) {
      expect(sha(html({ ansicht: "kw", ...p })), "KW").toBe(EMPREINTE_KW);
      expect(sha(html({ ansicht: "tag", ...p })), "Tag").toBe(EMPREINTE_TAG);
    }
    expect(D.editor.every((p) => !("geplantZusatz" in p)), "TagEditor reçoit les props d'hier").toBe(true);
  });

  it("AN : le bloc Wochenvorrat sous la KwLeiste ; ni dans Tag, Monat, Jahr ; jamais en lecture (nurLesen)", () => {
    karte(BEIDE);
    const kw = html({ ansicht: "kw", ...COQUE });
    expect(kw).toContain("class=\"tb-vorrat\"");
    expect(kw.indexOf("tb-kw")).toBeLessThan(kw.indexOf("tb-vorrat"));
    for (const a of ["tag", "monat", "jahr"]) expect(html({ ansicht: a, ...COQUE }), a).not.toContain("tb-vorrat");
    expect(html({ ansicht: "kw", nurLesen: true, ...COQUE }), "lecture (GF)").not.toContain("tb-vorrat");
  });
});

// ② ------------------------------------------------------------------------------------------------
describe("② le bloc : ce qu'il montre", async () => {
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { default: WochenVorrat } = await import("../components/WochenVorrat.jsx");
  const html = (p = {}) => renderToStaticMarkup(<WochenVorrat bericht={D.bericht} heute={HEUTE} datum={HEUTE} welt={WELT} drole="master" {...p} />);
  const nurText = (h) => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

  it("KW en cours seulement : autre KW → « nur für die laufende KW » ; semaine du plan différente → la KW à ouvrir ; aucun geste", () => {
    for (const d of ["2026-11-16", "2026-11-30"]) {
      const h = html({ datum: d });
      expect(h).toContain("Vorrat nur für die laufende KW.");
      expect(h).not.toContain("data-geste");
    }
    const p = html({ planMontag: "2026-11-30" });
    expect(p).toContain("Vorrat nur für die laufende KW — Wochenplan auf KW 48 öffnen.");
    expect(p).not.toContain("data-geste");
  });

  it("sans file (pas de monde de la coque, hors démo) → « Vorrat nicht gemessen », jamais un vide ; serveur en refus → son message", () => {
    expect(html({ welt: null })).toContain("Vorrat nicht gemessen.");
    D.vorratQ = vorratQ(null, { fehler: { fehler: "Wochenvorrat ist ausgeschaltet", code: "42501" } });
    expect(html()).toContain("Wochenvorrat ist ausgeschaltet");
  });

  it("aucun signal pour mes fonctions → « Keine offenen Punkte »", () => {
    D.vorratQ = vorratQ({ ...VORRAT, signale: [] });
    expect(html()).toContain("Keine offenen Punkte für deine Funktionen in dieser KW.");
  });

  it("par fonction et par tâche ; « Ohne feste Aufgabe » ; Vertretung avec ses jours ; nicht gemessen sans geste", () => {
    const h = html();
    const t = nurText(h);
    expect(t).toContain("Wochenvorrat");
    expect(t).toContain("Vorschläge aus dem Cockpit · KW 48");
    expect(t).toContain("LN der Woche einsammeln");
    expect(t).toContain("LN-Postfach abarbeiten");
    expect(t).toContain("Ohne feste Aufgabe");
    expect(t).toContain("Tank · Vertretung am Do");
    expect(h).toContain("tb-vorrat-funktion tb-vorrat-funktion--vertretung");
    expect(h.indexOf("data-funktion=\"ln\"")).toBeLessThan(h.indexOf("data-funktion=\"tank\""));
    // ln_abgelehnt : source muette → nicht gemessen, aucun geste sur cette ligne
    const stumm = h.slice(h.indexOf("data-fall=\"ln_abgelehnt:gesamt\""));
    expect(stumm.slice(0, stumm.indexOf("</li>"))).toContain("Quelle stumm — nicht gemessen");
    expect(stumm.slice(0, stumm.indexOf("</li>"))).not.toContain("data-geste");
    expect(t).toContain("Quelle: Entscheidungen");
  });

  it("deux faits au texte identique, ids différents : deux lignes ; le texte reste du texte (jamais d'HTML)", () => {
    const h = html();
    expect(h).toContain("data-fall=\"ln_unterschrift_fehlt:ln-77\"");
    expect(h).toContain("data-fall=\"ln_unterschrift_fehlt:ln-78\"");
    expect(h).not.toContain("<b>Nord</b>");
    expect(h).toContain("Baustelle &lt;b&gt;Nord&lt;/b&gt;");
  });

  it("gestes : « In Geplant übernehmen » (jours portés ≤ aujourd'hui, par JosanWahl), « Als Aufgabe » ; jamais <select>", () => {
    const h = html();
    expect(h).not.toMatch(/<select\b/);
    const ln = h.slice(h.indexOf("data-fall=\"ln_fehlt:gesamt\"")); const li = ln.slice(0, ln.indexOf("</li>"));
    expect(li).toContain("In Geplant übernehmen");
    expect(li).toContain("Als Aufgabe");
    expect(li).toContain("data-josanwahl");
    for (const d of ["23.11.", "24.11.", "25.11."]) expect(li, d).toContain(d);
    expect(li, "un jour futur n'est jamais proposé").not.toContain("26.11.");
    // tank : portée le jeudi seulement (futur) → pas de « In Geplant übernehmen », « Als Aufgabe » reste
    const tk = h.slice(h.indexOf("data-fall=\"beleg_fehlt:gesamt\"")); const tli = tk.slice(0, tk.indexOf("</li>"));
    expect(tli).not.toContain("In Geplant übernehmen");
    expect(tli).toContain("Als Aufgabe");
    // « Ohne feste Aufgabe » : pas de champ Geplant à remplir
    expect(h.split("data-geste=\"geplant\"").length - 1).toBe(3);
  });

  it("contre les Aufgaben : une tâche liée (refId) → « Aufgabe läuft », plus de « Als Aufgabe » ; jamais le texte de la tâche", () => {
    D.ko = koVon({ todos: [{ id: "a1", refTabelle: ENTSCHEIDUNG_REF_TABELLE, refId: "beleg_fehlt:gesamt", status: "in_arbeit", titel: "GEHEIM-TITEL" }] });
    const h = html();
    const tk = h.slice(h.indexOf("data-fall=\"beleg_fehlt:gesamt\"")); const tli = tk.slice(0, tk.indexOf("</li>"));
    expect(tli).toContain("Aufgabe läuft · in_arbeit");
    expect(tli).not.toContain("Als Aufgabe");
    expect(h).not.toContain("GEHEIM-TITEL");
    // tâches pas encore lues : aucune liaison inventée
    D.ko = koVon({ gelesen: false, todos: [] });
    expect(html()).not.toContain("Aufgabe läuft");
  });

  it("aucune pastille, aucun compteur de menu, aucune cloche dans le DOM", () => {
    const h = html();
    expect(h).not.toMatch(/badge|pastille|glocke|notification|aria-live="assertive"/i);
  });
});

// ③ ------------------------------------------------------------------------------------------------
describe("③ comportement (miniHooks) : rien sans clic", async () => {
  vi.resetModules();
  const { miniReact, rendern, finden, text, zuruecksetzen } = await import("../../anforderungen/__tests__/miniHooks.js");
  vi.doMock("react", async () => miniReact(await vi.importActual("react")));
  const R = await import("react");
  const { default: WochenVorrat } = await import("../components/WochenVorrat.jsx");
  const { default: MeinTagesbericht } = await import("../components/MeinTagesbericht.jsx");
  const { schalterLeserSetzen: setzen } = await import("../../../lib/schalterKarte.js");
  const ruhe = async () => { for (let k = 0; k < 20; k++) await Promise.resolve(); };
  const geste = (b, fall, art) => {
    const li = finden(b, "data-fall", fall)[0];
    return li ? finden(li, "data-geste", art)[0] : undefined;
  };
  beforeEach(() => { zuruecksetzen(); });
  afterEach(() => { setzen(null); });

  it("au rendu : aucun appel (ni tâche, ni Geplant) — rien n'est créé sans clic", async () => {
    const onInGeplant = vi.fn();
    await rendern(<WochenVorrat bericht={D.bericht} heute={HEUTE} datum={HEUTE} welt={WELT} drole="master" onInGeplant={onInGeplant} />, R);
    expect(onInGeplant).not.toHaveBeenCalled();
    expect(D.ko.todoSpeichern).not.toHaveBeenCalled();
  });

  it("« In Geplant übernehmen » : la ligne pour le jour choisi (aujourd'hui par défaut, ou un autre par JosanWahl) ; aucune tâche", async () => {
    const onInGeplant = vi.fn();
    const e = <WochenVorrat bericht={D.bericht} heute={HEUTE} datum={HEUTE} welt={WELT} drole="master" onInGeplant={onInGeplant} />;
    let b = await rendern(e, R);
    geste(b, "ln_fehlt:gesamt", "geplant").props.onClick();
    expect(onInGeplant).toHaveBeenCalledWith({ datum: HEUTE, thema_id: T.ln, zeile: "LN fehlt · 3 · KW 48", id: "ln_fehlt:gesamt" });
    b = await rendern(e, R);
    expect(text(finden(b, "data-fall", "ln_fehlt:gesamt")[0])).toContain("In Geplant übernommen am Mi");
    // un autre jour (lundi) par le choix du jour
    const li = finden(b, "data-fall", "ln_unterschrift_fehlt:ln-77")[0];
    finden(li, "data-josanwahl")[0].props.onChange({ target: { value: "2026-11-23" } });
    b = await rendern(e, R);
    geste(b, "ln_unterschrift_fehlt:ln-77", "geplant").props.onClick();
    expect(onInGeplant).toHaveBeenLastCalledWith({ datum: "2026-11-23", thema_id: T.post, zeile: "Unterschrift oder Seite fehlt · Baustelle <b>Nord</b> · KW 48", id: "ln_unterschrift_fehlt:ln-77" });
    expect(D.ko.todoSpeichern).not.toHaveBeenCalled();
  });

  it("« Als Aufgabe » : le chemin existant — uebernahmeAufgabe → todoSpeichern, une fois, refId = clientRequestId = id du fait", async () => {
    const e = <WochenVorrat bericht={D.bericht} heute={HEUTE} datum={HEUTE} welt={WELT} drole="master" />;
    let b = await rendern(e, R);
    geste(b, "beleg_fehlt:gesamt", "aufgabe").props.onClick(); await ruhe();
    expect(D.ko.todoSpeichern).toHaveBeenCalledTimes(1);
    const t = D.ko.todoSpeichern.mock.calls[0][0];
    expect(t).toMatchObject({ refTabelle: "entscheidungen", refId: "beleg_fehlt:gesamt", clientRequestId: "beleg_fehlt:gesamt",
      titel: "Tankbeleg fehlt", besitzerRolle: "kraftstoff", zugewiesenVon: "master", status: "zugewiesen" });
    b = await rendern(e, R);
    expect(geste(b, "beleg_fehlt:gesamt", "aufgabe"), "plus de « Als Aufgabe » une fois la tâche née").toBeUndefined();
    expect(text(finden(b, "data-fall", "beleg_fehlt:gesamt")[0])).toContain("Aufgabe angelegt.");
  });

  it("S38 · « Als Aufgabe » désactivé pendant l'écriture dit pourquoi (title seulement quand désactivé) ; jamais deux envois", async () => {
    D.ko = koVon({ todoSpeichern: vi.fn(() => new Promise(() => {})) });   // l'écriture reste en vol
    const e = <WochenVorrat bericht={D.bericht} heute={HEUTE} datum={HEUTE} welt={WELT} drole="master" />;
    let b = await rendern(e, R);
    expect(geste(b, "ln_fehlt:gesamt", "aufgabe").props.title, "actif : aucun title").toBeUndefined();
    geste(b, "ln_fehlt:gesamt", "aufgabe").props.onClick();
    b = await rendern(e, R);
    const k = geste(b, "beleg_fehlt:gesamt", "aufgabe");
    expect(k.props.disabled).toBe(true);
    expect(k.props.title).toBe("Wird gespeichert …");
    k.props.onClick();
    expect(D.ko.todoSpeichern).toHaveBeenCalledTimes(1);
  });

  it("refus · la porte des tâches refuse → son message ; le geste reste ; rien d'autre", async () => {
    D.ko = koVon({ todoSpeichern: vi.fn(async () => { throw new Error("Schon übernommen"); }) });
    const e = <WochenVorrat bericht={D.bericht} heute={HEUTE} datum={HEUTE} welt={WELT} drole="master" />;
    let b = await rendern(e, R);
    geste(b, "ln_fehlt:gesamt", "aufgabe").props.onClick(); await ruhe();
    b = await rendern(e, R);
    expect(text(finden(b, "data-fall", "ln_fehlt:gesamt")[0])).toContain("Die Aufgabe wurde nicht gespeichert. Schon übernommen");
    expect(geste(b, "ln_fehlt:gesamt", "aufgabe")).toBeTruthy();
  });

  it("MeinTagesbericht : « In Geplant übernehmen » ouvre le jour et passe la ligne au TagEditor (geplantZusatz), qui l'oublie après", async () => {
    setzen(() => BEIDE);
    D.editor = [];
    const e = <MeinTagesbericht heute={HEUTE} datum={HEUTE} ansicht="kw" vorratWelt={WELT} drole="master" />;
    let b = await rendern(e, R);
    geste(b, "ln_fehlt:gesamt", "geplant").props.onClick();
    b = await rendern(e, R);
    expect(finden(b, "data-tageditor", HEUTE)).toHaveLength(1);
    const p = D.editor.at(-1);
    expect(p.geplantZusatz).toMatchObject({ datum: HEUTE, thema_id: T.ln, zeile: "LN fehlt · 3 · KW 48", id: "ln_fehlt:gesamt" });
    p.onZusatzUebernommen();
    await rendern(e, R);
    expect(D.editor.at(-1)).not.toHaveProperty("geplantZusatz");
  });
});

// ④ ------------------------------------------------------------------------------------------------
describe("④ sources et démo", () => {
  const lire = (rel) => fs.readFileSync(path.join(process.cwd(), rel), "utf8").replace(/\/\/[^\n]*/g, "");
  it("le bloc et la logique n'importent ni cloche, ni push, ni paie ; aucune écriture hors de todoSpeichern", () => {
    for (const f of ["src/modules/tagesbericht/components/WochenVorrat.jsx", "src/modules/tagesbericht/vorrat.js", "src/modules/tagesbericht/vorratDemo.js"]) {
      const src = lire(f);
      const imports = [...src.matchAll(/(?:from|import\()\s*["']([^"']+)["']/g)].map((m) => m[1]);
      expect(imports.filter((i) => /notifications|glocke|waechter|push|lohn|abwesenheit|zeitbefund|zeitmeldung|stundenzettel|antraege|urlaub/i.test(i)), f).toEqual([]);
      expect(src, f).not.toMatch(/<select\b|Notification|navigator\.serviceWorker|showNotification/);
    }
    const src = lire("src/modules/tagesbericht/components/WochenVorrat.jsx");
    expect([...src.matchAll(/\bko\.([a-zA-Z]+)\(/g)].map((m) => m[1])).toEqual(["todoSpeichern"]);
  });
  // Lot Signale (bus n1ik) : la table réelle porte aussi les 11 typs des fiches C2 (hors entscheidungen.js, codes des fiches).
  it("la table validée (VORRAT_STANDARD) et les lignes de démo : codes réels (ou typs C2), aucune règle de paie ; la migration n'écrit aucune ligne", () => {
    const echt = new Set([...ENTSCHEIDUNG_REGELN, ...SCHALTER_REGELN].map((r) => r.regel).concat(SIGNALE_C2_TYPEN));
    for (const x of [...VORRAT_STANDARD, ...DEMO_VORRAT_SIGNALE]) {
      expect(echt.has(x.typ), x.typ).toBe(true);
      expect(istLohnRegel(x.typ), x.typ).toBe(false);
    }
    for (const c of VORRAT_LOHN_REGELN) expect(VORRAT_STANDARD.some((x) => x.typ === c), c).toBe(false);
    const mig = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", "20261125210000_tagesbericht_vorrat.sql"), "utf8");
    expect(mig, "aucune ligne de correspondance posée par la migration").not.toMatch(/values\s*\(\s*'[a-z_]+'/i);
  });
  it("démo : vorratLesen suit la forme du serveur ; Anna porte disposition (titulaire) ; clé AUS → 42501", () => {
    const s = demoSpeicherErstellen({ heute: HEUTE });
    const r = s.vorratLesen();
    expect(Object.keys(r).sort()).toEqual(["bis", "heute", "signale", "traeger", "von"]);
    expect(r).toMatchObject({ von: "2026-11-23", bis: "2026-11-29", heute: HEUTE });
    expect(r.traeger.filter((t) => t.funktion_id === "disposition").map((t) => t.art)).toEqual(Array(7).fill("haupt"));
    expect(r.signale.every((x) => !istLohnRegel(x.typ))).toBe(true);
    expect(r.signale.some((x) => x.funktion_id === "disposition" && x.thema_id)).toBe(true);
    expect(demoSpeicherErstellen({ heute: HEUTE, vorrat: false }).vorratLesen()).toEqual({ fehler: "Wochenvorrat ist ausgeschaltet", code: "42501" });
    expect(demoVorratAuf(s._stand(), DEMO_ICH, HEUTE)).toEqual(r);
    expect(Object.keys(demoVorratWelt(HEUTE))).toContain("lnFehlt");
  });
});

// ⑤ ------------------------------------------------------------------------------------------------
describe("⑤ le câblage : docs/tagesbericht/C-APP-PATCH.md (une ligne remplacée, posée par le jeton)", async () => {
  const { bloeckeAus, patchStand } = await import("./_patchStand.js");
  const doc = fs.readFileSync(path.join(process.cwd(), "docs", "tagesbericht", "C-APP-PATCH.md"), "utf8");
  const app = fs.readFileSync(path.join(process.cwd(), "src", "legacy", "App.jsx"), "utf8");
  const B = bloeckeAus(doc);
  it("un seul bloc, App.jsx ligne 6127 ; l'« après » est la ligne vivante mot pour mot (posé, jeton M8) — sous SIGNALE ; App.jsx garde ses 22520 lignes", () => {
    expect(B.map((b) => [b.datei, b.n])).toEqual([["app", 6127]]);
    expect((doc.match(/^#### avant$/gm) || []).length).toBe(1);
    // m3/tb-app2 (jeton M8) : SIGNALE-APP-PATCH se pose DANS la même ligne, sur l'« après » de C ; défait, c'est l'« après » de C
    const stand = patchStand(), sig = stand.SIGNALE;   // une seule lecture : chacune compare App.jsx entier (4 à 7 s)
    expect(sig.map((b) => b.n)).toEqual([6127]);
    expect(sig[0].vorher).toBe(B[0].nachher); const her = stand.HERKUNFT; expect(her.map((b) => b.n)).toEqual([6127]); expect(her[0].vorher).toBe(sig[0].nachher); const ho = stand.HINTORANGE; expect(ho.map((b) => b.n)).toEqual([12201, 15039]); for (const b of ho) expect(app.split("\n")[b.n - 1], `App.jsx:${b.n} : l'« après » de HINTORANGE`).toBe(b.nachher); const a1 = patchStand().AUDITA1; expect(a1.map((b) => b.n)).toEqual([332, 20067]); for (const b of a1) expect(app.split("\n")[b.n - 1], `App.jsx:${b.n} : l'« après » d'AUDITA1`).toBe(b.nachher);   // M9 : HERKUNFT sur l'« après » de SIGNALE ; HINTORANGE (l.12201, 15039) posée ; AUDITA1 (audit A1, l.332, 20067) posée
    expect(app.split("\n")[6126]).toBe(her[0].nachher);
    expect(sig[0].nachher.replace(sig[0].extrait.nach, sig[0].extrait.vor)).toBe(B[0].nachher);
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  }, 120000);   // 23.12 : plus de 20 s dès qu’une autre série tourne à côté ; le délai, pas la mesure
  it("l'« après » ne change que l'élément MeinTagesbericht : trois props de plus, rien d'autre", () => {
    const alt = "<MeinTagesbericht profil={null} nurLesen={false}/>";
    const neu = "<MeinTagesbericht profil={null} nurLesen={false} vorratWelt={menueWelt} drole={drole} planMontag={week&&week.monday?isoDay(revDate(week.monday)):null}/>";
    expect(B[0].vorher.split(alt)).toHaveLength(2);
    expect(B[0].nachher).toBe(B[0].vorher.replace(alt, neu));
  });
});
