// 25.12.2026 (COORD, relevé MAQUETTE) — une heure se lit « 24.12., 23:50 », jamais « 2026-12-24T23:50:24.267+01:00 ».
// Un jour seul passe à `anzeigeTag` (TT.MM.JJJJ). Ce qui n'est pas une date reste tel quel. Banc : __tests__/zeitpunkt-1225.test.jsx
import { anzeigeTag } from "./dates.js";
const MIT_ZEIT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/;
export function zeitPunkt(x) {
  const s = x instanceof Date ? (Number.isNaN(x.getTime()) ? "" : x.toISOString()) : String(x ?? "").trim(); if (!MIT_ZEIT.test(s)) return anzeigeTag(s);
  const d = new Date(s); return Number.isNaN(d.getTime()) ? s : d.toLocaleString("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
}
