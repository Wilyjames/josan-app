// ============================================================
//  BANC · HOTFIX 19.11 — PLANUNG NACH VERTRAG : la porte de la cellule
//  (modèle : src/modules/assistent/__tests__/arbzg-zelle.test.js), la
//  pastille à l'écran, et AUS = l'écran d'hier.
//
//  Monde inventé : « Kontingent Testperson », 10 h/Woche réglées ; un Kasten
//  du lundi au vendredi 07:00–11:00 (elle y est lundi et mardi : 8 h) ; un
//  second Kasten mercredi 07:00–10:00.
//   - poser le mercredi du 2e Kasten : 11 h = +10 %  → toleranz, passe ;
//   - poser le mercredi du 1er Kasten : 12 h = +20 % → ueber ;
//       blocage AUS : passe, avertissement ; blocage AN : refusé (0 écriture),
//       sauf déblocage de l'Einsatzleitung pour (personne, semaine).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { emptyBlock, weekAuslastung } from "../../woche.js";
import { schalterLeserSetzen } from "../../schalterKarte.js";
import { kontingentZelle, kontingentFuerName, kontingentFreigabeVormerken, _kontingentFreigabenLeeren,
  KONTINGENT_SCHALTER, KONTINGENT_SPERRE_SCHALTER, STUFE, wocheMitZelle } from "../vertragsKontingent.js";
import KontingentMarke from "../../../modules/einsatzsteuerung/components/KontingentMarke.jsx";

const NAME = "Kontingent Testperson";
const OHNE = "Ohnevertrag Testperson";
const MI = 2;
const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
function kasten(stunden, namenJeTag = {}, zeilen = 2) {
  const b = emptyBlock();
  for (const [d, u] of Object.entries(stunden)) { b.titles[d] = "Musterstadt"; b.days[d] = { ...b.days[d], uhrzeit: u, kunde: "Musterbahn" }; }
  b.pers = Array.from({ length: zeilen }, (_, z) => ({ perDay: Array.from({ length: 7 }, (_, d) =>
    (stunden[d] ? { ...leer(), funktion: "100 SI", gemeldet: (z === 0 && namenJeTag[d]) || "" } : leer())) }));
  return b;
}
const WOCHE = () => ({ tag: "KW47", monday: new Date(2026, 10, 16).toISOString(), blocks: [
  kasten({ 0: "07:00-11:00", 1: "07:00-11:00", 2: "07:00-11:00", 3: "07:00-11:00", 4: "07:00-11:00" }, { 0: NAME, 1: NAME }),
  kasten({ [MI]: "07:00-10:00" }),
] });
const SD = { mitarbeiter: [{ id: "ma-k-1", name: NAME }, { id: "ma-k-2", name: OHNE }],
  vertragsWochenstunden: { "ma-k-1": [{ ab: "2026-01-01", stunden: 10 }] } };

const karteAn = (sperre) => ({ [KONTINGENT_SCHALTER]: "an", ...(sperre ? { [KONTINGENT_SPERRE_SCHALTER]: "an" } : {}) });
const recht = (darf) => () => darf;
/** Le geste de l'écran (`setP`) : l'essai, puis l'écriture si permis. */
function geste({ bi, pi = 1, d = MI, wert = NAME, feld = "gemeldet", drole = "einsatzleiter", darf = false, week = WOCHE() }) {
  const r = kontingentZelle({ week, bi, pi, d, feld, wert, sd: SD, drole, recht: recht(darf) });
  return { ...r, schreibungen: r.erlaubt ? 1 : 0, week };
}

let karte = {};
beforeEach(() => { karte = {}; schalterLeserSetzen(() => karte); _kontingentFreigabenLeeren(); });
afterEach(() => { schalterLeserSetzen(null); _kontingentFreigabenLeeren(); });

describe("le monde du banc", () => {
  it("lundi + mardi = 8 h ; 07:00–10:00 = 3 Std.", () => {
    const w = WOCHE();
    expect(weekAuslastung(w)["kontingent testperson"]).toBe(480);
    expect(weekAuslastung(wocheMitZelle(w, 1, 0, MI, "gemeldet", NAME))["kontingent testperson"]).toBe(660);
  });
});

