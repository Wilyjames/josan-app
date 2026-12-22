// K-R40 (compte 3, 19.12.2026) — banc R40-R43 (+ R06, R07) du lot « dates communes + logement personne × nuit ».
//  À lancer sous le surveillant de paie, TZ=UTC puis TZ=Europe/Berlin.
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, statSync, mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { teamZeitraum, tageVonBis } from "../teamZeitraum.js";
import { naechteJePerson } from "../naechteJePerson.js";
import { teamUnterkunftPruefen, NACHT_PREIS_ENTSCHIEDEN, NACHT_PREIS_ALARM_AB, TEAM_UNTERKUNFT } from "../index.js";
import { BUERO, nennen, EINE_PERSON } from "../namen.js";
import { gemeinsameTage, naechteDecken } from "../../l0/regeln.js";

const BUERO_AKT = { drole: "teamleiter" };
const MA_X = { drole: "mitarbeiter", maId: "x" };
const team = [{ id: "x", name: "Xaver Probe" }, { id: "y", name: "Yvonne Probe" }];
const frei = (map) => ({ antraege: [], abwesenheitAm: (_q, ma, iso) => !(map[ma.id] || []).includes(iso) ? { typ: "geheim-motiv" } : null });
const tief = (o) => { if (o && typeof o === "object") { Object.freeze(o); Object.values(o).forEach(tief); } return o; };
const alle = (r) => JSON.stringify(r);

describe("R40 · jours dispersés", () => {
  it("X libre lundi seulement, Y mardi seulement → 2 jours-personnes, aucune équipe complète, 0 von 16 Std.", () => {
    const r = teamZeitraum({ team, von: "2026-12-14", bis: "2026-12-15", ...frei({ x: ["2026-12-14"], y: ["2026-12-15"] }), eingeplant: {}, akteur: BUERO_AKT });
    expect(r.zustand).toBe("keine_loesung");
    expect(r.personentage).toBe(2);
    expect(r.fenster).toEqual([]);
    expect(r.stundenBereit).toBe(0); expect(r.stundenGefragt).toBe(16);
    expect(r.texte).toContain("0 von 16 Std. bereit.");
    // même mesure que L0 (gemeinsameTage)
    const l0 = gemeinsameTage({ tage: ["2026-12-14", "2026-12-15"], personen: 2, frei: { x: ["2026-12-14"], y: ["2026-12-15"] } });
    expect([l0.personentage, l0.stundenBereit, l0.machbar]).toEqual([r.personentage, r.stundenBereit, false]);
    // conflit nommé par le vrai nom (bureau), jamais un motif
    expect(r.texte).toContain("Mo 14.12.2026: Yvonne Probe: Abwesend");
    expect(alle(r)).not.toMatch(/geheim-motiv/);
  });
  it("hors bureau : « eine Person » ; Mitarbeiter : « Du » et lui seul", () => {
    const f = frei({ x: ["2026-12-14"], y: ["2026-12-15"] });
    const anon = teamZeitraum({ team, von: "2026-12-14", bis: "2026-12-15", ...f, eingeplant: {}, akteur: null });
    expect(anon.texte).toContain("Mo 14.12.2026: eine Person: Abwesend");
    expect(alle(anon)).not.toMatch(/Probe|"x"|"y"/);
    const ma = teamZeitraum({ team, von: "2026-12-14", bis: "2026-12-15", ...f, eingeplant: {}, akteur: MA_X });
    expect(ma.personen).toBe(1);
    expect(ma.texte).toContain("Di 15.12.2026: Du: Abwesend");
    expect(alle(ma)).not.toMatch(/Probe/);
  });
});

