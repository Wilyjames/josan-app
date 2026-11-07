// ============================================================
//  07.11.2026 · PLAN-MINEURS — limite du hotfix Plan senden (C.aud-plan v6km) :
//  « un homme retiré d'une case après l'envoi ne la voit plus avant le renvoi ».
//  Wortlaut (07.11) : « ce qui a ete envoyer anterieurement reste valide ».
//  MA-1 est retiré du mardi après l'envoi : jusqu'au prochain Plan senden, il
//  voit ce qu'il a reçu, en LECTURE SEULE ; il est « veraltet » ; après le
//  renvoi, la case disparaît. ROUGE sur le hotfix (6b955c2c8 / 0ecc9f0af).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { planStandStempeln } from "../../lib/planStand.js";
import { packWeek, unpackWeek } from "../../lib/woche.js";
import { kopieStempeln, kopieTragen } from "../../lib/planKopie.js";
import { weltFuerMa, planSendenLage } from "../../modules/einsatzsteuerung/planSenden.js";
import { wKey, offeneVon } from "../../modules/bestaetigung/logic.js";

const MA1 = "MA-1 Test";
const KOLL = "Kollege Test";
const STAMM = { mitarbeiter: [{ id: "ma-1", name: MA1 }, { id: "ma-k", name: KOLL }] };
const TAG = "09.11-15.11.26";
const HEUTE = "2026-11-07";
const AM = "2026-11-06T16:30:00.000Z";
const NACH = "2026-11-06T16:36:09.000Z";
const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
function woche() {
  const z = (name) => ({ perDay: Array(7).fill(null).map((_, d) => (d < 4 ? { funktion: "SAS", gemeldet: name, abgerechnet: "", auto: "" } : leer())) });
  return unpackWeek(packWeek({ tag: TAG, monday: "2026-11-08T23:00:00.000Z", blocks: [{
    addr: "Musterweg 1", rechnr: "", titles: Array(7).fill("Baustelle Muster"),
    days: Array(7).fill(null).map((_, d) => ({ sid: `s${d}`, uhrzeit: d < 4 ? "07:00-15:00" : "", kunde: "Kunde X" })),
    pers: [z(KOLL), z(MA1)], mat: [] }] }));
}
const ablegen = (vorher, roh, jetzt) => unpackWeek(packWeek(kopieTragen(vorher, planStandStempeln(vorher, roh, { jetzt, von: "EL" }).woche)));
const ws = { [wKey(TAG, MA1)]: AM, [wKey(TAG, KOLL)]: AM };

describe("l'homme retiré garde ce qu'il a reçu jusqu'au renvoi", () => {
  const gesendet = ablegen(woche(), kopieStempeln(woche(), [MA1, KOLL], AM), AM);
  const ohne = JSON.parse(JSON.stringify(gesendet)); ohne.blocks[0].pers[1].perDay[1] = leer();
  const nachher = ablegen(gesendet, ohne, NACH);

  it("mardi retiré : MA-1 voit encore sa case reçue, en lecture seule, hors des listes à confirmer", () => {
    const welt = weltFuerMa({ stammdaten: STAMM, weeks: [nachher] }, MA1, ws, HEUTE);
    const b = welt.weeks[0].blocks[0];
    const zeilen = b.pers.map((p, pi) => ({ pi, z: p.perDay[1] })).filter((x) => x.z && x.z.gemeldet === MA1);
    expect(zeilen.length, "sa case du mardi existe").toBe(1);
    expect(b.days[1].uhrzeit).toBe("07:00-15:00");
    const id = `${TAG}_0_1_${zeilen[0].pi}`;
    expect(welt.weeks[0].nurLesenIds).toContain(id);
    expect(offeneVon(welt.weeks[0], MA1, new Map()).map((e) => e.id)).not.toContain(id);
    //  ses autres jours ne bougent pas
    expect(b.pers[1].perDay.slice(0, 4).map((z) => z.gemeldet)).toEqual([MA1, "", MA1, MA1]);
  });
  it("il est veraltet ; le collègue non", () => {
    expect(planSendenLage({ week: nachher, waState: ws, stammdaten: STAMM, statusMap: new Map() }).veraltet).toEqual([MA1]);
  });
  it("après le renvoi, la case du mardi disparaît", () => {
    const AM2 = "2026-11-06T17:00:00.000Z";
    const renvoi = ablegen(nachher, kopieStempeln(nachher, [MA1], AM2), AM2);
    const welt = weltFuerMa({ stammdaten: STAMM, weeks: [renvoi] }, MA1, { ...ws, [wKey(TAG, MA1)]: AM2 }, HEUTE);
    const b = welt.weeks[0].blocks[0];
    expect(b.pers.some((p) => p.perDay[1] && p.perDay[1].gemeldet === MA1)).toBe(false);
  });
});
