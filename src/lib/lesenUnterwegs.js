// 24.12.2026 — IST EINE ERSTE LESUNG NOCH UNTERWEGS ? Eine Abfrage ohne Antwort und ohne Fehler (react-query « pending »,
// gerade am Lesen). Ein Nachlesen im Hintergrund zählt nicht : der Schirm hat dann schon einen gelesenen Stand.
// Gefallene Lesungen meldet lib/planUngelesen.js (nichtAllesGeladen) ; hier steht nur « noch nicht da ».
import { useSyncExternalStore } from "react";
import { queryClient } from "../data/queryClient.js";

export const ersteLesung = (q) => !!(q && q.state && q.state.status === "pending" && q.state.fetchStatus === "fetching");
export const lesenUnterwegs = (client = queryClient) => { try { return client.getQueryCache().getAll().some(ersteLesung); } catch { return false; } };
/** Der Speicher meldet auch mitten im Zeichnen anderer Teile : die Meldung geht eine Aufgabe später raus, sonst warnt React. */
const horchen = (cb) => {
  let t = 0, weg = () => {};
  try { weg = queryClient.getQueryCache().subscribe(() => { if (!t) t = setTimeout(() => { t = 0; cb(); }, 0); }); } catch { /* ohne Speicher : nichts unterwegs */ }
  return () => { clearTimeout(t); weg(); };
};
const jetzt = () => lesenUnterwegs();
export const useLesenUnterwegs = () => useSyncExternalStore(horchen, jetzt, jetzt);
