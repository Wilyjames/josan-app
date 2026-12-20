// 09.11 · APRÈS-A (audit de parité 407c22c317, point 3) — ce que l'ancien écran Kraftstoff du MA montrait et que Tank avait perdu :
//  (a) les fichiers d'un Beleg envoyé, rouvrables d'un clic (même lecteur : useDateiAnsicht → DateiVorschau) ;
//  (b) l'historique « Prüfung wieder geöffnet » (montant, motif, auteur, heure) sous le Beleg ;
//  (c) « Zur Bestätigung » depuis Neue Anfrage : KraftstoffEinstieg → TankMa → TankBlattNeu (onZurBestaetigung), comme KraftstoffBereich.
// Pas de DOM : rendu statique + lecture des branchements, chacun avec un mutant.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import TankBelegAkte from "../TankBelegAkte.jsx";
import TankBlattDetail from "../TankBlattDetail.jsx";
import { belegDateien } from "../belegDateien.js";

const lies = (f) => readFileSync(fileURLToPath(new URL("../" + f, import.meta.url)), "utf8");
const TANK = lies("TankMa.jsx"), EIN = lies("KraftstoffEinstieg.jsx"), DET = lies("TankBlattDetail.jsx"), AKTE = lies("TankBelegAkte.jsx");
const a = { id: "a1", nummer: "KA-9", status: "beleg_erhalten", betragFreigegeben: 50, transaktion: { id: "t1", betrag: 50 },
  beleg: { status: "eingereicht", belegBetrag: 47.5, dateien: ["f1", "f2"], revisionen: [
    { id: "r1", betragGeprueft: 45, grund: "Betrag unleserlich", akteur: "Kraftstoff Nord", ts: "2026-11-07T09:00:00Z" }] } };
const akte = (x) => renderToStaticMarkup(<TankBelegAkte anfrage={x} />);

describe("Tank MA · le Beleg envoyé et « Zur Bestätigung »", () => {
  it("(a) chaque fichier du Beleg a son bouton, dans l'ordre ; l'ancien champ unique dateiId compte aussi", () => {
    const h = akte(a);
    expect(h).toContain("Beleg 1 ansehen"); expect(h).toContain("Beleg 2 ansehen");
    expect(h).toContain("47,50");
    expect(belegDateien({ dateiId: "alt" })).toEqual(["alt"]);
    expect(belegDateien({ dateien: ["x", null, "y"] })).toEqual(["x", "y"]);
  });
  it("(a) les boutons ouvrent par le lecteur de la maison (useDateiAnsicht.oeffnen), pas un téléchargement", () => {
    expect(AKTE).toMatch(/onClick=\{\(\) => ansicht\.oeffnen\(id, "Beleg " \+ \(i \+ 1\)\)\}/);
    expect(AKTE).toMatch(/\{ansicht\.datei && <DateiVorschau file=\{ansicht\.datei\}/);
  });
  it("(b) l'historique « Prüfung wieder geöffnet » : montant, motif, auteur", () => {
    const h = akte(a);
    expect(h).toContain("Prüfung wieder geöffnet");
    expect(h).toContain("Betrag unleserlich"); expect(h).toContain("Kraftstoff Nord"); expect(h).toContain("45,00");
  });
  it("Beleg manquant : rien (la feuille Beleg s'en charge)", () => {
    expect(akte({ ...a, beleg: { status: "fehlt" } })).toBe("");
    expect(akte({ id: "x" })).toBe("");
  });
  it("le détail porte le dossier (slot akte) dans son corps, et TankMa le branche", () => {
    const h = renderToStaticMarkup(<TankBlattDetail anfrage={a} akte={<TankBelegAkte anfrage={a} />} onClose={() => {}} />);
    expect(h).toContain("Beleg 1 ansehen");
    expect(h.indexOf("Beleg 1 ansehen")).toBeLessThan(h.indexOf("mx-sh-f"));
    expect(DET).toMatch(/\{akte \/\*/);
    expect(TANK).toMatch(/akte=\{<TankBelegAkte anfrage=\{anfragen\.find\(\(x\) => x\.id === blatt\.id\)\} toast=\{toast\}( onTeilHinzufuegen=\{nurLesen \? null : kf\.belegTeilHinzufuegen\})? \/>\}/);   // M9 (01.12) kraftstoff-mehrere-belege : le dépôt d'un Teilbeleg (sans Teile : rien)
  });
  it("(c) « Zur Bestätigung » : KraftstoffEinstieg → TankMa → TankBlattNeu, la feuille se ferme puis le Plan s'ouvre", () => {
    expect(EIN).toMatch(/onZuSchichten=\{props\.onZuSchichten\}/);
    expect(TANK).toMatch(/const zurBestaetigung = onZuSchichten \? \(z\) => \{ setAnsicht\("bild"\); onZuSchichten\(z\); \} : undefined;/);
    expect(TANK).toMatch(/<TankBlattNeu [^>]*onZurBestaetigung=\{zurBestaetigung\}/);
  });
  it("MUTANT : le slot retiré du détail → les fichiers ne se voient plus → ROUGE", () => {
    const sans = renderToStaticMarkup(<TankBlattDetail anfrage={a} onClose={() => {}} />);
    expect(sans).not.toContain("Beleg 1 ansehen");
    const mut = DET.replace(/\{akte \/\*[^}]*\*\/\}/, "");
    expect(mut).not.toBe(DET); expect(/\{akte \/\*/.test(mut)).toBe(false);
  });
  it("MUTANT : sans revisionen, aucun historique ; « Zur Bestätigung » débranché de KraftstoffEinstieg → ROUGE", () => {
    expect(akte({ ...a, beleg: { ...a.beleg, revisionen: [] } })).not.toContain("Prüfung wieder geöffnet");
    const mut = EIN.replace("\n        onZuSchichten={props.onZuSchichten}", "");
    expect(mut).not.toBe(EIN); expect(/onZuSchichten=\{props\.onZuSchichten\}/.test(mut)).toBe(false);
  });
});
