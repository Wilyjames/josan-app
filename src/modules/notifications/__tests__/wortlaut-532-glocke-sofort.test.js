// Wortlaut 532, domaine 2 : en mode table la relecture de la cloche part au
// serveur ; « Zur Kenntnis genommen » doit se voir sur SA cloche tout de suite.
import { describe, it, expect } from "vitest";
import { QueryClient } from "@tanstack/react-query";
import { glockeVorab } from "../hooks.js";

const KEY = "dispo:master";
const liste = () => [{ id: "a", gelesen_am: null, bestaetigt_am: null }, { id: "b", gelesen_am: null, bestaetigt_am: null }];

describe("532 · le geste de la cloche se voit avant la relecture", () => {
  it("accuser une cloche la marque accusée et lue, elle seule", async () => {
    const qc = new QueryClient();
    qc.setQueryData(["notifications", KEY], liste());
    await glockeVorab(qc, KEY, (n) => ({ bestaetigt_am: n.bestaetigt_am || "T", gelesen_am: n.gelesen_am || "T" }), "a");
    const [a, b] = qc.getQueryData(["notifications", KEY]);
    expect(a).toMatchObject({ bestaetigt_am: "T", gelesen_am: "T" });
    expect(b.bestaetigt_am, "la voisine ne bouge pas").toBeNull();
  });

  it("« tout lu » marque toutes les cloches, sans écraser une date déjà posée", async () => {
    const qc = new QueryClient();
    qc.setQueryData(["notifications", KEY], [{ id: "a", gelesen_am: "ALT" }, { id: "b", gelesen_am: null }]);
    await glockeVorab(qc, KEY, (n) => ({ gelesen_am: n.gelesen_am || "T" }), null);
    expect(qc.getQueryData(["notifications", KEY]).map((n) => n.gelesen_am)).toEqual(["ALT", "T"]);
  });

  it("une liste pas encore lue reste non lue (pas de liste inventée)", async () => {
    const qc = new QueryClient();
    await glockeVorab(qc, KEY, () => ({ gelesen_am: "T" }), "a");
    expect(qc.getQueryData(["notifications", KEY])).toBeUndefined();
  });
});
