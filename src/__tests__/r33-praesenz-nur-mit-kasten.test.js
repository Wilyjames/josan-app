// ============================================================
//  R3.3 · PERF P2 (27.10.2026) — LA PRÉSENCE DU PLAN NE S'ÉCRIT QU'AVEC UN
//  KASTEN EN MAIN. Rundgang de lecture 3.1 (master, Wochen-Übersicht et
//  Datencenter) : ouvrir la semaine, sans rien ouvrir dedans, écrivait
//  `plan:praesenz:<tag>` puis `plan_kasten_uebernommen` au journal
//  (state:eventlog + eventlog_stand) — le battement de l'écran passe
//  `offenerKasten = ""` tant qu'aucun Kasten n'est ouvert.
//   ① qui peut planifier ouvre la semaine sans Kasten : 0 écriture, 0 trace,
//     et les battements suivants non plus ;
//   ② il ouvre un Kasten : la pastille et la trace, comme avant ;
//   ③ il le referme (battement sans Kasten) : la pastille part, comme au
//     départ — un geste, pas un regard ;
//  Rouge sans le correctif (mesuré le 27.10) : ① et ③ échouent.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const geschrieben = { praesenz: 0, eventlog: 0 };
const spur = { aktionen: [] };
vi.mock("../lib/verlauf.js", async (orig) => {
  const echt = await orig();
  return { ...echt, logEreignis: async (ev) => { spur.aktionen.push(ev && ev.aktion); return null; } };
});
vi.mock("../lib/storage.js", async (orig) => {
  const echt = await orig();
  return {
    ...echt,
    sSet: (k, v, ...r) => {
      if (String(k).startsWith("plan:praesenz:")) geschrieben.praesenz += 1;
      if (/eventlog/.test(String(k))) geschrieben.eventlog += 1;
      return echt.sSet(k, v, ...r);
    },
  };
});

const { MEM, setDemo } = await import("../lib/storage.js");
const { setVerlaufAkteur } = await import("../lib/verlauf.js");
const { setSchreibRechteAktuell, darfSchreiben } = await import("../lib/roles.js");
const { planungRepository, praesenzKey, _kastenOffenLeeren } = await import("../data/repositories/planung.js");

const TAG = "26.10-01.11.26";
const nullen = () => { geschrieben.praesenz = 0; geschrieben.eventlog = 0; spur.aktionen = []; };

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  setSchreibRechteAktuell(null);
  setVerlaufAkteur({ name: "Test master", drole: "master" });
  _kastenOffenLeeren();
  nullen();
});

describe("R3.3 P2 · présence du plan : un Kasten en main, sinon rien", () => {
  it("le profil a bien le droit « plan » (sinon le banc ne prouve rien)", () => {
    expect(darfSchreiben("plan", "master")).toBe(true);
  });

  it("① ouvrir la semaine sans Kasten : 0 écriture, 0 trace, battement après battement", async () => {
    for (let i = 0; i < 3; i++) {
      const r = await planungRepository.praesenzSetzen(TAG, "");
      expect(r && r.gesetzt).toBe(false);
    }
    await planungRepository.praesenzLesen(TAG);
    expect(geschrieben).toEqual({ praesenz: 0, eventlog: 0 });
    expect(spur.aktionen).toEqual([]);
  });

  it("② ouvrir un Kasten : la pastille, PAS de trace (R3.5 : la trace attend une écriture)", async () => {
    const r = await planungRepository.praesenzSetzen(TAG, "Nordstrecke");
    expect(r.gesetzt).toBe(true);
    expect(geschrieben.praesenz).toBe(1);
    expect(spur.aktionen).toEqual([]);
    expect(Object.keys(MEM[praesenzKey(TAG)] || {})).toHaveLength(1);
  });

  it("③ refermer le Kasten : la pastille part, comme au départ", async () => {
    await planungRepository.praesenzSetzen(TAG, "Nordstrecke");
    nullen();
    const r = await planungRepository.praesenzSetzen(TAG, "");
    expect(r.gesetzt).toBe(true);
    expect(geschrieben.praesenz).toBe(1);
    expect(spur.aktionen, "R3.5 : refermé sans écriture → aucun acte").toEqual([]);
    expect(MEM[praesenzKey(TAG)]).toEqual({});
    nullen();
    await planungRepository.praesenzSetzen(TAG, "");
    expect(geschrieben.praesenz, "plus rien à rendre : plus rien n'est écrit").toBe(0);
  });

  it("④ R3.5 : l'acte « übernommen » naît au PREMIER enregistrement, une fois ; « freigegeben » ensuite", async () => {
    await planungRepository.praesenzSetzen(TAG, "Nordstrecke");
    expect(spur.aktionen).toEqual([]);
    const w = { tag: TAG, monday: "2026-10-26T00:00:00.000Z", blocks: [] };
    await planungRepository.writeWeek(TAG, w);
    await new Promise((r) => setTimeout(r, 10));
    expect(spur.aktionen).toEqual(["plan_kasten_uebernommen"]);
    await planungRepository.writeWeek(TAG, w);
    await new Promise((r) => setTimeout(r, 10));
    expect(spur.aktionen).toEqual(["plan_kasten_uebernommen"]);
    await planungRepository.praesenzSetzen(TAG, "");
    expect(spur.aktionen).toEqual(["plan_kasten_uebernommen", "plan_kasten_freigegeben"]);
  });
});
