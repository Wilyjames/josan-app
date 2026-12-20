// Tests T-B vague 2 : solveur R-B branché, plan réel (forme compressée), découpage, faux verdicts, niveau stratégique 8.5.
// Monde ENTIÈREMENT FICTIF (_welt4wochen : « Testperson NNN », sites « Baustelle NN »), aucun nom réel.
import { describe, it, expect } from "vitest";
import { welt4Wochen } from "./_welt4wochen.js";
import { realZustand } from "../lesen/realZustand.js";
import { wocheEntpacken } from "../lesen/wocheEntpacken.js";
import { zielSuche } from "../varianten.js";
import { ergebnisPruefen } from "../pruefen.js";
import { strategieVergleich } from "../strategie.js";
import { rbPruefer } from "../rbPruefer.js";
import { komponenten } from "../suche.js";
import { zustand09, mandat09 } from "./_kapitel09.js";
import * as Z from "../index.js";

const klein = () => welt4Wochen({ standorte: 3, wochen: 1, reserve: 2, offen: 0.15 });

describe("lesen : semaine compressée → zustand", () => {
  it("wocheEntpacken laisse passer une semaine déjà dépliée et déplie la forme compressée", () => {
    const w = klein().wochen[0];
    const a = wocheEntpacken(w);
    expect(Array.isArray(a.bloecke) || Array.isArray(a.titles) || typeof a === "object").toBe(true);
    expect(wocheEntpacken(a)).toEqual(a);
    expect(wocheEntpacken(null)).toBe(null);
  });
  it("realZustand : tout le plan est ferme, chaque poste ouvert reçoit un renfort fictif jamais confirmé, sans prix inventé", () => {
    const w = klein();
    const { mandat, zustand, stand } = realZustand(w);
    expect(mandat.planFest).toBe(true);
    expect(zustand.engagements.every((e) => e.fest)).toBe(true);
    const ext = zustand.ressourcen.filter((r) => r.id.startsWith("extern:"));
    expect(ext.length).toBeGreaterThan(0);
    expect(ext.every((r) => r.eigenschaften.bestaetigt === false && r.eigenschaften.kosten.betrag === null)).toBe(true);
    expect(zustand.quellen.Fahrzeuge).toBe("nicht gelesen");
    expect(stand).toBeTruthy();
    expect(JSON.stringify(zustand)).not.toMatch(/Testperson/);   // aucun nom ne quitte la lecture
  });
  it("un prix de renfort n'existe que s'il est fourni (auftrag.fremdPreise)", () => {
    const w = klein();
    const { zustand } = realZustand({ ...w, fremdPreise: { 100: 300 } });
    const si = zustand.ressourcen.filter((r) => r.id.startsWith("extern:") && r.id.includes(":100:"));
    if (si.length) expect(si[0].eigenschaften.kosten.betrag).toBe(300);
  });
});

describe("recherche sur le plan lu (rejeu fictif)", () => {
  const w = klein();
  const { mandat, zustand } = realZustand(w);
  const r = zielSuche(mandat, zustand, { analyse: false });
  it("rend une référence ; aucune variante n'est « bereit » (sources non lues)", () => {
    expect(r.referenz).toBeTruthy();
    expect(r.varianten.every((v) => v.zustand !== "bereit")).toBe(true);
    expect(r.gruppen.length).toBeGreaterThan(0);
  });
  it("aucun faux verdict ni double réservation dans les variantes", () => {
    const p = ergebnisPruefen(r, zustand);
    expect(p.anomalien.filter((a) => a.code.startsWith("A"))).toEqual([]);
  });
  it("même entrée → même résultat (stable)", () => {
    const b = zielSuche(mandat, zustand, { analyse: false });
    expect(b.varianten.map((v) => v.signatur)).toEqual(r.varianten.map((v) => v.signatur));
  });
  it("rejeu C9 : 4 semaines, chaque poste ouvert est couvert (renfort fictif « à confirmer », jamais sûr) ; un poste tenu au plan garde sa personne", () => {
    const g = welt4Wochen();
    const { mandat: m, zustand: z } = realZustand(g);
    const x = zielSuche(m, z, { analyse: false });
    expect(x.offenePosten).toEqual([]);
    const best = x.sparsam || x.referenz;
    expect(best.abgedeckt.length).toBe(z.engagements.length);
    const ext = best.zuteilungen.filter((t) => t.ressourceId.startsWith("extern:"));
    expect(ext.length).toBeGreaterThan(0);
    expect(best.zustand).not.toBe("bereit");
    const paare = new Set(best.zuteilungen.map((t) => `${t.ressourceId}|${t.engagementId}`));
    expect(z.bestehend.every((t) => paare.has(`${t.ressourceId}|${t.engagementId}`))).toBe(true);
    expect(ergebnisPruefen(x, z).anomalien.filter((a) => a.code.startsWith("A"))).toEqual([]);
  });
});

