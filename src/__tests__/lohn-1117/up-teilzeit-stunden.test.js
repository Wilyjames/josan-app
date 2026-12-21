// 17.11.2026 · décision du propriétaire (QCM) : la journée UP d'un Teilzeit compte 6 h sur les Nachweise, et
// « ça doit être réglable ». Réglage daté « up.teilzeit.stunden » des Lohn-Einstellungen (standard 8 h = aujourd'hui).
// Sans version posée, ou lohn:einstellungen éteint : 8 h, comme avant. MONDE INVENTÉ.
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { lohnEinstellungenAnwenden } from "../../lib/lohnEinstellungenWirkung.js";
import { kategorienAusDaten } from "../../modules/lohn/nachweis.js";
import { UP_TEILZEIT_SCHLUESSEL } from "../../modules/lohn/upStunden.js";
import { LOHN_EINSTELLUNGEN } from "../../modules/lohn/einstellungen/katalog.js";

const AN = () => schalterLeserSetzen(() => ({ "lohn:einstellungen": "ein" }));
const V = (wert, gueltigAb) => ({ schluessel: UP_TEILZEIT_SCHLUESSEL, wert, gueltigAb, ts: "2026-11-17T10:00:00Z" });
const TZ = { id: "ma-tz", name: "Bank Tilda", vertrag: "teilzeit_100" };
const VZ = { id: "ma-vz", name: "Bank Volker", vertrag: "vollzeit" };
const up = (ma, monat, tag, extra = {}) => kategorienAusDaten({ monat, ma, sd: { mitarbeiter: [ma] }, heute: "2026-12-31",
  schulungen: [{ mitarbeiterId: ma.id, von: tag, bis: tag, ...extra }] }).filter((k) => k.kuerzel === "UP").map((k) => k.stunden);

afterEach(() => { lohnEinstellungenAnwenden([]); schalterLeserSetzen(null); });

describe("UP d'un Teilzeit : heures réglables", () => {
  it("réglé à 6 h à partir d'octobre : le Teilzeit compte 6 h", () => {
    AN(); lohnEinstellungenAnwenden([V(6, "2026-10")]);
    expect(up(TZ, "2026-10", "2026-10-13")).toEqual([6]);
  });
  it("le mois d'avant la date d'effet reste à 8 h", () => {
    AN(); lohnEinstellungenAnwenden([V(6, "2026-10")]);
    expect(up(TZ, "2026-09", "2026-09-15")).toEqual([8]);
  });
  it("un Vollzeit reste à 8 h", () => {
    AN(); lohnEinstellungenAnwenden([V(6, "2026-10")]);
    expect(up(VZ, "2026-10", "2026-10-13")).toEqual([8]);
  });
  it("les heures tapées sur l'entrée passent devant le réglage", () => {
    AN(); lohnEinstellungenAnwenden([V(6, "2026-10")]);
    expect(up(TZ, "2026-10", "2026-10-13", { stundenProTag: 4 })).toEqual([4]);
  });
  it("sans version posée : 8 h, comme avant", () => {
    AN();
    expect(up(TZ, "2026-10", "2026-10-13")).toEqual([8]);
  });
  it("lohn:einstellungen éteint : 8 h, même avec une version posée", () => {
    schalterLeserSetzen(() => ({})); lohnEinstellungenAnwenden([V(6, "2026-10")]);
    expect(up(TZ, "2026-10", "2026-10-13")).toEqual([8]);
  });
  it("le réglage est au catalogue des Lohn-Einstellungen, standard 8 h", () => {
    const e = LOHN_EINSTELLUNGEN.find((x) => x.schluessel === UP_TEILZEIT_SCHLUESSEL);
    expect(e && { art: e.art, typ: e.typ, wert: e.wert, angebunden: e.angebunden }).toEqual({ art: "einstellung", typ: "stunden", wert: 8, angebunden: true });
  });
});
