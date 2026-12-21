// HOTFIX 11.12 — kraftstoff:design_1211 : les écrans Kraftstoff resserrés (design seul).
// AUS : aucun attribut racine, le motif d'un point garde son « — », aucune règle neuve ne mord.
// AN : l'attribut racine data-kf-design="1211" est posé ; toute la feuille est bornée sous lui.
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { KF_DESIGN_SCHALTER, kfDesignAn, kfDesignAttr } from "../kfDesign1211.js";
import LeitstandAnfragen from "../components/LeitstandAnfragen.jsx";

const lies = (rel) => readFileSync(fileURLToPath(new URL(rel, import.meta.url)), "utf8");
const setze = (v) => schalterLeserSetzen(v == null ? null : () => ({ [KF_DESIGN_SCHALTER]: v }));
afterEach(() => setze(null));

const anfrage = { id: "kfd-a1", status: "angenommen", maId: "bank-ma-1", name: "Bank Person 001", createdAt: "2026-12-10T08:49:00.000Z",
  besonderheit: true, besonderheitGrund: "Werkstatt", betragVorschlag: 49.47, betragFreigegeben: 49, bearbeitungNotiz: "Notiz",
  startAdresse: "Musterweg 5, 76131 Karlsruhe", zielAdresse: "Bahnhofstr. 5, 67346 Speyer",
  umwege: [{ adresse: "Lager 1, 67061 Ludwigshafen", grund: "Material abholen" }], hinRueck: true, kmBerechnet: 302 };
const bild = () => renderToStaticMarkup(<LeitstandAnfragen lt={{ anfragen: [anfrage], schreibRechte: null }} fahrzeuge={[]} toast={() => {}} weeks={[]} drole="kraftstoff" />);

describe("kraftstoff:design_1211", () => {
  it("la clé : AN seulement si la carte dit « an » ; sans lecteur, lecteur en échec ou autre valeur : AUS", () => {
    setze(null); expect(kfDesignAn()).toBe(false); expect(kfDesignAttr()).toEqual({});
    setze("aus"); expect(kfDesignAn()).toBe(false);
    setze("ein"); expect(kfDesignAn()).toBe(false);
    schalterLeserSetzen(() => { throw new Error("x"); }); expect(kfDesignAn()).toBe(false);
    setze("an"); expect(kfDesignAn()).toBe(true); expect(kfDesignAttr()).toEqual({ "data-kf-design": "1211" });
  });

  it("AUS : la carte rend le balisage d'hier (le « — » du motif, aucun attribut) — identique sans carte et sous « aus »", () => {
    setze(null); const ohne = bild();
    setze("aus"); const aus = bild();
    expect(aus).toBe(ohne);
    expect(aus).toContain("<em> — Material abholen</em>");
    expect(aus).not.toContain("data-kf-design");
  });

  it("AN : le motif devient une étiquette (sans « — »), les montants restent les mêmes chiffres", () => {
    setze("aus"); const aus = bild();
    setze("an"); const an = bild();
    expect(an).toContain("<em>Material abholen</em>");
    expect(an).not.toContain("<em> — ");
    for (const z of ["49,47", "49,00"]) { expect(aus).toContain(z); expect(an).toContain(z); }
    // la SEULE différence de balisage est l'étiquette du motif
    expect(an.replace("<em>Material abholen</em>", "<em> — Material abholen</em>")).toBe(aus);
  });

  it("l'attribut racine est étalé sur chaque écran, et seulement par kfDesignAttr()", () => {
    expect(lies("../components/KraftstoffLeitstand.jsx")).toContain('data-kf-gruppe={bereichVonSeg(KF_BEREICHE, seg, "eingang")} {...kfDesignAttr()}>');
    expect(lies("../components/MeineAnfragen.jsx")).toContain('<div className="kf-liste" {...kfDesignAttr()}>');
    expect(lies("../components/KraftstoffAnfrage.jsx")).toContain('<div className="kfs" {...kfDesignAttr()}>');
    expect(lies("../../maB3/TankMa.jsx")).toContain("<div {...kfDesignAttr()}>");
    setze("an");
    expect(renderToStaticMarkup(<div className="kf-lt" {...kfDesignAttr()} />)).toBe('<div class="kf-lt" data-kf-design="1211"></div>');
    setze("aus");
    expect(renderToStaticMarkup(<div className="kf-lt" {...kfDesignAttr()} />)).toBe('<div class="kf-lt"></div>');
  });

  it("la feuille : chaque sélecteur est borné sous [data-kf-design=\"1211\"] — aucune règle ne mord sous AUS", () => {
    const css = lies("../kf-design-1211.css").replace(/\/\*[\s\S]*?\*\//g, "");
    const selecteurs = [];
    const re = /([^{}]+)\{[^{}]*\}/g; let m;
    const plat = css.replace(/@media[^{]*\{/g, "");
    const teile = (t) => { const r = []; let tiefe = 0, a = ""; for (const c of t) { if (c === "(") tiefe++; if (c === ")") tiefe--; if (c === "," && !tiefe) { r.push(a); a = ""; } else a += c; } r.push(a); return r; };   // virgules de premier niveau (pas celles de :is(…))
    while ((m = re.exec(plat))) for (const s of teile(m[1])) if (s.trim()) selecteurs.push(s.trim());
    expect(selecteurs.length).toBeGreaterThan(30);
    for (const s of selecteurs) expect(s, s).toMatch(/^(\.maapp )?\[data-kf-design="1211"\]:not\(#kfd\)( |$)/);
    // design seul : pas de px de largeur en dur, pas de !important
    expect(css).not.toMatch(/!important/);
    expect(css).not.toMatch(/(^|[;{])\s*width:\s*\d+px/);
  });
});
