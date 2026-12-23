// 23.12.2026 · P2 · Chaque cas a été vu dans l'app montée ou reproduit avant correction. Plans inventés.
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { siplaModell } from "../siplaModell.js";
import { planen } from "../logic.js";
import { rechenweg } from "../rechenweg.js";
import { aufstellplan } from "../aufstellplan.js";
import { feldSetzen, formularAusModell, modellAusFormular } from "../siplaManuell.js";
import ManuellErfassung from "../components/ManuellErfassung.jsx";
import { schulfall } from "./siplaFixture.js";

const modell = () => siplaModell(schulfall({ texte: { t214: "TWS höchstens 400 m." } }), { erweitert: true });
/** Le même plan, voie de travail non fermée en mesure 4 : 150 m d'office. */
const agl4 = () => { const m = modell(); return { ...m, abschnitte1: m.abschnitte1.map((a) => ({ ...a, raeumzeitS: 5 })), gleise: m.gleise.map((g) => (g.art === "agl" ? { ...g, massnahme: 4, vArbeitKmh: 100 } : g)) }; };

describe("les textes 2.10 à 2.16 dans « Angaben des Sicherungsplans bearbeiten »", () => {
  it("la consigne de la BzS lue dans le plan se montre dans son champ", () => {
    expect(renderToStaticMarkup(createElement(ManuellErfassung, { bearbeiten: true, start: modell(), onFertig() {}, onAbbruch() {} }))).toContain("TWS höchstens 400 m.");
  });
  it("ce qu'on y tape arrive dans le plan, les autres textes restent", () => {
    const neu = modellAusFormular(feldSetzen(formularAusModell(modell()), "texte.2.14", "HFE muss den Annäherungspunkt sehen."));
    expect(neu.texte["2.14"]).toBe("HFE muss den Annäherungspunkt sehen.");
    expect(neu.texte["2.10"]).toBe(modell().texte["2.10"]);
  });
  it("de même pour l'Abschnitt 3", () => {
    const f = feldSetzen(feldSetzen(formularAusModell(modell()), "abschnitt3.vorhanden", true), "abschnitt3.3.4", "Feldseite");
    expect(modellAusFormular(f).abschnitt3["3.4"]).toBe("Feldseite");
  });
});

describe("le Rechenweg dit ce que le plan a fait", () => {
  const zuschlag = (m, opt) => { const w = rechenweg(m, planen(m, opt)); return w.wege.filter((x) => x.art === "annaeherung").map((x) => x.schritte.find((s) => /Fußnote 2/.test(s.titel))); };
  it("150 m d'office : le motif est écrit, jamais « kein Zuschlag »", () => {
    const [agl, ngl] = zuschlag(agl4(), {});
    expect(agl.eingesetzt).toBe("840 + 150".replace("840", String(agl.ergebnis - 150)));
    expect(agl.bedingung).toMatch(/Maßnahme 4/);
    expect(ngl.eingesetzt).toMatch(/\+ 0$/);
    expect(ngl.bedingung).toMatch(/^kein Zuschlag/);
  });
  it("la longueur est là : aucune phrase « Die Länge der Arbeitsstelle fehlt »", () => {
    const m = modell(); expect(m.abschnitte1[0].laengeM).toBe(60);
    expect(rechenweg(m, planen(m, {})).hinweise).toEqual([]);
  });
  it("règle de pose choisie : même nombre que le plan, pas de « bitte nicht freigeben »", () => {
    for (const warngeberZaehlung of ["aufstellregel", "haus", "annaeherung", "punktuell"]) {
      const m = modell(); const w = rechenweg(m, planen(m, { warngeberZaehlung }));
      expect(w.wege.filter((x) => !x.stimmt), warngeberZaehlung).toEqual([]);
    }
  });
});

describe("une distance inconnue ne se montre pas comme un chiffre sûr", () => {
  it("sans km de centrale : pas de « 0 m » de portée radio, et la distance de la Stückliste est un maximum", () => {
    const m = modell(); const p = planen(m, {});
    expect(aufstellplan(m, p, {}).blaetter[0].funk.weitesteM).toBe(null);
    expect(p.blaetter[0].stueckliste.einschaltstellen.map((e) => e.entfernungHoechstens)).toEqual([true, true]);
    expect(planen(m, { zentraleKm: 12.7 }).blaetter[0].stueckliste.einschaltstellen.map((e) => [e.entfernungZurZentraleM, e.entfernungHoechstens])).toEqual([[1140, undefined], [1140, undefined]]);
  });
});
