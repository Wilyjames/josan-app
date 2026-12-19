// K-R3-RESTE (compte 3) — les scènes de la clé concept:v2_quellen_lesung_1219, rendues côté serveur. N'importe QUE des modules
// présents sur la base (l'arbre testé moins les blocs du lot, _kr3LesungLot.js ; base CALCULÉE au moment du banc) : le même
// fichier enregistre l'empreinte AUS sur la base et la compare ici. Toutes les scènes ont le bandeau complet (quellen_zeit_voll) AN.
// Données INVENTÉES (_echtWelt.js) ; aucune paie, aucun motif d'absence affiché.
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

export const T0 = Math.floor(Date.UTC(2026, 11, 15, 7, 30) / 60000);   // 15.12.2026 08:30 Berlin
export const ECHT = "concept:v2_echte_daten_1217", ZEIT = "concept:v2_quellen_zeit_1218", MAXALTER = "concept:v2_maxalter_1219", VOLL = "concept:v2_quellen_zeit_voll_1219";
const ALLE = Object.freeze({ [ECHT]: "an", [ZEIT]: "an", [MAXALTER]: "an", [VOLL]: "an" });

/** La semaine du banc où « MA-04 » (planifié mercredi 16.12.2026) s'appelle « Dana Beispiel ». */
export function wocheMitName() {
  const w = echtWoche();
  return { ...w, blocks: w.blocks.map((b) => ({ ...b, pers: b.pers.map((p) => ({ perDay: p.perDay.map((d) => (d && d.maId === "e04" ? { ...d, gemeldet: "Dana Beispiel" } : d)) })) })) };
}
/** Une absence ACCORDÉE de Dana le 16.12.2026 (le motif est dans la donnée, il ne doit jamais apparaître). */
export const ABWESEND = Object.freeze([{ typ: "urlaub", status: "genehmigt", mitarbeiterId: "e04", von: "2026-12-16", bis: "2026-12-16", grund: "Familienfeier" }]);

/** Les scènes de l'empreinte AUS : { name: { profil, karte, nach (minutes après T0), widerspruch?, lesung? } }. */
export const SZENEN = Object.freeze({
  voll: { profil: "chefin", karte: ALLE, nach: 0 },
  voll48: { profil: "einsatzleiter", karte: ALLE, nach: 48 * 60 },
  mitarbeiter: { profil: "mitarbeiter", karte: ALLE, nach: 48 * 60 },
  vollAus: { profil: "chefin", karte: { [ECHT]: "an", [ZEIT]: "an", [MAXALTER]: "an" }, nach: 25 * 60, lesung: "gleich" },
  widerspruch: { profil: "chefin", karte: ALLE, nach: 0, widerspruch: true },
  widerspruchEinsatz: { profil: "einsatzleiter", karte: ALLE, nach: 0, widerspruch: true },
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
/** `zeilen` (facultatif, banc ④) : la table des droits posée à la place du standard ; absente = le standard (empreinte AUS inchangée). */
export async function zeigen(name, extra = {}, { stellen = (ms) => ms, vorher = () => {}, zeilen } = {}) {
  const s = SZENEN[name];
  _appStandLeeren(); _zusatzLeeren(); vorher();
  if (zeilen) alsProfil(s.profil, zeilen); else alsProfil(s.profil);
  const karte = { ...s.karte, ...extra };
  schalterLeserSetzen(() => karte);
  try {
    const st = s.widerspruch ? echtStand({ weeks: [wocheMitName()], antraege: ABWESEND.map((a) => ({ ...a })) }) : echtStand();
    if (s.widerspruch) st.week = st.weeks[0];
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
