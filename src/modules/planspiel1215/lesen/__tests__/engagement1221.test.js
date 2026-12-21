// ============================================================
//  PLANSPIEL · KONZEPT-ENTSCHEIDUNG P1 — lesen/engagement1221.js (concept V2 ch. 1.1, 5, 6). Lecteur pur, données INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { lesenEngagement1221, engagementsAus, distinkteStunden, gliederAus, arbeitsstand, warumBaum, datumDe, ENGAGEMENT_SCHALTER } from "../engagement1221.js";

const HEUTE = "2026-12-16";
const posten = (o) => ({ id: o.id || Math.random().toString(36), iso: "2026-12-17", baustelle: "Probestrecke Nord", block: 0, von: "22:00", bis: "06:00", stunden: 8, funktion: "SAKRA", besetzt: true, bestaetigt: true, ...o });

describe("ch. 6.7 · heures distinctes (exemples du concept)", () => {
  it("deux signalements du même logement sur les mêmes 8 h → 8 h", () => {
    const r = distinkteStunden([{ posten: 1, von: 0, bis: 480, ursache: "logement" }, { posten: 1, von: 0, bis: 480, ursache: "logement" }]);
    expect(r.stunden).toBe(8); expect(r.jeUrsache).toEqual({ logement: 8 });
  });
  it("deux causes sur tout le poste → 8 h distinctes, 8 h + 8 h par service", () => {
    const r = distinkteStunden([{ posten: 1, von: 0, bis: 480, ursache: "logement" }, { posten: 1, von: 0, bis: 480, ursache: "material" }]);
    expect(r.stunden).toBe(8); expect(r.jeUrsache).toEqual({ logement: 8, material: 8 }); expect(r.ueberschneidung).toBe(8);
  });
  it("logement 22–2 h, matériel 0–6 h → 4 + 6 − 2 = 8 h", () => {
    const r = distinkteStunden([{ posten: 1, von: 22 * 60, bis: 26 * 60, ursache: "logement" }, { posten: 1, von: 24 * 60, bis: 30 * 60, ursache: "material" }]);
    expect(r.stunden).toBe(8); expect(r.jeUrsache).toEqual({ logement: 4, material: 6 }); expect(r.ueberschneidung).toBe(2);
  });
  it("deux postes aux mêmes heures restent deux contributions", () => {
    expect(distinkteStunden([{ posten: 1, von: 0, bis: 480, ursache: "x" }, { posten: 2, von: 0, bis: 480, ursache: "x" }]).stunden).toBe(16);
  });
});

describe("ch. 1.1 · engagement de service : l'équipe entière, jamais un pourcentage de postes", () => {
  it("3 postes sur 4 pourvus → Team verhindert, sans « % »", () => {
    const E = engagementsAus([posten({ id: "a" }), posten({ id: "b" }), posten({ id: "c" }), posten({ id: "d", besetzt: false, bestaetigt: false, funktion: "Sipo" })], { heute: HEUTE });
    expect(E).toHaveLength(1);
    const e = E[0];
    expect(e.team.art).toBe("verhindert");
    expect(e.satz).toBe("3 von 4 Funktionen besetzt: das Team kann den Dienst so nicht leisten. Es zählt das ganze Team.");
    expect(JSON.stringify(e)).not.toMatch(/\d\s?%/);
    expect(e.plage).toBe("22:00–06:00"); expect(e.datum).toBe("17.12.2026");
    expect(e.bedroht.direkt).toBe(8); expect(e.bedroht.erweitert).toBe(32);
  });
  it("tout pourvu, une confirmation manque → wackelt ; tout confirmé → bereit", () => {
    expect(engagementsAus([posten({}), posten({ bestaetigt: false })])[0].team.art).toBe("wackelt");
    expect(engagementsAus([posten({}), posten({})])[0].team.art).toBe("bereit");
  });
  it("deux causes dans l'équipe : une seule levée ne rend rien (équipe indivisible)", () => {
    const e = engagementsAus([posten({ besetzt: false, bestaetigt: false }), posten({ bestaetigt: false })])[0];
    expect(e.bedroht.ursachen.map((u) => u.art).sort()).toEqual(["unbesetzt", "unbestaetigt"]);
    expect(e.bedroht.nachEiner).toBe(0); expect(e.bedroht.nachAllen).toBe(16);
    expect(e.bedrohtSatz).toMatch(/^16 Std\. bedroht · 2 Ursachen · 0 Std\. zurück/);
  });
  it("groupé par Baustelle × Tag × Block", () => {
    const E = engagementsAus([posten({}), posten({ block: 1 }), posten({ iso: "2026-12-18" }), posten({ baustelle: "Probestrecke Süd" })]);
    expect(E).toHaveLength(4);
  });
});

