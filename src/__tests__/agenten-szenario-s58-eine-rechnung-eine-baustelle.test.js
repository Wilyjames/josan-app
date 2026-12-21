// ============================================================
//  S58 (scénarios terrain, 05.09.2026) — LA MÊME FACTURE SUR DEUX
//  CHANTIERS, MUETTE À L'ENDROIT MÊME OÙ ON L'ÉCRIT.
//
//  CE QUE L'ŒIL A MESURÉ. Le mesureur a semé DEUX vrais Kästen
//  (`P-KETTE-S58-BAHNHOF`, `P-KETTE-S58-BRUECKE`), a tenté d'y poser la
//  MÊME `Rechnungs-Nr.` et a cherché le refus que le récit annonce
//  (« la porte refuse et dit pourquoi »). Il n'a rien lu : la pose a
//  échoué deux fois côté instrument, et les deux Kästen — sans une seule
//  Schicht — ne paraissaient même pas sur `Rentabilität je Baustelle`.
//  Verdict rendu : ROUGE, bord central NON LU.
//
//  DEUX CHOSES DIFFÉRENTES SE CACHENT DANS CE ROUGE.
//
//  (a) LA RÈGLE D'ARGENT. Le récit veut un REFUS ; la maison, elle, a
//      tranché l'inverse et l'a ÉCRIT deux fois : la carte « ERLÖS JE
//      BAUSTELLE » annonce dans son propre sous-titre « Verteilung
//      pro-rata der Netto-Stunden je Tag », et le bloc n°274 de
//      `lib/geld.js` pose la doctrine mot pour mot — « On NOMME, on ne
//      résout pas : le Wortlaut exige que l'écart soit VISIBLE, jamais
//      tranché en silence », avec l'exception nommée de la
//      Sammerechnung assumée qui « a le droit de couvrir plusieurs
//      chantiers ». Ce banc NE TRANCHE PAS ce désaccord : il le garde en
//      l'état et le laisse partir à Proprietaire. Ce qu'il interdit, c'est
//      qu'un passage futur transforme la puce en refus sans décision.
//
//  (b) LE VRAI DÉFAUT, ET IL EST À NOUS. `doppelteZuordnung` nomme le cas
//      depuis le n°274 — mais le SEUL écran qui lit ce nom est la carte
//      Erlös, et cette carte ne connaît que les chantiers qui ont des
//      Einsätze dans la période. Deux Kästen neufs portant la même
//      facture ne sont donc nommés NULLE PART : zéro mot, sur zéro
//      écran. C'est la famille (ii) du dépôt — une valeur que personne ne
//      relit — au moment précis où un humain tape le numéro.
//
//  LE REMÈDE EST CELUI DE LA MAISON. Doctrine n°83, citée dans App.jsx :
//  la facture qui ne trouve pas son chantier « paraît ici, à l'endroit
//  même où on l'a saisie ». Le champ `.k2-rechnr` du Kasten est cet
//  endroit-là. On y pose la MÊME puce, avec la MÊME formulation que la
//  carte Erlös (un seul fait, un seul mot), en appelant la MÊME autorité
//  (`geld.js#doppeltMitFuer`) — pas une seconde règle.
//
//  Le dépôt n'a ni jsdom ni testing-library : ④ et ⑤ se prouvent sur la
//  SOURCE, bornées à la bande du champ (comme S77 juste à côté) ; ①–③
//  se jouent sur la vraie porte.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { doppelteZuordnung, doppeltMitFuer } from "../lib/geld.js";

const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const APP = fs.readFileSync(path.resolve(SRC, "legacy", "App.jsx"), "utf8");

/** Un Kasten nu : un titre, une Rechnungs-Nr., AUCUNE Schicht — la forme
 *  exacte que le mesureur a semée le 05.09. */
const kasten = (titel, rechnr) => ({
  rechnr,
  titles: [titel, "", "", "", "", "", ""],
  days: Array.from({ length: 7 }, () => ({})),
});
const woche = (tag, blocks) => ({ tag, monday: tag, blocks });

