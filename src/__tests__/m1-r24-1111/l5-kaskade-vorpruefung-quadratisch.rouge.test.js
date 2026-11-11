// ============================================================
//  M1.r24 · lot 5 — LE REFUS « EINTRÄGE ANDERER BEREICHE » COMPTE EN TEMPS
//  QUADRATIQUE (lib/baustelleCascade.js, `geaenderteEintraege`).
//
//  Quand la sonde du serveur refuse une clé (le cas ordinaire d'une
//  Einsatzleitung qui supprime une Baustelle portant un Tankbeleg), la cascade
//  compte les entrées touchées pour son message : pour CHAQUE entrée de
//  l'ancienne liste, elle parcourt la nouvelle en re-sérialisant les DEUX
//  objets à chaque comparaison (`alt.filter(x => !neu.some(y =>
//  JSON.stringify(y) === JSON.stringify(x)))`). Pour n entrées inchangées :
//  ~n²/2 comparaisons, ~n² sérialisations — l'onglet gèle avant de dire non.
//
//  Mesure du banc : 3 000 transactions de carburant (une année de cartes),
//  UNE seule touche la Baustelle supprimée. Juste : un nombre de
//  sérialisations proportionnel à n (ici borné très large à 50·n).
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../lib/storage.js";
import { baustellenLoeschplan, kaskadeVorpruefung } from "../../lib/baustelleCascade.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";

const BAU = "L5-BAU-01";
const TAG = "26.10-01.11.26";
const N = 3000;
const woche = () => ({
  tag: TAG, monday: "2026-10-26T00:00:00.000Z",
  blocks: [{ addr: "", rechnr: "", titles: [BAU, "", "", "", "", "", ""],
    days: Array(7).fill(null).map(() => ({ uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "" })),
    pers: [], mat: [] }],
});

const thenable = (wert) => ({ then: (ok) => { ok(wert); return Promise.resolve(wert); } });
vi.mock("../../supabase.js", () => ({
  supabase: {
    rpc: (nom, args) => {
      if (nom === "app_state_probe")
        return thenable({ data: args.p_key === "state:fuelreq" ? "abgelehnt: gehört nicht zum eigenen Schreibbereich" : "ok", error: null });
      return thenable({ data: null, error: null });
    },
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null }) }) }) }),
  },
}));

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false); setGlobalDemo(false);
  setVerlaufAkteur({ name: "Banc", drole: "einsatzleiter" });
});

describe("lot 5 · le compte du refus de la Vorprüfung reste linéaire", () => {
  it(`${N} transactions, une seule de la Baustelle : le refus compte 1 sans ~n² sérialisations`, async () => {
    const transaktionen = Array.from({ length: N }, (_, i) => ({ id: "t-" + i, karte: "K-" + (i % 40),
      datum: "2026-" + String(1 + (i % 12)).padStart(2, "0") + "-15", liter: 40 + (i % 30), betrag: 70 + (i % 50),
      kennzeichen: "XX-L5 " + (100 + (i % 60)), baustelle: i === N - 1 ? BAU : "L5-ANDERE-" + (i % 25) }));
    MEM["state:fuelreq"] = { belege: [], anfragen: [], transaktionen };
    const plan = baustellenLoeschplan([woche()], { baustelle: BAU });

    const echt = JSON.stringify; let aufrufe = 0;
    JSON.stringify = (...a) => { aufrufe += 1; return echt(...a); };
    const t0 = Date.now();
    let fremd;
    try { fremd = await kaskadeVorpruefung(plan); } finally { JSON.stringify = echt; }
    const ms = Date.now() - t0;
    console.log(`[l5] kaskadeVorpruefung : ${aufrufe} JSON.stringify, ${ms} ms pour ${N} transactions`);

    expect(fremd.map((f) => [f.key, f.anzahl])).toEqual([["state:fuelreq", 1]]);
    expect(aufrufe, `sérialisations pour ${N} entrées (mesuré : ${ms} ms)`).toBeLessThan(50 * N);
  });
});
