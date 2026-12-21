// ============================================================
//  TUTORIAL · LE BANC. (Wortlaut 346 et 347 ; concept, sections 5 et 8, lot G.)
//
//  UNIT : le moteur d'un parcours, le progrès sur l'appareil, l'ordre de
//  mission du monde d'exercice.
//  KETTE : chaque chapitre du dépôt est bien formé ; chaque ancre qu'il cite
//  EXISTE encore dans la source (le Tutorial ne vieillit pas en silence) ;
//  chaque phrase vit dans les six langues.
// ============================================================
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import {
  kapitelPruefen, kapitelAnker, laufStart, laufSchritt, laufStand, laufWeiter, laufZurueck, beweisErbracht,
  fortschrittLesen, fortschrittMerken, kapitelStand, profilStand, KAPITEL_REFUS, SCHRITTE_HOECHSTENS, FORTSCHRITT_KEY,
} from "../lauf.js";
import {
  auftragLesen, auftragSetzen, auftragBeenden, demoRolle, profilVon, sichtAnker, schonAngeboten, angebotenMerken,
  DEMO_KEY, AUFTRAG_KEY, PROFIL_MITARBEITER,
} from "../welt.js";
import { alleKapitel, kapitelFuer, kapitelNach, PROFIL_TEXT, PROFILE } from "../kapitel/index.js";
import { DROLE_LABEL } from "../../roles.js";

const SRC = path.resolve(process.cwd(), "src");

/** Un stockage de poche, avec la possibilité de refuser d'écrire. */
function speicher({ verweigert = false } = {}) {
  const m = new Map();
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { if (verweigert) throw new Error("QuotaExceeded"); m.set(k, String(v)); },
    removeItem: (k) => { m.delete(k); },
    _m: m,
  };
}

const KAP = {
  id: "k1", profil: "mitarbeiter", titel: "T", wozu: "W", minuten: 1, sicht: "heute",
  schritte: [
    { id: "a", anker: "x.eins", geste: "lesen", satz: "Eins." },
    { id: "b", anker: "x.zwei", geste: "tippen", satz: "Zwei.", beweis: { art: "anker_da", anker: "x.drei" } },
    { id: "c", anker: null, geste: "lesen", satz: "Drei." },
  ],
};

describe("UNIT · un chapitre bien formé, et ce qui le fait refuser", () => {
  it("le chapitre témoin passe", () => { expect(kapitelPruefen(KAP)).toBeNull(); });
  it("chaque manque a son code", () => {
    expect(kapitelPruefen(null).code).toBe(KAPITEL_REFUS.ohne_id);
    expect(kapitelPruefen({ ...KAP, profil: "" }).code).toBe(KAPITEL_REFUS.ohne_profil);
    expect(kapitelPruefen({ ...KAP, wozu: " " }).code).toBe(KAPITEL_REFUS.ohne_wozu);
    expect(kapitelPruefen({ ...KAP, sicht: null }).code).toBe(KAPITEL_REFUS.ohne_sicht);
    expect(kapitelPruefen({ ...KAP, schritte: [] }).code).toBe(KAPITEL_REFUS.ohne_schritte);
    expect(kapitelPruefen({ ...KAP, schritte: [{ id: "a", satz: "" }] }).code).toBe(KAPITEL_REFUS.schritt_ohne_satz);
    expect(kapitelPruefen({ ...KAP, schritte: [{ id: "a", satz: "s", geste: "tanzen", anker: "x" }] }).code).toBe(KAPITEL_REFUS.unbekannte_geste);
    expect(kapitelPruefen({ ...KAP, schritte: [{ id: "a", satz: "s", geste: "tippen" }] }).code).toBe(KAPITEL_REFUS.geste_ohne_anker);
    expect(kapitelPruefen({ ...KAP, schritte: [{ id: "a", satz: "s", beweis: { art: "geraten", anker: "x" } }] }).code).toBe(KAPITEL_REFUS.unbekannter_beweis);
    expect(kapitelPruefen({ ...KAP, schritte: [{ id: "a", satz: "s" }, { id: "a", satz: "t" }] })).toEqual({ code: KAPITEL_REFUS.doppelte_schritt_id, schritt: "a" });
  });
  it("jamais plus de sept étapes", () => {
    const viele = Array.from({ length: SCHRITTE_HOECHSTENS + 1 }, (_, i) => ({ id: "s" + i, satz: "s" }));
    expect(kapitelPruefen({ ...KAP, schritte: viele }).code).toBe(KAPITEL_REFUS.zu_viele_schritte);
    expect(kapitelPruefen({ ...KAP, schritte: viele.slice(0, SCHRITTE_HOECHSTENS) })).toBeNull();
  });
  it("les ancres citées : celles des étapes ET celles des preuves, sans doublon", () => {
    expect(kapitelAnker(KAP).sort()).toEqual(["x.drei", "x.eins", "x.zwei"]);
  });
});

