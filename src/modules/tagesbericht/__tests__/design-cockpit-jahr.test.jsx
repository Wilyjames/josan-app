// DESIGN TB.2 — retour propriétaire m37e (Cockpit Team : « seule NOV visible »), sous la clé `tagesbericht:design`.
//   ① Clé AUS (absente, « aus », autre valeur) : TeamCockpit lit von–bis et rend les octets d'hier (une colonne NOV).
//   ② Clé AN, période d'UN mois : la lecture part du 1er janvier ; les matrices montrent les mois depuis le premier mois
//      saisi dans l'équipe jusqu'au mois choisi (AUG, SEP, OKT, NOV, comme le classeur) ; tuiles et cartes restent sur NOV.
//   ③ Clé AN, période KW ou Jahr, ou mois de janvier : la lecture et le rendu d'hier (au libellé « Aufgabeneinträge » près,
//      design 7 n° 9).
//   ④ R3 du k97p M3 lot 5 : clé AN, un mois — TEAM GESAMT de CHAQUE colonne (mois de l'année, puis Erfasst / Soll /
//      Offen, Gesamt / Einsatztage) = la somme des lignes AFFICHÉES (les personnes du mois choisi), quand une personne
//      part en cours d'année et qu'une autre arrive ; serveur simulé comme tagesbericht_team (personnes, fonctions et
//      jours qui touchent von–bis).
//   ⑤ NIT-A du même k97p : clé AN, une personne avec un trou entre deux fonctions — la liste « offene Tage » donne
//      autant de dates que la tuile (les jours de ses fonctions seulement).
//   ⑥ Clé AUS, même monde : la lecture von–bis et les octets de la base 57d2c55c10 (empreintes sha256 prises là).
//   MONDE INVENTÉ : prénoms fictifs, aucune donnée réelle.
import { describe, it, expect, vi, afterEach } from "vitest";
import { createHash } from "node:crypto";

const H = vi.hoisted(() => ({ team: null, aufrufe: [] }));
vi.mock("../hooks.js", () => ({
  useTeam: (von, bis) => { H.aufrufe.push([von, bis]); return { team: typeof H.team === "function" ? H.team(von, bis) : H.team, laedt: false, fehler: null }; },
}));

import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import TeamCockpit, { cockpitDaten, TeamCockpitAnsicht } from "../components/TeamCockpit.jsx";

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
    // M8 design3c : NOV n'est plus répété — c'est l'en-tête de groupe (1re rangée) d'Erfasst / Soll / Offen / Quote
    //  (resp. Gesamt / Ø / Einsatztage), même calcul sur les mêmes bornes ; AUG–OKT restent des colonnes
    for (const art of ["tage", "stunden"]) expect(matrixKopf(h, art).filter((x) => /^(Jan|Feb|Mär|Apr|Mai|Jun|Jul|Aug|Sep|Okt|Nov|Dez)/.test(x))).toEqual(["Nov", "Aug", "Sep", "Okt"]);
    expect(h).toContain("01.11.2026 – 30.11.2026");
    // Lena (partie fin septembre) n'est pas dans le mois : ni carte ni ligne
    expect(h).not.toContain("lena@example.test");
    expect(h).toContain("mia@example.test");
    expect(h).not.toMatch(/<select/);
  });

  const ohneQuoteWaerme = (h) => {
    const [vor, rest] = h.split('data-matrix="tage"');
    if (rest === undefined) return h;
    const i = rest.indexOf("</table>");
    return vor + 'data-matrix="tage"' + rest.slice(0, i).replace(/<button type="button" class="tb-matrix-zelle tb-heat-\d"/g, '<button type="button" class="tb-matrix-zelle"') + rest.slice(i);
  };
  it("③ clé AN, KW / Jahr / janvier : la lecture et le rendu d'hier", () => {
    H.team = TEAM;
    for (const p of [{ von: "2026-11-23", bis: "2026-11-29" }, { von: "2026-01-01", bis: "2026-12-31" }, { von: "2026-01-01", bis: "2026-01-31" }]) {
      karte(MODUL);
      const hier = cockpit(p);
      karte({ ...MODUL, "tagesbericht:design": "an" });
      const jetzt = cockpit(p);
      expect(H.aufrufe.every(([v, b]) => v === p.von && b === p.bis)).toBe(true);
      // design 7 (n° 9) : sous la clé, le libellé « Aufgabeneinträge » (« Aufgabe », pas « Thema »)
      expect(jetzt).toContain("Aufgabeneinträge");
      // M8 design3c : sous la clé, la mise en page neuve (aucune chaleur, ni par personne ni TEAM GESAMT, n° 10) ;
      // les colonnes de somme de chaque ligne gardent les chiffres d'hier, au caractère près
      expect(jetzt).toContain('class="tb-cp"');
      expect(jetzt).not.toMatch(/tb-heat-\d/);
      for (const [art, n] of [["tage", 4], ["stunden", 3]]) {
        const za = matrixZeilen(hier, art), zn = matrixZeilen(jetzt, art);
        expect(Object.keys(zn).sort()).toEqual(Object.keys(za).sort());
        for (const id of Object.keys(za)) expect([art, id, zn[id].slice(-n)]).toEqual([art, id, za[id].slice(-n)]);
      }
      expect(ohneQuoteWaerme(hier)).toContain("tb-matrix-zelle");
    }
  });
});

