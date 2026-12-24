// ============================================================
//  BANC DE SOURCE · LE CÂBLAGE DE « planSchreiben » DANS L'HÔTE.
//
//  08.10.2026. La porte est écrite dans lib/assistent/planTuer.js ; ce banc
//  lit les SOURCES pour vérifier ce que le comportement seul ne montre pas :
//  l'hôte la donne bien à l'assistant, son refus « fehlt » est retiré, et
//  aucune écriture du plan ne se fait hors de la porte (ni magasin, ni
//  écriture directe : `updateWeek` seul, après le jugement et le oui).
// ============================================================
import { describe, it, expect } from "vitest";
import { bisElementende, koerperAb } from "../../__tests__/_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const lire = (p) => readFileSync(fileURLToPath(new URL(`../../${p}`, import.meta.url)), "utf8");
const APP = lire("legacy/App.jsx");
const TUER = lire("lib/assistent/planTuer.js");
// 24.12.2026 : le grand écran de Wily se monte tel quel, ou derrière la porte de la plateforme (josan:wily_plattform_1224) avec les mêmes portes : l'une des deux écritures, une seule fois.
const hostBloc = () => {
  const l = ["<AssistentFrage gross", "<WilyTor Feld={AssistentFrage} gross"].flatMap((s) => [APP.indexOf(s), APP.lastIndexOf(s)]).filter((i) => i > 0);
  expect(new Set(l).size).toBe(1);
  return bisElementende(APP, l[0]);
};

describe("SOURCE · l'hôte donne la porte à l'assistant", () => {
  it("planSchreiben est dans les portes de l'écran Wily, bâtie par planSchreibenTuer", () => {
    expect(hostBloc()).toMatch(/planSchreiben:planSchreibenTuer\(/);
    expect(APP).toMatch(/import \{ planSchreibenTuer \} from "\.\.\/lib\/assistent\/planTuer\.js"/);
  });

  it("l'hôte ne dit plus que la porte n'est pas offerte", () => {
    expect(hostBloc()).not.toMatch(/planSchreiben n est PAS/);
    expect(hostBloc()).not.toMatch(/fehlt: tuer:planSchreiben/);
  });

  it("la porte reçoit updateWeek, le journal et la porte de qualification du plan", () => {
    const b = hostBloc();
    const p = b.slice(b.indexOf("planSchreiben:planSchreibenTuer("));
    expect(p).toMatch(/updateWeek:props\.updateWeek/);
    expect(p).toMatch(/logEreignis/);
    expect(p).toMatch(/darf:planTuerDarf/);
  });

  it("la porte de qualification est celle du Wochenplan, et vaut null tant qu'une source n'est pas lue", () => {
    const i = APP.indexOf("const planTuerDarf=useMemo");
    expect(i).toBeGreaterThan(0);
    const corps = koerperAb(APP, i);
    expect(corps).toMatch(/planungsKontext\(/);
    expect(corps).toMatch(/darfEingeplantWerden\(/);
    expect(corps).toMatch(/if\(!gelesen\)return null/);
  });
});

describe("SOURCE · aucune écriture du plan hors de la porte", () => {
  it("planTuer.js n'importe ni magasin, ni repository, ni React", () => {
    const imports = TUER.split("\n").filter((l) => l.startsWith("import ")).join("\n");
    expect(imports).not.toMatch(/repository|storage|react|supabase|sSet|sGet/i);
  });

  it("la seule écriture du plan est updateWeek, après le oui et après le jugement", () => {
    expect(TUER.match(/h\.updateWeek\(/g)).toHaveLength(1);
    const ecriture = TUER.indexOf("h.updateWeek(r.wi");
    const jugement = TUER.indexOf("const r = planSchichtVorbereiten({");
    const freigabe = TUER.indexOf("wirf(PLAN_REFUS.ohne_freigabe)");
    expect(ecriture).toBeGreaterThan(0);
    expect(freigabe).toBeGreaterThan(0);
    expect(jugement).toBeLessThan(ecriture);
    expect(freigabe).toBeLessThan(jugement);
    expect(TUER).toMatch(/Object\.assign\(cell, r\.patch\)/);
    expect(TUER.match(/Object\.assign\(/g)).toHaveLength(1);
  });

  it("la trace est le code du plan à la main, signé Wily, avec celui qui a dit oui", () => {
    expect(TUER).toMatch(/aktion: "schicht_zugewiesen"/);
    expect(TUER).toMatch(/akteur: PLAN_AKTEUR/);
    expect(TUER).toMatch(/freigegebenVon: von/);
  });

  it("le jugement passe par zellenEntscheidung, la décision que le plan à la main utilise", () => {
    expect(TUER).toMatch(/zellenEntscheidung\(\{/);
    expect(TUER).toMatch(/feld: "gemeldet"/);
  });
});
