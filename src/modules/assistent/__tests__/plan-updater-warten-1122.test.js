// ============================================================
//  22.11.2026 — la porte du plan attend l'updater (clé josan:plan_updater_warten_1122).
//  Sans navigateur : un hôte dont `updateWeek` appelle le mutateur PLUS TARD
//  (comme React quand le composant a une mise à jour en attente), les deux portes.
//  Le vrai React est mesuré par src/__tests__/hf-assistent-updater-1122 (Chromium).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { emptyBlock } from "../../../lib/woche.js";
import { planSchreibenTuer, PLAN_REFUS } from "../../../lib/assistent/planTuer.js";
import { planZuruecknehmenTuer, PLAN_ZURUECK_REFUS } from "../../../lib/assistent/planZurueck.js";
import { PLAN_UPDATER_SCHALTER, PLAN_UPDATER_REFUS, planUpdaterWartenAn, updaterZeuge } from "../planUpdaterWarten.js";

const MONTAG = "2026-11-23";
function woche() {
  const b = { ...emptyBlock(), titles: Array(7).fill("Baustelle Upd") };
  b.days = b.days.map((d, i) => ({ ...d, uhrzeit: "07:00 - 15:00", sid: "upd-" + i }));
  b.pers = [{ perDay: Array.from({ length: 7 }, (_, i) => (i === 2 ? { funktion: "100 SI", gemeldet: "", abgerechnet: "", auto: "" } : { funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
  return { tag: MONTAG, monday: MONTAG + "T00:00:00.000Z", blocks: [b] };
}
const SD = { mitarbeiter: [{ id: "m1", name: "Berta Muster" }] };
const ARGS = { was: "plane", person: "Berta Muster", ort: "Baustelle Upd", zeit: { iso: "2026-11-25" }, funktion: "100 SI", von: "Anton Beispiel" };

/** `wann` : "sofort" (le mutateur tourne dans l'appel), "spaeter" (10 ms après), "nie". */
function hote(wann) {
  const weeks = [woche()];
  const anwenden = (i, mut) => { const w = JSON.parse(JSON.stringify(weeks[i])); mut(w); weeks[i] = w; };
  const updateWeek = (i, mut) => { if (wann === "sofort") anwenden(i, mut); else if (wann === "spaeter") setTimeout(() => anwenden(i, mut), 10); };
  const h = { weeks: () => weeks, anzeige: () => 0, stammdaten: () => SD, darf: () => ({ erlaubt: true, gruende: [] }),
    updateWeek, logEreignis: async () => {}, istGeschlossen: async () => false };
  const zelle = () => weeks[0].blocks[0].pers[0].perDay[2].gemeldet;
  return { h, zelle, hin: planSchreibenTuer(h), zurueck: planZuruecknehmenTuer(h) };
}
const versuch = (p) => p.then((e) => ({ ok: e && e.ok === true, e }), (x) => ({ ok: false, code: x.code }));
const ruhe = () => new Promise((f) => setTimeout(f, 40));

beforeEach(() => { _readFromFuerBank({}); });

describe("la clé et le témoin", () => {
  it("éteinte par défaut ; « an » seul l'allume ; le témoin lit la clé à sa création", () => {
    expect(PLAN_UPDATER_SCHALTER).toBe("josan:plan_updater_warten_1122");
    expect(planUpdaterWartenAn()).toBe(false);
    expect(updaterZeuge().an).toBe(false);
    for (const v of ["ein", "AN", true, 1]) { _readFromFuerBank({ [PLAN_UPDATER_SCHALTER]: v }); expect(planUpdaterWartenAn(), String(v)).toBe(false); }
    _readFromFuerBank({ [PLAN_UPDATER_SCHALTER]: "an" });
    expect(updaterZeuge().an).toBe(true);
  });
  it("le témoin : déjà tourné → vrai tout de suite ; tourne pendant l'attente → vrai ; jamais → faux au délai", async () => {
    const a = updaterZeuge(30); a.lief(); expect(await a.warten()).toBe(true); expect(a.istGelaufen()).toBe(true);
    const b = updaterZeuge(200); setTimeout(() => b.lief(), 10); expect(await b.warten()).toBe(true);
    const c = updaterZeuge(20); expect(await c.warten()).toBe(false); expect(c.istGelaufen()).toBe(false);
  });
});

describe("ALLUMÉ · un hôte qui appelle le mutateur plus tard", () => {
  beforeEach(() => { _readFromFuerBank({ [PLAN_UPDATER_SCHALTER]: "an" }); });
  it("aller : la porte attend, écrit, et dit ok ; retour : pareil", async () => {
    const w = hote("spaeter");
    const r = await versuch(w.hin(ARGS));
    expect(r.ok).toBe(true);
    expect(w.zelle()).toBe("Berta Muster");
    const z = await versuch(w.zurueck({ von: "Anton Beispiel", ergebnis: r.e }));
    expect(z.ok, JSON.stringify(z)).toBe(true);
    expect(w.zelle()).toBe("");
  });
  it("témoin : hôte immédiat — rien ne change", async () => {
    const w = hote("sofort");
    expect((await versuch(w.hin(ARGS))).ok).toBe(true);
    expect(w.zelle()).toBe("Berta Muster");
  });
  it("la ligne VRAIMENT prise entre l'aperçu et le oui reste « zeile_belegt », rien n'est écrit", async () => {
    const w = hote("spaeter");
    const echt = w.h.updateWeek;
    w.h.updateWeek = (i, mut) => echt(i, (wk) => { wk.blocks[0].pers[0].perDay[2].gemeldet = "Clara Probe"; mut(wk); });
    const r = await versuch(planSchreibenTuer(w.h)(ARGS));
    expect(r).toMatchObject({ ok: false, code: PLAN_REFUS.zeile_belegt.code });
    expect(w.zelle()).toBe("Clara Probe");
  });
  it("le mutateur ne tourne jamais (semaine non chargée, verrou de l'écran) : sa propre phrase, « nichts geschrieben »", async () => {
    const w = hote("nie");
    const r = await versuch(w.hin(ARGS));
    expect(r).toMatchObject({ ok: false, code: PLAN_UPDATER_REFUS.code });
    expect(PLAN_UPDATER_REFUS.text).toMatch(/nichts geschrieben/);
    expect(w.zelle()).toBe("");
  }, 15000);
});

describe("ÉTEINT · exactement comme avant", () => {
  it("hôte différé : la porte dit « zeile_belegt » et l'écriture part ; retour différé : « geaendert »", async () => {
    const w = hote("spaeter");
    expect(await versuch(w.hin(ARGS))).toMatchObject({ ok: false, code: PLAN_REFUS.zeile_belegt.code });
    await ruhe();
    expect(w.zelle(), "comme avant : écrit quand même").toBe("Berta Muster");
    const s = hote("sofort"); const r = await versuch(s.hin(ARGS));
    const spaet = planZuruecknehmenTuer({ ...s.h, updateWeek: (i, mut) => setTimeout(() => s.h.updateWeek(i, mut), 10) });
    expect(await versuch(spaet({ von: "Anton Beispiel", ergebnis: r.e }))).toMatchObject({ ok: false, code: PLAN_ZURUECK_REFUS.geaendert.code });
    await ruhe();
  });
});