describe("R41 · lundi commun, projet limité au mardi", () => {
  it("lundi possible avant restriction ; mardi sans solution ; le plan ne change pas", () => {
    const eingeplant = tief({ x: [], y: [] });
    const f = frei({ x: ["2026-12-14"], y: ["2026-12-14"] });
    const a = teamZeitraum({ team, von: "2026-12-14", bis: "2026-12-15", ...f, eingeplant, akteur: BUERO_AKT });
    expect(a.zustand).toBe("moeglich");
    expect(a.fenster.map((x) => x.von)).toEqual(["2026-12-14"]);
    expect(a.stundenBereit).toBe(16);
    const b = teamZeitraum({ team, von: "2026-12-14", bis: "2026-12-15", ...f, eingeplant, projektTage: ["2026-12-15"], akteur: BUERO_AKT });
    expect(b.zustand).toBe("keine_loesung"); expect(b.stundenBereit).toBe(0);
    expect(b.tage[0].ersterMangel).toBe("außerhalb des Projektzeitraums");
    expect(eingeplant).toEqual({ x: [], y: [] });   // entrée gelée : aucune écriture
  });
  it("jours déjà tenus au plan = conflit « schon eingeplant » ; plusieurs jours indissociables = consécutifs", () => {
    const f = frei({ x: ["2026-12-14", "2026-12-15", "2026-12-17", "2026-12-18"], y: ["2026-12-14", "2026-12-15", "2026-12-17", "2026-12-18"] });
    const r = teamZeitraum({ team, von: "2026-12-14", bis: "2026-12-18", tageNoetig: 2, ...f, eingeplant: { x: ["2026-12-15"] }, akteur: BUERO_AKT });
    expect(r.fenster.map((x) => [x.von, x.bis])).toEqual([["2026-12-17", "2026-12-18"]]);
    expect(r.texte).toContain("Di 15.12.2026: Xaver Probe: schon eingeplant");
    expect(r.stundenGefragt).toBe(32);
  });
  it("absences non lues → « nicht gelesen », jamais un jour libre", () => {
    const r = teamZeitraum({ team, von: "2026-12-14", bis: "2026-12-15", antraege: null, abwesenheitAm: () => false, eingeplant: null, akteur: BUERO_AKT });
    expect(r.zustand).toBe("nicht gelesen"); expect(r.fenster).toEqual([]);
    expect(r.stundenBereit).toBe(null); expect(r.personentage).toBe(null);   // jamais 0 quand la source n'est pas lue
    expect(r.tage.every((t) => t.frei === null)).toBe(true);
    expect(r.texte).toContain("Personentage frei: nicht gelesen.");
    expect(r.texte).toContain("Std. bereit: nicht gelesen (16 Std. angefragt).");
    expect(r.texte.some((t) => /(^|\D)0 (Personentage|von)/.test(t))).toBe(false);
    expect(r.tage.every((t) => t.konflikte.every((k) => k.was === "nicht gelesen"))).toBe(true);
    expect(r.texte).toContain("Wochenplan nicht gelesen — schon eingeplante Tage nicht geprüft.");
  });
});

