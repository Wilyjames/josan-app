// lohn-ouverts (07.11.2026) · Wartezeit EFZG §3 Abs. 3 pour le Krank CHANTIER (hypothèse B.lohn, décision A).
// « Der Anspruch … entsteht nach vierwöchiger ununterbrochener Dauer des Arbeitsverhältnisses » : Eintritt + 28 jours.
// La règle Büro (buero.js#bueroKrankInWartezeit, L-B2) vaut aussi pour `krankBezahlt` / `absenzBezahlt` (lib/vertrag.js).
// Le jour reste DOCUMENTÉ (heures, non payé) ; sans Eintritt lisible : pas de Wartezeit. Données inventées (« P-Neu »).
import { describe, it, expect } from "vitest";
import { normSd, statusWirkung, netMinutes } from "../../../../lib/lohn.js";
import { absenzBezahlt, krankInWartezeit } from "../../../../lib/vertrag.js";
import { bueroKrankInWartezeit } from "../../buero.js";
import { nachweisMonat } from "../../nachweis.js";
import { nachweisVorlageDaten } from "../../nachweisVorlage.js";
import { berechneLohnMonat, datevZeilen } from "../../logic.js";

const MA = (extra = {}) => ({ id: "p-neu", name: "P-Neu", vertrag: "vollzeit_168", personalnr: "N-1", ...extra });
const SD = (ma) => normSd({ mitarbeiter: [ma], loehne: { [ma.id]: { std: 15 } } });
const montag = (iso) => { const d = new Date(iso + "T00:00:00.000Z"); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10); };
const ein = (iso, i) => { const d = new Date(iso + "T00:00:00.000Z"); return { id: "n" + i, name: "P-Neu", maId: "p-neu", monday: montag(iso) + "T00:00:00.000Z", tag: (d.getUTCDay() + 6) % 7, date: d, funktion: "100 SI", von: "07:00", bis: "15:30", uhrzeit: "07:00-15:30", net: netMinutes("07:00", "15:30", d), baustelle: "P", status: "Erfolgreich", wirk: statusWirkung("Erfolgreich") }; };
const KRANK = [["2026-10-20", 8], ["2026-10-21", 8], ["2026-10-29", 8], ["2026-10-30", 8]].map(([datum, stunden]) => ({ datum, kuerzel: "Krank", stunden }));
const paie = (ma, es = [], kats = KRANK) => { const sd = SD(ma); const lm = berechneLohnMonat({ einsaetze: es, sd, konfig: { nurBestaetigt: false }, monat: "2026-10", kategorienJeMa: new Map([[ma.name, kats]]) }); return { lm, sd, A: lm.rows[0] }; };

