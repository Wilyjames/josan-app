// A1 (24.12.2026) — le Teamleiter lit le Wochenplan et y pose des QUESTIONS ; aucune phrase n'écrit. Tout est inventé.
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
const { M } = vi.hoisted(() => ({ M: { an: {} } }));
vi.mock("../../../../lib/schalterKarte.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => M.an[k] === true }));
import PlanungsPanel from "../../../einsatzsteuerung/components/PlanungsPanel.jsx";
import SatzAntwort from "../SatzAntwort.jsx";
import { satzLesen, ART, BEISPIELE } from "../saetze.js";
import { alsFrage, nurFragenAn, FRAGE_BEISPIELE, FRAGE_LESEN_SCHALTER, NUR_FRAGEN, NUR_FRAGEN_TEXT } from "../nurFragen.js";
import { planWelt } from "./_welt.js";

const W = planWelt(), AN = { [FRAGE_LESEN_SCHALTER]: true, "josan:zwilling_eins_1223": true };
const panel = (p) => renderToStaticMarkup(h(PlanungsPanel, { week: W.week, stammdaten: W.sd, ctxFuer: W.ctxFuer, onUebernehmen: () => {}, ...p }));
const lies = (t) => satzLesen(t, { week: W.week, stammdaten: W.sd });
afterEach(() => { M.an = {}; });

describe("Teamleiter fragt im Wochenplan", () => {
  it("clé AUS, ou un autre profil qui lit : rien de neuf ; clé AN : le champ, « Fragen », et aucun bouton du plan", () => {
    M.an = { "josan:zwilling_eins_1223": true }; const alt = panel({ nurLesen: true, profil: "teamleiter" }); expect(alt).not.toContain("planung.satz-feld");
    M.an = AN; expect(panel({ nurLesen: true, profil: "lohn" })).toBe(alt); expect(panel({ nurLesen: true })).toBe(alt);
    const neu = panel({ nurLesen: true, profil: "teamleiter" });
    for (const x of ["planung.satz-feld", ">Fragen<", "Wer wohnt am nächsten an Hanau?", "Was kann ich fragen?"]) expect(neu, x).toContain(x);
    for (const x of ["planung.woche-vorschlagen", "Entwurf zeigen", "Plane Hanau", "Kopiere die Woche", "planung.kasten-anlegen"]) expect(neu, x).not.toContain(x);
  });
  it("wer schreibt, sieht sein Feld wie bisher", () => {
    M.an = { "josan:zwilling_eins_1223": true }; const alt = panel({ profil: "einsatzleiter" }); M.an = AN; expect(panel({ profil: "einsatzleiter" })).toBe(alt); expect(alt).toContain("Entwurf zeigen");
    expect(nurFragenAn("einsatzleiter", false)).toBe(false); expect(nurFragenAn("teamleiter", false)).toBe(false); expect(nurFragenAn("teamleiter", true)).toBe(true);
  });
  it("ein Auftrag wird zur klaren Antwort, eine Frage bleibt ; eine Lehre wird gezeigt, nicht geschrieben", () => {
    for (const t of ["Plane Musterstadt Nord Montag bis Freitag, 22 bis 6, eine SA", "Fülle die offenen Posten am Freitag", "Kopiere die Woche auf die nächste", "Dupliziere Musterstadt Nord Dienstag auf Mittwoch", "Bevorzuge kurze Wege", "Speichere die Variante", "Warum Adel und nicht Stefan?"]) expect(alsFrage(lies(t)), t).toEqual({ art: NUR_FRAGEN });
    for (const t of ["Such einen Ersatz für Gerda am Donnerstag", "Wie weit ist Adel von Musterstadt Nord?", "Wer wohnt am nächsten an Musterstadt Nord?", "Was wäre, wenn Gerda ausfällt?", "Prüfe die Unterkunft für Musterstadt Nord neu"]) expect(alsFrage(lies(t)), t).toEqual(lies(t));
    expect(alsFrage(lies("Merke dir für Musterstadt Nord: Treffpunkt vorher klären"))).toEqual({ art: ART.LEHRE, baustelle: "Musterstadt Nord", text: "" });
    expect(FRAGE_BEISPIELE.length).toBeGreaterThan(5); for (const t of FRAGE_BEISPIELE) { expect(BEISPIELE).toContain(t); expect(t).not.toMatch(/^(Plane|Fülle|Kopiere|Dupliziere|Merke|Speichere|Bevorzuge|Zurück)/); }
  });
  it("die Antwort auf einen Auftrag nennt den Grund, ohne Knopf", () => {
    const html = renderToStaticMarkup(h(SatzAntwort, { befehl: { art: NUR_FRAGEN }, week: W.week, nurFragen: true, tagText: String })); expect(html).toContain(NUR_FRAGEN_TEXT); expect(html).not.toContain("<button");
  });
});
