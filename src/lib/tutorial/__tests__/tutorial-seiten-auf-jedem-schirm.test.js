// ============================================================
//  TUTORIAL INTÉGRÉ · PHASE 2 (05.11.2026) — LA VISITE D'UN ÉCRAN.
//  Ordre de Proprietaire : « ça ne doit pas être un module séparé mais un tutoriel
//  qui vit sur chaque écran et qui peut être activable sur chaque écran ».
//
//  CE QUE CE BANC TIENT :
//   ① chaque visite écrite (lib/tutorial/seiten.js) est un chapitre bien
//     formé de lauf.js, en lecture seule, et chaque ancre qu'elle cite
//     EXISTE dans le code (`data-anker="…"` écrit en clair) ;
//   ② la visite générée vient des ancres de l'écran, sans la coque ni le
//     Tutorial lui-même, une ancre une seule fois, sept étapes au plus ;
//     une visite écrite trop peu visible se COMPLÈTE par le relevé ;
//   ③ la progression se compte par profil ET par écran, avec lauf.js ;
//   ④ l'invitation est un pulse unique, et un stockage illisible ne pulse pas ;
//   ⑤ l'hôte active la visite SUR PLACE (plus de page d'accueil hors du monde
//     d'exercice), et App.jsx n'a pas eu à bouger pour cela : le menu, le 🎓
//     du Mitarbeiter et l'amorce passent déjà la vue courante ;
//   ⑥ la nouvelle feuille est enregistrée en tête de BREITE_FEIN_CSS, jetons
//     seuls, et les classes de la surcouche y sont déclarées.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { SEITEN, seitenTour, generierteSchritte, artVon, ankerZaehlt, seitenSchluessel,
  seiteAngeboten, seiteAngebotenMerken, ANGEBOTEN_SEITEN_KEY } from "../seiten.js";
import { kapitelPruefen, fortschrittMerken, kapitelStand, SCHRITTE_HOECHSTENS } from "../lauf.js";
import { seiteId } from "../sichtRegister.js";
import { ERLAUBTE_PREFIXE } from "../../../modules/diagnose/sammler.js";
import { TUTORIAL_SEITE_CSS } from "../../../styles/tutorialSeite.js";

const WURZEL = process.cwd();
const lesen = (rel) => fs.readFileSync(path.resolve(WURZEL, rel), "utf8");

function speicher({ verweigert = false, inhalt = {} } = {}) {
  const m = new Map(Object.entries(inhalt));
  return {
    getItem: (k) => { if (verweigert) throw new Error("SecurityError"); return m.has(k) ? m.get(k) : null; },
    setItem: (k, v) => { if (verweigert) throw new Error("QuotaExceeded"); m.set(k, String(v)); },
    removeItem: (k) => { m.delete(k); },
  };
}

function jsxQuellen(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const f = path.join(dir, e.name);
    if (e.isDirectory()) return e.name === "__tests__" ? [] : jsxQuellen(f);
    return /\.jsx?$/.test(e.name) ? [f] : [];
  });
}

describe("① les visites écrites des écrans les plus utilisés", () => {
  const PFLICHT = ["plan", "lage", "msgs", "ln", "lohn", "fuel", "fzliste", "unterkunft"];
  it("les huit écrans demandés sont rédigés", () => {
    for (const k of PFLICHT) expect(SEITEN[k], k).toBeTruthy();
  });
  it("chaque visite écrite est un chapitre bien formé, en lecture seule", () => {
    for (const [k, seite] of Object.entries(SEITEN)) {
      const t = seitenTour(k.startsWith("ma:") ? "mitarbeiter" : "master", k.replace(/^ma:/, ""));
      expect(t, k).toBeTruthy();
      expect(kapitelPruefen(t), k).toBeNull();
      expect(seite.schritte.length, k).toBeLessThanOrEqual(SCHRITTE_HOECHSTENS);
      expect(t.schritte.every((x) => x.geste === "lesen"), k).toBe(true);
      expect(t.art, k).toBe("geschrieben");
    }
  });
  it("chaque ancre citée existe dans le code (data-anker écrit en clair)", () => {
    const quelle = jsxQuellen(path.resolve(WURZEL, "src")).map((f) => fs.readFileSync(f, "utf8")).join("\n");
    // Une ancre construite (`data-anker={"kraftstoff." + id}`, gabarit `…${x}`)
    // compte par son PRÉFIXE écrit en clair : l'écran la compose, le banc lit
    // le morceau fixe (au moins quatre caractères, pour ne rien avaler).
    const praefixe = [...quelle.matchAll(/data-anker=\{\s*[`"']([a-zA-Z0-9._-]{4,})/g)].map((m) => m[1]);
    // Eine Wahl zwischen zwei Ankern (`data-anker={x ? "a" : "b"}`) : beide stehen im Klartext.
    const gewaehlt = new Set([...quelle.matchAll(/data-anker=\{[^}?`]*\?\s*"([^"]+)"\s*:\s*"([^"]+)"\}/g)].flatMap((m) => [m[1], m[2]]));
    const fehlend = [];
    for (const [k, seite] of Object.entries(SEITEN)) {
      for (const x of seite.schritte) {
        if (!x.anker) continue;
        // ModulKopf / ModulBereiche posent `${anker}.kopf` et `${anker}.bereiche` :
        // l'écran leur passe `anker="kraftstoff"` (ou `anker: "…"`), en clair.
        const geteilt = /^(.+)\.(kopf|bereiche)$/.exec(x.anker);
        const da = quelle.includes('data-anker="' + x.anker + '"') || gewaehlt.has(x.anker) || praefixe.some((p) => x.anker.startsWith(p))
          || (geteilt && new RegExp('anker[=:]\\s*\\{?\\s*"' + geteilt[1].replace(/[.]/g, "\\.") + '"').test(quelle));
        if (!da) fehlend.push(k + " → " + x.anker);
      }
    }
    expect(fehlend).toEqual([]);
  });
});

