// ============================================================
//  08.11.2026 · MA-DESIGN (A 14:22Z, DÉCIDÉ) — « la bannière n'annonce que les avis arrivés APRÈS le premier chargement,
//  en temps réel. Ceux qui sont déjà là à l'ouverture se voient par la pastille de la cloche, sans bannière. Elle se
//  retire seule après quelques secondes, avec ta transition (le non-bloquant de css). »
//  ① la règle de la cloche (ankunft.js, lue par NotificationBell) : avis présents à la première lecture → aucune
//     arrivée ; avis venu ensuite → une arrivée ;
//  ② l'en-tête MA : dans le monde palette (DEV), la cloche ne se monte qu'une fois le semis fini — sinon sa première
//     lecture précédait « Schicht erfasst » (demoWeltRest, +3,7 s) et le prenait pour une arrivée (sonde : bannière de
//     3,7 s à 12,7 s sur Material ; après : aucune) ; hors palette, la cloche est là d'emblée ;
//  ③ le retrait : la bannière entre puis se replie en CSS, sur la durée exacte de la cloche (RUF_MS), sans mouvement
//     si l'appareil le demande.
//  ④ (C, bannière de Tank) : un semis hors chaîne (B3, setTimeout) s'inscrit par paletteSaatWarten ; la chaîne Oktober
//     n'est finie qu'au retour de l'acteur « Demo-Saat ».
//  Mutants tués : `|| !saatBereit` retiré de MaKopfTor (② rouge) ; les inscriptions ignorées (offen) (④) ; l'animation mx-ruf retirée, ou une durée ≠ RUF_MS (③).
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { neueAnkuenfte } from "../../notifications/ankunft.js";
import { paletteSaatZuruecksetzen, paletteSaatFertig, paletteSaatWarten, paletteSaatIstFertig } from "../paletteSaat.js";
import { MA_APP_CSS } from "../../../styles/ma-app.js";
import MaKopfTor from "../MaKopfTor.jsx";

const avis = (id, extra = {}) => ({ id, titel: "Schicht erfasst", created_at: "2026-11-09T06:00:00.000Z", ...extra });
const kopf = () => {
  const alt = (<header className="mahead"><div className="mahead-r">
    <button type="button" className="nbell" data-anker="probe-glocke" who={{ art: "ma", id: "ma-13" }}>🔔</button>
  </div></header>);
  return renderToStaticMarkup(<MaKopfTor altEl={alt} name="MA-13" alt={false} />);
};

describe("cloche · la bannière n'annonce que ce qui arrive après le chargement", () => {
  afterEach(() => paletteSaatZuruecksetzen(false));
  it("① présents à la première lecture : aucune arrivée ; venu ensuite : une arrivée", () => {
    const erst = neueAnkuenfte(null, [avis("a"), avis("b")]);
    expect(erst.neu).toEqual([]);
    const dann = neueAnkuenfte(erst.gesehen, [avis("a"), avis("b"), avis("c")]);
    expect(dann.neu.map((n) => n.id)).toEqual(["c"]);
    // relu sans changement : rien de neu
    expect(neueAnkuenfte(dann.gesehen, [avis("a"), avis("b"), avis("c")]).neu).toEqual([]);
  });
  it("② monde palette : la cloche attend la fin du semis ; hors palette, elle est là d'emblée", () => {
    paletteSaatZuruecksetzen(true);
    expect(kopf()).not.toContain("probe-glocke");
    paletteSaatFertig();
    expect(kopf()).toContain("probe-glocke");
    paletteSaatZuruecksetzen(false);
    expect(kopf()).toContain("probe-glocke");
  });
  it("④ (C, Tank) un semis hors chaîne inscrit : le monde l'attend ; la chaîne attend la fin de « Demo-Saat »", async () => {
    paletteSaatZuruecksetzen(true);
    let los; const b3 = paletteSaatWarten(new Promise((r) => { los = r; }));
    paletteSaatFertig();                       // la chaîne est finie…
    expect(paletteSaatIstFertig()).toBe(false); // … mais le semis de B3 court encore
    expect(kopf()).not.toContain("probe-glocke");
    los(); await b3; await new Promise((r) => setTimeout(r, 0));
    expect(paletteSaatIstFertig()).toBe(true);
    expect(kopf()).toContain("probe-glocke");
    // un semis inscrit qui échoue ne bloque pas le monde
    paletteSaatZuruecksetzen(true);
    paletteSaatWarten(Promise.reject(new Error("x"))); paletteSaatFertig(); await new Promise((r) => setTimeout(r, 0));
    expect(paletteSaatIstFertig()).toBe(true);
    const saat = readFileSync(new URL("../../../lib/demo/palette.demodata.js", import.meta.url), "utf8");
    expect(saat).toContain("try { return await seedeDokumente(l); } finally { nachDerSaat(); }");
    expect(saat).toMatch(/verlaufAkteur\(\) === SAAT_AKTEUR/);
  });
  it("③ elle se retire seule, en CSS, sur la durée de la cloche ; sans mouvement si demandé", () => {
    const glocke = readFileSync(new URL("../../notifications/components/NotificationBell.jsx", import.meta.url), "utf8");
    const ms = Number(/const RUF_MS = (\d+);/.exec(glocke)[1]);
    expect(glocke).toContain("setTimeout(() => setRuf(null), RUF_MS)");
    const m = /\.maapp \.mx-top \.nbell-ruf\{overflow:hidden;animation:mx-ruf (\d+(?:\.\d+)?)s ease both\}/.exec(MA_APP_CSS);
    expect(m).not.toBeNull();
    expect(Number(m[1]) * 1000).toBe(ms);
    const kf = /@keyframes mx-ruf\{([^@]*?)\}\}/.exec(MA_APP_CSS);
    expect(kf).not.toBeNull();
    expect(kf[1]).toMatch(/^0%\{opacity:0;max-height:0/);
    expect(kf[1]).toMatch(/100%\{opacity:0;max-height:0;margin-top:0$/);
    expect(MA_APP_CSS).toContain("@media (prefers-reduced-motion:reduce){.maapp .mx-top .nbell-ruf{animation:none}}");
  });
});