describe("R42 · nuits par personne", () => {
  const haus = (bel) => [{ id: "h1", name: "Haus A", baustelle: "B1", betten: ["B1", "B2"], belegungen: bel }];
  it("une personne, 5 nuits, une Belegung d'une nuit → 1 sur 5, 4 offen", () => {
    const r = naechteJePerson({ team: [team[0]], anreise: "2026-12-14", abreise: "2026-12-19", baustelle: "B1", akteur: BUERO_AKT,
      unterkuenfte: haus([{ id: "b1", maId: "x", von: "2026-12-14", bis: "2026-12-14", bett: "B1" }]) });
    expect([r.soll, r.nachgewiesen, r.offen]).toEqual([5, 1, 4]);
    expect(r.personen[0].offeneLaeufe).toEqual(["15.12.2026–18.12.2026"]);
    expect(r.texte).toContain("Xaver Probe: 4 von 5 Nächten offen (15.12.2026–18.12.2026)");
    const l0 = naechteDecken({ anreise: "2026-12-14", abreise: "2026-12-19", personen: 1 }, [{ id: "b1", anreise: "2026-12-14", abreise: "2026-12-15", betten: 1, belegt: ["x"] }]);
    expect(l0.namentlich).toBe(r.nachgewiesen);
  });
  it("un séjour qui se termine à l'arrivée ne contribue rien", () => {
    const r = naechteJePerson({ team: [team[0]], anreise: "2026-12-14", abreise: "2026-12-19", akteur: BUERO_AKT,
      unterkuenfte: haus([{ id: "b0", maId: "x", von: "2026-12-10", bis: "2026-12-13", bett: "B1" }]) });
    expect(r.nachgewiesen).toBe(0); expect(r.offen).toBe(5);
  });
  it("R06 : 4 personnes × 5 nuits, une nuitée prouvée → 20, 1, 19", () => {
    const vier = [0, 1, 2, 3].map((i) => ({ id: `p${i}`, name: `P${i}` }));
    const r = naechteJePerson({ team: vier, anreise: "2026-12-14", abreise: "2026-12-19", akteur: BUERO_AKT,
      unterkuenfte: [{ id: "h", betten: [], belegungen: [{ id: "a", maId: "p0", von: "2026-12-16", bis: "2026-12-16", bett: "1" }] }] });
    expect([r.soll, r.nachgewiesen, r.offen]).toEqual([20, 1, 19]);
  });
  it("Unterkünfte non lues → « nicht gelesen », jamais 0 ni fehlt", () => {
    const r = naechteJePerson({ team, anreise: "2026-12-14", abreise: "2026-12-16", unterkuenfte: null, akteur: BUERO_AKT });
    expect(r.zustand).toBe("nicht gelesen");
    expect(r.personen.flatMap((p) => p.zellen).every((z) => z.stand === "nicht gelesen")).toBe(true);
    expect(r.texte[0]).toBe("Unterkünfte nicht gelesen — 4 Personennächte nicht geprüft.");
    expect([r.nachgewiesen, r.offen, r.doppelt]).toEqual([null, null, null]);   // jamais 0 ni « offen = soll » sans lecture
    expect(r.personen.every((p) => p.nachgewiesen === null && p.offen === null && p.fehlt === null && p.nichtGelesen === 2)).toBe(true);
    const mitPreis = naechteJePerson({ team, anreise: "2026-12-14", abreise: "2026-12-16", unterkuenfte: null, nachtPreis: 55, akteur: BUERO_AKT });
    expect(mitPreis.kosten.offen).toBe(null);
  });
  it("Belegung sans lit nommé → nachgewiesen, lit « Bett nicht gelesen »", () => {
    const r = naechteJePerson({ team: [team[0]], naechte: ["2026-12-14"], akteur: BUERO_AKT, unterkuenfte: haus([{ id: "b", maId: "x", von: "2026-12-14", bis: "2026-12-14" }]) });
    expect(r.personen[0].zellen[0]).toEqual({ iso: "2026-12-14", stand: "nachgewiesen", bett: "Bett nicht gelesen" });
  });
});

describe("R43 · lit double, annulation, chambre sans nom", () => {
  it("deux occupants même lit même nuit → aucun prouvé ; annulation exclue ; capacité ≠ preuve", () => {
    const u = [{ id: "h1", name: "Haus A", betten: ["B1", "B2", "B3"], belegungen: [
      { id: "1", maId: "x", von: "2026-12-14", bis: "2026-12-14", bett: "B1" },
      { id: "2", maId: "y", von: "2026-12-14", bis: "2026-12-14", bett: "B1" },
      { id: "3", maId: "y", von: "2026-12-14", bis: "2026-12-14", bett: "B2", status: "storniert" },
      { id: "4", von: "2026-12-14", bis: "2026-12-14", baustelle: "B1" },   // réservation sans nom
    ] }];
    const r = naechteJePerson({ team, naechte: ["2026-12-14"], unterkuenfte: tief(u), akteur: BUERO_AKT });
    expect(r.nachgewiesen).toBe(0); expect(r.doppelt).toBe(2); expect(r.storniert).toBe(1);
    expect(r.kapazitaet[0]).toEqual({ iso: "2026-12-14", freieBetten: 0, ohneNamen: 1 });
    expect(r.texte).toContain("2 Personennächte doppelt eingetragen — nichts davon gilt als nachgewiesen.");
    expect(r.texte).toContain("1 stornierte Belegungen nicht gezählt.");
    expect(r.texte).toContain("Freie Kapazität ohne Belegung auf den Namen: 1 Bettnächte — kein Nachweis.");
  });
  it("même personne dans deux maisons la même nuit → doppelt", () => {
    const u = [{ id: "h1", betten: ["B1"], belegungen: [{ id: "1", maId: "x", von: "2026-12-14", bis: "2026-12-14", bett: "B1" }] },
      { id: "h2", betten: ["B1"], belegungen: [{ id: "2", maId: "x", von: "2026-12-14", bis: "2026-12-14", bett: "B1" }] }];
    const r = naechteJePerson({ team: [team[0]], naechte: ["2026-12-14"], unterkuenfte: u, akteur: BUERO_AKT });
    expect(r.personen[0].zellen[0]).toMatchObject({ stand: "doppelt", warum: "zwei Häuser" });
  });
  it("aucun nom de maison ni id rendu ; hors bureau « eine Person »", () => {
    const u = [{ id: "h-uuid-1", name: "Haus Musterstadt", betten: ["B1"], belegungen: [] }];
    const r = naechteJePerson({ team, naechte: ["2026-12-14"], unterkuenfte: u, akteur: null });
    expect(alle(r)).not.toMatch(/Musterstadt|h-uuid-1|Probe/);
    expect(r.personen.map((p) => p.wer)).toEqual([EINE_PERSON, EINE_PERSON]);
  });
});

