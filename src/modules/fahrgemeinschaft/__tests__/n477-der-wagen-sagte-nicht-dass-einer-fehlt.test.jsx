// ============================================================
//  n°477 — L'ÉQUIPAGE NE DISAIT PAS QU'IL MANQUAIT QUELQU'UN.
//
//  Trouvé le 12.10.2026 en contrôlant l'héritage du lot K8 (constat VT2609
//  n°80 : « un équipage formé par l'analyse n'accueille personne sans être
//  défait, et ne dit pas qu'il manque quelqu'un : la carte affiche "2 👥"
//  sans dire que le plan en attend trois »).
//
//  CE QUI SE PASSAIT. La carte d'un équipage décidé comptait ses MEMBRES
//  (`1 + f.mitfahrer.length`) et s'arrêtait là. L'Einsatzleitung lisait donc
//  une voiture organisée, et le troisième homme du plan restait sans transport
//  sans que rien ne le nomme — ni sur la carte, ni ailleurs.
//
//  POURQUOI CE N'EST PAS UN MOTIF DE `fgAktualitaet`, et c'est le cœur du
//  correctif : un motif de cette lecture fait basculer l'équipage en
//  « Problem » (la ronde d'actualité du repository) et INTERDIT sa
//  confirmation (« Nicht mehr aktuell »). Un homme planifié qui ne monte pas
//  n'est pas une panne — il vient par ses moyens, ou une seconde voiture
//  l'emmène. Ce fait est donc une LECTURE à part, qui ne décide rien.
//
//  ET ELLE EXISTAIT DÉJÀ, recopiée à la main dans `menue.js` (`ohnePlatz`),
//  où elle ne vivait que dans l'ombre d'un AUTRE fait : le compas ne regarde
//  un équipage que si quelqu'un a QUITTÉ le plan. Un équipage auquel il
//  manque simplement un homme ne produisait rien, nulle part. La lecture sort
//  dans `logic.js`, le compas l'appelle au lieu de la refaire, et la carte la
//  montre.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { setActiveLang } from "../../../i18n.js";
import { fgNichtDabei, fgAktualitaet } from "../logic.js";
import { fahrtNachPlanaenderungListe } from "../menue.js";
import FgVorschlaege from "../components/FgVorschlaege.jsx";

const LOGIC = readFileSync(new URL("../logic.js", import.meta.url), "utf8");
const MENUE = readFileSync(new URL("../menue.js", import.meta.url), "utf8");
const KARTE = readFileSync(new URL("../components/FgVorschlaege.jsx", import.meta.url), "utf8");

const DATUM = "2026-12-02";
const BS = "VT2609-B06";
/** L'équipage décidé : deux hommes dans la voiture. */
const FG = { id: "fg-n477", datum: DATUM, baustelle: BS, status: "Bestätigt", plaetze: 4,
  fahrer: { maId: "m01", name: "Anna Bauer" }, mitfahrer: [{ maId: "m02", name: "Bernd Klein" }],
  treffpunkt: "Hof Homburg", abfahrtZeit: "05:30" };
/** Le plan du jour : TROIS hommes sur ce chantier. */
const PLAN = [
  { maId: "m01", name: "Anna Bauer", baustelle: BS, status: "" },
  { maId: "m02", name: "Bernd Klein", baustelle: BS, status: "" },
  { maId: "m03", name: "Cem Yilmaz", baustelle: BS, status: "" },
];

