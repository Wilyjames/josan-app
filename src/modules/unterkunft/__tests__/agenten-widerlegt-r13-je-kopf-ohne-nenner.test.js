// ============================================================
//  03.09.2026 — REJEU FONCTIONNEL D'UN « REFUTE A LA MESURE » (R13).
//
//  LE CAS REJOUE (bilan du 02.09, « les 39 graves refutes ») :
//    « R13 — 800,00 EUR JE KOPF sur une maison ou personne ne dort :
//      kostenJeKopf rend le loyer ENTIER quand le denominateur est nul. »
//  MOTIF DU REFUS D'ALORS : « regle de fond documentee et deja verrouillee
//  par des tests SOLL, pas un bug » — un verdict rendu en LISANT le code
//  (logic.js l.215-219) et les bancs SOLL, jamais en JOUANT l'ecran.
//
//  CE QUE CE BANC FAIT DE PLUS. Le grief de la mesure d'origine ne portait
//  pas sur `kostenJeKopf` mais sur ce que le LECTEUR VOIT : la carte de
//  UnterkunftHaeuser imprimait « 800,00 EUR/Monat · 800,00 EUR je Kopf »
//  sur une maison vide. Le banc precedent
//  (agenten-r13-je-kopf-ohne-nenner.test.js) le verifiait en LISANT le
//  texte du JSX (`toMatch(/koepfe|belegt\s*>/)`) : une garde renommee
//  aurait laisse le banc vert avec l'ecran faux. Ici on REND le composant
//  reel (react-dom/server) et on lit la sortie, pas la source.
//
//  PORTES REELLES EMPRUNTEES :
//    · le magasin de la maison — src/lib/storage.js (MEM), ecriture par
//      `unterkunftRepository.anlegen` / `belegen` / `unterkunftVertrag-
//      Repository.anlegen`, puis relecture par `liste()` ;
//    · le composant de production `UnterkunftHaeuser`, rendu ;
//    · les deux lectures du meme fait : `kostenJeKopf` et `unterkunftImpakt`.
//
//  VERDICT RENDU ICI : SAIN — l'etat denonce (« je Kopf » colle derriere le
//  loyer entier sur une maison sans tete) ne se produit par AUCUNE des
//  portes essayees. Le banc reste comme garde-fou : il rougira le jour ou
//  la carte reprendra le mot « je Kopf » sans denominateur.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo } from "../../../lib/storage.js";
import { unterkunftRepository, unterkunftVertragRepository } from "../repository.js";
// 03.09.2026 (rejeu des « refutes ») — le REPERAGE entre au banc : il est le
// troisieme lecteur de kostenJeKopf, et il ecrit lui aussi le mot « je Kopf ».
import { kostenJeKopf, unterkunftImpakt, monatsKostenAm, koepfeAm, verschwendung } from "../logic.js";
import { heuteIso } from "../../../lib/dates.js";
import UnterkunftHaeuser from "../components/UnterkunftHaeuser.jsx";

const HEUTE = heuteIso();
const AKTEUR = "P-R13-PRUEFER";
const leereDenSpeicher = () => { for (const k of Object.keys(MEM)) delete MEM[k]; };

/** La maison, posee par la VRAIE porte d'ecriture du module. */
async function hausAnlegen({ name, plaetze = 4, bewohner = [] }) {
  const u = await unterkunftRepository.anlegen({ name, typ: "Wohnung",
    adresse: "P-R13-Str. 1", baustelle: "P-R13-BAU", plaetze }, AKTEUR);
  for (const w of bewohner)
    await unterkunftRepository.belegen(u.id, { name: w, von: "2026-01-01", bis: "" }, AKTEUR);
  await unterkunftVertragRepository.anlegen({ unterkunftId: u.id,
    partner: "P-R13-Vermieter", von: "2026-01-01", bis: "", betrag: 800,
    nebenkosten: 0 }, AKTEUR);
  return u.id;
}

async function schirm() {
  const [unterkuenfte, vertraege] = await Promise.all([
    unterkunftRepository.liste(), unterkunftVertragRepository.liste()]);
  return { unterkuenfte, vertraege, html: renderToStaticMarkup(createElement(UnterkunftHaeuser, {
    unterkuenfte, zuordnungen: [], zahlungen: [], vertraege,
    mitarbeiter: [], baustellen: ["P-R13-BAU"], baustellenAdr: {},
    toast: () => {}, akteur: AKTEUR, drole: "verwaltung",
  })) };
}

