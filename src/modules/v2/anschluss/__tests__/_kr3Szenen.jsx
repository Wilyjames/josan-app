// K-R3 (compte 3) — les scènes du bandeau des sources, rendues côté serveur. N'importe QUE des modules présents sur la base
// (tête de reprise/pose-1218-n-essai e47cec2c41) : le même fichier enregistre l'empreinte AUS sur la base et la compare ici.
// Données INVENTÉES (_echtWelt.js) ; aucune paie, aucun motif d'absence.
//  Scènes « lesung » : la lecture dédiée (zusatz.js v2ZusatzMelden) avec une porte `lesen` du banc qui rend TOUJOURS les mêmes
//  objets (comme un cache) : « einmal » = lue à T0 ; « gleich » = relue à l'identique 25 Std. plus tard ; « fehler » = relue
//  25 Std. plus tard, tout échoue.
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { appStandMelden, _appStandLeeren } from "../appStand.js";
import { _zusatzLeeren, v2ZusatzMelden } from "../zusatz.js";
import { QuellenBand } from "../QuellenBand.jsx";
import { echtStand, echtWoche } from "./_echtWelt.js";
import { alsProfil } from "./_rechte.js";

export const T0 = Math.floor(Date.UTC(2026, 11, 15, 7, 30) / 60000);   // 15.12.2026 08:30 Berlin : lecture
export const ECHT = "concept:v2_echte_daten_1217", ZEIT = "concept:v2_quellen_zeit_1218", MAXALTER = "concept:v2_maxalter_1219", ZUST = "fix:v2_quellen_zustaendig_1219";
export const vorwoche = () => ({ ...echtWoche(), tag: "KW50-2026", monday: "2026-12-07T11:00:00.000Z" });
export const folgewoche = () => ({ ...echtWoche(), tag: "KW52-2026", monday: "2026-12-21T11:00:00.000Z" });
const ALLE = { [ECHT]: "an", [ZEIT]: "an", [MAXALTER]: "an" };

/** La semaine du banc où « MA-04 » (planifié mercredi 16.12.2026, Ost) s'appelle « Dana Beispiel ». */
export function wocheMitName() {
  const w = echtWoche();
  return { ...w, blocks: w.blocks.map((b) => ({ ...b, pers: b.pers.map((p) => ({ perDay: p.perDay.map((d) => (d && d.maId === "e04" ? { ...d, gemeldet: "Dana Beispiel" } : d)) })) })) };
}
/** Une absence ACCORDÉE de Dana le 16.12.2026 (le motif est dans la donnée, il ne doit jamais apparaître). */
export const ABWESEND = Object.freeze([{ typ: "urlaub", status: "genehmigt", mitarbeiterId: "e04", von: "2026-12-16", bis: "2026-12-16", grund: "Familienfeier" }]);

/** Les scènes de l'empreinte AUS : { name: { profil, karte, nach (minutes après T0), nachbarn?, widerspruch?, lesung? } }. */
export const SZENEN = Object.freeze({
  nurEcht: { profil: "einsatzleiter", karte: { [ECHT]: "an" }, nach: 0 },
  zeit: { profil: "einsatzleiter", karte: { [ECHT]: "an", [ZEIT]: "an" }, nach: 0 },
  zeitMaxalter48: { profil: "einsatzleiter", karte: ALLE, nach: 48 * 60 },
  zeitAlles: { profil: "chefin", karte: { ...ALLE, [ZUST]: "an" }, nach: 48 * 60, nachbarn: true },
  mitarbeiter: { profil: "mitarbeiter", karte: ALLE, nach: 48 * 60 },
  widerspruch: { profil: "chefin", karte: ALLE, nach: 0, widerspruch: true },
  lesungEinmal: { profil: "chefin", karte: ALLE, nach: 25 * 60, lesung: "einmal" },
  lesungGleich: { profil: "chefin", karte: ALLE, nach: 25 * 60, lesung: "gleich" },
  lesungFehler: { profil: "chefin", karte: ALLE, nach: 25 * 60, lesung: "fehler" },
});

// la porte de lecture du banc : TOUJOURS les mêmes objets (une relecture sans changement)
const UK = Object.freeze({ unterkuenfte: Object.freeze([Object.freeze({ id: "u1", name: "Haus A", betten: 4 })]) });
const VW = Object.freeze({ dokumentTypen: Object.freeze([]), schulungen: Object.freeze([]) });
const gut = async (k) => (k === "state:unterkunft" ? UK : k === "state:verwaltung" ? VW : null);
const schlecht = async () => { throw new Error("banc : Lesen fehlgeschlagen"); };

/** Rend le bandeau. `extra` : clés ajoutées à la carte. `stellen(ms)` fige l'horloge (vi.setSystemTime). → Promise<html> */
export async function zeigen(name, extra = {}, { stellen = (ms) => ms } = {}) {
  const s = SZENEN[name];
  _appStandLeeren(); _zusatzLeeren();
  alsProfil(s.profil);
  const karte = { ...s.karte, ...extra };
  schalterLeserSetzen(() => karte);
  try {
    const st = s.widerspruch ? echtStand({ weeks: [wocheMitName()], antraege: ABWESEND.map((a) => ({ ...a })) }) : echtStand();
    if (s.widerspruch) st.week = st.weeks[0];
    if (s.nachbarn) st.weeks = [vorwoche(), ...st.weeks, folgewoche()];
    stellen(T0 * 60000);
    appStandMelden(st, { an: () => true, jetzt: () => T0 });
    if (s.lesung) {
      await v2ZusatzMelden(gut, { sofort: true });
      stellen((T0 + s.nach) * 60000);
      if (s.lesung === "gleich") await v2ZusatzMelden(gut, { sofort: true });
      if (s.lesung === "fehler") await v2ZusatzMelden(schlecht, { sofort: true });
    }
    stellen((T0 + s.nach) * 60000);
    return renderToStaticMarkup(h(QuellenBand));
  } finally { schalterLeserSetzen(null); }
}
