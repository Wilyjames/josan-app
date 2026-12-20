// K-R3 (compte 3) — les scènes du bandeau des sources, rendues côté serveur. N'importe QUE des modules présents sur la base
// (tête de reprise/pose-1218-n-essai e47cec2c41) : le même fichier enregistre l'empreinte AUS sur la base et la compare ici.
// Données INVENTÉES (_echtWelt.js) ; aucune paie.
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { appStandMelden, _appStandLeeren } from "../appStand.js";
import { _zusatzLeeren } from "../zusatz.js";
import { QuellenBand } from "../QuellenBand.jsx";
import { echtStand, echtWoche } from "./_echtWelt.js";
import { alsProfil } from "./_rechte.js";

export const T0 = Math.floor(Date.UTC(2026, 11, 15, 7, 30) / 60000);   // 15.12.2026 08:30 Berlin : lecture
export const ECHT = "concept:v2_echte_daten_1217", ZEIT = "concept:v2_quellen_zeit_1218", MAXALTER = "concept:v2_maxalter_1219", ZUST = "fix:v2_quellen_zustaendig_1219";
export const vorwoche = () => ({ ...echtWoche(), tag: "KW50-2026", monday: "2026-12-07T11:00:00.000Z" });
export const folgewoche = () => ({ ...echtWoche(), tag: "KW52-2026", monday: "2026-12-21T11:00:00.000Z" });

/** Les scènes de l'empreinte AUS : { name: { profil, karte, nach (minutes après T0), stand } }. */
export const SZENEN = Object.freeze({
  nurEcht: { profil: "einsatzleiter", karte: { [ECHT]: "an" }, nach: 0 },
  zeit: { profil: "einsatzleiter", karte: { [ECHT]: "an", [ZEIT]: "an" }, nach: 0 },
  zeitMaxalter48: { profil: "einsatzleiter", karte: { [ECHT]: "an", [ZEIT]: "an", [MAXALTER]: "an" }, nach: 48 * 60 },
  zeitAlles: { profil: "chefin", karte: { [ECHT]: "an", [ZEIT]: "an", [MAXALTER]: "an", [ZUST]: "an" }, nach: 48 * 60, nachbarn: true },
  mitarbeiter: { profil: "mitarbeiter", karte: { [ECHT]: "an", [ZEIT]: "an", [MAXALTER]: "an" }, nach: 48 * 60 },
});

/** Rend le bandeau. `extra` : clés ajoutées à la carte de la scène. L'appelant fige Date (vi.setSystemTime). */
export function zeigen(name, extra = {}, { stellen = (ms) => ms } = {}) {
  const s = SZENEN[name];
  _appStandLeeren(); _zusatzLeeren();
  alsProfil(s.profil);
  const karte = { ...s.karte, ...extra };
  schalterLeserSetzen(() => karte);
  const st = echtStand();
  if (s.nachbarn) st.weeks = [vorwoche(), ...st.weeks, folgewoche()];
  appStandMelden(st, { an: () => true, jetzt: () => T0 });
  stellen((T0 + s.nach) * 60000);
  try { return renderToStaticMarkup(h(QuellenBand)); } finally { schalterLeserSetzen(null); }
}
