import "../../../../../__tests__/c2-ohne-paie-1219/_ohnePaie.js";   // EN PREMIER : la paie du graphe d'import devient des attrappes (jamais ouverte) ; banc lancé sous paie-garde.wache.mjs
// ============================================================
//  K-KRISE-ECHT (compte 3, 19.12.2026) — l'écran de 16:40 (concept §9.4-9.6, §14.4) sur un dossier RÉEL stocké.
//  Lignes au format EXACT de public.v2_dossier_zeile (migration 20261218490000) ; données INVENTÉES.
//  ① AUS : kriseVollDazu / kriseEchtDazu rendent l'élément LUI-MÊME (clé absente, « aus », illisible), exercice éteint compris.
//  ② la clé neuve est indépendante des clés d'exercice (krise_voll reste éteinte ; AN ne charge pas Krise1640).
//  ③ obtenu / à traiter / repli selon la phase, l'option choisie et l'ordre de la Vernetzung (§9.6, §14.4).
//  ④ prix : « Preis nicht festgelegt », jamais un montant, jamais « 0 € », jamais un prix d'exemple.
//  ⑤ chronologie réelle TT.MM.JJJJ HH:MM (Berlin), ordonnée ; ⑥ épreuve sur les hypothèses enregistrées.
//  ⑦ aucun id technique (dossier, option, compte) ; ⑧ lecture : garde du bureau, clé du dossier, échec → « nicht gelesen ».
//  À lancer sous TZ=UTC ET TZ=Europe/Berlin.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h, Fragment } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { V2_KRISE_VOLL } from "../../krise/schalter.js";
import { kriseVollDazu } from "../../krise/Krise1640.jsx";
import { kriseEchtDazu } from "../kriseEchtHost.jsx";
import { V2_KRISE_ECHT_SCHALTER, kriseEchtAn, bild1640Echt, chronikEcht, belastungEcht, lesbar, PREIS_TEXT, leseSatz } from "../kriseEcht1219.js";
import { KriseEchtAnsicht, KriseEcht1640, kriseEchtLesen } from "../KriseEcht1640.jsx";

const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));
const AN = { [V2_KRISE_ECHT_SCHALTER]: "an", "concept:v2_dossier_1218": "an" };
const JETZT = "2026-12-19T15:41:00.000Z";

const WER = "5b0e7c1e-9a1f-4c2e-8d3b-1a2b3c4d5e6f";
const OPT = [
  { id: "p0-ab", name: "A und B halten", hypothesen: [], abgelehnt: [], ergebnis: {}, kosten: { wert: null, text: "nicht gemessen" }, geste: null, ablauf: null, schritt: null },
  { id: "p1-abc", name: "C annehmen mit Verstärkung", hypothesen: ["Verstärkung sagt zu", "Bett für C bestätigt"], abgelehnt: [], ergebnis: {}, kosten: { wert: null, text: "nicht gemessen" }, geste: "plan_vorschlag", ablauf: null, schritt: null },
  { id: "p2-x", name: "v2·512c", hypothesen: ["Mietwagen verfügbar"], abgelehnt: [], ergebnis: {}, kosten: { wert: null, text: "nicht gemessen" }, geste: null, ablauf: null, schritt: null },
];
const basis = (x = {}) => ({ id: "ent-0123456789abcdef", objekt: "v2·verdikt-77a1", diagnose: { stichtag: "2026-12-19", versionen: {}, quellen: {}, fehlendeLesung: ["fahrzeuge"], einheiten: [] },
  mandat: { objekt: "v2·verdikt-77a1", verantwortlich: WER, ziel: "", geschuetzt: ["A", "B"], umfang: "", gueltigBis: null, kostenGrenze: 470 },
  optionen: OPT, phase: "gespeichert", gewaehlt: null, effekt: null, auftrag_schluessel: null, grund: null, erstellt_von: WER, erstellt_am: "2026-12-19T15:00:00+00:00",
  entschieden_von: null, entschieden_am: null, verlauf: [], auftrag: null, ...x });
