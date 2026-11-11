// (vert, INTERRUPTEURS ALLUMÉS, depuis A.l-zero 11.11.2026 — ex-.rouge ; suche:rechnungen_nur_recht + suche:antraege_nur_antr ; AUS : banc p040-02-schalter-aus-an) la loupe (Ctrl K) montre les FACTURES (numéro, client, chantier, A-Nr., et le montant d'une saisie manuelle) et les ANTRÄGE (nom, type, motif) à un profil qui n'a ni « Kosten & Erlöse » ni « Leistungsnachweise » / ni « Anträge » — à verdir par la correction dans src/lib/globalSuche.js:209, 216, 241
//
// PARCOURS 040 (11.11.2026, Disposition). Mesuré au navigateur, monde de banc :
//   Einsatzleitung, « rechnung » → « [grisé] 🧾 Nr. 26021 · InfraGo · Sammelrechnung
//   Neustadt + Wörth · A-2314, A-2318 » ; Fuhrpark, Unterkunft, Kraftstoff,
//   Fahrgemeinschaft, Material, Projektmanager : idem, plus « [grisé] 📩 Dorian
//   Hellmann — urlaub · Urlaub: Familienfeier ». La ligne est grisée (`view: null`),
//   mais le contenu est LU À L'ÉCRAN. Règle du propriétaire (27.10, rechteSpeicher.js:27) :
//   « kein sichtbarer Menüpunkt ohne Recht » ; tête de globalSuche.js : la loupe ne
//   doit montrer « à personne ce qu'il n'a pas le droit de voir ».
//
// DÉCISION À PRENDRE (banc existant) : src/lib/__tests__/n281-die-lupe-las-nur-eine-tuer.test.js:110-116
// (④) pose qu'une facture sans vue autorisée reste LISTÉE avec `view: null`. Recommandation
// la plus prudente : ne plus la lister du tout ; ④ se réécrit AUSSI strict
// (`expect(rechnungen(sucheAlles(NR, quellen({ fin: f, allow: ["plan"] })))).toEqual([])`).
//
// Correction (une ligne pour une) :
//   l.209 `for (const a of (antraege || [])) {`
//      → `for (const a of (ersteErlaubte(allow, "antr") ? (antraege || []) : [])) {`
//   l.216 `for (const r of ((rechnreg && rechnreg.rows) || [])) {`
//      → `for (const r of ((ersteErlaubte(allow, "finanzen", "ln") && rechnreg && rechnreg.rows) || [])) {`
//   l.241 `for (const r of ((fin && fin.rechnungen) || [])) {`
//      → `for (const r of ((ersteErlaubte(allow, "finanzen", "ln") && fin && fin.rechnungen) || [])) {`
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { sucheAlles, RECHNUNGEN_NUR_RECHT_SCHALTER, ANTRAEGE_NUR_ANTR_SCHALTER } from "../../lib/globalSuche.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { ansichtenVon } from "../../lib/roles.js";

const RECHNREG = { stand: "2026-11-01", rows: [{ nr: "26021", kunde: "Kunde Erfunden", anr: "A-2314", baustelle: "Baustelle Erfunden" }] };
const FIN = { rechnungen: [{ nr: "P-040-M", anr: "A-0400", baustelle: "Baustelle Erfunden", betrag: 777.77, bezahlt: false }] };
const ANTRAEGE = [{ name: "Person Erfunden", typ: "urlaub", detail: "Urlaub: Familienfeier", grund: "Familienfeier" }];
const quellen = (drole) => ({ rechnreg: RECHNREG, fin: FIN, antraege: ANTRAEGE, allow: ansichtenVon(drole) });
const art = (l, a) => l.filter((t) => t.art === a);

describe("P040-02 · la loupe ne lit pas à l'écran ce que le profil n'ouvre pas", () => {
  // A.l-zero : retirer un affichage passe derrière un interrupteur AUS (PROTOCOLE §5) ; ce banc lit la loupe ALLUMÉE.
  beforeAll(() => { _readFromFuerBank({ [RECHNUNGEN_NUR_RECHT_SCHALTER]: "an", [ANTRAEGE_NUR_ANTR_SCHALTER]: "an" }); });
  afterAll(() => { _readFromFuerBank(null); });
  it("témoins : l'Einsatzleitung n'a ni finanzen ni ln ; le Fuhrpark n'a pas antr", () => {
    expect(ansichtenVon("einsatzleiter")).not.toContain("finanzen");
    expect(ansichtenVon("einsatzleiter")).not.toContain("ln");
    expect(ansichtenVon("fuhrpark")).not.toContain("antr");
  });
  it("Einsatzleitung, « rechnung » / « Erfunden » / « 777 » : aucune facture", () => {
    for (const q of ["26021", "Erfunden", "P-040", "A-0400"]) expect(art(sucheAlles(q, quellen("einsatzleiter")), "Rechnung"), q).toEqual([]);
  });
  it("Fuhrpark, « urlaub » / « Familienfeier » : aucun Antrag", () => {
    for (const q of ["urlaub", "Familienfeier"]) expect(art(sucheAlles(q, quellen("fuhrpark")), "Antrag"), q).toEqual([]);
  });
  it("garde : le Teamleiter (finanzen) trouve la facture et l'ouvre", () => {
    const t = art(sucheAlles("26021", quellen("teamleiter")), "Rechnung");
    expect(t).toHaveLength(1);
    expect(t[0].view).toBe("finanzen");
  });
  it("garde : l'Einsatzleitung (antr) trouve l'Antrag et l'ouvre", () => {
    const t = art(sucheAlles("Familienfeier", quellen("einsatzleiter")), "Antrag");
    expect(t).toHaveLength(1);
    expect(t[0].view).toBe("antr");
  });
});
