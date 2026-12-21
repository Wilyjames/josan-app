// T51 · W1 — projektFilter, facettenOptionen, facetteSetzen, trackerZielOeffnen (purs).
import { describe, it, expect, vi } from "vitest";
import { projektFilter, facettenOptionen, facetteSetzen, trackerZielOeffnen } from "../../modules/projekte/einsatzProjekt.js";
import { P1, kasten, woche } from "./_welt.js";

const P2 = { id: "p2", titel: "Zweite", lose: [{ id: "z", projektNr: "9001", titel: "Los 020" }] };
const b = kasten([{ pnr: "9001", titel: "A" }, { pnr: "9002", titel: "A" }, { anr: "A-7", titel: "A" }, { titel: "Ohne" }, { pnr: "7777", titel: "B" }]);
const proj = [{ ...P1, anrs: ["A-7"] }];

describe("projektFilter — ce que chaque facette laisse passer", () => {
  const pass = (s, p = proj) => [0, 1, 2, 3, 4].filter((d) => projektFilter(s, p)(b, d));
  it("p: le projet entier (ses Lose ET ohne Los)", () => { expect(pass("p:p1")).toEqual([0, 1, 2]); });
  it("l: un Los seulement", () => { expect(pass("l:p1:los_9002")).toEqual([1]); });
  it("o: seulement « ohne Los »", () => { expect(pass("o:p1")).toEqual([2]); });
  it("k: seulement sans projet", () => { expect(pass("k:")).toEqual([3, 4]); });
  it("m: seulement mehrdeutig", () => { expect(pass("m:", [...proj, P2])).toEqual([0]); });
  it("une clé inconnue ne laisse RIEN passer", () => { expect(pass("x:p1")).toEqual([]); expect(pass("")).toEqual([]); });
});

describe("facettenOptionen — les options d'une semaine", () => {
  it("projet (alle Lose), ses Lose touchés, ohne Los, ohne Projekt, mehrdeutig", () => {
    const o = facettenOptionen(woche(b), [...proj, P2]);
    expect(o.map((x) => x.wert)).toEqual(["p:p1", "l:p1:los_9002", "o:p1", "k:", "m:"]);
    expect(o[0].text).toBe("Strecke Erfunden · alle Lose");
    expect(o[1].text).toBe("Strecke Erfunden · Los Los 011");
  });
  it("une semaine vide : aucune option", () => { expect(facettenOptionen({ blocks: [] }, proj)).toEqual([]); expect(facettenOptionen(null, proj)).toEqual([]); });
});

describe("facetteSetzen — l'objet filters", () => {
  it("pose projekt { schluessel, passt } sans toucher le reste ; « alle » le retire", () => {
    const f0 = { status: "", kunde: "K", ma: "", funktion: "", auto: false };
    const f1 = facetteSetzen(f0, "l:p1:los_9002", proj);
    expect(f1.kunde).toBe("K"); expect(f1.projekt.schluessel).toBe("l:p1:los_9002"); expect(f1.projekt.passt(b, 1)).toBe(true); expect(f1.projekt.passt(b, 0)).toBe(false);
    expect(f0.projekt, "l'objet d'avant n'est pas muté").toBeUndefined();
    const f2 = facetteSetzen(f1, "", proj);
    expect("projekt" in f2).toBe(false); expect(f2).toEqual(f0);
  });
});

describe("trackerZielOeffnen — la pastille ouvre le projet sur ses Nachträge (AN seulement)", () => {
  const z = { view: "projekte", schluessel: "projekt:p1", extra: { oeffnen: "nachtraege", losId: "los_9002" } };
  it("AUS : rien", () => { const setOffenId = vi.fn(); expect(trackerZielOeffnen(z, { an: false, setOffenId, fenster: null })).toBe(false); expect(setOffenId).not.toHaveBeenCalled(); });
  it("AN : le segment Projekte, le projet ouvert, la liste NACHTRÄGE visée", () => {
    const setOffenId = vi.fn(), setPjSeg = vi.fn(); const el = { scrollIntoView: vi.fn(), setAttribute: vi.fn() };
    const fenster = { document: { querySelector: vi.fn(() => el) }, setTimeout: (f) => f() };
    expect(trackerZielOeffnen(z, { an: true, setOffenId, setPjSeg, fenster })).toBe(true);
    expect(setPjSeg).toHaveBeenCalledWith("projekte"); expect(setOffenId).toHaveBeenCalledWith("p1");
    expect(fenster.document.querySelector).toHaveBeenCalledWith('[data-anker="projekte.nachtraege"]'); expect(el.setAttribute).toHaveBeenCalledWith("data-suchziel", "an");
  });
  it("AN mais une cible de la recherche ordinaire (sans extra.oeffnen) : rien, la recherche garde son chemin", () => {
    const setOffenId = vi.fn();
    expect(trackerZielOeffnen({ view: "projekte", schluessel: "projekt:p1", extra: null }, { an: true, setOffenId, fenster: null })).toBe(false);
    expect(trackerZielOeffnen({ ...z, schluessel: "nachtrag:n1" }, { an: true, setOffenId, fenster: null })).toBe(false);
    expect(setOffenId).not.toHaveBeenCalled();
  });
});
