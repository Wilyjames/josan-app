// ============================================================
//  A5 · 28.09.2026 — L'ÉCRAN APPELLE ENFIN LES TROIS PORTES DE F1 ET DE
//  L'UPDATE 15 (concept de professionnalisation, clauses 219 et 220).
//
//  CE QUI MANQUAIT. A4 a posé les règles dans `lib/schichtId.js`,
//  `lib/baustelleCascade.js` et `lib/atws.js`, et ses bancs les jouent.
//  Une règle juste que rien n'appelle quand le fait arrive ne change
//  pourtant rien à l'application — c'est le défaut « le déclencheur
//  manquant », et c'est exactement ce que ce banc mesure ici.
//
//  DEUX ÉTAGES, comme la maison l'exige.
//   · UNITÉ — les fonctions pures, appelées EXACTEMENT comme `App.jsx` les
//     appelle : la liste des magasins qu'il leur passe, la normalisation
//     qu'il fait à chaque frappe, la copie de semaine qu'il fabrique.
//   · CHAÎNE — le texte source de `src/legacy/App.jsx`, lu là où la maison
//     le lit (n°460 ⑤, ronde responsive) : ces trois écrans ne sont pas
//     exportés, ils vivent au milieu de douze mille lignes qui montent tout
//     le contexte de l'application. Ce qu'on peut prouver, on le prouve :
//     le BRANCHEMENT écrit dans le JSX.
//
//  LE PIÈGE QUE CE BANC GARDE, et c'est sa raison d'être principale :
//  `state:conf2` est DÉJÀ décalé par `bestaetigungRepository.
//  bloeckeVerschieben` (03.09, rejeu R08), deux lignes au-dessus du nouvel
//  appel. Le passer aussi à `nachDuplikationReindexieren` le décalerait de
//  DEUX rangs — un Kasten confirmé qui retombe sur le voisin du voisin. Le
//  banc joue le double décalage pour montrer ce qu'il coûte, puis vérifie
//  que l'écran retire ce seul nom de la liste de A4.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
// Le chargement se paie avant la montre : l'arbre des modules est importé au
// niveau du fichier, jamais dans un `it`.
import { nachDuplikationReindexieren, DUPLIKATION_PIPE_SPEICHER,
  DUPLIKATION_SCHICHT_SPEICHER } from "../baustelleCascade.js";
import { istAtws, matNormalisieren, matAnzeige, wocheMitNeuenSids,
  blockMitNeuenSids, istAbgeleiteteSid } from "../woche.js";

const APP = fs.readFileSync(path.resolve(process.cwd(), "src/legacy/App.jsx"), "utf8");
const TAG = "28.09-04.10.26";

/** La liste EXACTE que `dupB` passe à la porte : les cinq magasins à clé
 *  `tag|bi[|d]`, plus `state:durchfuehrung` — et jamais `state:conf2`. */
const NAMEN_DES_SCHIRMS = [...DUPLIKATION_PIPE_SPEICHER,
  ...DUPLIKATION_SCHICHT_SPEICHER.filter((k) => k !== "state:conf2")];

