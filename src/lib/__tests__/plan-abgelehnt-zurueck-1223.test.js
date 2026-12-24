// 23.12.2026 · A1 — une saisie refusée (droit, mois clos) revient à la valeur enregistrée et ne repart pas avec la suivante.
// La vraie file et la vraie fusion ; le serveur est joué ici. Données inventées.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { schreibFile } from "../schreibfile.js";
import { abgelehntZurueck } from "../planAbgelehntZurueck.js";
import { planAbgelehnt } from "../../data/repositories/planung.js";
import { planZusammenfuehren } from "../planMerge.js";
import { packWeek, unpackWeek, emptyBlock } from "../woche.js";

const TAG = "28.12-03.01.27", klon = (x) => JSON.parse(JSON.stringify(x));
const gleich = (a, b) => JSON.stringify(Object.entries(a).sort()) === JSON.stringify(Object.entries(b).sort());   // l'ordre des champs n'est pas une saisie
const start = () => { const b = emptyBlock(); b.titles = Array(7).fill("Halle"); b.days = b.days.map((d, i) => ({ ...d, uhrzeit: "07:00-15:00", tp: "Tor Eins", sid: "s" + i })); return unpackWeek(packWeek({ tag: TAG, monday: "2026-12-28", blocks: [b] })); };
let server, d, datei, gesagt, langsam;
const tag = (i) => d.weeks[0].blocks[0].days[i];
const tippen = (i, feld) => { const w = klon(d.weeks[0]); Object.assign(w.blocks[0].days[i], feld); d = { ...d, weeks: [w] }; datei.plane(TAG, w); };
/** Le serveur : les jours 0 à 3 sont dans le mois clos, 4 à 6 non. */
const schreiben = async (t, w) => {
  if (langsam) await new Promise((r) => setTimeout(r, langsam));
  for (let i = 0; i < 4; i++) if (!gleich(w.blocks[0].days[i], server.blocks[0].days[i])) throw Object.assign(new Error("Monat abgeschlossen: keine Änderung mehr möglich. Die Woche wurde nicht übernommen."), { code: "monat_geschlossen" });
  server = klon(planZusammenfuehren(server, w, server).ergebnis);
};
beforeEach(() => {
  vi.useFakeTimers(); server = start(); d = { weeks: [start()] }; gesagt = []; langsam = 0;
  datei = schreibFile({ schreiben, aufFehler: (e, k, w) => gesagt.push(planAbgelehnt(e) ? abgelehntZurueck({ tag: k, abgelehnt: w, gespeichert: klon(server), datei, setData: (f) => { d = f(d); } }) : "") });
});
afterEach(() => { vi.useRealTimers(); });

describe("Wochenplan : une saisie refusée", () => {
  it("revient à la valeur enregistrée, avec la case nommée ; la saisie suivante, permise, passe", async () => {
    tippen(1, { tp: "Tor Neun" }); await vi.advanceTimersByTimeAsync(1000);
    expect(tag(1).tp).toBe("Tor Eins"); expect(gesagt).toEqual(["Wieder wie gespeichert: Halle, Di, Treffpunkt: „Tor Eins“ statt „Tor Neun“."]);
    tippen(5, { tp: "Tor Zwei" }); await vi.advanceTimersByTimeAsync(1000);
    expect(gesagt).toHaveLength(1); expect(server.blocks[0].days[5].tp).toBe("Tor Zwei"); expect(tag(5).tp).toBe("Tor Zwei");
  });
  it("une saisie permise faite PENDANT l'envoi refusé reste, et part seule", async () => {
    langsam = 2000; tippen(1, { tp: "Tor Neun" }); await vi.advanceTimersByTimeAsync(600); tippen(5, { tp: "Tor Zwei" }); await vi.advanceTimersByTimeAsync(8000);
    expect(gesagt).toHaveLength(1); expect(server.blocks[0].days[5].tp).toBe("Tor Zwei"); expect(server.blocks[0].days[1].tp).toBe("Tor Eins");
    expect(tag(1).tp).toBe("Tor Eins"); expect(tag(5).tp).toBe("Tor Zwei");
  });
  it("une valeur vidée, puis refusée, revient", async () => {
    tippen(2, { uhrzeit: "" }); await vi.advanceTimersByTimeAsync(1000);
    expect(tag(2).uhrzeit).toBe("07:00-15:00"); expect(gesagt[0]).toContain("Mi, Uhrzeit: „07:00-15:00“ statt leer");
  });
  it("une croix refusée se dit en mots", async () => {
    tippen(2, { re: "X" }); await vi.advanceTimersByTimeAsync(1000); expect(gesagt[0]).toContain("Mi, RE: nicht gesetzt statt gesetzt");
  });
  it("sans semaine lue du serveur, rien ne bouge", () => {
    const vor = d; expect(abgelehntZurueck({ tag: TAG, abgelehnt: start(), gespeichert: null, datei, setData: (f) => { d = f(d); } })).toBe(""); expect(d).toBe(vor);
  });
  it("ce qui est un refus, et ce qui n'en est pas un", () => {
    expect(["Keine Berechtigung: Rolle", "permission denied for table x", "monat_geschlossen"].map((m) => planAbgelehnt(new Error(m)))).toEqual([true, true, true]);
    expect([new TypeError("Failed to fetch"), Object.assign(new Error("Service Unavailable"), { status: 503 }), new Error("Daten wurden zwischenzeitlich geändert.")].map(planAbgelehnt)).toEqual([false, false, false]);
  });
});