describe("AUS (défaut) : la porte se tait, l'écran est celui d'hier", () => {
  it("aucune clé : FREI, aucun texte, aucune pastille — même au-delà de +15 %", () => {
    const r = geste({ bi: 0 });
    expect(r).toMatchObject({ erlaubt: true, stufe: null, text: "", art: null });
    expect(kontingentFuerName({ week: WOCHE(), sd: SD, name: NAME })).toBeNull();
  });
  it("AUS ne lit RIEN (Stammdaten piégées)", () => {
    const piege = new Proxy({}, { get() { throw new Error("lu sous AUS"); } });
    expect(kontingentZelle({ week: WOCHE(), bi: 0, pi: 1, d: MI, feld: "gemeldet", wert: NAME, sd: piege }).erlaubt).toBe(true);
    expect(kontingentFuerName({ week: WOCHE(), sd: piege, name: NAME })).toBeNull();
  });
  it("seule la clé de blocage, sans la clé principale : rien", () => {
    karte = { [KONTINGENT_SPERRE_SCHALTER]: "an" };
    expect(geste({ bi: 0 })).toMatchObject({ erlaubt: true, art: null, text: "" });
  });
  it("une autre valeur que « an » (ein, true) : AUS", () => {
    for (const v of ["ein", "true", "AN"]) { karte = { [KONTINGENT_SCHALTER]: v, [KONTINGENT_SPERRE_SCHALTER]: v }; expect(geste({ bi: 0 }).art).toBeNull(); }
  });
});

describe("AN, blocage AUS : messages et avertissement, rien n'est refusé", () => {
  beforeEach(() => { karte = karteAn(false); });
  it("+10 % : passe (1 écriture), message de tolérance", () => {
    const r = geste({ bi: 1, pi: 0 });
    expect(r.schreibungen).toBe(1);
    expect(r.stufe).toBe(STUFE.TOLERANZ);
    expect(r.text).toBe("11,0 Std. / 10,0 Std. Vertrag (+10 %), im Toleranzbereich 15 %");
    expect(r.art).toBe("info");
  });
  it("+20 % : passe (1 écriture), avertissement net", () => {
    const r = geste({ bi: 0 });
    expect(r.schreibungen).toBe(1);
    expect(r.stufe).toBe(STUFE.UEBER);
    expect(r.art).toBe("warn");
    expect(r.text).toBe("12,0 Std. / 10,0 Std. Vertrag (+20 %) — über dem Toleranzbereich 15 %");
  });
  it("sans contrat : passe, alerte « Kein Vertrag hinterlegt »", () => {
    const r = geste({ bi: 0, wert: OHNE });
    expect(r.schreibungen).toBe(1);
    expect(r.stufe).toBe(STUFE.OHNE_VERTRAG);
    expect(r.text).toBe("Kein Vertrag hinterlegt — Wochenkontingent in den Stammdaten festlegen");
  });
  it("retirer un nom ne dit rien", () => {
    expect(geste({ bi: 0, pi: 0, d: 0, wert: "" })).toMatchObject({ erlaubt: true, art: null });
  });
});