describe("UNITÉ · les portes rendent ce que l'écran doit écrire", () => {
  it("la duplication du Kasten 0 pousse les LN et la Durchführung des suivants d'un rang", () => {
    const speicher = {
      "state:ln": { [`${TAG}|0|1`]: { fileId: "f-quelle" }, [`${TAG}|1|1`]: { fileId: "f-nachbar" } },
      "state:durchfuehrung": { [`${TAG}_muster`]: { schichten: { "b0:t1:p0": { st: "ja" }, "b1:t1:p0": { st: "nein" } } } },
    };
    const neu = nachDuplikationReindexieren({ weekTag: TAG, speicher }, 0);
    // Le Kasten source ne bouge pas, le voisin avance d'un rang.
    expect(neu["state:ln"][`${TAG}|0|1`]).toEqual({ fileId: "f-quelle" });
    expect(neu["state:ln"][`${TAG}|2|1`]).toEqual({ fileId: "f-nachbar" });
    // Et RIEN n'est posé sur le Kasten neuf : une copie n'a pas de LN.
    expect(neu["state:ln"][`${TAG}|1|1`]).toBeUndefined();
    const sch = neu["state:durchfuehrung"][`${TAG}_muster`].schichten;
    expect(sch["b0:t1:p0"]).toEqual({ st: "ja" });
    expect(sch["b2:t1:p0"]).toEqual({ st: "nein" });
    expect(sch["b1:t1:p0"]).toBeUndefined();
  });

  it("la liste que l'écran passe ne contient PAS state:conf2 — sinon il se décale deux fois", () => {
    expect(NAMEN_DES_SCHIRMS).not.toContain("state:conf2");
    expect(NAMEN_DES_SCHIRMS).toContain("state:durchfuehrung");
    for (const k of DUPLIKATION_PIPE_SPEICHER) expect(NAMEN_DES_SCHIRMS).toContain(k);
    // Ce que coûterait l'oubli : le repository a déjà poussé b1 → b2 ; un
    // second passage l'enverrait sur b3, deux Kästen plus loin que la copie.
    const schonVerschoben = { "state:conf2": { [`${TAG}_muster`]: { schichten: { "b2:t1:p0": { st: "gruen" } } } } };
    const zweimal = nachDuplikationReindexieren({ weekTag: TAG, speicher: schonVerschoben }, 0);
    expect(zweimal["state:conf2"][`${TAG}_muster`].schichten["b3:t1:p0"]).toEqual({ st: "gruen" });
  });

  it("une autre semaine et un magasin inconnu sortent intacts", () => {
    const speicher = {
      "state:ln": { "21.09-27.09.26|3|0": { fileId: "andere-woche" } },
      "state:lohn": { [`${TAG}|3`]: { brutto: 10 } },
    };
    const neu = nachDuplikationReindexieren({ weekTag: TAG, speicher }, 0);
    expect(neu["state:ln"]["21.09-27.09.26|3|0"]).toEqual({ fileId: "andere-woche" });
    expect(neu["state:lohn"]).toEqual({ [`${TAG}|3`]: { brutto: 10 } });
  });

  it("setMat normalise à chaque frappe : le Box ne survit pas au renommage", () => {
    // Le geste de l'écran, ligne pour ligne : on pose la valeur, puis la porte.
    const frappe = (mat, feld, wert) => matNormalisieren({ ...mat, [feld]: wert });
    let m = { tag: 0, artikelId: "", name: "ATWS Zollner", menge: "130", einheit: "m", status: "", standort: "" };
    expect(istAtws(m)).toBe(true);
    m = frappe(m, "boxen", "4");
    expect(m.boxen).toBe(4);
    expect(matAnzeige(m, { boxWort: "Box" })).toBe("130 m · 4 Box");
    // Renommé en article ordinaire : le champ n'existe plus. Pas 0 — absent.
    m = frappe(m, "name", "Erdungsgarnitur");
    expect(istAtws(m)).toBe(false);
    expect("boxen" in m).toBe(false);
    expect(matAnzeige(m, { boxWort: "Box" })).toBe("130 m");
    // Vider le champ sur un ATWS l'efface aussi : "" n'est pas zéro Box.
    let a = matNormalisieren({ name: "ATWS SE", menge: "80", einheit: "m", boxen: 3 });
    expect(a.boxen).toBe(3);
    a = frappe(a, "boxen", "");
    expect("boxen" in a).toBe(false);
  });

  it("la copie de semaine ne recopie aucune identité de Schicht", () => {
    const quelle = { tag: TAG, monday: "2026-09-28T00:00:00.000Z",
      blocks: [{ titles: ["BS-1", "", "", "", "", "", ""],
        days: Array.from({ length: 7 }, (_, d) => ({ uhrzeit: "", sid: `s1-quelle-${d}` })),
        pers: [], mat: [] }] };
    const kopie = wocheMitNeuenSids({ ...quelle, tag: "05.10-11.10.26" });
    const alt = quelle.blocks[0].days.map((D) => D.sid);
    const neu = kopie.blocks[0].days.map((D) => D.sid);
    expect(neu.some((s) => alt.includes(s)), "une copie qui hérite d'un sid partage son LN").toBe(false);
    expect(new Set(neu).size).toBe(7);
    // Fonction pure : la semaine source n'a pas bougé.
    expect(quelle.blocks[0].days[0].sid).toBe("s1-quelle-0");
  });

  it("le Kasten dupliqué reçoit sept identités neuves, et aucune n'est un pont de migration", () => {
    const block = { titles: ["BS-1", "", "", "", "", "", ""],
      days: Array.from({ length: 7 }, (_, d) => ({ uhrzeit: "", sid: `s1-quelle-${d}` })),
      pers: [], mat: [] };
    const kopie = blockMitNeuenSids(block);
    expect(kopie.days.map((D) => D.sid)).not.toEqual(block.days.map((D) => D.sid));
    expect(kopie.days.every((D) => !istAbgeleiteteSid(D.sid))).toBe(true);
    // Fonction pure : l'original n'a pas bougé.
    expect(block.days[0].sid).toBe("s1-quelle-0");
  });
});

