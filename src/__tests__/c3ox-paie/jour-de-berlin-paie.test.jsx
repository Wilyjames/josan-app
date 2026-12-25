// ============================================================
//  M9 c3ox-paie (30.11.2026) — LE JOUR DE BERLIN DANS LES TROIS LIEUX RESTÉS EN STOP « PAIE ».
//  ① src/lib/smart/verbunden.js — `welt.jetzt` (un INSTANT quand il vient de menueWelt : App.jsx `jetzt:new Date().toISOString()`,
//     remis au volet Verbunden du dossier) réduit à un jour par `.slice(0, 10)` : l.482, 506, 846, 1019 ; `z.von` (instant,
//     fuhrpark/logic.js l.339) l.1024 ; et l.433, 1097 l'instant BRUT passé comme `heute` à `lohnAnomalien`, qui le compare
//     au JOUR d'une Schicht (`s.datum > heute`) — PruefassistentPanel et LohnBereich lui passent `heuteIso()`.
//  ② src/modules/statistik/components/WirtschaftCockpit.jsx l.764 — le jour d'une étape du Verlauf d'une Entscheidung (`ts`, un instant).
//  ③ src/modules/antraege/timeline.js l.450, 457 — `liegengebliebene` : `heute` (Date → toISOString) et `updatedAt`/`createdAt`
//     réduits au jour UTC ; appelée sans `heute` par SonstigeAntraegeBereich.jsx:518 (tous les types : Tausch ET Vorschuss).
//  Cas obligatoires (REGLES-UTC) : hiver 00:30 à Berlin = …T23:30:00Z la veille ; été 01:30 à Berlin = …T23:30:00Z ;
//  la bascule du 25.10 ; un instant sans fuseau (lu en UTC) ; un jour seul inchangé ; un illisible.
//  ROUGE sur eab71a3d38, VERT sur la pointe, sous TZ=UTC et sous TZ=Europe/Berlin. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import { verbundenFuer } from "../../lib/smart/verbunden.js";
import VerbundenPanel from "../../modules/smart/components/VerbundenPanel.jsx";
import { lohnZeilenAus, lohnAnomalien } from "../../modules/lohn/pruefassistent.js";
import { liegengebliebene } from "../../modules/antraege/timeline.js";
import SonstigeAntraegeBereich from "../../modules/antraege/components/SonstigeAntraegeBereich.jsx";
import * as Cockpit from "../../modules/statistik/components/WirtschaftCockpit.jsx";

const lies = (rel) => readFileSync(path.join(process.cwd(), rel), "utf8");
const nachTitel = (r) => Object.fromEntries(r.gruppen.map((g) => [g.titel, g]));

// Les instants des cas obligatoires (jour de Berlin ≠ jour UTC, sauf le jour seul)
const HIVER = "2026-11-30T23:30:00Z";        // 01.12 00:30 à Berlin (CET)
const ETE = "2026-07-14T23:30:00Z";          // 15.07 01:30 à Berlin (CEST)
const BASCULE = "2026-10-24T22:30:00Z";      // 25.10 00:30 à Berlin, encore en CEST (la bascule est à 03:00)
const BASCULE_APRES = "2026-10-25T23:30:00Z"; // 26.10 00:30 à Berlin, déjà en CET
const OHNE_ZONE = "2026-11-30T23:30:00";     // sans fuseau : lu en UTC → 01.12 à Berlin
const NUR_TAG = "2026-11-20";                // un jour seul : il reste le 20
const KAPUTT = "kaputt-2026";

afterEach(() => { vi.useRealTimers(); queryClient.clear(); });

// ============================================================
//  ① VERBUNDEN
// ============================================================
const PERSON = { art: "person", name: "Testa Muster" };
const STAMM = { mitarbeiter: [{ id: "ma-x1", name: "Testa Muster" }] };

/** une Unterkunft inventée, occupée à partir du jour `von` */
const haus = (von) => [{ id: "u-x", name: "Haus Erfunden", baustelle: "Baustelle Erfunden",
  belegungen: [{ name: "Testa Muster", von, bis: "2026-12-31", bett: "B1" }] }];

