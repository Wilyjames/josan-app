// A1-WOCHENPLAN · 23.12.2026 — « Ersatz vorbereiten », DONNÉES INVENTÉES.
import fs from "node:fs";
import { describe, it, expect, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import * as F from "../../../data/backendFlag.js";
import { emptyBlock } from "../../../lib/woche.js";
import { leereZeile } from "../../einsatzsteuerung/logic.js";
import { ersatzRuheAn, kandidatenMitRuhe, ERSATZ_RUHE } from "../ersatzRuhe1223.js";
import ErsatzVorbereiten from "../components/ErsatzVorbereiten.jsx";
import { ErsatzSimulationErgebnis } from "../components/ErsatzSimulation.jsx";

const kasten = (tag, uhrzeit, name, fn = "100 SI") => { const b = emptyBlock(); const z = leereZeile(); z.perDay[tag] = { ...z.perDay[tag], funktion: fn, gemeldet: name };
  b.titles[tag] = "Musterstadt"; b.pers = [z]; Object.assign(b.days[tag], { uhrzeit, kunde: "K" }); return b; };
const WOCHE = { tag: "21.12-27.12.26", monday: "2026-12-20T23:00:00.000Z", blocks: [kasten(4, "07:00-15:00", "Dario Beispiel"), kasten(3, "22:00-06:00", "Elif Nacht")] };
const K = (name, rang) => ({ name, rang, verfuegbarkeit: "frei", quelle: "verfuegbarkeit" });
const LAGE = { gelesen: true, gesperrt: null, kandidaten: [K("Elif Nacht", 1), K("Kira Frei", 2)] };
const kontext = { block: 0, tag: 4, pi: 0, abwesender: "Dario Beispiel", funktion: "100 SI" };
const text = (el) => renderToStaticMarkup(el).replace(/<[^>]+>/g, "|");

describe("le repos manquant se lit dès la liste (clé, AUS)", () => {
  afterEach(() => F._readFromFuerBank({}));
  it("éteinte par défaut, « an » seul l'allume, sa fiche existe", () => {
    F._readFromFuerBank({}); expect(ersatzRuheAn()).toBe(false);
    F._readFromFuerBank({ [ERSATZ_RUHE]: "an" }); expect(ersatzRuheAn()).toBe(true);
    expect(fs.existsSync("docs/schalter/ketten-ersatz-ruhe-1223.md")).toBe(true);
  });
  it("qui finit sa nuit à 06:00 passe derrière, avec le motif ; personne ne disparaît ; la semaine reste intacte", () => {
    const avant = JSON.stringify(WOCHE); const r = kandidatenMitRuhe(LAGE, { woche: WOCHE, wochen: [WOCHE], kontext });
    expect(r.kandidaten.map((x) => [x.name, x.arbzg])).toEqual([["Kira Frei", []], ["Elif Nacht", ["ruhe"]]]);
    expect(JSON.stringify(WOCHE)).toBe(avant);
    expect(text(<ErsatzVorbereiten kandidaten={r} />)).toContain("weniger als 11 Stunden Ruhe");
  });
  it("sans la case de l'absent, ou sans semaine : la liste telle quelle", () => {
    expect(kandidatenMitRuhe(LAGE, { woche: WOCHE, kontext: {} })).toBe(LAGE); expect(kandidatenMitRuhe(LAGE, { kontext })).toBe(LAGE);
  });
});

describe("ce que l'écran dit", () => {
  it("« frei » ne prétend plus venir d'une déclaration de la personne", () => {
    const t = text(<ErsatzVorbereiten kandidaten={LAGE} />);
    expect(t).toContain("Die Person hat nichts gemeldet."); expect(t).not.toContain("Quelle: die Verfügbarkeitsmeldung der Person");
    expect(text(<ErsatzVorbereiten kandidaten={{ ...LAGE, kandidaten: [{ ...K("Arvid", 1), verfuegbarkeit: "will_arbeiten" }] }} />)).toContain("Quelle: die Verfügbarkeitsmeldung der Person");
  });
  it("« 1 Konflikt », « 2 Konflikte »", () => {
    const sim = (n) => ({ gelesen: true, anzahl: n, konflikte: Array(n).fill({ grund: "ruhe" }), unsicher: [], vorbehalt: [] });
    expect(text(<ErsatzSimulationErgebnis sim={sim(1)} />)).toMatch(/Konflikt\|/); expect(text(<ErsatzSimulationErgebnis sim={sim(2)} />)).toContain("Konflikte");
  });
  it("le bouton « … und Kette starten » disparaît une fois le oui du noyau inscrit, et revient s'il est retiré", () => {
    const vorschau = { schritte: [{ nr: 1, code: "a", label: "a", kern: true }, { nr: 2, code: "b", label: "b" }] };
    const html = (freigabe, stand = "offen") => renderToStaticMarkup(<ErsatzVorbereiten vorschau={vorschau} onStart={() => {}} kette={{ schritte: [{ code: "a", stand, freigabe }, { code: "b", stand: "offen", freigabe: { von: "X" } }] }} />);
    expect(html(null)).toContain('data-anker="kette.start"');
    expect(html({ von: "X" })).not.toContain('data-anker="kette.start"'); expect(html(null, "erledigt")).not.toContain('data-anker="kette.start"');
  });
  it("pendant qu'un geste s'enregistre, tous les boutons sont grisés", () => {
    const vorschau = { schritte: [{ nr: 1, code: "a", label: "a", kern: true }, { nr: 2, code: "b", label: "b" }] }; const f = () => {};
    const html = (laeuft) => renderToStaticMarkup(<ErsatzVorbereiten laeuft={laeuft} vorschau={vorschau} kandidaten={LAGE} onStart={f} onJa={f} onErsatzWaehlen={f} onSchrittAusfuehren={f} kette={{ schritte: [{ code: "a", stand: "offen" }, { code: "b", stand: "zu_genehmigen", freigabe: { von: "X" } }] }} />);
    const n = (h) => h.split("<button").length - 1; expect(n(html(false))).toBeGreaterThan(3);
    expect(html(true).split("disabled").length - 1).toBe(n(html(true))); expect(html(false)).not.toContain("disabled");
  });
});
