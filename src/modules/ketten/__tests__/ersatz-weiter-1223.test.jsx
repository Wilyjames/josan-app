// A1 (23.12.2026, relevé d'A2-TERRAIN) — « Ersatz vorbereiten » dit qui est choisi, et ce qui vient ensuite.
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ErsatzVorbereiten from "../components/ErsatzVorbereiten.jsx";
import { weiterLage } from "../components/ErsatzWeiter1223.jsx";
import { ABWESENHEIT_KETTE, kandidatLage } from "../../../lib/ketten/abwesenheit.js";
import { kettenVorschau, schrittNeu, ketteZaehler } from "../../../lib/ketten/kette.js";
import { HAND_WORT } from "../../../lib/ketten/eineHand.js";

const KONTEXT = { abwesender: "Karim Muster", ersatz: "Adel Muster", baustelle: "Musterstadt", datum: "2026-10-02", funktion: "150 SA" };
const VORSCHAU = kettenVorschau(ABWESENHEIT_KETTE, { darfBereich: () => true });
const kern = VORSCHAU.schritte.find((s) => s.kern).code;
const JA = { von: "Gerda Muster", rolle: "einsatzleiter", am: "2026-10-01T08:00:00.000Z", rang: 1 };
const kette = (aend = {}) => { const k = { id: "k1", abgebrochen: null, schritte: ABWESENHEIT_KETTE.schritte.map((s) => ({ ...schrittNeu(s.code), ...(aend[s.code] || {}) })) }; return { ...k, zaehler: ketteZaehler(k) }; };
const KANDIDATEN = { gelesen: true, gesperrt: null, nachgereiht: 0, kandidaten: ["Adel Muster", "Bea Beispiel"].map((name, i) => kandidatLage({ name, gelesen: true, meldung: "plus", rang: i + 1 })) };
const peindre = (p) => renderToStaticMarkup(createElement(ErsatzVorbereiten, { kontext: KONTEXT, vorschau: VORSCHAU, kandidaten: KANDIDATEN, onErsatzWaehlen() {}, onStart() {}, onJa() {}, onSchrittAusfuehren() {}, ...p }));

describe("la personne choisie et la suite", () => {
  it("avant tout choix : aucune marque, aucun « weiter »", () => {
    const h = peindre({ kontext: { ...KONTEXT, ersatz: "" } });
    expect(h).not.toContain("kandidat-gewaehlt"); expect(h).not.toContain("kette.weiter");
    expect(h.split("Als Ersatz wählen").length - 1).toBe(2);
  });
  it("choisie : marquée une fois, sans « Als Ersatz wählen », et « Weiter zur Bestätigung »", () => {
    const h = peindre({ kette: kette() });
    expect(h.split("kandidat-gewaehlt").length - 1).toBe(1);
    expect(h.split("Als Ersatz wählen").length - 1).toBe(1);
    expect(h).toContain("Gewählt: Adel Muster"); expect(h).toContain("Weiter zur Bestätigung");
    expect(h).toContain("vorbereitet, noch nicht gestartet");
  });
  it("après le oui : « gestartet », et la prochaine étape demande « Ausführen »", () => {
    const h = peindre({ kette: kette({ [kern]: { freigabe: JA, stand: "zu_genehmigen" } }) });
    expect(h).not.toContain("noch nicht gestartet"); expect(h).toContain("gestartet, noch kein Schritt erledigt");
    expect(h).toContain("Als Nächstes: 1 ·"); expect(h).toContain("erst mit „Ausführen“");
  });
  it("chaque étape à son tour, puis plus rien ; chaîne abgebrochen : rien", () => {
    const l = (k) => weiterLage({ ersatz: "Adel Muster", kette: k, schritte: VORSCHAU.schritte, kernJa: true });
    const zwei = VORSCHAU.schritte[1].code;
    expect(l(kette({ [kern]: { freigabe: JA, stand: "erledigt" } }))).toMatchObject({ code: zwei, text: "ja" });
    expect(l(kette({ [kern]: { stand: "erledigt" }, [zwei]: { stand: "fehlgeschlagen", freigabe: JA } }))).toMatchObject({ code: zwei, text: "fehlgeschlagen" });
    expect(l(kette(Object.fromEntries(VORSCHAU.schritte.map((s) => [s.code, { stand: "erledigt" }]))))).toBe(null);
    expect(l({ ...kette(), abgebrochen: { von: "x" } })).toBe(null);
  });
  it("plus de mot technique en première vue", () => {
    const text = peindre({ kette: kette({ [kern]: { freigabe: JA, stand: "zu_genehmigen" } }) }).replace(/<[^>]*>/g, " ") + Object.values(HAND_WORT).join(" ");
    for (const w of ["Tür", "Katalogzeile", "#1", "Stufe 3"]) expect(text, w).not.toContain(w);
  });
});
