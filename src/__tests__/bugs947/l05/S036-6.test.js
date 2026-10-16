//  S036-6 (LOW) — une racine de trois lettres attrapait n'importe quel mot.
//
//  `alleAusTabelle` acceptait `m.startsWith(stamm)` quelle que soit la
//  longueur de la racine. « wer » (qui) dort au debut de « werden » : « Was
//  werden wir Montag machen » enregistrait donc un verbe que personne n'avait
//  employe, avec `sicher = true`. Le meme travers vise toutes les racines
//  courtes des six langues : « wo » dans « Wochenende », « ev » (maison, turc)
//  dans « evet », « pat » (lit, roumain) dans « patron ».
//
//  Sous quatre lettres, seul le mot ENTIER compte.
import { describe, it, expect } from "vitest";
import { lesen } from "../../../lib/assistent/grammatik.js";

describe("S036-6 — sous quatre lettres, le mot entier decide", () => {
  it("« werden » n'est pas « wer »", () => {
    const l = lesen("Was werden wir Montag machen");
    expect(l.verstanden.some((x) => x.feld === "verb" && x.text === "werden")).toBe(false);
  });

  it("« Wochenende » n'est pas « wo »", () => {
    const l = lesen("Wochenende");
    expect(l.verstanden.some((x) => x.feld === "verb" && x.text === "wochenende")).toBe(false);
  });

  it("mais « wer » et « wo » se lisent toujours quand ils sont dits", () => {
    expect(lesen("Wer arbeitet Montag").verb).toBe("wer");
    expect(lesen("Wo ist die Schicht").verb).toBe("zeig");
  });

  it("et une racine longue garde sa forme flechie", () => {
    //  « plane » (5 lettres) attrape encore « planen », « planst ».
    expect(lesen("Wir planen eine Schicht").verb).toBe("plane");
    expect(lesen("zeige die Dokumente").verb).toBe("zeig");
  });
});
