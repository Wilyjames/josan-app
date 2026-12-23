// La ligne riche d'INFO-STANDARD : les sept réponses, ce qui manque se dit, l'ordre du Chef, les groupes. Données inventées.
import fs from "node:fs";
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { antworten, FEHLT, gruppieren, ordnen, suchen, zaehlen } from "../info.js";
import { InfoListe, InfoZeile } from "../InfoZeile.jsx";

const voll = { id: "a", gruppe: "jetzt", was: "Probeheim: Sicherungsposten fehlt", wen: "5 Schichten, 3 Kollegen warten vor Ort", seit: "06:00 Uhr", bis: "heute 12:30 Uhr", warum: "Absage um 05:12 Uhr, seither kein Ersatz gefragt", folge: "8 Std. fallen aus",
  tun: { text: "Ersatz anfragen", dran: "Einsatzleitung", ziel: { view: "plan" } }, woher: "aus der Bestätigung, 05:12 Uhr", stunden: 8, anzahl: 5, einheit: "Schichten", eintraege: [{ id: "1", text: "Schicht 1", ziel: { view: "plan" } }, { id: "2", text: "Schicht 2" }] };
const html = (x) => renderToStaticMarkup(x), auf = (p, o = () => {}) => html(<InfoZeile punkt={p} offen oeffnen={o} />);

describe("une ligne", () => {
  it("fermée : Was, seit/bis, Folge et le nombre ; le reste attend", () => { const h = html(<InfoZeile punkt={voll} />); for (const t of [voll.was, "seit 06:00 Uhr, bis heute 12:30 Uhr", "8 Std. fallen aus", ">5<", 'aria-expanded="false"']) expect(h).toContain(t); expect(h).not.toContain(voll.warum); });
  it("ouverte : les sept réponses, un seul geste, la liste derrière le nombre", () => { const h = auf(voll); expect(zaehlen(voll)).toBe(7); for (const t of [voll.wen, voll.warum, "Ersatz anfragen · dran: Einsatzleitung", voll.woher, "Schicht 2"]) expect(h).toContain(t); expect(h.match(/class="iz-tun"/g)).toHaveLength(1); expect(h).not.toContain("data-fehlt"); });
  it("ce que l'app ne sait pas se dit, avec le geste pour le compléter ; jamais une case vide", () => {
    const p = { id: "b", was: "Tankbeleg fehlt", ergaenzen: { warum: { text: "Grund eintragen", ziel: { view: "fuel" } } } }, h = auf(p); expect(zaehlen(p)).toBe(1);
    for (const k of ["wen", "seit", "bis", "warum", "folge", "tun", "dran", "woher"]) expect(h).toContain(FEHLT[k]); expect(h).toContain("Grund eintragen"); expect(h).toContain("Zeit nicht eingetragen"); expect(h).not.toMatch(/<dd[^>]*><\/dd>|undefined|null/);
    expect(html(<InfoZeile punkt={p} offen />)).not.toContain("Grund eintragen");   // sans porte, pas de bouton mort
  });
  it("une date ISO se lit TT.MM.JJJJ ; « seit » ne se double pas", () => { const a = antworten({ was: "x", seit: "seit 2026-12-21", bis: "2026-12-24" }); expect(a.kurz).toBe("seit 21.12.2026, bis 24.12.2026"); });
  it("dépassé : « überfällig seit … », et la réponse est entière", () => { const a = antworten({ was: "x", seit: "2026-12-17", bis: "17.12.2026", ueberfaellig: true }); expect(a.kurz).toBe("überfällig seit 17.12.2026"); expect(a.antworten[1]).toMatchObject({ text: "überfällig seit 17.12.2026", da: true }); });
});
describe("la liste", () => {
  const p = (id, gruppe, o = {}) => ({ id, gruppe, was: `Punkt ${id}`, ...o });
  it("groupe, puis heures perdues, personnes, échéance ; un groupe inconnu va à la fin", () => { expect(ordnen([p(1, "woche"), p(2, "heute", { stunden: 4 }), p(3, "heute", { stunden: 8, bisZeit: "2026-12-23T18" }), p(4, "heute", { stunden: 8, bisZeit: "2026-12-23T12" }), p(5, "jetzt"), p(6), p(7, "heute", { stunden: 4, personen: 2 })]).map((x) => x.id)).toEqual([5, 4, 3, 7, 2, 1, 6]); });
  it("jusqu'à douze : une liste ; au-delà : groupes comptés et recherche", () => { const l = Array.from({ length: 13 }, (_, i) => p(i, i < 3 ? "jetzt" : "woche")); expect(html(<InfoListe punkte={l.slice(0, 12)} />)).not.toMatch(/<h4|type="search"/); const h = html(<InfoListe punkte={l} />); expect(h).toContain("Passiert gerade <small>3</small>"); expect(h).toContain("Diese Woche <small>10</small>"); expect(h).toContain('type="search"'); expect(gruppieren(l).flatMap((g) => g.punkte)).toHaveLength(13); expect(suchen(l, "punkt 12").map((x) => x.id)).toEqual([12]); });
  it("pas lu n'est pas « rien »", () => { expect(html(<InfoListe punkte={null} leer="Nichts" />)).toBe('<section class="iz-rahmen"><p class="iz-satz" role="status">Nicht gelesen.</p></section>'); expect(html(<InfoListe punkte={[]} leer="Nichts" gut="61 von 75 sind sicher." />)).toContain("61 von 75 sind sicher."); });
  it("pas de px hors 1px, tailles de l'app", () => { const c = fs.readFileSync(new URL("../info.css", import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/@media[^{]*/g, ""); expect(c.match(/\b(?!1px)\d*\.?\d+px/g)).toBe(null); expect([...c.matchAll(/font-size:([^;}]+)/g)].every((m) => /^var\(--fs-/.test(m[1]))).toBe(true); });
});