describe("prix de la nuit : décision D3 (55 € « simuliert », alerte à 70 €, R19)", () => {
  // La décision change (null → 55) : ce n'est pas un affaiblissement du banc.
  const un = (extra = {}) => ({ team: [team[0]], anreise: "2026-12-01", abreise: "2027-03-01", unterkuenfte: [], akteur: BUERO_AKT, ...extra });
  it("sans prix passé à naechteJePerson → « nicht gemessen » ; aucun € inventé", () => {
    const r = naechteJePerson({ team: [team[0]], naechte: ["2026-12-14"], unterkuenfte: [], akteur: BUERO_AKT });
    expect(r.kosten).toEqual({ gemessen: false, text: "Preis je Nacht: nicht gemessen" });
    expect(alle(r)).not.toMatch(/€/);
  });
  it("la décision : 55 € ; l'alerte = 55 + 15 (R19) = 70", () => {
    expect(NACHT_PREIS_ENTSCHIEDEN).toBe(55);
    expect(NACHT_PREIS_ALARM_AB).toBe(NACHT_PREIS_ENTSCHIEDEN + 15);
    expect(NACHT_PREIS_ALARM_AB).toBe(70);
  });
  it("R07 : 90 nuits × 55 € = 4 950 € (l'ancien banc, à 50 €, donnait 4 500 €)", () => {
    const r = naechteJePerson(un({ nachtPreis: 55 }));
    expect(r.soll).toBe(90); expect(r.kosten.gesamt).toBe(4950); expect(r.kosten.offen).toBe(4950);
    const p = teamUnterkunftPruefen(un(), { an: () => true }).unterkunft;
    expect(p.soll).toBe(90); expect(p.kosten.jeNacht).toBe(55); expect(p.kosten.gesamt).toBe(4950); expect(p.kosten.gesamt).not.toBe(4500);
  });
  it("la porte : 55 € affiché « simuliert »", () => {
    const p = teamUnterkunftPruefen(un(), { an: () => true }).unterkunft;
    expect(p.kosten).toMatchObject({ gemessen: true, jeNacht: 55, alarm: false, text: "Preis je Nacht: 55 € (simuliert)" });
    expect(p.texte).toContain("Preis je Nacht: 55 € (simuliert).");
    expect(p.texte.some((t) => /Kosten offen \(simuliert\): 4950 € bei 55 € je Nacht/.test(t))).toBe(true);
    expect(p.texte).not.toContain("Preis je Nacht: nicht gemessen");
  });
  it("alerte à 70 €/nuit et pas à 69", () => {
    const ab = (x) => teamUnterkunftPruefen(un({ nachtPreis: x }), { an: () => true }).unterkunft;
    expect(ab(69).kosten.alarm).toBe(false);
    expect(ab(69.99).kosten.alarm).toBe(false);
    expect(ab(70).kosten.alarm).toBe(true);
    expect(ab(80).kosten.alarm).toBe(true);
    expect(ab(55).kosten.alarm).toBe(false);
    expect(ab(70).texte).toContain("Achtung: ab 70 € je Nacht ist eine neue Freigabe nötig.");
    expect(ab(69).texte.some((t) => /Achtung/.test(t))).toBe(false);
    expect(ab(70).kosten.jeNacht).toBe(55);   // le prix affiché reste la décision, jamais celui de l'appelant
  });
  it("rien lu / aucune entrée → aucun montant inventé (gesamt et offen = null)", () => {
    const nl = teamUnterkunftPruefen({ ...un(), unterkuenfte: null }, { an: () => true }).unterkunft;
    expect(nl.zustand).toBe("nicht gelesen"); expect(nl.kosten.gesamt).toBe(null); expect(nl.kosten.offen).toBe(null);
    const ke = teamUnterkunftPruefen({ team: [team[0]], unterkuenfte: [], akteur: BUERO_AKT }, { an: () => true }).unterkunft;
    expect(ke.zustand).toBe("keine_eingabe"); expect(ke.kosten.gesamt).toBe(null);
  });
  it("keine_eingabe avec Unterkünfte lues ([]) → kosten.offen null, aucun « 0 € » affiché", () => {
    const zwei = teamUnterkunftPruefen({ team, unterkuenfte: [], akteur: BUERO_AKT }, { an: () => true }).unterkunft;   // 2 personnes, sans dates
    const leer = teamUnterkunftPruefen({ team: [], anreise: "2026-12-14", abreise: "2026-12-16", unterkuenfte: [], akteur: BUERO_AKT }, { an: () => true }).unterkunft;   // dates, sans équipe
    for (const u of [zwei, leer]) {
      expect(u.zustand).toBe("keine_eingabe");
      expect(u.kosten.offen).toBe(null); expect(u.kosten.gesamt).toBe(null);
      expect(u.texte.some((t) => /0 €/.test(t))).toBe(false);
      expect(u.texte.some((t) => /Kosten offen/.test(t))).toBe(false);
    }
  });
  it("prix observé invalide (Infinity, « abc ») → pas d'alerte ; le prix affiché reste 55 « simuliert »", () => {
    for (const x of [Infinity, "abc"]) {
      const k = teamUnterkunftPruefen(un({ nachtPreis: x }), { an: () => true }).unterkunft.kosten;
      expect(k.alarm).toBe(false); expect(k.jeNacht).toBe(55); expect(k.text).toBe("Preis je Nacht: 55 € (simuliert)");
    }
  });
  it("aucun montant de paie, aucun mot Lohn à l'écran", () => {
    const p = teamUnterkunftPruefen(un({ nachtPreis: 70 }), { an: () => true }).unterkunft;
    expect(alle(p)).not.toMatch(/lohn|gehalt|gutschrift/i);
  });
  it("Unterkünfte non lues + prix : kosten.offen null, aucun « null € »", () => {
    const p = teamUnterkunftPruefen({ ...un(), unterkuenfte: null }, { an: () => true }).unterkunft;
    expect(p.kosten.offen).toBe(null);
    expect(p.texte.some((t) => /null/.test(t))).toBe(false);
  });
});