describe("UNIT · le parcours", () => {
  it("un chapitre mal formé ne démarre pas, et dit pourquoi", () => {
    expect(laufStart({ ...KAP, schritte: [] })).toEqual({ refus: { code: KAPITEL_REFUS.ohne_schritte, schritt: null } });
  });
  it("avance étape par étape, finit, et RESTE fini", () => {
    let l = laufStart(KAP);
    expect(laufSchritt(l).id).toBe("a");
    expect(laufStand(l)).toEqual({ schritt: 1, von: 3, erster: true, letzter: false, fertig: false });
    l = laufWeiter(l); expect(laufSchritt(l).id).toBe("b");
    l = laufWeiter(l); expect(laufStand(l).letzter).toBe(true);
    l = laufWeiter(l); expect(l.fertig).toBe(true);
    expect(laufWeiter(l)).toBe(l);
  });
  it("revenir : de la fin vers la dernière étape, jamais avant la première", () => {
    let l = laufWeiter(laufWeiter(laufWeiter(laufStart(KAP))));
    l = laufZurueck(l); expect(l.fertig).toBe(false); expect(laufSchritt(l).id).toBe("c");
    l = laufZurueck(laufZurueck(laufZurueck(l))); expect(laufSchritt(l).id).toBe("a");
  });
  it("la preuve : trois arts, et une étape sans preuve ne se juge PAS (null, jamais vrai)", () => {
    expect(beweisErbracht(KAP.schritte[0], { anker: ["x.eins"] })).toBeNull();
    expect(beweisErbracht(KAP.schritte[1], { anker: [] })).toBe(false);
    expect(beweisErbracht(KAP.schritte[1], { anker: ["x.drei"] })).toBe(true);
    const weg = { beweis: { art: "anker_weg", anker: "m" } };
    expect(beweisErbracht(weg, { anker: ["m"] })).toBe(false);
    expect(beweisErbracht(weg, { anker: [] })).toBe(true);
    const klick = { beweis: { art: "klick", anker: "k" } };
    expect(beweisErbracht(klick, { klick: "k" })).toBe(true);
    expect(beweisErbracht(klick, { klick: "autre" })).toBe(false);
  });
});

describe("UNIT · le progrès : trois états, l'inconnu n'est pas le vide", () => {
  it("rien d'écrit se lit comme VIDE ; un stockage absent ou abîmé comme INCONNU", () => {
    expect(fortschrittLesen(speicher())).toEqual({});
    expect(fortschrittLesen(null)).toBeNull();
    const s = speicher(); s.setItem(FORTSCHRITT_KEY, "{abîmé");
    expect(fortschrittLesen(s)).toBeNull();
    s.setItem(FORTSCHRITT_KEY, "[1,2]");
    expect(fortschrittLesen(s)).toBeNull();
  });
  it("un chapitre vu se compte et se date ; revu, il est « wiederholt »", () => {
    const s = speicher();
    const eins = fortschrittMerken(s, "k1", { jetzt: "2026-10-02T03:00:00.000Z" });
    expect(eins).toEqual({ k1: { gesehen: 1, zuletzt: "2026-10-02T03:00:00.000Z" } });
    expect(kapitelStand(eins, "k1")).toBe("gesehen");
    expect(kapitelStand(eins, "k2")).toBe("offen");
    expect(kapitelStand(fortschrittMerken(s, "k1"), "k1")).toBe("wiederholt");
    expect(kapitelStand(null, "k1")).toBeNull();
  });
  it("un stockage qui refuse rend null, et rien n'est prétendu écrit", () => {
    expect(fortschrittMerken(speicher({ verweigert: true }), "k1")).toBeNull();
    expect(fortschrittMerken(speicher(), " ")).toBeNull();
  });
  it("le compte d'un profil : mesuré, ou dit non mesuré", () => {
    const liste = [{ id: "k1" }, { id: "k2" }];
    expect(profilStand({ k1: { gesehen: 2 } }, liste)).toEqual({ gemessen: true, von: 2, gesehen: 1 });
    expect(profilStand(null, liste)).toEqual({ gemessen: false, gesehen: null, von: 2 });
  });
});

