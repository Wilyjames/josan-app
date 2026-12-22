// PLAN 1222 · HAND — la seule lecture du journal : le Verlauf de l'app. null = nicht gelesen.
import { TAGEBUCH_AKTIONEN } from "./tagebuch.js";
export async function tagebuchLesen() {
  const l = await (await import("../../../../../lib/verlauf.js")).verlaufListeGezielt({ aktionen: [...TAGEBUCH_AKTIONEN] });
  return Array.isArray(l) && !(l.unvollstaendig && !l.length) ? l : null;
}
