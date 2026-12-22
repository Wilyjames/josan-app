// ============================================================
//  PLANSPIEL · KONZEPT P3 (clé planspiel:konzept_lernen_1221, AUS par défaut) — l'hôte (concept V2 ch. 15).
//  Donne à la ville, par un accesseur NON énumérable (comme `engagement`, `entscheidung`) :
//   · PL_APP.lernen — le modèle du lecteur pur lesen/lernen1221.js, sur les Einsatzzusagen de P1 (PL_APP.engagement) et sur
//     l'historique de la Kette DÉJÀ lu par la ville (app._q.leitstand.historie.zeilen = zwilling_kette_woche, la même lecture que
//     le Leitstand). Les semaines alignées sont calculées par le Gedächtnis de la V2 (wochen.js : reihenAusHistorie,
//     zusammenhangAusgerichtet, methodenVergleich — purs) : rien n'est recodé.
//  Les boutons de la ville ouvrent les lieux EXISTANTS (Gedächtnis, Stimme : PL_SEITE.innen) ; rien n'est écrit d'ici.
//  Clé AUS : rien n'est posé — PL_APP d'hier.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { reihenAusHistorie, zusammenhangAusgerichtet, methodenVergleich } from "../../v2/gedaechtnis/wochen.js";
import { lesenLernen1221, LERNEN_SCHALTER, LERNEN_ORTE } from "../lesen/lernen1221.js";

export { LERNEN_SCHALTER, LERNEN_ORTE };
export const lernenAn = (an = schalterAn) => { try { return (an || schalterAn)(LERNEN_SCHALTER) === true; } catch { return false; } };

/** Les séries datées par Bahnhof depuis l'historique déjà lu ; absent → null (« nicht gelesen »), jamais un faux 0. */
export function reihenAusQ(q) {
  const h = q && q.leitstand && q.leitstand.historie;
  const z = h && Array.isArray(h.zeilen) ? h.zeilen : null;
  if (!z || !z.length) return null;
  try { const r = reihenAusHistorie(z); return r && Object.keys(r).length ? r : null; } catch { return null; }
}

export function lernenAnlegen(app, { an = lernenAn } = {}) {
  if (!app || typeof app !== "object" || Object.getOwnPropertyDescriptor(app, "lernen")) return app;
  if (!an()) return app;
  let zuvor = null, zuvorE = null, wert = null;
  Object.defineProperty(app, "lernen", { enumerable: false, configurable: true, get() {
    const q = app._q || null; let e = null; try { e = app.engagement; } catch { e = null; }
    if (q !== zuvor || e !== zuvorE || wert === null) {
      zuvor = q; zuvorE = e;
      try { wert = lesenLernen1221({ engagement: e, reihen: reihenAusQ(q), zusammenhang: zusammenhangAusgerichtet, vergleich: methodenVergleich }, { heute: app._heute || "" }); } catch { wert = null; }
    }
    return wert;
  } });
  return app;
}
