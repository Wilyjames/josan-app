// REV-LN 1111 · P062 — les deux constats « à trancher » du parcours 062,
// TRANCHÉS selon la recommandation la plus prudente (délégation de le propriétaire du 10.11).
//  ① Dépôt par le LN-Management sur une box : le rec portait von/bis/tage mais
//     pas `zeitraum` — les autres jours de la box restaient « Ohne LN ». Le dépôt
//     porte désormais sa période comme celui du Sakra : ces jours sont COUVERTS.
//  ② « Entscheidung zurücknehmen » effaçait aussi la croix du plan posée AVANT
//     le dépôt. L'acceptation note ces jours (`hakenVorher`) ; la reprise les laisse.
//  Données inventées.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../lib/storage.js";
import { emptyBlock } from "../../lib/woche.js";
import { lnManagementListe, hakenTageZurueck } from "../../modules/ln/management.js";
import { lnManagementRepository } from "../../modules/ln/managementRepository.js";
import { planHakenTage, ohneHakenVorher } from "../../modules/ln/hakenVorher.js";

const TAG = "09.11-15.11.26";
const mkPers = () => ({ perDay: Array(7).fill(null).map((_, d) => ({ funktion: d < 3 ? "150 SA" : "", gemeldet: d < 3 ? "Sven Erfunden" : "", abgerechnet: "", auto: "" })) });
function woche(lnTag0 = "") {
  const b = emptyBlock();
  for (let d = 0; d < 3; d++) { b.titles[d] = "BÜ P062"; b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "Fwd", anr: "A-62", ln: d === 0 ? lnTag0 : "" }; }
  b.pers = [mkPers()];
  return { tag: TAG, monday: new Date("2026-11-09T00:00:00.000Z").toISOString(), blocks: [b] };
}
beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; });

describe("P062 ① dépôt du LN-Management sur une box", () => {
  it("Mo coché au plan : « Ohne LN » reste 2 après le dépôt (avant : 3) ; Di et Mi sont couverts par la période du dépôt", async () => {
    await sSet("state:ln", {});
    const vor = lnManagementListe(woche("X"), {}).filter((e) => e.bi === 0);
    expect(vor.filter((e) => e.needsLn).map((e) => e.d)).toEqual([1, 2]);
    await lnManagementRepository.lnHochladen({ key: `${TAG}|0|0`, fileId: "f-gf", fname: "ln.pdf", akteur: "Gf Erfunden",
      baustelle: "BÜ P062", von: "2026-11-09", bis: "2026-11-11", tage: [0, 1, 2] });
    const st = await sGet("state:ln", {});
    expect(st[`${TAG}|0|0`].zeitraum).toEqual({ von: "2026-11-09", bis: "2026-11-11" });
    const l = lnManagementListe(woche("X"), st).filter((e) => e.bi === 0);
    expect(l.map((e) => e.lnStatus)).toEqual(["eingereicht", "eingereicht", "eingereicht"]);
    expect(l.filter((e) => e.needsLn).map((e) => e.d), "le jour coché au plan ne rejoint pas « Ohne LN »").toEqual([1, 2]);
    expect(l.slice(1).map((e) => e.gedecktVon)).toEqual([`${TAG}|0|0`, `${TAG}|0|0`]);
  });
  it("témoin : sans croix au plan, un dépôt à prüfen reste « Ohne LN » jusqu'à l'acceptation (règle d'avant)", async () => {
    await lnManagementRepository.lnHochladen({ key: `${TAG}|0|0`, fileId: "f-gf", fname: "ln.pdf", akteur: "Gf",
      baustelle: "BÜ P062", von: "2026-11-09", bis: "2026-11-11", tage: [0, 1, 2] });
    const l = lnManagementListe(woche(""), await sGet("state:ln", {})).filter((e) => e.bi === 0);
    expect(l.filter((e) => e.needsLn).map((e) => e.d)).toEqual([0, 1, 2]);
  });
});

describe("P062 ② la reprise n'efface que ce que l'acceptation a posé", () => {
  it("unit : la croix d'avant reste, les autres jours tombent", () => {
    expect(planHakenTage(woche("X"), 0)).toEqual([0]);
    expect(ohneHakenVorher([0, 1, 2], { hakenVorher: [0] })).toEqual([1, 2]);
    expect(ohneHakenVorher([0, 1, 2], {}), "rec d'avant : comportement d'avant").toEqual([0, 1, 2]);
  });
  it("chaîne : Mo ✓ au plan, dépôt Mo–Mi, acceptation, reprise → Mo garde ✓ (Di, Mi tombent)", async () => {
    const w = woche("X");
    await sSet("state:ln", {});
    await lnManagementRepository.lnHochladen({ key: `${TAG}|0|0`, fileId: "f-gf", fname: "ln.pdf", akteur: "Gf",
      baustelle: "BÜ P062", von: "2026-11-09", bis: "2026-11-11", tage: [0, 1, 2] });
    const st0 = await sGet("state:ln", {});
    const r = await lnManagementRepository.akzeptieren({ key: `${TAG}|0|0`, rec: st0[`${TAG}|0|0`], akteur: "Gf", baustelle: "BÜ P062",
      hakenVorher: planHakenTage(w, 0) });
    expect(r.rec.hakenVorher).toEqual([0]);
    const z = await lnManagementRepository.akzeptanzZuruecknehmen({ key: `${TAG}|0|0`, rec: r.rec, grund: "Seite fehlt", akteur: "Gf", rolle: "chefin" });
    expect(z.rec.hakenVorher, "la note survit à la reprise").toEqual([0]);
    const roh = hakenTageZurueck(w, 0, `${TAG}|0|0`, z.rec.zeitraum, await sGet("state:ln", {}));
    expect(roh).toEqual([0, 1, 2]);
    expect(ohneHakenVorher(roh, z.rec)).toEqual([1, 2]);
  });
});
