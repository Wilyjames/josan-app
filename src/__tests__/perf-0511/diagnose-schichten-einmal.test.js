// ============================================================
//  PERF 05.11.2026 · DIAGNOSE — LES SCHICHTEN DU PLAN, UNE FOIS PAR PLAN.
//
//  Mesuré (banc local, 60 MA × 46 semaines, 16 560 Schichten) : l'auto-contrôle
//  de la Diagnose (`autoPruefung`, DiagnoseView) se recalcule à CHAQUE source
//  qui arrive à l'ouverture (Konten, Meldungen, Divergenz, Register, Verwaltung,
//  Statistik, Fuhrpark…) — ≈ 10 fois. Chaque fois, `diagnoseDaten` dépliait
//  toutes les semaines (weekEinsaetze, non mémorisé) : 10 recalculs = 1 833 ms.
//  Après : 1er calcul ≈ 300 ms, les suivants ≈ 40 ms (diagnose() seul) —
//  Σ 658 ms ; résultat identique (même empreinte).
//  Ce banc épingle le contrat sans chronomètre :
//   ① même plan, même monde → la seconde lecture ne lit plus aucune semaine
//     (ni `blocks` ni `monday` : compté par un Proxy — l'ancien code les relisait) ;
//   ② même résultat, et une COPIE à la sortie ET au rangement (un lecteur
//     qui annote, y compris le premier, ne touche pas les suivants) ;
//   ③ une semaine remplacée DANS LE MÊME tableau, un tableau neuf, ou un
//     autre stand du monde → on redéplie.
//  (Revue train 16 : ③ passait un tableau neuf, la garde par semaine n'était
//   pas exercée ; ① passait sur l'ancien code ; la copie au rangement n'était
//   pas épinglée. Corrigé le 05.11.2026.)
// ============================================================
import { describe, it, expect } from "vitest";
import { emptyBlock } from "../../lib/woche.js";
import { weekEinsaetzeCacheZaehler } from "../../lib/weekEinsaetzeCache.js";
import { einsatzWeltStand } from "../../lib/einsatzWelt.js";
import { setPausenregel } from "../../lib/lohn.js";
import { diagnoseDaten } from "../../modules/diagnose/sammler.js";

function woche(i, name = "P-PERF-Anna") {
  const b = emptyBlock();
  b.titles[0] = "P-PERF-Baustelle";
  b.days[0] = { ...b.days[0], uhrzeit: "06:00-14:00" };
  b.pers = [{ perDay: Array.from({ length: 7 }, () => ({})) }];
  b.pers[0].perDay[0] = { gemeldet: name, funktion: "100 SI" };
  const mon = new Date(2026, 0, 5 + 7 * i);
  return { tag: "P-PERF-W" + i, monday: mon.toISOString(), blocks: [b] };
}
const zaehler = () => { const z = weekEinsaetzeCacheZaehler(); return z.treffer + z.rechnungen; };
let lesungen = 0;
const gezaehlt = (w) => new Proxy(w, { get(t, k, r) { if (k === "blocks" || k === "monday") lesungen += 1; return Reflect.get(t, k, r); } });

describe("PERF 05.11 · Diagnose : les Schichten une fois par plan", () => {
  it("① même plan → la seconde lecture ne lit aucune semaine ; ② même résultat, une copie", () => {
    const weeks = [gezaehlt(woche(0)), gezaehlt(woche(1)), gezaehlt(woche(2))];
    const a = diagnoseDaten({ schluessel: [], weeks });
    expect(lesungen).toBeGreaterThan(0);   // témoin : le premier calcul lit bien les semaines
    const vorher = zaehler(); lesungen = 0;
    const b = diagnoseDaten({ schluessel: [], weeks });
    expect(lesungen).toBe(0);
    expect(zaehler()).toBe(vorher);
    expect(b.schichten).toEqual(a.schichten);
    expect(b.schichten).toHaveLength(3);
    b.schichten[0].maName = "verändert";
    expect(diagnoseDaten({ schluessel: [], weeks }).schichten[0].maName).toBe("P-PERF-Anna");
    // la copie AU RANGEMENT : le premier lecteur annote sa liste, les suivants ne le voient pas
    a.schichten[0].maName = "annotiert"; a.schichten.pop();
    const c = diagnoseDaten({ schluessel: [], weeks });
    expect(c.schichten).toHaveLength(3);
    expect(c.schichten[0].maName).toBe("P-PERF-Anna");
  });

  it("③ une semaine remplacée dans le MÊME tableau, un tableau neuf ou un autre monde → on redéplie", () => {
    const weeks = [woche(0), woche(1)];
    expect(diagnoseDaten({ schluessel: [], weeks }).schichten.map((s) => s.maName)).toEqual(["P-PERF-Anna", "P-PERF-Anna"]);
    weeks[1] = woche(1, "P-PERF-Carla");   // même tableau, même longueur : seule la garde par semaine le voit
    expect(diagnoseDaten({ schluessel: [], weeks }).schichten.map((s) => s.maName)).toEqual(["P-PERF-Anna", "P-PERF-Carla"]);
    const neu = [weeks[0], woche(1, "P-PERF-Bert")];
    expect(diagnoseDaten({ schluessel: [], weeks: neu }).schichten.map((s) => s.maName)).toEqual(["P-PERF-Anna", "P-PERF-Bert"]);
    const stand = einsatzWeltStand();
    setPausenregel([{ h: 5, min: 30 }, { h: 9, min: 45 }, { h: 10, min: 60 }]);
    expect(einsatzWeltStand()).not.toBe(stand);
    const vorher = zaehler();
    diagnoseDaten({ schluessel: [], weeks: neu });
    expect(zaehler()).toBeGreaterThan(vorher);
  });
});
