// ============================================================
//  useOrdnung — die gemeinsame Navigation (useModulNavigation) für die
//  Ordnungsleiste, MIT der Wochenwahl der Kopfleiste verbunden.
//
//  Die Kopfleiste der App hat schon ‹ KW 44 · 26.10–01.11.26 › (WeekPicker,
//  `wi`). Zwei Wochenwahlen, die auseinanderlaufen, wären schlimmer als
//  keine : die KW der Leiste folgt deshalb der Kopfleiste, und ein Klick auf
//  ◀ ▶ « Diese KW » stellt die Kopfleiste mit, wenn es diese Woche im Plan
//  gibt (`setWi`). Gibt es sie nicht, bleibt die Kopfleiste stehen und die
//  Leiste zeigt die gewählte KW trotzdem (leer, aber benannt).
//  Keine eigene Wochenrechnung : `kwVon`/`kwGleich` aus modulNavigation.js.
// ============================================================
import { useCallback, useEffect } from "react";
import { useModulNavigation } from "./useModulNavigation.js";
import { kwVon, kwGleich } from "./modulNavigation.js";

/** Der Index der Woche in `weeks`, deren Montag in der KW liegt, sonst -1. */
export function wocheIndexFuerKw(weeks, kw) {
  if (!Array.isArray(weeks) || !kw) return -1;
  return weeks.findIndex((w) => w && w.monday && kwGleich(kwVon(w.monday), kw));
}

export function useOrdnung(modulId, { weeks = null, week = null, setWi = null, schmal, standard = {} } = {}) {
  const nav = useModulNavigation(modulId, { standard: { kw: "heute", ...standard }, schmal });
  const wocheKw = week && week.monday ? kwVon(week.monday) : null;
  const tag = week ? week.tag || String(week.monday || "") : "";
  const { setKw } = nav;
  useEffect(() => { if (wocheKw) setKw(wocheKw); },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [tag, setKw]);
  const onKw = useCallback((k) => {
    if (typeof setWi !== "function") return;
    const i = wocheIndexFuerKw(weeks, k);
    if (i >= 0) setWi(i);
  }, [weeks, setWi]);
  return { nav, onKw };
}

export default useOrdnung;
