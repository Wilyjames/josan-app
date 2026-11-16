// Repris du parcours 001 (P001-4), vert depuis la revue rev-lib 11.11. Avant : « Wecker laden (.ics) » donne à chaque Schicht un UID de POSITION (josan-<name>-<i>) —
// une Schicht stornierte disparaît du fichier, les suivantes changent d'UID, et le dernier UID de
// l'import précédent reste dans le calendrier du téléphone avec ses trois rappels — à verdir par la
// correction dans src/lib/woche.js (buildICS, l.1323, l.1340 et l.1351 : UID stable par Schicht).
//
// PARCOURS 001 (Mitarbeiter, Plan) — geste joué à l'écran (build local, monde de banc) : Plan →
// « Wecker laden (.ics) » → 38 VEVENT, UID josan-dorian-hellmann-0 … -37, dans l'ordre des dates.
// Le commentaire n°270 de buildICS le dit lui-même : « un calendrier déjà importé ne se corrige que
// par le MÊME UID ». Ce banc joue le cas : le MA importe, la Dispo storniert une Schicht, le MA
// réimporte (le bouton est fait pour ça : « 3 Tage · 1 Tag · 2 Std vorher »).
import { describe, it, expect } from "vitest";
import { demoData } from "../../lib/demoData.js";
import { buildICS, buildICSAltBereinigung } from "../../lib/woche.js";

/** UID → { start, status, summary } d'un fichier .ics. */
function ereignisse(ics) {
  const m = new Map();
  for (const ev of String(ics).split("BEGIN:VEVENT").slice(1)) {
    const f = (k) => ((new RegExp(`\\r?\\n${k}:([^\\r\\n]*)`).exec("\n" + ev) || [])[1] || "");
    m.set(f("UID"), { start: f("DTSTART"), status: f("STATUS"), summary: f("SUMMARY") });
  }
  return m;
}

describe("Wecker (.ics) : un calendrier réimporté reste juste", () => {
  const d1 = demoData();
  const name = d1.stammdaten.mitarbeiter[0].name;
  const vorher = ereignisse(buildICS(name, d1, {}));
  // La Dispo storniert la PREMIÈRE Schicht de la personne (semaine 0, bloc 0, lundi).
  const d2 = JSON.parse(JSON.stringify(d1));
  d2.weeks[0].blocks[0].days[0].status = "Storniert";
  const nachher = ereignisse(buildICS(name, d2, {}));

  it("le monde du banc a bien plusieurs Schichten (garde-fou)", () => {
    expect(vorher.size).toBeGreaterThan(3);
  });

  it("une Schicht qui ne change pas garde son UID", () => {
    // la deuxième Schicht (mardi de la semaine 0) n'a pas bougé : même début, donc même UID attendu
    const [uid2, ev2] = [...vorher.entries()][1];
    const gleicheStart = [...nachher.entries()].find(([, e]) => e.start === ev2.start && e.summary === ev2.summary);
    expect(gleicheStart, "la Schicht du mardi doit encore être dans le fichier").toBeTruthy();
    expect(gleicheStart[0]).toBe(uid2);
  });

  it("aucun événement déjà importé ne reste orphelin : chaque UID d'avant est réécrit (ou annulé)", () => {
    const orphelins = [...vorher.keys()].filter((u) => !nachher.has(u));
    expect(orphelins).toEqual([]);
  });

  it("la Schicht stornierte est annulée sous SON UID (STATUS:CANCELLED), pas réattribuée", () => {
    const [uid1, ev1] = [...vorher.entries()][0];
    const neu = nachher.get(uid1);
    expect(neu, "l'UID de la Schicht stornierte doit être réécrit").toBeTruthy();
    expect(neu.start).toBe(ev1.start);
    expect(neu.status).toBe("CANCELLED");
  });

  it("le cas qui fait se déplacer un homme : la DERNIÈRE Schicht est stornierte — son rappel ne doit pas survivre", () => {
    const d3 = JSON.parse(JSON.stringify(d1));
    // les UID de position d'avant la correction (josan-<name>-<i>) sont toujours annulés : la DERNIÈRE vraie Schicht se cherche hors d'eux
    const liste = [...vorher.entries()].filter(([u]) => !/-\d+@josan$/.test(u));
    const [uidLetzte, evLetzte] = liste[liste.length - 1];
    // semaine 2, bloc 0, lundi : la dernière Schicht de la personne dans le monde de démo (06:00-18:00)
    d3.weeks[2].blocks[0].days[0].status = "Storniert";
    const nach3 = ereignisse(buildICS(name, d3, {}));
    // dans le téléphone, l'événement importé sous uidLetzte n'est remplacé QUE si le fichier réécrit cet UID
    const ersetzt = nach3.get(uidLetzte);
    const bleibtAktiv = !ersetzt;   // pas réécrit : l'ancien événement (et ses VALARM) reste tel quel
    expect(bleibtAktiv ? `${evLetzte.start} ${evLetzte.summary} reste actif avec ses rappels` : "ok").toBe("ok");
    expect(ersetzt.status).toBe("CANCELLED");
  });

  it("l-woche 2c : UN événement par Schicht dans « Wecker laden » (n°270 ⑨, n°320 ⑦) — les UID de position d'avant s'annulent dans un fichier à part", () => {
    expect([...vorher.keys()].filter((u) => /-\d+@josan$/.test(u)), "aucun UID de position dans le fichier du Wecker").toEqual([]);
    for (const [u] of vorher) expect(u).toMatch(/-s[01]-/);
    const alt = ereignisse(buildICSAltBereinigung(name, d1));
    expect(alt.size).toBe(vorher.size);
    for (const [u, ev] of alt) { expect(u).toMatch(/-\d+@josan$/); expect(ev.status).toBe("CANCELLED"); }
  });
});
