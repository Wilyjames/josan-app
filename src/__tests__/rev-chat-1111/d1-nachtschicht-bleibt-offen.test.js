// rev-chat-1111 · D1 (audit mod-chat, HAUTE) — une Schicht de nuit 22:00–06:00 du mardi : à 00:30
// le mercredi, le fil passait « archiviert » et l'équipe, encore en poste, ne pouvait plus écrire.
// TRANCHÉ : le fil reste ouvert jusqu'à la fin du jour où la Schicht FINIT (le lendemain pour une
// nuit) — maSchichten, maBaustellen, wochenFaeden et la porte d'écriture (konvArchiviert) ensemble.
// Une Schicht de jour ferme comme avant.
import { describe, it, expect } from "vitest";
import { maSchichten, maBaustellen, wochenFaeden, konvArchiviert, schichtEndeTag, schichtKonvId } from "../../modules/chat/logic.js";

function woche(uhrzeit, tag = 1) {
  const days = Array.from({ length: 7 }, (_, d) => (d === tag ? { uhrzeit, kunde: "DB Netz" } : {}));
  const titles = Array.from({ length: 7 }, (_, d) => (d === tag ? "Bahnhof Ost" : ""));
  const pers = [{ perDay: Array.from({ length: 7 }, (_, j) => (j === tag ? { gemeldet: "Eva Probe", funktion: "SAK" } : {})) }];
  return { weeks: [{ tag: "13.07-19.07.26", monday: "2026-07-13", blocks: [{ titles, days, pers }] }] };
}
const mi = new Date(2026, 6, 15), do_ = new Date(2026, 6, 16);   // mardi = 14.07

describe("D1 · Nachtschicht — le fil reste ouvert jusqu'à la fin réelle du jour de fin", () => {
  it("schichtEndeTag : nuit → lendemain ; jour → même jour ; heure illisible → même jour", () => {
    const di = new Date(2026, 6, 14);
    expect(schichtEndeTag(di, "22:00-06:00").getDate()).toBe(15);
    expect(schichtEndeTag(di, "22:00 – 06:00").getDate()).toBe(15);
    expect(schichtEndeTag(di, "06:00-16:00")).toBe(di);
    expect(schichtEndeTag(di, "")).toBe(di);
    expect(schichtEndeTag(null, "22:00-06:00")).toBe(null);
  });
  it("maSchichten / maBaustellen : nuit du mardi ouverte le mercredi, archivée le jeudi", () => {
    const d = woche("22:00-06:00");
    expect(maSchichten(d, "Eva Probe", mi)[0].archiviert).toBe(false);
    expect(maBaustellen(d, "Eva Probe", mi)[0].archiviert).toBe(false);
    expect(maSchichten(d, "Eva Probe", do_)[0].archiviert).toBe(true);
    expect(maBaustellen(d, "Eva Probe", do_)[0].archiviert).toBe(true);
  });
  it("une Schicht de jour ferme comme avant (le lendemain = archivée)", () => {
    const d = woche("06:00-16:00");
    expect(maSchichten(d, "Eva Probe", mi)[0].archiviert).toBe(true);
    expect(maBaustellen(d, "Eva Probe", mi)[0].archiviert).toBe(true);
  });
  it("wochenFaeden (côté Dispo) : une nuit du dimanche reste ouverte le lundi suivant", () => {
    const w = woche("22:00-06:00", 6).weeks[0];
    expect(wochenFaeden(w, new Date(2026, 6, 20))[0].archiviert).toBe(false);
    expect(wochenFaeden(w, new Date(2026, 6, 21))[0].archiviert).toBe(true);
    expect(wochenFaeden(woche("06:00-16:00", 6).weeks[0], new Date(2026, 6, 20))[0].archiviert).toBe(true);
  });
  it("konvArchiviert : inchangé sans option ; la porte d'écriture (nachtGnade) laisse le lendemain", () => {
    const s = schichtKonvId("13.07-19.07.26", 0, 1);
    expect(konvArchiviert(s, mi)).toBe(true);
    expect(konvArchiviert(s, mi, { nachtGnade: true })).toBe(false);
    expect(konvArchiviert(s, do_, { nachtGnade: true })).toBe(true);
    expect(konvArchiviert("konv-serveur-uuid", mi, { nachtGnade: true })).toBe(null);
  });
});
