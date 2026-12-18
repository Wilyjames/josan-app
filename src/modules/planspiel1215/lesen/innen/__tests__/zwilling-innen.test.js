// PLANSPIEL-2 · 18.12.2026 — banc de l'intérieur Zwilling (un intérieur par famille ; lecteur pur, contrat ../_innen.js).
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import FICHE from "../../fiche.gen.json";
import { lesenInnenZwilling, INNEN_SCHLUESSEL, FAMILIEN, istPaieElement, innenVon } from "../zwilling.js";
import { regelLeserTransitiv, regelLeserDirekt, regelPaie } from "../../../__tests__/planspiel-1215-garde/_regeln.js";

const HEUTE = "2026-12-18";
const RECHTE = ["lage"];
const NAMEN = { chefin: "Geschäftsführung", kraftstoff: "Kraftstoff", lohn: "Lohnbuchhaltung" };
const lies = (ziel, o = {}) => lesenInnenZwilling({ profilNamen: NAMEN }, { profil: "chefin", heute: HEUTE, rechte: RECHTE, ziel, ...o });

describe("Intérieur Zwilling — une famille à la fois", () => {
  it("sans droit : verweigert ; clé AUS", () => {
    expect(lesenInnenZwilling({}, { profil: "material", heute: HEUTE, rechte: ["material"], ziel: "haende" })).toEqual({ domaene: "zwilling", verweigert: true });
    expect(INNEN_SCHLUESSEL).toBe("planspiel:innen_zwilling_1218");
  });
  it("chaque famille est un quartier du relevé ; la clé ou l'id du quartier ouvrent le même intérieur", () => {
    for (const [k, quartier] of Object.entries(FAMILIEN)) {
      expect(FICHE.elemente[quartier], quartier).toBeTruthy();
      const a = lies(k), b = lies(quartier);
      expect(a.ziel).toBe(quartier);
      expect(a.familie).toBe(k);
      expect(JSON.stringify(a)).toBe(JSON.stringify(b));
    }
  });
  it("l'id d'une maison ouvre le quartier de son heim ; une id hors familles reste « nicht gelesen »", () => {
    for (const quartier of Object.values(FAMILIEN)) {
      const haus = Object.keys(FICHE.elemente).find((k) => k !== quartier && FICHE.elemente[k].heim === quartier);
      if (haus) expect(JSON.stringify(lies(haus)), haus).toBe(JSON.stringify(lies(quartier)));
    }
    expect(lies("gibt.es.nicht").familie).toBe("nicht gelesen");
  });
  it("les maisons d'un quartier : toutes celles dont le relevé dit heim = quartier, paie retirée et comptée", () => {
    for (const quartier of Object.values(FAMILIEN)) {
      const r = lies(quartier);
      const erwartet = Object.keys(FICHE.elemente).filter((k) => k !== quartier && FICHE.elemente[k].heim === quartier);
      const ohnePaie = erwartet.filter((k) => !istPaieElement(k));
      expect(r.stand.haeuser, quartier).toBe(ohnePaie.length);
      expect(r.stand.geschuetzt, quartier).toBe(erwartet.length - ohnePaie.length);
      expect(r.stand.programmiert + r.stand.geplant, quartier).toBe(ohnePaie.length);
      expect(r.objekte.find((o) => o.art === "quartier").id).toBe(`element:${quartier}`);
    }
  });
  it("une maison : phrase, état programmiert/geplant, lien vers l'écran, univers du domaine (récursion)", () => {
    const r = lies("haende");
    const q = r.objekte.find((o) => o.id === "element:org.haende");
    expect(q.titel).toBe("Hände");
    expect(q.werte.satz).toMatch(/Die Hände führen aus/);
    expect(q.werte.link).toBe("/?ort=%2Flage");
    expect(q.werte.liveZustand).toBe("nicht gelesen");
    const tank = r.objekte.find((o) => o.id === "element:hand.9c0a071882");
    expect(tank.innen).toBe("kraftstoff");
    expect(r.links).toContainEqual({ von: "element:org.haende", nach: "element:zw.tuerme", art: "bezug" });
    expect(innenVon("org.sinne")).toBe("zwilling");
    expect(innenVon("prof.qm")).toBe("profil");
  });
  it("aucune maison ni lien de paie ; aucun texte de code brut", () => {
    for (const quartier of Object.values(FAMILIEN)) {
      const r = lies(quartier);
      for (const o of r.objekte) expect(istPaieElement(o.id.slice("element:".length)), o.id).toBe(false);
      for (const l of r.links) { expect(l.nach).not.toMatch(/lohn|loehne|monat_nicht_abschliessbar/); }
      for (const o of r.objekte) expect(o.werte.satz).not.toMatch(/\.(jsx?|mjs|sql)\b/);
    }
  });
  it("famille inconnue : un intérieur vide qui le dit ; Live-Zustand jamais inventé ; déterministe", () => {
    const r = lies("gibtsnicht");
    expect(r.familie).toBe("nicht gelesen");
    expect(r.nichtGelesen.map((x) => x.id)).toEqual(["familie", "live"]);
    expect(r.stand.familien).toEqual(Object.keys(FAMILIEN));
    expect(lies("regler").nichtGelesen.map((x) => x.id)).toEqual(["live"]);
    expect(lies("regler").stand.kw).toBe("2026-W51");
    expect(JSON.stringify(lies("netz"))).toBe(JSON.stringify(lies("netz")));
  });
  it("pureté H4", () => {
    const d = "src/modules/planspiel1215/lesen/innen/zwilling.js", src = fs.readFileSync(d, "utf8");
    expect(regelLeserDirekt(d, src)).toEqual([]);
    expect(regelLeserTransitiv(d)).toEqual([]);
    expect(regelPaie(d, src)).toEqual([]);
  });
});