describe("② la visite générée depuis les ancres", () => {
  it("la coque et le Tutorial ne comptent pas", () => {
    for (const a of ["schale-glocke", "nav.faden", "tutorial.anstoss", "menue-tutorial", "josan-band", "lade.wache"]) expect(ankerZaehlt(a), a).toBe(false);
    expect(ankerZaehlt("stamm.liste")).toBe(true);
  });
  it("la nature d'une zone vient de son ancre et de sa balise", () => {
    expect(artVon("mitteilungen.filter.alle", "button")).toBe("filter");
    expect(artVon("x.suche", "div")).toBe("eingabe");
    expect(artVon("ln.kopf", "div")).toBe("kopf");
    expect(artVon("ln.bereiche", "nav")).toBe("reiter");
    expect(artVon("stamm.liste", "div")).toBe("liste");
    expect(artVon("x.speichern", "button")).toBe("knopf");
    expect(artVon("x.irgendwas", "section")).toBe("bereich");
  });
  it("une ancre une fois, la coque écartée, sept étapes au plus", () => {
    const funde = [{ anker: "schale-glocke", label: "Glocke", art: "knopf" },
      ...Array.from({ length: 12 }, (_, i) => ({ anker: "x.zone" + (i % 9), label: "Zone " + i, art: "bereich" }))];
    const s = generierteSchritte(funde);
    expect(s.length).toBe(SCHRITTE_HOECHSTENS - 1);
    expect(new Set(s.map((x) => x.anker)).size).toBe(s.length);
    expect(s.some((x) => x.anker === "schale-glocke")).toBe(false);
    const t = seitenTour("master", "verlauf", { funde, titel: "Verlauf" });
    expect(kapitelPruefen(t)).toBeNull();
    expect(t.art).toBe("generiert");
    expect(t.schritte[0].anker).toBeNull();
    expect(t.schritte.length).toBeLessThanOrEqual(SCHRITTE_HOECHSTENS);
  });
  it("un écran sans aucune ancre visible n'a pas de visite (null), jamais une visite vide", () => {
    expect(seitenTour("master", "verlauf", { funde: [] })).toBeNull();
  });
  it("une visite écrite dont les ancres manquent se complète par le relevé", () => {
    const funde = [{ anker: "x.a", label: "A", art: "liste" }, { anker: "x.b", label: "B", art: "knopf" }];
    const t = seitenTour("lohn", "lohn", { sichtbar: () => false, funde });
    expect(t.schritte[0].satz).toBe(SEITEN.lohn.schritte[0].satz);
    expect(t.schritte.map((x) => x.anker)).toEqual([null, "x.a", "x.b"]);
    const t2 = seitenTour("lohn", "lohn", { sichtbar: (a) => a === "lohn.betrag_hinweis", funde });
    expect(t2.art).toBe("ergaenzt");
  });
  it("le Mitarbeiter a ses propres clés (ma:<onglet>)", () => {
    expect(seitenSchluessel("mitarbeiter", "plan")).toBe("ma:plan");
    expect(seitenSchluessel("einsatzleiter", "plan")).toBe("plan");
  });
});

