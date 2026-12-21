// AUDIT A1 (30.11.2026) — compagnon de « audit-a1-senden-nur-gespeichert-inhalt » : la clé porte maintenant
// l'heure, la Baustelle et la fonction. Deux garde-fous : (1) la boucle d'attente (8 × 400 ms) laisse partir
// le plan dès que l'enregistrement en vol a atterri dans la base ; (2) le passage par packWeek/unpackWeek
// (la forme sous laquelle `planBasis` garde la semaine) ne fabrique aucune différence. Données inventées.
import { describe, it, expect, afterEach } from "vitest";
import { emptyBlock, packWeek, unpackWeek } from "../../../lib/woche.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { SENDEN_NUR_GESPEICHERT_SCHALTER, nichtGespeicherteSchichten, planNichtGespeichert } from "../planSendenGespeichert.js";

function woche({ uhrzeit = "07:00-15:00", baustelle = "Musterstadt", funktion = "100 SI" } = {}) {
  const b = emptyBlock();
  b.titles[2] = baustelle; b.days[2] = { ...b.days[2], uhrzeit, kunde: "Musterbahn" };
  b.pers = [{ perDay: Array.from({ length: 7 }, (_, d) => (d === 2
    ? { funktion, gemeldet: "Erik Erfunden", maId: "ma-e", abgerechnet: "", auto: "" }
    : { funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
  return { tag: "30.11-06.12.26", monday: "2026-11-30", blocks: [b] };
}
const AN = () => schalterLeserSetzen(() => ({ [SENDEN_NUR_GESPEICHERT_SCHALTER]: "an" }));
afterEach(() => schalterLeserSetzen(null));

describe("AUDIT A1 · senden nur gespeichert : le contenu de la Schicht", () => {
  it("la fonction changée à l'écran et pas au serveur est retenue", () => {
    expect(nichtGespeicherteSchichten(woche({ funktion: "200 SIPO" }), woche())).toHaveLength(1);
  });

  it("la forme seule ne bloque rien : espaces et tirets de l'heure, espaces et casse de la Baustelle et de la fonction", () => {
    const server = woche({ uhrzeit: "07:00-15:00", baustelle: "Baustelle Süd", funktion: "100 SI" });
    for (const uhrzeit of ["07:00-15:00", "07:00 - 15:00", "07:00 – 15:00", "07:00—15:00", " 07:00 -15:00 "])
      expect(nichtGespeicherteSchichten(woche({ uhrzeit, baustelle: "Baustelle Süd" }), server), uhrzeit).toEqual([]);
    expect(nichtGespeicherteSchichten(woche({ baustelle: "  baustelle   SÜD " }), server)).toEqual([]);
    expect(nichtGespeicherteSchichten(woche({ baustelle: "Baustelle Süd", funktion: "100 si" }), server)).toEqual([]);
    expect(nichtGespeicherteSchichten(woche({ uhrzeit: "07:00 - 16:00", baustelle: "Baustelle Süd" }), server)).toHaveLength(1);   // le contenu, lui, compte
  });

  it("la semaine gardée par la base (packWeek → unpackWeek) est égale à l'écran : rien n'est retenu", () => {
    for (const w of [woche(), woche({ uhrzeit: "22:00-06:00 P45", baustelle: "Baustelle Süd", funktion: "200 SIPO" })])
      expect(nichtGespeicherteSchichten(w, unpackWeek(packWeek(w)))).toEqual([]);
  });

  it("l'enregistrement en vol atterrit au 3ᵉ regard : le plan part (\"\"), sans relire au-delà", async () => {
    AN();
    const ecran = woche({ uhrzeit: "22:00-06:00" });
    let regards = 0; const pausen = [];
    const basis = () => (++regards < 3 ? woche() : unpackWeek(packWeek(ecran)));
    const r = await planNichtGespeichert(ecran, { basis, warten: async (ms) => { pausen.push(ms); }, lesen: async () => unpackWeek(packWeek(ecran)) });
    expect(r).toBe("");
    expect(regards).toBe(3);
    expect(pausen).toEqual([400, 400]);
  });

  it("l'enregistrement n'atterrit jamais : 8 regards, puis le motif — rien ne part", async () => {
    AN();
    let regards = 0;
    const r = await planNichtGespeichert(woche({ uhrzeit: "22:00-06:00" }), { basis: () => { regards++; return woche(); },
      warten: async () => {}, lesen: async () => woche() });
    expect(regards).toBe(8);
    expect(r).toMatch(/nicht gespeichert/);
    expect(r).toContain("1 Schicht ist auf dem Server noch nicht gespeichert");
    expect(r).not.toContain("fehlt auf dem Server");
    expect(r).toContain("Erik Erfunden");
  });
});
