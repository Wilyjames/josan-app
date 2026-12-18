// PLANSPIEL-3 · COUVERTURE (18.12) : les intérieurs suivent le CURSEUR KW de la ville (opt.kw, « 2026-W50 », passé par
// host/innenMotor.jsx#lesen) — avant, ces 9 lecteurs prenaient toujours la KW de `heute`. Sans curseur : sortie inchangée.
import { describe, it, expect } from "vitest";
import { lesenInnenAntraege } from "../antraege.js";
import { lesenInnenBerichte } from "../berichte.js";
import { lesenInnenFahrgemeinschaft } from "../fahrgemeinschaft.js";
import { lesenInnenKommunikation } from "../kommunikation.js";
import { lesenInnenProjekte } from "../projekte.js";
import { lesenInnenQm } from "../qm.js";
import { lesenInnenUnterkunft } from "../unterkunft.js";
import { lesenInnenVerwaltung } from "../verwaltung.js";
import { lesenInnenWochenplan } from "../wochenplan.js";
import { kwVon, standKw, kwGrenzen } from "../kw.js";
import { wocheKw51 } from "./_domaenen-hilfe.js";

const RECHTE = ["antr", "berichte", "ln", "fahrgemeinschaft", "msgs", "projekte", "qmcockpit", "auditmappe", "schulungen", "unterkunft", "dokumente", "stamm", "plan"];
const LESER = { lesenInnenAntraege, lesenInnenBerichte, lesenInnenFahrgemeinschaft, lesenInnenKommunikation, lesenInnenProjekte, lesenInnenQm, lesenInnenUnterkunft, lesenInnenVerwaltung, lesenInnenWochenplan };
const HEUTE = "2026-12-18";   // KW 51
const Q = { weeks: wocheKw51(), sperren: [] };

describe("Intérieurs · curseur KW (opt.kw)", () => {
  it.each(Object.keys(LESER))("%s : stand.kw = la KW du curseur ; sans curseur, la KW du jour et la sortie d'hier", (n) => {
    const f = LESER[n], o = { profil: "chefin", heute: HEUTE, rechte: RECHTE, namen: true };
    const heute = f(Q, o), mitHeute = f(Q, { ...o, kw: kwVon(HEUTE) });
    expect(heute.verweigert).toBeUndefined();
    expect(heute.stand.kw).toBe("2026-W51");
    expect(mitHeute).toEqual(heute);                     // la KW du jour passée en curseur = la sortie sans curseur
    for (const kw of ["2026-W50", "2026-W52", "2026-W46"]) expect(f(Q, { ...o, kw }).stand.kw).toBe(kw);
    // un curseur illisible : la KW n'est pas inventée
    expect(f(Q, { ...o, kw: "irgendwann" }).stand.kw).not.toBe("irgendwann");
  });

  it("Wochenplan : les objets sont ceux de la KW du curseur (KW 51 a la semaine du banc, KW 50 non)", () => {
    const o = { profil: "chefin", heute: HEUTE, rechte: ["plan"], namen: true };
    const k51 = lesenInnenWochenplan(Q, { ...o, kw: "2026-W51" }), k50 = lesenInnenWochenplan(Q, { ...o, kw: "2026-W50" });
    expect(k51.objekte.some((x) => x.art === "woche")).toBe(true);
    expect(k50.objekte.some((x) => x.art === "woche")).toBe(false);
    expect(JSON.stringify(k50.objekte)).not.toBe(JSON.stringify(k51.objekte));
  });

  it("standKw : sans fenêtre, le stand d'hier (même objet) ; avec, sa kw", () => {
    const s = { kw: "2026-W51", heute: HEUTE };
    expect(standKw(s, null)).toBe(s);
    expect(standKw(s, kwGrenzen("2026-W51"))).toBe(s);
    expect(standKw(s, kwGrenzen("2026-W50"))).toEqual({ ...s, kw: "2026-W50" });
  });
});