const entschieden = (status, a = {}) => basis({ phase: "entschieden", gewaehlt: "p1-abc", effekt: "wartet_ja", entschieden_von: WER, entschieden_am: "2026-12-19T15:12:00+00:00",
  auftrag_schluessel: "v2dossier:ent-0123456789abcdef:p1-abc",
  verlauf: [{ nach: "entschieden", option: "p1-abc", wirkung: "wartet_ja", wer: WER, zeit: "2026-12-19T15:12:00+00:00" }],
  auftrag: { id: "9f8e7d6c-1111-2222-3333-444455556666", geste: "plan_vorschlag", ablauf: null, schritt: null, stufe: 3, status, einspruch_bis: null,
    entschieden_am: "2026-12-19T15:20:00+00:00", ausgefuehrt_am: null, rueckgaengig_am: null, ...a } });

const ID = /ent-[0-9a-f]{6,}|[0-9a-f]{8}-[0-9a-f]{4}-|v2·|p1-abc|p0-ab|p2-x|v2dossier:/;
const GELD = /\d\s*€|€\s*\d|\b0 €/;

describe("① AUS : l'élément lui-même, rien chargé", () => {
  it("clé absente, « aus », illisible : kriseVollDazu(el) === el et kriseEchtDazu(el) === el (exercice éteint)", () => {
    const el = h("p", null, "Krise");
    for (const k of [null, {}, { [V2_KRISE_ECHT_SCHALTER]: "aus" }, { [V2_KRISE_ECHT_SCHALTER]: true }]) {
      schalterLeserSetzen(k == null ? null : () => k);
      expect(kriseEchtAn()).toBe(false);
      expect(kriseVollDazu(el)).toBe(el);
      expect(kriseEchtDazu(el)).toBe(el);
    }
    schalterLeserSetzen(null);
    expect(kriseEchtDazu(null)).toBe(null);
  });
});

describe("② la clé neuve est indépendante de l'exercice", () => {
  it("AN, krise_voll éteinte : l'élément d'abord, puis l'écran réel (pas l'écran d'exercice)", () => {
    karte(AN);
    const el = h("p", null, "Krise");
    const x = kriseVollDazu(el);
    expect(x).not.toBe(el);
    expect(x.type).toBe(Fragment);
    const kinder = [].concat(x.props.children);
    expect(kinder[0]).toBe(el);
    expect(kinder.length).toBe(2);
    expect(r(x)).not.toMatch(/v2\.krise\.1640|Testdaten|Beispielpreise/);
  });
  it("krise_voll AN sans la clé neuve : comme avant (rien du réel ajouté)", () => {
    karte({ [V2_KRISE_VOLL]: "an" });
    const el = h("p", null, "Krise");
    const x = kriseVollDazu(el);
    expect([].concat(x.props.children).length).toBe(2);   // el + l'écran d'exercice, comme avant
  });
});

