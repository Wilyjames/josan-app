// ============================================================
//  LOT 21 · concept:v2_vertrag_prioritaet_1220 (§7.6 « Entrée par poste … et sa priorité contractuelle »).
//  ① par poste (modell/auftrag.js, pur, sans clé ; kern/vertrag.js inchangé) : « 3 SI » = trois postes ; priorité du poste, sinon du Bedarf, sinon de l'Auftrag ; absente →
//     « nicht hinterlegt » (jamais inventée) ; validation entier ≥ 1 ; pruefeBedarf inchangé ;
//  ② modell : postes de plusieurs besoins rangés (1 d'abord, « nicht hinterlegt » à la fin, ferme d'abord) ; ordre d'entrée sans effet ;
//  ③ porte (personal/equipe.js teamPruefen) : AUS = la sortie d'hier, le même objet, à l'octet (toEqual + JSON) pour absent,
//     « aus », « AN », « true », « », « ein » ; AN = + `prioritaet`, chantiers autorisés seulement ;
//  ④ le code : 1 ligne dans plan.js, pas de lookbehind. Données inventées, aucun nom réel.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { pruefeBedarf } from "../vertrag.js";
import { pruefePostenPrioritaet, postenPrioritaet, PRIORITAET_NICHT_HINTERLEGT, postenNachPrioritaet } from "../../modell/auftrag.js";
import { V2_VERTRAG_PRIORITAET, vertragPrioritaetAn } from "../../modell/schalter.js";
import { teamPruefen } from "../../personal/equipe.js";
import { V2_EQUIPE_SCHALTER } from "../../personal/equipeSchalter.js";
import { GELESEN, person, bedarf } from "../../personal/__tests__/_welt.js";

const WURZEL = path.resolve(__dirname, "../../../../..");
afterEach(() => schalterLeserSetzen(null));
const karte = (k) => schalterLeserSetzen(() => k);

describe("① par poste", () => {
  it("« 3 SI » = trois postes ; priorité du poste > Bedarf > Auftrag ; absente → nicht hinterlegt", () => {
    const b = { ...bedarf("A", [["SI", 3], ["R"]]), prioritaet: 2 };
    b.posten[1].prioritaet = 1;
    const l = postenPrioritaet(b, { engagementId: "A", prioritaet: 5 });
    expect(l.map((p) => [p.posten, p.prioritaet, p.quelle])).toEqual([["A#SI#1", 2, "Bedarf"], ["A#SI#2", 2, "Bedarf"], ["A#SI#3", 2, "Bedarf"], ["A#R#1", 1, "Posten"]]);
    expect(postenPrioritaet(bedarf("B", [["SI"]]), { engagementId: "B", prioritaet: 3 })[0]).toMatchObject({ prioritaet: 3, quelle: "Auftrag", text: "Vertragliche Priorität 3" });
    expect(postenPrioritaet(bedarf("C", [["SI"]]), { engagementId: "X", prioritaet: 3 })[0]).toMatchObject({ prioritaet: null, quelle: null, text: PRIORITAET_NICHT_HINTERLEGT });
    expect(postenPrioritaet(null)).toEqual([]);
  });
  it("validation : entier ≥ 1 ; pruefeBedarf ignore toujours le champ (inchangé)", () => {
    const b = { ...bedarf("A", [["SI"]]), prioritaet: 0 };
    b.posten[0].prioritaet = "1";
    expect(pruefePostenPrioritaet(b).fehler).toEqual(["Bedarf: prioritaet muss eine ganze Zahl ≥ 1 sein", "Bedarf.posten[0]: prioritaet muss eine ganze Zahl ≥ 1 sein"]);
    expect(pruefePostenPrioritaet(bedarf("A", [["SI"]])).ok).toBe(true);
    expect(pruefeBedarf(b)).toEqual(pruefeBedarf(bedarf("A", [["SI"]])));
  });
});

