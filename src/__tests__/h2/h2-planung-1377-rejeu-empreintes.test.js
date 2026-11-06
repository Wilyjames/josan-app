// ============================================================
//  H2 · src/data/repositories/planung.js:1377 — LA SEMAINE REJOUÉE DE LA
//  FILE PART AUX TABLES AVEC LES EMPREINTES DU MOMENT DE LA MISE EN FILE.
//
//  Au socle ca85b48a4 (ROUGE) : `rejeuInDieTabellen` relit les tables
//  (`tabellenLesen` rafraîchit `_gelesen`) puis écrit la semaine retenue avec
//  ces empreintes FRAÎCHES : le CAS par Kasten du serveur compare la semaine
//  périmée à l'état d'à l'instant, il ne voit plus que d'autres ont changé des
//  Kästen depuis le dépôt, et la copie périmée écrase tout.
//  Avec le correctif (VERT) : `p_gelesen` = les empreintes connues quand la
//  semaine est entrée dans la file (dépôt du dernier souffle `vormerkenWeek`
//  ou copie KV `kv.writeWeek`) ; sans empreinte de mise en file (ou pour un
//  autre contenu que celui déposé), `p_gelesen: null` — le serveur refuse
//  (`erst_lesen`) et la semaine est GARÉE, visible, jamais jetée.
//  Doublure en mémoire du serveur (CAS par empreinte), aucun réseau.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const srv = vi.hoisted(() => ({ aufrufe: [], woche: null, gelesen: null, n: 0 }));
vi.mock("../../supabase.js", () => ({
  supabase: {
    rpc: async (nom, args) => {
      srv.aufrufe.push({ nom, args: JSON.parse(JSON.stringify(args)) });
      if (nom === "plan_woche_lesen") return { data: srv.woche ? { woche: srv.woche, gelesen: srv.gelesen } : { woche: null }, error: null };
      if (nom === "plan_woche_schreiben") {
        // CAS par empreinte, comme plan_woche_schreiben_kern (sans empreinte : erst_lesen)
        if (srv.woche && args.p_gelesen == null) return { data: { ok: false, code: "erst_lesen", kaesten: [], woche: srv.woche, gelesen: srv.gelesen }, error: null };
        if (srv.woche && JSON.stringify(args.p_gelesen) !== JSON.stringify(srv.gelesen)) return { data: { ok: false, code: "kasten_geaendert", kaesten: [0], woche: srv.woche, gelesen: srv.gelesen }, error: null };
        srv.n += 1; srv.woche = args.p_woche; srv.gelesen = { struktur: "s" + srv.n, bloecke: ["h" + srv.n] };
        return { data: { ok: true, woche: srv.woche, gelesen: srv.gelesen }, error: null };
      }
      return { data: null, error: null };
    },
  },
}));

import * as P from "../../data/repositories/planung.js";
import { packWeek, emptyBlock } from "../../lib/woche.js";

const TAG = "02.11-08.11.26";
function woche(titel) {
  const b = emptyBlock();
  b.titles[0] = titel;
  b.days[0] = { ...b.days[0], uhrzeit: "07:00 - 15:00", kunde: "DB Netz" };
  return { tag: TAG, monday: new Date(2026, 10, 2).toISOString(), blocks: [b] };
}
const G0 = { struktur: "s0", bloecke: ["h0"] };
const G1 = { struktur: "s1", bloecke: ["h-kollege"] };
let store;
const geschrieben = () => srv.aufrufe.filter((x) => x.nom === "plan_woche_schreiben");

