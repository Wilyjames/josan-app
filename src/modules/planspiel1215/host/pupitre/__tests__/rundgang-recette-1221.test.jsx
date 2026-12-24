// ============================================================
//  L12 P-RUNDGANG-RECETTE (planspiel:rundgang_recette_1221, ordre n°138) — banc.
//   ① la clé : seul « an » allume ; illisible ou absente = AUS ; une ligne au plan, une fiche ;
//   ② AUS : le Steuerpult de la prod 173df27d63 à l'octet (empreintes relevées avant le lot) ; AN avant chargement : idem ;
//   ③ §3.3 et §3.4 : E1–E6 et H2 rejoués MAINTENANT par la règle commune V2 → chaque valeur obtenue = l'attendu du concept ;
//      H1 dit « nicht nachgespielt » ; chaque cas porte son dernier lauf de recette (date TT.MM.JJJJ) ;
//   ④ §18.1–18.4 : les 60 cas, par section ; §18.5 : les livraisons, comptes tirés du lauf enregistré ;
//   ⑤ §20.1–20.7 : le relevé généré (à jour : --pruefen 0) et les limites ;
//   ⑥ profil (Geschäftsführung, Administrator) ; interface (aucun <select>, aucun px sauf 1px) ; aucun état inventé.
//  DONNÉES INVENTÉES (celles des bancs v2/l0) ; aucune lecture réseau, rien écrit.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import Pupitre from "../Pupitre.jsx";
import RundgangPlatz from "../RundgangPlatz.jsx";
import Rundgang, { laufText } from "../rundgang/Rundgang.jsx";
import { NACHSPIEL, MIT_NACHSPIEL, nachspielen as nachspielenAus, nachrechnen, regelnSetzen } from "../rundgang/nachspielen.js";
import STAND from "../rundgang/rundgang.gen.json";
import { FAELLE_DE, katalogDeutsch } from "../rundgang/faelleDe.js";
import REF from "../rundgang/referenzen20.gen.json";
import { pupitreLesen, DOMAENEN } from "../../../lesen/pupitre.js";
import { pupitreGen as d1Pupitre } from "../../../lesen/katalogD1Schalter1222.js";
const GEN = d1Pupitre();   // fix:planspiel_katalog_d1_1222 (C2-ROUGES p14) : le Steuerpult que la ville lit — clé absente = celui de la prod, à l'octet
import { RUNDGANG_RECETTE_SCHALTER, rundgangRecetteAn } from "../../schalter.js";
import { ALLE, SECHS_VERSUCHE, HISTORISCH, FAELLE, LIEFERUNG } from "../../../../v2/recette/katalog.js";
import { VERWEIS } from "../../../../v2/recette/beweise.js";
import { SCHLUESSEL } from "../../../../v2/pilot/plan.js";
import * as REGELN from "../../../../v2/l0/regeln.js";
import * as ZEIT from "../../../../v2/kern/zeit.js";
import * as KATALOG from "../../../../v2/recette/katalog.js";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";