describe("ch. 5.2 · Warum? et ch. 5.5 · trois états de travail", () => {
  it("Warum? : conditions geprüft / offen / unbekannt avec la fonction qui la lève", () => {
    const e = engagementsAus([posten({ besetzt: false, bestaetigt: false, funktion: "Sipo" }), posten({ fahrer: true })], { heute: HEUTE })[0];
    const k = Object.fromEntries(e.warum.map((z) => [z.knoten, z]));
    expect(k.Funktionen.zustand).toBe("offen"); expect(k.Funktionen.text).toBe("Nicht besetzt: Sipo");
    expect(k["Fahrer und Fahrzeug"].zustand).toBe("geprüft");
    expect(k.Unterkunft).toEqual({ knoten: "Unterkunft", zustand: "unbekannt", text: "Im Wochenplan nicht erfasst. Prüft die Unterkunft.", wer: "Unterkunft" });
    expect(k["Durchführung und Nachweis"].zustand).toBe("unbekannt");
  });
  it("après le jour : Durchführung et Nachweis lus", () => {
    const z = warumBaum({ baustelle: "X", iso: "2026-12-14", vorbei: true, posten: [{ funktion: "SAKRA", besetzt: true, bestaetigt: true, durchgefuehrt: true, ln: true }] });
    expect(z.find((x) => x.knoten === "Nachweis (LN)").zustand).toBe("geprüft");
  });
  it("trois états, un seul actif (Real par défaut)", () => {
    const a = arbeitsstand();
    expect(a.alle.map((x) => [x.wort, x.aktiv])).toEqual([["Real", true], ["Probe auf Kopie", false], ["Entscheidung zum Umsetzen", false]]);
  });
});

describe("ch. 6 · les 7 maillons mesurés", () => {
  const S = [
    { id: "1", iso: "2026-12-14", stunden: 8, stufen: { 2: true, 3: true, 4: true, 5: true, 6: false } },
    { id: "2", iso: "2026-12-15", stunden: 8, stufen: { 2: true, 3: true, 4: false, 5: false, 6: false } },
    { id: "3", iso: "2026-12-18", stunden: 8, stufen: { 2: true, 3: false, 4: false, 5: false, 6: false } },
  ];
  it("aucun « nicht gemessen » quand les Schichten existent ; dénominateur = maillon d'avant", () => {
    const G = gliederAus({ kette: { glieder: [{ nr: 1, gemessen: true, wirksam: 24 }, { nr: 2, gemessen: true, wirksam: 24 }] }, schichten: S, gelesen: { durch: true, ln: true, ist: true }, heute: HEUTE });
    expect(G).toHaveLength(7);
    expect(JSON.stringify(G)).not.toMatch(/nicht gemessen/);
    const g3 = G[2]; expect(g3.art).toBe("gezaehlt"); expect(g3.wert).toBe(16); expect(g3.nenner).toBe(24); expect(g3.offen).toBe(8); expect(g3.farbe).toBe("gelb"); expect(g3.frist).toBe("18.12.2026");
    const g4 = G[3]; expect(g4.wert).toBe(8); expect(g4.nenner).toBe(16); expect(g4.ueberfaellig).toBe(8); expect(g4.farbe).toBe("rot");
    expect(g4.satz).toMatch(/^Durchgeführt: 8 Std\. · 50 % von 16 Std\. \(Bestätigt\) · 8 Std\. überfällig · zuständig: Einsatzleitung/);
    expect(G[5].name).toBe("Freigegeben"); expect(G[5].wert).toBe(0);
  });
  it("la semaine à venir : « noch nicht fällig » (jaune), pas gris", () => {
    const G = gliederAus({ schichten: [{ iso: "2026-12-21", stunden: 8, stufen: { 2: true, 3: true } }], gelesen: { durch: true }, heute: HEUTE });
    expect(G[3].art).toBe("wartet"); expect(G[3].farbe).toBe("gelb"); expect(G[3].frist).toBe("22.12.2026");
  });
  it("source non lue → unbekannt, avec zuständig ; sans Schicht → ohne Gegenstand", () => {
    const G = gliederAus({ schichten: S, gelesen: {}, heute: HEUTE });
    expect(G[4].art).toBe("unbekannt"); expect(G[4].satz).toMatch(/Zuständig: LN-Büro/);
    expect(gliederAus({ schichten: [], heute: HEUTE })[2].art).toBe("ohne");
  });
  it("lecteur : clé littérale, null sans quellen, dates TT.MM.JJJJ", () => {
    expect(ENGAGEMENT_SCHALTER).toBe("planspiel:konzept_engagement_1221");
    expect(lesenEngagement1221(null, { heute: HEUTE })).toBe(null);
    const r = lesenEngagement1221({ schichten: [posten({})], ketteSchichten: S, gelesen: { durch: true }, kw: "KW 51" }, { profil: "chefin", heute: HEUTE });
    expect(r.zaehlung).toEqual({ bereit: 1, wackelt: 0, verhindert: 0 });
    expect(r.messbar.satz).toMatch(/^16 Std\. von 24 Std\. des Plans sind schon fällig/);
    expect(datumDe("2026-01-05")).toBe("05.01.2026");
  });
});
