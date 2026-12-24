// S5 · 24.12.2026 — ASSISTENTFRAGE IN EINEM FREMDEN RAHMEN (der Bildschirm « Wily » am Büro, der Faden « Wily » in Team › Chats).
// Der Wirt stellt eine Frage, ohne das Feld anzufassen, und erfährt jede Antwort. Ohne diese Angaben tut der Haken nichts.
import { useEffect, useRef } from "react";
import { WARTET } from "../planspielFassung/josan/kopf.js";

const satz = (s) => String((s && s.text) || "").trim();
/** Der letzte Wechsel, wie ihn der Wirt braucht. Das Wort der Eröffnung ist keine Antwort ; eine Frage ohne Antwort noch keine. */
export function antwortFuer(faden) {
  const x = Array.isArray(faden) && faden.length ? faden[faden.length - 1] : null;
  if (!x || x.briefing || x.f === WARTET || (!x.f && !x.befehl)) return null;
  const saetze = (x.f && x.f.saetze) || [], text = satz(saetze.find((s) => s && s.kopf)) || satz(saetze[0]) || String((x.befehl && x.befehl.titel) || "");
  return { id: x.id, frage: x.text, art: x.befehl ? "auftrag" : (x.f && x.f.art) || "antwort", text, befehl: !!x.befehl };
}
/** Noch nicht gestellt? Je `t` einmal ; ohne `t` zählt der Satz. */
export const neueFrage = (startFrage, letzte) => {
  const text = String((startFrage && startFrage.text) || "").trim(); if (!text) return null;
  const marke = String(startFrage.t ?? text); return marke === letzte ? null : { text, marke };
};

export function useWirt({ startFrage, onAntwort, faden, stellen }) {
  const gestellt = useRef(null), gemeldet = useRef(""), stets = useRef({});
  useEffect(() => { stets.current = { stellen, onAntwort }; });
  useEffect(() => { const n = neueFrage(startFrage, gestellt.current); if (!n) return; gestellt.current = n.marke; stets.current.stellen(n.text); }, [startFrage]);
  useEffect(() => {
    const a = antwortFuer(faden), sig = a ? JSON.stringify(a) : ""; if (!a || sig === gemeldet.current) return;
    gemeldet.current = sig; if (typeof stets.current.onAntwort === "function") stets.current.onAntwort(a);
  }, [faden]);
}
