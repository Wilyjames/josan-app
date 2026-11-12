// BANC (vert sur la prod 145305cc56, la faute est corrigée) : la Lage du Teamleiter, un jour où UNE personne travaille, dit
// « Heute arbeiten 1 Person auf 1 Baustelle. » (verbe au pluriel avec un sujet au
// singulier) — à verdir par la correction dans src/modules/smart/components/Lage.jsx:235
// (« arbeitet » quand heute.leute === 1, « arbeiten » sinon).
//
// Parcours 011 (Teamleiter · Plan, Einsätze, Schichten, Einsatzsteuerung), 11.11.2026 :
// vu dans l'app construite, monde de banc local, mardi 10.11 au soir (une seule Schicht :
// Karlsruhe Gbf 20:00-04:30). Données inventées.
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Lage from "../../modules/smart/components/Lage.jsx";
import { lageFuer } from "../../lib/smart/lage.js";
import { dispoHeute } from "../../lib/smart/startTag.js";
import { unpackWeek } from "../../lib/woche.js";

const JETZT = new Date("2026-11-10T19:00:00Z");   // mardi 10.11.2026, 20:00 à Berlin
const zeile = (uz, st) => [uz, "Bank Kunde", "A-0011", "X", "", "", st, "", "", "", "", "", "", ""];
const leer = () => ["", "", "", "", "", "", "", "", "", "", "", "", "", ""];
const WOCHE = unpackWeek({ tag: "09.11-15.11.26", monday: "2026-11-09T00:00:00.000Z", blocks: [{
  a: "Bankstraße 1, 76131 Karlsruhe", rn: "", m: [],
  t: ["", "Bank Baustelle", "", "", "", "", ""],
  d: [leer(), zeile("20:00-04:30", "Erfolgreich"), leer(), leer(), leer(), leer(), leer()],
  p: [[["", "", "", ""], ["100 SI", "Bank Person Eins", "Bank Person Eins", "X"], ["", "", "", ""], ["", "", "", ""], ["", "", "", ""], ["", "", "", ""], ["", "", "", ""]]],
}] });

const html = (heute) => renderToStaticMarkup(createElement(Lage, {
  lage: lageFuer("teamleiter", {}, { jetzt: JETZT }), drole: "teamleiter", name: "Bank Teamleitung", jetzt: JETZT, heute }));
const satz = (h) => (/data-anker="start.satz">([\s\S]*?)<\/p>/.exec(h) || [])[1].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();

describe("Parcours 011 · Lage, la phrase du jour", () => {
  it("le monde de banc : une personne, une Baustelle aujourd'hui", () => {
    const h = dispoHeute({ weeks: [WOCHE], jetzt: JETZT });
    expect(h.plan).toBe(true);
    expect(h.leute).toBe(1);
    expect(h.baustellen.length).toBe(1);
  });

  it("une personne : « Heute arbeitet 1 Person auf 1 Baustelle. »", () => {
    const s = satz(html(dispoHeute({ weeks: [WOCHE], jetzt: JETZT })));
    expect(s).toMatch(/^Heute arbeitet 1 Person auf 1 Baustelle\./);
  });

  it("témoin : deux personnes gardent « arbeiten »", () => {
    const h = { ...dispoHeute({ weeks: [WOCHE], jetzt: JETZT }), leute: 2 };
    expect(satz(html(h))).toMatch(/^Heute arbeiten 2 Leute auf 1 Baustelle\./);
  });
});
