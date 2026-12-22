// PLAN 1222 · HAND — dans la fiche du point choisi (k.wahl) : les gestes de CET objet, faits sur place.
import HandGesten from "./HandGesten.jsx";
import { tagebuchNeu } from "./HandTagebuch.jsx";
import { objektVon } from "./objekt.js";

export default function HandFiche({ k }) {
  const o = objektVon(k);
  return o ? <HandGesten objekt={o} onFertig={() => { tagebuchNeu(); if (k && typeof k.neu === "function") k.neu(); }} /> : null;
}