// ---------- ④ ⑤ ⑥ : une année où l'on part et où l'on arrive ----------
// Anna : janvier–mars puis partie ; Ben : toute l'année ; Clara : arrive en mai ; Dora : janvier–mars, puis dès le 15.06
// (un trou avril–mi-juin). Les jours sont saisis jusqu'au 24.06 ; Ben saute les vendredis (chiffres distincts).
const ANNEE = {
  standard: { von: "09:00", bis: "17:00" },
  personen: [
    { profil_id: "p-anna", email: "anna@example.test", person: null, funktionen: [funk("2026-01-05", "2026-03-31")], tage: werktage("2026-01-05", "2026-03-31").map(tag) },
    { profil_id: "p-ben", email: "ben@example.test", person: null, funktionen: [funk("2026-01-05")], tage: werktage("2026-01-05", "2026-06-24").filter((d) => new Date(d + "T12:00:00Z").getUTCDay() !== 5).map(tag) },
    { profil_id: "p-clara", email: "clara@example.test", person: null, funktionen: [funk("2026-05-04")], tage: werktage("2026-05-04", "2026-06-24").map(tag) },
    { profil_id: "p-dora", email: "dora@example.test", person: null, funktionen: [funk("2026-01-05", "2026-03-31"), funk("2026-06-15")], tage: [...werktage("2026-01-05", "2026-03-31"), ...werktage("2026-06-15", "2026-06-17")].map(tag) },
  ],
};
// le serveur (tagesbericht_team) : les personnes qui ont une fonction ou un jour dans von–bis, leurs fonctions qui touchent
//  von–bis, leurs jours de von–bis
const ueberlappt = (f, von, bis) => (!f.gueltig_ab || f.gueltig_ab <= bis) && (!f.gueltig_bis || f.gueltig_bis >= von);
const server = (von, bis) => ({
  standard: ANNEE.standard,
  personen: ANNEE.personen.map((p) => ({ ...p, funktionen: p.funktionen.filter((f) => ueberlappt(f, von, bis)), tage: p.tage.filter((t) => t.datum >= von && t.datum <= bis) }))
    .filter((p) => p.funktionen.length || p.tage.length),
});
// empreintes sha256 prises sur la base 57d2c55c10 (avant le correctif R3 / NIT-A) : Cockpit juin, Cockpit décembre, liste « offene Tage » de juin, Cockpit novembre du monde ①
const EMPREINTES_AUS = [
  "eb6fff19047bcfe6de1f31873ed9b81260bb30ddb00e97220a0336e8d694a9b9",
  "f7ba70c6dc50ac758e109c0a664debbb214bfe87c385b57496e817ac2e2eb052",
  "3a5192adff14095f71e1d180580adaa81223503b9b4179d326c37d7a2cdf5da4",
  "40893fbf050b2bf9726e4e70bbdc06cef85ff322fd5286fd23fbe1f0b48942a9",
];
const JUN = { von: "2026-06-01", bis: "2026-06-30", heute: "2026-06-25" };
const DEZ = { von: "2026-12-01", bis: "2026-12-31", heute: "2026-12-18" };
const ansicht = (p) => { H.aufrufe = []; return renderToStaticMarkup(<TeamCockpit von={p.von} bis={p.bis} heute={p.heute} />); };
// M8 design3c : une case de mois dit « 14/18 » (erfasst / Soll) sous la clé — le chiffre compté est le premier
const zahl = (x) => { const t = String(x).replace(/<[^>]+>/g, "").split("/")[0].trim(); return t === "—" ? 0 : Number(t.replace(/\./g, "").replace(",", ".")); };
/** Les lignes d'une matrice : { person → [textes des cases] }. */
const matrixZeilen = (h, art) => {
  const a = h.indexOf(`data-matrix="${art}"`);
  const tabelle = h.slice(a, h.indexOf("</table>", a));
  const out = {};
  for (const tr of tabelle.split("<tr").slice(1)) {
    const p = /data-person="([^"]+)"/.exec(tr);
    if (!p) continue;
    out[p[1]] = (tr.match(/<td[^>]*>[\s\S]*?<\/td>/g) || []).map((x) => x.replace(/<[^>]+>/g, "").trim());
  }
  return out;
};

