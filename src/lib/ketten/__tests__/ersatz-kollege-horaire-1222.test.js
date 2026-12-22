// 22.12.2026 (AU-8.2) — un collègue change l'horaire pendant que l'écran est en retard : l'Ersatz et son retour ne le défont pas.
// Données inventées ; la vraie fusion (planMerge) et la vraie forme (packWeek/unpackWeek), aucune base.
import { describe, it, expect } from "vitest";
import { packWeek, unpackWeek } from "../../woche.js";
import { ersatzEinsetzen, ersatzZurueck, ersatzWocheUebernehmen, ersatzZelleUebernehmen } from "../planErsatz.js";

const ORT = { block: 0, tag: 3, pi: 0 }, klon = (x) => JSON.parse(JSON.stringify(x));
const roh = (ort) => ({ addr: "Übungsweg 1", rechnr: "", titles: Array(7).fill(ort), mat: [],
  days: Array.from({ length: 7 }, (_, d) => ({ uhrzeit: "07:00-15:00", kunde: "Kunde Eins", sid: `s-${ort}-${d}` })),
  pers: [{ perDay: Array.from({ length: 7 }, () => ({ funktion: "200 ARB", gemeldet: "Anton Beispiel", abgerechnet: "", auto: "", maId: "m1" })) }] });
const woche = () => unpackWeek(packWeek({ tag: "21.12-27.12.26", monday: "2026-12-20T23:00:00.000Z", blocks: [roh("Halle"), roh("Tor")] }));
const mit = (w, f) => { const x = klon(w); f(x); return x; };
/** Le serveur après la porte : l'Ersatz posé sur SA semaine (09:00), pas sur celle de l'écran. */
function lage() {
  const schirm = woche(), server = mit(schirm, (x) => { x.blocks[0].days[3].uhrzeit = "09:00-17:00"; x.blocks[1].addr = "Neue Adresse 2"; });
  const r = ersatzEinsetzen(server, { ...ORT, abwesender: "Anton Beispiel", ersatz: "Berta Muster", ersatzMaId: "m2" });
  expect(r.refus).toBeFalsy(); return { schirm, antwort: r.woche, vorher: r.vorher, nachher: r.nachher };
}

describe("Ersatz et l'horaire d'un collègue", () => {
  it("l'écran prend l'Ersatz ET ce que le collègue a changé, dans tous les Kästen", () => {
    const { schirm, antwort, nachher } = lage(), w = klon(schirm);
    expect(ersatzWocheUebernehmen(w, antwort, schirm, ORT, nachher)).toBe(true);
    expect(w.blocks[0].days[3].uhrzeit).toBe("09:00-17:00"); expect(w.blocks[1].addr).toBe("Neue Adresse 2");
    expect(w.blocks[0].pers[0].perDay[3]).toMatchObject({ gemeldet: "Anton Beispiel", abgerechnet: "Berta Muster", abMaId: "m2" });
    expect(packWeek(w), "rien à réécrire : l'écran porte ce que le serveur porte").toEqual(packWeek(antwort));
  });
  it("le défaut mesuré : la case seule laisse l'ancien horaire, que l'écran réécrivait", () => {
    const { schirm, antwort, nachher } = lage(), w = klon(schirm); ersatzZelleUebernehmen(w, antwort, ORT, nachher);
    expect(w.blocks[0].days[3].uhrzeit).toBe("07:00-15:00");
  });
  it("une saisie faite pendant le geste reste, à côté du changement du collègue", () => {
    const { schirm, antwort, nachher } = lage(), w = mit(schirm, (x) => { x.blocks[1].days[1].kunde = "Kunde Zwei"; });
    ersatzWocheUebernehmen(w, antwort, schirm, ORT, nachher);
    expect(w.blocks[1].days[1].kunde).toBe("Kunde Zwei"); expect(w.blocks[1].addr).toBe("Neue Adresse 2"); expect(w.blocks[0].days[3].uhrzeit).toBe("09:00-17:00");
  });
  it("« Zurückziehen » : la case revient, l'horaire du collègue reste", () => {
    const { schirm, antwort, vorher, nachher } = lage(), da = klon(schirm); ersatzWocheUebernehmen(da, antwort, schirm, ORT, nachher);
    const server = mit(antwort, (x) => { x.blocks[0].days[3].uhrzeit = "10:00-18:00"; }), z = ersatzZurueck(server, { ...ORT, vorher, nachher }); expect(z.refus).toBeFalsy();
    const w = klon(da); ersatzWocheUebernehmen(w, z.woche, da, ORT, z.nachher || null);
    expect(w.blocks[0].days[3].uhrzeit).toBe("10:00-18:00"); expect(w.blocks[0].pers[0].perDay[3].abgerechnet || "").toBe("");
  });
  it("sans la semaine d'avant : la case seule, comme hier", () => {
    const { schirm, antwort, nachher } = lage(), a = klon(schirm), b = klon(schirm);
    ersatzWocheUebernehmen(a, antwort, null, ORT, nachher); ersatzZelleUebernehmen(b, antwort, ORT, nachher); expect(a).toEqual(b);
  });
});
