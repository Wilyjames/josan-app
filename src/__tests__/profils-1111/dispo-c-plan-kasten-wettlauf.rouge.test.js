// ROUGE VOULU : PLAN-1 — un refus `kasten_geaendert` (deux Disponenten, même Kasten, champs différents, dans la fenêtre lecture → écriture) jette la saisie du second au lieu de la refusionner — à verdir par src/data/repositories/planung.js:963
// ============================================================
//  PROFILS 1111 · Dispo · axe C · groupe plan.
//
//  MESURÉ À L'ÉCRAN (scripts/profils-1111/dispo-c-plan-kasten-wettlauf.mjs) : A change
//  l'Adresse d'un Kasten, B l'Uhrzeit du même Kasten au même instant. Les deux ont relu
//  le serveur AVANT l'écriture de l'autre ; le serveur refuse le second
//  (`kasten_geaendert`), `writeWeekZusammengefuehrt` relance l'erreur, la file de
//  l'écran (schreibfile.js) lâche la valeur, le temps réel remet la semaine du serveur
//  à l'écran : l'Uhrzeit de B a disparu, alors que le toast promet « Beim nächsten
//  Speichern wird zusammengeführt ». 4 tours sur 6 perdent une saisie sans porte.
//
//  ATTENDU : la porte qui fusionne REJOUE sa fusion quand le serveur dit que le Kasten
//  a changé entre sa lecture et son écriture (même base, serveur relu) — les deux
//  champs survivent, sans que la personne ait à ressaisir.
//  Le serveur est simulé (plan_woche_lesen / plan_woche_schreiben), comme dans
//  src/data/__tests__/wortlaut-532-tabellen-pfad.test.js.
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

import { planungRepository, FLAG_KEY } from "../../data/repositories/planung.js";
import { packWeek, unpackWeek, emptyBlock } from "../../lib/woche.js";

const TAG = "09.11-15.11.26";
function woche({ uhrzeit = "07:00-15:00", addr = "Alte Adresse" } = {}) {
  const b = emptyBlock();
  b.titles[0] = "Musterstrecke";
  b.addr = addr;
  b.days[0] = { ...b.days[0], uhrzeit, kunde: "Musterkunde" };
  return { tag: TAG, monday: new Date(Date.UTC(2026, 10, 9)).toISOString(), blocks: [b] };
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
});
afterEach(() => { delete globalThis.localStorage; });

describe("PLAN-1 · deux Disponenten, même Kasten, champs différents, fenêtre lecture → écriture", () => {
  it("le refus kasten_geaendert est refusionné : l'Uhrzeit du second ET l'Adresse du premier sont écrites", async () => {
    // l'écran de B a lu la semaine
    let serveur = woche();
    faux.antworten.plan_woche_lesen = () => ({ woche: packWeek(serveur), gelesen: { struktur: "s1", bloecke: ["h1"] }, version: 3 });
    await planungRepository.readWeek(TAG);

    // B change l'Uhrzeit ; A écrit l'Adresse ENTRE la relecture de B et l'écriture de B
    let essais = 0;
    faux.antworten.plan_woche_schreiben = (args) => {
      essais += 1;
      if (essais === 1) {
        serveur = woche({ addr: "Neue Adresse des Kollegen" });   // l'écriture de A est passée juste avant
        return { ok: false, code: "kasten_geaendert", kaesten: [0], woche: packWeek(serveur), gelesen: { struktur: "s1", bloecke: ["h2"] } };
      }
      serveur = unpackWeek(args.p_woche);
      return { ok: true, version: 5, geschrieben: [0], woche: args.p_woche, gelesen: { struktur: "s1", bloecke: ["h3"] } };
    };
    let fehler = null, r = null;
    try { r = await planungRepository.writeWeekZusammengefuehrt(TAG, woche({ uhrzeit: "06:30-14:30" })); } catch (e) { fehler = e; }

    expect(fehler && fehler.code, "la saisie du second n'est pas jetée avec un refus").toBeFalsy();
    expect(r && r.gespeichert, "la fusion rejouée est enregistrée").toBe(true);
    expect(essais, "un second essai est parti").toBe(2);
    expect(serveur.blocks[0].days[0].uhrzeit, "l'Uhrzeit du second").toBe("06:30-14:30");
    expect(serveur.blocks[0].addr, "l'Adresse du premier").toBe("Neue Adresse des Kollegen");
  });
});
