// 26.12.2026 · CSS-BUERO (Auftrag des Chefs : « longues listes au téléphone = tableaux qui glissent »).
// Eine kurze Tabelle wird am Telefon zu Karten (tbl-karten). Ab fünf Zeilen bleibt sie eine Tabelle : der Name steht links fest,
// der Rest gleitet unter dem Finger. Am Rechner ist beides dieselbe Tabelle.
import { useSyncExternalStore } from "react";
import "./gleitTabelle1226.css";
export const GLEIT_AB = 5;
/** `schmal` : die erste Spalte ist ein Datum oder ein Monat, sie braucht nur dessen Breite. */
export const karten = (zeilen, ab = GLEIT_AB, schmal = false) => (zeilen >= ab ? " gleit-tbl" + (schmal ? " gleit-schmal" : "") : " tbl-karten");

/** Dieselbe Grenze wie im Blatt : unter 621 px gleitet die Tabelle. Damit holt ein Schirm den Knopf einer Zeile nach vorn, neben den Namen. */
const SCHMAL = "(max-width: 620px)";
const frage = () => (typeof window !== "undefined" && typeof window.matchMedia === "function" ? window.matchMedia(SCHMAL) : null);
const hoeren = (ruf) => { const m = frage(); if (!m) return () => {}; if (m.addEventListener) { m.addEventListener("change", ruf); return () => m.removeEventListener("change", ruf); } m.addListener(ruf); return () => m.removeListener(ruf); };
export const useGleitSchmal = () => useSyncExternalStore(hoeren, () => { const m = frage(); return !!(m && m.matches); }, () => false);
