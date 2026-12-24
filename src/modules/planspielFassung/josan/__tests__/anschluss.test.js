// PLANSPIEL-FASSUNG · « FRAGE AN JOSAN » : le côté de l'app. Données INVENTÉES.
import { describe, it, expect, vi } from "vitest";
vi.mock("../../../../lib/schalterKarte.js", async (o) => ({ ...(await o()), schalterAn: (k) => /^josan:(?:wissen_(voll|kette)_1213|loesung_knopf_1224)$/.test(k) }));
import { frageStellen } from "../../../../lib/assistent/faktenraum.js";
import { startFrageNehmen } from "../../../assistent/startFrage.js";
import { auftragNehmen } from "../../../assistent/auftragPost.js";
import { vorschlagMerken } from "../post.js";
import { josanAnschliessen, frageAus, assistentOeffnen, FRAGE_MAX } from "../anschluss.js";

// Les phrases que la page propose (seite/josan.js#JOSAN.alle, plus celle d'une Schicht) ; la page a été comparée à cette liste.
const PHRASEN = ["Welche Projekte laufen gerade?", "Welche Baustellen sind aktiv?", "Welche Schichten sind diese Woche unbesetzt?", "Warum ist Besetzt rot?", "Welche Schichten sind noch nicht bestätigt?", "Warum ist Bestätigt rot?",
  "Welche Schichten sind noch nicht als durchgeführt bestätigt?", "Welche Ist-Zeiten sind offen?", "Wie viele Leistungsnachweise fehlen?", "Warum ist Nachgewiesen rot?", "Welche Baustellen haben noch keine Rechnung?", "Welche Scheine sind abgelaufen?",
  "Welche Dokumente laufen bald ab?", "Was ist im QM offen?", "Wer fährt welches Fahrzeug?", "Welche Fahrer haben keinen gültigen Führerschein?", "Wo ist der Treffpunkt der Fahrgemeinschaft morgen?", "Wer hat für den Plan noch keine Unterkunft?",
  "Wie viele Betten sind heute frei?", "Wie viel Material ist im Lager?", "Was muss nachbestellt werden?", "Wie viele Kraftstoff-Anfragen sind offen?", "Wie aktuell ist der Zwilling?", "Was ist der Engpass?", "Welche Bedingungen blockieren Stunden?", "Was droht?"];

const welt = () => {
  const H = new Set(), f = { location: { origin: "https://app.beispiel", pathname: "/mein_zwilling" }, PopStateEvent: class { constructor(t) { this.type = t; } }, popstate: 0,
    history: { state: null, pushState: (_s, _t, p) => { f.location.pathname = p; } }, dispatchEvent: (e) => { if (e.type === "popstate") f.popstate++; },
    addEventListener: (_t, h) => H.add(h), removeEventListener: (_t, h) => H.delete(h) };
  const seite = { post: [], postMessage(d, o) { this.post.push([d, o]); } };
  return { f, seite, H, sende: (data, o = {}) => [...H].forEach((h) => h({ data, origin: f.location.origin, source: seite, ...o })) };
};

describe("Wily aus der Seite", () => {
  it("l'assistant existant reconnaît chaque phrase proposée par la page", () => {
    const w = { data: { weeks: [], stammdaten: {} }, jetzt: new Date("2026-12-22T08:00:00Z") };
    const stumm = [...PHRASEN, "Wer arbeitet am 23.12.2026?"].filter((t) => { const r = frageStellen(t, { drole: "chefin", person: { name: "Probe Eins" } }, w); return !r.erkannt || r.refus || r.praezisierung; });
    expect(stumm).toEqual([]);
  });
  it("ouvre l'assistant, la phrase dans son champ, et le dit à la page", () => {
    const { f, seite, sende } = welt(); josanAnschliessen({ rahmen: () => seite, fenster: f });
    sende({ art: "josan-frage", nr: 3, text: "  Was   droht? " });
    expect(f.location.pathname).toBe("/assistent"); expect(f.popstate).toBe(1); expect(startFrageNehmen(Date.now(), (g) => g())).toBe("Was droht?");
    expect(seite.post).toEqual([[{ art: "josan-antwort", nr: 3, ok: true }, "https://app.beispiel"]]);
  });
  it("une autre origine, une autre fenêtre, un autre message : rien ne s'ouvre, aucune réponse", () => {
    const { f, seite, sende } = welt(), oeffnen = vi.fn(() => true); josanAnschliessen({ rahmen: () => seite, fenster: f, oeffnen });
    const m = { art: "josan-frage", nr: 1, text: "Was droht?" };
    sende(m, { origin: "https://fremd.beispiel" }); sende(m, { source: {} }); sende({ art: "anderes" }); sende(null);
    expect(oeffnen).not.toHaveBeenCalled(); expect(seite.post).toEqual([]);
  });
  it("vide, trop long ou pas un texte : refusé et dit ; un échec d'ouverture ne laisse rien déposé", () => {
    const { f, seite, sende } = welt(), oeffnen = vi.fn(() => false); josanAnschliessen({ rahmen: () => seite, fenster: f, oeffnen });
    for (const text of ["  ", "x".repeat(FRAGE_MAX + 1), 7]) sende({ art: "josan-frage", nr: 1, text });
    expect(oeffnen).not.toHaveBeenCalled(); expect(seite.post.map((p) => p[0].grund)).toEqual(["frage_ungueltig", "frage_ungueltig", "frage_ungueltig"]);
    sende({ art: "josan-frage", nr: 2, text: "Was droht?" }); expect(seite.post.at(-1)[0]).toEqual({ art: "josan-antwort", nr: 2, ok: false, grund: "nicht_geoeffnet" });
    expect(assistentOeffnen("Was droht?", {})).toBe(false); expect(startFrageNehmen()).toBe(""); expect(frageAus(null)).toBe("");
  });
  it("« Mach das » après une réponse qui propose un ordre : la carte de cet ordre, une seule fois ; toute autre phrase remplit le champ", () => {
    const { f, seite, sende } = welt(), ordre = "Such einen Ersatz für Alba Testmann am 25.12.2026 in Testdorf", a = { fragen: [{ text: "Ja, Ersatz suchen", frage: ordre }] }; josanAnschliessen({ rahmen: () => seite, fenster: f });
    for (const text of ["Mach das", "Ja, mach das.", "ok", ordre]) { vorschlagMerken(a); sende({ art: "josan-frage", nr: 1, text }); expect([text, (auftragNehmen() || {}).satz]).toEqual([text, ordre]); expect(startFrageNehmen(Date.now(), (g) => g())).toBe(""); expect(f.location.pathname).toBe("/assistent"); }
    sende({ art: "josan-frage", nr: 2, text: "Mach das" }); expect(auftragNehmen()).toBe(null); expect(startFrageNehmen(Date.now(), (g) => g())).toBe("Mach das");
    vorschlagMerken(a); sende({ art: "josan-frage", nr: 3, text: "Was droht?" }); expect(auftragNehmen()).toBe(null); expect(startFrageNehmen(Date.now(), (g) => g())).toBe("Was droht?");
    vorschlagMerken({ fragen: [{ text: "Wer kann einspringen?", frage: "x" }] }); sende({ art: "josan-frage", nr: 4, text: "Ja" }); expect(auftragNehmen()).toBe(null); startFrageNehmen(Date.now(), (g) => g());
  });
  it("arrêt : plus aucune écoute", () => { const { f, seite, H } = welt(); const aus = josanAnschliessen({ rahmen: () => seite, fenster: f }); expect(H.size).toBe(1); aus(); expect(H.size).toBe(0); });
});
