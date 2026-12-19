// ============================================================
//  PLANSPIEL-2 · 18.12 — lesen/innen/ablauf.js : un intérieur pour CHACUN des 700 Abläufe (clé planspiel:ablauf_innen_1218, AUS).
//  Monde de démonstration partagé (_zentrale-demo.js : vrai relevé, réglages et ordres INVENTÉS ; « Anna Muster » est inventée).
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import K from "../../ablaeufeKatalog1217.gen.json";
import K1216 from "../../ablaeufeV2_1216.gen.json";
import { lesenInnenAblauf, ablaufInnen, ablaufInnenId, darfAblauf, ABLAUF_INNEN_SCHALTER, TRAEGER_TEXT } from "../ablauf.js";
import { quellen, HEUTE, PLAN, ABW } from "../ansicht/__tests__/_zentrale-demo.js";
import { regelLeserDirekt, regelPaie } from "../../../__tests__/planspiel-1215-garde/_regeln.js";

const ALLE = Object.assign([], { includes: () => true });
const lies = (ziel, o = {}, q = quellen()) => lesenInnenAblauf(q, { profil: "chefin", heute: HEUTE, rechte: ALLE, ziel, ...o });
const obj = (r, id) => r.objekte.find((o) => o.id === id);

describe("intérieur d'Ablauf · 700", () => {
  it("clé AUS littérale ; ablaufInnen : les 700 oui, les 1216 avec pendant oui, l'inconnu non", () => {
    expect(ABLAUF_INNEN_SCHALTER).toBe("planspiel:ablauf_innen_1218");
    expect(K.ablaeufe.length).toBe(700);
    expect(K.ablaeufe.every((a) => ablaufInnen(a.id))).toBe(true);
    const mit = K1216.ablaeufe.filter((a) => K.passage[a.id] && K.passage[a.id].nach);
    expect(mit.length).toBeGreaterThan(400);
    expect(mit.every((a) => ablaufInnenId(a.id) === K.passage[a.id].nach)).toBe(true);
    expect(ablaufInnen("gibt.es.nicht")).toBe(false);
    expect(ablaufInnen(null)).toBe(false);
    expect(lies("gibt.es.nicht")).toEqual({ domaene: "ablauf", unbekannt: true, ziel: "gibt.es.nicht" });
  });

  it("les 700 s'ouvrent (Leitung) ; paie : titre seul, « Lohn: manuell », aucun pas ; sinon un objet par pas", () => {
    let paie = 0;
    for (const a of K.ablaeufe) {
      const r = lies(a.id);
      expect(r.verweigert).toBeUndefined();
      expect(r.titel).toBe(a.name);
      if (a.paie || a.profil === "lohn") {
        paie += 1;
        expect(r.paie).toBe(true);
        expect(r.objekte.map((o) => o.zustandText)).toEqual(["Lohn: manuell"]);
        expect(r.objekte.some((o) => o.art === "schritt")).toBe(false);
        expect(r.ablaeufe).toEqual([]);
      } else {
        expect(r.objekte.filter((o) => o.art === "schritt").length).toBe(a.schritte.filter((s) => !/lohn|gehalt|abzug/i.test(`${s.gesteId} ${s.titel}`)).length);
        expect(r.objekte[0].id).toBe(`ablauf:${a.id}`);
      }
    }
    expect(paie).toBe(72);
  });

  it("sans source : « nicht gelesen », jamais 0", () => {
    const r = lies(PLAN, {}, {});
    expect(r.nichtGelesen.map((n) => n.id)).toEqual(["karte", "ablaufStufen", "auftraege", "signale", "profilNamen"]);
    const a = obj(r, `ablauf:${PLAN}`);
    expect(a.werte.stufe).toBe("nicht gelesen");
    expect(a.werte.auftraegeOffen).toBe("nicht gelesen");
    const s = r.objekte.find((o) => o.art === "schritt");
    expect(s.zustand).toBe("nicht gelesen");
    expect(s.werte.wirksam).toBe("nicht gelesen");
    expect(r.ablaeufe[0].laufend).toBe("nicht gelesen");
    expect(r.signale.every((x) => x.anzahl === "nicht gelesen")).toBe(true);
  });

  it("Stufe et ordres du relevé ; jamais entwurf, ergebnis ni grund ; curseur KW", () => {
    const r = lies(PLAN, {}, quellen({ signale: [{ ablauf: PLAN }, { ablauf: "x" }] }));
    const a = obj(r, `ablauf:${PLAN}`);
    expect(a.werte.stufe).toBe("Stufe 3 · Nach Ja");
    expect(a.werte.auftraegeOffen).toBe(1);   // wartet_ja (ausgeführt, abgelehnt, fehler, rückgängig ne sont pas offen)
    expect(r.objekte.filter((o) => o.art === "auftrag").map((o) => o.zustand)).toEqual(["wartet auf Ja"]);
    expect(JSON.stringify(r)).not.toMatch(/Anna Muster|123\.45|krank/);
    expect(r.woche).toEqual({ kw: "2026-W51", vor: "2026-W50", nach: "2026-W52", heute: "2026-W51" });
    expect(obj(r, "woche:2026-W51").werte).toEqual({ neuInKw: 5, offenInKw: 1, ausgefuehrtInKw: 1, abgelehntInKw: 1 });
    expect(r.signale[0].anzahl).toBe(1);
    const zuvor = lies(PLAN, { kw: "2026-W50" });
    expect(obj(zuvor, "woche:2026-W50").werte).toEqual({ neuInKw: 0, offenInKw: 0, ausgefuehrtInKw: 0, abgelehntInKw: 0 });
    expect(lies(PLAN, { kw: "Quatsch" }).woche.kw).toBe("2026-W51");
  });

  it("absence : l'ordre ne dit que « Schritt einer Abwesenheit »", () => {
    const q = quellen({ auftraege: quellen().auftraege.map((o) => (o.ablauf === ABW ? { ...o, status: "faellig" } : o)) });
    const r = lies(ABW, {}, q);
    expect(r.objekte.filter((o) => o.art === "auftrag").map((o) => o.titel)).toEqual(["Schritt einer Abwesenheit"]);
  });

  it("droits : sans rechte rien ; le MA ne voit que ses Abläufe, « Du » sur ses pas ; le bureau voit les noms, le MA non", () => {
    expect(lies(PLAN, { rechte: null })).toEqual({ domaene: "ablauf", verweigert: true });
    const ma = K.ablaeufe.find((a) => !a.paie && a.schritte.some((s) => s.profil === "mitarbeiter"));
    const fremd = K.ablaeufe.find((a) => !a.paie && a.profil !== "jedes" && a.schritte.every((s) => !["mitarbeiter", "jedes"].includes(s.profil)) && a.profil !== "mitarbeiter");
    const q = quellen({ profilNamen: { mitarbeiter: "Anna Muster", verwaltung: "Anna Muster", einsatzleiter: "Anna Muster" } });
    const rMa = lies(ma.id, { profil: "mitarbeiter", selbst: "m1" }, q);
    expect(rMa.verweigert).toBeUndefined();
    expect(rMa.objekte.filter((o) => o.art === "schritt" && o.werte.traeger === "Du").length).toBeGreaterThan(0);
    expect(JSON.stringify(rMa)).not.toMatch(/Anna Muster/);
    expect(lies(fremd.id, { profil: "mitarbeiter", selbst: "m1" }, q)).toEqual({ domaene: "ablauf", verweigert: true });
    const rB = lies(ma.id, { profil: "verwaltung" }, q);
    expect(rB.objekte.some((o) => o.art === "schritt" && /\(Anna Muster\)$/.test(o.werte.traeger))).toBe(true);
    expect(darfAblauf(ma, "", ALLE)).toBe(false);
    expect(Object.keys(TRAEGER_TEXT)).toEqual(expect.arrayContaining([...new Set(K.ablaeufe.flatMap((a) => a.schritte.map((s) => s.profil)))]));
  });

  it("liens : pas → pas suivant, Ablauf → Abläufe suivants (ouvrables)", () => {
    const a = K.ablaeufe.find((x) => !x.paie && x.schritte.length >= 2 && (x.weiter || []).length);
    const r = lies(a.id);
    expect(r.links).toContainEqual({ von: `schritt:${a.id}#${a.schritte[0].nr}`, nach: `schritt:${a.id}#${a.schritte[1].nr}`, art: "folgt" });
    expect(r.links.filter((l) => l.art === "weiter").every((l) => ablaufInnen(l.nach.slice(7)))).toBe(true);
  });

  it("garde : lecteur pur, aucune paie", () => {
    const f = "src/modules/planspiel1215/lesen/innen/ablauf.js";
    const src = fs.readFileSync(f, "utf8");
    expect(regelLeserDirekt(f, src)).toEqual([]);
    expect(regelPaie(f, src)).toEqual([]);
  });
});

