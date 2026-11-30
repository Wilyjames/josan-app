// ============================================================
//  M3 · LOT L2 · VAGUE 2 (30.11.2026) · C06 — le check-in du MA à côté de la Präsenz du Sakra, sans fusion.
//   ① AUS (praesenz:checkin_abgleich_1130 absent) : l'interrupteur est éteint ; la Präsenz-Kontrolle garde son
//      statut d'aujourd'hui (kontrollStatus) et ne lit pas le check-in (la requête est sous `abgleich`)
//   ② la ligne de check-in se retrouve par la référence du téléphone (checkinRef : weekTag:block:tag:maId)
//   ③ « MA vor Ort / Sakra abwesend » est une contradiction, classée « Abweichung gemeldet » ; les décisions et
//      la Klärung gardent leur rang ; sans contradiction, le statut est celui d'aujourd'hui
//   ④ rien n'est fusionné : le module n'écrit ni state:anwesen, ni l'Ist, ni le check-in
//  Données inventées.
// ============================================================
import { describe, it, expect, afterEach, beforeEach } from "vitest";
import fs from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { MEM, setDemo } from "../../lib/storage.js";
import { queryClient } from "../../data/queryClient.js";
import { setActiveLang } from "../../i18n.js";
import PraesenzKontrolle from "../../modules/durchfuehrung/components/PraesenzKontrolle.jsx";

const { _readFromFuerBank } = await import("../../data/backendFlag.js");
const C = await import("../../modules/durchfuehrung/checkinAbgleich.js");
const { kontrollStatus } = await import("../../modules/durchfuehrung/kontrolle.js");
const { checkinRef } = await import("../../modules/antraege/logic.js");

const WOCHE = "23.11-29.11.26";
const G = { bi: 0, tag: 2, baustelle: "BS-Probe", personen: [
  { id: "x0", pi: 0, name: "Ma Eins", anwesend: "abwesend", geplant: { von: "07:00", bis: "15:00" }, real: null },
  { id: "x1", pi: 1, name: "Ma Zwei", anwesend: null, geplant: { von: "07:00", bis: "15:00" }, real: null },
] };
const EINSAETZE = [{ block: 0, tag: 2, pi: 0, maId: "m-1" }, { block: 0, tag: 2, pi: 1, maId: "m-2" }];
const ZEILEN = [
  { ref: checkinRef({ tag: WOCHE }, { block: 0, tag: 2 }, "m-1"), mitarbeiterId: "m-1", vorOrtAm: "2026-11-25T06:58:00Z", unterwegsAm: "2026-11-25T06:20:00Z" },
  { ref: checkinRef({ tag: WOCHE }, { block: 0, tag: 2 }, "m-2"), mitarbeiterId: "m-2", unterwegsAm: "2026-11-25T06:30:00Z" },
];
afterEach(() => _readFromFuerBank({}));
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setActiveLang("de"); });
// la semaine du banc voisin (agenten-06-09-praesenz-die-tabelle-liest-sich) : deux hommes, l'un présent, l'autre absent
const woche = () => {
  const days = Array.from({ length: 7 }, () => ({ uhrzeit: "", kunde: "", anr: "", status: "" }));
  days[3] = { uhrzeit: "07:00-15:00", kunde: "DB Netz", anr: "A-4711", status: "" };
  const titles = Array(7).fill(""); titles[3] = "BS-PRAESENZ-L2";
  return { tag: "KW37", monday: "07.09.2026", blocks: [{ titles, days,
    pers: ["P-L2-DA", "P-L2-FEHLT"].map((n) => ({ perDay: Array.from({ length: 7 }, (_, d) => (d === 3
      ? { gemeldet: n, abgerechnet: "", funktion: "150 SA" } : { gemeldet: "", abgerechnet: "", funktion: "" })) })) }] };
};
const ecran = () => renderToStaticMarkup(createElement(QueryClientProvider, { client: queryClient },
  createElement(PraesenzKontrolle, { week: woche(), drole: "einsatzleiter", ist: {},
    anwesen: { "KW37_0_3_0": { st: "anwesend", grund: null }, "KW37_0_3_1": { st: "abwesend", grund: "unentschuldigt" } },
    setIst: () => {}, setAnwesen: () => {}, toast: () => {} })));

