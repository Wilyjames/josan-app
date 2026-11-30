// ============================================================
//  L1 · 30.11.2026 (audit des circuits, C04-AEND) — la sortie de « Problem ».
//  Rouge sur la base eab71a3d38 : la Schicht quitte « Problem » pour
//  « Erfolgreich » et l'escalade `schicht_problem` de la Teamleitung reste
//  ouverte. Vert : elle est retirée, au ciblage exact (semaine + bloc + jour) ;
//  le storno et les autres jours ne sont pas touchés.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { schichtStatusSpur } from "../../lib/planspur.js";
import { schichtProblemNotif } from "../../modules/notifications/ereignisse.js";
import { notificationsRepository, _resetDemo } from "../../modules/notifications/repository.js";
import { emptyBlock } from "../../lib/woche.js";

const TL = { art: "dispo", drole: "teamleiter" };
function mkWeek() {
  const b = emptyBlock();
  b.titles[2] = "Baustelle A";
  b.days[2] = { ...b.days[2], uhrzeit: "06:00-16:00", kunde: "K" };
  return { tag: "13.07-19.07.26", monday: new Date(2026, 6, 13).toISOString(), blocks: [b] };
}
const problemDa = async (tag) => {
  const l = await notificationsRepository.list(TL);
  return l.filter((n) => n.typ === "schicht_problem" && Number(n.ziel && n.ziel.tag) === tag).length;
};

beforeEach(async () => {
  setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); _resetDemo();
  const w = mkWeek();
  await notificationsRepository.sende({ id: "p-mi", ...schichtProblemNotif("Baustelle A", { tag: "Mittwoch", grund: "x", ziel: { wi: 0, weekTag: w.tag, block: 0, tag: 2 } }) });
  await notificationsRepository.sende({ id: "p-do", ...schichtProblemNotif("Baustelle A", { tag: "Donnerstag", grund: "y", ziel: { wi: 0, weekTag: w.tag, block: 0, tag: 3 } }) });
});

describe("C04 · Problem levé → l'escalade de la Teamleitung se retire", () => {
  it("Problem → Erfolgreich : la cloche du mercredi tombe, celle du jeudi reste", async () => {
    const w = mkWeek();
    expect(await problemDa(2)).toBe(1);
    await schichtStatusSpur({ week: w, bi: 0, d: 2, alt: "Problem", neu: "Erfolgreich" });
    expect(await problemDa(2), "escalade levée retirée").toBe(0);
    expect(await problemDa(3), "autre jour intact").toBe(1);
  });

  it("geplant → Erfolgreich : rien n'est retiré", async () => {
    const w = mkWeek();
    await schichtStatusSpur({ week: w, bi: 0, d: 2, alt: "geplant", neu: "Erfolgreich" });
    expect(await problemDa(2)).toBe(1);
  });
});