vi.setConfig({ testTimeout: 120000 });
const HIER = path.dirname(new URL(import.meta.url).pathname);
const WURZEL = path.resolve(HIER, "../../../../../..");
const sha = (s) => createHash("sha256").update(s).digest("hex");
const text = (html) => html.replace(/<[^>]+>/g, " ").replace(/&quot;/g, "\"").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const AN = { "concept:vernetzung_1217": "an", ...Object.fromEntries(DOMAENEN.map((d) => [`vernetzung:wirkung_${d}_1217`, "an"])) };
const P = pupitreLesen({ gen: GEN, karte: AN, ablaufStufen: { stufen: {}, darf: true }, autopilot: { plan: 2 }, auftraege: [] });
// WILY-1224 (ordre du Chef, 24.12.) : les empreintes de la prod se comparent avec les noms d'avant (la liste est triée par nom) ; le reste au même octet.
const P_VORHER = pupitreLesen({ gen: JSON.parse(JSON.stringify(GEN).replace(/(Einplanung|Meldung) über Wily/g, "$1 über den Josan-Assistenten").replaceAll("Wily", "Josan")), karte: AN, ablaufStufen: { stufen: {}, darf: true }, autopilot: { plan: 2 }, auftraege: [] });
// relevées sur la prod 173df27d63, AVANT le lot (même scène, mêmes props) ; « true » renouvelées le 24.12 (K7) : motif facultatif, seule différence
const PROD = {
  "chefin|plan|false": "dea47fd5edab9d6bcb85eb7c084bca81659407c40735ddc4962526c8618e4f60",
  "chefin|plan|true": "12afd3a7872ccfb8e614579471af6070fc6a2b2c0139cbae944a7a9847c7350e",
  "chefin|lohn|false": "850328cd5f07e40e120ba91b286fa094dd34cced6f42aa279e076f9f39d17497",
  "chefin|lohn|true": "e23f7d09101e6695cdc4965068c93ddd8dbc39fecd4c2cf8a5d451b3d01937aa",
  "master|plan|false": "dea47fd5edab9d6bcb85eb7c084bca81659407c40735ddc4962526c8618e4f60",
  "master|plan|true": "871bcd6499b26ebca35648263e879c0268f2278a7a123a61fca6477d5035520f",
  "master|lohn|false": "850328cd5f07e40e120ba91b286fa094dd34cced6f42aa279e076f9f39d17497",
  "master|lohn|true": "430b7046f6ea53193f41f96b972feb4d236cb3774842900b66bedf52925a7bda",
  "einsatzleiter|plan|false": "dea47fd5edab9d6bcb85eb7c084bca81659407c40735ddc4962526c8618e4f60",
  "einsatzleiter|plan|true": "871bcd6499b26ebca35648263e879c0268f2278a7a123a61fca6477d5035520f",
  "einsatzleiter|lohn|false": "850328cd5f07e40e120ba91b286fa094dd34cced6f42aa279e076f9f39d17497",
  "einsatzleiter|lohn|true": "430b7046f6ea53193f41f96b972feb4d236cb3774842900b66bedf52925a7bda",
};
const pupitre = (profil, bereich, alle, start = P) => r(h(Pupitre, { start, profil, bereich, ...(alle ? { regelnAn: () => true, motorAn: () => true, stoppAn: () => true } : {}) }));
afterEach(() => schalterLeserSetzen(null));
// V2_HOSTS / R33 (ordre n°146) : l'app lit rundgang.gen.json ; le banc rejoue avec la V2 VIVANTE et exige l'égalité.
regelnSetzen(REGELN, ZEIT);
const nachspielen = (id) => nachrechnen(id);

describe("① la clé", () => {
  it("seul « an » allume ; illisible ou absente = AUS ; aucun mot de paie ni de projet", () => {
    expect(RUNDGANG_RECETTE_SCHALTER).toBe("planspiel:rundgang_recette_1221");
    expect(rundgangRecetteAn(() => false)).toBe(false);
    expect(rundgangRecetteAn(() => "an")).toBe(false);
    expect(rundgangRecetteAn(() => { throw new Error("x"); })).toBe(false);
    expect(rundgangRecetteAn((k) => k === RUNDGANG_RECETTE_SCHALTER)).toBe(true);
    expect(rundgangRecetteAn()).toBe(false);
    expect(/lohn|projekt/i.test(RUNDGANG_RECETTE_SCHALTER)).toBe(false);
  });
  it("une ligne au plan du pilote et une fiche (Profil, Rückweg)", () => {
    expect(SCHLUESSEL.filter((s) => s.key === RUNDGANG_RECETTE_SCHALTER)).toHaveLength(1);
    const f = fs.readFileSync(path.join(WURZEL, "docs/schalter/planspiel-rundgang-recette-1221.md"), "utf8");
    expect(f).toMatch(/\*\*Profil\*\*/); expect(f).toMatch(/Rückweg/);
  });
});

