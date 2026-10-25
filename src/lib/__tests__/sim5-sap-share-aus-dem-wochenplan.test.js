// ============================================================
//  25.10.2026 · HOTFIX (Wilfrid) — LA SAP-NUMMER ET LA SHARE-ID VIENNENT DU
//  WOCHENPLAN, PAS DES STAMMDATEN.
//
//  Mot de Wilfrid, 25.10 : « le SAP Nummer et le Share-ID doivent être pris du
//  Wochenplan, pas de Stammdaten ».
//
//  CE BANC REMPLACE `sim5-t5-a4-sap-share-ma-fiche-fuenf-sprachen` ET DIT
//  POURQUOI. Le train 5 (23.10, A4 #3) avait posé DEUX CHAMPS DE FICHE
//  (`sapNr`, `shareId`) saisis à l'écran Stammdaten ; l'ordre du 25.10 les
//  retire. Les clauses ①②③④ de l'ancien banc mesuraient cette saisie : elles
//  tombent avec elle, et leur contraire est mesuré ici (②). La clause ⑤ — les
//  libellés sont des NOMS dans les cinq langues, pas des verbes — reste vraie
//  mot pour mot et est reprise telle quelle (⑤).
//
//  CE QUI NE BOUGE PAS : la carte de Schicht lisait DEJA le plan (train 3,
//  `schichtModell` → `components/MaSchichtInfo.jsx`, banc
//  `sim5-a4-sap-share-ma-karte`) — rien n'y est touché.
//
//  DONNEES INVENTEES : « Sam Sakra », « Hugo Helfer », « SAP-4711 », « SH-99 ».
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import auto from "../../i18n.auto.js";
import { MA_KENNUNGEN, maKennungen, kennungenAusPlan, kennungWert } from "../maKennungen.js";

const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
const L = ["fr", "en", "tr", "pl", "ro"];

/** Une semaine du plan, réduite à ce que la lecture regarde. `pers[i].perDay[d]`
 *  porte la personne de la cellule, `days[d]` les numéros du n°107. */
const woche = (monday, tage) => ({ tag: "KW" + monday.slice(-2), monday, blocks: [{
  titles: ["Lohr Am Main"],
  days: tage.map((t) => ({ uhrzeit: t.uhrzeit || "07:00-17:00", sap: t.sap || "", shareId: t.shareId || "" })),
  pers: [{ perDay: tage.map((t) => (t.wer ? { gemeldet: t.wer.name, maId: t.wer.id || "" } : {})) }],
}] });
const SAM = { id: "m1", name: "Sam Sakra" };
const HUGO = { id: "m2", name: "Hugo Helfer" };

describe("① les deux champs nommés — et `feld` nomme le champ du WOCHENPLAN", () => {
  it("l'ordre, les libellés du dictionnaire et les ancres d'écran ne bougent pas", () => {
    expect(MA_KENNUNGEN.map((k) => k.feld), "les clés du JOUR du plan (lib/woche.js)").toEqual(["sap", "shareId"]);
    expect(MA_KENNUNGEN.map((k) => k.label)).toEqual(["SAP-Nr.", "Share-ID"]);
    expect(MA_KENNUNGEN.map((k) => k.anker)).toEqual(["sapnr", "shareid"]);
  });
  it("la valeur se nettoie sans se « corriger » : bords et blancs doublés, rien d'autre", () => {
    expect(kennungWert("  SH  99 ")).toBe("SH 99");
    expect(kennungWert(undefined)).toBe("");
  });
});