describe("S58 · une facture, deux chantiers — la maison le NOMME là où on l'écrit", () => {
  it("① deux Kästen SANS aucune Schicht portant la même Nr. sont nommés", () => {
    const data = {
      weeks: [woche("2026-09-07", [
        kasten("P-KETTE-S58-BAHNHOF", "P-S58-0001"),
        kasten("P-KETTE-S58-BRUECKE", "P-S58-0001"),
      ])],
    };
    const d = doppelteZuordnung(data, { rows: [] });
    expect(Object.keys(d), "la double affectation doit être nommée").toContain("P-S58-0001");
    expect(d["P-S58-0001"].baustellen.sort()).toEqual(
      ["P-KETTE-S58-BAHNHOF", "P-KETTE-S58-BRUECKE"],
    );
    // Vu DEPUIS le Bahnhof, l'autre chantier est nommé — et le Bahnhof
    // ne se dénonce pas lui-même.
    expect(doppeltMitFuer(d, "P-S58-0001", "P-KETTE-S58-BAHNHOF"))
      .toEqual(["P-KETTE-S58-BRUECKE"]);
  });

  it("② un SEUL chantier sur deux semaines ne déclenche rien (doctrine n°274)", () => {
    const data = {
      weeks: [
        woche("2026-09-07", [kasten("P-KETTE-S58-BAHNHOF", "P-S58-0001")]),
        woche("2026-09-14", [kasten("P-KETTE-S58-BAHNHOF", "P-S58-0001")]),
      ],
    };
    expect(Object.keys(doppelteZuordnung(data, { rows: [] }))).toEqual([]);
  });

  it("③ la Sammelrechnung assumée garde le droit de couvrir deux chantiers", () => {
    const data = {
      weeks: [woche("2026-09-07", [
        kasten("P-KETTE-S58-BAHNHOF", "P-S58-0002"),
        kasten("P-KETTE-S58-BRUECKE", "P-S58-0002"),
      ])],
    };
    // Deux A-Nummern sur la ligne, séparées comme le registre les sépare
    // (`geld.js#splitAnrs` : virgule, point-virgule ou barre).
    const rows = [{ nr: "P-S58-0002", anr: "A-2026-4101; A-2026-4102" }];
    expect(Object.keys(doppelteZuordnung(data, { rows })),
      "une Sammelrechnung déclarée n'est pas un écart").toEqual([]);
  });

  // La bande du champ `.k2-rechnr` du Kasten, bornée par ses deux voisins
  // immédiats — on ne mesure jamais un écran sur le fichier entier.
  const bandeQuelle = (() => {
    const a = APP.indexOf('placeholder={tt("Baustellen-Adresse / Ort');
    const b = APP.indexOf("<StellungnahmeBanner baustelle={title}", a);
    expect(a, "la bande adresse/Rechnungs-Nr. doit exister").toBeGreaterThan(0);
    expect(b, "la bande doit être bornée par StellungnahmeBanner").toBeGreaterThan(a);
    return APP.slice(a, b);
  })();

  it("④ le champ où l'on TAPE le numéro porte la puce, avec le mot de la carte Erlös", () => {
    expect(bandeQuelle, "la puce doit vivre dans la bande du champ")
      .toContain("k2-rechnr-doppelt");
    expect(bandeQuelle, "elle doit appeler l'autorité unique de geld.js")
      .toContain("doppeltMitFuer(doppelteRe,b.rechnr,title)");
    expect(bandeQuelle, "même formulation que la carte ERLÖS JE BAUSTELLE")
      .toContain('tt("Dieselbe Rechnung liegt auch auf:")');
    expect(bandeQuelle, "et le même calcul nommé")
      .toContain('tt("Betrag wird pro-rata geteilt")');
    // La carte Erlös reste la source du mot : les deux écrans disent
    // exactement la même phrase, sinon ils se contredisent.
    expect(APP.split('tt("Dieselbe Rechnung liegt auch auf:")').length - 1,
      "deux écrans, une seule phrase").toBeGreaterThanOrEqual(2);
    // L'autorité est calculée UNE fois, en haut de PlanEdit.
    expect(APP, "doppelteRe doit être mémoïsé dans PlanEdit")
      .toContain("const doppelteRe=useMemo(()=>doppelteZuordnung(data,rechnreg),[data,rechnreg]);");
    expect(APP.split("const doppelteRe=").length - 1,
      "une seule déclaration de doppelteRe").toBe(1);
  });

  it("⑤ on NOMME, on ne refuse pas : la saisie reste libre (règle d'argent intacte)", () => {
    // Aucune décision, aucun refus, aucun toast d'erreur greffé sur le
    // champ : la puce est un mot, pas une porte. Le jour où Proprietaire
    // tranchera pour le refus, ce banc devra être RÉÉCRIT — c'est
    // exactement son métier.
    expect(bandeQuelle, "pas de frage() sur la saisie du numéro").not.toContain("frage(");
    expect(bandeQuelle, "pas de refus toast sur la saisie du numéro").not.toContain('"err"');
    // 16.10.2026 (BUGS-947 L01) — CE CAS EST REECRIT, et son propre commentaire
    // ci-dessus le prevoyait mot pour mot. Deux choses ont change, et UNE SEULE
    // est un refus :
    //
    //  (1) LA FORME. Le champ est passe au `GeduldigesFeld` de la maison, parce
    //      que la clause 249 interdit qu'une saisie refuse LETTRE PAR LETTRE :
    //      l'ecriture directe de `onChange` est devenue un `onCommit`. Ce n'est
    //      pas un refus — c'est le contraire : la frappe est plus libre qu'avant.
    //  (2) LE FAIT. Un `pruefen` refuse maintenant une valeur COMPLETE quand un
    //      jour planifie du Kasten tombe dans un mois CLOS, et il le refuse EN
    //      DISANT POURQUOI (`monatUrteil`). C'est la porte du mois clos, pas une
    //      porte sur le NUMERO. Elle appartient a BUGS-947 L01 et elle est
    //      declaree dans RAPPORT-L01.md : si Proprietaire la refuse, c'est une ligne
    //      ici et une ligne dans App.jsx.
    //
    // CE QUE LA NOUVELLE FORME GARDE, et c'est pourquoi ce cas vit encore :
    // aucune question, aucun toast d'erreur greffe sur le champ, la frappe jamais
    // interrompue, et le storno toujours seule porte qui refuse un NUMERO pour ce
    // qu'il est.
    expect(bandeQuelle, "le champ doit juger une valeur COMPLETE, pas une frappe")
      .toMatch(/<GeduldigesFeld[^>]*k2-rechnr\b/);
    expect(bandeQuelle, "et il écrit ce que l'homme a validé")
      .toContain("onCommit={(v)=>mut(w=>{w.blocks[bi].rechnr=v;})}");
    expect(bandeQuelle, "plus aucune écriture à chaque touche")
      .not.toContain("rechnr=e.target.value");
    expect(bandeQuelle, "le seul refus est celui du mois clos, et il dit pourquoi")
      .toContain("monatUrteil(dd0)");
    // La seule porte qui refuse un numéro reste celle du storno.
    // 12.08 (app:fix_tranche4_1208 n°3) : un verrou FIX4 « Woche abgerechnet »
    // s'est glissé en tête de setKasten. Il ne juge pas le NUMÉRO mais la
    // SEMAINE (même verrou que reSync/propagateNr) — on borne donc la fenêtre au
    // corps de setKasten et on vérifie que ses refus sont exactement ces deux-là.
    const setKasten0 = APP.slice(APP.indexOf("const setKasten=(r,nr)=>{"));
    const setKasten = setKasten0.slice(0, setKasten0.indexOf("return true;};"));
    expect(setKasten, "seul le storno refuse une Rechnungs-Nr.")
      .toContain("ist storniert — kann nicht zugeordnet werden");
    const refus = setKasten.match(/toast\([^;]*?,"err"\);return false;/g) || [];
    expect(refus.length, "deux refus : le storno (numéro) et la semaine abgerechnet (verrou FIX4)").toBe(2);
    expect(refus.filter((t) => !/ist storniert/.test(t)).join(""), "l'autre refus porte sur la SEMAINE, pas sur le numéro")
      .toContain("Woche abgerechnet");
  });
});