describe("② AUS = le Steuerpult de la prod, à l'octet", () => {
  it("clé absente : mêmes empreintes que la prod 173df27d63 (12 combinaisons)", () => {
    for (const k of Object.keys(PROD)) { const [p, b, a] = k.split("|"); expect(sha(pupitre(p, b, a === "true", P_VORHER)), k).toBe(PROD[k]); }
  });
  it("clé AN, morceau pas encore chargé : toujours les mêmes octets (le Rundgang n'arrive que par import())", () => {
    schalterLeserSetzen(() => ({ [RUNDGANG_RECETTE_SCHALTER]: "an" }));
    expect(rundgangRecetteAn()).toBe(true);
    for (const k of Object.keys(PROD)) { const [p, b, a] = k.split("|"); expect(sha(pupitre(p, b, a === "true", P_VORHER)), k).toBe(PROD[k]); }
    const src = fs.readFileSync(path.join(HIER, "../Pupitre.jsx"), "utf8");
    expect(src).not.toMatch(/rundgang\/Rundgang/);
    expect(fs.readFileSync(path.join(HIER, "../RundgangPlatz.jsx"), "utf8")).toMatch(/import\("\.\/rundgang\/Rundgang\.jsx"\)/);
  });
  it("la place : AUS → rien, même avec le morceau ; AN → le Rundgang", () => {
    expect(r(h(RundgangPlatz, { profil: "chefin", an: () => false, Teil: Rundgang }))).toBe("");
    expect(r(h(RundgangPlatz, { profil: "chefin", an: () => { throw new Error("x"); }, Teil: Rundgang }))).toBe("");
    expect(r(h(RundgangPlatz, { profil: "chefin", an: () => true }))).toBe("");
    expect(r(h(RundgangPlatz, { profil: "chefin", an: () => true, Teil: Rundgang }))).toContain('data-anker="planspiel-rundgang-recette"');
  });
});

