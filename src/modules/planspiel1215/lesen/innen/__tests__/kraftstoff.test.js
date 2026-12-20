// PLANSPIEL-2 · 18.12.2026 — banc de l'intérieur Kraftstoff (lecteur pur, contrat ../_innen.js).
import { describe, it, expect } from "vitest";
import KATALOG from "../../ablaeufeV2_1216.gen.json";
import { lesenInnenKraftstoff, INNEN_SCHLUESSEL, ABLAUF_IDS, ANSICHTEN } from "../kraftstoff.js";
import { regelLeserTransitiv, regelLeserDirekt, regelPaie } from "../../../__tests__/planspiel-1215-garde/_regeln.js";
import fs from "node:fs";

const HEUTE = "2026-12-18";
const RECHTE = ["fuel", "msgs"];
const leitstand = () => ({
  anfragen: [
    { id: "a1", maId: "ma-1", name: "Erika Muster", startAdresse: "Musterweg 5, Flörsheim", status: "eingereicht", fahrzeugId: "fz-1", kmBerechnet: 120, betragVorschlag: 18,
      schichtInfo: { baustelle: "Kaiserslautern Hbf", datum: "2026-12-17" }, createdAt: "2026-12-17T06:00:00Z", transaktion: null, beleg: null },
    { id: "a2", maId: "ma-2", name: "Max Probe", status: "angenommen", betragFreigegeben: 24, schichtInfo: { baustelle: "Wörth", datum: "15.12.26" },
      createdAt: "2026-12-15T06:00:00Z", transaktion: { id: "t2" }, beleg: { status: "fehlt" } },
    { id: "a3", maId: "ma-1", status: "angenommen", schichtInfo: { baustelle: "Wörth", datum: "2026-12-22" }, transaktion: { id: "t3" }, beleg: null },
    { id: "a4", maId: "ma-3", status: "beleg_erhalten", schichtInfo: { datum: "2026-12-10" }, transaktion: { id: "t4" }, beleg: { status: "eingereicht", betrag: 30 } },
    { id: "a5", maId: "ma-3", status: "angenommen", rueckzahlungStatus: "offen", transaktion: { id: "t5" }, beleg: null },
    { id: "a6", maId: "ma-4", status: "angenommen", transaktion: { id: "t6" }, beleg: null },
  ],
  rueckzahlungen: [{ id: "r5", anfrageId: "a5", status: "offen", betrag: 12 }],
  belegverluste: [{ anfrageId: "a6" }],
  tankbelegPapierkorb: [{ id: "b9", deletedAt: "2026-12-16T10:00:00Z" }],
  lohnabzuege: [{ anfrageId: "a5", betrag: 777.77, monat: "LOHNGEHEIM" }],
  konten: { "ma-1": { saldo: 999.99 } },
  bewegungen: [{ maId: "ma-1", betrag: 555.55 }],
});
const fahrzeuge = [{ id: "fz-1", kennzeichen: "KL-JS 1", typ: "auto", status: "verfuegbar" }, { id: "fz-9", kennzeichen: "X" }];
const signale = [{ code: "kraftstoff_offen", anfrageId: "a1" }, { regel: "beleg_fehlt", anfrageId: "a2" }, { code: "kraftstoff_lohnabzug", anfrageId: "a5" }];
const voll = (o = {}) => lesenInnenKraftstoff({ leitstand: leitstand(), fahrzeuge, signale, baustellen: [{ id: "b-kl", name: "Kaiserslautern  Hbf" }, { id: "b-w", name: "wörth" }] }, { profil: "kraftstoff", heute: HEUTE, rechte: RECHTE, ...o });

describe("Intérieur Kraftstoff — droits", () => {
  it("sans droit : verweigert, aucun contenu", () => {
    for (const rechte of [null, undefined, [], ["material"], "fuel"]) {
      expect(lesenInnenKraftstoff({ leitstand: leitstand() }, { profil: "material", heute: HEUTE, rechte })).toEqual({ domaene: "kraftstoff", verweigert: true });
    }
  });
  it("clé AUS nommée, écran du domaine", () => {
    expect(INNEN_SCHLUESSEL).toBe("planspiel:innen_kraftstoff_1218");
    expect(ANSICHTEN).toEqual(["fuel"]);
  });
});

