// ============================================================
//  r363.7.2 · MA-PLAN RUHIG — reine Hilfen des Plan-Schirms (ohne React,
//  getrennt von maPlanSchirm.jsx wegen react-refresh/only-export-components).
// ============================================================

/** Führendes Emoji (und Leerraum) eines Wortlauts weglassen ; der Text bleibt. */
export const ohneEmoji = (s) => String(s == null ? "" : s).replace(/^[\p{Extended_Pictographic}\uFE0F\u200D\s]+/u, "");

/** Die Leiste unter dem Plan klebt NUR, wenn « Wochenplan bestätigen » zu zeigen ist ; sonst steht sie im Fluss. */
export function cbarKlasse({ week, best, eins = [] }) {
  const knopf = !!(best && best.faellige && best.faellige.length && !best.alleGruen && eins.some((e) => (e.wirk && e.wirk.zaehlt) || e.unbestaetigt));
  return "cbar" + (week && !knopf ? " cbar-status" : "");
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
export function wochenBlickTage({ tage, datumVon, eins = [], statusVon, abwesend, heute }) {
  const h = heute instanceof Date ? heute.toDateString() : "";
  return tage.map((kurz, d) => {
    const dd = datumVon(d);
    return {
      key: d, kurz, datum: dd ? String(dd.getDate()).padStart(2, "0") : "–",
      heute: !!dd && dd.toDateString() === h,
      abw: (abwesend && abwesend(dd)) || null,
      schichten: eins.filter((e) => e.tag === d).map((e) => ({
        id: e.id, block: e.block, tag: e.tag, baustelle: e.baustelle || "", zeit: e.uhrzeit || "",
        punkt: blickPunkt(((statusVon && statusVon(e)) || {}).st, !!(e.wirk && !e.wirk.zaehlt && !e.unbestaetigt)),
      })),
    };
  });
}
