// ============================================================
//  TAGESBERICHT · DESIGN3 (M8, question de la gérante : « pourquoi y a-t-il encore Stand sur la barre verticale alors
//  qu'il est déjà sur l'horizontale ? ») — tagesberichtNav, clé tagesbericht:design :
//   ① leitung + Stand (Team permis) : PAS d'entrée latérale « Tagesbericht · Stand » — l'onglet « Stand » de Team s'affiche
//      sous la même condition (tagesbericht:erinnerung) ; la vue reste dans `allow` et dans tagesberichtMenue ;
//   ② Stand seul (sans la vue Team) : l'entrée latérale reste, c'est son seul accès ;
//   ③ clé design AUS (ou absente) : le menu d'hier, à l'octet (les trois entrées).
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { TAGESBERICHT_SCHALTER } from "../konstanten.js";
import { tagesberichtNav, tagesberichtMenue, TAGESBERICHT_ANSICHT, TEAM_ANSICHT, STAND_ANSICHT, ERINNERUNG_SCHALTER, DESIGN_SCHALTER } from "../schalter.js";

const karte = (k) => schalterLeserSetzen(k === undefined ? null : () => k);
afterEach(() => karte(undefined));
const NAV = [["PLANUNG", [["plan", "Wochenplan", "i"]]], ["TEAM", [["konto", "Mein Konto", "i"]]]];
const BASIS = { [TAGESBERICHT_SCHALTER]: "an", [ERINNERUNG_SCHALTER]: "an" };
const eintraege = (nav) => nav.flatMap((g) => g[1].map((x) => x[0]));

describe("design3 · « Stand » une seule fois (menu latéral / onglets de Team)", () => {
  it("① clé design AN, leitung + Stand : pas d'entrée latérale Stand ; la vue reste permise", () => {
    karte({ ...BASIS, [DESIGN_SCHALTER]: "an" });
    const allow = ["plan", "konto", TAGESBERICHT_ANSICHT, TEAM_ANSICHT, STAND_ANSICHT];
    const e = eintraege(tagesberichtNav(NAV, allow, "i"));
    expect(e).toContain(TEAM_ANSICHT);
    expect(e).not.toContain(STAND_ANSICHT);
    expect(tagesberichtMenue(["plan"], "master", { istLeitung: true, darfStand: true })).toContain(STAND_ANSICHT);
  });
  it("② clé design AN, Stand SANS la vue Team : l'entrée latérale reste (son seul accès)", () => {
    karte({ ...BASIS, [DESIGN_SCHALTER]: "an" });
    const e = eintraege(tagesberichtNav(NAV, ["plan", "konto", TAGESBERICHT_ANSICHT, STAND_ANSICHT], "i"));
    expect(e).toContain(STAND_ANSICHT);
  });
  for (const [n, k] of [["aus", { ...BASIS, [DESIGN_SCHALTER]: "aus" }], ["absente", BASIS]]) {
    it(`③ clé design ${n} : le menu d'hier, les trois entrées à leur place`, () => {
      karte(k);
      const allow = ["plan", "konto", TAGESBERICHT_ANSICHT, TEAM_ANSICHT, STAND_ANSICHT];
      const nav = tagesberichtNav(NAV, allow, "i");
      expect(JSON.stringify(nav)).toBe(JSON.stringify([NAV[0], ["TAGESBERICHT", [[TAGESBERICHT_ANSICHT, "Mein Tagesbericht", "i"],
        [TEAM_ANSICHT, "Tagesberichte Team", "i"], [STAND_ANSICHT, "Tagesbericht · Stand", "i"]]], NAV[1]]));
    });
  }
});
