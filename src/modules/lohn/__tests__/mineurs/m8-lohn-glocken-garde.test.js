// 07.11.2026 · MINEURS PAIE m8 (AUDIT-lohn ECR-5). Wortlaut n°560 ② (Inhaber, 07.11 : « Lohn seul + master ») : les
// cloches de paie (Monatsabschluss, Lohn-Klärung…) ne vont qu'au profil Lohn ; le master en garde la copie ; la chefin
// ne reçoit plus le Monatsabschluss. Le Vorschuss-ANTRAG (décidé par Geschäftsführung et Lohn) n'est pas une cloche de paie.
// Wortlaut l.50 : une notification « qui concerne exclusivement un profil (lohn) » n'est reçue que par lui. Mais l.155
// et la décision de Proprietaire du 11.08 (notifications/logic.js:60, SIEHT_ALLE_DISPO) : « l'Administrator voit tout ».
// La chefin porte les droits Lohn (vues lohn, lohnmonat, loehne : master, chefin, lohn) ; la cloche du Monatsabschluss
// ne porte AUCUN montant (abschlussMeldungText : fichiers · personnes). Ce banc tient la frontière : une cloche
// `dispo:lohn` n'atteint que lohn et master ; aucun autre profil ; et le texte du Monatsabschluss reste sans €.
import { describe, it, expect } from "vitest";
import { lohnMineureAlleSetzen } from "../../../../lib/lohnMineurs.js";
lohnMineureAlleSetzen(true);   // D1 (13.11) : ces bancs jugent le lot ALLUMÉ (toutes les clés lohn:… sur « an ») ; AUS : mineurs/d1-aus-identique
import { passtZuWho, SIEHT_ALLE_DISPO } from "../../../notifications/logic.js";
import { abschlussMeldungText } from "../../../abschluss/repository.js";

const dispo = (drole) => ({ art: "dispo", drole });
describe("m8 · cloches Lohn : la frontière tenue", () => {
  it("dispo:lohn → lohn et master (l'Administrator voit tout), personne d'autre", () => {
    const n = { an: "dispo:lohn", typ: "lohn_klaerung" };
    expect(SIEHT_ALLE_DISPO).toBe("master");
    expect(passtZuWho(n, dispo("lohn"))).toBe(true);
    expect(passtZuWho(n, dispo("master"))).toBe(true);
    for (const r of ["chefin", "verwaltung", "einsatzleiter", "teamleiter", "kraftstoff", "ln", "qm", "statistiker"]) expect(passtZuWho(n, dispo(r))).toBe(false);
    expect(passtZuWho(n, { art: "ma", id: "ma-1" })).toBe(false);
  });
  it("le texte du Monatsabschluss ne porte aucun montant", () => {
    const t = abschlussMeldungText(3, 12);
    expect(t).not.toMatch(/€|EUR|\d+,\d{2}/);
    expect(t).toMatch(/3 .*·.*12 /);
  });
  it("n°560 ② : les quatre cloches de clôture et la Klärung ne s'adressent plus à dispo:chefin", async () => {
    const { readFileSync } = await import("node:fs");
    const lis = (f) => readFileSync(new URL(f, import.meta.url), "utf8");
    const { LOHN_GLOCKE, lohnGlocke } = await import("../../../abschluss/repository.js");
    expect([...LOHN_GLOCKE]).toEqual(["dispo:lohn"]);
    expect([...lohnGlocke()], "D1 : clé lohn:glocken_nur_lohn sur « an »").toEqual(["dispo:lohn"]);
    // D1 (13.11) : la chefin ne reste que dans la branche AUS de la clé (comportement prod), jamais en dur
    expect(lis("../../buero.js").match(/for \(const an of \(lohnMineurAn\(LOHN_MINEURS\.GLOCKEN_NUR_LOHN\) \? \["dispo:lohn"\] : \["dispo:chefin", "dispo:lohn"\]\)\)/g)).toHaveLength(2);
    expect(lis("../../klaerung.js")).toMatch(/an: lohnMineurAn\(LOHN_MINEURS\.GLOCKEN_NUR_LOHN\) \? "dispo:lohn" : "dispo:chefin", typ: "lohn_klaerung", prioritaet: "wichtig"/);
    expect(lis("../../../abschluss/repository.js").match(/for \(const an of lohnGlocke\(\)\)/g)).toHaveLength(2);
  });
});