describe("C06 · check-in et Präsenz côte à côte", () => {
  it("① AUS : interrupteur éteint ; la Präsenz-Kontrolle ne lit le check-in que sous lui", () => {
    _readFromFuerBank({});
    expect(C.checkinAbgleichAn()).toBe(false);
    _readFromFuerBank({ "praesenz:checkin_abgleich_1130": "an" });
    expect(C.checkinAbgleichAn()).toBe(true);
    const src = fs.readFileSync("src/modules/durchfuehrung/components/PraesenzKontrolle.jsx", "utf8");
    expect(src).toMatch(/if \(!abgleich\) return undefined;[^\n]*\n\s*statusLesenFuer\(drole/);
    // l'écran AUS est celui d'aujourd'hui ; AN sans ligne de check-in lue, il ne change pas non plus
    _readFromFuerBank({});
    const aus = ecran();
    expect(aus).toContain("BS-PRAESENZ-L2");
    expect(aus).not.toContain("data-checkin");
    _readFromFuerBank({ "praesenz:checkin_abgleich_1130": "an" });
    expect(ecran()).toBe(aus);
    expect(src).toMatch(/const st = abgleich[\s\S]{0,200}kontrollStatusMitCheckin\([\s\S]{0,200}: kontrollStatus\(g, \{ klaerungen: kl, elk: e \}\);/);
  });

  it("② la ligne du téléphone se retrouve par sa référence", () => {
    const karte = C.checkinKarte(ZEILEN), maIds = C.maIdKarte(EINSAETZE);
    expect(C.checkinFuer({ weekTag: WOCHE, g: G, p: G.personen[0], maIds, karte })).toBe(ZEILEN[0]);
    expect(C.checkinFuer({ weekTag: WOCHE, g: G, p: G.personen[1], maIds, karte })).toBe(ZEILEN[1]);
    expect(C.checkinFuer({ weekTag: "30.11-06.12.26", g: G, p: G.personen[0], maIds, karte })).toBeNull();   // autre semaine
    expect(C.checkinFuer({ weekTag: WOCHE, g: G, p: { pi: 7 }, maIds, karte })).toBeNull();
    expect(C.checkinStand(ZEILEN[0])).toBe("vorort");
    expect(C.checkinStand(ZEILEN[1])).toBe("unterwegs");
  });

  it("③ « MA vor Ort / Sakra abwesend » = Abweichung ; les décisions gardent leur rang", () => {
    expect(C.checkinWiderspruch(G.personen[0], ZEILEN[0])).toBe(true);
    expect(C.checkinWiderspruch(G.personen[1], ZEILEN[1])).toBe(false);   // unterwegs, pas coché
    expect(C.checkinWiderspruch({ anwesend: "anwesend" }, ZEILEN[0])).toBe(false);
    expect(C.checkinWiderspruch({ anwesend: "abwesend" }, null)).toBe(false);
    const still = { bi: 0, tag: 2, personen: [{ pi: 0, anwesend: null, real: null }] };   // le Sakra n'a rien coché
    expect(kontrollStatus(still)).toBe("noch nicht gemeldet");
    expect(C.kontrollStatusMitCheckin(still, {}, { widersprueche: 1 })).toBe("Abweichung gemeldet");
    expect(C.kontrollStatusMitCheckin(still, {}, { widersprueche: 0 })).toBe("noch nicht gemeldet");
    expect(C.kontrollStatusMitCheckin(G, {}, { widersprueche: 1 })).toBe("Abweichung gemeldet");
    expect(C.kontrollStatusMitCheckin(G, { elk: { status: "abgeschlossen" } }, { widersprueche: 1 })).toBe("abgeschlossen");
    expect(C.kontrollStatusMitCheckin(G, { klaerungen: [{ status: "offen" }] }, { widersprueche: 1 })).toBe("in Klärung");
  });

  it("④ aucune fusion : le module n'écrit rien", () => {
    const src = fs.readFileSync("src/modules/durchfuehrung/checkinAbgleich.js", "utf8").replace(/\/\/[^\n]*/g, "");
    expect(src).not.toMatch(/sSet\(|setAnwesen|setIst|statusMelden|checkinBuchen|rpc\(/);
  });
});