describe("minuit et changement d'heure (même résultat UTC et Berlin)", () => {
  it("passage à l'heure d'été 29.03.2026 et retour 25.10.2026 : jours et nuits sans trou ni doublon", () => {
    expect(tageVonBis("2026-03-28", "2026-03-30")).toEqual(["2026-03-28", "2026-03-29", "2026-03-30"]);
    expect(tageVonBis("2026-10-24", "2026-10-26")).toEqual(["2026-10-24", "2026-10-25", "2026-10-26"]);
    const r = naechteJePerson({ team: [team[0]], anreise: "2026-10-24", abreise: "2026-10-27", akteur: BUERO_AKT,
      unterkuenfte: [{ id: "h", betten: ["B1"], belegungen: [{ id: "1", maId: "x", von: "2026-10-25", bis: "2026-10-25", bett: "B1" }] }] });
    expect(r.naechte).toEqual(["2026-10-24", "2026-10-25", "2026-10-26"]);
    expect(r.personen[0].zellen.map((z) => z.stand)).toEqual(["fehlt", "nachgewiesen", "fehlt"]);
    const z = teamZeitraum({ team, von: "2026-03-28", bis: "2026-03-30", ...frei({ x: ["2026-03-29"], y: ["2026-03-29"] }), eingeplant: {}, akteur: BUERO_AKT });
    expect(z.fenster.map((f) => f.text)).toEqual(["So 29.03.2026"]);
  });
  it("fin d'année : 31.12 → 01.01", () => {
    expect(tageVonBis("2026-12-31", "2027-01-01")).toEqual(["2026-12-31", "2027-01-01"]);
  });
});

