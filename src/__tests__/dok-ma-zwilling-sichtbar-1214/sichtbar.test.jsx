// ============================================================
//  DOK · 14.12.2026 — « Mein digitaler Zwilling » du Mitarbeiter, jamais caché (clé ma:mein_zwilling_sichtbar_1214).
//  Ordre de la propriétaire : « un Mein Zwilling pour le Mitarbeiter où il voit tout ; pourquoi cacher la carte ? »
//   ① AUS : la carte de Heute et le menu de l'avatar au caractère près (« Alles bereit » en une ligne, « Mein Stand ») ;
//   ② AN, tout prêt : le titre « Mein digitaler Zwilling », la ligne « Alles bereit » ET tous les maillons, jamais à la place ;
//   ③ AN, à faire : tous les maillons, la prochaine action, « Alles ansehen » (seulement avec la vue complète allumée) ;
//   ④ « Alles ansehen » envoie l'événement que le menu de l'avatar écoute ; vue empruntée = rien ;
//   ⑤ aucun montant, et aucun mot de bureau sauf le nom voulu par la propriétaire.
//  Données inventées.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { maKette } from "../../modules/maHeute/maKette.js";
import { DeinStandKetteKarte, BUERO_WOERTER } from "../../modules/maHeute/components/DeinStand.jsx";
import { MeinStandZeile } from "../../modules/zwillingMa/Einstieg.jsx";
import { MZ_OEFFNEN, meinZwillingOeffnen, MA_ZWILLING_SICHTBAR_SCHALTER } from "../../modules/zwillingMa/schalter.js";

const karte = (k) => { schalterLeserSetzen(() => k); _readFromFuerBank(k); };
afterEach(() => { schalterLeserSetzen(null); _readFromFuerBank(null); });
const SCHICHT = { datum: "2026-12-14", von: "07:00", ort: "Karlsruhe Gbf (erfunden)", duFaehrst: true };
const GUT = { schicht: SCHICHT, fahrt: null, fahrzeug: { kennzeichen: "KA-JS 214" }, fuehrerschein: { status: "gueltig" },
  unterkunft: { name: "Pension Muster (erfunden)", bis: "2026-12-16" }, material: [], dokumente: { ablauf: [], unterschreiben: 0, aushaenge: 0 }, heute: "2026-12-13" };
const OFFEN = { ...GUT, fuehrerschein: { status: "fehlt" }, dokumente: { ablauf: [], unterschreiben: 2, aushaenge: 0 } };
const text = (h) => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
/** La ligne d'état sous le titre (pas les maillons : « Dokumente · Alles erledigt » y est juste). */
const zeile = (h) => { const m = h.match(/data-anker="dein-stand\.(?:tag|bereit)"[^>]*>([\s\S]*?)<\/p>/); return m ? text(m[1]) : null; };
const ERW = { "zwilling:ma_erweitert_1208": "an" };
const AN = { ...ERW, [MA_ZWILLING_SICHTBAR_SCHALTER]: "an" };
const JETZT = { verb: "Tankbeleg", sub: "KA-118 · 68,40 € · +1", tuer: () => {} };

describe("① AUS : rien ne change", () => {
  it("tout prêt : une seule ligne, comme en prod", () => {
    karte(ERW);
    expect(text(renderToStaticMarkup(createElement(DeinStandKetteKarte, { kette: maKette(GUT) })))).toBe("Alles bereit für Mo 14.12.");
  });
  it("le menu de l'avatar dit « Mein Stand »", () => {
    karte(ERW);
    const t = text(renderToStaticMarkup(createElement(MeinStandZeile, { onOeffnen: () => {} })));
    expect(t).toBe("Mein Stand Was läuft, wer dran ist");
  });
  it("« sichtbar » sans « an » (aus, ja, vide) reste éteint", () => {
    for (const v of ["aus", "ja", "", "AN"]) {
      karte({ ...ERW, [MA_ZWILLING_SICHTBAR_SCHALTER]: v });
      expect(text(renderToStaticMarkup(createElement(DeinStandKetteKarte, { kette: maKette(GUT) }))), v).toBe("Alles bereit für Mo 14.12.");
    }
  });
});

