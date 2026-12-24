// ============================================================
//  24.12.2026 · DIE PLATTFORM « SMART + WILY » — LE CONTRAT DES PIÈCES : ce que Kopf, Inhalt, Start et Smart reçoivent du cadre (Plattform.jsx).
//  Fabriqué à partir des props de l'hôte, sans un calcul et sans un nombre. Pur : le banc l'appelle tel quel.
// ============================================================
import { tt } from "../../i18n.js";
import { berufFuer, grussFuer, vorname } from "../../lib/assistent/lesart.js";

const lies = (quelle) => (typeof quelle === "function" ? quelle() : quelle);

export function ctxBauen({ props, reiter, setReiter, stellen, letzteAntwort }) {
  const { kontext = null, welt = null, fileWelt = null, aufschuebe = null, meldungen = null, tueren = null, sprache = "de", jetzt = undefined } = props;
  const nun = jetzt || new Date();
  return {
    reiter, setReiter, stellen,   // stellen(satz, { entwurfId }) : la phrase part chez Wily ; avec `entwurfId`, c'est SON brouillon qui revient (zustand.js)
    name: vorname(kontext && kontext.person && kontext.person.name),
    gruss: tt(grussFuer(nun)),
    beruf: tt(berufFuer(kontext && kontext.drole)),
    kontext,
    welt: () => { const w = lies(welt); return jetzt && w && !w.jetzt ? { ...w, jetzt } : w; },   // comme AssistentFrage : l'heure du banc entre dans le monde
    fileWelt: () => lies(fileWelt),
    aufschuebe, meldungen, jetzt: nun, tueren, sprache, tt, letzteAntwort,
  };
}
