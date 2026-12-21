// ============================================================
//  AUDIT2-1113 · A2-outils-03 · MAJEUR (sous `smart.auftragsbuch_server`
//  = "ein" ; AUS par défaut) — banc ROUGE sur ee18deeb2c.
//  Poste partagé : le compte A se déconnecte, le compte B se connecte dans
//  le même onglet en moins de 60 s. `geraeteSpeicher` (smart/speicher.js)
//  garde l'enveloppe du compte A : `kontoId` n'est relu que par `laden()`,
//  lui-même espacé de 60 s, et l'Abmelden (AuthGate) ne recharge pas la
//  page ni n'oublie l'enveloppe. B lit donc le livre des ordres de A
//  (Lage › « Deine Aufträge an Josan ») et un geste de B (« Später »,
//  un ordre) part au serveur sous le compte… de A, ou mêle les listes.
//  Vert quand B ne voit et n'écrit que SA liste.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const SESSION = { id: "konto-a" };
const SERVER = {};   // konto → art → { wert, stand }
vi.mock("../../../supabase.js", () => ({
  supabase: {
    auth: { getSession: async () => ({ data: { session: { user: { id: SESSION.id } } } }) },
    rpc: async (name, args) => {
      const k = (SERVER[SESSION.id] ||= {});
      const z = (k[args.p_art] ||= { wert: [], stand: 0 });
      if (name === "smart_konto_lesen") return { data: { wert: z.wert, stand: z.stand }, error: null };
      if (name === "smart_konto_schreiben") { z.wert = args.p_wert; z.stand += 1; return { data: { stand: z.stand }, error: null }; }
      return { data: null, error: { message: "unbekannt" } };
    },
  },
}));

import { geraeteSpeicher, _kontoSpeicherVergessen } from "../../../modules/smart/speicher.js";
import { AUFTRAGSBUCH_SCHALTER } from "../../../modules/smart/auftragRepository.js";
import { AUFTRAEGE_KEY } from "../../../lib/assistent/auftraege.js";

const KARTE = { [AUFTRAGSBUCH_SCHALTER]: "ein" };
const ruhe = () => new Promise((r) => setTimeout(r, 200));
let altLS;
function fauxLocalStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)),
    removeItem: (k) => m.delete(k), key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; } };
}

beforeEach(() => {
  altLS = globalThis.localStorage;
  Object.defineProperty(globalThis, "localStorage", { value: fauxLocalStorage(), configurable: true, writable: true });
  for (const k of Object.keys(SERVER)) delete SERVER[k];
  SESSION.id = "konto-a";
  _kontoSpeicherVergessen();
});
afterEach(() => {
  _kontoSpeicherVergessen();
  Object.defineProperty(globalThis, "localStorage", { value: altLS, configurable: true, writable: true });
});

const ordre = (id) => ({ id, titel: "Ordre " + id, stand: "offen", zeit: "2026-11-12T08:00:00.000Z" });

describe("A2-outils-03 · le livre des ordres suit le compte connecté", () => {
  it("ROUGE : B, connecté 30 s après A dans le même onglet, ne lit ni n'écrit la liste de A", async () => {
    let s = geraeteSpeicher({ karte: KARTE, jetzt: 0 });
    await s.laden();   // le chargement que la coque lance en fond, attendu ici
    await ruhe();
    expect(s.bereit).toBe(true);
    s.setItem(AUFTRAEGE_KEY, JSON.stringify([ordre("a1")]));
    await s.warten();
    expect(SERVER["konto-a"].auftraege.wert.map((x) => x.id)).toEqual(["a1"]);   // témoin : A est bien au serveur

    SESSION.id = "konto-b";   // Abmelden de A, Anmelden de B — sans rechargement
    s = geraeteSpeicher({ karte: KARTE, jetzt: 30_000 });
    await ruhe();
    const vueB = s.getItem(AUFTRAEGE_KEY) || "[]";
    s.setItem(AUFTRAEGE_KEY, JSON.stringify([ordre("b1")]));
    await s.warten();
    const serveurB = ((SERVER["konto-b"] || {}).auftraege || { wert: [] }).wert.map((x) => x.id);
    const serveurA = SERVER["konto-a"].auftraege.wert.map((x) => x.id);

    expect(vueB, "B lit le livre des ordres de A").not.toContain("a1");
    expect(serveurA, "le geste de B est écrit dans le compte de A").not.toContain("b1");
    expect(serveurB, "le geste de B n'arrive pas dans son compte").toContain("b1");
  });
});