describe("UNIT · le monde d'exercice : l'ordre de mission", () => {
  it("poser l'ordre lève la démonstration, et se relit", () => {
    const s = speicher();
    expect(auftragSetzen(s, { profil: "einsatzleiter", kapitel: "el-wochenplan" })).toBe(true);
    expect(s.getItem(DEMO_KEY)).toBe("1");
    expect(auftragLesen(s)).toEqual({ profil: "einsatzleiter", kapitel: "el-wochenplan", von: "echt" });
  });
  it("un stockage qui refuse : pas d'ordre, donc pas de rechargement à l'aveugle", () => {
    expect(auftragSetzen(speicher({ verweigert: true }), { profil: "lohn" })).toBe(false);
    expect(auftragSetzen(speicher(), { profil: "" })).toBe(false);
    expect(auftragLesen(null)).toBeNull();
  });
  it("un ordre abîmé ou sans profil ne vaut rien", () => {
    const s = speicher(); s.setItem(AUFTRAG_KEY, "{");
    expect(auftragLesen(s)).toBeNull();
    s.setItem(AUFTRAG_KEY, JSON.stringify({ kapitel: "x" }));
    expect(auftragLesen(s)).toBeNull();
  });
  it("quitter : venu du vrai monde, la démonstration tombe ; venu d'une démonstration, elle reste", () => {
    const echt = speicher(); auftragSetzen(echt, { profil: "lohn", von: "echt" });
    expect(auftragBeenden(echt)).toBe("neu_laden");
    expect(echt.getItem(DEMO_KEY)).toBeNull(); expect(echt.getItem(AUFTRAG_KEY)).toBeNull();
    const demo = speicher(); auftragSetzen(demo, { profil: "lohn", von: "demo" });
    expect(auftragBeenden(demo)).toBe("bleiben");
    expect(demo.getItem(DEMO_KEY)).toBe("1"); expect(demo.getItem(AUFTRAG_KEY)).toBeNull();
  });
  it("le rôle d'exercice : un bureau garde son profil, un Mitarbeiter joue celui de la démonstration", () => {
    expect(demoRolle("lohn", [])).toBe("d:lohn");
    const ma = [{ name: "A B" }, { name: "Enno Sandmark", setupOk: true }];
    expect(demoRolle(PROFIL_MITARBEITER, ma)).toBe("m:Enno Sandmark");
    expect(demoRolle(PROFIL_MITARBEITER, [{ name: "A B" }, { name: "C D", setupOk: true }])).toBe("m:C D");
    expect(demoRolle(PROFIL_MITARBEITER, [])).toBeNull();
    expect(demoRolle("", ma)).toBeNull();
  });
  it("le profil d'une session, et l'ancre qui ouvre une vue", () => {
    expect(profilVon({ role: "ma", name: "X" })).toBe(PROFIL_MITARBEITER);
    expect(profilVon({ role: "dispo", drole: "qm" })).toBe("qm");
    expect(profilVon(null)).toBeNull();
    expect(sichtAnker(PROFIL_MITARBEITER, "plan")).toBe("ma-tab-plan");
    expect(sichtAnker("einsatzleiter", "plan")).toBe("menue-eintrag-plan");
    expect(sichtAnker("lohn", "")).toBeNull();
  });
  it("l'invitation de la première fois : une fois, et jamais à l'aveugle", () => {
    const s = speicher();
    expect(schonAngeboten(s)).toBe(false);
    expect(angebotenMerken(s)).toBe(true);
    expect(schonAngeboten(s)).toBe(true);
    expect(schonAngeboten(null)).toBeNull();
    expect(angebotenMerken(speicher({ verweigert: true }))).toBe(false);
  });
});

// ------------------------------------------------------------
//  KETTE · les chapitres du dépôt.
// ------------------------------------------------------------
function quellen(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === "__tests__" || e.name === "node_modules") continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) quellen(p, out);
    else if (/\.(jsx|js)$/.test(e.name)) out.push(p);
  }
  return out;
}
const ALLES = quellen(SRC).filter((p) => !p.includes(path.join("lib", "tutorial"))).map((p) => fs.readFileSync(p, "utf8")).join("\n");

