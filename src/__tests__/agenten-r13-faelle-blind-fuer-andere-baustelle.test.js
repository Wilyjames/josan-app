// ============================================================
//  R13 · UNTERKUNFT — LA BANNIÈRE « UNTERKUNFT-FÄLLE » EST AVEUGLE À
//  `andere_baustelle`.
//
//  CE QUI L'A FAIT NAÎTRE. Le dossier R13 porte la fin ouverte
//  RETEST-QUEUE l.229 (« NEUVE — la bannière `Unterkunft-Fälle` est
//  aveugle à `andere_baustelle` : elle ne compte que “pas de lit du
//  tout” ») et la rubrique A4 l'exige : « la bannière voit tous ses
//  cas ». Le tick relit le code du jour, sans rien écrire.
//
//  CE QUI EST MESURÉ, jamais supposé. Le module SAIT dire le fait
//  (n°149) : `maHausStatus` rend CINQ valeurs, dont `andere_baustelle`
//  — « il a un lit, mais pas pour CE chantier ». L'Einsatztabelle la
//  peint en ambre et l'écrit en toutes lettres :
//
//    src/legacy/App.jsx l.2308
//      const HAUS_FARBE={vorhanden:"#3E7A4C",andere_baustelle:"#B0893C",…}
//    src/legacy/App.jsx l.3785
//      andere_baustelle:tt("Unterkunft gehört zu einer anderen Baustelle"),
//    src/legacy/App.jsx l.3816
//      +(stufe==="andere_baustelle"?` · ⚠ ${stufeText}`:"")
//
//  La bannière qui compte les cas de logement, elle, ne connaît que
//  deux des cinq valeurs :
//
//    src/legacy/App.jsx l.4422-4432
//      const st=hausStufeVon(m.name,maUnterkunftAm(unterkuenfte,m.id,dd2),
//                            b.addr,clean(b.titles&&b.titles[d]));
//      if(st==="fehlt")ohne.push(m.id);
//      …
//      else if(st==="pruefung")unklar.add(m.id);});
//      if(!ohne.length)continue;
//
//  `andere_baustelle` ne tombe ni dans `ohne`, ni dans `unklar` : il
//  disparaît. Et deux AUTRES lecteurs du même verdict ne peuvent même
//  pas le produire, faute de passer le nom du chantier au quatrième
//  argument — sans lui `unterkunftPasstZuBaustelle` rend `true` par
//  construction (logic.js l.748 : « sans l'une des deux Baustellen,
//  rien à comparer ») :
//
//    src/legacy/App.jsx l.3303
//      const st_=hausStufeVon(pp.name,maUnterkunftAm(unterkuenfte,pp.name,dd),b.addr);
//    src/legacy/App.jsx l.3752
//      return hausStufeVon(nmw,dd?maUnterkunftAm(unterkuenfte,nmw,dd):null,b.addr)==="fehlt";
//
//  SCÉNARIO (entrées → sortie fausse). Un homme P-R13-MANN, logé du
//  2026-09-01 au 2026-09-30 dans P-R13-HAUS, maison rattachée à
//  P-R13-BAU-A. Le plan de la semaine le pose le 2026-09-02 sur
//  P-R13-BAU-B. La cellule de l'Einsatztabelle passe en AMBRE et écrit
//  « ⚠ Unterkunft gehört zu einer anderen Baustelle ». La bannière du
//  haut, sur le MÊME écran et le MÊME jour, écrit « Unterkunft-Fälle 0 ».
//  Deux surfaces, un fait, deux réponses — et c'est la bannière, celle
//  qu'on lit en premier, qui dit « rien à faire ».
//
//  RÈGLE DE FOND (regle_metier) : « avoir un lit ailleurs » doit-il
//  ouvrir un Fall, ou seulement rester un avertissement de cellule ? Le
//  n°149 a tranché de NOMMER sans CONDAMNER (« un logement peut
//  légitimement servir deux chantiers voisins »). Faire du fait un cas
//  à traiter est une décision de sens — le propriétaire tranche. Ce qui se
//  mesure ici sans supposer : le compteur qui prétend dire combien de
//  cas de logement sont ouverts ne regarde qu'UNE des trois formes du
//  manque.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { maHausStatus, unterkunftPasstZuBaustelle }
  from "../modules/unterkunft/logic.js";

const APP = fs.readFileSync(
  path.resolve(process.cwd(), "src/legacy/App.jsx"), "utf8");

const JOUR = "2026-09-02";
const MAISONS = [{ id: "p-r13-haus", name: "P-R13-HAUS", plaetze: 4,
  baustelle: "P-R13-BAU-A", adresse: "P-R13 Musterweg 1",
  belegungen: [{ id: "p-r13-b1", maId: "p-r13-m1", name: "P-R13-MANN",
    von: "2026-09-01", bis: "2026-09-30" }] }];

