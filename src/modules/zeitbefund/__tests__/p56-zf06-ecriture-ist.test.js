// ============================================================
//  T44 · P1 P56 (ZF-06) — RÉSERVE CTRL (o04w) : LE CAS PASSE PAR L'ÉCRITURE
//  IST, PAS SEULEMENT PAR LE GUETTEUR.
//
//  Le banc PGlite du lot (src/__tests__/audit-remontee/
//  p56-zf06-case-sans-ligne-miroir-pglite.test.js) prouve l'invariant, le
//  nommage, le refus de refuser et l'extinction — mais il appelle
//  `zf06Nachpruefen` DIRECTEMENT. CTRL a raison : rien n'y prouvait que le
//  BRANCHEMENT existe. Si quelqu'un retirait `zf06Wache` de
//  `spiegelEintrag` (repository.js), ce banc-là resterait vert.
//
//  Celui-ci passe par la vraie porte, `zeitbefundRepository.istSetzen`, qui
//  écrit `state:ist` par `spiegelEintrag` :
//   ① AN : écrire une Ist déclenche le guetteur — le miroir est LU, et le
//     trou est journalisé, nommé (semaine, jour, case) ;
//   ② l'écriture passe quand même : le guetteur ne refuse RIEN, et la case
//     est bien dans `state:ist` ;
//   ③ le miroir complet : rien n'est journalisé (pas de faux rouge) ;
//   ④ AUS : la porte écrit comme avant et le guetteur ne lit RIEN ;
//   ⑤ le guetteur qui casse ne casse pas l'écriture — un lecteur qui jette
//     laisse la Ist écrite.
//  Rouge sans le branchement : sans `zf06Wache` dans `spiegelEintrag`, ①, ②
//  (sa seconde moitié) et ⑤ tombent — le lecteur n'est jamais appelé.
//  MONDE INVENTÉ : aucune personne réelle, aucune donnée de paie.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const spy = vi.hoisted(() => ({ gelesen: [], journal: [], werfen: false, zeilen: [] }));
vi.mock("../zf06Leser.js", () => ({
  istSpiegelZeilen: async (woche) => { spy.gelesen.push(woche); if (spy.werfen) throw new Error("ist_zeiten unlesbar"); return spy.zeilen; },
  zf06Journal: async (e) => { spy.journal.push(e); },
}));
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => n, sendeAlle: async (l) => l, zurueckziehen: async () => {} } };
});

const { MEM, setDemo, setGlobalDemo, sGet } = await import("../../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../../lib/verlauf.js");
const { setSchreibRechteAktuell } = await import("../../../lib/roles.js");
const { zeitbefundRepository } = await import("../repository.js");
const { zf06Setzen, spiegelSourceKey } = await import("../zf06Spiegel.js");
const REPO = (await import("node:fs")).readFileSync(
  (await import("node:url")).fileURLToPath(new URL("../repository.js", import.meta.url)), "utf8");

const TAG = "19.10-25.10.26";
const ORT = { weekTag: TAG, bi: 0, d: 1, pi: 0 };
const FALL = { sid: "S-ZF06", tag: "2026-10-20", person: { name: "Testperson Fiktiv" }, ort: ORT,
  akteur: "Einsatzleitung (erfunden)", rolle: "einsatzleiter" };
//  La clé de case que `spiegelEintrag` écrit pour cet `ort` : <semaine>_<bi>_<d>_<pi>.
const KASTEN = `${TAG}_0_1_0`;

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  setVerlaufAkteur({ name: "Einsatzleitung (erfunden)", drole: "einsatzleiter" });
  setSchreibRechteAktuell(null);
  spy.gelesen = []; spy.journal = []; spy.werfen = false; spy.zeilen = [];
  zf06Setzen(null);
});
afterEach(() => { zf06Setzen(null); setVerlaufAkteur(null); setSchreibRechteAktuell(null); });

describe("T44 · P56 · le guetteur est BRANCHÉ sur l'écriture Ist", () => {
  it("le branchement existe dans repository.js, dans spiegelEintrag", () => {
    expect(REPO, "zf06Wache est appelée après l'écriture").toContain("await zf06Wache(key, schluessel, neu);");
    expect(REPO).toContain("if (key !== \"state:ist\" || !zf06An()) return;");
  });

  it("① AN · écrire une Ist lit le miroir et NOMME le trou", async () => {
    zf06Setzen(true);
    spy.zeilen = [];   // le miroir n'a pas la ligne
    await zeitbefundRepository.istSetzen({ ...FALL, von: "07:00", bis: "15:00" });
    expect(spy.gelesen, "le miroir est lu, pour CETTE semaine").toEqual([TAG]);
    expect(spy.journal, "un trou, une entrée").toHaveLength(1);
    expect(spy.journal[0].ref_text).toBe(KASTEN);
    expect(spy.journal[0].woche).toBe(TAG);
    expect(spy.journal[0].aktion).toBe("zf06_spiegel_luecke");
    expect(spy.journal[0].text).toContain(TAG);
    //  Nommé, mais muet sur les personnes et les heures.
    expect(spy.journal[0].text).not.toContain("Testperson");
    expect(spy.journal[0].text).not.toContain("07:00");
  });

  it("② et l'écriture passe quand même : le guetteur ne refuse RIEN", async () => {
    zf06Setzen(true);
    spy.zeilen = [];
    await zeitbefundRepository.istSetzen({ ...FALL, von: "07:00", bis: "15:00" });
    const I = (await sGet("state:ist", {})) || {};
    expect(I[KASTEN], "la case est écrite").toBeTruthy();
    expect(I[KASTEN].von).toBe("07:00");
    expect(I[KASTEN].bis).toBe("15:00");
    expect(spy.gelesen, "et le guetteur a bien tourné").toHaveLength(1);
  });

  it("③ le miroir complet : rien n'est journalisé — pas de faux rouge", async () => {
    zf06Setzen(true);
    spy.zeilen = [spiegelSourceKey(KASTEN)];
    await zeitbefundRepository.istSetzen({ ...FALL, von: "07:00", bis: "15:00" });
    expect(spy.gelesen).toEqual([TAG]);
    expect(spy.journal, "la ligne est là : rien à dire").toHaveLength(0);
  });

  it("④ AUS · la porte écrit comme avant, et le miroir n'est PAS lu", async () => {
    zf06Setzen(false);
    await zeitbefundRepository.istSetzen({ ...FALL, von: "07:00", bis: "15:00" });
    const I = (await sGet("state:ist", {})) || {};
    expect(I[KASTEN], "la case est écrite, exactement comme avant").toBeTruthy();
    expect(spy.gelesen, "AUS : aucune lecture d'ist_zeiten").toHaveLength(0);
    expect(spy.journal, "AUS : aucune entrée").toHaveLength(0);
  });

  it("⑤ un guetteur qui casse ne coûte pas ses heures : la Ist reste écrite", async () => {
    zf06Setzen(true);
    spy.werfen = true;
    let fehler = null;
    await zeitbefundRepository.istSetzen({ ...FALL, von: "06:00", bis: "14:00" }).catch((e) => { fehler = String((e && e.message) || e); });
    expect(fehler, "aucune exception ne remonte du guetteur").toBe(null);
    const I = (await sGet("state:ist", {})) || {};
    expect(I[KASTEN] && I[KASTEN].von).toBe("06:00");
    expect(spy.journal, "rien n'est nommé sur une question qu'on n'a pas pu poser").toHaveLength(0);
  });
});
