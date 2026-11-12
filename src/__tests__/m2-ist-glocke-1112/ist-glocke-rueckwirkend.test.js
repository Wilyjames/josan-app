// M2 · 12.11.2026 — FAUTE PROD 10:06–10:10Z : huit saisies Ist « offen » rétroactives (22.10–30.10)
// pour UN salarié ont donné huit cloches « Abweichung Ist/Soll » (ZF-04, une par case) et huit push.
// Derrière read_from["zeitbefund:ist_glocke_rueckwirkend_sammeln"] = "an" : un jour de plus de
// ISTGLOCKE_RUECKWIRKEND_TAGE jours sonne sous UN id par AUTEUR et par jour de saisie (décision M2 11:00Z),
// texte « N rückwirkende Ist-Zeiten zu prüfen · zuletzt <Name> <Tag> v–b ».
// Même préparation que src/__tests__/bancs/zf03-glocke-ist-nach-abrechnung.test.js. Données inventées.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()),
  schalterAn: (d) => d === "zeitbefund:ist_glocke_rueckwirkend_sammeln" && !!globalThis.__igsSchalter }));

import { MEM, setDemo, setGlobalDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../lib/roles.js";
import { notificationsRepository, _resetDemo } from "../../modules/notifications/repository.js";
import { zeitbefundRepository } from "../../modules/zeitbefund/repository.js";

const NAMEN = ["Hedda Kornblum (erfunden)", "Ole Wendrich (erfunden)", "Ilka Sternau (erfunden)"];
const EL = "EL Torvik (erfunden)", EL2 = "EL Brandt (erfunden)";
// 8 jours passés, du 22.10 au 30.10.2026 (sans le dimanche 25.10) — semaines du 19.10 et du 26.10.
const TAGE = [
  ["2026-10-22", "19.10-25.10.26", 3], ["2026-10-23", "19.10-25.10.26", 4], ["2026-10-24", "19.10-25.10.26", 5],
  ["2026-10-26", "26.10-01.11.26", 0], ["2026-10-27", "26.10-01.11.26", 1], ["2026-10-28", "26.10-01.11.26", 2],
  ["2026-10-29", "26.10-01.11.26", 3], ["2026-10-30", "26.10-01.11.26", 4],
];
// la i-ème saisie touche le salarié i % 3 (trois salariés, une ligne de personnel chacun)
const ist = ([tag, weekTag, d], abgleich = "offen", i = 0, akteur = EL) => zeitbefundRepository.istSetzen({
  sid: "sid-igs-" + tag, tag, person: { name: NAMEN[i % 3] }, ort: { weekTag, bi: 0, d, pi: i % 3 },
  von: "07:00", bis: "19:00", abgleich, akteur, rolle: "einsatzleiter", kanal: "einsatzleiter" });
const alle = async (abgleich = "offen") => { for (const [i, t] of TAGE.entries()) await ist(t, abgleich, i); };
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
    await alle();
    const g = gesendet.filter(el);
    expect(g).toHaveLength(8);
    expect(new Set(g.map((n) => n.id)).size).toBe(8);
    for (const n of g) expect(n.id).toMatch(/^ist-abweichung:/);
    expect(g[7].titel).toBe("Abweichung Ist/Soll");
  });

  it("② EIN : 8 saisies rétroactives sur 3 salariés par UN auteur → 8 sende sous UN seul id ; N juste, dernière case nommée", async () => {
    globalThis.__igsSchalter = true;
    await alle();
    const g = gesendet.filter(el);
    expect(g).toHaveLength(8);
    const ids = new Set(g.map((n) => n.id));
    expect(ids.size).toBe(1);
    expect([...ids][0]).toBe("ist-abweichung-rueckwirkend:EL Torvik (erfunden):2026-11-12");
    expect(g.map((n) => Number(n.text.split(" ")[0]))).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(g[7].titel).toBe("Abweichung Ist/Soll (rückwirkend)");
    expect(g[7].text).toBe(`8 rückwirkende Ist-Zeiten zu prüfen · zuletzt ${NAMEN[7 % 3]} 30.10.2026 07:00–19:00`);
    expect(g[7].ziel).toEqual({ view: "durchfuehrung" });
  });

  it("② bis EIN : un second auteur → un second id (le compte reste celui de state:ist)", async () => {
    globalThis.__igsSchalter = true;
    await alle();
    await ist(["2026-10-21", "19.10-25.10.26", 2], "offen", 1, EL2);
    const g = gesendet.filter(el);
    const ids = new Set(g.map((n) => n.id));
    expect(ids.size).toBe(2);
    expect(ids.has("ist-abweichung-rueckwirkend:EL Brandt (erfunden):2026-11-12")).toBe(true);
    expect(g[g.length - 1].text).toBe(`9 rückwirkende Ist-Zeiten zu prüfen · zuletzt ${NAMEN[1]} 21.10.2026 07:00–19:00`);
  });

  it("② ter EIN : une case tranchée (st « ok ») ne compte plus", async () => {
    globalThis.__igsSchalter = true;
    await alle();
    await ist(TAGE[0], "ok", 0);
    await ist(["2026-10-21", "19.10-25.10.26", 2], "offen", 1);
    const g = gesendet.filter(el);
    expect(g[g.length - 1].text.startsWith("8 rückwirkende")).toBe(true);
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
    await alle("ok");
    expect(gesendet.filter(el)).toEqual([]);
  });
});
