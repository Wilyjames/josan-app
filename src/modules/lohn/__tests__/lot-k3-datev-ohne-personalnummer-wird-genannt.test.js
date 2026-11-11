// ============================================================
//  LOT K 3 (11.11.2026) · D-b — UNE LIGNE DATEV SANS PERSONALNUMMER EST ANNONCÉE
//  AVANT L'EXPORT ; LE FICHIER RESTE POSSIBLE ET LA LIGNE Y RESTE (« kein Repli »).
//
//  entrée → obtenu → attendu :
//   · Büro, P-K-BUERO sans numéro, mois = un Ausgleich de −50,00 € seul
//       Prüfliste du Büro : 0 entrée (elle ne regarde que les montants > 0)
//       fichier : 1 ligne « ;P-K-BUERO;…;-50,00 » à Personalnummer vide
//       AVANT : le fichier part sans un mot · APRÈS : « P-K-BUERO — 1 Zeile, -50,00 € », puis le choix
//   · Baustelle, P-K-TZ sans numéro, P-K-VZ numéro 7 → seul P-K-TZ est nommé, avec ses lignes et leur somme
//   · tout le monde a son numéro → aucune question, le fichier part comme hier
// ============================================================
import { describe, it, expect } from "vitest";
import { datevZeilen, csvDatev } from "../logic.js";
import { bueroDatevZeilen, bueroCsvDatev } from "../buero.js";
import { datevPnrPruefliste, datevPnrPrueflisteBuero } from "../../../lib/datevPersonalnr.js";
import { datevZeilenOhnePnr, datevOhnePnrListe, datevOhnePnrFragen } from "../datevOhnePnr.js";
import { normSd } from "../../../lib/lohn.js";
import { SD, VZ, TZ, BU, referenz, zeile, cents } from "./lot-k-welt.js";

const mitPnr = (karte) => normSd({ ...SD, mitarbeiter: SD.mitarbeiter.map((m) => (karte[m.id] ? { ...m, datevPersonalnr: karte[m.id] } : m)) });
const OKT = "2026-10";

describe("LOT K 3 · Büro : la ligne que la Prüfliste ne regarde pas", () => {
  const lohn = { [BU.id]: { betrag: -50, ausgleich: -50, stunden: 0 } };
  it("la Prüfliste laisse passer, le fichier écrit une ligne sans numéro — et l'avertissement la nomme", () => {
    expect(datevPnrPrueflisteBuero(lohn, SD), "la Prüfliste ne refuse rien").toEqual([]);
    const z = bueroDatevZeilen(lohn, SD, OKT);
    expect(z.map((x) => [x.personalnr, x.name, x.betrag])).toEqual([["", BU.name, -50]]);
    expect(bueroCsvDatev(lohn, SD, OKT, null).split(/\r?\n/)[1].startsWith(`;${BU.name};`), "la ligne reste dans le fichier, numéro vide (kein Repli)").toBe(true);
    const liste = datevZeilenOhnePnr(z);
    expect(liste.map((x) => [x.name, x.zeilen, x.betrag])).toEqual([[BU.name, 1, -50]]);
    expect(liste[0].text.replace(/ /g, " ")).toBe(`${BU.name} — 1 Zeile, -50,00 €`);
  });
  it("avec son numéro, plus rien à annoncer", () => {
    expect(datevZeilenOhnePnr(bueroDatevZeilen(lohn, mitPnr({ [BU.id]: "12" }), OKT))).toEqual([]);
  });
});

describe("LOT K 3 · Baustelle : ce qui est annoncé est ce qui est dans le fichier", () => {
  const res = referenz({})(OKT);
  it("un homme sans numéro : nommé une fois, avec le compte de ses lignes et leur somme (= son Brutto, sans Abzüge)", () => {
    const sd = mitPnr({ [VZ.id]: "7" });
    const z = datevZeilen(res, sd);
    const liste = datevOhnePnrListe(res, sd);
    expect(liste).toEqual(datevZeilenOhnePnr(z));
    expect(liste.map((x) => x.name)).toEqual([TZ.name]);
    expect(liste[0].zeilen).toBe(z.filter((x) => x.name === TZ.name).length);
    expect(cents(liste[0].betrag)).toBe(cents(zeile(res, TZ).brutto));
    // la Prüfliste de la porte le refuse déjà (décision EXT-06b, inchangée) : l'avertissement est le filet derrière elle
    expect(datevPnrPruefliste([VZ.name, TZ.name], sd).map((x) => [x.name, x.grund])).toEqual([[TZ.name, "fehlt"]]);
  });
  it("tout le monde a son numéro : liste vide, et le fichier n'a aucune ligne à numéro vide", () => {
    const sd = mitPnr({ [VZ.id]: "7", [TZ.id]: "8" });
    expect(datevZeilenOhnePnr(datevZeilen(res, sd))).toEqual([]);
    const zeilen = csvDatev(res, sd, null).trim().split(/\r?\n/).slice(1).filter((l) => !l.startsWith('"Hinweis'));
    expect(zeilen.length).toBeGreaterThan(0);
    expect(zeilen.some((l) => /^("")?;/.test(l))).toBe(false);
  });
  it("le fichier lui-même ne change pas : mêmes lignes, mêmes montants, avec ou sans avertissement", () => {
    const sd = mitPnr({ [VZ.id]: "7" });
    const vor = JSON.stringify(datevZeilen(res, sd));
    datevZeilenOhnePnr(datevZeilen(res, sd));
    expect(JSON.stringify(datevZeilen(res, sd))).toBe(vor);
  });
});

describe("LOT K 3 · l'avertissement : l'export reste possible", () => {
  const liste = datevZeilenOhnePnr([{ personalnr: "", name: "P-K-B", betrag: 10 }, { personalnr: " ", name: "P-K-A", betrag: 1.005 }, { personalnr: "", name: "P-K-A", betrag: 2 }, { personalnr: "9", name: "P-K-C", betrag: 5 }]);
  it("la liste : par nom, une entrée par personne", () => {
    expect(liste.map((x) => [x.name, x.zeilen])).toEqual([["P-K-A", 2], ["P-K-B", 1]]);
  });
  it("liste vide : aucune question, le fichier sort", async () => {
    let gefragt = 0;
    expect(await datevOhnePnrFragen([], { frage: async () => { gefragt++; return false; } })).toBe(true);
    expect(gefragt).toBe(0);
  });
  it("la question nomme les personnes ; « Datei trotzdem erstellen » → le fichier sort ; « Abbrechen » → non", async () => {
    const fragen = [];
    const ja = await datevOhnePnrFragen(liste, { frage: async (o) => { fragen.push(o); return true; } });
    expect(ja).toBe(true);
    expect(fragen).toHaveLength(1);
    expect(fragen[0].titel).toBe("DATEV-Export — Zeilen ohne Personalnummer");
    expect(fragen[0].okLabel).toBe("Datei trotzdem erstellen");
    expect(fragen[0].details.split("\n").map((l) => l.split(" — ")[0])).toEqual(["P-K-A", "P-K-B"]);
    expect(fragen[0].text).toContain("Die Datei kann trotzdem erstellt werden.");
    expect(await datevOhnePnrFragen(liste, { frage: async () => false })).toBe(false);
  });
  it("sans boîte de question : un toast d'avertissement, et le fichier sort quand même", async () => {
    const toasts = [];
    expect(await datevOhnePnrFragen(liste, { toast: (t, art) => toasts.push([t, art]) })).toBe(true);
    expect(toasts).toHaveLength(1);
    expect(toasts[0][1]).toBe("warn");
    expect(toasts[0][0]).toContain("P-K-A");
  });
});