/** Une ancre existe si la source la pose en toutes lettres, si elle la passe
 *  à un composant qui la pose (`anker="…"`), ou par un préfixe suivi d'un
 *  identifiant (« ma-tab- » + id, « planung.reiter- » + id). */
// C2-ROUGES-SUITE (21.12) : le même verdict, mémorisé par ancre (beaucoup de chapitres citent les mêmes ancres) — le cas « zéro ancre
// citée et absente » passait 15,6 s seul et dépassait le délai de 20 s sous la charge de la suite complète.
const ANKER_GESEHEN = new Map();
function ankerExistiert(a) {
  if (!ANKER_GESEHEN.has(a)) ANKER_GESEHEN.set(a, ankerSuchen(a));
  return ANKER_GESEHEN.get(a);
}
function ankerSuchen(a) {
  if (ALLES.includes('data-anker="' + a + '"')) return true;
  if (ALLES.includes(' anker="' + a + '"')) return true;
  for (let i = a.length - 1; i > 2; i -= 1) {
    if (!/[-.]/.test(a[i - 1])) continue;
    if (ALLES.includes('data-anker={"' + a.slice(0, i) + '"')) return true;
    if (ALLES.includes("data-anker={`" + a.slice(0, i) + "${")) return true;   // le même préfixe, écrit en gabarit (`ln.bereich-${b.id}`)
  }
  // 11.11.2026 (audit mod-tutorial) : QUATRIÈME forme, celle des tuiles « Bereiche » d'un module.
  // `ModulBereiche` pose `${anker}.bereich-${b.id}` : l'ancre existe si un composant reçoit cette
  // racine (`anker="material"`), si la tuile compose bien ce nom, ET si un Bereich porte cet id.
  const m = /^([a-z]+)\.bereich-([a-z]+)$/.exec(a);
  if (m) {
    return ALLES.includes(' anker="' + m[1] + '"') && ALLES.includes("data-anker={`${anker}.bereich-${b.id}`}")
      && new RegExp('\\{ id: "' + m[2] + '", (icon|ic): ').test(ALLES);
  }
  return false;
}

describe("KETTE · chaque chapitre du dépôt tient debout", () => {
  const alle = alleKapitel();
  it("témoin positif : il y a des chapitres, et la recherche d'ancres sait trouver ET manquer", () => {
    expect(alle.length).toBeGreaterThanOrEqual(8);
    expect(ankerExistiert("ma-tabbar")).toBe(true);
    expect(ankerExistiert("ma-tab-plan")).toBe(true);
    expect(ankerExistiert("es-gibt-mich.nicht")).toBe(false);
    expect(ankerExistiert("material.bereich-lager"), "tuile Bereich d'un module").toBe(true);
    expect(ankerExistiert("material.bereich-gibtsnicht"), "Bereich inconnu").toBe(false);
    expect(ankerExistiert("gibtsnicht.bereich-lager"), "racine que personne ne reçoit").toBe(false);
  });
  it("tous bien formés, identifiants uniques, profil connu", () => {
    const ids = new Set();
    for (const k of alle) {
      expect(kapitelPruefen(k), k.id).toBeNull();
      expect(ids.has(k.id), "identifiant en double : " + k.id).toBe(false); ids.add(k.id);
      expect(PROFILE, k.id).toContain(k.profil);
      expect(k.minuten >= 1 && k.minuten <= 3, k.id + " : une à trois minutes").toBe(true);
      expect(kapitelNach(k.profil, k.id)).toBe(k);
    }
  });
  it("zéro ancre citée et absente de la source", () => {
    const fehlend = [];
    for (const k of alle) {
      for (const a of kapitelAnker(k)) if (!ankerExistiert(a)) fehlend.push(k.id + " → " + a);
      const tor = sichtAnker(k.profil, k.sicht);
      if (!ankerExistiert(tor)) fehlend.push(k.id + " → (vue) " + tor);
    }
    expect(fehlend).toEqual([]);
  });
  it("les seize profils ont leurs trois lignes ; ceux du bureau sont ceux de la matrice", () => {
    expect(PROFILE.length).toBe(16);
    for (const p of PROFILE) {
      expect(PROFIL_TEXT[p].zeilen.length, p).toBeGreaterThanOrEqual(1);
      expect(PROFIL_TEXT[p].zeilen.length, p).toBeLessThanOrEqual(3);
    }
    expect(PROFILE.filter((p) => p !== PROFIL_MITARBEITER).sort()).toEqual(Object.keys(DROLE_LABEL).sort());
    for (const p of Object.keys(DROLE_LABEL)) expect(PROFIL_TEXT[p].name, p).toBe(DROLE_LABEL[p]);
  });
  it("un profil sans chapitre rend une liste VIDE, jamais null", () => {
    // 02.10.2026 · Wortlaut 373 : tous les profils de la matrice ont désormais des
    // chapitres (les leurs, puis le Kompass et l assistant) ; la règle se tient
    // sur un profil qui n existe pas.
    expect(kapitelFuer("es-gibt-mich-nicht")).toEqual([]);
    expect(kapitelFuer(null)).toEqual([]);
  });
  });

