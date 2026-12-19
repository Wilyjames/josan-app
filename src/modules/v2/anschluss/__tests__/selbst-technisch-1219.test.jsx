// ============================================================
//  REVUE SELBST du delta R2 (19.12.2026, COORD 09:17Z) — aucun id ni code brut dans le TEXTE rendu des écrans V2 réels.
//   ① echt.js : ressource SANS anzeige (UUID absent des Stammdaten) → « eine Person » (Wochenplan, Doppelbelegung), jamais l'UUID ;
//   ② funktionR2 : code hors catalogue → « eine Funktion » (poste du Wochenplan, « Team … » du verdict), jamais le code brut ;
//      le funktionsLabel commun n'est PAS changé (il sert hors V2) ;
//   ③ EchtAnsicht.jsx : la Kennung seulement en data-v2-kennung, jamais en texte ;
//   ④ mz/modell.js : profil inconnu → « ein Profil » sous echte AN ; AUS : le code comme avant (à l'octet) ;
//   ⑤ l'heure du volet Experte est celle de l'AFFICHAGE → « angezeigt TT.MM.JJJJ, hh:mm », pas « Stand ».
//  Contre-épreuve : sur l'arbre SANS le correctif (699a76064b + prod), ① ② ③ ④ ⑤ ROUGES. Données INVENTÉES. UTC et Europe/Berlin.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
// surveillant de paie : les trois modules de paie remplacés par nom, jamais lus (consigne COORD2)
vi.mock("../../../../lib/lohnKontoProfile.js", () => ({ kontoProfile: () => [], istLohnRecht: () => false }));
vi.mock("../../../../lib/lohnEntscheide1111.js", () => ({ LOHN_ENTSCHEIDE_SCHALTER: "lohn:entscheide_1111", lohnEntscheidAn: () => false, lohnEntscheidSetzen: () => {}, lohnEntscheideQuelle: () => {} }));
vi.mock("../../../lohn/lohnGruppeQuelle.js", () => ({ lohnGruppeQuelleSetzen: () => {} }));
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { funktionsLabel } from "../../../../lib/funktionen.js";
import { V2_ECHTE_DATEN } from "../schalter.js";
import { appStandMelden, _appStandLeeren } from "../appStand.js";
import { echterPlan, echteVerdikte, echteDoppelbelegungen } from "../echt.js";
import { EchtWochenplan } from "../EchtAnsicht.jsx";
import { mzModell, kopieVerdikte, KOPIE_JETZT } from "../../ansicht/mz/modell.js";
import { rechnungStand } from "../../ansicht/lage/planPosten1219.js";
import { echtStand, PERSONEN } from "./_echtWelt.js";
import { alsProfil, rechteLeeren } from "./_rechte.js";