describe("① verbunden.js — le jour de `jetzt` est celui de Berlin", () => {
  const faelle = [
    ["hiver, 00:30 à Berlin", HIVER, "2026-12-01"],
    ["été, 01:30 à Berlin", ETE, "2026-07-15"],
    ["bascule du 25.10, 00:30 (CEST)", BASCULE, "2026-10-25"],
    ["lendemain de la bascule, 00:30 (CET)", BASCULE_APRES, "2026-10-26"],
    ["instant sans fuseau (lu en UTC)", OHNE_ZONE, "2026-12-01"],
  ];
  for (const [wort, jetzt, tag] of faelle) {
    it(`l.482 Unterkunft de la personne — ${wort}`, () => {
      const g = nachTitel(verbundenFuer(PERSON, { jetzt, unterkuenfte: haus(tag) }))["Unterkunft"];
      expect(g.gelesen).toBe(true);
      expect(g.eintraege.length, `logée à partir du ${tag} : à ${jetzt} elle y dort déjà`).toBe(1);
    });
    it(`l.506 Fahrzeug de la personne — ${wort}`, () => {
      const welt = { jetzt, stammdaten: STAMM, fahrzeuge: [{ id: "f-x", kennzeichen: "XX-ZZ 1" }],
        fzZuordnungen: [{ mitarbeiterId: "ma-x1", fahrzeugId: "f-x", von: tag, bis: "" }] };
      const g = nachTitel(verbundenFuer(PERSON, welt))["Fahrzeug"];
      expect(g.eintraege.map((e) => e.namen).flat()).toContain("XX-ZZ 1");
    });
    it(`l.846 Unterkünfte de la Baustelle (koepfeAm) — ${wort}`, () => {
      const g = nachTitel(verbundenFuer({ art: "baustelle", name: "Baustelle Erfunden" },
        { jetzt, unterkuenfte: haus(tag) }))["Unterkünfte"];
      expect(g.eintraege[0].zahl, "une tête cette nuit-là").toBe(1);
    });
    it(`l.1019 Fahrer du véhicule — ${wort}`, () => {
      const welt = { jetzt, stammdaten: STAMM,
        fzZuordnungen: [{ mitarbeiterId: "ma-x1", fahrzeugId: "f-x", von: tag, bis: "" }] };
      const g = nachTitel(verbundenFuer({ art: "fahrzeug", id: "f-x" }, welt))["Fahrer"];
      expect(g.eintraege.length).toBe(1);
      expect(g.eintraege[0].namen).toContain("Testa Muster");
    });
    it(`l.1024 « Fährt dieses Fahrzeug » nomme le jour de Berlin du début (z.von, un instant) — ${wort}`, () => {
      const welt = { jetzt: "2026-12-31T12:00:00Z", stammdaten: STAMM,
        fzZuordnungen: [{ mitarbeiterId: "ma-x1", fahrzeugId: "f-x", von: jetzt, bis: "" }] };
      const g = nachTitel(verbundenFuer({ art: "fahrzeug", id: "f-x" }, welt))["Fahrer"];
      expect(g.eintraege[0].namen).toEqual(["Testa Muster", tag]);
    });
  }

  it("un jour seul reste ce jour (« 2026-11-20 » ne devient pas le 19)", () => {
    const g = nachTitel(verbundenFuer(PERSON, { jetzt: NUR_TAG, unterkuenfte: haus(NUR_TAG) }))["Unterkunft"];
    expect(g.eintraege.length).toBe(1);
    const avant = nachTitel(verbundenFuer(PERSON, { jetzt: NUR_TAG, unterkuenfte: haus("2026-11-21") }))["Unterkunft"];
    expect(avant.eintraege.length, "le 21 n'est pas encore là le 20").toBe(0);
    const welt = { jetzt: "2026-12-31T12:00:00Z", stammdaten: STAMM,
      fzZuordnungen: [{ mitarbeiterId: "ma-x1", fahrzeugId: "f-x", von: NUR_TAG, bis: "" }] };
    expect(nachTitel(verbundenFuer({ art: "fahrzeug", id: "f-x" }, welt))["Fahrer"].eintraege[0].namen)
      .toEqual(["Testa Muster", NUR_TAG]);
  });

  it("un illisible : rien n'est inventé, rien ne tombe", () => {
    const g = nachTitel(verbundenFuer(PERSON, { jetzt: KAPUTT, unterkuenfte: haus("2026-11-01") }))["Unterkunft"];
    expect(g.gelesen).toBe(true);
    expect(g.eintraege).toEqual([]);
    const f = nachTitel(verbundenFuer({ art: "fahrzeug", id: "f-x" }, { jetzt: KAPUTT, stammdaten: STAMM,
      fzZuordnungen: [{ mitarbeiterId: "ma-x1", fahrzeugId: "f-x", von: "2026-11-01", bis: "" }] }))["Fahrer"];
    expect(f.eintraege).toEqual([]);
  });

  it("le volet RENDU (VerbundenPanel) dit le jour de Berlin du début de la Zuordnung — hiver, 00:30", () => {
    const welt = { jetzt: "2026-12-02T12:00:00Z", stammdaten: STAMM,
      fzZuordnungen: [{ mitarbeiterId: "ma-x1", fahrzeugId: "f-x", von: HIVER, bis: "" }] };
    const html = renderToStaticMarkup(<VerbundenPanel ergebnis={verbundenFuer({ art: "fahrzeug", id: "f-x" }, welt)} />);
    expect(html).toContain("2026-12-01");
    expect(html).not.toContain("2026-11-30");
  });
});