describe("Krank chantier : Wartezeit de 4 semaines (EFZG §3 Abs. 3)", () => {
  it("la règle : Eintritt 01.10 → droit le 29.10 ; même réponse que la règle Büro", () => {
    const ma = MA({ eintritt: "2026-10-01" });
    expect(krankInWartezeit(ma, "2026-10-28")).toBe(true);
    expect(krankInWartezeit(ma, "2026-10-29")).toBe(false);
    expect(krankInWartezeit(MA(), "2026-10-02"), "sans Eintritt : pas de Wartezeit").toBe(false);
    expect(krankInWartezeit(MA({ eintritt: "irgendwann" }), "2026-10-02")).toBe(false);
    for (const t of ["2026-10-01", "2026-10-28", "2026-10-29", "2026-11-15"]) expect(bueroKrankInWartezeit(ma, t)).toBe(krankInWartezeit(ma, t));
    expect(absenzBezahlt(SD(ma), ma, "krank", "2026-10-20")).toBe(false);
    expect(absenzBezahlt(SD(ma), ma, "krank", "2026-10-29")).toBe(true);
  });
  it("Vollzeit, Eintritt 01.10, Krank 20-21 + 29-30.10 → 2 jours payés = 240 € (paie, Nachweis, DATEV)", () => {
    const ma = MA({ eintritt: "2026-10-01" });
    const { lm, sd, A } = paie(ma);
    expect(A.katBetrag, "paie / Lohn-Monat").toBe(240);          // ROUGE avant : 480
    expect(A.katStunden).toBe(16);
    expect(A.katJe.krank.stunden, "les 4 jours restent documentés").toBe(32);
    const nw = nachweisMonat({ monat: "2026-10", name: ma.name, sd, einsaetze: [], kategorien: KRANK, ohneEigenenSoll: true });
    expect(nw.lohnkosten.kategorien.krank.summe, "Nachweis").toBe(240);
    expect(nw.lohnkosten.kategorien.krank.stunden).toBe(32);
    expect(datevZeilen(lm, sd).reduce((s, z) => s + (+z.betrag || 0), 0), "DATEV").toBe(240);
  });
  it("témoins : sans Eintritt, ou entré il y a longtemps → les 4 jours payés (480 €)", () => {
    expect(paie(MA()).A.katBetrag).toBe(480);
    expect(paie(MA({ eintritt: "2025-03-01" })).A.katBetrag).toBe(480);
  });
  it("AZK (L-B1) : Krank en Wartezeit non payé comble le Soll sans le dépasser", () => {
    const ma = MA({ eintritt: "2026-10-01" }), sd = SD(ma);
    // 19 jours × 8 h = 152 h + 16 h Krank Wartezeit (non payé) = 168 = Soll → pas d'Aufbau, paie = 152 h
    const T19 = ["01", "02", "05", "06", "07", "08", "09", "12", "13", "14", "15", "16", "19", "22", "23", "26", "27", "28", "29"].map((d) => ein(`2026-10-${d}`, d));
    const k2 = KRANK.slice(0, 2);
    const ohne = nachweisMonat({ monat: "2026-10", name: ma.name, sd, einsaetze: T19 });
    const mit = nachweisMonat({ monat: "2026-10", name: ma.name, sd, einsaetze: T19, kategorien: k2 });
    expect(mit.lohnkosten.gesamt, "aucun euro pour le Krank en Wartezeit").toBe(ohne.lohnkosten.gesamt);
    expect(mit.azk.aufbau).toBe(0);
    // Soll déjà atteint (21 jours) : le Krank non payé ne gonfle pas l'Ist
    const voll = ["01", "02", "05", "06", "07", "08", "09", "12", "13", "14", "15", "16", "19", "22", "23", "26", "27", "28", "29", "30"].map((d) => ein(`2026-10-${d}`, "v" + d));   // 20 × 8 = 160
    const k = nachweisMonat({ monat: "2026-10", name: ma.name, sd, einsaetze: voll, kategorien: k2 });
    expect(k.azk.ist, "160 h + 16 h non payées plafonnées au Soll 168").toBe(168);
    expect(k.azk.aufbau).toBe(0);
  });
  it("Nachweis / PDF (gabarit) : le Krank en Wartezeit s'imprime DOCUMENTÉ NON payé — heures et € imprimés = paie", () => {
    const ma = MA({ eintritt: "2026-10-01" }), sd = SD(ma);
    const nur = nachweisMonat({ monat: "2026-10", name: ma.name, sd, einsaetze: [], kategorien: KRANK.slice(0, 2), ohneEigenenSoll: true });
    const z = nur.zeilen.filter((x) => x.kategorie === "krank");
    expect(z.map((x) => [x.std, x.wartezeit, x.baustelle])).toEqual([[8, true, "Krank (Wartezeit · unbezahlt)"], [8, true, "Krank (Wartezeit · unbezahlt)"]]);
    const v = nachweisVorlageDaten(nur);
    const kl = v.lohnkosten.zeilen.find((l) => /^Krank/.test(l.label));
    expect(kl.label).toBe("Krank (Wartezeit, unbezahlt)");
    expect([kl.total, kl.menge, kl.summe, kl.imGrundlohn]).toEqual([16, 0, 0, false]);
    expect(nur.lohnkosten.gesamt, "aucun euro").toBe(0);
    expect(paie(ma, [], KRANK.slice(0, 2)).A.katBetrag).toBe(0);
    // mois mélangé : la ligne est PAYÉE (dans Grundlohn), et dit la part en Wartezeit ; la 1re journée ne décide plus du mois
    const mix = nachweisMonat({ monat: "2026-10", name: ma.name, sd, einsaetze: [], kategorien: KRANK, ohneEigenenSoll: true });
    expect(mix.lohnkosten.kategorien.krank).toMatchObject({ bezahlt: true, stunden: 32, summe: 240, wartezeit: 16 });
    expect(mix.lohnkosten.grundlohn.summe, "Grundlohn imprimé = paie").toBe(paie(ma).A.katBetrag);
    expect(mix.lohnkosten.grundlohn.stunden).toBe(16);
    const km = nachweisVorlageDaten(mix).lohnkosten.zeilen.find((l) => /^Krank/.test(l.label));
    expect(km.label).toBe("Krank (davon 16 h Wartezeit, unbezahlt)");
    expect(km.imGrundlohn).toBe(true);
    expect(mix.zeilen.filter((x) => x.wartezeit).map((x) => x.datum)).toEqual(["2026-10-20", "2026-10-21"]);
  });
});
