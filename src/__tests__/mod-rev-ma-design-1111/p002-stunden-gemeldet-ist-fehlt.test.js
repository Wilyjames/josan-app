// Repris du parcours 002 (a/parcours-002-1111 @c1b97df843), VERT dans la revue ma-design — était : une Ist-Zeit DÉCLARÉE par le Mitarbeiter (st « offen » + meldung, le seul état qu'il peut écrire depuis AUD-D07-G2-005) s'affiche « Ist fehlt » dans Stunden et compte dans « Ist-Zeit fehlt — Jetzt nachtragen » — à verdir par la correction dans src/modules/maDesign2/stunden/Stunden.jsx (zeile(), l. 84 et 91 ; sp construit l. 155)
// ============================================================
//  PARCOURS 002 (11.11.2026) — Mitarbeiter, Stunden, téléphone 390×844.
//
//  VU À L'ÉCRAN (build local, monde de banc) : Plan → Schicht du 19.10 →
//  « Zeiten erfassen » 06:45–15:30 → « Ist-Zeit gespeichert — Einsatzleitung
//  prüft » ; la feuille dit « wird geprüft ». Onglet Stunden (même après
//  rechargement) : la ligne du 19.10 dit « Ist fehlt », la tuile
//  « IST-ZEIT FEHLT » reste à 6 et « Jetzt nachtragen › » rouvre la MÊME
//  Schicht — une boucle sans fin pour le salarié.
//
//  CAUSE : `zeile()` ne connaît « pruef » que SOUS `sp.istZeit`
//  (`sp.istZeit ? (sp.pruef ? "pruef" : "ist") : "plan"`) ; or `spiegelFuer`
//  ne pose `istZeit` que pour un relevé « ok » (lib/lohn.js#istEinsatz,
//  l. 841) — et le Mitarbeiter n'écrit plus jamais « ok » (App.jsx saveIst,
//  AUD-D07-G2-005 du 04.11 : « le salarié DÉCLARE, il ne libère pas »).
//  La branche « wird geprüft » est donc morte pour le cas réel ; le banc
//  mq2-stunden-pruef-urlaub fabrique `sp` à la main ({istZeit:true,pruef:true})
//  et ne pouvait pas le voir. Ici, `sp` est construit EXACTEMENT comme
//  l'écran (Stunden.jsx l. 155) à partir de la vraie carte du Befund.
//
//  Monde inventé (palette de démo du module), aucun réseau.
// ============================================================
import { describe, it, expect } from "vitest";
import { weekEinsaetze } from "../../lib/woche.js";
import { befundKarte } from "../../modules/zeitbefund/leser.js";
import { spiegelFuer } from "../../modules/zeitbefund/spiegel.js";
import { wirdGeprueft, zeile } from "../../modules/maDesign2/stunden/Stunden.jsx";
import { stundenPalette, PALETTE_MA_ID } from "../../modules/maDesign2/seedPalette.stunden.js";
import { PALETTE_ICH } from "../../modules/maDesign2/seedPalette.plan.js";

const welt = stundenPalette();
const kw = welt.weeks[welt.weeks.length - 1];
const roh = weekEinsaetze(kw).find((x) => x.name === PALETTE_ICH);
const e = { ...roh, weekTag: kw.tag, date: new Date("2026-11-05T12:00:00") };

/** Ce que saveIst (App.jsx) écrit pour le Mitarbeiter : st « offen », meldung, sans tampon. */
const gemeldet = befundKarte({ ist: { [e.id]: { von: "06:45", bis: "15:30", st: "offen", ts: "2026-11-05T17:00:00.000Z",
  plan: e.net, maId: PALETTE_MA_ID, name: PALETTE_ICH,
  meldung: { von: "06:45", bis: "15:30", wer: PALETTE_ICH, ts: "2026-11-05T17:00:00.000Z" } } } });
/** Le sp de l'écran (Stunden.jsx l. 155), sans raccourci. */
const spWieSchirm = (karte, x) => ({ ...spiegelFuer(x, karte), pruef: wirdGeprueft(karte, x) });

describe("Parcours 002 · Stunden : l'Ist déclaré par le Mitarbeiter", () => {
  it("préalable : la carte voit la déclaration et la dit « à vérifier »", () => {
    expect(roh, "la palette porte une Schicht du Mitarbeiter").toBeTruthy();
    expect(gemeldet.istFuer(e)).toBeTruthy();
    expect(wirdGeprueft(gemeldet, e)).toBe(true);
  });

  it("la ligne dit « wird geprüft » — pas « Ist fehlt »", () => {
    const z = zeile({ ...e, sp: spWieSchirm(gemeldet, e) }, "2026-11-10");
    expect(z.src, "« plan » = pastille « Ist fehlt » et +1 dans la tuile « Ist-Zeit fehlt »").toBe("pruef");
    expect(z.ist, "la ligne porte une plage (pas « — »)").toBeTruthy();
  });

  it("sans déclaration, la ligne dit toujours « Ist fehlt » (le garde-fou n'est pas desserré)", () => {
    const leer = befundKarte({ ist: {} });
    expect(zeile({ ...e, sp: spWieSchirm(leer, e) }, "2026-11-10").src).toBe("plan");
  });
});

// Revue ma-design : la ligne montre la plage DÉCLARÉE (pas le plan), comme l'écran la construit.
import { gemeldeteZeit } from "../../modules/maDesign2/stunden/gemeldet.js";
describe("revue 11.11 · P002-2 : la plage déclarée sur la ligne « wird geprüft »", () => {
  it("06:45 – 15:30 (déclaré), pas les heures du plan", () => {
    const sp = { ...spWieSchirm(gemeldet, e), gemeldet: gemeldeteZeit(gemeldet, e) };
    expect(zeile({ ...e, sp }, "2026-11-10").ist).toBe("06:45 – 15:30");
  });
  it("sans déclaration ou sans carte : null", () => {
    expect(gemeldeteZeit(befundKarte({ ist: {} }), e)).toBe(null);
    expect(gemeldeteZeit(null, e)).toBe(null);
  });
});