// ------------------------------------------------------------
//  ① bis — LE LOHN DU VOLET : `heute` de lohnAnomalien est le jour de Berlin, comme au Prüfassistent.
// ------------------------------------------------------------
/** un mois de paie INVENTÉ : une ligne, une Schicht au jour `tag`, 8 h, 160 € (aucune vraie personne) */
const lohnRes = (tag) => ({ monat: tag.slice(0, 7), rows: [{ maId: "ma-x1", name: "Testa Muster", netMin: 480, brutto: 160,
  zuschlagSum: 0, katStunden: 0, rows: [{ id: "e1", date: tag, baustelle: "Baustelle Erfunden", durchgefuehrt: true,
    L: { netMin: 480, von: "07:00", bis: "15:00" } }] }] });
const typen = (g) => g.eintraege.map((e) => e.text);

describe("① bis verbunden.js l.433 et l.1097 — la Schicht du jour n'est pas « in der Zukunft » à 00:30", () => {
  const faelle = [["hiver", HIVER, "2026-12-01"], ["été", ETE, "2026-07-15"], ["bascule du 25.10", BASCULE, "2026-10-25"],
    ["sans fuseau", OHNE_ZONE, "2026-12-01"]];
  for (const [wort, jetzt, tag] of faelle) {
    it(`Lohn des Monats (personne) — ${wort}`, () => {
      const welt = { jetzt, lohnRes: lohnRes(tag), lohnabzuege: [], stammdaten: STAMM };
      const g = nachTitel(verbundenFuer(PERSON, welt))["Lohn des Monats"];
      expect(typen(g)).not.toContain("zukunft_gezaehlt");
      // le même juge, au même jour que le Prüfassistent (heuteIso() = le jour de Berlin)
      const panel = lohnAnomalien(lohnZeilenAus({ res: lohnRes(tag), vorschuesse: [], kraftstoff: [], sd: STAMM }), null, tag)
        .map((a) => a.typ);
      expect(typen(g).filter((t) => t !== "Keine Abweichung im Lohn")).toEqual(panel);
    });
    it(`Anomalien des Monats — ${wort}`, () => {
      const welt = { jetzt, lohnRes: lohnRes(tag), lohnabzuege: [], stammdaten: STAMM };
      const g = nachTitel(verbundenFuer({ art: "monat", monat: tag.slice(0, 7) }, welt))["Anomalien des Monats"];
      expect(g.eintraege.flatMap((e) => e.namen)).not.toContain("zukunft_gezaehlt");
    });
  }
  it("une Schicht du LENDEMAIN reste « in der Zukunft » (la règle n'a pas bougé)", () => {
    const welt = { jetzt: HIVER, lohnRes: lohnRes("2026-12-02"), lohnabzuege: [], stammdaten: STAMM };
    expect(typen(nachTitel(verbundenFuer(PERSON, welt))["Lohn des Monats"])).toContain("zukunft_gezaehlt");
  });
  it("un jour seul : inchangé ; un illisible : aucune date, donc aucun jugement « Zukunft »", () => {
    const tag = nachTitel(verbundenFuer(PERSON, { jetzt: NUR_TAG, lohnRes: lohnRes("2026-11-21"), lohnabzuege: [], stammdaten: STAMM }))["Lohn des Monats"];
    expect(typen(tag)).toContain("zukunft_gezaehlt");
    const gleich = nachTitel(verbundenFuer(PERSON, { jetzt: NUR_TAG, lohnRes: lohnRes(NUR_TAG), lohnabzuege: [], stammdaten: STAMM }))["Lohn des Monats"];
    expect(typen(gleich)).not.toContain("zukunft_gezaehlt");
    const kaputt = nachTitel(verbundenFuer(PERSON, { jetzt: KAPUTT, lohnRes: lohnRes("2026-12-02"), lohnabzuege: [], stammdaten: STAMM }))["Lohn des Monats"];
    expect(typen(kaputt)).not.toContain("zukunft_gezaehlt");
  });
});

