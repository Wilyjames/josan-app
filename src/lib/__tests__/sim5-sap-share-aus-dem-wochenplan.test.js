// ============================================================
//  25.10.2026 · HOTFIX (Proprietaire) — LA SAP-NUMMER ET LA SHARE-ID VIENNENT DU
//  WOCHENPLAN, PAS DES STAMMDATEN.
//
//  Mot de Proprietaire, 25.10 : « le SAP Nummer et le Share-ID doivent être pris du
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
import { describe, it, expect, vi } from "vitest";
// K-ROUGES-77 (21.12) : lib/woche.js est de la PAIE ; sous vitest le code non-paie que ce banc vise en reçoit un bouchon neutre
// depuis be5b6b196f1 / 9683a976dbf (garde de paie, scripts/paie-garde.vite.mjs) : le banc mesurait le bouchon. Il est nourri de la
// semaine modèle INVENTÉE (src/__tests__/_erfunden/wocheModellErfunden.js, même modèle que cbea83d3eb). Aucun fichier de paie lu ;
// seuils et assertions inchangés.
// lib/woche.js#emptyBlock et #effektiveZelle (même bouchon) — modèle INVENTÉ, d'après la forme que les bancs et demoData.js écrivent :
// un Kasten vide (adresse, n° de facture, 7 titres, 7 jours vides, ni personnes ni matériel) ; la cellule effective d'une personne
// = la cellule, son nom étant « abgerechnet » s'il est posé, sinon « gemeldet » avec son identifiant « abMaId » (la règle que ce banc énonce lui-même, ③).
vi.mock("../woche.js", async (orig) => {
  const tag = () => ({ uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "" });
  return { ...(await orig()), ...(await import("../../__tests__/_erfunden/wocheModellErfunden.js")).WOCHE_ERFUNDEN,
    emptyBlock: () => ({ addr: "", rechnr: "", titles: Array(7).fill(""), days: Array.from({ length: 7 }, tag), pers: [], mat: [] }),
    effektiveZelle: (pd) => { const z = pd || {}, ab = String(z.abgerechnet || "").trim();
      return ab ? { ...z, name: ab, maId: String(z.abMaId || "") } : { ...z, name: String(z.gemeldet || "").trim() }; } };
});
import { readFileSync } from "node:fs";
import { MA_KENNUNGEN, maKennungen, kennungenAusPlan, kennungWert } from "../maKennungen.js";

const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");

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
    it("la fiche n'est plus lue — et depuis le 03.11 (Inhaber) le Konto ne les montre plus du tout : ce sont les numéros de la SCHICHT", () => {
    expect(APP).not.toContain("maKennungen(me,data.weeks)");
    expect(APP).toContain("SAP-Nr./Share-ID gehören der SCHICHT (Karte im Plan), nicht dem Konto");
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
  it("« MEINE DATEN » ne peint plus SAP-Nr./Share-ID (Inhaber 03.11 : « ils font quoi dans le Konto ? »)", () => {
    expect(APP).not.toContain('data-testid={"ma-profil-"+k.anker}');
  });
  it("la carte de Schicht n'est PAS touchée : elle lit toujours le jour du plan (train 3)", () => {
    const CARTE = readFileSync(new URL("../../components/MaSchichtInfo.jsx", import.meta.url), "utf8");
    expect(CARTE).toContain('data-anker="ma-schicht-sap"');
    expect(CARTE).toContain('data-anker="ma-schicht-share"');
    expect(CARTE).toMatch(/\{m\.sap \? <div[^>]*ma-schicht-sap/);
    expect(CARTE).toMatch(/\{m\.shareId \? <div[^>]*ma-schicht-share/);
  });
  });

