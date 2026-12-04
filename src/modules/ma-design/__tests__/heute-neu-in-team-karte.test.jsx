// ============================================================
//  08.11.2026 · MA-DESIGN (A 10:24Z) — la carte « Neu in Team » comme dk-heute.png :
//  ① « gestern » la veille (jour de Berlin), l'heure aujourd'hui, la date courte avant (mutant tué : uhr() seule → « 19:45 ») ;
//  ② la Baustelle par son code seul : « MA-14 · BS-014 », jamais « · Nordring · Gleis 3 » (mutant tué : m.wo brut) ;
//  ③ l'avatar dit la personne (« 2 », « 14 ») ou « D » pour la Disposition (mutant tué : lettres A/D/B par type).
// ============================================================
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { NeuInTeamKarte } from "../MaHeute.jsx";
import { neuZeit, neuAvatar } from "../neuInTeamAnzeige.js";
// « neu » se dit au jour LOCAL de l'appareil, à Berlin. Le fuseau est épinglé AU CHARGEMENT, comme les autres bancs datés (M13, 04.12 : rouge en UTC, vert à Berlin).
process.env.TZ = "Europe/Berlin";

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
  it("①b changement d'heure (C 11:06Z) : jour calendaire local, jamais −86 400 000 ms", () => {
    // Lun. 30.03.2026 00:30 : la veille (dim. 29.03) n'a duré que 23 h ; −24 h tombe le sam. 28.03 à 23:30 → l'ancienne
    // arithmétique disait « 29.03. » au lieu de « gestern ».
    expect(neuZeit(new Date(2026, 2, 29, 10, 0).toISOString(), new Date(2026, 2, 30, 0, 30))).toBe("gestern");
    expect(neuZeit(new Date(2026, 2, 28, 23, 50).toISOString(), new Date(2026, 2, 30, 0, 30))).toBe("28.03.");
    // Lun. 26.10.2026 23:30 : dim. 25.10 (25 h) 00:10 → « gestern ».
    expect(neuZeit(new Date(2026, 9, 25, 0, 10).toISOString(), new Date(2026, 9, 26, 23, 30))).toBe("gestern");
    // aujourd'hui = jour LOCAL : 00:20 local le 09.11 est le 08.11 en UTC — c'est quand même aujourd'hui.
    expect(neuZeit(new Date(2026, 10, 9, 0, 20).toISOString(), new Date(2026, 10, 9, 6, 40))).toBe("00:20");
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
  it("④ H1 (C 11:21Z) : au bureau, les messages gardent la marge de la carte (avatar à --sp-4 du bord, pas à 0)", () => {
    const css = readFileSync(new URL("../../../styles/ma-app.js", import.meta.url), "utf8");
    expect(css).toContain('.maapp [data-anker="heute.neu-in-team"]>.mx-msgs>.mx-msg{padding:var(--sp-2) var(--sp-4)}');
    expect(css).not.toContain('>.mx-msgs>.mx-msg{padding:var(--sp-2) 0}');
  });
});