// ------------------------------------------------------------
//  KETTE · le monde d'exercice que le Tutorial ouvre.
// ------------------------------------------------------------
describe("KETTE · la démonstration que le Tutorial ouvre", () => {
  const DEMO = fs.readFileSync(path.join(SRC, "lib", "demoData.js"), "utf8");
  const STYLES = fs.readFileSync(path.join(SRC, "styles.js"), "utf8");
  it("Wortlaut 350 : aucun des cinq anciens noms ne revient dans la source", async () => {
    const { ersetze } = await import("../../../../scripts/demo/namen-ersetzen.mjs");
    expect(ersetze("Enno Sandmark, enno-sandmark").n, "témoin : un texte propre ne bouge pas").toBe(0);
    expect(ersetze(["Dan", "iel Heb", "inger"].join("")).n, "témoin : l'ancien nom est bien reconnu").toBe(2);
    expect(ersetze(DEMO).n).toBe(0);
    for (const k of alleKapitel()) expect(ersetze(JSON.stringify(k)).n, k.id).toBe(0);
  });
  it("Wortlaut 351 : la semaine courante porte des postes OUVERTS, sinon « Woche vorschlagen » n'a rien à proposer", () => {
    expect(DEMO).toMatch(/B\("Germersheim Bf"/);
    expect((DEMO.match(/\["\d{3} [A-ZÜ]+",""\]/g) || []).length).toBeGreaterThanOrEqual(3);
  });
  it("Wortlaut 348 et Wortlaut 349 : le plan est horizontal au téléphone COMME au bureau", () => {
    // Au bureau : sept colonnes, sans requête de média.
    expect(STYLES).toMatch(/\n\.wm-grid\{display:grid;grid-template-columns:repeat\(7,minmax\(168px,1fr\)\)/);
    // Au téléphone : sept colonnes encore, plus larges ; jamais « un jour par rangée ».
    expect(STYLES).toMatch(/\.wm-grid\{grid-template-columns:repeat\(7,270px\);min-width:max-content/);
    expect(STYLES).not.toMatch(/\.wm-grid\{grid-template-columns:minmax\(0,1fr\)/);
  });
});

// ------------------------------------------------------------
//  KETTE · Wortlaut 357 — un vrai compte ne reste jamais enfermé.
// ------------------------------------------------------------
describe("KETTE · Wortlaut 357 : le rôle d'exercice se prend dans l'app, avant ses écrans de repli", () => {
  const APP = fs.readFileSync(path.join(SRC, "legacy", "App.jsx"), "utf8");
  it("l'effet qui pose le rôle vit dans App.jsx, et quitte le Tutorial s'il ne peut pas le poser", () => {
    expect(APP).toMatch(/if\(rolle\)applyDemoRole\(rolle\);else tutorialBeenden\(\);/);
    expect(APP.indexOf("if(rolle)applyDemoRole(rolle)")).toBeLessThan(APP.indexOf("const maOhneAkte="));
  });
  it("les écrans de repli portent la sortie : le bandeau du Tutorial est dans la bannière commune", () => {
    expect(APP).toMatch(/tutAuftrag&&demoOn&&!session\?<TutorialLeiste onUebersicht=\{tutorialBeenden\}\/>/);
  });
  it("l'hôte se monte avec un ordre de mission, même sans session", () => {
    expect(APP).toMatch(/\{\(session\|\|tutAuftrag\)&&<TutorialHost /);
  });
});
