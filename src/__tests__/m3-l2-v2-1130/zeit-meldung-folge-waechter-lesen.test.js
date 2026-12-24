// ============================================================
//  M3 · LOT L2 · VAGUE 2 (30.11.2026) · C09 — la sentinelle ne lit le Zeitbefund que chez le profil
//  qui porte la suite (mesure prod : `state:zeitbefunde` ≈ 408 Ko lu toutes les 5 min chez TOUT profil
//  Dispo dès qu'une suite était ouverte, et malgré `aktiv=false`).
//   ① AN, profil sans suite (une Nachmeldung chez le Lohn) : AUCUNE lecture de state:zeitbefunde
//   ② AN, `aktiv=false` (hors de l'écran « Abwesenheiten ») : AUCUNE lecture chez qui porte la suite sans
//      écrire les Abwesenheiten (Teamleiter) ; ②b (FONCTIONS-1, 24.12) : le profil qui la porte ET écrit
//      les Abwesenheiten la règle aussi là — sinon la tâche restait ouverte jusqu'à l'ouverture de cet écran
//   ③ AN, le profil qui porte la suite : une lecture, la suite est réglée (témoin)
//   ④ AUS : aucune lecture (inchangé)
//  React sans DOM : useEffect est joué à la main (le dépôt n'a ni jsdom ni testing-library).
//  Données inventées.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const M = vi.hoisted(() => ({ store: {}, gelesen: [], effekte: [], akteur: null }));
vi.mock("react", async (orig) => ({ ...(await orig()),
  useEffect: (fn) => { M.effekte.push(fn); },
  useRef: (v) => ({ current: v }),
  useState: (i) => [typeof i === "function" ? i() : i, () => {}],
}));
vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsRepository: {
    sende: async (n) => n, sendeAlle: async () => {}, raeumeAuf: async () => {},
    zurueckziehen: async () => {}, zurueckziehenAlle: async () => {}, meldungenVomTyp: async () => [],
  },
}));
vi.mock("../../lib/storage.js", async (orig) => ({ ...(await orig()),
  sGet: async (k, d) => { M.gelesen.push(k); return k in M.store ? JSON.parse(JSON.stringify(M.store[k])) : d; },
  sSet: async (k, v) => { M.store[k] = JSON.parse(JSON.stringify(v)); return true; },
  sSeriell: (k, fn) => fn(),
}));
vi.mock("../../lib/verlauf.js", async (orig) => ({ ...(await orig()),
  verlaufAkteur: () => M.akteur, logEreignis: async () => {} }));

const { _readFromFuerBank } = await import("../../data/backendFlag.js");
const { default: AbwesenheitWaechter } = await import("../../modules/abwesenheit/components/AbwesenheitWaechter.jsx");
const { ZEITBEFUND_KEY } = await import("../../modules/zeitbefund/logic.js");

const AN = () => _readFromFuerBank({ "zeit:meldung_folge_1130": "an" });
const AUS = () => _readFromFuerBank({});
const NM = { id: "nm-1", typ: "nachmeldung", name: "Ma Probe", maId: "m-1", von: "2026-11-26", bis: "2026-11-26",
  gemeldetMin: 480, status: "genehmigt", entschieden: "2026-11-27T10:00:00.000Z" };
const ZB = { "zb-1": { id: "zb-1", tag: "2026-11-26", person: { name: "Ma Probe", maId: "m-1" }, quellen: { ist: { wer: "x" } }, korrekturen: [] } };

/** Monte AbwesenheitWaechter puis la FolgeWaechter qu'il rend, joue leurs effets, laisse finir les tours. */
async function monte({ aktiv = true, drole }) {
  M.akteur = { name: "Probe", drole };
  const el = AbwesenheitWaechter({ antraege: [NM], mitarbeiter: [], aktiv });
  el.type(el.props);
  const aufraeumen = M.effekte.map((f) => f()).filter((f) => typeof f === "function");
  for (let i = 0; i < 20; i++) await new Promise((r) => setTimeout(r, 0));
  aufraeumen.forEach((f) => f());
  return M.gelesen.filter((k) => k === ZEITBEFUND_KEY).length;
}

beforeEach(() => { M.store = { [ZEITBEFUND_KEY]: ZB, "state:antraege": [NM] }; M.gelesen = []; M.effekte = []; vi.spyOn(console, "warn").mockImplementation(() => {}); });
afterEach(() => { AUS(); vi.restoreAllMocks(); });

describe("C09 · la sentinelle de la suite ne lit le Zeitbefund que chez le profil qui la porte", () => {
  it("① AN, profil sans suite : aucune lecture de state:zeitbefunde", async () => {
    AN();
    expect(await monte({ drole: "lohn" })).toBe(0);
    expect(await monte({ drole: "material" })).toBe(0);
  });

  it("② AN, aktiv=false : aucune lecture chez le profil qui porte la suite sans écrire les Abwesenheiten", async () => {
    AN();
    expect(await monte({ aktiv: false, drole: "teamleiter" })).toBe(0);
    expect(M.store["state:antraege"][0].folge?.erledigtAm).toBeFalsy();
  });

  it("②b AN, aktiv=false, le profil qui porte la suite et écrit les Abwesenheiten : la suite est réglée sur n'importe quel écran", async () => {
    AN();
    expect(await monte({ aktiv: false, drole: "einsatzleiter" })).toBe(1);
    expect(M.store["state:antraege"][0].folge?.erledigtAm).toBeTruthy();
    M.gelesen = []; M.effekte = [];
    expect(await monte({ aktiv: false, drole: "lohn" })).toBe(0);   // une Nachmeldung n'est pas la suite du Lohn
  });

  it("③ AN, le profil qui porte la suite : il lit, et la suite est réglée", async () => {
    AN();
    expect(await monte({ drole: "einsatzleiter" })).toBe(1);
    expect(M.store["state:antraege"][0].folge?.erledigtAm).toBeTruthy();
  });

  it("④ AUS : aucune lecture", async () => {
    AUS();
    expect(await monte({ drole: "einsatzleiter" })).toBe(0);
  });
});