const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
const FREMD = "7e7e7e7e-0000-4000-8000-0000000000f1";   // une personne planifiée, absente des Stammdaten (aucune anzeige)
const CODE = "777";                                     // une fonction hors catalogue
const ROH = new RegExp(`(^|[^\\d])${CODE}([^\\d]|$)`);
const WURZEL = path.resolve(__dirname, "../../../../..");
const karte = (k) => schalterLeserSetzen(() => k);
const AN = { [V2_ECHTE_DATEN]: "an" };
const text = (html) => html.replace(/<[^>]*>/g, " ").replace(/&[a-z#0-9]+;/gi, " ");

/** La semaine inventée + un Kasten « Fremd » (FREMD, aussi à Nord lundi soir → Doppelbelegung) et un poste au code 777. */
function stand() {
  const s = echtStand();
  const w = s.weeks[0];
  const nord = w.blocks[0];
  nord.pers[0].perDay[0] = { gemeldet: "MA-F", maId: FREMD, funktion: "SIPO" };   // FREMD à Nord lundi 22–6
  const days = Array.from({ length: 7 }, () => ({})); const titles = Array(7).fill("");
  days[0] = { uhrzeit: "22:00-06:00" }; titles[0] = "Fremd";
  days[4] = { uhrzeit: "07:00-15:00" }; titles[4] = "Fremd";
  w.blocks.push({ titles, days, soll: [{ funktion: CODE, anzahl: 1 }, { funktion: "SIPO", anzahl: 1 }], pers: [
    { perDay: Array.from({ length: 7 }, (_, i) => (i === 4 ? { gemeldet: "MA-F", maId: FREMD, funktion: CODE } : {})) },
    { perDay: Array.from({ length: 7 }, (_, i) => (i === 0 ? { gemeldet: "MA-F", maId: FREMD, funktion: "SIPO" } : i === 4 ? { gemeldet: PERSONEN[4][0], maId: PERSONEN[4][1], funktion: "SIPO" } : {})) },
  ] });
  s.verf[FREMD] = { "2026-12-14": "ja", "2026-12-15": "ja", "2026-12-16": "ja", "2026-12-17": "ja", "2026-12-18": "ja" };
  return s;
}

beforeEach(() => { _appStandLeeren(); alsProfil("einsatzleiter"); });
afterEach(() => { schalterLeserSetzen(null); _appStandLeeren(); rechteLeeren(); });

describe("① ressource sans anzeige → « eine Person », jamais l'UUID", () => {
  it("Wochenplan : le poste tenu par FREMD", () => {
    karte(AN);
    const p = echterPlan(stand());
    const wer = p.zeilen.flatMap((z) => z.posten.map((x) => x.wer)).filter(Boolean);
    expect(wer.some((x) => UUID.test(x))).toBe(false);
    expect(wer).toContain("eine Person");
  });
  it("Doppelbelegung : la personne doublement planifiée", () => {
    karte(AN);
    const d = echteDoppelbelegungen(stand());
    const f = d.faelle.find((x) => x.ressourceId === FREMD);
    expect(f, JSON.stringify(d.faelle.map((x) => x.person))).toBeTruthy();
    expect(f.person).toBe("eine Person");
    expect(d.faelle.some((x) => UUID.test(x.person))).toBe(false);
  });
});

describe("② code hors catalogue → « eine Funktion », jamais le code brut", () => {
  it("le catalogue ne connaît pas 777 ; le funktionsLabel commun est inchangé (hors V2)", () => {
    expect(funktionsLabel(CODE)).toBe(CODE);
  });
  it("Wochenplan : le poste 777 et l'équipe du verdict", () => {
    karte(AN);
    const p = echterPlan(stand());
    const z = p.zeilen.find((x) => x.baustelle === "Fremd" && x.posten.some((y) => y.funktion === CODE));
    expect(z, p.zeilen.map((x) => `${x.baustelle} ${x.posten.map((y) => y.funktion)}`).join(" | ")).toBeTruthy();
    expect(z.verdikt && z.verdikt.team).toMatch(/eine Funktion/);
    expect(ROH.test(z.verdikt.team)).toBe(false);
    for (const v of echteVerdikte(stand())) expect(ROH.test(v.team), v.team).toBe(false);
  });
});

describe("① ② ③ le texte rendu du Wochenplan réel", () => {
  it("aucun UUID, aucun code brut, aucune Kennung en texte ; « eine Person » et « eine Funktion » visibles", () => {
    karte(AN);
    appStandMelden(stand(), { an: () => true });
    const html = r(h(EchtWochenplan));
    const t = text(html);
    expect(t).not.toMatch(UUID);
    expect(ROH.test(t)).toBe(false);
    expect(t).not.toMatch(/v2·[0-9a-f]{4}/);
    expect(t).toMatch(/eine Funktion · eine Person/);
  });
  it("③ source : la Kennung du verdict ouvert n'est plus un enfant texte (data-v2-kennung seul)", () => {
    const src = fs.readFileSync(path.join(WURZEL, "src/modules/v2/anschluss/EchtAnsicht.jsx"), "utf8");
    expect(src).toMatch(/<span className="v2e-id" data-v2-kennung=\{z\.verdikt\.id\} \/>/);
    expect(src).not.toMatch(/\{z\.verdikt\.kurz\}/);
  });
});

describe("④ Mein Zwilling : profil inconnu", () => {
  const M = () => mzModell({ profile: ["xq_unbekannt"], verdikte: kopieVerdikte(), jetzt: KOPIE_JETZT, heute: "2026-12-14" });
  it("echte AN → « ein Profil », jamais le code", () => {
    karte(AN);
    const m = M();
    expect(JSON.stringify(m)).not.toMatch(/xq_unbekannt"?[^,]*name|"name":"xq_unbekannt"/);
    for (const p of m.profile) expect(p.name).not.toBe("xq_unbekannt");
    expect(m.profile.map((p) => p.name)).toEqual(["ein Profil"]);
    if (m.leer) expect(m.leer.umfang).not.toMatch(/xq_unbekannt/);
  });
  it("AUS → comme avant (le code, à l'octet)", () => {
    karte({});
    const m = M();
    expect(m.profile.map((p) => p.name)).toEqual(["xq_unbekannt"]);
  });
});

describe("⑤ l'heure d'affichage du volet Experte", () => {
  it("« angezeigt TT.MM.JJJJ, hh:mm » (Berlin), jamais « Stand »", () => {
    const MIN = Math.floor(Date.UTC(2026, 11, 19, 7, 40) / 60000);
    expect(rechnungStand(MIN)).toBe("angezeigt 19.12.2026, 08:40");
    expect(rechnungStand(null)).toBe("angezeigt: nicht gelesen");
    expect(rechnungStand(MIN)).not.toMatch(/Stand/);
  });
});

describe("contre-épreuve du détecteur", () => {
  it("UUID et code brut détectés dans un texte fautif, pas dans le texte juste", () => {
    expect(UUID.test(`SIPO · ${FREMD}`)).toBe(true);
    expect(ROH.test(`Team ${CODE} + 100 SI`)).toBe(true);
    expect(ROH.test("Team eine Funktion + 100 SI · 17.12.2026")).toBe(false);
  });
});
