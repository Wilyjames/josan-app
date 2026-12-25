// « Frag Wily » in Team, Büro · DIE ÜBERGABE. L'app fabrique déjà Wily avec ses portes et ses droits (App.jsx, `wily()`, le même que son tiroir et la ville) ;
// Team le reçoit ici, sans passer par ses propriétés. Rien n'est gardé : Team fermé, plus rien.
import { useLayoutEffect, useSyncExternalStore } from "react";
import { wilyDispoAn } from "./schalter.js";

let bauen = null; const hoerer = new Set();
const setzen = (f) => { if (f === bauen) return; bauen = f; hoerer.forEach((h) => h()); };
const hoeren = (h) => { hoerer.add(h); return () => { hoerer.delete(h); }; };
const lesen = () => bauen;

/** Dans l'app, à côté du tiroir de Wily, tant que Team est ouvert. */
export function WilyTeamGeber({ wily }) {
  useLayoutEffect(() => { setzen(wilyDispoAn() ? wily : null); });
  useLayoutEffect(() => () => setzen(null), []);
  return null;
}
/** L'élément de Wily, ou null tant que l'app ne l'a pas donné. */
export function useWilyVomHaus() { const f = useSyncExternalStore(hoeren, lesen, lesen); return f ? f() : null; }
