// ============================================================
//  LOT H2 · storage.js:934 (ausstandLesen / ausstandSchreiben) — UN ONGLET
//  PÉRIMÉ NE RAMÈNE NI NE REJOUE CE QU'UN AUTRE ONGLET A ÉCARTÉ.
//
//  Audit H2 [mineur] : chaque onglet lit `ausstand:schreiben` UNE fois
//  (`ausstandCache`) et réécrit sa carte ENTIÈRE. L'onglet B, ouvert avant
//  que A écarte une saisie retenue, la rejoue encore, et sa prochaine
//  écriture la remet sur le disque (et efface ce que A a ajouté). Même chose
//  pour le Papierkorb : B réécrit sa vieille carte et y efface ce que A vient
//  d'y déposer.
//
//  Deux onglets = deux instances du module sur le MÊME localStorage.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { stubWelt, stubLocalStorage, montieren, platte, TUNNEL, A } from "./_file-konten-welt.js";

const RETENUE = {
  "state:alt": { json: JSON.stringify({ wert: "retenue, à écarter" }), ts: 1, grund: "kollision", konto: A },
  "state:b": { json: JSON.stringify({ wert: "retenue de B" }), ts: 2, grund: "kollision", konto: A },
};

describe("H2 · storage.js:934 — deux onglets, une file", () => {
  let welt, ls, TabA, TabB;
  beforeEach(async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.spyOn(console, "info").mockImplementation(() => {});
    welt = stubWelt(); ls = stubLocalStorage();
    ls.setItem("ausstand:schreiben", JSON.stringify(RETENUE));
    welt.anmelden(A);
    TabB = await montieren(welt, ls);
    expect(TabB.ausstehendeSchreibungen().map((x) => x.key).sort(), "B a lu la file").toEqual(["state:alt", "state:b"]);
    expect(TabB.verworfeneSchreibungen(), "B a lu le Papierkorb (vide)").toEqual([]);
    TabA = await montieren(welt, ls);
    expect((await TabA.ausstandVerwerfen("state:alt", "falsch getippt", "A")).ok, "A écarte la saisie").toBe(true);
  });
  afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

  it("① le minuteur de B ne rejoue PAS la saisie que A a écartée", async () => {
    await TabB.ausstandSenden();
    expect(welt.schreibungen.filter((s) => s.k === "state:alt"), "rien n'écrase le serveur").toHaveLength(0);
    expect(platte(ls)["state:alt"], "pas de retour dans la file").toBeUndefined();
  });

  it("② une écriture de B ne ramène pas l'écartée et n'efface pas ce que A a ajouté", async () => {
    welt.wirf(TUNNEL());
    await TabA.sSet("state:von_a", { x: 1 });
    await TabB.sSet("state:von_b", { y: 2 });
    const disque = platte(ls);
    expect(disque["state:alt"], "l'écartée ne revient pas").toBeUndefined();
    expect(Object.keys(disque).sort()).toEqual(["state:b", "state:von_a", "state:von_b"]);
  });

  it("③ le Papierkorb : un dépôt de B n'efface pas l'entrée que A vient d'y mettre, et ne ramène pas l'écartée en file", async () => {
    const korb = () => JSON.parse(ls.getItem("ausstand:papierkorb") || "{}");
    expect(korb()["state:alt"], "A l'a déposée").toBeTruthy();
    expect((await TabB.ausstandVerwerfen("state:b", "doppelt", "A")).ok).toBe(true);
    expect(Object.keys(korb()).sort(), "les deux restent au Papierkorb").toEqual(["state:alt", "state:b"]);
    expect(platte(ls), "la file est vide : rien n'est revenu").toEqual({});
  });
});
