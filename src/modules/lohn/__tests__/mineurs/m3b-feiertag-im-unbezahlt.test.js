// 07.11.2026 · C.aud-lohn DEMANDE 07:24 n°5 — un Feiertag tombé PENDANT un « Unbezahlt frei », au Fixgehalt Büro.
// DÉCISION (écrite, PROTOCOLE §0) : EFZG § 2, Lohnausfallprinzip — le Feiertag n'est payé que si c'est LUI qui fait
// tomber le travail ; dans un congé non payé accordé, la personne n'aurait pas travaillé de toute façon → pas payé,
// donc retiré du Fixgehalt. Le Fixgehalt paie chaque jour lun.–ven., Feiertage COMPRIS : la base du retrait est
// donc lun.–ven. du mois (Feiertage compris), un Feiertag hors Unbezahlt n'est jamais retiré. Krank en Wartezeit
// un Feiertag : le § 2 ne connaît pas de Wartezeit → le Feiertag reste payé. MONDE INVENTÉ.
import { describe, it, expect } from "vitest";
import { lohnMineureAlleSetzen } from "../../../../lib/lohnMineurs.js";
lohnMineureAlleSetzen(true);   // D1 (13.11) : ces bancs jugent le lot ALLUMÉ (toutes les clés lohn:… sur « an ») ; AUS : mineurs/d1-aus-identique
import { bueroLohnMonat, bueroKategorienJeMa, bueroAbwesenheitDazu, bueroFixAbzugHinweis } from "../../buero.js";
import { readFileSync } from "node:fs";

const lohnBuero = (sd, monat, antraege, konfig) => bueroAbwesenheitDazu(bueroLohnMonat([], sd, monat, konfig), sd, monat, bueroKategorienJeMa({ sd, monat, antraege, konfig }));
const MA = { id: "b1", name: "MA-1", einsatzbereich: "buero", einsatzbereichAb: "2020-01-01", eintritt: "2020-01-01", vertrag: "vollzeit_168" };
const SD = (ma = MA) => ({ mitarbeiter: [ma], loehne: { b1: { std: 20 } }, zuschlaege: { feiertage: [{ datum: "2026-10-14", name: "Probe-Feiertag" }] }, absenzRegeln: {} });
const FIX = { b1: { modus: "fix", fixgehalt: 2200 } };   // octobre 2026 : 22 jours lun.–ven.
const U = (von, bis) => ({ id: "u", typ: "urlaub", art: "Unbezahlt frei", status: "genehmigt", name: "MA-1", von, bis });

describe("m3b · Feiertag pendant un Unbezahlt", () => {
  it("Unbezahlt mar. 13 → jeu. 15.10, Feiertag mer. 14.10 : 3 jours sur 22 → 2200 − 300 = 1900 €", () => {
    const r = lohnBuero(SD(), "2026-10", [U("2026-10-13", "2026-10-15")], FIX).b1;
    expect(r.fixAbzug.tage).toEqual(["2026-10-13", "2026-10-14", "2026-10-15"]);
    expect(r.fixAbzug.arbeitstage).toBe(22);
    expect(r.betrag).toBe(1900);
  });
  it("témoin : Unbezahlt lun. 12 → mar. 13.10, Feiertag le 14 (hors congé) : 2 jours → 2000 €", () => {
    const r = lohnBuero(SD(), "2026-10", [U("2026-10-12", "2026-10-13")], FIX).b1;
    expect(r.fixAbzug.tage).toEqual(["2026-10-12", "2026-10-13"]);
    expect(r.betrag).toBe(2000);
  });
  it("témoin : Krank en Wartezeit sur le Feiertag : le Feiertag reste payé (§ 2 sans Wartezeit)", () => {
    const neu = { ...MA, eintritt: "2026-10-01" };
    const r = lohnBuero(SD(neu), "2026-10", [{ id: "k", typ: "krank", art: "Krank", status: "genehmigt", name: "MA-1", von: "2026-10-13", bis: "2026-10-15" }], FIX).b1;
    expect((r.fixAbzug || { tage: [] }).tage).toEqual(["2026-10-13", "2026-10-15"]);
  });
});

describe("C.aud-lohn n°4 · BueroTab détaille les jours retirés du Fixgehalt", () => {
  it("le détail : 3 jours sur 22, les dates, l'euro ; sans retrait : rien", () => {
    const r = lohnBuero(SD(), "2026-10", [U("2026-10-13", "2026-10-15")], FIX).b1;
    expect(bueroFixAbzugHinweis(r.fixAbzug)).toEqual({ n: 3, basis: 22, betrag: 300, tage: "13.10., 14.10., 15.10." });
    expect(bueroFixAbzugHinweis(undefined)).toBeNull();
  });
  it("l'écran porte la puce sous les mêmes gardes que l'euro (rôle, betragZeigen), 1044 lignes", () => {
    const B = readFileSync(new URL("../../components/BueroTab.jsx", import.meta.url), "utf8");
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    expect(B).toContain("k.fixAbzug = bueroFixAbzugHinweis(b.fixAbzug);");
    expect(B).toMatch(/\{euroJePerson && bueroOk && z\.fixAbzug && <span className="wchip" data-testid="lohn-buero-fixabzug"/);
  });
});