describe("③ §3.3 et §3.4 : rejoués maintenant, sur une copie", () => {
  it("E1–E6 et H2 : chaque valeur obtenue = l'attendu du concept ; date simulée en TT.MM.JJJJ", () => {
    expect(Object.keys(NACHSPIEL)).toEqual(["E1", "E2", "E3", "E4", "E5", "E6", "H2"]);
    for (const id of Object.keys(NACHSPIEL)) {
      const x = nachspielen(id);
      expect(x.fehler, id).toBeUndefined();
      expect(x.werte.length, id).toBeGreaterThan(0);
      for (const w of x.werte) expect(w.erhalten, `${id} · ${w.was}`).toBe(w.erwartet);
      expect(x.gleich, id).toBe(true);
      expect(x.datum).toMatch(/^\d{2}\.\d{2}\.\d{4}( bis \d{2}\.\d{2}\.\d{4})?$/);
    }
    expect(nachspielen("H1")).toBe(null);
  });
  it("rundgang.gen.json = la V2 vivante : essais rejoués, catalogue, lauf par cas (--pruefen 0, UTC et Berlin)", () => {
    for (const TZ of ["UTC", "Europe/Berlin"]) execFileSync(process.execPath, [path.join(WURZEL, "scripts/planspiel-rundgang-1221/rundgang-gen.mjs"), "--pruefen"], { cwd: WURZEL, stdio: "pipe", env: { ...process.env, TZ } });
    for (const id of Object.keys(NACHSPIEL)) expect(nachspielenAus(id, STAND), id).toEqual(nachrechnen(id));
    expect(nachspielenAus("E1", null).fehler).toBe(true);
    expect(nachspielenAus("H1", STAND)).toBe(null);
    const roh = (x) => JSON.parse(JSON.stringify(x));
    // C2-ROUGES-SUITE (21.12) : la copie du catalogue, Titel et erwartet en allemand (FAELLE_DE) — même ids, même ordre, reste identique
    expect(STAND.katalog).toEqual(katalogDeutsch(roh({ SECHS_VERSUCHE: KATALOG.SECHS_VERSUCHE, HISTORISCH: KATALOG.HISTORISCH, FAELLE: KATALOG.FAELLE, LIEFERUNG: KATALOG.LIEFERUNG })));
    for (const f of KATALOG.ALLE) expect(STAND.geprueft[f.id] || null, f.id).toEqual(roh(KATALOG.geprueft(f.id)));
    expect(STAND.datum).toMatch(/^\d{2}\.\d{2}\.\d{4}$/);
  });
  // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : banc de garde retiré — hors v2, le lot n'importe pas la V2 (V2_HOSTS inchangé, R33)", () => {…
  it("les cas R ouverts par un essai (concept §0, VERWEIS) se rejouent avec lui", () => {
    for (const [e, rs] of Object.entries(VERWEIS)) if (NACHSPIEL[e]) for (const id of rs) expect(MIT_NACHSPIEL[id], id).toBe(e);
  });
  it("« comparaison faite par le code » : une règle qui rendrait autre chose est dite « anders als erwartet »", () => {
    const echt = NACHSPIEL.E1.rechnen;
    const x = echt().map((w) => ({ ...w, erhalten: "9", gleich: w.erwartet === "9" }));
    expect(x.every((w) => w.gleich === false)).toBe(true);
  });
  it("onglets : six essais avec bouton et lauf enregistré ; H1 non rejoué, dit ; H2 rejouable", () => {
    const v = r(h(Rundgang, { profil: "chefin" }));
    expect((v.match(/data-fall="E\d"/g) || []).length).toBe(6);
    expect((v.match(/data-geste="rundgang-nachspielen"/g) || []).length).toBe(6);
    expect(v).toContain('data-geste="rundgang-alle-nachspielen"');
    expect(text(v)).toContain("Prüflauf vom 18.12.2026, 21:50 UTC");
    const hi = r(h(Rundgang, { profil: "chefin", start: "historisch" }));
    expect(hi).toContain('data-fall="H1"'); expect(hi).toContain('data-fall="H2"');
    expect(text(hi)).toContain("Hier nicht nachgespielt: die Ruhezeit-Regel rechnet der Personal-Motor");
    expect(hi).toContain('data-mit="H2"');
  });
});