describe("② AN, tout prêt : rien n'est caché", () => {
  it("le titre, « Alles bereit » ET chaque maillon", () => {
    karte(AN);
    const k = maKette(GUT);
    const h = renderToStaticMarkup(createElement(DeinStandKetteKarte, { kette: k }));
    const t = text(h);
    expect(t.startsWith("Mein digitaler Zwilling Alles bereit für Mo 14.12.")).toBe(true);
    for (const gl of k.glieder) expect(h, gl.id).toContain(`data-anker="dein-stand.${gl.id}"`);
    for (const w of ["Schicht", "Fahrt", "Unterkunft", "Material", "Dokumente"]) expect(t, w).toContain(w);
    expect(t).toContain("Pension Muster (erfunden)");
    expect(h).toContain('data-anker="mein-zwilling.alles"');
  });
});

describe("③ AN, à faire : maillons, prochaine action, « Alles ansehen »", () => {
  it("tout est là, dans l'ordre", () => {
    karte(AN);
    const t = text(renderToStaticMarkup(createElement(DeinStandKetteKarte, { kette: maKette(OFFEN), jetzt: JETZT })));
    expect(t.indexOf("Mein digitaler Zwilling")).toBe(0);
    expect(t.indexOf("Fahrt")).toBeGreaterThan(0);
    expect(t.indexOf("Als Nächstes")).toBeGreaterThan(t.indexOf("Dokumente"));
    expect(t.endsWith("Alles ansehen")).toBe(true);
  });
  it("sans la vue complète (ma_erweitert éteinte) : pas de bouton vers une vue absente", () => {
    karte({ [MA_ZWILLING_SICHTBAR_SCHALTER]: "an" });
    const h = renderToStaticMarkup(createElement(DeinStandKetteKarte, { kette: maKette(OFFEN) }));
    expect(h).not.toContain("mein-zwilling.alles");
    expect(text(h)).toContain("Mein digitaler Zwilling");
  });
  it("le menu de l'avatar dit « Mein digitaler Zwilling »", () => {
    karte(AN);
    expect(text(renderToStaticMarkup(createElement(MeinStandZeile, { onOeffnen: () => {} })))).toBe("Mein digitaler Zwilling Alles, was dich betrifft");
  });
});

describe("③ bis : jamais « Alles bereit / erledigt » quand une chose reste à faire", () => {
  it("chaîne prête mais une tâche de « Für dich » ouverte : « Dein Stand für … » et la tâche", () => {
    karte(AN);
    const h = renderToStaticMarkup(createElement(DeinStandKetteKarte, { kette: maKette(GUT), jetzt: JETZT }));
    expect(zeile(h)).toBe("Dein Stand für Mo 14.12.");
    expect(h).not.toContain('data-anker="dein-stand.bereit"');
    expect(text(h)).toContain("Als Nächstes");
  });
  it("sans Schicht et une tâche ouverte : jamais « Alles erledigt »", () => {
    karte(AN);
    const h = renderToStaticMarkup(createElement(DeinStandKetteKarte, { kette: maKette({ ...GUT, schicht: null }), jetzt: JETZT }));
    expect(zeile(h)).toBe("Dein Stand");
  });
  it("sans Schicht et rien à faire : « Alles erledigt » et les maillons", () => {
    karte(AN);
    const h = renderToStaticMarkup(createElement(DeinStandKetteKarte, { kette: maKette({ ...GUT, schicht: null }) }));
    expect(zeile(h)).toBe("Alles erledigt");
    expect(text(h)).toContain("Keine Schicht geplant");
  });
});

describe("④ geste et vue empruntée", () => {
  it("« Alles ansehen » envoie l'événement du menu de l'avatar", () => {
    const vu = [];
    const alt = globalThis.window;
    const ziel = new EventTarget();
    globalThis.window = ziel;
    try {
      ziel.addEventListener(MZ_OEFFNEN, () => vu.push(1));
      meinZwillingOeffnen();
    } finally { globalThis.window = alt; }
    expect(vu).toEqual([1]);
  });
  it("vue empruntée (nurLesen) : rien", () => {
    karte(AN);
    expect(renderToStaticMarkup(createElement(DeinStandKetteKarte, { kette: maKette(OFFEN), nurLesen: true }))).toBe("");
  });
});

describe("⑤ aucun montant, aucun mot de bureau sauf le nom voulu", () => {
  it("le texte de la carte", () => {
    karte(AN);
    const t = text(renderToStaticMarkup(createElement(DeinStandKetteKarte, { kette: maKette(OFFEN), jetzt: JETZT })));
    expect(t).not.toMatch(/€|\bEUR\b/);
    const ohneName = t.split("Mein digitaler Zwilling").join(" ");
    for (const w of BUERO_WOERTER) expect(ohneName, w).not.toContain(w);
  });
});
