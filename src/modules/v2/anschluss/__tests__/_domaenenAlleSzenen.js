// K-R5 (concept:v2_domaenen_alle_1219) — les scènes du banc AN/AUS : semaine réelle inventée (_echtWelt.js), sources partielles
// ou complètes, outils des métiers en doublures (aucun outil de paie). `szenen()` rend, par scène, le JSON des sorties publiques
// (lauf → verdicts, Wochenplan, Vergleich, Krise, Lage) et le HTML du bandeau des sources. Sert à figer AUS sur l'essai (fixture).
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { echtStand } from "./_echtWelt.js";
import { echteVerdikte, echterPlan, echterVergleich, echteKrise, echteDoppelbelegungen, _laufLeeren } from "../echt.js";
import { v2Lage } from "../lage.js";
import { v2WerkzeugeSetzen, _werkzeugeLeeren } from "../werkzeugTor.js";
import { appStandMelden, _appStandLeeren } from "../appStand.js";
import { QuellenBand } from "../QuellenBand.jsx";
import { alsProfil } from "./_rechte.js";

export const H = "2026-12-16";
export const FUHRPARK = (kennzeichen = "XX-1", status = "verfuegbar") => ({ fahrzeuge: [{ id: "F1", kennzeichen, status, sitze: 5, tuevBis: "2027-06-30" }],
  zuordnungen: [{ id: "z1", fahrzeugId: "F1", mitarbeiterId: "e05", von: "2026-12-17", bis: "2026-12-17" }] });
export const HAEUSER = (name = "Haus Ost") => [{ id: "H1", name, baustelle: "Ost", plaetze: 1, status: "Aktiv", belegungen: [] }];
export const MATERIAL = { inventar: [{ id: "A1", name: "", bestand: 1 }], bewegungen: [] };
export const PLAN_BUERO = { funktionen: [{ funktion_id: "f1", name: "Disposition", zellen: { "2026-12-14": { art: "gehalten", traeger: [] }, "2026-12-15": { art: "ungedeckt", traeger: [] } } }], raenge: [], fenster: [] };
export const WERKZEUGE = { materialVerlauf: () => [{ wi: 0, bi: 0, mi: 0, tag: "KW51-2026", dtag: 0, dateIso: "2026-12-14", name: "Funkgerät", menge: 2, artikelId: "A1", baustelle: "Nord" }],
  artikelStand: () => ({ imLager: 1, jeBaustelle: {}, defekt: 0, bestand: 1 }), fahrzeugNutzungssperre: () => null };

export const SZENEN = Object.freeze({
  nurPersonal: { stand: () => echtStand(), werkzeuge: null },
  teilweise: { stand: () => echtStand({ fuhrpark: FUHRPARK() }), werkzeuge: null },
  voll: { stand: () => echtStand({ fuhrpark: FUHRPARK(), unterkuenfte: HAEUSER(), material: MATERIAL, vertretungsplan: PLAN_BUERO }), werkzeuge: WERKZEUGE },
  ohneNamen: { stand: () => echtStand({ fuhrpark: FUHRPARK("", "werkstatt"), unterkuenfte: HAEUSER(""), material: { inventar: [{ id: "A1", name: "", bestand: 1 }], bewegungen: [] } }),
    werkzeuge: { ...WERKZEUGE, materialVerlauf: () => [{ wi: 0, bi: 0, mi: 0, tag: "KW51-2026", dtag: 0, dateIso: "2026-12-14", name: "", menge: 2, artikelId: "A1", baustelle: "Nord" }] } },
});

/** Une scène → { json, html } (chaînes). Le bandeau est rendu avec le relais déposé (appStandMelden). */
export function szene(name) {
  const z = SZENEN[name];
  _laufLeeren(); _werkzeugeLeeren(); _appStandLeeren();
  if (z.werkzeuge) v2WerkzeugeSetzen(z.werkzeuge);
  const S = z.stand();
  const opt = { heute: H };
  const json = JSON.stringify({ verdikte: echteVerdikte(S, opt), plan: echterPlan(S, opt), vergleich: echterVergleich(S, opt), krise: echteKrise(S, opt),
    doppelt: echteDoppelbelegungen(S, opt), lage: v2Lage(S, opt) });
  alsProfil("einsatzleiter");
  appStandMelden(S, { an: () => true, jetzt: () => 0 });
  const html = renderToStaticMarkup(h(QuellenBand, {}));
  _appStandLeeren();
  return { json, html };
}
export const szenen = () => Object.fromEntries(Object.keys(SZENEN).map((n) => [n, szene(n)]));