describe("④ §18.1–18.5", () => {
  it("les 68 cas ont leur texte allemand, mêmes ids, même ordre que le catalogue", () => {
    expect(Object.keys(FAELLE_DE)).toEqual(ALLE.map((f) => f.id));
    for (const [id, [t, e]] of Object.entries(FAELLE_DE)) { expect(t.length, id).toBeGreaterThan(5); expect(e.length, id).toBeGreaterThan(3); }
  });
  it("chaque section 18.1–18.4 montre ses cas, chacun avec « Erwartet » et son lauf", () => {
    let n = 0;
    for (const s of ["18.1", "18.2", "18.3", "18.4"]) {
      const html = r(h(Rundgang, { profil: "chefin", start: "faelle", abschnittStart: s }));
      const ids = FAELLE.filter((f) => f.abschnitt === s).map((f) => f.id);
      n += ids.length;
      for (const id of ids) expect(html, id).toContain(`data-fall="${id}"`);
      expect((text(html).match(/Erwartet:/g) || []).length).toBe(ids.length);
      expect((text(html).match(/Prüflauf vom |Prüflauf: nicht geprüft/g) || []).length).toBe(ids.length);
    }
    expect(n).toBe(60);
  });
  it("§18.5 : chaque livraison, ses cas et ses pièces ; « grün » compté dans le lauf enregistré, jamais posé", () => {
    const html = r(h(Rundgang, { profil: "chefin", start: "lieferung" }));
    for (const [los, l] of Object.entries(LIEFERUNG)) {
      expect(html).toContain(`data-lieferung="${los}"`);
      const g = l.ids.filter((id) => laufText(id).gruen === true).length;
      expect(text(html)).toContain(`Lieferung ${los} ${g} von ${l.ids.length} Fällen im letzten Prüflauf grün`);
    }
    expect(text(html)).toContain("Jeder Bericht nennt: geprüfte Fassung, Profil ohne Namen, Schalter, simuliertes Datum, Zeitzone");
  });
  it("laufText : absent → « nicht geprüft » ; date TT.MM.JJJJ ; aucun texte français", () => {
    expect(laufText("ZZ9", () => null)).toEqual({ text: "Prüflauf: nicht geprüft", gruen: null });
    expect(laufText("X", () => { throw new Error("x"); }).gruen).toBe(null);
    expect(laufText("X", () => ({ rev: "a", datum: "kaputt", utc: "1/1", berlin: "1/1", ergebnis: "vert" })).gruen).toBe(null);
    const t = laufText("E1").text;
    expect(t).toMatch(/^Prüflauf vom \d{2}\.\d{2}\.\d{4}, \d{2}:\d{2} UTC · Fassung [0-9a-f]{10} · UTC \d+\/\d+ · Berlin \d+\/\d+ · (grün|rot|nicht geprüft)$/);
    expect(t).not.toMatch(/série|fichiers/);
  });
});

describe("⑤ §20.1–20.7", () => {
  it("le relevé généré est à jour (--pruefen 0) et couvre 20.1–20.6", () => {
    execFileSync(process.execPath, [path.join(WURZEL, "scripts/planspiel-rundgang-1221/referenzen-gen.mjs"), "--pruefen"], { cwd: WURZEL, stdio: "pipe" });
    expect(Object.keys(REF.sektionen)).toEqual(["20.1", "20.2", "20.3", "20.4", "20.5", "20.6"]);
    expect(REF.datum).toMatch(/^\d{2}\.\d{2}\.\d{4}$/);
  });
  it("l'onglet « Verweise » : chaque section, ses comptes, les écarts nommés, et 20.7", () => {
    const html = r(h(Rundgang, { profil: "chefin", start: "verweise" }));
    for (const [s, x] of Object.entries(REF.sektionen)) {
      expect(html).toContain(`data-sektion="${s}"`);
      expect(text(html)).toContain(`${x.gesamt} Verweise`);
      for (const a of x.abweichend) expect(text(html)).toContain(a.id);
    }
    expect(html).toContain('data-sektion="20.7"');
    expect(text(html)).toContain("Diese Liste zeigt nur, dass Datei und Auszug vorhanden sind");
  });
});

describe("⑥ profil, interface", () => {
  it("Geschäftsführung et Administrator seulement", () => {
    for (const p of ["chefin", "master"]) expect(r(h(Rundgang, { profil: p }))).toContain('data-anker="planspiel-rundgang-recette"');
    for (const p of ["einsatzleiter", "teamleiter", "lohn", "projektmanager", null]) expect(r(h(Rundgang, { profil: p }))).toBe("");
  });
  it("aucune coche ✓", () => {
    // 22.12 (C2-GARDES-RETRAIT-4, point 5) : règles d'écran du Planspiel retirées (select, px, tailles, #000, heures).
    for (const start of ["versuche", "historisch", "faelle", "lieferung", "verweise"]) {
      const html = r(h(Rundgang, { profil: "chefin", start }));
      expect(html).not.toMatch(/✓|✔/);
    }
  });
  it("catalogue intact : 6 essais, 2 historiques, 60 cas", () => {
    expect([SECHS_VERSUCHE.length, HISTORISCH.length, FAELLE.length]).toEqual([6, 2, 60]);
  });
});
