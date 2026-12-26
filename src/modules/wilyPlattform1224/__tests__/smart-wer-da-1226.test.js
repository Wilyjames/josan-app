// « Wer ist da? » dans Smart : personne de « Nicht verfügbar » n'y reste, le manque est nommé, et une semaine jamais ouverte ne change rien. DONNÉES INVENTÉES.
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { v2WerkzeugeSetzen, _werkzeugeLeeren } from "../../v2/anschluss/werkzeugTor.js";
import { fahrzeugNutzungssperre, fuehrerscheinStatus } from "../../fuhrpark/logic.js";
import { sitzplaetze } from "../../fahrgemeinschaft/logic.js";
import { voll, KARTE, MO, DI, MI, materialWerkzeuge } from "../../planspiel1215/host/plan1222/simkern/__tests__/_woche.js";
import { vorschlagen } from "../../planspiel1215/host/plan1222/optimum/zwillingModell.js";
import { berlinMinuten } from "../../v2/kern/zeit.js";
import { probeRechnen } from "../../zwillingNacht/probe.js";
import { WER_DA_SCHALTER, _werDaLeeren, standWirksam, werDaSetzen, werDaZeilen } from "../../../lib/verfuegbarkeit/wirksam1226.js";
import { werDaZeichen } from "../../../lib/verfuegbarkeit/zeichen1226.js";
import { mangelFuerSmart, mangelWort } from "../daten/mangel1226.js";
import { planKarte } from "../daten/smartPlan.js";
import { nachtKarte } from "../daten/smartKarten.js";
import { nochGueltig, smartStandNeu } from "../daten/smartStand.js";

const AN = { ...KARTE, [WER_DA_SCHALTER]: "an" }, zeile = (ma_id, stand = "nicht") => ({ ma_id, woche: MO, stand, tage: null }), leer = () => werDaSetzen({ zeilen: [], geprueft: [] });
beforeAll(() => { v2WerkzeugeSetzen({ fahrzeugNutzungssperre, fuehrerscheinStatus, sitzplaetze, ...materialWerkzeuge }); }); afterAll(() => { _readFromFuerBank({}); _werkzeugeLeeren(); }); beforeEach(() => { _werDaLeeren(); _readFromFuerBank(AN); });
const st = voll(), JETZT = berlinMinuten(MO, "05:00") * 6e4, alle = st.sd.mitarbeiter.map((m) => m.id);
const smart = async () => { const s = standWirksam(st), V = vorschlagen({ stand: s, heute: MO, jetzt: JETZT / 6e4, wege: null, gruppen: null }), mangel = await mangelFuerSmart(s, { jetzt: JETZT }), P = probeRechnen({ stand: s, heute: DI }, { tag: MI }); return { V, mangel, plan: planKarte({ V, stand: s }, { jetzt: JETZT, mangel }), nacht: nachtKarte(P, mangel), P }; };

describe("Smart et « Wer ist da? »", () => {
  it("semaine jamais ouverte, ou clé éteinte : la même carte, mot pour mot", async () => {
    const hier = JSON.stringify(await smart()); leer(); expect(JSON.stringify(await smart())).toBe(hier); expect(werDaZeichen()).toBe(0);
    werDaZeilen(alle.map((id) => zeile(id))); _readFromFuerBank(KARTE); expect(JSON.stringify(await smart())).toBe(hier); expect(werDaZeichen()).toBe(0);
  });
  it("tous « Nicht verfügbar » : personne n'est proposé, « niemand verfügbar », et le manque par Funktion", async () => {
    leer(); werDaZeilen(alle.map((id) => zeile(id))); const { V, plan, nacht, mangel, P } = await smart();
    expect(JSON.stringify([V.optionen, P.plaene.map((p) => p.schritte || [])])).not.toMatch(/einspringen/); expect(plan.art).toBe("bester"); expect(plan.satz).toBe("Dafür ist niemand verfügbar."); expect(plan.danach).toMatch(/^Es fehlen Leute: \d+ Schichten ohne Person \(\d+ /);
    expect(mangel.summe).toBe(mangel.jeFunktion.reduce((n, f) => n + f.anzahl, 0)); expect(nacht.zahl).toBe(null); expect(nacht.zeile).toContain(mangelWort(mangel)); expect(JSON.stringify([plan, nacht])).not.toMatch(/einspringen|springt ein/);
  });
  it("« Rückgängig » : tout redevient comme avant", async () => { leer(); const hier = JSON.stringify(await smart()); werDaZeilen(alle.map((id) => zeile(id))); expect(JSON.stringify(await smart())).not.toBe(hier); werDaZeilen(alle.map((id) => zeile(id, null))); expect(JSON.stringify(await smart())).toBe(hier); });
});

describe("la mémoire de Smart", () => {
  const teil = (id, mehr = {}) => { const t = { id, an: () => true, n: 0, async holen() { t.n += 1; return { nr: t.n }; }, ...mehr }; return t; }, O = { wer: "a", profil: "chefin", plan: null };
  it("une réponse change : l'ancien plan disparaît tout de suite et se refait, sans attendre ; le reste ne bouge pas", async () => {
    let z = 0; const p = teil("plan", { vomPlan: true }), b = teil("bericht"), s = smartStandNeu({ teile: [p, b], lebende: [], uhr: () => 1000, zeichen: () => z, nachziehen: async () => null }); await s.holen(O); await s.holen(O); expect([p.n, b.n]).toEqual([1, 1]);
    z = 5; expect(nochGueltig(s.stand().teile, { jetzt: 1000, wd: z })).toEqual({}); const lauf = s.holen(O); expect(s.stand().teile.plan).toMatchObject({ stand: "laedt", wert: null }); await lauf; expect([p.n, b.n]).toEqual([2, 1]); expect(s.stand().teile.plan).toMatchObject({ stand: "da", wert: { nr: 2 }, wd: 5 });
  });
  it("la réponse change pendant le calcul : ce résultat ne se montre pas, un second suit", async () => {
    let z = 1; const p = teil("plan", { vomPlan: true, async holen() { p.n += 1; if (p.n === 1) z = 2; return { nr: p.n }; } }), gesehen = [], s = smartStandNeu({ teile: [p], lebende: [], uhr: () => 1000, zeichen: () => z, nachziehen: async () => null });
    s.abonnieren(() => { const x = s.stand().teile.plan; if (x && x.stand === "da") gesehen.push(x.wert.nr); }); await s.holen(O); expect(p.n).toBe(2); expect([...new Set(gesehen)]).toEqual([2]); expect(s.stand().teile.plan.wd).toBe(2);
  });
  it("qui est là se lit avant le calcul, pour les semaines du plan", async () => { const gelesen = [], p = teil("plan", { vomPlan: true }), s = smartStandNeu({ teile: [p], lebende: [], uhr: () => 1, zeichen: () => 0, nachziehen: async () => null, werDaLesen: async (m) => { gelesen.push(p.n, ...m); } }); await s.holen({ ...O, plan: [{ monday: "21.12.2026" }] }); expect(gelesen).toEqual([0, "21.12.2026"]); });
});