describe("Intérieur Kraftstoff — objets, états, liens", () => {
  const r = voll();
  const ob = (id) => r.objekte.find((o) => o.id === id);
  it("les Anfragen et leurs états", () => {
    expect(ob("anfrage:a1").zustand).toBe("eingereicht");
    expect(ob("anfrage:a2").zustandText).toBe("freigegeben");
    expect(ob("anfrage:a1").werte.km).toBe(120);
    expect(ob("anfrage:a1").werte.betragFreigegeben).toBe("nicht gelesen");
  });
  it("les Belege : fehlt, erwartet (Schicht à venir), eingereicht, verloren ; Rückzahlung ouverte = pas de chasse", () => {
    expect(ob("beleg:a2").zustand).toBe("fehlt");
    expect(ob("beleg:a3").zustand).toBe("erwartet");
    expect(ob("beleg:a4").zustand).toBe("eingereicht");
    expect(ob("beleg:a6").zustand).toBe("verloren");
    expect(ob("beleg:a5")).toBeUndefined();
    expect(ob("beleg:a1")).toBeUndefined();
  });
  it("Rückzahlung, Papierkorb, véhicule (univers Fuhrpark)", () => {
    expect(ob("rueckzahlung:r5").zustand).toBe("offen");
    expect(ob("papierkorb:b9").stand).toBe("2026-12-16T10:00:00Z");
    expect(ob("fahrzeug:fz-1").innen).toBe("fuhrpark");
    expect(ob("fahrzeug:fz-9")).toBeUndefined();
  });
  it("liens par ids : Mitarbeiter, Baustelle, Fahrzeug", () => {
    expect(r.links).toContainEqual({ von: "anfrage:a1", nach: "mitarbeiter:ma-1", art: "beantragt_von" });
    expect(r.links).toContainEqual({ von: "anfrage:a1", nach: "baustelle:b-kl", art: "fahrt_zu" });
    expect(r.links).toContainEqual({ von: "anfrage:a1", nach: "fahrzeug:fz-1", art: "mit_fahrzeug" });
    expect(r.links).toContainEqual({ von: "beleg:a2", nach: "anfrage:a2", art: "beleg_zu" });
    expect(r.links).toContainEqual({ von: "anfrage:a2", nach: "baustelle:b-w", art: "fahrt_zu" });
    expect(r.links.some((l) => l.von === "anfrage:a4" && l.art === "fahrt_zu")).toBe(false);
  });
  it("Stand : jour et KW (kw.js)", () => {
    expect(r.stand.heute).toBe("2026-12-18");
    expect(r.stand.kw).toBe("2026-W51");
  });
  it("tri stable et déterministe", () => {
    expect(JSON.stringify(voll())).toBe(JSON.stringify(r));
    const ids = r.objekte.map((o) => `${o.art}|${o.id}`);
    expect([...ids].sort()).toEqual(ids);
  });
});

describe("Intérieur Kraftstoff — Abläufe, Signale, gestes", () => {
  const r = voll();
  const ab = (id) => r.ablaeufe.find((a) => a.ablaufId === id);
  it("Abläufe du catalogue, en cours avec leurs objets ; sans objet lisible → nicht gelesen", () => {
    expect(ab("kraftstoff_ablauf_leitstand_entscheidung").objekte).toEqual(["anfrage:a1"]);
    expect(ab("kraftstoff_ablauf_leitstand_belegverfolgung").objekte).toEqual(["beleg:a2"]);
    expect(ab("kraftstoff_ablauf_leitstand_pruefung").laufend).toBe(1);
    expect(ab("kraftstoff_ablauf_rueckforderung").objekte).toEqual(["rueckzahlung:r5"]);
    expect(ab("kraftstoff_ablauf_lexoffice").laufend).toBe("nicht gelesen");
    const ids = new Set(KATALOG.ablaeufe.map((a) => a.id));
    for (const a of r.ablaeufe) expect(ids.has(a.ablaufId), a.ablaufId).toBe(true);
    expect(r.ablaeufe.length).toBe(ABLAUF_IDS.length);
  });
  it("aucun Ablauf ni geste de paie", () => {
    expect(r.ablaeufe.some((a) => /lohn/i.test(a.ablaufId))).toBe(false);
    expect(r.gesten.some((g) => /lohn/i.test(g.gesteId))).toBe(false);
  });
  it("signaux du domaine seulement (Lohnabzug exclu)", () => {
    const s = Object.fromEntries(r.signale.map((x) => [x.code, x]));
    expect(s.kraftstoff_offen.anzahl).toBe(1);
    expect(s.kraftstoff_offen.objekte).toEqual(["anfrage:a1"]);
    expect(s.beleg_fehlt.anzahl).toBe(1);
    expect(s.kraftstoff_lohnabzug).toBeUndefined();
  });
  it("gestes EXISTANTS du catalogue, avec lien profond de l'écran d'origine", () => {
    const alle = new Set(KATALOG.ablaeufe.flatMap((a) => a.schritte.map((s) => s.gesteId)));
    for (const g of r.gesten) expect(alle.has(g.gesteId), g.gesteId).toBe(true);
    const g = Object.fromEntries(r.gesten.map((x) => [x.gesteId, x]));
    expect(g["kraftstoff.annehmen"].link).toBe("/?ort=%2Ffuel");
    expect(g["kraftstoff.annehmen"].fuer).toEqual(["anfrage:a1"]);
    expect(g["maB3.tankBelegSenden"].link).toBe("/?ort=%2Fma%2Ftank");
    expect(g["ln.tankbelegZuordnen"].link).toBe("/?ort=%2Fln");
    expect(g["app.tankbelegZuordnen"].link).toBe("nicht gelesen");
  });
});

