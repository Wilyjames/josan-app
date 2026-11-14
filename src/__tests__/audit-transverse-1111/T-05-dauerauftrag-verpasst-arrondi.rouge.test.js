// ROUGE VOULU (audit transverse 11.11) : src/lib/assistent/dauerauftraege.js ~l.259-260 (faellig).
// Suite de la correction BUGS-947/S034-2 : `verpasst = Math.round(écart / période)`.
// Arrondir au plus proche compte une échéance manquée dès la MOITIÉ de la période :
// un ordre hebdo dû le ven. 9.10 lu le mar. 13.10 affiche « verpasst 1 » (HeuteReiter.jsx:97)
// alors qu'aucune autre échéance n'est passée. À verdir : compter les échéances en jours de
// calendrier de Berlin (ou floor avec tolérance d'une heure pour la bascule d'heure).
import { describe, it, expect } from "vitest";
import { faellig, DAUER_STAND } from "../../lib/assistent/dauerauftraege.js";

const a = (rhythmus) => ({ id: "d1", stand: DAUER_STAND.AKTIV, rhythmus, naechster: "2026-10-09T13:00:00.000Z", satz: "x" });

describe("T-05 · Dauerauftrag : verpasst ne compte que des échéances réellement passées", () => {
  it("hebdo, 4 jours après l'échéance → 0", () => {
    expect(faellig([a({ wochentag: 4, uhrzeit: "15:00" })], new Date("2026-10-13T13:30:00Z"))[0].verpasst).toBe(0);
  });
  it("quotidien, 12 h après l'échéance → 0", () => {
    expect(faellig([a({ taeglich: true, uhrzeit: "15:00" })], new Date("2026-10-10T01:00:00Z"))[0].verpasst).toBe(0);
  });
});
