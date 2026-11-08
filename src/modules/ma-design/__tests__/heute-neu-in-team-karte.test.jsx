// ============================================================
//  08.11.2026 · MA-DESIGN (A 10:24Z) — la carte « Neu in Team » comme dk-heute.png :
//  ① « gestern » la veille (jour de Berlin), l'heure aujourd'hui, la date courte avant (mutant tué : uhr() seule → « 19:45 ») ;
//  ② la Baustelle par son code seul : « MA-14 · BS-014 », jamais « · Nordring · Gleis 3 » (mutant tué : m.wo brut) ;
//  ③ l'avatar dit la personne (« 2 », « 14 ») ou « D » pour la Disposition (mutant tué : lettres A/D/B par type).
// ============================================================
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { NeuInTeamKarte } from "../MaHeute.jsx";
import { neuZeit, neuAvatar } from "../neuInTeamAnzeige.js";

const jetzt = new Date("2026-11-09T05:40:00Z");   // Mo. 06:40 Berlin
const eintraege = [
  { id: "a", art: "abteilung", wer: "MA-2", wo: "Einsatzleitung", text: "Sperrpause ab 07:20 bestätigt.", ts: "2026-11-09T05:31:00Z" },
  { id: "d", art: "dispo", wer: "Disposition", wo: "", text: "Bitte bis morgen 12:00 …", ts: "2026-11-08T18:45:00Z" },
  { id: "b", art: "baustelle", wer: "MA-14", wo: "BS-014 · Nordring · Gleis 3", text: "Ich bringe die zweite Warnleuchten-Kiste mit.", ts: "2026-11-08T18:20:00Z" },
];

describe("Heute · la carte « Neu in Team » (dk-heute.png)", () => {
  it("① 06:31 aujourd'hui, « gestern » la veille, la date avant", () => {
    expect(neuZeit(eintraege[0].ts, jetzt)).toBe("06:31");
    expect(neuZeit(eintraege[1].ts, jetzt)).toBe("gestern");
    expect(neuZeit("2026-11-07T23:30:00Z", jetzt)).toBe("gestern");   // 00:30 Berlin le 08 = la veille (jour de Berlin, pas UTC)
    expect(neuZeit("2026-11-06T10:00:00Z", jetzt)).toBe("06.11.");
  });
  it("② et ③ : « MA-14 · BS-014 », avatars 2 / D / 14", () => {
    const h = renderToStaticMarkup(<NeuInTeamKarte eintraege={eintraege} ungelesen={3} jetzt={jetzt} />);
    expect(h).toContain("MA-14 · BS-014<");
    expect(h).not.toContain("Nordring");
    expect(h).toContain("MA-2 · Einsatzleitung");
    expect(h).toContain(">gestern<");
    expect(h).not.toContain("19:45");
    expect(eintraege.map(neuAvatar)).toEqual(["2", "D", "14"]);
  });
});