describe("Design · Cockpit Team, R3 et NIT-A du k97p M3 (lot 5)", () => {
  it.each([["juin", JUN], ["décembre", DEZ]])("④ clé AN, %s : TEAM GESAMT = somme des lignes affichées, chaque colonne", (_n, p) => {
    H.team = server;
    karte({ ...MODUL, "tagesbericht:design": "an" });
    const h = ansicht(p);
    expect(H.aufrufe.every(([v, b]) => v === "2026-01-01" && b === p.bis)).toBe(true);
    // Anna (partie fin mars) n'est pas une ligne ; Dora, Ben, Clara le sont
    expect(h).not.toContain("anna@example.test");
    for (const art of ["tage", "stunden"]) {
      const z = matrixZeilen(h, art);
      expect(Object.keys(z).sort()).toEqual(["TEAM", "p-ben", "p-clara", "p-dora"]);
      const spalten = z.TEAM.length;   // M8 design3c : la tête a deux rangées (groupe du mois), on compte les cases
      expect(spalten).toBeGreaterThan(4);
      // Quote et Ø Std./Tag ne s'additionnent pas : toutes les autres colonnes, oui
      const ohne = art === "tage" ? [spalten - 1] : [spalten - 2];
      for (let i = 0; i < spalten; i += 1) {
        if (ohne.includes(i)) continue;
        const summe = ["p-ben", "p-clara", "p-dora"].reduce((s, id) => s + zahl(z[id][i]), 0);
        expect([art, i, zahl(z.TEAM[i])]).toEqual([art, i, summe]);
      }
    }
  });

  it("④ clé AN, juin : la colonne du mois et les tuiles = la clé AUS", () => {
    H.team = server;
    karte(MODUL);
    const aus = ansicht(JUN);
    karte({ ...MODUL, "tagesbericht:design": "an" });
    const an = ansicht(JUN);
    // M8 design3c : la colonne JUN (= la période) n'est plus répétée ; ses chiffres sont ceux des colonnes de somme,
    //  identiques à la clé AUS ; la colonne JUN d'hier = « Erfasst » (resp. « Gesamt ») d'aujourd'hui
    for (const [art, n] of [["tage", 4], ["stunden", 3]]) {
      const za = matrixZeilen(aus, art), zn = matrixZeilen(an, art);
      for (const id of Object.keys(za)) {
        expect(zn[id].slice(-n)).toEqual(za[id].slice(-n));
        expect(zahl(za[id][za[id].length - n - 1])).toBe(zahl(zn[id][zn[id].length - n]));
      }
    }
    // les tuiles : les mêmes valeurs (l'unité « Std. » / « % » à part sous la clé)
    const kacheln = (h) => Object.fromEntries([...h.matchAll(/data-kachel="([^"]+)"[^>]*>([\s\S]*?)<\/button>/g)].map(([, k, inner]) => {
      const w = /class="tb-kachel-wert">([\s\S]*?)<\/span>/.exec(inner) || /class="tb-cp-wert">([\s\S]*?<\/span>)<\/span>/.exec(inner);
      return [k, w[1].replace(/<[^>]+>/g, "").replace(/\s+/g, "")];
    }));
    expect(Object.keys(kacheln(an)).length).toBe(10);
    expect(kacheln(an)).toEqual(kacheln(aus));
  });

  it("⑤ clé AN, trou entre deux fonctions : la liste « offene Tage » compte comme la tuile", () => {
    const d = cockpitDaten({ team: server("2026-01-01", JUN.bis), von: JUN.von, bis: JUN.bis, heute: JUN.heute, matrixVon: "2026-01-01" });
    const dora = d.personen.find((x) => x.profil_id === "p-dora");
    expect(dora.daten.offen.length).toBe(dora.k.offen);
    expect(dora.daten.offen.every((x) => x >= "2026-06-15")).toBe(true);
    for (const x of d.personen) expect([x.profil_id, x.daten.offen.length]).toEqual([x.profil_id, x.k.offen]);
    const h = renderToStaticMarkup(<TeamCockpitAnsicht daten={d} filter="offen" />);
    const liste = /data-person="p-dora"[\s\S]*?data-tage="([^"]*)"/.exec(h.slice(h.indexOf('data-filter="offen"')));
    expect(liste[1].split(",").length).toBe(dora.k.offen);
  });

  it.each([
    ["absente", MODUL],
    ["« aus »", { ...MODUL, "tagesbericht:design": "aus" }],
  ])("⑥ clé AUS (%s), même monde : la lecture von–bis et les octets de la base", (_n, k) => {
    H.team = server;
    karte(k);
    const sha = (x) => createHash("sha256").update(x).digest("hex");
    const jun = ansicht(JUN);
    expect(H.aufrufe.every(([v, b]) => v === JUN.von && b === JUN.bis)).toBe(true);
    const dez = ansicht(DEZ);
    expect(H.aufrufe.every(([v, b]) => v === DEZ.von && b === DEZ.bis)).toBe(true);
    const offen = renderToStaticMarkup(<TeamCockpitAnsicht daten={cockpitDaten({ team: server(JUN.von, JUN.bis), von: JUN.von, bis: JUN.bis, heute: JUN.heute })} filter="offen" />);
    // le monde de ①–③ (Lena hors du mois mais rendue par le double) : la clé AUS ne filtre personne
    H.team = TEAM;
    const nov = cockpit();
    expect([sha(jun), sha(dez), sha(offen), sha(nov)]).toEqual(EMPREINTES_AUS);
  });
});
