// ============================================================
//  12.08 · DÉFAUT n°94 — LE CANAL EXCLUAIT CEUX QUI PORTENT LE MÊME LN.
//
//  Question de le propriétaire : « le groupe Sakra-Kanal est-il lui aussi une réalité
//  dans les comptes Mitarbeiter qui sont Sakra ? le Sakra-Kanal doit intégrer
//  également les BÜP. »
//
//  Le code affirmait déjà la règle, noir sur blanc :
//      « Le BÜP porte le LN comme le Sakra (codes 325 BÜP / 350 HBÜP). »
//
//  …et TROIS lecteurs ne la suivaient pas, tous en lisant `isSakraFn`
//  (150 SA / 175 HSA seulement) :
//    · `sakraKanalMitglieder` — le canal lui-même ;
//    · `istSakra`             — ce qui OUVRE le Bereich LN du Mitarbeiter ;
//    · `sakrasDesTeams`       — qui répond du LN dans une équipe.
//
//  Conséquence : un BÜP à qui l'app RÉCLAME un Leistungsnachweis n'avait ni
//  l'écran pour le déposer, ni le fil où l'on parle de ces justificatifs. La
//  règle était écrite ; personne ne l'appliquait là où elle comptait.
//
//  `isSakraFn` reste la fonction de PAIE — la Zulage Sakra n'est pas due au
//  BÜP, et on n'y touche pas. Dans le circuit LN, « Sakra » veut dire
//  « responsable du Nachweis » : c'est `traegtLn` qu'il faut lire.
// ============================================================
import { describe, it, expect } from "vitest";
import { emptyBlock } from "../../../lib/woche.js";
import { sakraKanalMitglieder } from "../kanal.js";
import { istSakra, sakrasDesTeams, istLnZustaendig, traegtLn } from "../logic.js";
import { isSakraFn } from "../../../lib/lohn.js";

/** Une semaine : un bloc, un Sakra (150 SA), un BÜP (325), un poseur (100 SI). */
function woche() {
  const b = emptyBlock();
  b.titles[0] = "N94-BAU";
  b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "InfraGo", status: "Erfolgreich" };
  const leer = () => Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" }));
  b.pers = [{ perDay: leer() }, { perDay: leer() }, { perDay: leer() }];
  b.pers[0].perDay[0] = { funktion: "150 SA", gemeldet: "Sonja Sakra", abgerechnet: "", auto: "" };
  b.pers[1].perDay[0] = { funktion: "325 BÜP", gemeldet: "Bruno Büp", abgerechnet: "", auto: "" };
  b.pers[2].perDay[0] = { funktion: "100 SI", gemeldet: "Peter Poser", abgerechnet: "", auto: "" };
  return { tag: "10.08-16.08.26", monday: new Date(2026, 7, 10).toISOString(), blocks: [b] };
}
const data = () => ({ weeks: [woche()], stammdaten: { mitarbeiter: [] } });

const team = [
  { name: "Sonja Sakra", funktion: "150 SA" },
  { name: "Bruno Büp", funktion: "325 BÜP" },
  { name: "Peter Poser", funktion: "100 SI" },
];

describe("n°94 · le BÜP entre dans le canal, comme il porte le LN", () => {
  it("① la règle était déjà écrite — `traegtLn` reconnaît les deux", () => {
    expect(traegtLn("150 SA")).toBe(true);
    expect(traegtLn("325 BÜP")).toBe(true);
    expect(traegtLn("350 HBÜP")).toBe(true);
    expect(traegtLn("100 SI"), "un poseur ne porte pas le Nachweis").toBe(false);
  });

  it("② le CANAL rassemble le Sakra ET le BÜP", () => {
    const noms = sakraKanalMitglieder(data()).map((m) => m.name);
    expect(noms).toContain("Sonja Sakra");
    expect(noms, "c'est le défaut mesuré : il en était exclu").toContain("Bruno Büp");
  });

  it("③ …et personne d'autre — le canal ne devient pas une liste de diffusion", () => {
    const noms = sakraKanalMitglieder(data()).map((m) => m.name);
    expect(noms).not.toContain("Peter Poser");
    expect(noms).toHaveLength(2);
  });

  it("④ le Bereich LN du Mitarbeiter s'ouvre pour le BÜP", () => {
    expect(istSakra(data(), "Sonja Sakra")).toBe(true);
    expect(istSakra(data(), "Bruno Büp"), "on lui réclame un LN : il doit pouvoir le déposer").toBe(true);
    expect(istSakra(data(), "Peter Poser")).toBe(false);
  });

  it("⑤ les DEUX répondent du LN de l'équipe — « les 2 sont responsables »", () => {
    const noms = sakrasDesTeams(team).map((e) => e.name);
    expect(noms).toEqual(["Sonja Sakra", "Bruno Büp"]);
    expect(istLnZustaendig(team, "Bruno Büp")).toBe(true);
    expect(istLnZustaendig(team, "Peter Poser"), "le poseur n'en répond pas").toBe(false);
  });

  it("⑥ une équipe SANS aucun porteur : toute l'équipe répond, comme avant", () => {
    const sans = [{ name: "Peter Poser", funktion: "100 SI" }, { name: "Paul", funktion: "100 SI" }];
    expect(sakrasDesTeams(sans)).toHaveLength(0);
    expect(istLnZustaendig(sans, "Peter Poser"), "défaut 24.07 : sinon personne ne dépose").toBe(true);
  });

  it("⑦ la PAIE ne bouge pas — la Zulage Sakra n'est pas due au BÜP", () => {
    expect(isSakraFn("150 SA")).toBe(true);
    expect(isSakraFn("175 HSA")).toBe(true);
    expect(isSakraFn("325 BÜP"), "cette frontière-là reste intacte").toBe(false);
    expect(isSakraFn("350 HBÜP")).toBe(false);
  });
});
