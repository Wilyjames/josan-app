// ============================================================
//  V2 · ZEIT · naechste24.js (compte 3, 20.12.2026) — concept §13.1 l. 932 (13-05) : « Prochaines 24 h : heures de départ,
//  confirmations, ressources retenues et délais de secours ; calcul précis par intervalle, selon les temps disponibles ».
//  Voisin de zeitachse.js (R-A) qu'il n'altère pas : n'est PAS exporté par zeit/index.js (la liste d'exports d'hier reste exacte).
//  PUR : aucune horloge de l'appareil (`jetzt` passé), aucune lecture, rien n'est écrit. Les minutes sont des minutes epoch (kern).
//  CALCUL PAR INTERVALLE : la fenêtre [jetzt, jetzt + 24 Std.) est coupée par ce qui a VRAIMENT été lu (`gelesen`) ; chaque Schicht
//  qui touche la partie lue garde son propre intervalle (début, fin), le temps restant jusqu'au début (le délai pour un secours),
//  ses postes tenus / ouverts et son verdict. La partie non lue de la fenêtre est nommée, jamais comptée comme « vide ».
// ============================================================
export const FENSTER_24 = 1440;
const ZUSTAENDE = Object.freeze(["bereit", "zu_bestaetigen", "nicht_moeglich"]);
const ganz = (x) => Number.isInteger(x);

/**
 * @param o { schichten: [{ von, bis, posten, besetzt, zustand }], jetzt: minute, gelesen: { von, bis } | null }
 *   `posten` / `besetzt` : nombres entiers (postes demandés / tenus au plan) ; `zustand` : bereit | zu_bestaetigen | nicht_moeglich | null.
 *   `gelesen` : l'intervalle de temps que la lecture couvre vraiment (null : rien lu).
 * @returns { von, bis, abdeckung: "ganz"|"teilweise"|"nicht_gelesen", gelesenVon, gelesenBis, luecken[{ von, bis }], zeilen[], summe }
 */
export function naechste24({ schichten = [], jetzt, gelesen = null } = {}) {
  if (!ganz(jetzt)) throw new TypeError("naechste24: jetzt (Minute) nötig");
  const von = jetzt, bis = jetzt + FENSTER_24;
  const g = gelesen && ganz(gelesen.von) && ganz(gelesen.bis) && gelesen.bis > gelesen.von ? gelesen : null;
  const gVon = g ? Math.max(von, g.von) : null, gBis = g ? Math.min(bis, g.bis) : null;
  const teil = g && gBis > gVon;
  const abdeckung = !teil ? "nicht_gelesen" : gVon === von && gBis === bis ? "ganz" : "teilweise";
  const luecken = !teil ? [{ von, bis }] : [...(gVon > von ? [{ von, bis: gVon }] : []), ...(gBis < bis ? [{ von: gBis, bis }] : [])];
  const zeilen = !teil ? [] : (Array.isArray(schichten) ? schichten : [])
    .filter((s) => s && ganz(s.von) && ganz(s.bis) && s.bis > s.von && s.von < gBis && s.bis > gVon)
    .map((s) => {
      const posten = ganz(s.posten) && s.posten >= 0 ? s.posten : null;
      const besetzt = ganz(s.besetzt) && s.besetzt >= 0 ? s.besetzt : null;
      return { von: s.von, bis: s.bis, laeuft: s.von <= jetzt, bisBeginn: Math.max(0, s.von - jetzt), posten, besetzt,
        offen: posten != null && besetzt != null ? Math.max(0, posten - besetzt) : null, zustand: ZUSTAENDE.includes(s.zustand) ? s.zustand : null };
    })
    .sort((x, y) => x.von - y.von || x.bis - y.bis);
  const n = (z) => zeilen.filter((x) => x.zustand === z).length;
  const offenBekannt = zeilen.every((x) => x.offen != null);
  const summe = { schichten: zeilen.length, bereit: n("bereit"), zuBestaetigen: n("zu_bestaetigen"), nichtMoeglich: n("nicht_moeglich"),
    ohneVerdikt: zeilen.filter((x) => x.zustand == null).length, offenePosten: offenBekannt ? zeilen.reduce((s, x) => s + x.offen, 0) : null };
  return { von, bis, abdeckung, gelesenVon: teil ? gVon : null, gelesenBis: teil ? gBis : null, luecken, zeilen, summe };
}