// GESTEN 1219 (question de PLANSPIEL) : l'intérieur d'un Ablauf disait « 0 Gesten » — le lecteur rendait toujours []
describe("Gesten d'un Ablauf", () => {
  it("une geste par geste de ses pas (sans doublon, paie exclue), lien « nicht gelesen » ; jamais 0 quand l'Ablauf a des pas (gestes d'absence tues → « nicht gelesen »)", () => {
    let n = 0;
    for (const a of K.ablaeufe) {
      const id = ablaufInnenId(a.id); if (!id) continue;
      const r = lies(id); if (r.verweigert || r.unbekannt) continue;
      const schritte = r.objekte.filter((o) => o.art === "schritt");
      if (!schritte.length) continue;
      n += 1;
      if (r.gesten === "nicht gelesen") { expect(/abwesenheit/i.test(JSON.stringify(a.schritte)), id).toBe(true); continue; }   // gestes d'absence tues
      expect(Array.isArray(r.gesten), id).toBe(true);
      expect(r.gesten.length, id).toBeGreaterThan(0);
      const ids = r.gesten.map((g) => g.gesteId);
      expect(new Set(ids).size).toBe(ids.length);
      for (const g of r.gesten) { expect(g.link).toBe("nicht gelesen"); expect(g.gesteId).not.toMatch(/lohn/i); expect(typeof g.titel).toBe("string"); }
    }
    expect(n).toBeGreaterThan(100);
  });
});