describe("CHAÎNE · le Wochenplan appelle les portes là où le fait arrive", () => {
  it("les trois portes sont importées depuis leur module", () => {
    expect(APP).toContain("nachDuplikationReindexieren,");
    // 08.10.2026 · Wortlaut 455, lot E : la meme ligne importe aussi
    // nachZeilenLoeschungReindexieren ; les deux portes y restent.
    expect(APP).toMatch(/DUPLIKATION_PIPE_SPEICHER, DUPLIKATION_SCHICHT_SPEICHER(?:, nachZeilenLoeschungReindexieren)? \} from "\.\.\/lib\/baustelleCascade\.js"/);
    // ============================================================
    //  29.09.2026, MISSION B4 — LA FIN DE LIGNE N'EST PLUS ÉPINGLÉE.
    //
    //  Le motif exigeait que `matAnzeige` soit le DERNIER nom avant
    //  `} from "../lib/woche.js"`. L'update 2 (clause 219) ajoute deux portes
    //  au même import — `zusatzZusammenfassen` et `zusatzLeer`, le résumé du
    //  Zusatz d'une cellule et la règle qui l'efface quand il est vide. Rien
    //  de ce que A5 mesure ne change : les cinq noms de la phase A viennent
    //  toujours de `lib/woche.js`, et c'est CELA la règle — l'écran n'a qu'une
    //  porte à connaître. Une assertion qui interdit d'ajouter un nom à un
    //  import n'épingle pas une règle, elle épingle une virgule.
    //
    //  On garde donc l'exigence, dans les deux sens : les cinq noms sont là,
    //  ET ils sont sur la ligne qui vient de `lib/woche.js`.
    // ============================================================
    expect(APP).toMatch(/blockMitNeuenSids, wocheMitNeuenSids, istAtws, matNormalisieren, matAnzeige[\s\S]{0,600}?\} from "\.\.\/lib\/woche\.js"/);
    // Et la règle des Box ne se prend PAS à sa source directe : l'écran passe
    // par `lib/woche.js`, jamais par `lib/atws.js`. Deux portes pour une règle
    // finissent toujours par diverger — c'est le motif de `leererTag`.
    expect(APP).not.toContain('from "../lib/atws.js"');
  });

  it("la duplication pose des identités neuves et réindexe les magasins", () => {
    // Wortlaut 374 (07.10.2026) : la copie quitte la ligne de sa source
    // (`ausDerZeile`) — dupliquer un Kasten fait une nouvelle Baustelle, pas
    // une seconde Spur de la même ligne. Les identités neuves restent posées.
    // R3.3 (Koordinator-Entscheid a) : dahinter wie bisher — ans Ende nur,
    // wenn ein LN/eine Checkliste mit Stand sonst umnummeriert würde.
    // 29.10.2026 · K4-DUPLIKAT-KOLLISION — la copie n'est plus posée par un
    // splice dans `mut` mais ÉCRITE d'abord (`duplikatAnlegen`, deux postes à
    // la fois : un seul passe). Même propriété, deux ancres : la copie porte
    // des identités neuves et quitte la ligne (kopieBauen), et elle tombe à
    // `dupEnde ? fin : bi+1` — l'insertion elle-même vit dans duplikationFrisch.js.
    expect(APP).toContain("return blockMitNeuenSids(ausDerZeile(cp));};");
    expect(APP).toContain("await duplikatAnlegen(week,bi,dupEnde?week.blocks.length:bi+1,kopieBauen);");
    const DF = fs.readFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), "../duplikationFrisch.js"), "utf8");
    expect(DF).toContain("kopie = kopieBauen(n.blocks[bi]);");
    expect(DF).toContain("n.blocks.splice(pos, 0, kopie);");
    // Absage → kein Nachziehen : dupB kehrt VOR der Reindexierung zurück.
    expect(APP.indexOf("if(!dupErg.ok){toast(tt(dupErg.text)")).toBeGreaterThan(-1);
    expect(APP.indexOf("if(!dupErg.ok){toast(tt(dupErg.text)")).toBeLessThan(APP.indexOf("const neu=nachDuplikationReindexieren("));
    expect(APP).toContain("nachDuplikationReindexieren(");
    // La liste passée à la porte retire `state:conf2`, et elle le retire en
    // FILTRANT la liste de A4 : une liste recopiée divergerait au premier
    // magasin ajouté là-bas.
    expect(APP).toContain('DUPLIKATION_SCHICHT_SPEICHER.filter(k=>k!=="state:conf2")');
    // Les deux décalages historiques restent en place au-dessus.
    expect(APP).toContain("chatRepository.bloeckeVerschieben(week.tag,bi+1)");
    expect(APP).toContain("bestaetigungRepository.bloeckeVerschieben(week.tag,bi+1)");
    // Les deux états que l'écran tient en mémoire suivent l'écriture.
    expect(APP).toContain('if(setLnState&&neu["state:ln"])setLnState(neu["state:ln"]);');
    expect(APP).toContain('if(neu["state:durchfuehrung"])setDurchfuehrung(neu["state:durchfuehrung"]);');
  });

  it("un décalage qui échoue se DIT — un magasin resté en arrière n'est jamais muet", () => {
    expect(APP).toContain("Die Nummerierung konnte nicht überall nachgezogen werden — bitte die Seite neu laden.");
  });

  it("la boîte de confirmation nomme désormais les Leistungsnachweise", () => {
    const frage = APP.match(/Die Kopie wird direkt daneben eingefügt\.[^"]*/);
    expect(frage, "la boîte du duplicata a disparu ou changé de forme").toBeTruthy();
    for (const mot of ["Leistungsnachweise", "Rechnungszuordnungen", "Baustellenfotos",
      "Durchführungen", "Chat-Threads", "Bestätigungen"])
      expect(frage[0], `la boîte tait « ${mot} » alors que l'acte le déplace`).toContain(mot);
  });

  it("la copie de semaine passe par wocheMitNeuenSids", () => {
    // 08.10.2026 · Wortlaut 455, lot E : la copie emporte aussi l'ordre des lignes.
    expect(APP).toContain("const w=wocheMitNeuenSids({tag,monday:nmon.toISOString(),blocks,...(rf?{reihenfolge:rf}:{})});");
  });

  it("la ligne de matériel du Wochenplan porte le champ Box, et lui seul pour un ATWS", () => {
    // La colonne existe pour toute la table…
    //
    // 30.09.2026 · P5 — CE CAS MESURE LES COLONNES, PAS LEURS ATTRIBUTS. Il
    // citait les deux en-têtes au caractère près : depuis que « Menge »,
    // « Einheit » et « Box » s'alignent à droite en chiffres tabulaires
    // (clause 228, la table n'était pas une `.tbl`), ils portent `className
    // ="num"` et le cas rougissait sans qu'aucune colonne ait bougé. Il
    // nomme les deux en-têtes dans leur ORDRE, et exige en plus l'alignement
    // — il mesure donc plus qu'avant, pas moins.
    expect(APP).toMatch(/<th className="num">\{tt\("Einheit"\)\}<\/th><th className="num">\{tt\("Box"\)\}<\/th>/);
    // …et la CELLULE est vide hors ATWS : pas un « 0 » grisé.
    // 30.09.2026 (W5) : la cellule porte son ancre et un GeduldigesFeld (la
    // frappe ne repeint pas le plan) ; l'écriture passe toujours par setMat,
    // à la validation (onCommit) au lieu de chaque frappe.
    expect(APP).toMatch(/<td className="num" data-anker="wochenplan\.material\.box">\{istAtws\(m\)\?<GeduldigesFeld className="k2-in cell mat-mg"/);
    expect(APP).toContain('onCommit={(v)=>setMat(bi,mi,"boxen",v)}/>:null}</td>');
    // L'écriture passe par la porte unique, à chaque frappe.
    expect(APP).toContain("b.mat[mi]=matNormalisieren(m);");
  });

  it("la cellule et la mosaïque disent la position par la même fonction", () => {
    expect(APP).toContain('matAnzeige(m,{boxWort:tt("Box")})');
    // La mosaïque, c'est `WochenboardGrid` (la maison l'appelle ainsi).
    const debut = APP.search(/^function WochenboardGrid\s*\(/m);
    expect(debut).toBeGreaterThan(-1);
    const corps = APP.slice(debut, APP.indexOf("\nfunction ", debut + 10));
    expect(corps).toContain('matAnzeige(m,{boxWort:tt("Box")})');
    expect(corps).toContain('className="wm-mat"');
  });
});