describe("Intérieur Kraftstoff — rien d'inventé, ni paie ni nom hors Leitung", () => {
  it("sources absentes → nicht gelesen, jamais 0", () => {
    const r = lesenInnenKraftstoff({}, { profil: "kraftstoff", heute: HEUTE, rechte: RECHTE });
    expect(r.objekte).toEqual([]);
    expect(r.nichtGelesen.map((x) => x.id)).toEqual(["leitstand", "fahrzeuge", "baustellen", "signale", "mitarbeiter"]);
    expect(r.nichtGelesen[0]).toEqual({ id: "leitstand", text: "Kraftstoff-Leitstand: nicht gelesen." });
    expect(r.stand.quellen).toEqual({ leitstand: "nicht gelesen", fahrzeuge: "nicht gelesen", baustellen: "nicht gelesen", mitarbeiter: "nicht gelesen", signale: "nicht gelesen" });
    expect(r.links.some((l) => l.nach.startsWith("baustelle:"))).toBe(false);
    for (const a of r.ablaeufe) expect(a.laufend).toBe("nicht gelesen");
    for (const s of r.signale) expect(s.anzahl).toBe("nicht gelesen");
  });
  it("lecture en erreur → fehler, rien inventé", () => {
    const r = lesenInnenKraftstoff({ leitstand: { fehler: "x" } }, { profil: "kraftstoff", heute: HEUTE, rechte: RECHTE });
    expect(r.stand.quellen.leitstand).toBe("fehler");
    expect(r.objekte).toEqual([]);
  });
  it("aucun montant de paie, aucun solde, aucune adresse ; les noms seulement dans `namen`", () => {
    const r = voll();
    const { namen, ...rest } = r;
    const s = JSON.stringify(r);
    for (const verboten of ["Musterweg", "Flörsheim", "777.77", "LOHNGEHEIM", "999.99", "555.55"]) expect(s).not.toContain(verboten);
    expect(JSON.stringify(rest)).not.toMatch(/Erika|Max Probe|Ola/);
    expect(Object.keys(namen).length).toBeGreaterThan(0);
  });
  it("règle des noms (Chefin 18.12 19:23) : tout le bureau voit les vrais noms, Stammdaten en repli", () => {
    for (const profil of ["kraftstoff", "chefin", "teamleiter", "qm"]) {
      const r = lesenInnenKraftstoff({ leitstand: leitstand(), mitarbeiter: [{ id: "ma-3", name: "Ola Test" }] }, { profil, heute: HEUTE, rechte: RECHTE });
      expect(r.namen["mitarbeiter:ma-1"], profil).toBe("Erika Muster");
      expect(r.namen["mitarbeiter:ma-3"], profil).toBe("Ola Test");
      expect(r.namen["mitarbeiter:ma-4"], profil).toBeUndefined();
    }
  });
  it("un Mitarbeiter : « Du » pour lui-même, rien d'autre de nominatif ; hors bureau : aucun nom", () => {
    const r = lesenInnenKraftstoff({ leitstand: leitstand(), mitarbeiter: [{ id: "ma-3", name: "Ola Test" }] }, { profil: "mitarbeiter", selbst: "ma-1", heute: HEUTE, rechte: RECHTE });
    expect(r.namen).toEqual({ "mitarbeiter:ma-1": "Du" });
    expect(JSON.stringify(r)).not.toMatch(/Erika|Max Probe|Ola/);
    const g = lesenInnenKraftstoff({ leitstand: leitstand() }, { profil: "gast", heute: HEUTE, rechte: RECHTE });
    expect(g.namen).toBeUndefined();
    expect(JSON.stringify(g)).not.toMatch(/Erika|Max Probe/);
  });
  it("BUERO (lesen/signale.js) = BUERO_LISTE de src/lib/vernetzung/leserRpc.js", async () => {
    const { BUERO } = await import("../_innen.js");
    const src = fs.readFileSync("src/lib/vernetzung/leserRpc.js", "utf8");
    const m = /export const BUERO_LISTE = Object\.freeze\(\[([^\]]*)\]/.exec(src);
    expect(m).not.toBeNull();
    expect([...BUERO]).toEqual(m[1].split(",").map((x) => x.trim().replace(/^"|"$/g, "")).filter(Boolean));
  });
});

describe("Intérieur Kraftstoff — pureté (H4)", () => {
  for (const d of ["src/modules/planspiel1215/lesen/innen/kraftstoff.js", "src/modules/planspiel1215/lesen/innen/_innen.js"]) {
    it(`${d} : ni React, ni Supabase, ni paie (direct et transitif)`, () => {
      expect(regelLeserDirekt(d, fs.readFileSync(d, "utf8"))).toEqual([]);
      expect(regelLeserTransitiv(d)).toEqual([]);
      expect(regelPaie(d, fs.readFileSync(d, "utf8"))).toEqual([]);
    });
  }
});
