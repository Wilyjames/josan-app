// 17.11.2026 · ui:kaskade_leiste_kompakt (AUS) — la bannière « Löschung unterbrochen – prüfen » au téléphone.
// Constat R9 hf/1127 (staging, 390 px) : 7 puces Baustelle + 7 boutons « Prüfen » couvrent ~45 % de l'écran.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import KaskadeListe from "../../components/KaskadeListe.jsx";
import { KASKADE_LEISTE_KOMPAKT_SCHALTER, KASKADE_TELEFON_MEDIA, kaskadeTelefon } from "../../components/kaskadeLeiste.js";

const SIEBEN = ["B07 Kaiserslautern", "B05 Darmstadt", "B01 Frankfurt", "B02 Mannheim", "B06 Nürnberg", "B03 Karlsruhe", "B04 Köln"]
  .map((z, i) => ({ id: `baustelle_geloescht:b${i}`, ziele: [z] }));
const puce = (k) => <span key={k.id}>{k.ziele.join(", ")} <button className="off-btn">Prüfen</button></span>;
const html = (p) => renderToStaticMarkup(<KaskadeListe puce={puce} {...p} />);
const fenster = (treffer) => ({ matchMedia: (q) => ({ matches: q === KASKADE_TELEFON_MEDIA && treffer }) });
const lies = (f) => readFileSync(new URL("../../" + f, import.meta.url), "utf8");

describe("ui:kaskade_leiste_kompakt — la bannière des suppressions interrompues, repliée au téléphone", () => {
  it("① AUS : les puces d'hier, rien autour (témoin)", () => {
    const h = html({ kaskaden: SIEBEN, kompakt: false, telefon: true });
    expect(h).not.toContain("<details");
    expect(h).toBe(SIEBEN.map((k) => renderToStaticMarkup(puce(k))).join(""));
    expect((h.match(/Prüfen/g) || []).length).toBe(7);
  });
  it("② AN, téléphone, 7 entrées : un <details> FERMÉ qui dit « 7 Baustellen » ; les 7 boutons sont dedans, intacts", () => {
    const h = html({ kaskaden: SIEBEN, kompakt: true, telefon: true });
    expect(h).toMatch(/^<details class="off-kaskaden" data-testid="kaskade-kompakt">/);
    expect(h).not.toMatch(/<details[^>]* open/);
    expect(h).toContain('<summary class="off-btn">7 Baustellen</summary>');
    expect(h).toContain('<div class="off-kaskaden-liste">');
    expect((h.match(/Prüfen/g) || []).length).toBe(7);
  });
  it("③ AN, bureau : le <details> est OUVERT (rien de caché à qui a la place)", () => {
    expect(html({ kaskaden: SIEBEN, kompakt: true, telefon: false })).toMatch(/<details[^>]* open=""/);
  });
  it("④ AN, UNE seule entrée : comme avant (rien à replier)", () => {
    const h = html({ kaskaden: SIEBEN.slice(0, 1), kompakt: true, telefon: true });
    expect(h).not.toContain("<details");
    expect(h).toBe(renderToStaticMarkup(puce(SIEBEN[0])));
  });
  it("⑤ la mesure du téléphone : ≤ 640 px ; sans fenêtre ou sans matchMedia : non", () => {
    expect(KASKADE_TELEFON_MEDIA).toBe("(max-width: 640px)");
    expect(kaskadeTelefon(fenster(true))).toBe(true);
    expect(kaskadeTelefon(fenster(false))).toBe(false);
    expect(kaskadeTelefon(null)).toBe(false);
    expect(kaskadeTelefon({})).toBe(false);
    expect(kaskadeTelefon({ matchMedia: () => { throw new Error("x"); } })).toBe(false);
  });
  it("⑥ CSS : la hauteur est bornée au téléphone, et seulement sur .off-kaskaden (rendu sous la clé) ; styles.js non touché", () => {
    const css = lies("components/kaskadeListe.css");
    expect(css).toMatch(/@media \(max-width: 640px\)\s*\{\s*\.off-leiste \.off-kaskaden-liste \{ max-height: 25vh; overflow-y: auto;/);
    for (const r of css.replace(/\/\*[\s\S]*?\*\//g, "").match(/[^{}]+\{/g).map((x) => x.trim()).filter((x) => !x.startsWith("@media")))
      expect(r, r).toMatch(/\.off-kaskaden/);
    expect(lies("styles.js")).not.toContain("off-kaskaden");
  });
  it("⑦ câblage : la clé est lue par schalterAn ; la puce d'hier (bouton, désarmements, kaskadePruefen) est passée telle quelle", () => {
    expect(KASKADE_LEISTE_KOMPAKT_SCHALTER).toBe("ui:kaskade_leiste_kompakt");
    const L = lies("components/OfflineLeiste.jsx");
    expect(L).toContain("<KaskadeListe kaskaden={kaskaden} kompakt={schalterAn(KASKADE_LEISTE_KOMPAKT_SCHALTER) === true} telefon={kaskadeTelefon()} puce={(k) => (");
    expect(L).toContain('disabled={busy || nurLesen || !online} title={nurLesen ? tt(MA_ANSICHT_SPERRWORT) : undefined}\n            onClick={() => { kaskadePruefen(k.id); }}>{tt("Prüfen")}</button>');
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    expect(lies("../docs/schalter/ui-kaskade-leiste-kompakt.md")).toContain("ui:kaskade_leiste_kompakt");
  });
});