describe("③ la progression, par profil et par écran, avec lauf.js", () => {
  it("l'identifiant porte le profil et la vue, et se compte comme un chapitre", () => {
    expect(seiteId("lohn", "lohnmonat")).toBe("seite:lohn:lohnmonat");
    expect(seiteId("", "x")).toBeNull();
    const lager = speicher();
    const f = fortschrittMerken(lager, seiteId("lohn", "lohnmonat"), { jetzt: "2026-11-05T00:00:00.000Z" });
    expect(kapitelStand(f, "seite:lohn:lohnmonat")).toBe("gesehen");
    expect(kapitelStand(f, "seite:master:lohnmonat")).toBe("offen");
  });
});

describe("④ l'invitation : un pulse unique, jamais à l'aveugle", () => {
  it("non proposé → proposé ; stockage illisible → null (pas de pulse)", () => {
    const lager = speicher();
    expect(seiteAngeboten(lager, "seite:lohn:lohn")).toBe(false);
    expect(seiteAngebotenMerken(lager, "seite:lohn:lohn")).toBe(true);
    expect(seiteAngeboten(lager, "seite:lohn:lohn")).toBe(true);
    expect(seiteAngeboten(lager, "seite:lohn:fuel")).toBe(false);
    expect(seiteAngeboten(speicher({ verweigert: true }), "seite:lohn:lohn")).toBeNull();
  });
  it("la clé vit sous un préfixe autorisé du diagnostic", () => {
    expect(ERLAUBTE_PREFIXE.some((p) => ANGEBOTEN_SEITEN_KEY.startsWith(p))).toBe(true);
  });
});

describe("⑤ l'hôte active la visite SUR PLACE", () => {
  it("hors du monde d'exercice, ouvrir monte SeitenFuehrung, plus la page d'accueil", () => {
    const host = lesen("src/modules/tutorial/TutorialHost.jsx");
    expect(host).toMatch(/if \(!auftrag\) \{[\s\S]*?<SeitenFuehrung /);
    // L'invitation de la première fois n'ouvre plus de feuille d'office.
    expect(host).not.toMatch(/erstesMalHier/);
  });
  it("les trois portes passent déjà la vue courante (App.jsx inchangé)", () => {
    const app = lesen("src/legacy/App.jsx");
    expect(app).toContain("props.onTutorial&&props.onTutorial(view)");
    expect(app).toContain("onTutorial&&onTutorial(tab)");
    expect(app).toContain("<TutorialAnstoss profil={drole} sicht={view} onOeffnen={props.onTutorial}/>");
  });
  it("la surcouche se ferme toujours : Échap, le ✕, Beenden, un toucher sur le voile", () => {
    const q = lesen("src/modules/tutorial-integriert/SeitenFuehrung.jsx");
    expect(q).toMatch(/e\.key === "Escape"/);
    expect(q).toContain('data-anker="tutorial.seite-schliessen"');
    expect(q).toContain('data-anker="tutorial.seite-beenden"');
    expect(q).toMatch(/tut-seite-schleier"[^>]*onClick=\{schliessen\}/);
    // Lecture seule : la visite ne clique ni n'écrit sur l'écran réel.
    expect(q).not.toMatch(/\.click\(\)/);
    expect(q).not.toMatch(/dispatchEvent/);
  });
});

describe("⑥ la feuille", () => {
  it("enregistrée en tête de BREITE_FEIN_CSS, juste après le sweep du 04.11", () => {
    expect(lesen("src/styles/breiteFein.js")).toMatch(/export const BREITE_FEIN_CSS = `[^\n]*\$\{CSS_SWEEP_0411_CSS\}\$\{TUTORIAL_SEITE_CSS\}/);
  });
  it("jetons seuls : ni hex, ni rgba, ni dégradé, ni !important, tailles en var(--fs-*)", () => {
    expect(TUTORIAL_SEITE_CSS).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(TUTORIAL_SEITE_CSS).not.toMatch(/rgba?\(|gradient|!important/);
    for (const m of TUTORIAL_SEITE_CSS.matchAll(/font-size:([^;}]+)/g)) expect(m[1]).toMatch(/^var\(--fs-/);
  });
  it("les classes de la surcouche y sont déclarées, et elle est cachée à l'impression", () => {
    for (const k of [".tut-seite{", ".tut-seite-wo{", ".tut-seite-ueben{", ".tut-seite-kapitel{", ".tut-anstoss-neu{", ".tut-seite-schleier{"]) expect(TUTORIAL_SEITE_CSS).toContain(k);
    expect(TUTORIAL_SEITE_CSS).toMatch(/@media print\{\.tut-seite\{display:none\}\}/);
  });
});