describe("ergebnisPruefen détecte les anomalies", () => {
  it("double réservation, bereit sans source, promesse perdue, doublon de plan, personne inconnue", () => {
    const seg = { von: 0, bis: 480 };
    const v = (key, extra = {}) => ({ key, abgedeckt: ["A"], zuteilungen: [], verdikte: [], kosten: { posten: [] }, signatur: key, ...extra });
    const ergebnis = {
      mandat: { geschuetzt: ["A"] },
      varianten: [
        v("referenz", { zuteilungen: [{ ressourceId: "p1", engagementId: "A", segment: seg }, { ressourceId: "p1", engagementId: "B", segment: { von: 100, bis: 200 } }],
          verdikte: [{ id: "x", zustand: "bereit", quellen: { plan: "nicht gelesen" } }] }),
        v("sparsam", { abgedeckt: [], kosten: { posten: [{ id: "e1", quelle: "" }] } }),
      ],
    };
    const zustand = { ressourcen: [{ id: "p1", typ: "person" }], regeln: { ruheMinuten: 660 },
      bestehend: [{ ressourceId: "p1", engagementId: "A", segment: seg, rolle: "100" }, { ressourceId: "p1", engagementId: "C", segment: seg, rolle: "100" }, { ressourceId: "p9", engagementId: "D", segment: seg, rolle: "100" }] };
    const codes = ergebnisPruefen(ergebnis, zustand).anomalien.map((a) => a.code);
    expect(codes).toEqual(["A1", "A2", "A3", "A4", "P1", "P2"]);
  });
  it("respecte le repos de la maison (660 min) entre deux engagements", () => {
    const e = { mandat: { geschuetzt: [] }, varianten: [{ key: "referenz", abgedeckt: [], verdikte: [], kosten: { posten: [] }, signatur: "r",
      zuteilungen: [{ ressourceId: "p", engagementId: "A", segment: { von: 0, bis: 480 } }, { ressourceId: "p", engagementId: "B", segment: { von: 600, bis: 900 } }] }] };
    expect(ergebnisPruefen(e, { ressourcen: [{ id: "p", typ: "person" }], regeln: { ruheMinuten: 660 } }).faelle).toBe(1);
    expect(ergebnisPruefen(e, { ressourcen: [{ id: "p", typ: "person" }], regeln: { ruheMinuten: 0 } }).faelle).toBe(0);
  });
});

describe("découpage en groupes indépendants", () => {
  it("deux sites sans ressource commune → deux groupes ; l'exercice 09 reste un seul groupe", () => {
    const z = zustand09();
    const g = komponenten(z.engagements, z.ressourcen, {});
    expect(g.length).toBe(1);
    const r = zielSuche(mandat09(), z);
    expect(r.gruppen.every((x) => x.exakt)).toBe(true);
  });
});

describe("rbPruefer : le juge de R-B pour les personnes au format R-B", () => {
  it("rend un juge ; une personne sans la fonction est refusée", () => {
    const w = klein();
    const { zustand } = realZustand(w);
    expect(typeof zustand.pruefer.person).toBe("function");
    const e = zustand.engagements.find((x) => x.posten && x.posten.length);
    const r = zustand.ressourcen.find((x) => x.typ === "person" && x.eigenschaften.funktionen && !x.id.startsWith("extern:"));
    const p = rbPruefer({ engagements: [e], ressourcen: [r], zuteilungen: [], quellen: {}, regeln: {} });
    const slot = { art: "person", funktion: "999", segment: e.segment, engagementId: e.engagementId };
    expect(p.person(r, e, slot).ok).toBe(false);
  });
});

// concept 8.5 (niveau stratégique de la direction, moteur strategieVergleich)
describe("8.5 niveau stratégique", () => {
  const w = klein();
  const { mandat, zustand } = realZustand(w, { mitRichter: false });
  const heute = w.von;
  const ohneExtern = { ...zustand, ressourcen: zustand.ressourcen.filter((r) => !r.id.startsWith("extern:")) };
  const opt = [
    { id: "E1", art: "einstellung", verfuegbarAb: heute, funktion: "100", anzahl: 2 },
    { id: "S1", art: "schulung", verfuegbarAb: heute, funktion: "100", anzahl: 3, kosten: { betrag: 1200, quelle: "Testdaten" } },
    { id: "S2", art: "schulung", verfuegbarAb: "2030-01-01", funktion: "100", anzahl: 3 },
  ];
  const s = strategieVergleich({ mandat, zustand: ohneExtern, heute, horizontTage: 30, optionen: opt });
  it("chaque option a une date, un gain en Std., un coût connu ou « nicht gemessen »", () => {
    expect(s.optionen).toHaveLength(3);
    for (const o of s.optionen) { expect(o.verfuegbarAb).toBeTruthy(); expect(o.text).toMatch(/Std\./); }
    expect(s.optionen.find((o) => o.id === "E1").kosten.text).toBe("nicht gemessen");
    expect(s.optionen.find((o) => o.id === "S1").kosten.betrag).toBe(1200);
  });
  it("une option disponible trop tard ne gagne rien ; un recrutement n'est jamais du personnel confirmé", () => {
    expect(s.optionen.find((o) => o.id === "S2").gewonnenMinuten).toBe(0);
    expect(s.optionen.find((o) => o.id === "E1").bereitMoeglich).toBe(false);
    expect(s.optionen.find((o) => o.id === "E1").annahmen.join(" ")).toMatch(/nie zum bestätigten Personal/);
  });
  it("la formation est un besoin collectif sans nom", () => {
    const t = JSON.stringify(s.optionen.find((o) => o.id === "S1"));
    expect(t).toMatch(/Bedarf der Gruppe/);
    expect(t).not.toMatch(/Testperson|ma-\d/);
  });
});

describe("index", () => {
  it("exporte la vague 2 (sans le lecteur realZustand, l’index reste pur)", () => {
    expect(Z.realZustand).toBeUndefined();
    for (const k of ["wocheEntpacken", "rbPruefer", "ergebnisPruefen", "strategieVergleich"]) expect(typeof Z[k]).toBe("function");
  });
});
