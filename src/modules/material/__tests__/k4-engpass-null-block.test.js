// ============================================================
//  K4-FIX-ENGPASS-NULL (30.10.2026, Koordinator #43) — AUDIT G16 :
//  « un bloc null ne doit pas éteindre tout le matériel ». `materialVerlauf`
//  saute un bloc null ; `baustelleEnde` (logic.js:1791) et `materialKachel`
//  (logic.js:2875) le lisaient encore : un seul bloc null dans une semaine
//  faisait tomber l'alerte de pénurie (`materialEngpass`), les retours
//  ouverts, les propositions, la tuile du cockpit.
//  Gleichheit : la même semaine SANS le bloc null rend exactement la même
//  sortie (le bloc null est posé en fin de liste, les indices ne bougent pas).
// ============================================================
import { describe, it, expect } from "vitest";
import {
  MATERIAL_STAMMDATEN, materialEngpass, baustelleEnde, offeneRueckgaben, verfolgungKennzahlen,
  materialVorschlaege, baustellenMitMaterialbedarf, materialKachel, materialVerlauf, materialPlanStatus,
} from "../logic.js";
import { lagerPositionen } from "../lagerBedarf.js";

const KATALOG = MATERIAL_STAMMDATEN;
const MONTAG = "2026-10-26";
const NOW = new Date("2026-10-25T10:00:00");
const tage = (n = 3) => Array.from({ length: 7 }, (_, d) => (d < n ? { uhrzeit: "07:00-15:00", status: "" } : {}));
const kasten = (titel, mat, n = 3) => ({ titles: [titel, "", "", "", "", "", ""], days: tage(n), pers: [], mat });
const lager = (art, bestand) => ({ ...KATALOG.find((a) => a.id === art), bestand });
const INVENTAR = [lager("std-sh2-scheibe", 2), lager("std-erdungsgarnitur", 10)];
const BEWEGUNGEN = [];

const ohneNull = () => [
  { tag: "19.10-25.10.26", monday: "2026-10-19", blocks: [kasten("Bf A", [{ tag: 0, name: "Erdungsgarnitur", menge: "4" }], 5)] },
  { tag: "26.10-01.11.26", monday: MONTAG, blocks: [
    kasten("Bf T", [{ tag: 0, name: "Sh2 Scheiben", menge: "5" }]),
    kasten("Bf A", [{ tag: 1, name: "Erdungsgarnitur", menge: "3" }], 4),
  ] },
];
// le même plan, un bloc null (et une semaine null) en plus — en FIN de liste
const mitNull = () => {
  const w = ohneNull();
  w[1].blocks.push(null);
  w[0].blocks.push(undefined);
  return [...w, null];
};

const rechnen = (weeks) => ({
  engpass: materialEngpass(INVENTAR, BEWEGUNGEN, weeks, { now: NOW, alle: true }),
  ende: [baustelleEnde(weeks, "Bf T"), baustelleEnde(weeks, "Bf A")].map((d) => (d ? d.toISOString() : null)),
  offen: offeneRueckgaben(INVENTAR, BEWEGUNGEN, weeks, NOW, []),
  kennzahlen: verfolgungKennzahlen(INVENTAR, BEWEGUNGEN, weeks, NOW, []),
  vorschlaege: materialVorschlaege(INVENTAR, BEWEGUNGEN, weeks, { now: NOW }),
  bedarf: baustellenMitMaterialbedarf(INVENTAR, BEWEGUNGEN, weeks, { now: NOW }),
  kachel: materialKachel(weeks, { inventar: INVENTAR, now: NOW }),
  verlauf: materialVerlauf(weeks, { inventar: INVENTAR }),
  positionen: lagerPositionen(materialVerlauf(weeks), INVENTAR, { weeks, now: NOW, ende: (bs) => baustelleEnde(weeks, bs) }),
});

describe("K4-FIX-ENGPASS-NULL — ein null-Block legt das Material nicht lahm (AUDIT G16)", () => {
  it("baustelleEnde wirft nicht und überspringt den null-Block", () => {
    expect(() => baustelleEnde(mitNull(), "Bf T")).not.toThrow();
    expect(baustelleEnde(mitNull(), "Bf T")).toEqual(baustelleEnde(ohneNull(), "Bf T"));
  });

  it("materialEngpass wirft nicht und meldet denselben Engpass", () => {
    const ohne = materialEngpass(INVENTAR, BEWEGUNGEN, ohneNull(), { now: NOW });
    expect(ohne.length).toBeGreaterThan(0);   // Sh2: 5 geplant, 2 im Bestand
    expect(materialEngpass(INVENTAR, BEWEGUNGEN, mitNull(), { now: NOW })).toEqual(ohne);
  });

  it("materialKachel zählt die Positionen ohne den null-Block", () => {
    expect(materialKachel(mitNull(), { inventar: INVENTAR, now: NOW })).toEqual(materialKachel(ohneNull(), { inventar: INVENTAR, now: NOW }));
  });

  it("alle Aufrufer von baustelleEnde und die Nachbarn: gleiche Ausgabe mit und ohne null-Block", () => {
    expect(rechnen(mitNull())).toEqual(rechnen(ohneNull()));
  });

  it("materialPlanStatus: eine null-Zeile bleibt „nicht im Bestand“ (kein Wurf)", () => {
    expect(materialPlanStatus(null, "Bf T", INVENTAR, BEWEGUNGEN, [])).toMatchObject({ status: "nicht im Bestand" });
  });
});
