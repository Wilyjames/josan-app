// ============================================================
//  r363.7.2 · MA-PLAN RUHIG — reine Hilfen des Plan-Schirms (ohne React,
//  getrennt von maPlanSchirm.jsx wegen react-refresh/only-export-components).
// ============================================================

/** Führendes Emoji (und Leerraum) eines Wortlauts weglassen ; der Text bleibt. */
export const ohneEmoji = (s) => String(s == null ? "" : s).replace(/^[\p{Extended_Pictographic}\uFE0F\u200D\s]+/u, "");

/** Die Leiste unter dem Plan steht im Fluss : sie nennt nur noch den Stand (vorbei, nicht bestätigbar,
 *  noch nicht freigegeben). 03.11. DESIGN PLAN (Inhaber : « bandeau + Ganze Woche bestätigen + barre
 *  collante — doublon ») : « Wochenplan bestätigen » steht EINMAL, oben in « Deine Woche » (dieselbe
 *  Geste wocheOk) ; die klebende Leiste mit demselben Knopf entfällt. Die Aufrufer übergeben weiter
 *  `best`/`eins` ; gelesen wird nur noch `week`. */
export function cbarKlasse({ week } = {}) {
  return "cbar" + (week ? " cbar-status" : "");
}

// ============================================================
//  r363.8 · PLAN AUF EINEN BLICK (Inhaber 01.11., über Deploy : « il doit
//  pouvoir voir tout son plan d'un coup d'œil. Il ne doit pas trop scroller »).
// ============================================================

/** Der Status-Punkt einer Schicht in der Wochenübersicht. */
export function blickPunkt(st, storno = false) {
  if (storno) return "storno";
  if (st === "bestaetigt") return "ok";
  if (st === "geaendert") return "geaendert";
  if (st === "abgelehnt") return "abgelehnt";
  return "offen";
}

/**
 * Die sieben Tage der Woche, dicht : Datum, Kurzname, heute, Abwesenheit,
 * Schichten (Baustelle, Zeit, Punkt). Liest nur, was der Plan schon hat.
 * @param {{tage:string[], datumVon:(d:number)=>Date|null, eins:object[], statusVon:(e:object)=>object, abwesend:(dd:Date|null)=>string|null, heute:Date}} p
 */
export function wochenBlickTage({ tage, datumVon, eins = [], statusVon, abwesend, heute, nurEchterStorno = nurEchterStornoAn() }) {
  const h = heute instanceof Date ? heute.toDateString() : "";
  return tage.map((kurz, d) => {
    const dd = datumVon(d);
    return {
      key: d, kurz, datum: dd ? String(dd.getDate()).padStart(2, "0") : "–",
      heute: !!dd && dd.toDateString() === h,
      abw: (abwesend && abwesend(dd)) || null,
      schichten: eins.filter((e) => e.tag === d).map((e) => ({
        id: e.id, block: e.block, tag: e.tag, baustelle: e.baustelle || "", zeit: e.uhrzeit || "",
        ...((w) => ({ punkt: blickPunkt(((statusVon && statusVon(e)) || {}).st, w.storno), ...(w.label ? { label: w.label } : {}) }))(stornoUndLabel(e, nurEchterStorno)),   // FAUTE-A2-partiels-04 : interrupteur AUS ma:plan_nur_echter_storno
      })),
    };
  });
}

// ============================================================
//  03.11.2026 · MA-WOCHE (Inhaber : « quand il ouvre son programme, il doit
//  tomber sur son planning actuel […] voir rapidement tout son planning de la
//  semaine. Et il doit être invité à Bestätigen […] à la prochaine action »).
//  Die EINE nächste Aktion der Woche, aus dem, was der Plan schon weiß.
// ============================================================

/** Erste Startzeit eines Uhrzeit-Texts (« 07:00-19:00 » → « 07:00 »). */
export function startZeit(uhrzeit) {
  const m = /(\d{1,2})[:.](\d{2})/.exec(String(uhrzeit || ""));
  return m ? m[1].padStart(2, "0") + ":" + m[2] : "";
}

/**
 * Die nächste Aktion der Woche, in dieser Reihenfolge :
 *  bestaetigen (fällige Schichten) · gesperrt (Woche noch nicht freigegeben) ·
 *  geaendert (neu zu bestätigen) · ok (alles bestätigt) · leer (keine Schicht).
 * @returns {{art:string, anzahl:number, text:string, knopf:string|null}}
 */
//  06.11.2026 · ORDRE DE PROPRIETAIRE — « ça doit être eindeutig… compréhensible… ça doit être
//  Wochenplan bestätigen » : UN libellé, toujours le même. Et « après un update, en cliquant
//  sur ce bouton, ce n'est que l'update qu'on bestätigt ». L'état « geändert » ne renvoie plus
//  à « Ansehen » (03.11, 0b60cc9f6) : le même bouton confirme la ou les Schichten mises à jour
//  (wochenplanBestaetigen.js), rien d'autre.
export const WOCHENPLAN_KNOPF = "Wochenplan bestätigen";
export function naechsteAktion({ faellige = 0, geaenderte = 0, alleGruen = false, freigegeben = true, schichten = 0, vorbei = 0 } = {}) {   // 03.11. (Inhaber) : « on ne doit pas pouvoir confirmer un planning qui est déjà dans le passé » — `geaenderte` zählt nur noch Beantwortbare ; `vorbei` = offene, schon vorbei
  if (!schichten) return { art: "leer", anzahl: 0, text: "Diese Woche keine Schicht geplant", knopf: null };
  const zuTun = faellige + geaenderte;
  if (zuTun > 0 && !freigegeben) return { art: "gesperrt", anzahl: zuTun, text: "Die Dispo gibt deinen Plan gleich frei", knopf: null };
  if (faellige > 0) return { art: "bestaetigen", anzahl: zuTun,
    text: zuTun === 1 ? "1 Schicht wartet auf deine Bestätigung" : `${zuTun} Schichten warten auf deine Bestätigung`,
    knopf: WOCHENPLAN_KNOPF };
  if (geaenderte > 0) return { art: "bestaetigen", update: true, anzahl: geaenderte,
    text: geaenderte === 1 ? "1 Schicht wurde geändert" : `${geaenderte} Schichten wurden geändert`,
    knopf: WOCHENPLAN_KNOPF };
  if (alleGruen) return { art: "ok", anzahl: 0, text: "Woche bestätigt — danke!", knopf: null };
  if (vorbei > 0) return { art: "vorbei", anzahl: vorbei, text: "Vorbei — die Einsatzleitung bestätigt", knopf: null };
  return { art: "ok", anzahl: 0, text: "Alles beantwortet", knopf: null };
}

import { stornoUndLabel, nurEchterStornoAn } from "./stornoSchalter.js";   // FAUTE-A2-partiels-04 (en fin de fichier : aucune ligne ne bouge)