beforeEach(() => {
  store = {};
  globalThis.localStorage = {
    getItem: (k) => (k === P.FLAG_KEY ? "tables" : store[k] ?? null),
    setItem: (k, v) => { store[k] = String(v); },
    removeItem: (k) => { delete store[k]; },
  };
  srv.aufrufe = []; srv.n = 0; P._h2RejeuBasisFuerBank?.();
  srv.woche = packWeek(woche("Stand beim Öffnen")); srv.gelesen = G0;
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => { delete globalThis.localStorage; vi.restoreAllMocks(); });

describe("H2 · planung.js:1377 — Rejeu mit den Empreintes der Mise en file", () => {
  it("① dernier souffle déposé sur G0, un collègue écrit (G1), rejeu → le serveur refuse, la semaine est garée, rien n'est écrasé", async () => {
    await P.planungRepository.readWeek(TAG);                       // l'écran lit : _gelesen = G0
    const stale = woche("Mein letzter Atemzug");
    P.planungRepository.vormerkenWeek(TAG, stale);                  // mise en file sur G0
    srv.woche = packWeek(woche("Kollege hat geändert")); srv.gelesen = G1;   // un autre écrit entre-temps
    const ok = await P.rejeuInDieTabellen("plan:week:" + TAG, JSON.stringify(packWeek(stale)));
    const w = geschrieben();
    expect(w.length).toBe(1);
    expect(w[0].args.p_gelesen, "les empreintes du MOMENT de la mise en file, pas celles relues à l'instant").toEqual(G0);
    expect(ok).toBe(false);
    expect(JSON.stringify(srv.woche)).toContain("Kollege hat geändert");
    const offen = P.planRejeuOffen();
    expect(offen.map((x) => x.tag), "garée, visible").toEqual([TAG]);
    expect(JSON.parse(store[P.PLAN_REJEU_OFFEN_KEY])[TAG].json, "la saisie reste sur l'appareil").toBe(JSON.stringify(packWeek(stale)));
    P.planRejeuVerstanden(TAG);
  });

  it("② sans empreinte de mise en file (dépôt d'avant, autre contenu) → p_gelesen null, refus erst_lesen, semaine garée", async () => {
    await P.planungRepository.readWeek(TAG);
    srv.gelesen = G1;
    const fremd = JSON.stringify(packWeek(woche("Nie hier vorgemerkt")));
    const ok = await P.rejeuInDieTabellen("plan:week:" + TAG, fremd);
    const w = geschrieben();
    expect(w.length).toBe(1);
    expect(w[0].args.p_gelesen, "jamais les empreintes fraîches d'une lecture faite au rejeu").toBeNull();
    expect(ok).toBe(false);
    expect(JSON.stringify(srv.woche)).toContain("Stand beim Öffnen");
    expect(P.planRejeuOffen().map((x) => x.tag)).toEqual([TAG]);
    P.planRejeuVerstanden(TAG);
  });

  it("③ personne n'a écrit depuis le dépôt → la semaine passe (même empreinte G0)", async () => {
    await P.planungRepository.readWeek(TAG);
    const stale = woche("Gerade getippt");
    P.planungRepository.vormerkenWeek(TAG, stale);
    expect(await P.rejeuInDieTabellen("plan:week:" + TAG, JSON.stringify(packWeek(stale)))).toBe(true);
    expect(geschrieben()[0].args.p_gelesen).toEqual(G0);
    expect(JSON.stringify(srv.woche)).toContain("Gerade getippt");
    expect(P.planRejeuOffen()).toEqual([]);
  });
  it("④ K1-OFFLINE G35/G36 : démarrage à froid HORS LIGNE (aucune lecture), dépôt, retour du réseau, personne n'a écrit → la semaine passe, comme sur ca85", async () => {
    const T4 = "09.11-15.11.26";   // un tag que les cas ①–③ n'ont jamais lu : aucune empreinte en mémoire
    const getippt = { ...woche("Auf der Baustelle getippt"), tag: T4, monday: new Date(2026, 10, 9).toISOString() };
    P.planungRepository.vormerkenWeek(T4, getippt);                // aucune empreinte connue au dépôt
    const ok = await P.rejeuInDieTabellen("plan:week:" + T4, JSON.stringify(packWeek(getippt)));
    expect(geschrieben()[0].args.p_gelesen, "sans lecture au dépôt : les empreintes relues au rejeu (comportement ca85), jamais null").toEqual(G0);
    expect(ok).toBe(true);
    expect(JSON.stringify(srv.woche)).toContain("Auf der Baustelle getippt");
    expect(P.planRejeuOffen()).toEqual([]);
  });
  it("⑤ semaine LUE mais vide (aucune empreinte), dépôt, un collègue crée la semaine, rejeu → garée, rien n'est écrasé", async () => {
    const T5 = "16.11-22.11.26";
    const w5 = (titel) => ({ ...woche(titel), tag: T5, monday: new Date(2026, 10, 16).toISOString() });
    srv.woche = null; srv.gelesen = null;
    await P.planungRepository.readWeek(T5);                         // la lecture a lieu : aucune semaine au serveur
    const meine = w5("Mein letzter Atemzug");
    P.planungRepository.vormerkenWeek(T5, meine);
    srv.woche = packWeek(w5("Kollege hat die Woche angelegt")); srv.gelesen = { struktur: "s-koll", bloecke: ["h-kollege"] };
    const ok = await P.rejeuInDieTabellen("plan:week:" + T5, JSON.stringify(packWeek(meine)));
    expect(ok).toBe(false);
    expect(JSON.stringify(srv.woche), "la semaine du collègue n'est pas écrasée").toContain("Kollege hat die Woche angelegt");
    expect(P.planRejeuOffen().map((x) => x.tag)).toContain(T5);
    P.planRejeuVerstanden(T5);
  });
});
