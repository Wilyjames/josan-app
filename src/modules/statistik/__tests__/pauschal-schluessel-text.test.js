// ============================================================
//  11.08 · DÉFAUT n°80 — LE BANDEAU DE TRAÇABILITÉ NOMMAIT UNE SEULE CLÉ.
//
//  Le bandeau Pauschal-Umlage écrivait « (Schlüssel: pro Kopf & Tag) » quoi
//  qu'il arrive — et le PDF ajoutait l'Umsatzanteil en rattrapage, sans les
//  deux autres.
//
//  Mesuré à l'écran après la correction du n°79, avec un coût sur chacune des
//  trois clés désormais saisissables :
//
//      « Pauschal-Umlage: 18741,38 € … (Schlüssel: pro Kopf & Tag) »
//
//  …alors que 2 000 € de ce total suivaient « nach Schichten » et
//  « gleichmäßig ». Un bandeau qui porte le mot « traçable » dans son propre
//  commentaire doit nommer ce qui s'applique vraiment.
//
//  Le moteur sépare DÉJÀ les quatre pools : il n'y avait rien à calculer,
//  seulement à lire.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { rentabilitaetJeBaustelle } from "../logic.js";

const SRC = readFileSync(new URL("../components/StatistikBereich.jsx", import.meta.url), "utf8");

const einsatz = (baustelle, iso, id, erloes) => ({
  id, baustelle, kunde: "", anr: "", date: new Date(iso + "T12:00:00"),
  wi: 0, tag: +iso.slice(8, 10), wirk: { zaehlt: true }, _erloes: erloes,
});
const kost = (id, regel, betrag) => ({ id, kategorie: "frei", kategorieFrei: "T",
  betrag, datum: "2026-08-05", bezeichnung: id, verteilungsregel: regel });

const lauf = (kostenPositionen) => rentabilitaetJeBaustelle({
  einsaetze: [einsatz("A", "2026-08-03", "e1"), einsatz("B", "2026-08-04", "e2")],
  erloes: { e1: 900, e2: 300 },
  kostenPositionen, decisions: {}, besondereKosten: 0,
  periode: "jahr", ankerIso: new Date("2026-06-15T12:00:00"),
});

describe("n°80 · le bandeau nomme les clés réellement à l'oeuvre", () => {
  it("① le moteur sépare les quatre pools — il n'y avait rien à calculer", () => {
    const r = lauf([kost("k1", "pro_kopf_tag", 1000), kost("k2", "umsatzanteil", 400),
      kost("k3", "schichtenanteil", 200), kost("k4", "gleichverteilung", 100)]);
    expect(r.pauschal.proKopfTag).toBe(1000);
    expect(r.pauschal.umsatzanteil).toBe(400);
    expect(r.pauschal.schichtenanteil).toBe(200);
    expect(r.pauschal.gleichverteilung).toBe(100);
    expect(r.pauschal.gesamt).toBe(1700);
  });

  it("② « nicht umlegen » n'entre PAS dans le pool, et se compte à part", () => {
    const r = lauf([kost("k1", "pro_kopf_tag", 1000), kost("k5", "nicht_umlegen", 1000)]);
    expect(r.pauschal.gesamt, "le pool ignore ce qui ne se répartit pas").toBe(1000);
    expect(r.pauschal.nichtUmgelegt, "…mais le montant reste nommé").toBe(1000);
  });

  it("③ l'écran ne nomme plus une clé en dur", () => {
    // Le défaut, reproduit : un texte figé, quels que soient les pools.
    expect(SRC).not.toContain('tt("Schlüssel: pro Kopf & Tag")');
    expect(SRC, "l'écran et le PDF lisent le même helper").toContain("schluesselText(res.pauschal)");
  });

  it("④ le helper ne cite QUE les clés qui portent un montant", () => {
    const bloc = (SRC.match(/function schluesselText\(p\) \{[\s\S]*?\n\}/) || [""])[0];
    expect(bloc).toContain("proKopfTag");
    expect(bloc).toContain("umsatzanteil");
    expect(bloc).toContain("schichtenanteil");
    expect(bloc).toContain("gleichverteilung");
    // Nommer une clé à 0 € ferait chercher une répartition qui n'a pas eu lieu.
    expect(bloc).toContain("+betrag > 0");
  });

  it("⑤ l'écran et le PDF disent la MÊME chose — un seul texte, un seul fait", () => {
    const occurrences = (SRC.match(/schluesselText\(res\.pauschal\)/g) || []).length;
    expect(occurrences, "l'écran et le gabarit premium").toBe(2);
  });
});
