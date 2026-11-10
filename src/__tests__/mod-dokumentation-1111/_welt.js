// Mondes de banc inventés (aucune personne, aucun chantier réels) — partagés
// par les bancs du lot « mod-dokumentation-1111 ».
import { emptyBlock } from "../../lib/woche.js";

const mkPers = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });

/** Une semaine : `bloecke` = [{ titel, schichten: [{ d, name }] }]. */
export function woche(montag, tag, bloecke) {
  return {
    tag, monday: montag.toISOString(),
    blocks: bloecke.map(({ titel, schichten }) => {
      const b = emptyBlock();
      for (let d = 0; d < 7; d++) b.titles[d] = titel;
      b.pers = [mkPers()];
      for (const s of schichten) {
        b.days[s.d] = { ...b.days[s.d], uhrzeit: "07:00-15:00", kunde: "Bahn Muster", anr: "A-1", ln: "", re: "" };
        b.pers[0].perDay[s.d] = { funktion: "100 SI", gemeldet: s.name, abgerechnet: "", auto: "" };
      }
      return b;
    }),
  };
}

export const KW36 = (bloecke) => woche(new Date(2026, 7, 31), "31.08-06.09.26", bloecke);
export const KW37 = (bloecke) => woche(new Date(2026, 8, 7), "07.09-13.09.26", bloecke);
export const elWelt = (weeks, mehr = {}) => ({
  weeks, conf2: {}, durch: {}, ist: {}, lnState: {}, fotos: {}, stellungnahmen: [], tausch: [],
  materialStore: { bewegungen: [] }, fuelreq: { anfragen: [] }, tbZuordnung: {}, fahrten: [], chats: {}, verlauf: [], ...mehr,
});
export const posten = (buch, name) => (buch.eroeffnung || []).find((p) => p.posten.startsWith(name));
export const kz = (buch) => Object.fromEntries((buch.kennzahlen || []).map((k) => [k.label, k.wert]));
