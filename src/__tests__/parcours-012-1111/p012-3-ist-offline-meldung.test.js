// P012-3 (verdi par rev-abschluss, 11.11) — était ROUGE VOULU : hors ligne, « Speichern » d'une Ist-Zeit (Zeiterfassung) gèle la ligne ~10 s sans retour, puis
// répond « Stand des Monatsabschlusses nicht lesbar — wie geschlossen behandelt: Grund ist Pflicht — ohne ihn ist
// die Änderung später nicht erklärbar » : la ligne n'a aucun champ « Grund », le réseau n'est pas nommé, et rien
// ne dit de réessayer — à verdir par la correction dans src/modules/abschluss/monatUnlesbar.js
// (`alsGeschlossenUnlesbar` : le refus porte aussi la consigne « bitte erneut versuchen, sobald der
// Monatsabschluss gelesen werden kann », qu'il ne met aujourd'hui que dans `hinweis`).
//
// PARCOURS 012 (Teamleiter · heures) — 11.11.2026. Mesuré au navigateur, monde de banc local : réseau coupé,
// Durchführung › 🕐 Zeiterfassung › Arvid Brachfeld 07:00–18:00 › Speichern → champs gelés, puis le toast ci-dessus ;
// au retour du réseau rien n'est parti (la saisie n'est pas en file — c'est la décision (b) du 06.11 : un mois
// illisible se traite comme clos, ce banc NE la remet PAS en cause). Il exige seulement que le refus dise la vérité
// utile : la lecture a échoué, réessayer. Harnais repris de src/__tests__/h3-module/h3-mois-illisible-traite-comme-clos.test.js.
import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";

vi.mock("../../supabase.js", () => ({
  supabase: {
    rpc: () => ({ then: (ok) => ok({ data: null, error: null }) }),
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null }) }) }) }),
  },
}));

const { MEM, setDemo, setGlobalDemo } = await import("../../lib/storage.js");
const { ABSCHLUSS_KEY } = await import("../../modules/abschluss/repository.js");
const { zeitbefundRepository } = await import("../../modules/zeitbefund/repository.js");
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { _leseFehlerVergessen } = await import("../../lib/leseFehler.js");
const { sitzungWiederDa } = await import("../../lib/sitzung-tot.js");

const SERVER = new Map();
let KAPUTT = new Set();
let GESCHRIEBEN = [];
let echterWindow;
const AKTEUR = "P-Teamleiter (erfunden)";

beforeEach(() => {
  setDemo(false); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  SERVER.clear(); KAPUTT = new Set(); GESCHRIEBEN = [];
  try { _leseFehlerVergessen(); } catch { /* rien */ }
  setVerlaufAkteur({ name: AKTEUR, drole: "teamleiter" });
  echterWindow = globalThis.window;
  globalThis.window = { ...(echterWindow || {}), addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
    storage: {
      get: async (key) => {
        if (KAPUTT.has(key)) throw Object.assign(new TypeError("Failed to fetch"), { status: 0 });   // ce que rend le navigateur hors ligne
        const r = SERVER.get(key);
        return r ? { value: r.value, version: r.version } : null;
      },
      set: async (key, json) => {
        GESCHRIEBEN.push(key);
        const v = ((SERVER.get(key) || {}).version || 0) + 1;
        SERVER.set(key, { value: json, version: v });
        return { version: v };
      },
    } };
});
afterEach(() => {
  globalThis.window = echterWindow; setVerlaufAkteur(null); sitzungWiederDa();
  try { _leseFehlerVergessen(); } catch { /* rien */ }
});

const TAG = "09.11-15.11.26";
const speichern = () => zeitbefundRepository.istSetzen({ sid: `${TAG}|0|0|1`, tag: "2026-11-09",
  person: { name: "Arvid Brachfeld (erfunden)" }, ort: { weekTag: TAG, bi: 0, d: 0, pi: 1 },
  von: "07:00", bis: "18:00", abgleich: "offen", planNetto: 450,
  akteur: AKTEUR, rolle: "teamleiter", kanal: "einsatzleiter" });

describe("parcours 012 · ③ hors ligne, le refus d'une Ist-Zeit dit quoi faire", () => {
  it("témoin : en ligne, mois ouvert, la saisie du Teamleiter s'écrit", async () => {
    await speichern();
    expect(GESCHRIEBEN).toContain("state:ist");
  });
  it("Monatsabschluss illisible (réseau) : refusé, rien n'est écrit, et le message dit de réessayer", async () => {
    KAPUTT.add(ABSCHLUSS_KEY);
    const e = await speichern().then(() => null, (x) => x);
    expect(e, "refusé (décision (b) du 06.11, inchangée)").toBeTruthy();
    expect(GESCHRIEBEN.filter((k) => /state:ist|zeitbefund/.test(k))).toEqual([]);
    expect(String(e.message)).toMatch(/nicht lesbar/);
    expect(String(e.message), "la consigne utile, pas seulement « Grund ist Pflicht » qu'aucun champ de la ligne ne permet de donner")
      .toMatch(/erneut versuchen/);
  });
});
