// S5 · 24.12.2026 — ASSISTENTFRAGE IN EINEM FREMDEN RAHMEN (der Bildschirm « Wily » am Büro, der Faden « Wily » in Team › Chats).
// Der Wirt stellt eine Frage, ohne das Feld anzufassen, und erfährt jede Antwort. Ohne diese Angaben tut der Haken nichts.
import { useEffect, useRef } from "react";
import { wennBereit, wirtBereit } from "./wirtBereit1225.js"; import { WARTET } from "../planspielFassung/josan/kopf.js";

const satz = (s) => String((s && s.text) || "").trim();
const saetzeVon = (x) => (x && x.f && x.f.saetze) || [], erster = (x) => saetzeVon(x).find((s) => s && s.kopf && satz(s)) || saetzeVon(x)[0];
/** Was unter dem ersten Satz der letzten Antwort steht (für « In den Chat schreiben? », team:wily_aus_chat_1225). Eine Karte hat hier nichts. */
export const weitereZeilen = (faden) => { const x = Array.isArray(faden) ? faden[faden.length - 1] : null, e = erster(x); return !x || x.befehl ? [] : saetzeVon(x).filter((s) => s !== e).map(satz).filter(Boolean); };
/** Ein Ja, das nur einen Schirm geöffnet hat (« vorbereitet », oder der Satz liegt im Plan und wartet dort) : ausgeführt hat das niemand. */
const NUR_AUF = (b) => { const a = b && b.auftrag, s = (a && a.schritte) || []; return !!a && (/:vorbereitet$/u.test(String(a.id || "")) || (s.length > 0 && s.every((x) => x && (x.porte === "gehZu" || (x.porte === "planSatz" && !(x.args && x.args.ja)))))); };
/** Der letzte Wechsel, wie ihn der Wirt braucht. Das Wort der Eröffnung ist keine Antwort ; eine Frage ohne Antwort noch keine. */
export function antwortFuer(faden) {
  const x = Array.isArray(faden) && faden.length ? faden[faden.length - 1] : null;
  if (!x || x.briefing || x.f === WARTET || (!x.f && !x.befehl)) return null;
  const text = satz(erster(x)) || String((x.befehl && x.befehl.titel) || "");
  return { id: x.id, frage: x.text, art: x.befehl ? "auftrag" : (x.f && x.f.art) || "antwort", text, befehl: !!x.befehl, ...(x.befehl && x.lauf ? { titel: String(x.befehl.titel || ""), stand: x.stand === "zurueck" ? "zurueck" : x.lauf.ok === true ? "getan" : "nicht", ...(NUR_AUF(x.befehl) ? { nurAuf: true } : {}) } : {}) };
}
/** Noch nicht gestellt? Je `t` einmal ; ohne `t` zählt der Satz. `entwurfId` : der wartende Entwurf kommt mit seinem Ja zurück, kein zweiter. */
export const neueFrage = (startFrage, letzte) => {
  const text = String((startFrage && startFrage.text) || "").trim(); if (!text) return null;
  const marke = String(startFrage.t ?? text); return marke === letzte ? null : { text, marke, ...(startFrage.entwurfId ? { entwurfId: startFrage.entwurfId } : {}), ...(startFrage.gesprochen === true ? { gesprochen: true } : {}) };
};

export function useWirt({ startFrage, onAntwort, faden, stellen, diktatAus = null, abbrechen = null, wissen = null }) {
  const gestellt = useRef(null), aus = useRef(diktatAus), gemeldet = useRef(""), stets = useRef({});
  useEffect(() => { stets.current = { stellen, onAntwort, abbrechen, wissen }; });
  useEffect(() => { const n = neueFrage(startFrage, gestellt.current); if (!n) return undefined; const davor = gestellt.current; gestellt.current = n.marke; let weg = false;
    const ab = wennBereit(() => wirtBereit(stets.current.wissen), () => { weg = true; stets.current.stellen(n.text, n.entwurfId || n.gesprochen ? { ...(n.entwurfId ? { entwurfId: n.entwurfId } : {}), ...(n.gesprochen ? { gesprochen: true } : {}) } : undefined); });
    return () => { ab(); if (!weg) gestellt.current = davor; };   // noch nicht gestellt und das Fenster geht zu : beim nächsten Öffnen
  }, [startFrage]);
  /* « Abbrechen » am Diktat des Wirts : eine neue Zahl verwirft das Gehörte, nichts geht weg. */
  useEffect(() => { if (Object.is(aus.current, diktatAus)) return; aus.current = diktatAus; if (stets.current.abbrechen) stets.current.abbrechen(); }, [diktatAus]);
  useEffect(() => {
    const l = antwortFuer(faden), a = l && { ...l, weitere: weitereZeilen(faden) }, sig = a ? JSON.stringify(a) : ""; if (!a || sig === gemeldet.current) return;
    gemeldet.current = sig; if (typeof stets.current.onAntwort === "function") stets.current.onAntwort(a);
  }, [faden]);
}
