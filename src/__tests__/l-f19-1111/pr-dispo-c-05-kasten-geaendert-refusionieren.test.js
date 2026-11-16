// ============================================================
//  PR-dispo-c-05 (M2.p-dispo-c → A.l-f19, MAJEUR) — planung.js
//  `writeWeekZusammengefuehrt` : deux Disponenten, MÊME Kasten, champs
//  DIFFÉRENTS. Le serveur refuse le second (`kasten_geaendert`) : la saisie
//  était relancée en erreur, la file de l'écran l'avait lâchée, et la phrase
//  promettait « Beim nächsten Speichern wird zusammengeführt » (faux).
//  Wortlaut l. 5569-5572 (clause 241 ②) : la sauvegarde d'un Kasten n'écrase pas
//  celle d'un autre planificateur ; champs différents → les deux survivent.
//  ROUGE avant : ① lève kasten_geaendert. VERT après : ① le serveur est relu,
//  la fusion refaite, les deux champs écrits ; ② au-delà de 3 refus, l'erreur
//  remonte et sa phrase ne promet plus une fusion qui n'arrive pas.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const faux = vi.hoisted(() => ({ aufrufe: [], antworten: {} }));
vi.mock("../../supabase.js", () => ({
  supabase: {
    rpc: async (nom, args) => {
      faux.aufrufe.push({ nom, args });
      const a = faux.antworten[nom];
      return { data: typeof a === "function" ? a(args) : a, error: null };
    },
  },
}));

import { planungRepository, FLAG_KEY, PLAN_TABELLEN_REFUS } from "../../data/repositories/planung.js";
import { packWeek, unpackWeek, emptyBlock } from "../../lib/woche.js";

const TAG = "12.10-18.10.26";
function woche({ kunde = "DB Netz", uhrzeit = "07:00 - 15:00" } = {}) {
  const b = emptyBlock();
  b.titles[0] = "Musterstrecke";
  b.days = b.days.map((d) => ({ ...d, uhrzeit, kunde }));
  return { tag: TAG, monday: new Date(2026, 9, 12).toISOString(), blocks: [b] };
}
let store;
beforeEach(() => {
  store = {};
  globalThis.localStorage = {
    getItem: (k) => (k === FLAG_KEY ? "tables" : store[k] ?? null),
    setItem: (k, v) => { store[k] = v; },
    removeItem: (k) => { delete store[k]; },
  };
  faux.aufrufe = []; faux.antworten = {};
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => { delete globalThis.localStorage; vi.restoreAllMocks(); });

async function zweiDisponenten(refuseN) {
  let server = woche();
  let g = 1;
  faux.antworten.plan_woche_lesen = () => ({ woche: packWeek(server), gelesen: { struktur: "s1", bloecke: ["h" + g] }, version: g });
  const gelesen = await planungRepository.readWeek(TAG);                  // ma base (le serveur garde ses sid)
  const klon = () => JSON.parse(JSON.stringify(gelesen));
  const kollege = () => { const w = klon(); w.blocks[0].days = w.blocks[0].days.map((d) => ({ ...d, kunde: "Treffpunkt Nord" })); return w; };
  server = kollege(); g = 2;                                              // A (le collègue) a écrit le Treffpunkt
  const meins = klon();
  meins.blocks[0].days = meins.blocks[0].days.map((d) => ({ ...d, uhrzeit: "06:00 - 14:00" }));   // B : l'Uhrzeit
  let refus = 0;
  faux.antworten.plan_woche_schreiben = (args) => {
    if (refus < refuseN) { refus++; g++; return { ok: false, code: "kasten_geaendert", kaesten: [0], gelesen: { struktur: "s1", bloecke: ["h" + g] } }; }
    return { ok: true, version: 9, geschrieben: [0], woche: args.p_woche, gelesen: { struktur: "s1", bloecke: ["hx"] } };
  };
  return planungRepository.writeWeekZusammengefuehrt(TAG, meins);
}

describe("PR-dispo-c-05 · kasten_geaendert : on relit et on refusionne", () => {
  it("① un refus kasten_geaendert : la fusion est refaite, les deux champs survivent", async () => {
    const r = await zweiDisponenten(1);
    expect(r.gespeichert).toBe(true);
    const schreiben = faux.aufrufe.filter((a) => a.nom === "plan_woche_schreiben");
    expect(schreiben.length).toBe(2);
    const w = unpackWeek(schreiben[1].args.p_woche);
    expect(w.blocks[0].days[0].kunde).toBe("Treffpunkt Nord");
    expect(w.blocks[0].days[0].uhrzeit).toBe("06:00 - 14:00");
  });
  it("② refus répétés : au-delà de 3 essais l'erreur remonte, et la phrase ne promet pas de fusion", async () => {
    await expect(zweiDisponenten(10)).rejects.toMatchObject({ code: "kasten_geaendert" });
    expect(faux.aufrufe.filter((a) => a.nom === "plan_woche_schreiben").length).toBe(3);
    expect(PLAN_TABELLEN_REFUS.kasten_geaendert).not.toMatch(/Beim nächsten Speichern wird zusammengeführt/);
    expect(PLAN_TABELLEN_REFUS.kasten_geaendert).toMatch(/nicht gespeichert/i);
  });
});
