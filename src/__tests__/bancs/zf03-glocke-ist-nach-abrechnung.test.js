// ZF-03 · la cloche au Lohn quand `istSetzen` touche une case déjà décomptée (B.zf01, 06.11.2026).
// Données inventées. Même préparation que zeitbefund/__tests__/e4-kette-vom-befund-bis-zum-lohn.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../lib/roles.js";
import { notificationsRepository, _resetDemo } from "../../modules/notifications/repository.js";
import { emptyBlock } from "../../lib/woche.js";
import { zeitbefundRepository } from "../../modules/zeitbefund/repository.js";

const TAG = "21.09-27.09.26", MONTAG = "2026-09-21", NAME = "Nora Falkenbach (erfunden)";
const ORT = { weekTag: TAG, bi: 0, d: 0, pi: 0 };
const SID = emptyBlock().days[0].sid || "sid-zf03";
const ist = (bis) => zeitbefundRepository.istSetzen({ sid: SID, tag: MONTAG, person: { name: NAME }, ort: ORT,
  von: "07:00", bis, abgleich: "ok", akteur: "EL (erfunden)", rolle: "einsatzleiter", kanal: "einsatzleiter" });
const lohn = (bis) => (n) => n.an === "dispo:lohn" && n.typ === "ist_nach_abrechnung" && (!bis || n.text.includes(bis));

let gesendet;
beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); setSchreibRechteAktuell(null); _resetDemo();
  gesendet = [];
  vi.spyOn(notificationsRepository, "sende").mockImplementation(async (n) => { gesendet.push(n); return { ok: true }; });
});
afterEach(() => { vi.restoreAllMocks(); setVerlaufAkteur(null); setSchreibRechteAktuell(null); });

describe("ZF-03 · cloche du Lohn", () => {
  it("témoin : un Ist posé sans décompte ne sonne pas le Lohn", async () => {
    setVerlaufAkteur({ name: "EL (erfunden)", drole: "einsatzleiter" });
    const r = await ist("15:00");
    expect(gesendet.filter(lohn())).toEqual([]);
    expect(r.nachAbrechnung).toBeUndefined();
  });
  it("un Ist corrigé après le décompte sonne le Lohn, une cloche par case", async () => {
    setVerlaufAkteur({ name: "EL (erfunden)", drole: "einsatzleiter" });
    await ist("15:00");
    setVerlaufAkteur({ name: "Lohn (erfunden)", drole: "lohn" });
    await zeitbefundRepository.abrechnungSetzen({ sid: SID, tag: MONTAG, person: { name: NAME }, ort: ORT,
      minuten: 450, kategorie: "schicht_vor_ort_geaendert", text: "wie Ist", vorschlagMinuten: 450,
      satzCentProStunde: 2000, akteur: "Lohn (erfunden)", rolle: "lohn" });
    setVerlaufAkteur({ name: "EL (erfunden)", drole: "einsatzleiter" });
    const r = await ist("19:00");
    expect(r.nachAbrechnung).toBe(true);
    const g = gesendet.filter(lohn("07:00–19:00"));
    expect(g.length).toBe(1);
    expect(g[0].id).toMatch(/^ist-nach-abrechnung:/);
  });
});

describe("ZF-04 · cloche de l'Einsatzleitung depuis la porte", () => {
  const el = (n) => n.an === "dispo:einsatzleiter" && n.typ === "ist_abweichung";
  it("un Ist « offen » sonne l'Einsatzleitung, une cloche par case", async () => {
    setVerlaufAkteur({ name: "Sakra (erfunden)", drole: "einsatzleiter" });
    await zeitbefundRepository.istSetzen({ sid: SID, tag: MONTAG, person: { name: NAME }, ort: ORT,
      von: "07:00", bis: "19:00", abgleich: "offen", akteur: "EL (erfunden)", rolle: "einsatzleiter", kanal: "einsatzleiter" });
    const g = gesendet.filter(el);
    expect(g.length).toBe(1);
    expect(g[0].id).toMatch(/^ist-abweichung:/);
  });
  it("témoin : un Ist « ok » ne sonne pas", async () => {
    setVerlaufAkteur({ name: "EL (erfunden)", drole: "einsatzleiter" });
    await ist("15:00");
    expect(gesendet.filter(el)).toEqual([]);
  });
});
