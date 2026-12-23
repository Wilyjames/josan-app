// ============================================================
//  30.10.2026 · K3-FIX W1-e Urlaub — Audit 19-H2, 18-H2, 18-H3, 02-H2, 02-K3.
//  Teil 1 spielt die echten Türen (Repository, Glocke) und war vor dem Fix rot.
//  Teil 2 prüft die neuen reinen Regeln (Vorschau, Texte, Anspruch).
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verwaltungRepository } from "../../verwaltung/repository.js";
import { urlaubRest } from "../../verwaltung/logic.js";
import { notificationsRepository } from "../../notifications/repository.js";
import { zielErreichbar } from "../../notifications/logic.js";
import { krankImUrlaubWirkung } from "../wirkung.js";
import { KRANK_IM_URLAUB_EMPFAENGER } from "../logic.js";
import { ALLE_PROFILE, ansichtenVon } from "../../../lib/roles.js";
import { urlaubGenehmigungVorschau, vorschauZeile, genehmigungDetails, stornoDetails,
  bezahltNichtVomKonto, urlaubKontoZiel } from "../urlaubGenehmigung.js";
import { anspruchZumSpeichern, anspruchQuelle, anspruchHinweis } from "../../verwaltung/urlaubAnspruch.js";
import { readFileSync } from "node:fs";

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); });
const JETZT = new Date("2026-06-15T12:00:00");
const konto = async (id) => ((await verwaltungRepository.uebersicht()).urlaubKonto || {})[id];

describe("19-H2 · ein leerer Anspruch bleibt „aus Stammdaten/Vertrag“", () => {
  it("① leeres Feld wird als \"\" gespeichert, nicht als 0 — der Rest folgt dem Standard", async () => {
    await verwaltungRepository.urlaubSpeichern("w1e-m1", { anspruch: "", genommen: 5, uebertrag: 0, jahr: 2026 }, "Bank");
    const k = await konto("w1e-m1");
    expect(k.anspruch).toBe("");
    expect(urlaubRest(k, JETZT, 24)).toBe(19);
    // „Urlaub/J.“ 24 → 30 in den Stammdaten: der Rest zieht mit.
    expect(urlaubRest(k, JETZT, 30)).toBe(25);
  });
  it("② ein früher fest gespeicherter Standard wird beim Speichern wieder \"\"", async () => {
    await verwaltungRepository.urlaubSpeichern("w1e-m2", { anspruch: 24, genommen: 0, uebertrag: 0, jahr: 2026 }, "Bank");
    expect((await konto("w1e-m2")).anspruch).toBe(24);
    await verwaltungRepository.urlaubSpeichern("w1e-m2", { anspruch: anspruchZumSpeichern("24", 24), genommen: 0, uebertrag: 0, jahr: 2026,
      basis: { anspruch: 24, genommen: 0, uebertrag: 0 } }, "Bank");
    expect((await konto("w1e-m2")).anspruch).toBe("");
  });
  it("③ eine echte Abweichung bleibt eine Zahl", async () => {
    await verwaltungRepository.urlaubSpeichern("w1e-m3", { anspruch: anspruchZumSpeichern("28", 24), genommen: 0, uebertrag: 0, jahr: 2026 }, "Bank");
    expect((await konto("w1e-m3")).anspruch).toBe(28);
  });
  it("④ das Formular schickt die Abweichung, nicht `?? 0`", () => {
    const src = readFileSync("src/modules/verwaltung/components/VerwaltungBereich.jsx", "utf8");
    expect(src).not.toMatch(/anspruch: zahl\(entwurf\.anspruch\) \?\? 0/);
    expect(src).toMatch(/anspruchZumSpeichern\(entwurf\.anspruch, entwurf\.std\)/);
  });
});