describe("n°477 · la carte de l'équipage nomme l'homme que personne n'emmène", () => {
  it("① LE DÉFAUT, mesuré : le troisième homme n'apparaissait nulle part", () => {
    // La lecture d'actualité, elle, ne voit rien à dire — et c'est normal.
    expect(fgAktualitaet(FG, { eintraege: PLAN }), "aucun motif : rien n'est en panne").toEqual([]);
    // Le compas de la Dispo ne regarde cet équipage que si quelqu'un a QUITTÉ
    // le plan : personne n'est parti, donc il ne dit rien non plus.
    const compas = fahrtNachPlanaenderungListe({
      week: { monday: "2026-11-30T00:00:00.000Z" },
      einsaetze: PLAN.map((p) => ({ ...p, tag: 2 })),
      fahrgemeinschaften: [FG] });
    expect(compas, "le compas se tait").toEqual([]);
  });

  it("② la lecture nomme qui est planifié sans être du voyage", () => {
    expect(fgNichtDabei(FG, { eintraege: PLAN, fahrgemeinschaften: [FG] })).toEqual(["Cem Yilmaz"]);
    // Les membres n'y sont jamais, même sans la liste des équipages.
    expect(fgNichtDabei(FG, { eintraege: PLAN })).toEqual(["Cem Yilmaz"]);
    // Et un équipage complet ne nomme personne.
    const voll = { ...FG, mitfahrer: [...FG.mitfahrer, { maId: "m03", name: "Cem Yilmaz" }] };
    expect(fgNichtDabei(voll, { eintraege: PLAN, fahrgemeinschaften: [voll] })).toEqual([]);
  });

  it("③ elle ne nomme PAS ceux qui sont organisés ailleurs, ni les absents, ni les inconnus du chantier", () => {
    // Cem roule dans une AUTRE voiture du même chantier : il a sa place.
    const andere = { id: "fg-2", datum: DATUM, baustelle: BS, status: "Bestätigt",
      fahrer: { maId: "m03", name: "Cem Yilmaz" }, mitfahrer: [] };
    expect(fgNichtDabei(FG, { eintraege: PLAN, fahrgemeinschaften: [FG, andere] })).toEqual([]);
    // Un homme qui n'est plus là n'a pas besoin de voiture. `niemandVorOrt`
    // est l'autorité de « personne n'est allée sur le chantier » : Storniert
    // et toutes les Ausfallschicht, la payée comprise.
    for (const status of ["Storniert", "Ausfallschicht", "Ausfallschicht bezahlt"]) {
      const weg = PLAN.map((p) => (p.maId === "m03" ? { ...p, status } : p));
      expect(fgNichtDabei(FG, { eintraege: weg }), status).toEqual([]);
    }
    // Un Einsatz sur un AUTRE chantier, ou sans chantier du tout : on ne
    // nomme personne sur une voiture dont on ne sait pas s'il la prend.
    expect(fgNichtDabei(FG, { eintraege: [...PLAN.slice(0, 2),
      { maId: "m04", name: "Dora Falk", baustelle: "VT2609-B01", status: "" },
      { maId: "m05", name: "Emil Groß", baustelle: "", status: "" }] })).toEqual([]);
    // Un équipage sans chantier ou sans jour ne juge rien.
    expect(fgNichtDabei({ ...FG, baustelle: "" }, { eintraege: PLAN })).toEqual([]);
    expect(fgNichtDabei({ ...FG, datum: null }, { eintraege: PLAN })).toEqual([]);
    expect(fgNichtDabei(null, { eintraege: PLAN })).toEqual([]);
  });

  it("④ le compas de la Dispo appelle la MÊME lecture, il ne la refait plus", () => {
    expect(MENUE, "la copie à la main a disparu").not.toMatch(/const ohnePlatz = eintraege\s*\n\s*\.filter/);
    expect(MENUE).toContain("const ohnePlatz = fgNichtDabei(fg, { eintraege, fahrgemeinschaften });");
    expect(LOGIC, "et la lecture dit pourquoi elle n'est pas un motif d'actualité")
      .toContain("POURQUOI CE N'EST PAS UN MOTIF DE `fgAktualitaet`");
    // Le compas garde son fait : avec quelqu'un qui a quitté le plan, il
    // nomme les deux moitiés — le parti et le resté sans place.
    const fall = fahrtNachPlanaenderungListe({
      week: { monday: "2026-11-30T00:00:00.000Z" },
      einsaetze: [{ maId: "m01", name: "Anna Bauer", baustelle: BS, status: "", tag: 2 },
        { maId: "m03", name: "Cem Yilmaz", baustelle: BS, status: "", tag: 2 }],
      fahrgemeinschaften: [FG] });
    expect(fall.length).toBe(1);
    expect(fall[0].weg).toEqual(["Bernd Klein"]);
    expect(fall[0].ohnePlatz).toEqual(["Cem Yilmaz"]);
  });

  it("⑤ la carte le DIT : la place occupée sur la place attendue, et le nom", () => {
    setActiveLang("de");
    const html = renderToStaticMarkup(createElement(FgVorschlaege, {
      datum: DATUM, weeks: [], mitarbeiter: [], fahrgemeinschaften: [FG],
      tagEintraege: PLAN, fahrzeuge: [], vorschlaege: [], toast: () => {},
      drole: "einsatzleiter", akteur: "Einsatzleitung" }));
    expect(html, "la carte de l'équipage est rendue").toContain(BS);
    expect(html, "deux à bord sur trois attendus").toContain("2/3 👥");
    expect(html, "et l'homme est NOMMÉ").toMatch(/nicht dabei[^<]*Cem Yilmaz/);
    expect(KARTE, "le compte nu ne décide plus seul")
      .not.toContain('<span className="wchip slate">{1 + (f.mitfahrer || []).length} 👥</span>');
  });

  it("⑥ équipage complet : la carte reste celle d'avant, un seul chiffre", () => {
    setActiveLang("de");
    const voll = { ...FG, mitfahrer: [...FG.mitfahrer, { maId: "m03", name: "Cem Yilmaz" }] };
    const html = renderToStaticMarkup(createElement(FgVorschlaege, {
      datum: DATUM, weeks: [], mitarbeiter: [], fahrgemeinschaften: [voll],
      tagEintraege: PLAN, fahrzeuge: [], vorschlaege: [], toast: () => {},
      drole: "einsatzleiter", akteur: "Einsatzleitung" }));
    expect(html).toContain("3 👥");
    expect(html, "rien ne manque, donc rien ne s'affiche").not.toContain("nicht dabei");
  });
});
