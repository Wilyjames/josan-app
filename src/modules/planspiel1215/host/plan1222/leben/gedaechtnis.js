// ============================================================
//  PLANSPIEL · PLAN 1222 · LEBEN — LA MÉMOIRE DE LA CARTE : ce qui est arrivé depuis l'ouverture, ce qui attend d'être montré, le Vorgang suivi,
//  la coupure. PUR (sans DOM) ; stadt.jsx l'alimente, la ligne (ansicht/Leiste.jsx) et le dessin (zeichnen.js) la lisent.
//  Montrer (`zeigen`) : seulement en « Jetzt », en direct. Hors « Jetzt » les faits sont comptés. Après une coupure ils sont annoncés
//  comme rattrapage, sans défiler comme s'ils arrivaient à l'instant.
// ============================================================
import { ausJournal, ausVorgaengen, buendeln, speicherNeu, uhrText } from "./fakten.js";

export const NACHHOL_MS = 15000;   // après une coupure, tout ne se relit pas d'un coup : ce qui apparaît encore pendant ce temps est du rattrapage
export const MAX_LISTE = 200, ANSAGE_MS = 60000;   // si longtemps, le rattrapage reste annoncé
/** Un fait complété par la lecture suivante : le paquet montre l'état complet (le total et l'identité ne changent pas). */
const auffrischen = (b) => { const { zustand, grund, text } = b.teile[b.teile.length - 1]; return b.anzahl === 1 ? { ...b, zustand, grund, text } : { ...b, zustand, grund }; };
export function gedaechtnisNeu() {
  const sp = speicherNeu(), S = { liste: [], letzte: null, wartend: 0, nachgeholt: null, gelesenAm: null, unterbrochen: null, folge: null, punkte: null };
  let nachholen = false, nachholenBis = 0, nachholenSeit = null;
  const ansagen = (n, seit, jetzt) => { S.nachgeholt = { anzahl: (S.nachgeholt ? S.nachgeholt.anzahl : 0) + n, seit: S.nachgeholt ? S.nachgeholt.seit : seit, am: jetzt }; };
  return {
    lage: () => S,
    /** Une fin attend d'être confirmée : relire la mémoire même si rien n'a changé. */
    offen: () => sp.fort.size > 0,
    /** Une lecture est arrivée → les paquets à montrer maintenant sur la carte ([] : rien ne bouge). `frisch` = les données ont vraiment été relues. */
    lesen({ punkte = null, lesung, betrieb = null, jetzt, ruhe = true, frisch = true }) {
      const f = [...ausVorgaengen(sp, punkte, { jetzt, lesung }), ...ausJournal(sp, betrieb, { jetzt })];
      if (punkte) S.punkte = punkte;
      if (sp.ergaenzt) { sp.ergaenzt = false; S.liste = S.liste.map(auffrischen); if (S.letzte) S.letzte = auffrischen(S.letzte); }
      if (frisch) S.gelesenAm = jetzt;
      if (nachholen && frisch && !S.unterbrochen && !nachholenBis) nachholenBis = jetzt + NACHHOL_MS;
      if (nachholenBis && jetzt > nachholenBis) { nachholen = false; nachholenBis = 0; nachholenSeit = null; }
      const rueck = nachholen && !S.unterbrochen;
      if (!f.length) return [];
      const b = buendeln(f);
      S.liste = [...b.slice().reverse(), ...S.liste].slice(0, MAX_LISTE);
      S.letzte = b.find((x) => x.kritisch) || (b.some((x) => x.anzahl > 1) ? b[0] : b[b.length - 1]);   // regroupé : le plus important d'abord
      if (S.unterbrochen || rueck) { ansagen(f.length, nachholenSeit, jetzt); return []; }
      S.nachgeholt = null;
      if (!ruhe) { S.wartend += f.length; return []; }
      return b;
    },
    /** L'état du canal (window.PL_PULS) : « unterbrochen » | « offline » | « live » | « unbekannt ». → true si quelque chose a changé. */
    kanal(art) {
      const aus = art === "unterbrochen" || art === "offline";
      if (aus && !S.unterbrochen) { S.unterbrochen = { art, stand: S.gelesenAm }; nachholenSeit = S.gelesenAm; return true; }
      if (!aus && S.unterbrochen) { S.unterbrochen = null; nachholen = true; nachholenBis = 0; return true; }
      return false;
    },
    /** Retour à « Jetzt » : ce qui est arrivé entre-temps est annoncé, la liste le détaille. → le nombre. */
    zurueck(jetzt = 0) { const n = S.wartend; S.wartend = 0; if (n) ansagen(n, null, jetzt); return n; },
    /** L'annonce du rattrapage s'efface après ANSAGE_MS ; la liste garde tout. */
    altern(jetzt) { if (S.nachgeholt && jetzt - S.nachgeholt.am > ANSAGE_MS) S.nachgeholt = null; },
    folgen(id) { S.folge = id || null; },
    /** Le Vorgang suivi, là où il est ; fini → { fertig } ; jamais lu → null. */
    gefolgt() { if (!S.folge) return null; const p = (S.punkte || []).find((x) => x.id === S.folge); if (p) return { punkt: p, fertig: null }; const v = sp.weg.get(S.folge); return v ? { punkt: null, fertig: v } : { punkt: null, fertig: null }; },
    alarme: () => (S.punkte || []).filter((p) => p.alarm && !p.lohn),
  };
}

export const nachgeholtText = (n) => `Nachgeholt: ${n.anzahl === 1 ? "1 Änderung" : `${n.anzahl} Änderungen`}${n.seit ? ` seit ${uhrText(n.seit)} Uhr` : ""}`;
