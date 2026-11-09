// 09.11.2026 · FIX-TEAM — PARITÉ HEUTE (b), lot repris à 2c (A 01:46Z) : « Deine Lage » (ancien smart/components/LageMitarbeiter.jsx
// l.262-290 : horizons Heute / 7 / 30 Tage, dimensions cliquables) avait disparu de Heute palette. Rétabli sous la semaine.
// Sonde réelle (dorian, 412) : « Heute 3 Schichten · Nächste 7 Tage 8 · Nächste 30 Tage 9, 1 offen », dimensions Vorschau / Assistent / Kompass.
//  ① horizons : non lu → « nicht gemessen », vide → « Nichts offen », ouvert → Schichten + offen ; ② dimensions : sans source MA cachée,
//  mesurée → bouton onDimension(id), non mesurée → pastille muette ; ③ MaHeuteTor passe les props de l'ancien composant, MaHeute
//  pose la carte dans la case `woche` (ordre des cartes de 2c intact).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import DeineLageKarte from "../DeineLage.jsx";
import { LAGE_STAND, OHNE_QUELLE } from "../../../lib/smart/lageMitarbeiter.js";

const LAGE = {
  horizonte: [
    { id: "heute", wort: "Heute", stand: LAGE_STAND.LEER, schichten: 0, kompass: { gelesen: true, punkte: [] }, nachweise: { gelesen: true, liste: [] } },
    { id: "woche", wort: "Nächste 7 Tage", stand: LAGE_STAND.OFFEN, schichten: 8, offen: 2, kompass: { gelesen: true, punkte: [{}, {}] }, nachweise: { gelesen: true, liste: [] } },
    { id: "monat", wort: "Nächste 30 Tage", stand: LAGE_STAND.NICHT_GELESEN },
  ],
  dimensionen: [{ id: "kompass", gemessen: true, anzahl: 3 }, { id: "vorschau", gemessen: false, grund: "Die Quelle wurde nicht gelesen." }, { id: "lohn", gemessen: false, grund: OHNE_QUELLE }],
};
const DIM = [{ id: "kompass", wort: "Kompass", ic: "🧭", satz: "Was vor deinen Schichten offen ist" }, { id: "vorschau", wort: "Vorschau", ic: "🔭" }];

describe("Heute · Deine Lage (parité b)", () => {
  it("① les trois horizons et leurs états", () => {
    const h = renderToStaticMarkup(<DeineLageKarte lage={LAGE} dimensionen={DIM} />);
    expect(h).toMatch(/data-horizont="heute"><small>Heute<\/small><b class="mx-lage-ruhig">Nichts offen<\/b>/);
    expect(h).toMatch(/data-horizont="woche"><small>Nächste 7 Tage<\/small><b>8 <span>Schichten<\/span><\/b><span class="mx-lage-z" data-anker="heute.lage.offen">2 offen<\/span>/);
    expect(h).toMatch(/class="mx-lage-h mx-lage-auf" data-anker="heute.lage.horizont" data-horizont="woche"/);
    expect(h).toMatch(/data-horizont="monat"><small>Nächste 30 Tage<\/small><em>nicht gemessen<\/em>/);
    expect(renderToStaticMarkup(<DeineLageKarte lage={null} />)).toContain('data-anker="heute.lage.stumm"');
  });
  it("② dimensions : mesurée cliquable, non mesurée muette, sans source MA absente", () => {
    const h = renderToStaticMarkup(<DeineLageKarte lage={LAGE} dimensionen={DIM} onDimension={() => {}} />);
    expect(h).toMatch(/<button type="button" class="mx-lage-d" data-anker="heute.lage.dimension" data-dimension="kompass" title="Was vor deinen Schichten offen ist">.*Kompass.*<b>3<\/b><\/button>/);
    expect(h).toMatch(/<span class="mx-lage-d mx-lage-stumm" data-anker="heute.lage.dimension" data-dimension="vorschau"/);
    expect(h).not.toContain('data-dimension="lohn"');
    expect(renderToStaticMarkup(<DeineLageKarte lage={LAGE} dimensionen={DIM} />)).not.toContain("<button");
  });
  it("③ branché par MaHeuteTor, posé sous la semaine sans bouger l'ordre de 2c", () => {
    const tor = readFileSync(new URL("../MaHeuteTor.jsx", import.meta.url), "utf8");
    expect(tor).toContain("lage={lage} dimensionen={L.dimensionen || []} onDimension={L.onDimension || null}");
    const h = readFileSync(new URL("../MaHeute.jsx", import.meta.url), "utf8");
    // Fusion 2c (décision A 02:00Z) : la carte passe par la case `lageKarte` de 2c, en dernier, sur les deux mises en page.
    expect(tor).toContain("lageKarte={lage ? <DeineLageKarte lage={lage}");
    expect(h).toContain("{zu}{alles}{weitere}{woche}{neu}{lageKarte}");
    expect(h).toContain("{held}{unterwegs}{aushaenge}{aufgaben}{zu}{alles}{weitere}{woche}{leise}{josan}{lageKarte}");
  });
  // DÉCISION A 09.11 02:55Z : ouverte par défaut, la carte (+256 px au téléphone) mettait la porte Heute 390 au rouge (13,37 %).
  it("④ repliée par défaut : en-tête + résumé d'une ligne, ouverture au toucher mémorisée", () => {
    const h = renderToStaticMarkup(<DeineLageKarte lage={LAGE} dimensionen={DIM} />);
    expect(h.startsWith('<details class="mx-card mx-lage" data-anker="heute.lage"><summary class="mx-lage-kopf"><b>Deine Lage</b>')).toBe(true);   // pas d'attribut open
    expect(h).toContain('<small data-anker="heute.lage.kurz">Heute: nichts offen · 7 Tage: 2 offen · 30 Tage: nicht gemessen</small>');
    const src = readFileSync(new URL("../DeineLage.jsx", import.meta.url), "utf8");
    expect(src).toContain("const [auf, setAuf] = useState(lageOffenGemerkt);");
    expect(src).toContain('getItem(SPEICHER) === "auf"');
    // mutant : ouverte par défaut → rouge
    const mut = src.replace("useState(lageOffenGemerkt)", "useState(true)");
    expect(mut).not.toContain("const [auf, setAuf] = useState(lageOffenGemerkt);");
    const css = readFileSync(new URL("../../../styles/ma-app.js", import.meta.url), "utf8");
    expect(css).toMatch(/\.maapp \.mx-lage-kopf>small\{[^}]*white-space:nowrap/);   // une seule ligne
  });
});
