// ============================================================
//  GF-08 · K23.17 (train 41, C1a, M2.a2-durch, 14.11.2026) — la Kachel Einsatzleitung compte les
//  Schichten PRÉVUES de la semaine (base « geplant », n°190), plus « 0 Schichten » à côté de
//  « nicht bestätigt: 36 ». Sous read_from["gf:kachel_nicht_gemessen"] = "an" seulement ; AUS =
//  `computeWeek(week).schichten`, comme aujourd'hui. Source : fix/cockpit-k23-kachel-luecke
//  @2892a16e9c (banc cockpit-k23-gf-teamkoordination, K23.17), réécrit sur le gel 39.
//  Monde inventé, préfixe « TEST-COCKPIT » ; aucun nom réel.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { computeWeek, emptyBlock, setBestaetigungsTor, BESTAETIGUNG_PFLICHT_AB } from "../../../lib/woche.js";
import { einsatzKachelSchichten } from "../components/GfCockpit.jsx";

const P = "TEST-COCKPIT";
const PERDAY = () => Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" }));
const woche = () => {
  const b = emptyBlock();
  b.titles[3] = `${P} Baustelle C`; b.titles[4] = `${P} Baustelle C`;
  b.days[3] = { ...b.days[3], uhrzeit: "07:00-15:00", status: "" };
  b.days[4] = { ...b.days[4], uhrzeit: "07:00-15:00", status: "" };
  b.pers = [{ perDay: PERDAY() }, { perDay: PERDAY() }];
  b.pers[0].perDay[3] = { funktion: "100 SI", gemeldet: `${P}-MA-1`, abgerechnet: "", auto: "" };
  b.pers[1].perDay[4] = { funktion: "100 SI", gemeldet: `${P}-MA-2`, abgerechnet: "", auto: "" };
  return { tag: "26.10-01.11.26", monday: new Date(2026, 9, 26).toISOString(), blocks: [b] };
};
const mitTor = (fn) => {
  setBestaetigungsTor({ conf: {}, conf2: {}, ab: BESTAETIGUNG_PFLICHT_AB });
  try { return fn(); } finally { setBestaetigungsTor(null); }
};

describe("GF-08 · K23.17 — la Kachel Einsatzleitung compte le prévu", () => {
  it("deux Schichten prévues, non confirmées : einsatzKachelSchichten dit 2", () => {
    expect(mitTor(() => einsatzKachelSchichten(woche()))).toBe(2);
  });

  it("le compte d'aujourd'hui (base « was zählt ») dit 0 pour la même semaine : c'est le défaut corrigé", () => {
    expect(mitTor(() => computeWeek(woche()).schichten)).toBe(0);
  });

  it("le prévu n'est lu que sous « an » ; AUS garde computeWeek(week).schichten", () => {
    const src = readFileSync("src/modules/koordination/components/GfCockpit.jsx", "utf8");
    const zeile = src.split("\n").find((l) => l.includes("einsatz: kachelNichtGemessenAn() ?"));
    expect(zeile, "la ligne einsatz du Zahlen-Cockpit").toBeTruthy();
    const [an, aus] = zeile.split(" : { schichten: week ? computeWeek(week).schichten : 0");
    expect(an).toContain("einsatzKachelSchichten(week)");
    expect(aus, "AUS : la ligne d'avant, telle quelle").toContain(", unbestaetigt: ub.badge || 0 }");
  });
});
