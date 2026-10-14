// ============================================================
//  07.10.2026 · Wortlaut 376 et 378 — « c est le nom de abgerechnet als qui
//  va au chantier.. c est le nom de abgerechnet als qui fait tout ».
//
//  ① `kopieDurchDieTuer` : la copie de semaine et la duplication emportent
//     « abgerechnet als », et la porte juge l'homme qui part.
//  ② les lecteurs qui nommaient le remplacé au lieu de l'homme qui part
//     (Durchführung, Material du Mitarbeiter, Aushang du Kasten, filtre
//     « Mitarbeiter » du Wochenplan, couleur de la Bestätigung du Kasten)
//     lisent la personne effective. Gardes de source : leur effet a été
//     mesuré au navigateur pour la couleur, et se lit ici pour les autres.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { kopieDurchDieTuer } from "../kopieTuer.js";

const lies = (...p) => readFileSync(path.join(process.cwd(), "src", ...p), "utf8");
const nein = (name) => ({ erlaubt: false, gruende: [{ code: "urlaub", name }] });
const tuer = (gesperrt) => (name) => (gesperrt.includes(name) ? nein(name) : { erlaubt: true });

describe("① kopieDurchDieTuer : la porte juge l'homme qui part", () => {
  it("un « abgerechnet als » admis part avec la copie, et « gemeldet als » n'est même pas jugé", () => {
    const vus = [];
    const pd = { funktion: "100 SI", gemeldet: "Anna", maId: "a", abgerechnet: "Bert", abMaId: "b", auto: "x" };
    const raus = kopieDurchDieTuer(pd, (n) => { vus.push(n); return { erlaubt: true }; });
    expect(raus).toEqual([]);
    expect(pd).toEqual({ funktion: "100 SI", gemeldet: "Anna", maId: "a", abgerechnet: "Bert", abMaId: "b", auto: "x" });
    expect(vus).toEqual(["Bert"]);
  });

  it("un « abgerechnet als » refusé part ; « gemeldet als » redevient l'homme qui part et la porte le juge", () => {
    const pd = { funktion: "100 SI", gemeldet: "Anna", maId: "a", abgerechnet: "Bert", abMaId: "b", auto: "x" };
    const raus = kopieDurchDieTuer(pd, tuer(["Bert"]));
    expect(raus.map((r) => [r.name, r.spalte])).toEqual([["Bert", "abgerechnet"]]);
    expect(pd.abgerechnet).toBe("");
    expect(pd.abMaId).toBe("");
    expect(pd.gemeldet).toBe("Anna");
    expect(pd.funktion, "le poste reste ouvert").toBe("100 SI");
  });

  it("les deux refusés : la cellule garde sa fonction, sans nom", () => {
    const pd = { funktion: "100 SI", gemeldet: "Anna", maId: "a", abgerechnet: "Bert", abMaId: "b", auto: "x" };
    const raus = kopieDurchDieTuer(pd, tuer(["Anna", "Bert"]));
    expect(raus.map((r) => r.spalte)).toEqual(["abgerechnet", "gemeldet"]);
    expect([pd.gemeldet, pd.maId, pd.abgerechnet, pd.abMaId, pd.auto]).toEqual(["", "", "", "", ""]);
    expect(pd.funktion).toBe("100 SI");
    expect(raus[0].gruende[0].code, "le motif de la porte voyage").toBe("urlaub");
  });

  it("sans « abgerechnet als », c'est « gemeldet als » qui est jugé, comme avant", () => {
    const pd = { funktion: "100 SI", gemeldet: "Anna", maId: "a", abgerechnet: "", auto: "x" };
    expect(kopieDurchDieTuer(pd, tuer(["Anna"])).map((r) => r.name)).toEqual(["Anna"]);
    expect(pd.gemeldet).toBe("");
    expect(pd.auto).toBe("");
  });

  it("une cellule vide n'interroge pas la porte", () => {
    let appels = 0;
    expect(kopieDurchDieTuer({ funktion: "100 SI" }, () => { appels++; return nein(""); })).toEqual([]);
    expect(appels).toBe(0);
    expect(kopieDurchDieTuer(null, () => nein(""))).toEqual([]);
  });
});

describe("② les lecteurs nomment l'homme qui part", () => {
  const APP = lies("legacy", "App.jsx");

  it("Durchführung : le plan comparé au réel lit la personne effective", () => {
    const src = lies("modules", "durchfuehrung", "components", "DurchfuehrungBoard.jsx");
    expect(src).toContain(".map((pd) => effektiveZelle(pd).name)");
    expect(src).not.toMatch(/name: String\(pd\.gemeldet\)/);
  });

  it("Material du Mitarbeiter : ses Baustellen sont celles où il part", () => {
    const src = lies("modules", "material", "components", "MaterialMaBereich.jsx");
    expect(src).toContain("clean(effektiveZelle(d).name).toLowerCase() === n");
    expect(src).not.toContain("clean(d.gemeldet).toLowerCase() === n");
  });

  it("Kasten : la couleur de la Bestätigung est sur la cellule du nom effectif", () => {
    expect(APP).toContain('const bstAufAb=!!clean(pd.abgerechnet);');
    expect(APP).toContain('className={"k2-in cell"+(bstFarbe&&!bstAufAb?" bst-nm-"+bstFarbe:"")}');
    expect(APP).toContain('className={"k2-in cell"+(bstFarbe&&bstAufAb?" bst-nm-"+bstFarbe:"")}');
  });

  it("Aushang du Kasten et filtre « Mitarbeiter » : la personne effective", () => {
    expect(APP).toContain("const eff=effektiveZelle(z);const nom=eff.name;if(!nom)continue;");
    expect(APP).toContain("if(F.ma&&!tp.some(pd=>effektiveZelle(pd).name===F.ma))return false;");
  });

  it("la copie de semaine ne vide plus « abgerechnet als », et les deux copies passent par la même règle", () => {
    expect(APP).toContain('import { kopieDurchDieTuer } from "../lib/kopieTuer.js";');
    // Quatre gestes copient des personnes : la copie de semaine, la duplication
    // d'un Kasten, la duplication d'un jour (Wortlaut 374, lot C), et le
    // dimanche dupliqué vers le lundi de la semaine suivante (concept §5.6).
    // 14.10.2026 — UN CINQUIÈME, ET C'EST LA RÈGLE OBÉIE, PAS ENFREINTE :
    // « Änderungen übertragen » recopie lui aussi des jours-personne vers les
    // jours cibles, et il passe par la MÊME porte. Ce banc ne compte pas pour
    // borner le nombre de copieurs : il compte pour qu'aucun ne copie À CÔTÉ
    // de la règle. Un geste de copie de plus doit donc faire monter ce
    // nombre — c'est le jour où il copierait sans la porte qu'il faudrait
    // s'alarmer, et c'est la ligne suivante qui le dit.
    expect((APP.match(/kopieDurchDieTuer\(pd,/g) || []).length).toBe(5);
    expect(APP).not.toContain('forEach(pd=>{pd.abgerechnet="";pd.abMaId="";})');
  });
});