// ============================================================
//  ② WIRTSCHAFT-COCKPIT l.764 — le jour d'une étape du Verlauf
// ============================================================
describe("② WirtschaftCockpit.jsx l.764 — le Verlauf d'une Entscheidung dit le jour de Berlin", () => {
  const tag = (x) => (typeof Cockpit.c3oxPaieTag === "function" ? Cockpit.c3oxPaieTag(x) : String(x || "").slice(0, 10));
  it("la ligne du Verlauf passe par le juge du jour (et plus par les dix premiers caractères)", () => {
    const src = lies("src/modules/statistik/components/WirtschaftCockpit.jsx").split("\n");
    const stellen = src.map((z, n) => [z, n]).filter(([z]) => z.includes("{c3oxPaieTag(v.ts)}"));   // 25.12 : trouvée par ce qu'elle dit, plus par son numéro (hier src[775])
    expect(stellen, "exactement une ligne du Verlauf").toHaveLength(1);
    expect(stellen[0][0]).not.toContain('String(v.ts || "").slice(0, 10)');
    expect(src.join("\n")).not.toMatch(/\{"\s"\}\{String\(v\.ts \|\| ""\)\.slice\(0, 10\)\}/);   // nulle part ailleurs l'ancien jour UTC
  });
  it.each([
    ["hiver, 00:30 à Berlin", "2026-11-30T23:30:00.000Z", "2026-12-01"],
    ["été, 01:30 à Berlin", "2026-07-14T23:30:00.000Z", "2026-07-15"],
    ["bascule du 25.10 (CEST)", "2026-10-24T22:30:00.000Z", "2026-10-25"],
    ["lendemain de la bascule (CET)", BASCULE_APRES, "2026-10-26"],
    ["instant sans fuseau (lu en UTC)", OHNE_ZONE, "2026-12-01"],
    ["une Date", new Date(HIVER), "2026-12-01"],
    ["un jour seul inchangé", NUR_TAG, NUR_TAG],
    ["un illisible", KAPUTT, ""],
    ["rien", undefined, ""],
  ])("%s", (_wort, ts, erwartet) => {
    expect(tag(ts)).toBe(erwartet);
  });
});

// ============================================================
//  ③ ANTRÄGE — `liegengebliebene` (timeline.js l.449), tous les types, Vorschuss compris
// ============================================================
const OFFEN = ["beantragt", "kollege", "pruefung", "rueckfrage", "genehmigt"];
const antrag = (typ, status, createdAt, extra = {}) => ({ id: `a-${typ}-${status}`, typ, status, createdAt,
  mitarbeiterId: "ma-x1", name: "Testa Muster", ...(typ === "vorschuss" ? { betrag: 50, grund: "erfunden" } : {}), ...extra });

