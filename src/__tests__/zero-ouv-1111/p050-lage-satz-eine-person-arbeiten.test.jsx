// PREUVE (banc du parcours, sans « .rouge » : vert sur la prod 32b @59df7dbdb8) — était : l'accueil (Assistenz › Lage) écrit « Heute arbeiten 1 Person auf 1 Baustelle. » — verbe au
// pluriel avec un sujet au singulier ; l'allemand correct est « Heute arbeitet 1 Person auf 1 Baustelle. »
// — à verdir par la correction dans src/modules/smart/components/Lage.jsx:235 :
//   {tt(heute.leute === 1 ? "Heute arbeitet" : "Heute arbeiten")} <b>{heute.leute}</b> …
// (et la clé « Heute arbeitet » dans les dictionnaires de tt si la maison la traduit).
//
// PARCOURS 050 (Verwaltung, téléphone 390×844), monde de banc local, horloge simulée au lundi 30.11.2026
// 23:58 (fin de mois, passage de minuit) : en-tête de Lage « Heute arbeiten 1 Person auf 1 Baustelle. ».
// Le monde du banc ci-dessous est celui de design-0311/lage-real (personnes inventées) : le samedi, une
// seule personne sur un seul chantier.
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Lage from "../../modules/smart/components/Lage.jsx";
import { lageFuer } from "../../lib/smart/lage.js";
import { dispoHeute } from "../../lib/smart/startTag.js";

const tage = (fn) => Array.from({ length: 7 }, (_, d) => fn(d));
const WOCHE = { tag: "2026-W44", monday: new Date("2026-10-26T00:00:00"), blocks: [
  { titles: tage((d) => (d === 4 ? "Nord Hbf (erfunden)" : d === 5 ? "Süd Bf (erfunden)" : "")),
    days: tage((d) => (d === 4 ? { uhrzeit: "08:00-16:00" } : d === 5 ? { uhrzeit: "07:00-15:00" } : {})),
    pers: [{ perDay: tage((d) => (d === 4 || d === 5 ? { gemeldet: "Erika Muster" } : {})) },
      { perDay: tage((d) => (d === 4 ? { gemeldet: "Max Muster" } : {})) }] },
] };

function satz(jetzt) {
  const lage = lageFuer("verwaltung", { jetzt, problemSchichten: [], lnFehlt: [], schichtUnbestaetigt: [] }, { jetzt, erlaubt: ["lage", "plan"] });
  const heute = dispoHeute({ weeks: [WOCHE], jetzt: new Date(jetzt) });
  const html = renderToStaticMarkup(createElement(Lage, { lage, drole: "verwaltung", name: "Vera Probe", jetzt, heute, erledigen: [], onGehZu: () => {} }));
  const a = html.indexOf('data-anker="start.satz"');
  return { heute, text: html.slice(a, html.indexOf("</p>", a)).replace(/<[^>]+>/g, "").replace(/^[^>]*>/, "") };
}

describe("PARCOURS 050 · la phrase du jour accorde son verbe", () => {
  it("samedi : une personne, un chantier → « Heute arbeitet 1 Person auf 1 Baustelle. »", () => {
    const { heute, text } = satz("2026-10-31T06:40:00");
    expect(heute).toMatchObject({ plan: true, leute: 1 });
    expect(text).toContain("Heute arbeitet 1 Person auf 1 Baustelle.");
    expect(text).not.toContain("Heute arbeiten 1 Person");
  });
  it("témoin : vendredi, deux personnes → « Heute arbeiten 2 Leute auf 1 Baustelle. »", () => {
    const { text } = satz("2026-10-30T06:40:00");
    expect(text).toContain("Heute arbeiten 2 Leute auf 1 Baustelle.");
  });
});
