// DESIGN TB.2 — retour propriétaire m37e (Cockpit Team : « seule NOV visible »), sous la clé `tagesbericht:design`.
//   ① Clé AUS (absente, « aus », autre valeur) : TeamCockpit lit von–bis et rend les octets d'hier (une colonne NOV).
//   ② Clé AN, période d'UN mois : la lecture part du 1er janvier ; les matrices montrent les mois depuis le premier mois
//      saisi dans l'équipe jusqu'au mois choisi (AUG, SEP, OKT, NOV, comme le classeur) ; tuiles et cartes restent sur NOV.
//   ③ Clé AN, période KW ou Jahr, ou mois de janvier : la lecture et le rendu d'hier.
//   MONDE INVENTÉ : prénoms fictifs, aucune donnée réelle.
import { describe, it, expect, vi, afterEach } from "vitest";

const H = vi.hoisted(() => ({ team: null, aufrufe: [] }));
vi.mock("../hooks.js", () => ({
  useTeam: (von, bis) => { H.aufrufe.push([von, bis]); return { team: H.team, laedt: false, fehler: null }; },
}));

import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import TeamCockpit from "../components/TeamCockpit.jsx";

const MODUL = { "tagesbericht:modul": "an" };
const karte = (k) => schalterLeserSetzen(k === undefined ? null : () => k);
const plus = (iso, n) => new Date(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10) + n)).toISOString().slice(0, 10);
const werktage = (von, bis) => { const o = []; for (let d = von; d <= bis; d = plus(d, 1)) { const w = new Date(d + "T12:00:00Z").getUTCDay(); if (w >= 1 && w <= 5) o.push(d); } return o; };
const tag = (datum) => ({ datum, status: "buero", von: "09:00", bis: "17:00", nachgetragen: false, n_erledigt: 1, n_geplant: 1, n_ziel: 0 });
const funk = (ab, bis = null) => ({ funktion_id: "f-a", art: "haupt", gueltig_ab: ab, gueltig_bis: bis });
// le classeur repris commence le 10.08 ; Lena est partie fin septembre (absente de NOV)
const TEAM = {
  standard: { von: "09:00", bis: "17:00" },
  personen: [
    { profil_id: "p-mia", email: "mia@example.test", person: null, funktionen: [funk("2026-08-10")], tage: werktage("2026-08-10", "2026-11-24").map(tag) },
    { profil_id: "p-tom", email: "tom@example.test", person: null, funktionen: [funk("2026-09-01")], tage: werktage("2026-09-01", "2026-11-24").map(tag) },
    { profil_id: "p-lena", email: "lena@example.test", person: null, funktionen: [funk("2026-08-10", "2026-09-30")], tage: werktage("2026-08-10", "2026-09-30").map(tag) },
  ],
};
const NOV = { von: "2026-11-01", bis: "2026-11-30" };
const cockpit = (p = NOV) => { H.aufrufe = []; return renderToStaticMarkup(<TeamCockpit {...p} heute="2026-11-25" />); };
const matrixKopf = (h, art) => {
  const a = h.indexOf(`data-matrix="${art}"`);
  return (h.slice(a, h.indexOf("</thead>", a)).match(/<th[^>]*>([^<]*)<\/th>/g) || []).map((x) => x.replace(/<[^>]+>/g, ""));
};

afterEach(() => { karte(undefined); H.team = null; });

describe("Design · Cockpit Team, les mois de l'année (m37e)", () => {
  it.each([
    ["absente", MODUL],
    ["« aus »", { ...MODUL, "tagesbericht:design": "aus" }],
    ["autre valeur", { ...MODUL, "tagesbericht:design": "AN" }],
  ])("① clé AUS (%s) : la lecture von–bis et les octets d'hier", (_n, k) => {
    H.team = TEAM;
    karte(MODUL);
    const hier = cockpit();
    karte(k);
    const jetzt = cockpit();
    expect(H.aufrufe.every(([v, b]) => v === NOV.von && b === NOV.bis)).toBe(true);
    expect(jetzt).toBe(hier);
    expect(matrixKopf(jetzt, "tage").filter((x) => /^(Aug|Sep|Okt|Nov)/.test(x))).toEqual(["Nov"]);
  });

  it("② clé AN, un mois : lecture depuis le 1er janvier, colonnes AUG–NOV, tuiles et cartes sur NOV", () => {
    H.team = TEAM;
    karte({ ...MODUL, "tagesbericht:design": "an" });
    const h = cockpit();
    expect(H.aufrufe.every(([v, b]) => v === "2026-01-01" && b === NOV.bis)).toBe(true);
    for (const art of ["tage", "stunden"]) expect(matrixKopf(h, art).filter((x) => /^(Jan|Feb|Mär|Apr|Mai|Jun|Jul|Aug|Sep|Okt|Nov|Dez)/.test(x))).toEqual(["Aug", "Sep", "Okt", "Nov"]);
    expect(h).toContain("01.11.2026 – 30.11.2026");
    // Lena (partie fin septembre) n'est pas dans le mois : ni carte ni ligne
    expect(h).not.toContain("lena@example.test");
    expect(h).toContain("mia@example.test");
    expect(h).not.toMatch(/<select/);
  });

  it("③ clé AN, KW / Jahr / janvier : la lecture et le rendu d'hier", () => {
    H.team = TEAM;
    for (const p of [{ von: "2026-11-23", bis: "2026-11-29" }, { von: "2026-01-01", bis: "2026-12-31" }, { von: "2026-01-01", bis: "2026-01-31" }]) {
      karte(MODUL);
      const hier = cockpit(p);
      karte({ ...MODUL, "tagesbericht:design": "an" });
      const jetzt = cockpit(p);
      expect(H.aufrufe.every(([v, b]) => v === p.von && b === p.bis)).toBe(true);
      expect(jetzt).toBe(hier);
    }
  });
});