describe("③ timeline.js l.450/457 — « seit N Tag(en) » se compte en jours de Berlin", () => {
  const faelle = [
    // [wort, heute, seit (createdAt), tage attendus]
    ["hiver : heute 01.12 00:30 à Berlin", HIVER, "2026-11-28T10:00:00Z", 3],
    ["hiver : déposé le 28.11 à 00:30 à Berlin", "2026-12-01T10:00:00Z", "2026-11-27T23:30:00Z", 3],
    ["été : heute 15.07 01:30 à Berlin", ETE, "2026-07-12T08:00:00Z", 3],
    ["bascule : déposé le 25.10 à 00:30 (CEST)", "2026-10-28T10:00:00Z", BASCULE, 3],
    ["bascule : heute 28.10 00:30, déposé le 25.10", "2026-10-27T23:30:00Z", "2026-10-25T10:00:00Z", 3],
    ["sans fuseau (lu en UTC)", "2026-12-01T10:00:00Z", "2026-11-27T23:30:00", 3],
  ];
  for (const typ of ["tausch", "vorschuss"]) {
    for (const [wort, heute, seit, tage] of faelle) {
      it(`${typ} — ${wort}`, () => {
        const liste = OFFEN.map((s) => antrag(typ, s, seit));
        const r = liegengebliebene(liste, { heute });
        expect(r.map((a) => [a.status, a.tage]), `tous les statuts ouverts d'un ${typ}`)
          .toEqual(OFFEN.map((s) => [s, tage]));
        expect(r[0].text).toBe(`${r[0].wort} seit ${tage} Tag(en)`);
      });
    }
    it(`${typ} — heute en Date (00:30 à Berlin, hiver)`, () => {
      expect(liegengebliebene([antrag(typ, "beantragt", "2026-11-28T10:00:00Z")], { heute: new Date(HIVER) })
        .map((a) => a.tage)).toEqual([3]);
    });
    it(`${typ} — updatedAt l'emporte sur createdAt, au jour de Berlin`, () => {
      const a = antrag(typ, "pruefung", "2026-11-01T10:00:00Z", { updatedAt: "2026-11-27T23:30:00Z" });
      expect(liegengebliebene([a], { heute: "2026-12-01T10:00:00Z" }).map((x) => x.tage)).toEqual([3]);
    });
    it(`${typ} — un jour seul inchangé`, () => {
      expect(liegengebliebene([antrag(typ, "beantragt", "2026-11-17")], { heute: NUR_TAG }).map((a) => a.tage)).toEqual([3]);
    });
    it(`${typ} — un illisible : rien ne dort, rien ne tombe`, () => {
      expect(liegengebliebene([antrag(typ, "beantragt", "2026-11-01T10:00:00Z")], { heute: KAPUTT })).toEqual([]);
      expect(liegengebliebene([antrag(typ, "beantragt", KAPUTT)], { heute: HIVER })).toEqual([]);
    });
  }
  it("un Antrag clos ne dort jamais (la liste des ouverts n'a pas bougé)", () => {
    const clos = ["abgelehnt", "abgezogen", "umgesetzt", "entfallen"].map((s) => antrag("vorschuss", s, "2026-11-01T10:00:00Z"));
    expect(liegengebliebene(clos, { heute: HIVER })).toEqual([]);
  });
});

describe("③ bis SonstigeAntraegeBereich.jsx:518 — `liegengebliebene(offen)` sans `heute` : l'horloge, au jour de Berlin", () => {
  it("l'appel est toujours celui-là (aucun `heute` passé : c'est l'horloge qui décide)", () => {
    expect(lies("src/modules/antraege/components/SonstigeAntraegeBereich.jsx").split("\n")[517])
      .toContain("const schlaeft = liegengebliebene(offen);");
  });
  it.each([["hiver, 01.12 00:30 à Berlin", HIVER, "2026-11-28T10:00:00Z"], ["été, 15.07 01:30 à Berlin", ETE, "2026-07-12T08:00:00Z"],
    ["bascule, 28.10 00:30 (CET), déposé le 25.10", "2026-10-27T23:30:00Z", "2026-10-25T10:00:00Z"]])(
    "horloge figée — %s : dort depuis 3 jours", (_w, uhr, seit) => {
      vi.useFakeTimers(); vi.setSystemTime(new Date(uhr));
      expect(liegengebliebene([antrag("tausch", "beantragt", seit), antrag("vorschuss", "beantragt", seit)]).map((a) => a.tage))
        .toEqual([3, 3]);
    });
  it("le chip « ⏳ N liegen zu lange » est RENDU sous Tausch ET sous Vorschuss — 01.12 00:30 à Berlin", () => {
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date(HIVER));
    const antraege = [antrag("tausch", "beantragt", "2026-11-28T10:00:00Z", { id: "t1" }),
      antrag("vorschuss", "beantragt", "2026-11-28T10:00:00Z", { id: "v1" })];
    queryClient.setQueryData(["sonstige_antraege", "uebersicht"], { antraege, checkins: [] });
    queryClient.setQueryData(["sonstige_antraege", "papierkorb"], []);
    const html = renderToStaticMarkup(<QueryClientProvider client={queryClient}>
      <SonstigeAntraegeBereich drole="master" toast={() => {}} /></QueryClientProvider>);
    const chips = html.match(/⏳ \d+ liegen zu lange/g) || [];
    expect(chips).toEqual(["⏳ 1 liegen zu lange", "⏳ 1 liegen zu lange"]);
  });
});
