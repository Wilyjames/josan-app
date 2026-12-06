// ============================================================
//  M10 · LOT T4+T5 (04.12.2026) — LES ÉCRANS TOUCHÉS, AU RENDU : paires md5 AVANT / APRÈS.
//  « Verbindungen (Stufe) » (NetzVerbindungen.jsx, le seul écran dont le lot change la source : le catalogue des liens
//  et les textes des faits D2) rendu en HTML statique, toutes les clés du lot ABSENTES puis posées à « aus ».
//  L'empreinte AVANT a été prise sur la base 3ae450df14 (prod), avant toute ligne du lot.
//  AN : les trois liens du lot (S100, S101, S102) apparaissent, chacun sous SA clé seulement.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createHash } from "node:crypto";
import { renderToStaticMarkup } from "react-dom/server";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import NetzVerbindungen from "../../modules/tagesbericht/components/NetzVerbindungen.jsx";
import MODELLE from "../../lib/zwilling/katalogModelle.gen.json";

const md5 = (s) => createHash("md5").update(s).digest("hex");
const START = [{ draht_id: "S96", entscheidung: "ja", stufe: 1, version: 3 }, { draht_id: "S53", entscheidung: "nein", stufe: 0, version: 1 }];
const rendu = () => renderToStaticMarkup(<NetzVerbindungen modelle={MODELLE.modelle} start={START} startOffen startGruppen={["S", "F", "R", "B", "U"]} />);
// AVANT (3ae450df14), relevé par ce banc sur le code d'origine
// M40-P8 (06.12) netz-libelles-alt : la SOURCE des liens plus anciens dit un libellé allemand (GLOCKE_TEXT, entscheidungen.js,
// AUFGABEN_KETTE_TEXT, EREIGNIS_TEXT). Seul écart prouvé : HTML rendu sur la base d5f6d44218 (0b3bd59c…) et sur le lot, découpé en
// balises / textes — 4941 segments des deux côtés, 105 différents, chacun SEULEMENT dans la source d'un titre « <Sorte> · <source> → … »
// (même sorte, même cible) ; balises et autres textes identiques. Hier : "0b3bd59c9d03df0bab322a2842b9b49a".
const HIER = "bfb6d53d4c0da052c3ff03c47427d068";

afterEach(() => _readFromFuerBank(null));

describe("T4+T5 · l'écran « Verbindungen » : AUS = hier, à l'octet", () => {
  it("toutes les clés du lot absentes", () => {
    _readFromFuerBank({});
    const h = rendu();
    if (process.env.T45_ZEIGEN) process.stdout.write(`RENDU ${md5(h)} ${h.length}\n`);
    expect(h).toContain("S96");
    expect(md5(h)).toBe(HIER);
  });
  it("toutes les clés du lot à « aus »", () => {
    _readFromFuerBank({ "fuhrpark:adac_frist_1204": "aus", "material:miete_ende_server_1204": "aus", "material:bestand_niedrig_server_1204": "aus",
      "fuhrpark:tuev_60_server_1204": "aus", "fuhrpark:fuehrerschein_60_server_1204": "aus" });
    expect(md5(rendu())).toBe(HIER);
  });
  it("AN : chaque lien sous SA clé seulement (S100 ADAC, S101 Miete, S102 Mindestbestand)", () => {
    _readFromFuerBank({ "fuhrpark:adac_frist_1204": "an" });
    const a = rendu();
    expect(a).toContain("S100"); expect(a).not.toContain("S101"); expect(a).not.toContain("S102");
    _readFromFuerBank({ "fuhrpark:adac_frist_1204": "an", "material:miete_ende_server_1204": "an", "material:bestand_niedrig_server_1204": "an" });
    const h = rendu();
    for (const id of ["S100", "S101", "S102"]) expect(h).toContain(id);
    expect(md5(h)).not.toBe(HIER);
    // les clés T4a (paliers 60) ne touchent pas cet écran
    _readFromFuerBank({ "fuhrpark:tuev_60_server_1204": "an", "fuhrpark:fuehrerschein_60_server_1204": "an" });
    expect(md5(rendu())).toBe(HIER);
  });
});
