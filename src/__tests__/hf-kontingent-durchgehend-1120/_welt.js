// ============================================================
//  HF 20.11 · PLANUNG NACH VERTRAG DURCHGEHEND — le monde inventé des bancs.
//  DATES RELATIVES : la semaine est celle d'aujourd'hui (lundi calculé), le
//  contrat « gültig ab » un an avant. Aucune semaine écrite en dur.
//  « Vertrag Testperson » : 10 h/Woche (Lohnbuchhaltung) ; lundi + mardi
//  07:00–11:00 dans le Kasten 0 (8 h). Le Kasten 1 porte un mercredi
//  à durée choisie, vide : y poser la personne ajoute ses heures.
//  « Ohne Testperson » : aucun contrat ni Wochenkontingent.
// ============================================================
import { emptyBlock } from "../../lib/woche.js";
import { weekTagFor } from "../../lib/dates.js";
import { montagVonDatum, isoTag } from "../../lib/planung/kontingentWoche.js";
import { KONTINGENT_SCHALTER, KONTINGENT_SPERRE_SCHALTER, KONTINGENT_DURCHGEHEND_SCHALTER, KONTINGENT_TOLERANZ_SCHLUESSEL } from "../../lib/planung/vertragsKontingent.js";

export const NAME = "Vertrag Testperson";
export const OHNE = "Ohne Testperson";
export const MI = 2;
export const MONTAG = montagVonDatum(new Date());
export const TAG = weekTagFor(MONTAG);
export const AB = isoTag(new Date(MONTAG.getFullYear() - 1, MONTAG.getMonth(), 1));
const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });

export function kasten(stunden, namenJeTag = {}, zeilen = 2) {
  const b = emptyBlock();
  for (const [d, u] of Object.entries(stunden)) { b.titles[d] = "Musterstadt"; b.days[d] = { ...b.days[d], uhrzeit: u, kunde: "Musterbahn" }; }
  b.pers = Array.from({ length: zeilen }, (_, z) => ({ perDay: Array.from({ length: 7 }, (_, d) =>
    (stunden[d] ? { ...leer(), funktion: "100 SI", gemeldet: (z === 0 && namenJeTag[d]) || "" } : leer())) }));
  return b;
}
/** La semaine : Kasten 0 = 8 h de la personne ; Kasten 1 = un mercredi `mi` (« 07:00-10:12 »), vide. */
export const woche = (mi = "07:00-10:00", { tag = TAG, montag = MONTAG } = {}) => ({ tag, monday: montag.toISOString(), blocks: [
  kasten({ 0: "07:00-11:00", 1: "07:00-11:00", 2: "07:00-11:00" }, { 0: NAME, 1: NAME }),
  kasten({ [MI]: mi }),
] });
/** La même semaine, la personne `name` posée le mercredi du Kasten 1. */
export function mitMittwoch(w, name = NAME) {
  const b = w.blocks.map((x) => JSON.parse(JSON.stringify(x)));
  b[1].pers[0].perDay[MI].gemeldet = name;
  return { ...w, blocks: b };
}
export const SD = () => ({ mitarbeiter: [{ id: "ma-v-1", name: NAME, aktiv: true }, { id: "ma-v-2", name: OHNE, aktiv: true }],
  vertragsWochenstunden: { "ma-v-1": [{ ab: AB, stunden: 10 }] } });

/** La carte read_from du banc. `toleranz` : valeur brute écrite (undefined = absente). */
export function karte({ durchgehend = true, sperre = true, toleranz = undefined, haupt = true } = {}) {
  const k = {};
  if (haupt) k[KONTINGENT_SCHALTER] = "an";
  if (sperre) k[KONTINGENT_SPERRE_SCHALTER] = "an";
  if (durchgehend) k[KONTINGENT_DURCHGEHEND_SCHALTER] = "an";
  if (toleranz !== undefined) k[KONTINGENT_TOLERANZ_SCHLUESSEL] = toleranz;
  return k;
}

/** Un serveur de Freigaben en mémoire (la table + les trois RPC), pour les bancs du client. */
export function freigabeServer() {
  const zeilen = [];
  let n = 0;
  return {
    zeilen,
    lesen: async (wochen) => zeilen.filter((z) => wochen.includes(z.woche) && !z.zurueckgenommen_am),
    setzen: async (f) => {
      const da = zeilen.find((z) => z.woche === f.woche && z.ma_ref === f.maRef && !z.zurueckgenommen_am);
      if (da) return { ...da, schon: true };
      n += 1;
      const z = { id: `f${n}`, woche: f.woche, ma_ref: f.maRef, name: f.name, ist_min: f.istMin, soll_min: f.sollMin, von_name: f.von,
        angelegt_am: new Date(Date.now() - 60000).toISOString(), zurueckgenommen_am: null };
      zeilen.push(z); return { ...z, schon: false };
    },
    zuruecknehmen: async (f) => {
      const z = zeilen.find((x) => x.woche === f.woche && x.ma_ref === f.maRef && !x.zurueckgenommen_am);
      if (!z) return { zurueckgenommen: false };
      z.zurueckgenommen_am = new Date().toISOString(); return { ...z, zurueckgenommen: true };
    },
  };
}