describe("R13 rejoue · « je Kopf » sur une maison ou personne ne dort", () => {
  beforeEach(() => { leereDenSpeicher(); setDemo(false); });

  it("LE FAIT, pose par les VRAIES portes du module (repository, pas un objet de banc)", async () => {
    const id = await hausAnlegen({ name: "P-R13-LEER" });
    const u = (await unterkunftRepository.liste()).find((x) => x.id === id);
    const vertraege = await unterkunftVertragRepository.liste();
    expect(u, "la maison est bien dans le magasin de la maison").toBeTruthy();
    expect(monatsKostenAm(u, vertraege, HEUTE), "le contrat fait le prix").toBe(800);
    expect(koepfeAm(u, HEUTE, []), "et personne n'y dort").toBe(0);
  });

  it("SAIN — L'ECRAN RENDU ne prononce jamais « je Kopf » sans denominateur", async () => {
    await hausAnlegen({ name: "P-R13-LEER" });
    const { html } = await schirm();
    // La carte de la maison existe bien a l'ecran — sinon l'absence du mot
    // ne prouverait rien.
    expect(html, "la maison est rendue").toContain("P-R13-LEER");
    expect(html, "et son loyer aussi").toMatch(/800[.,]00/);
    // L'ETAT DENONCE : « 800,00 EUR/Monat · 800,00 EUR je Kopf » sur une
    // maison vide. Il ne se produit pas.
    expect(html, "aucun ratio sur zero tete n'est imprime").not.toContain("je Kopf");
  });

  it("SAIN — la meme carte DIT « je Kopf » des qu'il y a une tete : la garde n'est pas un mutisme", async () => {
    const id = await hausAnlegen({ name: "P-R13-VOLL",
      bewohner: ["P-R13-MA-A", "P-R13-MA-B"] });
    const { unterkuenfte, html } = await schirm();
    expect(koepfeAm(unterkuenfte.find((x) => x.id === id), HEUTE, []),
      "deux tetes ce jour").toBe(2);
    expect(html, "avec un denominateur, le mot revient").toContain("je Kopf");
    expect(html, "et le ratio est bien 800/2").toMatch(/400[.,]00/);
  });

  it("SAIN — la regle de fond reste ce qu'elle est : sans tete, la FACTURE, pas un ratio", async () => {
    const id = await hausAnlegen({ name: "P-R13-LEER" });
    const u = (await unterkunftRepository.liste()).find((x) => x.id === id);
    const vertraege = await unterkunftVertragRepository.liste();
    // On ne touche pas `kostenJeKopf` : sans occupant, le montant rendu est
    // le loyer entier (« ca coute, et personne n'y dort »). C'est l'ecran
    // qui a cesse de le presenter comme un ratio.
    expect(kostenJeKopf(u, HEUTE, [], vertraege)).toBe(800);
    expect(unterkunftImpakt([u], HEUTE, [], vertraege).jeKopf,
      "l'autre autorite du meme fait refuse de diviser par zero").toBeNull();
  });

  // ------------------------------------------------------------
  //  03.09.2026 (rejeu des « refutes ») — LE TROISIEME LECTEUR. La carte de
  //  UnterkunftHaeuser n'est pas le seul endroit qui colle le mot « je Kopf »
  //  derriere `kostenJeKopf` : le REPERAGE (`verschwendung`, logic.js l.282)
  //  ecrit la meme phrase dans le texte de ses trouvailles. Le rejeu de la
  //  carte ne dit rien de celui-la — on l'essaie donc aussi, avec les vraies
  //  donnees du magasin.
  // ------------------------------------------------------------
  it("SAIN — le REPERAGE non plus ne dit « je Kopf » sur une maison vide : il dit « fuer niemanden »", async () => {
    await hausAnlegen({ name: "P-R13-LEER" });
    const { unterkuenfte, vertraege } = await schirm();
    const funde = verschwendung(unterkuenfte, { datum: HEUTE, zuordnungen: [], vertraege,
      baustellenAktiv: ["P-R13-BAU"] });
    const leer = funde.find((f) => f.typ === "leer" && f.name === "P-R13-LEER");
    expect(leer, "la maison vide EST reperee — le silence ne serait pas une reponse").toBeTruthy();
    expect(leer.text).toMatch(/f(ü|u)r niemanden/);
    // L'ETAT DENONCE, cherche dans TOUTES les trouvailles de cette maison.
    for (const f of funde.filter((x) => x.name === "P-R13-LEER"))
      expect(f.text, "aucun ratio sur zero tete dans le reperage").not.toContain("je Kopf");
  });

  it("SAIN — et le REPERAGE dit « je Kopf » des qu'il y a une tete (sous-occupation)", async () => {
    await hausAnlegen({ name: "P-R13-UNTER", plaetze: 8, bewohner: ["P-R13-MA-A"] });
    const { unterkuenfte, vertraege } = await schirm();
    const f = verschwendung(unterkuenfte, { datum: HEUTE, zuordnungen: [], vertraege,
      baustellenAktiv: ["P-R13-BAU"] }).find((x) => x.typ === "unterbelegt" && x.name === "P-R13-UNTER");
    expect(f, "1 tete sur 8 places : la sous-occupation est bien vue").toBeTruthy();
    expect(f.text, "avec un denominateur, le mot revient").toContain("je Kopf");
    expect(f.kostenJeKopf, "et c'est le loyer entier pour la seule tete presente").toBe(800);
  });
});