describe("AN, blocage AN : au-delà de +15 % l'affectation est refusée", () => {
  beforeEach(() => { karte = karteAn(true); });
  it("Einsatzplanung sans le droit : 0 écriture, le message dit pourquoi", () => {
    const r = geste({ bi: 0, drole: "teamleiter", darf: false });
    expect(r.schreibungen).toBe(0);
    expect(r.freigabeMoeglich).toBe(false);
    expect(r.text).toContain("Freigabe durch die Einsatzleitung nötig");
  });
  it("l'Einsatzleitung (droit de déblocage) : refusé aussi, mais l'écran peut demander le déblocage", () => {
    const r = geste({ bi: 0, drole: "einsatzleiter", darf: true });
    expect(r.schreibungen).toBe(0);
    expect(r.freigabeMoeglich).toBe(true);
    expect(r).toMatchObject({ maRef: "ma-k-1", woche: "KW47", name: NAME });
  });
  it("débloqué pour CETTE personne et CETTE semaine : passe (1 écriture), avec l'avertissement", () => {
    kontingentFreigabeVormerken({ maRef: "ma-k-1", woche: "KW47", von: "Einsatzleitung Test", name: NAME });
    const r = geste({ bi: 0, drole: "teamleiter" });
    expect(r.schreibungen).toBe(1);
    expect(r.text).toContain("freigegeben");
  });
  it("un déblocage d'une autre semaine ne vaut pas", () => {
    kontingentFreigabeVormerken({ maRef: "ma-k-1", woche: "KW48", von: "Einsatzleitung Test" });
    expect(geste({ bi: 0, drole: "teamleiter" }).schreibungen).toBe(0);
  });
  it("la tolérance (+10 %) n'est jamais bloquée", () => {
    expect(geste({ bi: 1, pi: 0 }).schreibungen).toBe(1);
  });
  it("un geste qui n'ajoute pas d'heures à une personne déjà au-delà ne se bloque pas", () => {
    const w = wocheMitZelle(WOCHE(), 0, 0, MI, "gemeldet", NAME);   // 12 h déjà au plan
    expect(geste({ bi: 0, pi: 0, d: MI, wert: NAME, week: w }).schreibungen).toBe(1);
  });
  it("sans contrat : alerte, jamais de blocage", () => {
    expect(geste({ bi: 0, wert: OHNE }).schreibungen).toBe(1);
  });
  it("l'essai ne touche pas la semaine de l'écran", () => {
    const w = WOCHE(); const avant = JSON.stringify(w);
    geste({ bi: 0, week: w });
    expect(JSON.stringify(w)).toBe(avant);
  });
});

describe("l'écran : la pastille", () => {
  it("AN : la pastille dit le quota, la cellule dit le message entier", () => {
    karte = karteAn(false);
    const w = wocheMitZelle(WOCHE(), 1, 0, MI, "gemeldet", NAME);
    const u = kontingentFuerName({ week: w, sd: SD, name: NAME });
    const kurz = renderToStaticMarkup(h(KontingentMarke, { urteil: u }));
    expect(kurz).toContain('data-stufe="toleranz"');
    expect(kurz).toContain("11,0 / 10,0 h (+10 %)");
    expect(renderToStaticMarkup(h(KontingentMarke, { urteil: u, voll: true }))).toContain("11,0 Std. / 10,0 Std. Vertrag (+10 %), im Toleranzbereich 15 %");
    const o = renderToStaticMarkup(h(KontingentMarke, { urteil: kontingentFuerName({ week: w, sd: SD, name: OHNE }), voll: true }));
    expect(o).toContain("Kein Vertrag hinterlegt — Wochenkontingent in den Stammdaten festlegen");
  });
  it("AUS : rien n'est rendu", () => {
    expect(renderToStaticMarkup(h(KontingentMarke, { urteil: kontingentFuerName({ week: WOCHE(), sd: SD, name: NAME }) }))).toBe("");
  });
  it("App.jsx : la porte est demandée APRÈS ArbZG, dans l'essai à blanc ET dans setP ; la pastille d'hier reste seule sous AUS", () => {
    const src = fs.readFileSync(path.join(process.cwd(), "src/legacy/App.jsx"), "utf8");
    const essai = src.indexOf("const zellePruefen=");
    const setp = src.indexOf("const setP=(bi,pi,d,f,v)=>{");
    expect(src.indexOf("kontingentZelle({week,bi,pi,d,feld,wert,", essai)).toBeGreaterThan(src.indexOf("arbzgZelle({week,bi,pi,d,feld,wert,drole", essai));
    expect(src.indexOf("kontingentZelle({week,bi,pi,d,feld:f,wert:v,", setp)).toBeGreaterThan(src.indexOf("arbzgZelle({week,bi,pi,d,feld:f,wert:v,drole", setp));
    expect(src).toContain("return km?<>{sigma}{km}</>:sigma;");
    expect(src).toContain("if(!wh)return km;");
  });
});
