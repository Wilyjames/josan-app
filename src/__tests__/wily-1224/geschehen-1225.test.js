// Z0 · 25.12.2026 — Was geschehen ist, war am LETZTEN 17., nicht am nächsten ; was kommt, bleibt vorne.
import { it, expect } from "vitest"; import { werteKlar } from "../../modules/assistent/voll1224/werteKlar1225.js";
const jetzt = new Date("2026-12-24T21:30:00Z"), w = (s) => werteKlar(s, { jetzt });
it.each([["is am 17. irgendwas passiert auf arbeit", "17.12.2026"], ["wer hat sich am 17. krank gemeldet", "17.12.2026"], ["wer hat sich denn am siebzehnten krank gemeldet", "17.12.2026"], ["Wer hat am 28. gefehlt?", "28.11.2026"],
  ["was passiert am 17.", "17.01.2027"], ["Joris hat sich bis zum 30. krank gemeldet", "30.12.2026"], ["Wer hat am 17. frei?", "17.01.2027"], ["Joris ist ab dem 28. krank", "28.12.2026"], ["wer ist am zweiten Weihnachtstag noch frei", "26.12.2026"], ["wer war am vierten advent draußen", "20.12.2026"], ["wer hat am ersten Advent gearbeitet", "29.11.2026"]])("%s → %s", (s, d) => expect(w(s)).toContain(d));
