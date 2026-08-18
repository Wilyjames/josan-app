// ============================================================
//  DÉFAUT n°262 — ON POUVAIT CLASSER UN DOCUMENT DANS UN DOSSIER QUE
//  PERSONNE NE PEUT OUVRIR.
//
//  MESURÉ EN PRODUCTION le 19.08 (Baustellen-Postfach, KW 07 ·
//  15.02-21.02.27) : `Baustelle (Name) = T12-C` + Zeitraum 15.02→21.02.27
//  annonçait « 🎯 1 BAUSTELLE », alors que le sélecteur de dossiers de cette
//  semaine n'offre QUE `15.02-21.02.27|1` (T12-B) et `|3` (T12-D-APRES).
//  Le seul jour planifié de T12-C (Mi 17.02, 08:00-16:00) est `Storniert`.
//
//  FAMILLE (ii) — une valeur que personne ne lit. Deux fonctions du MÊME
//  module donnaient deux définitions du « jour actif » : `postfachBaustellen`
//  applique le n°116 (« un jour storniert ne compte plus dans le dossier »),
//  `zielBaustellen` ne regardait pas le statut. Ce qu'on déposait était écrit
//  pour de bon — LN « liegt vor », Rechnung rattachée, coches `ln`/`re`
//  posées SUR LE JOUR ANNULÉ — sans qu'aucun écran ne puisse le montrer.
//
//  VALEURS ATTENDUES : elles viennent du Wortlaut n°116 (« lorsqu'un Schicht
//  est storniert … tout ce qui le concerne est storniert dans TOUTE
//  l'application ») et de la fonction voisine qui l'applique déjà — jamais du
//  code corrigé.
//
//  ÉTAGE UNIT  : la règle par la surface exportée du module (`zielBefund`,
//                `zielBaustellen`).
//  ÉTAGE KETTE : les VRAIS modules voisins — `postfachBaustellen` (le lecteur
//                qui ouvre le dossier) en aval, et `emptyBlock`/`lib/woche.js`
//                (le producteur de la semaine réelle) en amont.
//                INVARIANT : ciblable ⇒ le dossier existe.
// ============================================================
import { describe, it, expect } from "vitest";
import { emptyBlock } from "../../../lib/woche.js";
import { zielBefund, zielBaustellen, postfachBaustellen } from "../logic.js";

// La semaine mesurée en production, réduite à ce qui décide : deux Kästen —
// l'un annulé le seul jour qu'il porte (T12-C, Mi), l'autre vivant (T12-B, Di).
function mkKW07() {
  const c = emptyBlock();                       // bi = 0 — T12-C
  c.titles[0] = "T12-C";                        // lundi : un titre, rien d'autre
  c.titles[2] = "T12-C";
  c.days[2] = { ...c.days[2], uhrzeit: "08:00-16:00", status: "Storniert" };
  const b = emptyBlock();                       // bi = 1 — T12-B
  b.titles[1] = "T12-B";
  b.days[1] = { ...b.days[1], uhrzeit: "08:00-16:00", status: "" };
  return { tag: "15.02-21.02.27", monday: new Date(2027, 1, 15).toISOString(), blocks: [c, b] };
}
const WEEKS = [mkKW07()];
const ZR = { vonISO: "2027-02-15", bisISO: "2027-02-21" };

