// ============================================================
//  11.11.2026 · REVUE PROJEKTE — P-16 (décision de l'audit, TRANCHÉE selon la
//  recommandation la plus prudente, délégation de Proprietaire du 10.11).
//  Un candidat Zeitraum / Ausfall porte « 2026-11-03 · Baustelle · Nom du
//  salarié — … » : ce Betreff partait tel quel dans le PDF remis au Kunde.
//  Au Kunde : « 03.11.2026 · Baustelle — … », sans le nom. Le Betreff
//  ENREGISTRÉ ne change pas (la reconnaissance des anciens Nachträge s'y
//  appuie : logic.js, altBetreffe). Derrière l'interrupteur
//  `read_from["projekte:pdf-ohne-namen"] = "an"` (AUS par défaut : le PDF d'avant). Monde inventé.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { nachtragDokument, P16_SCHALTER } from "../export.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";

afterEach(() => { _readFromFuerBank(null); });
import { nachtragKandidaten } from "../logic.js";

const projekt = { id: "p16", titel: "P16-Strecke (erfunden)", kunde: "P16-Kunde AG" };
const zeilen = (n, an = true) => {
  _readFromFuerBank(an ? { [P16_SCHALTER]: "an" } : {});
  const d = nachtragDokument({ projekt, nachtrag: n });
  const t = d.bloecke.find((b) => b && Array.isArray(b.zeilen));
  return JSON.stringify(t.zeilen);
};

describe("P-16 — le PDF client ne nomme pas le salarié", () => {
  it("Zeitraum : date allemande, Baustelle gardée, nom retiré", () => {
    const z = zeilen({ nr: "N-016", typ: "zeitraum", betreff: "2026-11-03 · P16-Nord · Erika Erfunden — außerhalb des vereinbarten Zeitraums", menge: 8, einheit: "h", betrag: 400 });
    expect(z).toContain("03.11.2026 · P16-Nord — außerhalb des vereinbarten Zeitraums");
    expect(z).not.toContain("Erika Erfunden");
    expect(z).not.toContain("2026-11-03");
  });
  it("Ausfall : idem", () => {
    const z = zeilen({ nr: "N-017", typ: "ausfall", betreff: "2026-11-04 · P16-Süd · Max Erfunden — Ausfallschicht bezahlt", menge: 8, einheit: "h", betrag: 0 });
    expect(z).toContain("04.11.2026 · P16-Süd — Ausfallschicht bezahlt");
    expect(z).not.toContain("Max Erfunden");
  });
  it("interrupteur AUS (défaut) : le PDF d'avant, avec la date allemande (betreffAnzeige)", () => {
    const z = zeilen({ nr: "N-019", typ: "zeitraum", betreff: "2026-11-03 · P16-Nord · Erika Erfunden — außerhalb des vereinbarten Zeitraums", betrag: 1 }, false);
    expect(z).toContain("03.11.2026 · P16-Nord · Erika Erfunden — außerhalb");
  });
  it("un Nachtrag libre garde son Betreff tel quel", () => {
    expect(zeilen({ nr: "N-018", typ: "frei", betreff: "Zusatzleistung · Sicherung · Abend", betrag: 10 })).toContain("Zusatzleistung · Sicherung · Abend");
  });
  it("le Betreff ENREGISTRÉ du candidat garde son nom (clé anti-doublon intacte)", () => {
    const ist = { stunden: {}, material: {}, ausfaelle: [], ausserhalb: [{ id: "x1", datum: "2026-11-03", baustelle: "P16-Nord", name: "Erika Erfunden", stunden: 8, betrag: 400 }] };
    const [k] = nachtragKandidaten({ projekt, ist });
    expect(k.betreff).toBe("2026-11-03 · P16-Nord · Erika Erfunden — außerhalb des vereinbarten Zeitraums");
  });
});
