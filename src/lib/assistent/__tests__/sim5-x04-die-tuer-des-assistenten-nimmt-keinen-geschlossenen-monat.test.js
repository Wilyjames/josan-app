// ============================================================
//  BANC · SIM5 X04 — LES DEUX PORTES DE L'ASSISTANT NE TOUCHENT PAS UN MOIS CLOS.
//
//  22.10.2026, coordinateur cloud. X04 est prouvé à l'écran (LohnMonatView,
//  App.jsx:16891, corrigé par O1) ; la coordination a demandé la CAUSE, pas ce
//  seul bouton (COORDINATION.md, 10 h 40), et le recensement d'O1 a trouvé la
//  même famille ici : `planSchreibenTuer` écrit une personne sur une Schicht,
//  `planZuruecknehmenTuer` vide la cellule — pour un jour qui peut tomber dans
//  un mois centralement clos — et aucune des deux ne consultait la clôture.
//  Elles gardaient la qualification (`darf`), jamais le mois.
//
//  La règle tenue : l'hôte donne `istGeschlossen` (la lecture de la maison,
//  `abschlussRepository.istGeschlossen`) ; un jour d'un mois clos est refusé
//  AVANT toute écriture, avec le mot exact du Wochenplan (App.jsx:7634), et
//  rien ne part — ni trace, ni cloche. Un mois ouvert s'écrit comme avant.
// ============================================================
import { describe, it, expect } from "vitest";
import { planSchreibenTuer } from "../planTuer.js";
import { planZuruecknehmenTuer } from "../planZurueck.js";

const zelle = (o = {}) => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "", maId: "", abMaId: "", zweitfunktion: "", ...o });
const woche = (gemeldet = "") => ({
  tag: "2026-KW41", monday: "2026-10-05",
  blocks: [{
    addr: "", rechnr: "",
    titles: ["Kandel", "Kandel", "", "", "", "", ""],
    days: Array(7).fill(null).map(() => ({ uhrzeit: "06:00-16:00", kunde: "Infrago", status: "" })),
    pers: [
      { perDay: Array(7).fill(null).map((_, i) => zelle({ funktion: "150 SA", ...(i === 1 && gemeldet ? { gemeldet, maId: "m1" } : {}) })) },
    ],
    mat: [],
  }],
});
const STAMM = { mitarbeiter: [{ id: "m1", name: "Alain Nguemnang" }] };
const JETZT = new Date(2026, 9, 7, 9, 0, 0);
const ARGS = { was: "plane", person: "Alain Nguemnang", ort: "Kandel", funktion: "SA", zeit: { iso: "2026-10-06" }, von: "chef" };
const MOT_OKTOBER = "Oktober 2026 — Monat abgeschlossen: keine Änderung mehr möglich.";

const welt = ({ gemeldet = "", zu = [] } = {}) => {
  const spuren = { update: 0, log: [], sende: [], gefragt: [] };
  const w = woche(gemeldet);
  const host = {
    weeks: () => [w], anzeige: () => 0, stammdaten: () => STAMM, darf: () => ({ erlaubt: true, gruende: [] }), jetzt: () => JETZT,
    updateWeek: (i, mut) => { spuren.update += 1; mut(w); },
    logEreignis: async (e) => { spuren.log.push(e); },
    sende: async (n) => { spuren.sende.push(n); },
    istGeschlossen: async (mk) => { spuren.gefragt.push(mk); return zu.includes(mk); },
  };
  return { w, spuren, host };
};

const ERGEBNIS = {
  geschrieben: { woche: "2026-KW41", block: 0, zeile: 0, tag: 1 },
  person: "Alain Nguemnang", maId: "m1", baustelle: "Kandel",
  patch: { gemeldet: "Alain Nguemnang", maId: "m1" }, vorherFelder: { gemeldet: "", maId: "" },
};

describe("① planSchreiben — un jour d'un mois clos ne reçoit personne", () => {
  it("refuse avec le mot du Wochenplan, AVANT toute écriture, sans trace ni cloche", async () => {
    const { w, spuren, host } = welt({ zu: ["2026-10"] });
    await expect(planSchreibenTuer(host)(ARGS)).rejects.toMatchObject({ code: "monat_geschlossen", message: MOT_OKTOBER });
    expect(spuren.gefragt).toEqual(["2026-10"]);
    expect(spuren.update).toBe(0);
    expect(w.blocks[0].pers[0].perDay[1].gemeldet).toBe("");
    expect(spuren.log).toEqual([]);
    expect(spuren.sende).toEqual([]);
  });

  it("témoin : un mois OUVERT s'écrit exactement comme avant", async () => {
    const { w, spuren, host } = welt({ zu: ["2026-11"] });
    const r = await planSchreibenTuer(host)(ARGS);
    expect(r.ok).toBe(true);
    expect(w.blocks[0].pers[0].perDay[1]).toMatchObject({ gemeldet: "Alain Nguemnang", maId: "m1" });
    expect(spuren.log.length).toBe(1);
    expect(spuren.sende.length).toBe(0);   // AUDIT-2 S1 : planification silencieuse jusqu'à « Plan senden »
  });
});

describe("② planZuruecknehmen — la cellule d'un mois clos ne se vide pas", () => {
  it("refuse avec le mot du Wochenplan, AVANT toute écriture, sans trace ni cloche", async () => {
    const { w, spuren, host } = welt({ gemeldet: "Alain Nguemnang", zu: ["2026-10"] });
    await expect(planZuruecknehmenTuer(host)({ von: "chef", ergebnis: ERGEBNIS }))
      .rejects.toMatchObject({ code: "monat_geschlossen", message: MOT_OKTOBER });
    expect(spuren.gefragt).toEqual(["2026-10"]);
    expect(spuren.update).toBe(0);
    expect(w.blocks[0].pers[0].perDay[1].gemeldet).toBe("Alain Nguemnang");
    expect(spuren.log).toEqual([]);
    expect(spuren.sende).toEqual([]);
  });

  it("témoin : un mois OUVERT se reprend exactement comme avant", async () => {
    const { w, spuren, host } = welt({ gemeldet: "Alain Nguemnang", zu: [] });
    const r = await planZuruecknehmenTuer(host)({ von: "chef", ergebnis: ERGEBNIS });
    expect(r.ok).toBe(true);
    expect(w.blocks[0].pers[0].perDay[1].gemeldet).toBe("");
    expect(spuren.log.length).toBe(1);
  });
});