describe("③ §9.6 / §14.4 : obtenu, à traiter, repli — selon le dossier réel", () => {
  it("gespeichert : décision ouverte, hypothèses à confirmer par option, repli = verwerfen sans rien reprendre", () => {
    const b = bild1640Echt(basis(), { jetzt: JETZT });
    expect(b.kopf).toBe("Entscheidung offen: 3 Optionen im Dossier, noch nichts ausgeführt.");
    expect(b.erreicht).toEqual(["Dossier gespeichert am 19.12.2026 16:00"]);
    expect(b.offen).toEqual(["Entscheiden: eine von 3 Optionen wählen", "Bestätigen (C annehmen mit Verstärkung): Verstärkung sagt zu",
      "Bestätigen (C annehmen mit Verstärkung): Bett für C bestätigt", "Bestätigen (Option 3): Mietwagen verfügbar", "1 Quelle beim Anlegen nicht gelesen"]);
    expect(b.rueckzug).toBe("Verwerfen: nichts wurde ausgeführt, also nichts zurückzunehmen.");
    expect(b.datenstand).toBe("Datenstand 19.12.2026");
  });
  it("entschieden, l'ordre attend le Ja : à traiter « Ja geben » + hypothèses de l'option choisie seulement", () => {
    const b = bild1640Echt(entschieden("wartet_ja"), { jetzt: JETZT });
    expect(b.kopf).toBe("Entschieden: C annehmen mit Verstärkung — Auftrag: wartet auf ein Ja.");
    expect(b.erreicht).toEqual(["Dossier gespeichert am 19.12.2026 16:00", "Entschieden: C annehmen mit Verstärkung"]);
    expect(b.offen).toEqual(["Ja geben oder ablehnen", "Bestätigen: Verstärkung sagt zu", "Bestätigen: Bett für C bestätigt", "1 Quelle beim Anlegen nicht gelesen"]);
    expect(b.rueckzug).toBe("Rückzug vor der Ausführung: Nein oder Einspruch — nichts wurde ausgeführt.");
  });
  it("exécution partielle : Einspruchsfrist en cours ; échec → nouveau dossier, jamais le même ordre rejoué ; exécuté → repli = nouvelle opération", () => {
    const f = bild1640Echt(entschieden("einspruch_frist", { einspruch_bis: "2026-12-19T17:00:00+00:00" }), { jetzt: JETZT });
    expect(f.offen[0]).toBe("Einspruchsfrist läuft bis 19.12.2026 18:00");
    const e = bild1640Echt(entschieden("fehler"), { jetzt: JETZT });
    expect(e.kopf).toBe("Entschieden: C annehmen mit Verstärkung — Auftrag: Ausführung gescheitert.");
    expect(e.offen[0]).toMatch(/^Ausführung gescheitert: neu entscheiden \(ein neues Dossier, kein zweiter Versuch/);
    expect(e.rueckzug).toBe("Nichts ausgeführt: nichts zurückzunehmen.");
    const a = bild1640Echt(entschieden("ausgefuehrt", { ausgefuehrt_am: "2026-12-19T15:25:00+00:00" }), { jetzt: JETZT });
    expect(a.erreicht).toContain("Ausgeführt am 19.12.2026 16:25");
    expect(a.rueckzug).toBe(`Rückzug: nur als neue Operation (Rückgängig, wenn der Schritt es erlaubt). Kosten: ${PREIS_TEXT}.`);
  });
  it("sans effet (niveau 0/1), verworfen, ordre absent de la lecture → « nicht gelesen », jamais un état deviné", () => {
    expect(bild1640Echt(basis({ phase: "entschieden", gewaehlt: "p0-ab", effekt: "signal" })).rueckzug).toBe("Nichts zurückzunehmen: die Entscheidung hat den Plan nicht geändert.");
    const v = bild1640Echt(basis({ phase: "verworfen", verlauf: [{ nach: "verworfen", wer: WER, zeit: "2026-12-19T15:30:00+00:00" }] }));
    expect([v.kopf, v.rueckzug]).toEqual(["Verworfen: nichts wurde ausgeführt.", "Schon verworfen: nichts zurückzunehmen."]);
    const n = bild1640Echt(entschieden("wartet_ja", {}) && { ...entschieden("wartet_ja"), auftrag: null });
    expect(n.kopf).toBe("Entschieden: C annehmen mit Verstärkung — Stand des Auftrags nicht gelesen.");
    expect(bild1640Echt(null)).toBe(null);
    expect(bild1640Echt({ phase: "gespeichert" })).toBe(null);
  });
});

describe("④ les montants : « Preis nicht festgelegt », jamais un chiffre", () => {
  it("coût depuis la première décision ET coût évitable, sur chaque état ; aucun € chiffré, même avec une Freigabe de 470 dans le mandat", () => {
    for (const row of [basis(), entschieden("wartet_ja"), entschieden("ausgefuehrt"), entschieden("fehler")]) {
      const b = bild1640Echt(row, { jetzt: JETZT });
      expect(b.kosten.seitErster).toBe(PREIS_TEXT);
      expect(b.kosten.vermeidbar).toBe(PREIS_TEXT);
      expect(JSON.stringify(b)).not.toMatch(GELD);
      expect(JSON.stringify(b)).not.toMatch(/470|Testdaten|Beispiel/);
    }
  });
});

describe("⑤ §9.5 chronologie réelle, ordonnée, TT.MM.JJJJ HH:MM en heure de Berlin", () => {
  it("angelegt → entschieden → Auftrag → Frist → ausgeführt", () => {
    const c = chronikEcht(entschieden("ausgefuehrt", { einspruch_bis: "2026-12-19T15:22:00+00:00", ausgefuehrt_am: "2026-12-19T15:25:00+00:00" }), { jetzt: JETZT });
    expect(c.map((e) => `${e.zeit} ${e.text}`)).toEqual([
      "19.12.2026 16:00 Dossier angelegt: 3 Optionen",
      "19.12.2026 16:12 Entschieden: C annehmen mit Verstärkung, wartet auf ein Ja",
      "19.12.2026 16:20 Auftrag: ausgeführt",
      "19.12.2026 16:22 Einspruchsfrist beendet",
      "19.12.2026 16:25 Ausgeführt",
    ]);
    expect(chronikEcht(null)).toEqual([]);
  });
});

describe("⑥ §9.4 épreuve sur les hypothèses enregistrées", () => {
  it("chaque hypothèse qui tombe : l'option ne vaut plus ; l'option choisie est signalée ; sans hypothèse → dit, pas inventé", () => {
    const z = belastungEcht(entschieden("wartet_ja")).zeilen;
    expect(z.map((x) => [x.wenn, x.gewaehlt])).toEqual([["Fällt weg: Verstärkung sagt zu", true], ["Fällt weg: Bett für C bestätigt", true], ["Fällt weg: Mietwagen verfügbar", false]]);
    expect(z[0].folge).toBe("Die gewählte Option „C annehmen mit Verstärkung“ gilt nicht mehr: Rückzug prüfen oder neu entscheiden.");
    expect(z[2].folge).toBe("„Option 3“ gilt nicht mehr: neu prüfen.");
    const leer = belastungEcht(basis({ optionen: [OPT[0]] }));
    expect(leer).toEqual({ zeilen: [], text: "Keine Annahmen im Dossier gespeichert: Belastungsprobe nicht möglich." });
  });
});

describe("⑦ aucun id technique, nulle part", () => {
  it("ni id de dossier, d'option, de compte ou d'ordre ; nom illisible → « Option n »", () => {
    for (const row of [basis(), entschieden("wartet_ja"), entschieden("ausgefuehrt", { ausgefuehrt_am: "2026-12-19T15:25:00+00:00" })]) {
      expect(JSON.stringify(bild1640Echt(row, { jetzt: JETZT }))).not.toMatch(ID);
      const html = r(h(KriseEchtAnsicht, { lesung: { lief: true, dossiers: [row] }, jetzt: JETZT }));
      expect(html).not.toMatch(ID);
      expect(html).not.toMatch(GELD);
    }
    expect([lesbar("v2·512c"), lesbar("ent-0123456789abcdef"), lesbar("opt7"), lesbar("Bett für C")]).toEqual([null, null, null, "Bett für C"]);
  });
});

describe("⑧ la vue et la lecture", () => {
  it("vue : les trois colonnes, les deux coûts, la chronique, l'épreuve ; pas de <select>, pas de px", () => {
    const html = r(h(KriseEchtAnsicht, { lesung: { lief: true, dossiers: [entschieden("wartet_ja")] }, jetzt: JETZT }));
    for (const x of ['data-spalte="erreicht"', 'data-spalte="offen"', 'data-spalte="rueckzug"', "v2.krise.echt.kosten", "v2.krise.echt.chronik", "v2.krise.echt.belastung", 'data-gelesen="ja"'])
      expect(html).toContain(x);
    expect(html.split(PREIS_TEXT).length - 1).toBeGreaterThanOrEqual(3);
    expect(html).not.toMatch(/<select|\b(?:[2-9]|\d{2,})px/);
  });
  it("plusieurs dossiers : le plus récent non verworfen est montré ; titres par date, jamais par id", () => {
    const v = basis({ phase: "verworfen", erstellt_am: "2026-12-19T15:30:00+00:00" });
    const html = r(h(KriseEchtAnsicht, { lesung: { lief: true, dossiers: [v, entschieden("wartet_ja")] }, jetzt: JETZT }));
    expect(html).toContain("Dossier vom 19.12.2026 16:30");
    expect(html).toContain("Auftrag: wartet auf ein Ja");
  });
  it("lecture en cours / vide / sans droit / clé du dossier éteinte / échec : un texte, jamais un faux dossier", () => {
    expect(leseSatz(null)).toBe("Dossiers werden gelesen …");
    expect(leseSatz({ lief: true, dossiers: [] })).toBe("Kein Entscheidungsdossier gespeichert.");
    expect(leseSatz({ lief: false, grund: "kein_recht" })).toBe("nicht freigegeben");
    expect(leseSatz({ lief: false, grund: "aus" })).toBe("Entscheidungsdossiers sind aus: nicht gelesen");
    expect(leseSatz({ lief: false, grund: "server" })).toBe("Dossiers nicht gelesen");
    const html = r(h(KriseEchtAnsicht, { lesung: { lief: false, grund: "server" } }));
    expect(html).toContain('data-gelesen="nein"');
    expect(html).not.toMatch(/Schon erreicht/);
  });
  it("kriseEchtLesen : sans profil du bureau, AUCUN appel ; clé du dossier éteinte, aucun appel ; AN + bureau → la RPC de lecture", async () => {
    const appels = [];
    const rpc = async (n, a) => { appels.push([n, a]); return [entschieden("wartet_ja")]; };
    karte(AN);
    expect(await kriseEchtLesen({ rpc, buero: () => false })).toEqual({ lief: false, grund: "kein_recht" });
    expect(appels).toEqual([]);
    karte({ [V2_KRISE_ECHT_SCHALTER]: "an" });
    expect((await kriseEchtLesen({ rpc, buero: () => true })).grund).toBe("aus");
    expect(appels).toEqual([]);
    karte(AN);
    const r1 = await kriseEchtLesen({ rpc, buero: () => true });
    expect(r1.lief).toBe(true);
    expect(appels).toEqual([["zwilling_entscheidungen_lesen", { p_id: null }]]);
    expect((await kriseEchtLesen({ rpc: async () => { throw new Error("x"); }, buero: () => true })).lief).toBe(false);
  });
});

describe("⑨ relecture K-ROUGES-A : un compte Mitarbeiter (non bureau) ne voit RIEN, clé AN", () => {
  it("MA + clé AN → rendu vide (ni carte titrée, ni « nicht freigegeben ») ; lecture refusée → rendu vide aussi", () => {
    karte(AN);
    const appels = [];
    const ma = { rpc: async (...a) => { appels.push(a); return []; }, buero: () => false, jetzt: () => JETZT };
    expect(r(h(KriseEcht1640, { dienste: ma }))).toBe("");
    expect(r(h(KriseEcht1640, { dienste: { ...ma, buero: () => { throw new Error("x"); } } }))).toBe("");
    expect(r(h(KriseEchtAnsicht, { lesung: { lief: false, grund: "kein_recht" } }))).toBe("");
    expect(r(h(KriseEchtAnsicht, { lesung: { lief: true, dossiers: [], grund: "nicht_buero" } }))).toBe("");
    expect(appels).toEqual([]);
    expect(r(h(KriseEcht1640, { dienste: { ...ma, buero: () => true } }))).toContain("v2.krise.echt.1640");   // contre-épreuve : bureau → la carte
  });
});