describe("n262 · UNIT — le ciblage lit le statut du jour", () => {
  it("un chantier dont le seul jour du Zeitraum est storniert n'est PAS une cible", () => {
    expect(zielBaustellen(WEEKS, { name: "T12-C", anr: "", ...ZR })).toEqual([]);
  });

  it("le refus nomme sa cause : le chantier est connu, c'est son jour qui est annulé", () => {
    const b = zielBefund(WEEKS, { name: "T12-C", anr: "", ...ZR });
    expect(b.ziele).toEqual([]);
    expect(b.storniert).toEqual(["T12-C"]);
  });

  it("le chantier vivant de la même semaine reste ciblable, avec son jour", () => {
    const r = zielBaustellen(WEEKS, { name: "T12-B", anr: "", ...ZR });
    expect(r.map((z) => z.key)).toEqual(["15.02-21.02.27|1"]);
    expect(r[0].tage).toEqual([1]);
  });

  it("un chantier absent de la période ne prétend pas être annulé", () => {
    const b = zielBefund(WEEKS, { name: "T12-B", anr: "", vonISO: "2027-03-01", bisISO: "2027-03-07" });
    expect(b.ziele).toEqual([]);
    expect(b.storniert).toEqual([]);            // « keine Baustelle », pas « storniert »
  });

  it("le jour ANNULÉ tombe, les autres jours du même Kasten restent", () => {
    const w = mkKW07();
    w.blocks[0].days[0] = { ...w.blocks[0].days[0], uhrzeit: "07:00-15:00", status: "" };
    const r = zielBaustellen([w], { name: "T12-C", anr: "", ...ZR });
    expect(r).toHaveLength(1);
    expect(r[0].tage).toEqual([0]);              // lundi vivant oui, mercredi annulé non
  });

  it("le ciblage par A-Nummer seule obéit à la même règle", () => {
    const w = mkKW07();
    w.blocks[0].days[2] = { ...w.blocks[0].days[2], anr: "A-7777" };
    const b = zielBefund([w], { name: "", anr: "A-7777", ...ZR });
    expect(b.ziele).toEqual([]);
    expect(b.storniert).toEqual(["T12-C"]);
  });

  it("sans critère, rien n'est ciblé et rien n'est déclaré storniert (garde-fou d'origine)", () => {
    expect(zielBefund(WEEKS, { name: "", anr: "", ...ZR })).toEqual({ ziele: [], storniert: [] });
  });

  it("le statut n'est comparé qu'au mot exact — « Ausfallschicht bezahlt » reste une cible", () => {
    // Décision assumée : le dossier RESTE ouvert pour un Ausfall, donc la
    // cible aussi. Les exclure creuserait le trou symétrique.
    const w = mkKW07();
    w.blocks[0].days[2] = { ...w.blocks[0].days[2], status: "Ausfallschicht bezahlt" };
    expect(zielBaustellen([w], { name: "T12-C", anr: "", ...ZR })).toHaveLength(1);
  });
});

describe("n262 · KETTE — ciblage → dossier, dans les deux sens", () => {
  // AVAL : ce que le ciblage désigne, le lecteur du dossier doit l'ouvrir.
  it("AVAL · toute cible de zielBaustellen a un dossier chez postfachBaustellen", () => {
    const dossiers = postfachBaustellen(WEEKS).map((x) => x.key);
    for (const nom of ["T12-A", "T12-B", "T12-C", "T12-D-APRES"]) {
      const cibles = zielBaustellen(WEEKS, { name: nom, anr: "", ...ZR }).map((z) => z.key);
      cibles.forEach((k) => expect(dossiers).toContain(k));
    }
  });

  it("AVAL · le cas mesuré en production : T12-C n'a ni dossier ni cible, T12-B a les deux", () => {
    const dossiers = postfachBaustellen(WEEKS).map((x) => x.key);
    expect(dossiers).toEqual(["15.02-21.02.27|1"]);                       // T12-B seul
    expect(zielBaustellen(WEEKS, { name: "T12-C", anr: "", ...ZR })).toEqual([]);
    expect(zielBaustellen(WEEKS, { name: "T12-B", anr: "", ...ZR }).map((z) => z.key))
      .toEqual(["15.02-21.02.27|1"]);
  });

  // AMONT : la semaine vient du VRAI producteur (lib/woche.js#emptyBlock), et
  // c'est le statut écrit par le plan qui commande — on le lève, la cible revient.
  it("AMONT · lever le Storniert du plan rend le Kasten ciblable ET lui rend son dossier", () => {
    const w = mkKW07();
    expect(zielBaustellen([w], { name: "T12-C", anr: "", ...ZR })).toEqual([]);
    expect(postfachBaustellen([w]).map((x) => x.key)).not.toContain("15.02-21.02.27|0");
    w.blocks[0].days[2] = { ...w.blocks[0].days[2], status: "" };          // le plan dé-storne
    expect(zielBaustellen([w], { name: "T12-C", anr: "", ...ZR }).map((z) => z.key))
      .toEqual(["15.02-21.02.27|0"]);
    expect(postfachBaustellen([w]).map((x) => x.key)).toContain("15.02-21.02.27|0");
  });

  it("AMONT · un titre de jour seul (lundi de T12-C) ne fabrique ni cible ni dossier", () => {
    // `dayActive` du Wochenplan compte ce jour (il faut VOIR le Kasten) ; ni le
    // ciblage ni le dossier ne s'y trompent : rien n'y est planifié.
    const w = mkKW07();
    w.blocks[0].days[2] = { ...w.blocks[0].days[2], uhrzeit: "", status: "" }; // ne reste que titles[0]
    expect(zielBaustellen([w], { name: "T12-C", anr: "", ...ZR })).toEqual([]);
    expect(postfachBaustellen([w]).map((x) => x.key)).not.toContain("15.02-21.02.27|0");
  });
});
