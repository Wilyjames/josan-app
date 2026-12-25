// S1 25.12.2026 : die Woche in Worten. Die falsche Woche ohne ein Wort dazu ist schlimmer als keine Antwort.
import { it, expect, vi } from "vitest"; vi.mock("../../supabase.js", () => ({ supabase: {} }));
import { wochenWort } from "../../lib/assistent/wochenWort1225.js"; import { zeitLesen } from "../../lib/assistent/wissen/fragen/erkennen.js";
it.each([["in der einundfünfzigsten Kalenderwoche", "in KW 51"], ["zweiundfünfzigste Woche, wie viele Stunden", "KW 52, wie viele Stunden"], ["Stunden in Kalenderwoche fünfzig", "Stunden in KW 50"], ["die dritte Kalenderwoche", "in KW 3"], ["KW acht und vierzig", "KW 48"]])("%s", (a, b) => expect(wochenWort(a)).toBe(b));
it.each(["in der zweiten Woche im Januar", "diese Woche", "die erste Woche", "neunundneunzigste Woche", "Wer hat heute frei?"])("bleibt : %s", (a) => expect(wochenWort(a)).toBe(a));
it("die Frage trägt die richtige Woche", () => { expect(zeitLesen(wochenWort("Schichten in der einundfünfzigsten Kalenderwoche"), new Date("2026-12-25T10:00:00Z")).woche.kw).toBe(51); });