describe("② modell", () => {
  const B = [bedarf("A", [["SI", 2]]), bedarf("B", [["SA"]]), bedarf("C", [["R"]])];
  const AU = [{ engagementId: "A", art: "rahmen", prioritaet: 2 }, { engagementId: "B", art: "fest", prioritaet: 2 }];
  it("1 d'abord ; à égalité la commande ferme ; sans priorité à la fin ; ordre d'entrée sans effet", () => {
    const r = postenNachPrioritaet(B, AU);
    expect(r.posten.map((p) => p.posten)).toEqual(["B#SA#1", "A#SI#1", "A#SI#2", "C#R#1"]);
    expect(r).toMatchObject({ gesamt: 4, ohnePrioritaet: 1, quelle: "gemischt", text: `${PRIORITAET_NICHT_HINTERLEGT}: 1 von 4 Posten` });
    expect(postenNachPrioritaet([...B].reverse(), [...AU].reverse())).toEqual(r);
  });
  it("aucune donnée de priorité : tout « nicht hinterlegt », rien d'inventé", () => {
    const r = postenNachPrioritaet(B, null);
    expect(r.quelle).toBe("nicht hinterlegt");
    expect(r.posten.every((p) => p.prioritaet == null && p.text === PRIORITAET_NICHT_HINTERLEGT)).toBe(true);
    expect(postenNachPrioritaet([], [])).toMatchObject({ gesamt: 0, quelle: null, text: "Keine Posten gelesen" });
  });
});

describe("③ la porte teamPruefen", () => {
  const E = () => ({ quellen: GELESEN, bedarfe: [bedarf("A", [["SI"]]), bedarf("B", [["SA"]])], ressourcen: [person("X", ["SI", "SA"]), person("Y", ["SI"])],
    auftraege: [{ engagementId: "B", art: "fest", prioritaet: 1 }] });
  it("clé : AUS pour absent et toute valeur ≠ « an »", () => {
    expect(V2_VERTRAG_PRIORITAET).toBe("concept:v2_vertrag_prioritaet_1220");
    for (const v of [undefined, "aus", "AN", "true", "", "ein"]) { karte(v === undefined ? {} : { [V2_VERTRAG_PRIORITAET]: v }); expect(vertragPrioritaetAn()).toBe(false); }
  });
  it("AUS : la sortie d'hier, à l'octet", () => {
    karte({ [V2_EQUIPE_SCHALTER]: "an" });
    const basis = teamPruefen(E());
    expect(basis).not.toHaveProperty("prioritaet");
    for (const v of ["aus", "AN", "true", "", "ein"]) {
      karte({ [V2_EQUIPE_SCHALTER]: "an", [V2_VERTRAG_PRIORITAET]: v });
      const r = teamPruefen(E());
      expect(r).toEqual(basis); expect(JSON.stringify(r)).toBe(JSON.stringify(basis));
    }
    karte({ [V2_VERTRAG_PRIORITAET]: "an" });
    expect(teamPruefen(E())).toBeNull();   // équipe AUS : rien, même clé AN
  });
  it("AN : + prioritaet ; le reste identique ; chantiers autorisés seulement", () => {
    karte({ [V2_EQUIPE_SCHALTER]: "an" });
    const basis = teamPruefen(E());
    karte({ [V2_EQUIPE_SCHALTER]: "an", [V2_VERTRAG_PRIORITAET]: "an" });
    const { prioritaet, ...rest } = teamPruefen(E());
    expect(rest).toEqual(basis);
    expect(prioritaet.posten.map((p) => [p.posten, p.text])).toEqual([["B#SA#1", "Vertragliche Priorität 1"], ["A#SI#1", PRIORITAET_NICHT_HINTERLEGT]]);
    const nurA = teamPruefen(E(), { erlaubteBaustellen: ["A"] }).prioritaet;
    expect(nurA.posten.map((p) => p.posten)).toEqual(["A#SI#1"]);
    expect(JSON.stringify(prioritaet)).not.toMatch(/"X"|"Y"/);   // aucune personne dans la liste des postes
  });
});

describe("④ le code", () => {
  it("1 ligne dans plan.js ; kern/vertrag.js sans « prioritaet » (inchangé) ; pas de lookbehind", () => {
    expect(fs.readFileSync(path.join(WURZEL, "src/modules/v2/kern/vertrag.js"), "utf8")).not.toMatch(/prioritaet/i);
    const plan = fs.readFileSync(path.join(WURZEL, "src/modules/v2/pilot/plan.js"), "utf8");
    expect(plan.split("\n").filter((l) => l.includes(`"${V2_VERTRAG_PRIORITAET}"`)).length).toBe(1);
    for (const f of ["src/modules/v2/modell/auftrag.js", "src/modules/v2/personal/equipe.js"])
      expect(fs.readFileSync(path.join(WURZEL, f), "utf8"), f).not.toMatch(/\(\?<[=!]/);
  });
});
