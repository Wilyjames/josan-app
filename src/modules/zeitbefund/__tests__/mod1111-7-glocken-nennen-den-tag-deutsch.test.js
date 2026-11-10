// ============================================================
//  AUDIT DU DOMAINE zeitbefund · 11.11.2026 — ⑦ LES CLOCHES DISENT LE JOUR EN
//  ALLEMAND.
//
//  Les cinq cloches de la porte (Meldung d'absence, Ist « offen », Ist changé
//  après le décompte, décompte, Nachtrag) écrivaient « Name · 2026-11-10 » —
//  la clé ISO du magasin. Les cloches voisines (absences : `tagDe`,
//  Durchführung) écrivent « 10.11.2026 ».
//  MESURÉ AVANT (rouge sur ee22ef58b5) : texte « Testperson Fiktiv · 2026-11-10 ».
//  MONDE INVENTÉ.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const glocken = [];
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { glocken.push(n); return n; }, zurueckziehen: async () => {} } };
});

const { MEM, setDemo, setGlobalDemo } = await import("../../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../../lib/verlauf.js");
const { setSchreibRechteAktuell } = await import("../../../lib/roles.js");
const { zeitbefundRepository } = await import("../repository.js");
const { tagDeutsch } = await import("../zeitTag.js");

const NAME = "Testperson Fiktiv";
const FALL = { sid: "S-GL", tag: "2026-11-10", person: { name: NAME }, ort: { weekTag: "09.11-15.11.26", bi: 0, d: 1, pi: 0 } };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  glocken.length = 0;
  setDemo(true); setGlobalDemo(false);
  setVerlaufAkteur({ name: "Büro (erfunden)", drole: "chefin" });
  setSchreibRechteAktuell(null);
});
afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); });

describe("audit zeitbefund ⑦ · der Tag in der Glocke", () => {
  it("Meldung « abwesend » : « Name · 10.11.2026 »", async () => {
    await zeitbefundRepository.melden({ ...FALL, status: "abwesend", melderTeam: "OT", schichtTeam: "OT",
      heute: "2026-11-10", melder: "Sakra (erfunden)", rolle: "chefin" });
    expect(glocken.map((g) => g.typ)).toEqual(["zeitbefund_gemeldet"]);
    expect(glocken[0].text).toBe(`${NAME} · 10.11.2026`);
  });

  it("Ist « offen » : Tag deutsch, die Uhrzeiten bleiben", async () => {
    await zeitbefundRepository.istSetzen({ ...FALL, von: "07:00", bis: "19:00", abgleich: "offen",
      akteur: "Einsatzleitung (erfunden)", rolle: "einsatzleiter" });
    const g = glocken.find((x) => x.typ === "ist_abweichung");
    expect(g.text).toBe(`${NAME} · 10.11.2026 · 07:00–19:00`);
  });

  it("Abrechnung : drei Glocken, jede mit dem deutschen Tag ; danach geänderte Ist-Zeit ebenso", async () => {
    await zeitbefundRepository.abrechnungSetzen({ ...FALL, minuten: 480, kategorie: "sonstiges", text: "wie vor Ort (erfunden)",
      vorschlagMinuten: 450, akteur: "Lohn (erfunden)", rolle: "lohn", funktion: "999 Büro" });
    const drei = glocken.filter((x) => x.typ === "zeitbefund_abgerechnet");
    expect(drei).toHaveLength(3);
    for (const g of drei) expect(g.text).toBe(`${NAME} · 10.11.2026`);
    await zeitbefundRepository.istSetzen({ ...FALL, von: "07:00", bis: "16:00", akteur: "Lohn (erfunden)", rolle: "lohn", kanal: "lohn" });
    const nach = glocken.find((x) => x.typ === "ist_nach_abrechnung");
    expect(nach.text).toContain(`${NAME} · 10.11.2026 · `);
    expect(glocken.every((g) => !/\d{4}-\d{2}-\d{2}/.test(g.text))).toBe(true);
  });

  it("tagDeutsch : ISO → deutsch ; Zeitstempel → sein Tag ; alles andere bleibt, wie es ist", () => {
    expect(tagDeutsch("2026-11-10")).toBe("10.11.2026");
    expect(tagDeutsch("2026-01-02T23:30:00.000Z")).toBe("02.01.2026");
    expect(tagDeutsch("")).toBe("");
    expect(tagDeutsch(null)).toBe("");
    expect(tagDeutsch("irgendwann")).toBe("irgendwann");
  });
});