// ----------------------------------------------------------------
//  31.10.2026 · Zug r363.4s — DIE REGEL BLEIBT, DIE MATRIX IST NICHT MEHR
//  FESTGESCHRIEBEN. Diese Klausel verlangte wörtlich
//  `an("lohn").ziel === { view: "abwesenheiten" }`. Das war am 30.10 richtig:
//  Lohn hatte „Urlaub“ (`urlaubverw`) nicht im Menü, also wich die Glocke auf
//  die Abwesenheiten aus. Mit `60220d982` (feat(qcm-los-r1) · Inhaber-Entscheid
//  B7, « la paie voit les jours des congés ») steht `urlaubverw` jetzt in
//  `DISPO_ALLOW.lohn` (`src/lib/roles.js:198`) — gemessen je Rolle: von den
//  fünfzehn Profilen hat sich NUR `lohn` bewegt (urlaubverw unerreichbar →
//  erreichbar), alle anderen stehen wie auf der Zugbasis `0f1b13f0c`.
//
//  Das Ziel ist also erreichbar, und der Code hatte recht: `urlaubKontoZiel`
//  liest `ansichtenVon(rolle)` und wählt je Rolle. Rot war die ZUSICHERUNG,
//  nicht die Regel — sie hatte eine Momentaufnahme der Rechte-Matrix
//  eingefroren, die ein Inhaber-Entscheid verschieben darf.
//
//  Darum misst die Klausel jetzt, was sie überschrieben hat: JEDE
//  angeschriebene Rolle bekommt ein Ziel, das sie öffnen kann — und zwar
//  genau das, was `urlaubKontoZiel(ansichtenVon(rolle))` für sie ergibt. Kein
//  Rollenname und kein Schirmname steht mehr fest; verschiebt die Matrix sich
//  wieder, zieht die Bank mit, statt zu lügen. Welcher Schirm bei welcher
//  Sicht gewählt wird, hält Klausel ② rein und unverändert fest.
// ----------------------------------------------------------------
describe("18-H3 · die Glocke „Urlaubskonto prüfen“ hat für jede Rolle ein erreichbares Ziel", () => {
  it("① jede angeschriebene Rolle bekommt das Ziel, das ihr Menü hergibt — und kann es öffnen", () => {
    const gesendet = [];
    const spy = vi.spyOn(notificationsRepository, "sende").mockImplementation(async (n) => { gesendet.push(n); return n; });
    try {
      const urlaub = { id: "w1e-u", typ: "urlaub", status: "genehmigt", name: "BANK-MA", von: "2026-08-17", bis: "2026-08-19" };
      const r = krankImUrlaubWirkung({ id: "w1e-k", typ: "krank", name: "BANK-MA", von: "2026-08-18", bis: "2026-08-18" }, { antraege: [urlaub] });
      expect(r.tage).toBe(1);
    } finally { spy.mockRestore(); }
    const an = (rolle) => gesendet.find((n) => n.an === "dispo:" + rolle);
    //  Die Glocke schreibt wirklich jede Rolle an, die sie angehen soll.
    expect(KRANK_IM_URLAUB_EMPFAENGER.length, "die Glocke hat Empfänger").toBeGreaterThan(1);
    for (const rolle of KRANK_IM_URLAUB_EMPFAENGER) {
      const n = an(rolle);
      expect(n, `die Glocke erreicht « ${rolle} »`).toBeTruthy();
      //  Erreichbar — das ist die Regel, und sie gilt ohne Ausnahme.
      expect(zielErreichbar(n, { art: "dispo", drole: rolle }), `« ${rolle} » kann sein Ziel öffnen`).toBe(true);
      //  Und es ist das Ziel aus SEINEM Menü, nicht ein fest notiertes.
      const erwartet = urlaubKontoZiel(ansichtenVon(rolle));
      if (erwartet) expect(n.ziel, `Ziel von « ${rolle} »`).toEqual(erwartet);
      else expect(n.ziel, `« ${rolle} » hat keinen passenden Schirm — dann kein toter Klick`).toBeUndefined();
      //  Ein Ziel, das die Rolle hat, ist auch ein Schirm, den sie hat.
      if (n.ziel) expect(ansichtenVon(rolle), `« ${rolle} » hat ${n.ziel.view} im Menü`).toContain(n.ziel.view);
    }
    //  UND DAS ZIEL WIRD WIRKLICH JE ROLLE GERECHNET, nicht notiert.
    //  Gemessene Lücke (31.10.2026, Mutation M5 dieser Nachlese): schreibt man
    //  in die Glocke ein festes `ziel: { view: "urlaubverw" }`, bleiben alle
    //  Zusicherungen oben GRÜN — denn beide Empfänger (`KRANK_IM_URLAUB_
    //  EMPFAENGER`) erreichen diesen Schirm heute zufällig beide. Auf den
    //  Daten dieser Glocke ist „je Rolle gerechnet“ von „fest auf den Wert,
    //  den beide teilen“ nicht zu unterscheiden. Also wird es dort geprüft,
    //  wo es steht: die Glocke muss ihr Ziel aus `ansichtenVon(rolle)`
    //  holen. Der Tag, an dem ein Empfänger den Schirm verliert oder ein
    //  dritter ohne ihn dazukommt, wäre sonst ein toter Klick, den keine Bank
    //  gesehen hätte.
    //  Nur DIESE Glocke: die Freigabe-Glocke (:92) trägt mit Recht ein festes
    //  Ziel, sie schreibt genau eine Rolle an.
    const quelle = readFileSync("src/modules/abwesenheit/wirkung.js", "utf8");
    const i0 = quelle.indexOf("for (const rolle of KRANK_IM_URLAUB_EMPFAENGER)");
    expect(i0, "die Schleife der Glocke steht in wirkung.js").toBeGreaterThan(-1);
    const glocke = quelle.slice(i0, quelle.indexOf("\n  sage(", i0) + 1 || undefined);
    expect(glocke, "die Glocke rechnet ihr Ziel je Rolle")
      .toMatch(/ziel: urlaubKontoZiel\(ansichtenVon\(rolle\)\)/);
    expect(glocke, "und notiert keinen Schirm fest")
      .not.toMatch(/ziel: \{ view: "/);
  });

  //  Und die Regel gilt für ALLE Profile, nicht nur für die angeschriebenen:
  //  was `urlaubKontoZiel` einer Rolle gibt, muss diese Rolle öffnen können —
  //  sonst gar nichts. Das ist die Zusicherung, die kein Inhaber-Entscheid
  //  brechen kann, ohne hier rot zu werden.
  it("①b für jedes Profil gilt: entweder ein Schirm aus seinem Menü, oder kein Ziel", () => {
    expect(ALLE_PROFILE.length, "die Profile kommen aus dem Katalog").toBeGreaterThan(10);
    for (const rolle of ALLE_PROFILE) {
      const z = urlaubKontoZiel(ansichtenVon(rolle));
      if (z) expect(ansichtenVon(rolle), `« ${rolle} » → ${z.view}`).toContain(z.view);
      else expect(z, `« ${rolle} » hat keinen der beiden Schirme`).toBeNull();
    }
  });
  it("② ohne passenden Schirm: kein Ziel statt eines toten Klicks", () => {
    expect(urlaubKontoZiel(["urlaubverw", "abwesenheiten"])).toEqual({ view: "urlaubverw" });
    expect(urlaubKontoZiel(["abwesenheiten"])).toEqual({ view: "abwesenheiten" });
    expect(urlaubKontoZiel(["plan"])).toBeNull();
  });
});

describe("02-K3 · der Text der Rückfrage folgt der Art", () => {
  const u = (art) => ({ id: "a", typ: "urlaub", name: "X", von: "2026-06-22", bis: "2026-06-26", art });
  it("① die alten festen Ternäre sind aus der Antragsliste raus", () => {
    const src = readFileSync("src/legacy/App.jsx", "utf8");
    expect(src).not.toMatch(/details:a\.typ==="urlaub"\s*\?tt\("Die beantragten Tage werden vom Urlaubskonto abgezogen/);
    expect(src).not.toMatch(/details:a\.typ==="urlaub"\s*\?tt\("Die Urlaubstage werden dem Konto wieder gutgeschrieben/);
  });
  it("② Urlaub zieht ab, Unbezahlt/Fortbildung/Sonstiges nicht", () => {
    expect(genehmigungDetails(u("Urlaub"), null)).toMatch(/vom Urlaubskonto abgezogen/);
    expect(genehmigungDetails(u(null), null)).toMatch(/vom Urlaubskonto abgezogen/);
    for (const art of ["Unbezahlt frei", "Fortbildung", "Sonstiges"])
      expect(genehmigungDetails(u(art), null)).not.toMatch(/werden vom Urlaubskonto abgezogen/);
    expect(genehmigungDetails(u("Sonstiges"), null)).toMatch(/bezahlt, aber NICHT vom Urlaubskonto/);
    expect(genehmigungDetails({ typ: "vorschuss" }, null)).toBe("Der Antrag wird genehmigt. Der Mitarbeiter wird benachrichtigt.");
  });
  it("③ Storno: nur eine anrechenbare Art schreibt Tage gut", () => {
    expect(stornoDetails(u("Urlaub"))).toMatch(/gutgeschrieben/);
    expect(stornoDetails(u("Fortbildung"))).not.toMatch(/gutgeschrieben/);
    expect(stornoDetails({ typ: "vorschuss" })).not.toMatch(/gutgeschrieben/);
  });
});

describe("02-H2 · Warnschild „bezahlt, nicht vom Konto“", () => {
  it("Sonstiges und Fortbildung ja, Urlaub und Unbezahlt nein", () => {
    expect(bezahltNichtVomKonto({ typ: "urlaub", art: "Sonstiges" })).toBe(true);
    expect(bezahltNichtVomKonto({ typ: "urlaub", art: "Fortbildung" })).toBe(true);
    expect(bezahltNichtVomKonto({ typ: "urlaub", art: "Urlaub" })).toBe(false);
    expect(bezahltNichtVomKonto({ typ: "urlaub", art: "Unbezahlt frei" })).toBe(false);
    expect(bezahltNichtVomKonto({ typ: "krank", art: "Sonstiges" })).toBe(false);
    expect(vorschauZeile(urlaubGenehmigungVorschau({ antrag: { typ: "urlaub", art: "Sonstiges" }, konto: {} })))
      .toBe("⚠ Sonstiges/Fortbildung = bezahlt, nicht vom Urlaubskonto");
  });
});

describe("18-H2 · Rest vorher → nachher bei der Genehmigung", () => {
  // 22.–26.06.2026 = Mo–Fr, 5 Werktage
  const antrag = { id: "neu", typ: "urlaub", art: "Urlaub", name: "X", von: "2026-06-22", bis: "2026-06-26" };
  it("① rechnet wie `urlaubVerbuchen`: Werktage, ohne Feiertage", () => {
    const v = urlaubGenehmigungVorschau({ antrag, konto: { jahr: 2026, genommen: 10 }, standard: 24, now: JETZT });
    expect(v).toMatchObject({ art: "anrechenbar", tage: 5, vorher: 14, nachher: 9, insMinus: false });
    expect(vorschauZeile(v)).toBe("Rest 14 → 9 (−5 Tage)");
    const f = urlaubGenehmigungVorschau({ antrag, konto: { jahr: 2026, genommen: 10 }, standard: 24, feiertage: ["2026-06-24"], now: JETZT });
    expect(f.tage).toBe(4);
  });
  it("② die Vorschau stimmt mit der echten Buchung überein", async () => {
    await verwaltungRepository.urlaubSpeichern("w1e-v", { anspruch: "", genommen: 10, uebertrag: 0, jahr: 2026 }, "Bank");
    const k = await konto("w1e-v");
    const v = urlaubGenehmigungVorschau({ antrag, konto: k, standard: 24, now: JETZT });
    const r = await verwaltungRepository.urlaubVerbuchen({ maId: "w1e-v", antragId: "neu", von: antrag.von, bis: antrag.bis, art: "Urlaub", akteur: "Bank" });
    expect(r.tage).toBe(v.tage);
    expect(urlaubRest(await konto("w1e-v"), JETZT, 24)).toBe(v.nachher);
  });
  it("③ ins Minus: Warnung", () => {
    const v = urlaubGenehmigungVorschau({ antrag, konto: { jahr: 2026, genommen: 22 }, standard: 24, now: JETZT });
    expect(v).toMatchObject({ vorher: 2, nachher: -3, insMinus: true });
    expect(vorschauZeile(v)).toMatch(/Konto geht ins Minus/);
    expect(genehmigungDetails(antrag, v)).toMatch(/Rest 2 → -3/);
  });
  it("③b Rest genau −1 ist schon Minus, genau 0 noch nicht", () => {
    expect(urlaubGenehmigungVorschau({ antrag, konto: { jahr: 2026, genommen: 20 }, standard: 24, now: JETZT }))
      .toMatchObject({ nachher: -1, insMinus: true });
    expect(urlaubGenehmigungVorschau({ antrag, konto: { jahr: 2026, genommen: 19 }, standard: 24, now: JETZT }))
      .toMatchObject({ nachher: 0, insMinus: false });
  });
  it("③c der Rest „vorher“ ist effektiv (n°235): verdrängte Tage zählen nicht als genommen", () => {
    const k = { jahr: 2026, genommen: 22, gebuchteAntraege: { alt: { tage: 3, tageListe: ["2026-03-02", "2026-03-03", "2026-03-04"], von: "2026-03-02", bis: "2026-03-04" } } };
    const belegtDurch = { "2026-03-03": "Krank", "2026-03-04": "Krank" };
    const ohne = urlaubGenehmigungVorschau({ antrag, konto: k, standard: 24, now: JETZT });
    const mit = urlaubGenehmigungVorschau({ antrag, konto: k, standard: 24, belegtDurch, now: JETZT });
    expect(ohne).toMatchObject({ vorher: 2, insMinus: true });
    expect(mit).toMatchObject({ vorher: urlaubRest(k, JETZT, 24, belegtDurch) });
    expect(mit.vorher).toBeGreaterThan(ohne.vorher);
  });
  it("④ schon gebuchte Tage zählen nicht doppelt, ein gebuchter Antrag nichts", () => {
    const k = { jahr: 2026, genommen: 2, gebuchteAntraege: { alt: { tage: 2, tageListe: ["2026-06-22", "2026-06-23"], von: "2026-06-22", bis: "2026-06-23" } } };
    expect(urlaubGenehmigungVorschau({ antrag, konto: k, standard: 24, now: JETZT }).tage).toBe(3);
    expect(urlaubGenehmigungVorschau({ antrag: { ...antrag, id: "alt" }, konto: k, standard: 24, now: JETZT }).art).toBe("schonGebucht");
  });
  it("⑤ kein Konto oder kein Anspruch: keine erfundene Zahl", () => {
    expect(vorschauZeile(urlaubGenehmigungVorschau({ antrag, konto: null, standard: 24 }))).toBe("Kein Urlaubskonto — die Tage werden gezählt, ein Konto ohne Anspruch wird angelegt");
    const v = urlaubGenehmigungVorschau({ antrag, konto: { jahr: 2026 }, standard: null, now: JETZT });
    expect(v.vorher).toBeNull();
    expect(vorschauZeile(v)).toMatch(/Rest unbekannt/);
  });
  it("⑥ Tage über den 31.12 gehen ins Folgejahr, nicht in diesen Rest", () => {
    const a = { ...antrag, von: "2026-12-28", bis: "2027-01-08" };
    const v = urlaubGenehmigungVorschau({ antrag: a, konto: { jahr: 2026, genommen: 0 }, standard: 24, now: JETZT });
    expect(v.tage + v.folgejahr).toBe(10);
    expect(v.tage).toBe(4);
    expect(vorschauZeile(v)).toBe("Rest 24 → 20 (−4 Tage) · dazu 6 Urlaubstage vom Konto 2027");
    const ganz = urlaubGenehmigungVorschau({ antrag: { ...antrag, von: "2027-01-18", bis: "2027-01-22" }, konto: { jahr: 2026, genommen: 0 }, standard: 28, now: JETZT });
    expect(vorschauZeile(ganz)).toBe("5 Urlaubstage vom Konto 2027 · Konto 2026 bleibt gleich (Rest 28)");
    expect(vorschauZeile({ ...ganz, folgejahr: 1, vorher: null })).toBe("1 Urlaubstag vom Konto 2027 · Konto 2026 bleibt gleich");
  });
});

describe("19-H2 · reine Regel für den Anspruch", () => {
  it("leer/gleich Standard → \"\", sonst Zahl; Quelle wird genannt", () => {
    expect(anspruchZumSpeichern("", 24)).toBe("");
    expect(anspruchZumSpeichern("  ", 24)).toBe("");
    expect(anspruchZumSpeichern(24, 24)).toBe("");
    expect(anspruchZumSpeichern("30", 24)).toBe(30);
    expect(anspruchZumSpeichern("0", 24)).toBe(0);
    expect(anspruchZumSpeichern("20", null)).toBe(20);
    expect(anspruchZumSpeichern("12,5", 24)).toBe("12,5");
    expect(anspruchQuelle({ urlaubTage: 30, vertrag: "vollzeit" })).toEqual({ wert: 30, quelle: "Stammdaten „Urlaub/J.“" });
    expect(anspruchHinweis({})).toMatch(/kein Standard/);
  });
});

describe("Antragskarte · die Zeile malt Rest und Warnschild", () => {
  it("Rest vorher → nachher und ⚠ bezahlt, nicht vom Konto", async () => {
    const { createElement } = await import("react");
    const { renderToStaticMarkup } = await import("react-dom/server");
    const { UrlaubVorschauZeile } = await import("../components/UrlaubGenehmigungZeile.jsx");
    const html = (v) => renderToStaticMarkup(createElement(UrlaubVorschauZeile, { v, id: "a1" }));
    expect(html({ art: "anrechenbar", tage: 5, folgejahr: 0, vorher: 2, nachher: -3, insMinus: true }))
      .toMatch(/Rest 2 → -3 \(−5 Tage\) · ⚠ Konto geht ins Minus/);
    expect(html({ art: "bezahltNichtVomKonto", tage: 0 })).toMatch(/Sonstiges\/Fortbildung = bezahlt, nicht vom Urlaubskonto/);
    expect(html(null)).toBe("");
  });
});
