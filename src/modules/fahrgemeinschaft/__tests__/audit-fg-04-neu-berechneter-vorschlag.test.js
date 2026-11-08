// ============================================================
//  27.10.2026 · audit FG n°4 — LE VORSCHLAG RECALCULÉ ÉTAIT JETÉ.
//
//  Scénario : le 10.08, l'analyse propose « Anton conduit Carlo » vers
//  Frankfurt West. Carlo passe sur un autre chantier, Dora arrive : le
//  recalcul propose « Anton conduit Dora ». L'id déterministe est le même
//  (jour + Baustelle + conducteur), et la garde « le même calcul deux fois »
//  (Gate Sweep ⑦) ne comparait QUE les ids : le nouveau calcul était jeté,
//  l'ancien — avec Carlo — restait affiché et confirmable.
//
//  Attendu : la garde compare aussi le contenu (fahrer, mitfahrer,
//  fahrzeugId, plaetze, kmErsparnis, simulation, uhrzeit) ; un Vorschlag
//  déjà décidé n'est jamais écrasé.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sGet, sSet } from "../../../lib/storage.js";
import { fgVorschlagRepository, FAHRG_VORSCHLAG_KEY } from "../repository.js";
import { _resetDemo } from "../../notifications/repository.js";

const TAG = "2026-08-10", BS = "Frankfurt West";
const V = (mit, o = {}) => ({ datum: TAG, baustelle: BS, uhrzeit: "07:00", plaetze: 4,
  fahrzeugId: "fz-a", kmErsparnis: 40,
  fahrer: { maId: "ma-a", name: "Anton" }, mitfahrer: mit, ...o });

beforeEach(() => {
  setDemo(true); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  _resetDemo();
});

describe("27.10.2026 · n°4 — un recalcul DIFFÉRENT remplace l'ancien", () => {
  it("Carlo remplacé par Dora : la liste montre Dora", async () => {
    await fgVorschlagRepository.speichern({ datum: TAG, baustelle: BS,
      vorschlaege: [V([{ maId: "ma-c", name: "Carlo" }])] }, "System");
    await fgVorschlagRepository.speichern({ datum: TAG, baustelle: BS,
      vorschlaege: [V([{ maId: "ma-d", name: "Dora" }])] }, "System");
    const [v] = await fgVorschlagRepository.liste();
    expect(v.mitfahrer.map((m) => m.name)).toEqual(["Dora"]);
  });

  it("une autre heure ou un autre gain suffit aussi", async () => {
    await fgVorschlagRepository.speichern({ datum: TAG, baustelle: BS,
      vorschlaege: [V([{ maId: "ma-c", name: "Carlo" }])] }, "System");
    await fgVorschlagRepository.speichern({ datum: TAG, baustelle: BS,
      vorschlaege: [V([{ maId: "ma-c", name: "Carlo" }], { uhrzeit: "06:00", kmErsparnis: 55 })] }, "System");
    const [v] = await fgVorschlagRepository.liste();
    expect(v.uhrzeit).toBe("06:00");
    expect(v.kmErsparnis).toBe(55);
  });

  it("le même calcul deux fois ne réécrit toujours rien (Gate Sweep ⑦)", async () => {
    const [a] = await fgVorschlagRepository.speichern({ datum: TAG, baustelle: BS,
      vorschlaege: [V([{ maId: "ma-c", name: "Carlo" }])] }, "System");
    const [b] = await fgVorschlagRepository.speichern({ datum: TAG, baustelle: BS,
      vorschlaege: [V([{ maId: "ma-c", name: "Carlo" }])] }, "System");
    expect(b.ts).toBe(a.ts);
  });

  it("un Vorschlag déjà décidé n'est jamais écrasé par le recalcul", async () => {
    await fgVorschlagRepository.speichern({ datum: TAG, baustelle: BS,
      vorschlaege: [V([{ maId: "ma-c", name: "Carlo" }])] }, "System");
    const s = await sGet(FAHRG_VORSCHLAG_KEY, {});
    s.vorschlaege[0].status = "Abgelehnt";
    await sSet(FAHRG_VORSCHLAG_KEY, s);
    await fgVorschlagRepository.speichern({ datum: TAG, baustelle: BS,
      vorschlaege: [V([{ maId: "ma-d", name: "Dora" }])] }, "System");
    const liste = await fgVorschlagRepository.liste();
    expect(liste).toHaveLength(1);
    expect(liste[0].status).toBe("Abgelehnt");
    expect(liste[0].mitfahrer.map((m) => m.name)).toEqual(["Carlo"]);
  });
});