describe("clé AUS · règles", () => {
  it("clé AUS, ou echte_daten AUS → null, rien calculé", () => {
    expect(TEAM_UNTERKUNFT).toBe("concept:v2_team_unterkunft_1219");
    let appels = 0;
    const e = { team, von: "2026-12-14", bis: "2026-12-15", antraege: [], abwesenheitAm: () => { appels += 1; return false; } };
    expect(teamUnterkunftPruefen(e, { an: () => false })).toBe(null);
    expect(teamUnterkunftPruefen(e, { an: (k) => k === "concept:v2_team_unterkunft_1219" })).toBe(null);
    expect(teamUnterkunftPruefen(e, { an: (k) => k === "concept:v2_echte_daten_1217" })).toBe(null);
    expect(teamUnterkunftPruefen(e)).toBe(null);   // carte de l'app vide dans le banc
    expect(appels).toBe(0);
    expect(teamUnterkunftPruefen(e, { an: () => true }).zeitraum.zustand).toBe("moeglich");
    expect(appels).toBe(4);
  });
  it("BUERO = la liste de anschluss/namenSicht.js", () => {
    const s = readFileSync(new URL("../../anschluss/namenSicht.js", import.meta.url), "utf8");
    const m = /export const BUERO = Object\.freeze\(\[([^\]]+)\]\)/.exec(s);
    expect(m).toBeTruthy();
    expect(m[1].match(/"[^"]+"/g).map((x) => x.slice(1, -1))).toEqual([...BUERO]);
    expect(nennen({ id: "x", name: "" }, BUERO_AKT)).toBe(EINE_PERSON);
  });
  // AUS = octet identique : aucun fichier hors de ce dossier ne l'importe → le bundle ne le contient pas.
  const DOSSIER = "src/modules/v2/teamUnterkunft1219";
  // garde de paie testée sur le NOM avant toute lecture (même liste que lot_fini.py PAIE_NAME, en plus strict) :
  const PAIE = /lohn|AbwesenheitenView|vertretungQuelle|lohnPruefung|maLohnSicht|(^|\/)woche\.js$/i, AUSSER = /AbwesenheitenView\.jsx$|src\/lib\/woche\.js$/;
  const importeurs = (racine, motif) => {
    const out = [];
    const tour = (d) => { for (const n of readdirSync(d)) { const p = join(d, n), r = relative(process.cwd(), p);
      if (PAIE.test(r) || PAIE.test(n) || AUSSER.test(r) || r.startsWith(DOSSIER) || n === "node_modules" || n === "__tests__" || /^src\/__tests__(\/|$)/.test(r)) continue;   // C2 22.12 : un banc n'est pas un importeur de l'app (c2-echt-r-serie-1219 joue les vrais écrans V2)
      if (statSync(p).isDirectory()) tour(p); else if (/\.(jsx?|mjs)$/.test(n) && motif.test(readFileSync(p, "utf8"))) out.push(r); } };
    tour(racine); return out;
  };
  const MOTIF = /teamUnterkunft1219/;
  // K-TEAM-ECRAN (C3 19.12) : l'écran est le SEUL importeur admis — il a sa propre clé AUS (concept:v2_team_ecran_1219) et prouve
  // l'octet AUS du Wochenplan réel (ansicht/teamEcran1219/__tests__/team-ecran-1219.test.jsx). Liste exacte : tout autre importeur rougit.
  const ERLAUBT = ["src/modules/v2/ansicht/teamEcran1219/modell.js"];
  it("aucun importeur hors du dossier (src/), sauf l'écran nommé", () => {
    expect(importeurs("src", MOTIF)).toEqual(ERLAUBT);
  });
  it("contre-épreuve : le même parcours trouve un importeur planté, et un importeur réel d'un module voisin", () => {
    const d = mkdtempSync(join(tmpdir(), "k-r40-"));
    try {
      writeFileSync(join(d, "Plante.jsx"), 'import { teamUnterkunftPruefen } from "./modules/v2/teamUnterkunft1219/index.js";\n');
      expect(importeurs(d, MOTIF)).toHaveLength(1);
    } finally { rmSync(d, { recursive: true, force: true }); }
    expect(importeurs("src", /v2\/kern\/zeit\.js|kern\/zeit\.js/).length).toBeGreaterThan(0);
  });
  it("aucun lookbehind, aucune paie importée, pas de px", () => {
    for (const f of ["schalter.js", "namen.js", "teamZeitraum.js", "naechteJePerson.js", "index.js"]) {
      const s = readFileSync(join(DOSSIER, f), "utf8");
      expect(s).not.toMatch(/\(\?<[!=]/);
      expect(s).not.toMatch(/from\s+["'][^"']*lohn/i);
      expect(s).not.toMatch(/\d+px/);
    }
  });
});