describe("R13 · la bannière Unterkunft-Fälle et le lit d'un autre chantier", () => {
  it("SAIN — le module SAIT dire le fait : un lit ailleurs n'est pas un lit ici", () => {
    expect(unterkunftPasstZuBaustelle(MAISONS[0], "P-R13-BAU-B")).toBe(false);
    const st = maHausStatus({ unterkuenfte: MAISONS, maIdOderName: "p-r13-m1",
      datum: JOUR, baustelle: "P-R13-BAU-B", maStart: "", baustellenAdr: "" });
    expect(st.stufe).toBe("andere_baustelle");
    expect(st.eigeneBaustelle, "et il dit LAQUELLE").toBe("P-R13-BAU-A");
  });

  it("SAIN — sur SON chantier, le même homme est simplement `vorhanden`", () => {
    const st = maHausStatus({ unterkuenfte: MAISONS, maIdOderName: "p-r13-m1",
      datum: JOUR, baustelle: "P-R13-BAU-A", maStart: "", baustellenAdr: "" });
    expect(st.stufe).toBe("vorhanden");
  });

  it("SAIN · KETTE — l'Einsatztabelle, elle, peint et nomme le fait", () => {
    // 29.10.2026 : la table HAUS_FARBE (ambre) n'était lue par aucun écran ;
    // EXT-34 l'a retirée (22cd72876). Ce qui peint le fait dans l'Einsatztabelle,
    // c'est son seau : `andere_baustelle` tombe dans « fall », comme `fehlt`.
    expect(APP).toContain('(stufe==="fehlt"||stufe==="andere_baustelle")?"fall"');
    expect(APP).toContain('andere_baustelle:tt("Unterkunft gehört zu einer anderen Baustelle")');
    expect(APP).toContain('stufe==="andere_baustelle"');
  });

  // ---- LE DÉFAUT, ET SA RÉPARATION ----
  // 03.09 (18 h) : la règle est portée par `dispoSitzung` / `HAUS_STUFEN`, le
  // banc lit la forme d'aujourd'hui. À 17 h, R13 · A4 a supprimé la RECOPIE :
  // les deux branches répétaient l'énumération de `maHausStatus` (`st==="fehlt"`,
  // `st==="pruefung"`) et c'est cette recopie qui avait laissé tomber
  // `andere_baustelle`. Le tri passe maintenant par l'autorité unique
  // `hausStufeSeau`, confrontée à `HAUS_STUFEN` (les cinq verdicts). La règle
  // gardée ne change pas d'un mot : le bloc des Fälle voit TOUS les verdicts,
  // « un lit chez le voisin » compris.
  it("KETTE · le bloc des Fälle trie par `hausStufeSeau` — les cinq verdicts, sans trou", () => {
    const debut = APP.indexOf("const st=hausStufeVon(m.name,maUnterkunftAm(unterkuenfte,m.id,dd2)");
    expect(debut, "le bloc des Unterkunft-Fälle est bien à sa place").toBeGreaterThan(0);
    const fin = APP.indexOf("if(!ohne.length)continue;", debut);
    expect(fin, "et il se referme sur ohne.length").toBeGreaterThan(debut);
    // commentaires retirés : on mesure le CODE, jamais l'histoire écrite autour.
    const bloc = APP.slice(debut, fin).replace(/^\s*\/\/.*$/gm, "");
    expect(bloc, "le seau « fall » ouvre bien un Unterkunft-Fall")
      .toContain('hausStufeSeau(st)==="fall"');
    expect(bloc, "le seau « unklar » garde le doute à l'écran (G2)")
      .toContain('hausStufeSeau(st)==="unklar"');
    expect(bloc,
      "le tri recopie de nouveau l'énumération de maHausStatus — c'est PAR LÀ que `andere_baustelle` avait disparu")
      .not.toMatch(/st==="(fehlt|pruefung|andere_baustelle|vorhanden|nicht_notwendig)"/);
    // Et l'autorité, en tête de fichier, couvre les cinq — `andere_baustelle`
    // est un CAS (il n'a pas de lit POUR CE JOUR-LÀ), pas un simple avertissement.
    expect(APP, "les cinq verdicts de `maHausStatus` ne sont plus énumérés qu'ici")
      .toContain('export const HAUS_STUFEN=["vorhanden","andere_baustelle","fehlt","pruefung","nicht_notwendig"];');
    expect(APP, "`andere_baustelle` doit tomber dans le seau « fall »")
      .toContain('export const hausStufeSeau=(stufe)=>(stufe==="fehlt"||stufe==="andere_baustelle")?"fall"');
  });

  it("KETTE · deux autres lecteurs ne passent pas le chantier — le fait ne peut PAS naître", () => {
    // Sans 4e argument, `unterkunftPasstZuBaustelle` rend `true` par
    // construction : ces deux appels ne peuvent jamais voir un lit mal placé.
    expect(APP,
      "l'indicateur de la cellule doit comparer au chantier du jour")
      .not.toContain("hausStufeVon(pp.name,maUnterkunftAm(unterkuenfte,pp.name,dd),b.addr)");
    expect(APP,
      "le compteur `fehlt` de l'en-tête doit comparer au chantier du jour")
      .not.toContain("hausStufeVon(nmw,dd?maUnterkunftAm(unterkuenfte,nmw,dd):null,b.addr)");
  });
});
