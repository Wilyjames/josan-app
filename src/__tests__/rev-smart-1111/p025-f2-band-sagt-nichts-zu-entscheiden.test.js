// REPRIS DU PARCOURS 025 (rev-smart, vert ; même correction que P095-F6, d7e0e21db5) : sur l'écran « Anträge », la bande « Josan denkt mit » dit « Hier ist nichts zu entscheiden; in deiner Lage wartet etwas. » alors qu'une Krankmeldung y attend la décision de l'Einsatzleitung (et que la Lage dit « Anträge entscheiden 2 ») — à verdir par la correction dans src/lib/smart/beifahrer.js (l.211-212, `grund`) + src/legacy/App.jsx l.5216 (passer `hierOffen:altZaehler[view]`).
// ============================================================
//  PARCOURS 025 (11.11.2026) · Einsatzleitung · Anträge et Abwesenheit.
//
//  JOUÉ EN LOCAL (build de prod, monde de banc PGlite, Chromium 1366×768 et
//  390×844) : compte « Einsatzleitung », menu Kommunikation → Anträge. La
//  liste montre « OFFEN (2) » dont une Krankmeldung que CE profil décide
//  (bouton « Bestätigen », sonder.antrag_krank) ; le menu porte « Anträge 2 »
//  et la Lage « Anträge entscheiden 2 ». Et la bande, sous la liste :
//  « Hier ist nichts zu entscheiden; in deiner Lage wartet etwas. · Lage
//  öffnen ». La Lage renvoie sur Anträge, Anträge renvoie sur la Lage.
//
//  CAUSE. `beifahrerFuer` (lib/smart/beifahrer.js) ne connaît que la file du
//  Kompass ; aucune règle de la file ne vise `antr` (les Anträge sont comptés
//  par le compteur « alt » de la coque, `altZaehler.antr = openA`,
//  App.jsx l.4334 et l.4624). `hier` est donc vide et la bande tombe sur
//  ANDERSWO — la même famille que FEHLER 25 (la page `entscheidungen`).
//
//  CE QUE CE BANC EXIGE : quand l'écran affiché a lui-même des cas ouverts
//  (le compteur de son menu, passé en `hierOffen`), la bande ne dit pas
//  « hier nichts ». Les comptes (`anderswo`) ne changent pas.
//  Monde inventé ; aucun réseau.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import JosanBand from "../../modules/smart/components/JosanBand.jsx";
import { beifahrerFuer, BEIFAHRER_GRUND } from "../../lib/smart/beifahrer.js";
import { ansichtenVon } from "../../lib/roles.js";

const JETZT = "2026-11-11T08:00:00.000Z";
const WELT = {
  jetzt: JETZT,
  problemSchichten: [{ sid: "s1-erfunden", name: "Musterstadt Nord (erfunden)", baustelle: "Musterstadt Nord (erfunden)" }],
  einweisungFehlt: [{ sid: "s2-erfunden", baustelle: "Hanau Süd (erfunden)", tag: "2026-11-12", name: "M. Ohlsen (erfunden)" }],
};
const ERLAUBT = ansichtenVon("einsatzleiter");
const OPT = { jetzt: JETZT, aufschuebe: [], erlaubt: ERLAUBT };

describe("P025-F2 · Anträge : la bande ne contredit pas la liste", () => {
  it("le monde est celui du défaut : l'Einsatzleitung voit `antr`, des tâches attendent ailleurs", () => {
    expect(ERLAUBT).toContain("antr");
    const b = beifahrerFuer("einsatzleiter", "antr", WELT, OPT);
    expect(b.gelesen).toBe(true);
    expect(b.anderswo).toBeGreaterThan(0);
  });

  it("avec une Krankmeldung ouverte sur l'écran (hierOffen = 1), la raison n'est pas « anderswo »", () => {
    const b = beifahrerFuer("einsatzleiter", "antr", WELT, { ...OPT, hierOffen: 1 });
    expect(b.grund).not.toBe(BEIFAHRER_GRUND.ANDERSWO);
    expect(b.anderswo).toBe(beifahrerFuer("einsatzleiter", "antr", WELT, OPT).anderswo);
  });

  it("rendue, la bande n'écrit pas « Hier ist nichts zu entscheiden » sur l'écran qui a un cas ouvert", () => {
    const html = renderToStaticMarkup(createElement(JosanBand, {
      beifahrer: beifahrerFuer("einsatzleiter", "antr", WELT, { ...OPT, hierOffen: 1 }), onLage: () => {} }));
    expect(html).not.toContain("Hier ist nichts zu entscheiden");
  });

  it("sans cas ouvert ici (hierOffen = 0), la phrase reste VRAIE et reste", () => {
    const b = beifahrerFuer("einsatzleiter", "antr", WELT, { ...OPT, hierOffen: 0 });
    expect(b.grund).toBe(BEIFAHRER_GRUND.ANDERSWO);
  });
});
