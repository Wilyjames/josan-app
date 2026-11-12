// M2 · 12.11.2026 — FAUTE PROD 10:06–10:10Z : huit saisies Ist « offen » rétroactives (22.10–30.10)
// pour UN salarié ont donné huit cloches « Abweichung Ist/Soll » (ZF-04, une par case) et huit push.
// Derrière read_from["zeitbefund:ist_glocke_rueckwirkend_sammeln"] = "an" : un jour de plus de
// ISTGLOCKE_RUECKWIRKEND_TAGE jours sonne sous UN id par personne et par jour de saisie.
// Même préparation que src/__tests__/bancs/zf03-glocke-ist-nach-abrechnung.test.js. Données inventées.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()),
  schalterAn: (d) => d === "zeitbefund:ist_glocke_rueckwirkend_sammeln" && !!globalThis.__igsSchalter }));

import { MEM, setDemo, setGlobalDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../lib/roles.js";
import { notificationsRepository, _resetDemo } from "../../modules/notifications/repository.js";
import { zeitbefundRepository } from "../../modules/zeitbefund/repository.js";

const NAME = "Hedda Kornblum (erfunden)", EL = "EL Torvik (erfunden)";
// 8 jours passés, du 22.10 au 30.10.2026 (sans le dimanche 25.10) — semaines du 19.10 et du 26.10.
const TAGE = [
  ["2026-10-22", "19.10-25.10.26", 3], ["2026-10-23", "19.10-25.10.26", 4], ["2026-10-24", "19.10-25.10.26", 5],
  ["2026-10-26", "26.10-01.11.26", 0], ["2026-10-27", "26.10-01.11.26", 1], ["2026-10-28", "26.10-01.11.26", 2],
  ["2026-10-29", "26.10-01.11.26", 3], ["2026-10-30", "26.10-01.11.26", 4],
];
const ist = ([tag, weekTag, d], abgleich = "offen") => zeitbefundRepository.istSetzen({
  sid: "sid-igs-" + tag, tag, person: { name: NAME }, ort: { weekTag, bi: 0, d, pi: 0 },
  von: "07:00", bis: "19:00", abgleich, akteur: EL, rolle: "einsatzleiter", kanal: "einsatzleiter" });
const el = (n) => n.an === "dispo:einsatzleiter" && n.typ === "ist_abweichung";

let gesendet;
beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-11-12T10:06:00Z") });
  setDemo(true); setGlobalDemo(false); setSchreibRechteAktuell(null); _resetDemo();
  globalThis.__igsSchalter = false;
  gesendet = [];
  vi.spyOn(notificationsRepository, "sende").mockImplementation(async (n) => { gesendet.push(n); return { ok: true }; });
  setVerlaufAkteur({ name: EL, drole: "einsatzleiter" });
});
afterEach(() => { vi.restoreAllMocks(); vi.useRealTimers(); globalThis.__igsSchalter = false; setVerlaufAkteur(null); setSchreibRechteAktuell(null); });

describe("ZF-04 · cloche Ist/Soll rétroactive — une ligne par personne et par jour de saisie", () => {
  it("① AUS : 8 saisies « offen » du 22.10 au 30.10 → 8 sende, 8 ids distincts (le comportement d'aujourd'hui)", async () => {
    for (const t of TAGE) await ist(t);
    const g = gesendet.filter(el);
    expect(g).toHaveLength(8);
    expect(new Set(g.map((n) => n.id)).size).toBe(8);
    for (const n of g) expect(n.id).toMatch(/^ist-abweichung:/);
    expect(g[7].titel).toBe("Abweichung Ist/Soll");
  });

  it("② EIN : les mêmes 8 saisies → 8 sende sous UN seul id ; le dernier texte nomme le 30.10", async () => {
    globalThis.__igsSchalter = true;
    for (const t of TAGE) await ist(t);
    const g = gesendet.filter(el);
    expect(g).toHaveLength(8);
    const ids = new Set(g.map((n) => n.id));
    expect(ids.size).toBe(1);
    const [id] = ids;
    expect(id).toMatch(/^ist-abweichung-rueckwirkend:/);
    expect(id.endsWith(":2026-11-12")).toBe(true);
    expect(g[7].titel).toBe("Abweichung Ist/Soll (rückwirkend)");
    expect(g[7].text).toContain("rückwirkend");
    expect(g[7].text).toContain("zuletzt 30.10");
    expect(g[7].text).toContain(NAME);
  });

  it("③ EIN : une saisie d'il y a 2 jours (10.11) → id par case, inchangé", async () => {
    globalThis.__igsSchalter = true;
    await ist(["2026-11-10", "09.11-15.11.26", 1]);
    const g = gesendet.filter(el);
    expect(g).toHaveLength(1);
    expect(g[0].id).toMatch(/^ist-abweichung:/);
    expect(g[0].titel).toBe("Abweichung Ist/Soll");
  });

  it("④ EIN, abgleich « ok » : aucune cloche Ist/Soll, comme aujourd'hui", async () => {
    globalThis.__igsSchalter = true;
    for (const t of TAGE) await ist(t, "ok");
    expect(gesendet.filter(el)).toEqual([]);
  });
});
