// mod-statistik 24 · 25 (11.11.2026) — LA CARTE « KOSTEN & ERLÖSE » RANGE LE CARBURANT DANS LE MÊME MOIS QUE LA STATISTIK.
// L'en-tête de finanzenKraftstoff.js promet « Total de la carte = Statistik ». Deux écarts de MOIS :
//  24 — la carte faisait taire l'estimation d'une Baustelle au carburant réel POUR TOUJOURS ; la Statistik ne la
//       fait taire que dans le mois où le réel existe (LAUF 4 · R3 : « un ticket d'octobre n'efface plus septembre »).
//  25 — le repli « même semaine ISO » posait un ticket du dimanche 01.11 sur l'Einsatz du mercredi 28.10 : octobre
//       à la carte, novembre à la Statistik (qui date le coût par sa position).
// Monde inventé ; les deux côtés sont demandés à leurs fonctions réelles.
import { describe, it, expect } from "vitest";
import { kraftstoffJeEinsatz, imZeitraum } from "../../modules/statistik/finanzenKraftstoff.js";
import { rentabilitaetJeBaustelle } from "../../modules/statistik/logic.js";

const e = (id, iso, wi, tag) => ({ id, name: "P-MS24-Udo", baustelle: "BAU-KS", date: new Date(iso + "T08:00:00"), wi, tag, net: 480, wirk: { zaehlt: true } });
const karte = (G, st, monat) => {
  const fn = kraftstoffJeEinsatz(G, st);
  const ein = G.valid.filter((x) => imZeitraum(`${x.date.getFullYear()}-${String(x.date.getMonth() + 1).padStart(2, "0")}-01`, { mode: "monat", selM: monat })).reduce((s, x) => s + fn(x), 0);
  const ohne = fn.ohneEinsatz.filter((p) => imZeitraum(p.datum, { mode: "monat", selM: monat })).reduce((s, p) => s + p.betrag, 0);
  return Math.round((ein + ohne) * 100) / 100;
};
const statistik = (G, st, monat) => rentabilitaetJeBaustelle({ einsaetze: G.valid, lohnBy: {}, fuelBy: G.fuelBy, kostenPositionen: st.alleKosten,
  echterKraftstoff: st.echterKraftstoff, periode: "monat", ankerIso: new Date(monat + "-15T12:00:00") }).summe.kraftstoff;

describe("mod-statistik 24 · l'estimation ne se tait que dans le mois du carburant réel", () => {
  const G = { valid: [e("s", "2026-09-10", 0, 3), e("o", "2026-10-12", 1, 0)], fuelBy: { s: 40, o: 30 }, netBy: {} };
  const ticket = { id: "k1", kategorie: "kraftstoff", quelle: "kraftstoff_anfrage", baustelle: "BAU-KS", datum: "2026-10-12", betrag: 70 };
  const st = { echterKraftstoff: new Set(["BAU-KS"]), abgeleiteteKosten: [ticket], alleKosten: [ticket] };
  it("septembre garde son estimation (40 €) — à la carte comme à la Statistik", () => {
    expect(statistik(G, st, "2026-09")).toBe(40);
    expect(karte(G, st, "2026-09")).toBe(40);        // ROUGE avant : 0
  });
  it("octobre : le réel (70 €), l'estimation (30 €) se tait — des deux côtés", () => {
    expect(statistik(G, st, "2026-10")).toBe(70);
    expect(karte(G, st, "2026-10")).toBe(70);
  });
  it("sans position datée pour le chantier : l'ancienne règle (silence partout), comme la Statistik", () => {
    const stOhne = { echterKraftstoff: new Set(["BAU-KS"]), abgeleiteteKosten: [], alleKosten: [] };
    expect(karte(G, stOhne, "2026-09")).toBe(statistik(G, stOhne, "2026-09"));
    expect(karte(G, stOhne, "2026-09")).toBe(0);
  });
});

describe("mod-statistik 25 · le repli « même semaine » ne franchit pas la fin du mois", () => {
  const G = { valid: [e("m", "2026-10-28", 0, 2)], fuelBy: { m: 25 }, netBy: {} };
  const ticket = { id: "k2", kategorie: "kraftstoff", quelle: "kraftstoff_anfrage", baustelle: "BAU-KS", datum: "2026-11-01", betrag: 50 };
  const st = { echterKraftstoff: new Set(["BAU-KS"]), abgeleiteteKosten: [ticket], alleKosten: [ticket] };
  it("ticket du dimanche 01.11, Einsatz du mercredi 28.10 : 50 € en novembre, octobre garde son estimation", () => {
    expect(statistik(G, st, "2026-10")).toBe(25);
    expect(statistik(G, st, "2026-11")).toBe(50);
    expect(karte(G, st, "2026-10")).toBe(25);         // ROUGE avant : 50
    expect(karte(G, st, "2026-11")).toBe(50);         // ROUGE avant : 0
  });
  it("même semaine ET même mois : le ticket suit toujours l'Einsatz de sa semaine (K08, inchangé)", () => {
    const G2 = { valid: [e("a", "2026-10-05", 0, 0)], fuelBy: { a: 9 }, netBy: {} };
    const t2 = { id: "k3", kategorie: "kraftstoff", quelle: "kraftstoff_anfrage", baustelle: "BAU-KS", datum: "2026-10-08", betrag: 60 };
    const fn = kraftstoffJeEinsatz(G2, { echterKraftstoff: new Set(["BAU-KS"]), abgeleiteteKosten: [t2], alleKosten: [t2] });
    expect(fn(G2.valid[0])).toBe(60);
    expect(fn.ohneEinsatz).toEqual([]);
  });
});
