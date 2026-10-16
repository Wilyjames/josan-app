// ============================================================
//  BUGS-947 / L11 · C-SUR — JOSAN-V2-F16 : LE TOAST DE SUCCES PARTAIT MEME
//  QUAND LA PORTE AVAIT REFUSE.
//
//  Dans `ZieleTab` (TeamleiterBereich.jsx l.1268-1287), `setStatus` attrapait
//  son erreur, montrait un toast d'erreur et rendait `undefined`. Ses deux
//  appelants faisaient `await setStatus(...)` puis, SANS CONDITION,
//  `toast("✓ Ziel abgeschlossen")` ou `toast("✓ Ziel zurückgegeben — die
//  Abteilung wurde benachrichtigt")`. Le Teamleiter lisait donc deux
//  messages contradictoires et retenait le dernier : la seconde phrase
//  affirme en plus que « l'Abteilung a été prévenue », alors que rien n'a
//  ete ecrit et que personne n'a sonne.
//
//  LE DEPOT N'A NI jsdom NI testing-library (constat du banc S42, 06.09) :
//  un clic ne se joue pas ici. On mesure donc les DEUX etages que la maison
//  mesure dans ce cas — la SOURCE de l'ecran (le verdict existe et il est
//  lu) et la CHAINE (la porte refuse vraiment, donc le verdict n'est pas
//  theorique).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { koordinationRepository } from "../../../modules/koordination/repository.js";

const lis = (rel) => readFileSync(
  new URL(rel, import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"), "utf8");
const TL = lis("../../../modules/koordination/components/TeamleiterBereich.jsx");

// Le territoire de ZieleTab : de sa declaration a celle du composant suivant.
// `AufgabeZeile` porte un `setStatus` homonyme mais a UNE SEULE position — ce
// decoupage evite de le confondre avec celui-ci.
const ZIELE_TAB = (() => {
  const i = TL.indexOf("function ZieleTab(");
  expect(i, "ZieleTab a disparu du fichier").toBeGreaterThan(-1);
  const j = TL.indexOf("export function OrganisationRuecknahme", i);
  expect(j, "la borne de fin du territoire a disparu").toBeGreaterThan(i);
  return TL.slice(i, j);
})();

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
});

describe("BUGS-947 L11 · F16 ① la SOURCE — setStatus rend son verdict", () => {
  it("setStatus rend true quand la porte a ecrit, false quand elle a refuse", () => {
    expect(ZIELE_TAB).toContain("await ko.zielStatus({ id, status, wer, rolle: akteur, ...extra }); return true;");
    expect(ZIELE_TAB, "le catch doit rendre un verdict, pas `undefined`")
      .toMatch(/catch \(e\) \{ toast && toast\(tt\(e\.message\), "err"\); return false; \}/);
  });

  it("les deux appelants LISENT le verdict avant d'annoncer un succes", () => {
    expect(ZIELE_TAB).toContain('if (!await setStatus(z.id, "erreicht")) return;');
    expect(ZIELE_TAB).toContain('if (!await setStatus(z.id, "unzureichend", { nachbesserung: antwort.text })) return;');
  });

  it("plus AUCUN appel non garde a setStatus dans ce territoire", () => {
    // Le defaut tenait a cette forme exacte : un `await setStatus(` nu, suivi
    // d'un toast. Si elle revient, ce banc rougit. On lit le CODE, pas les
    // commentaires — ceux-ci citent la forme fautive pour l'expliquer.
    const code = ZIELE_TAB
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/^[ \t]*\/\/.*$/gm, "");
    const nus = code.match(/(?<!!)await setStatus\(/g) || [];
    expect(nus, "un await setStatus sans garde est reapparu").toEqual([]);
  });

  it("les deux phrases de succes ne vivent QUE derriere leur garde", () => {
    for (const phrase of ["Ziel abgeschlossen",
      "Ziel zurückgegeben — die Abteilung wurde benachrichtigt"]) {
      const k = ZIELE_TAB.indexOf(phrase);
      expect(k, phrase).toBeGreaterThan(-1);
      // La garde est la ligne qui precede immediatement la phrase.
      const avant = ZIELE_TAB.slice(0, k);
      expect(avant.slice(avant.lastIndexOf("\n", avant.lastIndexOf("\n") - 1)),
        phrase).toContain("if (!await setStatus(");
    }
  });
});

describe("BUGS-947 L11 · F16 ② la CHAINE — la porte refuse vraiment", () => {
  const ziel = () => koordinationRepository.zielSpeichern({
    titel: "Tagesziel", periode: "tag", datum: "2026-10-12",
    rolle: "material", gesetztVon: "teamleiter" });

  it("un service qui n'a pas pose l'objectif ne le juge pas", async () => {
    const z = await ziel();
    await expect(koordinationRepository.zielStatus({
      id: z.id, status: "erreicht", rolle: "material" }))
      .rejects.toThrow(/Nur wer das Ziel gesetzt hat/);
    // Et le magasin n'a pas bouge : le refus n'est pas qu'un message.
    const { ziele } = await koordinationRepository.uebersicht();
    expect(ziele.find((x) => x.id === z.id).status).toBe("offen");
  });

  it("un renvoi sans ce qu'il faut completer est refuse", async () => {
    const z = await ziel();
    await expect(koordinationRepository.zielStatus({
      id: z.id, status: "unzureichend", rolle: "teamleiter", nachbesserung: "" }))
      .rejects.toThrow(/Ohne Angabe, was nachzubessern ist/);
  });

  it("un objectif disparu est refuse lui aussi", async () => {
    await expect(koordinationRepository.zielStatus({
      id: "z-existiert-nicht", status: "erreicht", rolle: "teamleiter" }))
      .rejects.toThrow(/Ziel nicht gefunden/);
  });

  it("et quand la porte accepte, elle ecrit : le succes a de quoi s'annoncer", async () => {
    const z = await ziel();
    const neu = await koordinationRepository.zielStatus({
      id: z.id, status: "erreicht", rolle: "teamleiter", wer: "W. Beispiel" });
    expect(neu.status).toBe("erreicht");
    expect(neu.erreichtAm).toBeTruthy();
  });
});
