// REV-LN 1111 · D8 — un REFUS posé APRÈS l'acceptation du Leistungszeitraum
// (box) n'est plus masqué : l'heure du refus est celle de sa Prüfung
// (`pruefTs`), pas celle du dépôt (`ts`). Données inventées.
import { describe, it, expect } from "vitest";
import { emptyBlock } from "../../lib/woche.js";
import { lnManagementListe, lnBaustellenboxen, boxKey } from "../../modules/ln/management.js";
import { lnKey } from "../../modules/ln/logic.js";

const TAG = "02.11-08.11.26";
const mkPers = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });
function woche() {
  const b = emptyBlock();
  b.titles[1] = "BÜ Erfunden";
  b.days[1] = { ...b.days[1], uhrzeit: "07:00-15:00", kunde: "Fwd", anr: "A-1" };
  b.pers = [mkPers()];
  b.pers[0].perDay[1] = { funktion: "300 SAS", gemeldet: "Ada Erfunden", abgerechnet: "", auto: "" };
  return { tag: TAG, monday: new Date(2026, 10, 2).toISOString(), blocks: [b] };
}
// dépôt le 03.11 08:00, box acceptée le 04.11 10:00, refus du jour le 05.11 09:00
const lnState = (refusTs) => ({
  [boxKey(TAG, 0)]: { bestaetigt: true, ts: "2026-11-04T10:00:00.000Z", tage: [1] },
  [lnKey(TAG, 0, 1)]: { st: "abgelehnt", fileId: "f1", ts: "2026-11-03T08:00:00.000Z", pruefTs: refusTs, grundId: "unleserlich", anzahlAblehnungen: 1 },
});

describe("D8 · refus après acceptation de la box", () => {
  it("la carte du jour dit « abgelehnt » quand le refus est postérieur à la box", () => {
    const e = lnManagementListe(woche(), lnState("2026-11-05T09:00:00.000Z")).find((x) => x.d === 1);
    expect(e.lnStatus).toBe("abgelehnt");
  });
  it("la box ne se dit plus « akzeptiert » sur un refus postérieur", () => {
    const box = lnBaustellenboxen(woche(), lnState("2026-11-05T09:00:00.000Z"))[0];
    expect(box.lnStatus).not.toBe("akzeptiert");
  });
  it("témoin : un refus ANTÉRIEUR à la box reste couvert par l'acceptation", () => {
    const e = lnManagementListe(woche(), lnState("2026-11-03T09:00:00.000Z")).find((x) => x.d === 1);
    expect(e.lnStatus).toBe("akzeptiert");
  });
});