describe("② LA SAISIE DES STAMMDATEN EST RETIREE — une seule autorité de mot (n°326)", () => {
  it("plus aucun champ `sapNr`/`shareId` sur la ligne du Mitarbeiter", () => {
    expect(APP).not.toContain('data-testid="stammdaten-ma-sapnr"');
    expect(APP).not.toContain('data-testid="stammdaten-ma-shareid"');
    expect(APP).not.toMatch(/upd\(m\.id,"sapNr"/);
    expect(APP).not.toMatch(/upd\(m\.id,"shareId"/);
  });
  it("l'en-tête ne les nomme plus — « Urlaub/J. » est suivi du Konto, Sprache reste la 6e (banc S21)", () => {
    expect(APP).toContain('<th>{tt("Sprache / Language")}</th><th>{tt("Urlaub/J.")}</th>{isAdmin&&<th>{tt("Konto")}</th>}<th/>');
  });
  it("la fiche n'est plus lue : `maKennungen` reçoit le PLAN", () => {
    expect(APP).toContain("maKennungen(me,data.weeks)");
  });
});

describe("③ CE QUE LE PLAN PORTE, ET RIEN D'AUTRE", () => {
  it("les numéros du jour de SA Schicht, pas ceux d'un collègue", () => {
    const w = [woche("2026-10-26", [{ wer: SAM, sap: "SAP-4711", shareId: "SH-99" },
      { wer: HUGO, sap: "SAP-0000", shareId: "SH-00" }])];
    expect(kennungenAusPlan(SAM, w)).toEqual({ sap: "SAP-4711", shareId: "SH-99" });
    expect(kennungenAusPlan(HUGO, w)).toEqual({ sap: "SAP-0000", shareId: "SH-00" });
  });
  it("plusieurs chantiers : tous les numéros, la semaine la plus récente d'abord, sans doublon", () => {
    const w = [woche("2026-10-19", [{ wer: SAM, sap: "SAP-1" }]),
      woche("2026-10-26", [{ wer: SAM, sap: "SAP-2" }, { wer: SAM, sap: "SAP-2" }, { wer: SAM, sap: "SAP-3" }])];
    expect(kennungenAusPlan(SAM, w).sap).toBe("SAP-2 · SAP-3 · SAP-1");
  });
  it("jamais l'un pour l'autre : une Share-ID absente ne se remplit pas du SAP", () => {
    const k = maKennungen(SAM, [woche("2026-10-26", [{ wer: SAM, sap: "SAP-4711" }])]);
    expect(k[0].wert).toBe("SAP-4711");
    expect(k[1].wert).toBe("");
  });
  it("un plan muet, un plan absent, personne : du VIDE — l'écran dit « — », jamais inventé (F2)", () => {
    expect(maKennungen(SAM, [woche("2026-10-26", [{ wer: SAM }])]).map((k) => k.wert)).toEqual(["", ""]);
    expect(maKennungen(SAM, []).map((k) => k.wert)).toEqual(["", ""]);
    expect(maKennungen(SAM, null).map((k) => k.wert)).toEqual(["", ""]);
    expect(maKennungen(null, null).map((k) => k.wert)).toEqual(["", ""]);
  });
  it("une semaine ancienne sans `maId` se reconnaît au nom (n°321) ; avec `maId`, l'homonyme ne décide de rien", () => {
    const sansId = [woche("2026-10-26", [{ wer: { name: "Sam Sakra" }, sap: "SAP-ALT" }])];
    expect(kennungenAusPlan(SAM, sansId).sap).toBe("SAP-ALT");
    const homonyme = [woche("2026-10-26", [{ wer: { id: "autre", name: "Sam Sakra" }, sap: "SAP-FREMD" }])];
    expect(kennungenAusPlan(SAM, homonyme).sap).toBe("");
  });
  it("la personne REMPLACÉE ne les lit pas, la remplaçante si (`effektiveZelle` : abgerechnet prime)", () => {
    const w = [{ monday: "2026-10-26", blocks: [{ days: [{ sap: "SAP-X" }],
      pers: [{ perDay: [{ gemeldet: SAM.name, maId: SAM.id, abgerechnet: HUGO.name, abMaId: HUGO.id }] }] }] }];
    expect(kennungenAusPlan(HUGO, w).sap).toBe("SAP-X");
    expect(kennungenAusPlan(SAM, w).sap).toBe("");
  });
});

describe("④ QUI LIT : le Mitarbeiter, sur SA fiche d'information, en lecture seule", () => {
  it("« MEINE DATEN » peint les deux lignes nommées, « — » si vide, sans champ de saisie", () => {
    expect(APP).toContain('{maKennungen(me,data.weeks).map(k=><div key={k.feld} className="prof-row" data-testid={"ma-profil-"+k.anker} title={tt("Aus dem Wochenplan deiner Schichten")}><span>{tt(k.label)}</span><b>{k.wert||"—"}</b></div>)}');
  });
  it("la carte de Schicht n'est PAS touchée : elle lit toujours le jour du plan (train 3)", () => {
    const CARTE = readFileSync(new URL("../../components/MaSchichtInfo.jsx", import.meta.url), "utf8");
    expect(CARTE).toContain('data-anker="ma-schicht-sap"');
    expect(CARTE).toContain('data-anker="ma-schicht-share"');
    expect(CARTE).toMatch(/\{m\.sap \|\| "—"\}/);
    expect(CARTE).toMatch(/\{m\.shareId \|\| "—"\}/);
  });
  it("le 1:1 : App.jsx garde ses 22593 lignes (aucune citation par numéro ne se décale)", () => {
    expect(APP.split("\n").length).toBe(22594);
  });
});

describe("⑤ les libellés sont des NOMS dans les cinq langues, pas des verbes (repris de T5 · A4 ⑤)", () => {
  it("chaque libellé existe dans les cinq blocs", () => {
    for (const k of ["SAP-Nr.", "Share-ID", "SAP-Nr. (FWD)", "Share-ID (FWD)", "🔗 Share-ID:"])
      for (const l of L) expect(auto[l][k], `${l} · ${k}`).toBeTruthy();
  });
  it("« Share-ID » garde le nom du numéro — il n'ordonne pas de partager", () => {
    const verbe = /partag|udostępn|partaja|distribui/i;
    for (const l of L) {
      expect(auto[l]["Share-ID"], l).not.toMatch(verbe);
      expect(auto[l]["Share-ID (FWD)"], l).not.toMatch(verbe);
      expect(auto[l]["🔗 Share-ID:"], l).not.toMatch(verbe);
      expect(auto[l]["Share-ID"], `${l} : le nom du numéro reste lisible`).toMatch(/share/i);
    }
  });
  it("« SAP-Nr. (FWD) » dit le numéro et le sigle FWD — ni « non », ni « en avant »", () => {
    for (const l of L) {
      expect(auto[l]["SAP-Nr. (FWD)"], l).toMatch(/SAP/);
      expect(auto[l]["SAP-Nr. (FWD)"], l).toContain("(FWD)");
      expect(auto[l]["SAP-Nr. (FWD)"], l).not.toMatch(/hayır|İLERİ|do przodu|AVN/);
    }
  });
});
