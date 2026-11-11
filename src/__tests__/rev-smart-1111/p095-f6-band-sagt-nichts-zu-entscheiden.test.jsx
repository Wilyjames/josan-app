// REPRIS DU PARCOURS 095 (rev-smart, vert ; part App.jsx:5216 au lot C) : sur /antr, sous « OFFEN (2) » et ses boutons Genehmigen/Ablehnen, la bande « Josan denkt mit » écrit « Hier ist nichts zu entscheiden; in deiner Lage wartet etwas. » — à verdir par la correction dans src/lib/smart/beifahrer.js (beifahrerFuer, l. 193 : un écran qui montre lui-même des décisions ouvertes — option `hierOffen` passée par App.jsx:5216 pour `antr`/`abwesenheiten` — se tait comme la file unique)
// ============================================================
//  PARCOURS 095 · Administrator (master) · /antr (1366×768 et 390×844).
//
//  JOUÉ À L'ÉCRAN : « OFFEN (2) » — une Krankmeldung, un Urlaub, chacun avec
//  « Genehmigen / Bestätigen · Ablehnen » — puis, en bas de la même page,
//  « JOSAN DENKT MIT · Hier ist nichts zu entscheiden; in deiner Lage wartet
//  etwas. 27 · Lage öffnen ». C'est le défaut FEHLER 25 (30.10, `/entscheidungen`)
//  sur un autre écran : la bande ne compte que les tâches du Kompass dont le
//  geste vise la vue, et AUCUNE règle du Kompass ne vise `antr` (les demandes
//  ouvertes n'y entrent que si elles touchent une Schicht planifiée,
//  `abwesenheitOffen`). Sur l'écran des Anträge, « rien à décider ici » est faux.
//
//  POURQUOI PAS « antr » DANS BEIFAHRER_FILE_ANSICHTEN : le banc
//  modules/smart/__tests__/smart-band-warteschlange-kein-hier-nichts ③ tient
//  qu'aucun autre écran ne devient muet en bloc. La voie proposée ne tait la
//  phrase QUE quand l'écran porte lui-même des décisions ouvertes (`hierOffen` > 0).
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import JosanBand from "../../modules/smart/components/JosanBand.jsx";
import { beifahrerFuer, josanZahl, BEIFAHRER_GRUND } from "../../lib/smart/beifahrer.js";
import { ansichtenVon } from "../../lib/roles.js";

const JETZT = "2026-11-11T09:00:00.000Z";
const WELT = {
  jetzt: JETZT,
  problemSchichten: [{ sid: "s1-erfunden", name: "Musterstadt Nord (erfunden)", baustelle: "Musterstadt Nord (erfunden)" }],
  einweisungFehlt: [{ sid: "s2-erfunden", baustelle: "Hanau Süd (erfunden)", tag: "2026-11-12", name: "M. Ohlsen (erfunden)" }],
};
const ERLAUBT = ansichtenVon("master");
const OPT = { jetzt: JETZT, aufschuebe: [], erlaubt: ERLAUBT };

describe("parcours 095 · F7 — la bande ne dit pas « rien à décider » sous des demandes ouvertes", () => {
  it("témoin : le monde est celui de l'écran (master voit antr, des tâches attendent ailleurs)", () => {
    expect(ERLAUBT).toContain("antr");
    expect(josanZahl("master", WELT, OPT).zahl).toBeGreaterThan(0);
    expect(beifahrerFuer("master", "antr", WELT, OPT).grund).toBe(BEIFAHRER_GRUND.ANDERSWO);   // sans demande ouverte, la phrase reste vraie
  });

  it("/antr avec 2 demandes ouvertes à l'écran : ni « Hier ist nichts zu entscheiden » ni grund ANDERSWO", () => {
    const b = beifahrerFuer("master", "antr", WELT, { ...OPT, hierOffen: 2 });
    expect(b.grund).not.toBe(BEIFAHRER_GRUND.ANDERSWO);   // ROUGE
    const html = renderToStaticMarkup(createElement(JosanBand, { beifahrer: b, onLage: () => {} }));
    expect(html).not.toContain("Hier ist nichts zu entscheiden");
    expect(b.anderswo).toBeGreaterThan(0);   // le compte « ailleurs » reste (tiroir, chemin vers la Lage)
  });
});
