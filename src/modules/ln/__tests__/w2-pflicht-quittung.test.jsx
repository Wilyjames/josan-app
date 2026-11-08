// ============================================================
//  W2 · 26.10.2026 — LA QUITTANCE D'UNE PFLICHTANGABE (Inhaber : « Oui,
//  avec motif »). Motif obligatoire, Verlauf (qui, quand, point, motif),
//  visible au point et réversible, « Quelle noch korrigieren », et un point
//  quittancé ne ferme plus l'envoi au Sakra.
//  DONNÉES INVENTÉES : « Musterstrecke Q », personnes « Muster ».
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const S = await import("../../../lib/storage.js");
S.setDemo(true);
const { dokumentAblage } = await import("../../../lib/dokument/ablage.js");
const { neuesDokument, offenePflicht, uebergangPruefen, Z_ENTWURF, Z_ZU_ERGAENZEN, Z_GESENDET } = await import("../../../lib/dokument/objekt.js");
const Q = await import("../../../lib/dokument/quittung.js");
const { lnwVorbereiten } = await import("../../../lib/lnw.js");
const { kundeEntscheidung } = await import("../../../lib/kunden.js");
const { default: LnwVorbereitung } = await import("../components/LnwVorbereitung.jsx");
const { PFLICHT_TEXT } = await import("../pflichtHilfe.js");

const FA = { feld: "material_fa_material.meter", label: "Material FA — material.meter", pflicht: true, grund: "Für die feste Absperrung fehlen die auf der Schicht erfassten Meter" };
const SAP = { feld: "sap", label: "SAP", pflicht: false, grund: "frei" };
const dok = (liste = [FA, FA, SAP]) => neuesDokument({ id: "dok-q", vorlage: "LNW-FWD", baustelle: "k-q", zeitraum: { von: "2026-10-20", bis: "2026-10-22" }, felder: {}, tabellen: {}, zuErgaenzen: liste, jetzt: "2026-10-26T10:00:00.000Z" });

describe("Q ① · les règles, pures", () => {
  it("sans motif, rien n'est quittancé", () => {
    expect(Q.pflichtQuittieren(dok(), { ...FA, motiv: "  " }).refus.code).toBe("motiv_fehlt");
  });

  it("avec motif : toutes les occurrences du point, le Verlauf (qui, quand, point, motif), et l'état suit", () => {
    const d = dok();
    expect(d.zustand).toBe(Z_ZU_ERGAENZEN);
    const r = Q.pflichtQuittieren(d, { feld: FA.feld, label: FA.label, motiv: "Meter von Hand eingetragen (120 m laut Sakra)", von: "LN Muster", am: "2026-10-26T11:00:00.000Z" });
    expect(r.refus).toBeUndefined();
    const q = Q.quittiertePflicht(r.dokument);
    expect(q).toHaveLength(2);
    expect(q[0].quittung).toEqual({ von: "LN Muster", am: "2026-10-26T11:00:00.000Z", motiv: "Meter von Hand eingetragen (120 m laut Sakra)" });
    const s = r.dokument.verlauf[r.dokument.verlauf.length - 1];
    expect(s).toMatchObject({ von: Z_ZU_ERGAENZEN, nach: Z_ENTWURF, wer: "LN Muster", am: "2026-10-26T11:00:00.000Z" });
    expect(s.grund).toContain("Material FA — material.meter");
    expect(s.grund).toContain("120 m laut Sakra");
    expect(offenePflicht(r.dokument)).toEqual([]);
    // et l'envoi au Sakra n'est plus fermé par ce point
    expect(uebergangPruefen(Z_ZU_ERGAENZEN, Z_GESENDET, d)).not.toBe(null);
    expect(uebergangPruefen(r.dokument.zustand, Z_GESENDET, r.dokument)).toBe(null);
  });

  it("réversible : la reprise rouvre le point, s'écrit au Verlauf, et l'état revient à « zu ergänzen »", () => {
    const a = Q.pflichtQuittieren(dok(), { ...FA, motiv: "von Hand", von: "LN Muster" }).dokument;
    const b = Q.quittungZuruecknehmen(a, { feld: FA.feld, label: FA.label, von: "LN Chef", grund: "Meter falsch" });
    expect(b.refus).toBeUndefined();
    expect(Q.quittiertePflicht(b.dokument)).toEqual([]);
    expect(offenePflicht(b.dokument)).toHaveLength(2);
    expect(b.dokument.zustand).toBe(Z_ZU_ERGAENZEN);
    expect(b.dokument.verlauf.at(-1).grund).toContain(Q.QUITTUNG_TEXT.verlaufZurueck);
    expect(b.dokument.verlauf.at(-1).wer).toBe("LN Chef");
  });

  it("on ne quittance ni un point absent, ni un point facultatif, ni une pièce déjà envoyée", () => {
    expect(Q.pflichtQuittieren(dok(), { feld: "x", label: "X", motiv: "m" }).refus.code).toBe("kein_punkt");
    expect(Q.pflichtQuittieren(dok(), { feld: SAP.feld, label: SAP.label, motiv: "m" }).refus.code).toBe("kein_punkt");
    expect(Q.pflichtQuittieren({ ...dok(), zustand: Z_GESENDET }, { ...FA, motiv: "m" }).refus.code).toBe("zustand");
  });

  it("la recomposition du plan reprend la quittance sur l'entrée identique, et seulement là", () => {
    const a = Q.pflichtQuittieren(dok(), { ...FA, motiv: "von Hand", von: "LN Muster" }).dokument;
    const neu = Q.quittungenUebernehmen(a.zuErgaenzen, [FA, { ...FA, feld: "funktion_160", label: "Funktionscode 160" }]);
    expect(neu[0].quittung.motiv).toBe("von Hand");
    expect(neu[1].quittung).toBeUndefined();
  });
});

describe("Q ② · la porte, et le planFolger qui repasse", () => {
  it("quittungSpeichern range par `speichern` ; une recomposition du plan rend « unveraendert » et la quittance reste", async () => {
    const e = { vorlage: "LNW-FWD", baustelle: "k-q2", baustellen: ["k-q2"], zeitraum: { von: "2026-10-20", bis: "2026-10-22" }, felder: {}, tabellen: {}, zuErgaenzen: [FA, SAP] };
    const a = await dokumentAblage.nachfuehren({ ...e, von: "LN Muster" });
    expect(a.art).toBe("angelegt");
    const r = await Q.quittungSpeichern(dokumentAblage, a.dokument, { feld: FA.feld, label: FA.label, motiv: "Meter von Hand", von: "LN Muster" });
    expect(r.refus).toBeUndefined();
    const nachher = (await dokumentAblage.liste()).find((d) => d.id === a.dokument.id);
    expect(Q.quittiertePflicht(nachher)).toHaveLength(1);
    expect(nachher.zustand).toBe(Z_ENTWURF);
    // le plan n'a pas changé : le planFolger (ou « aktualisieren ») ne recrée rien, ne rouvre rien
    const b = await dokumentAblage.nachfuehren({ ...e, von: "Disposition" });
    expect(b.art).toBe("unveraendert");
    expect(Q.quittiertePflicht(b.dokument)).toHaveLength(1);
  });
});

describe("Q ③ · l'écran", () => {
  const SD = { mitarbeiter: [{ id: "m1", name: "Zora Muster" }] };
  const EIN = [{ id: "EQ-0", name: "Zora Muster", funktion: "150 SA", zweitfunktion: "", status: "", weekTag: "19.10-25.10.26", block: 0, tag: 0, sid: "sq-0", datum: "2026-10-20", von: "07:00", bis: "15:00", uhrzeit: "07:00-15:00", baustelle: "Musterstrecke Q", kunde: "FWD", anr: "A-Q" }];
  const MAT = [{ artikel: "fa", menge: 1, von: "2026-10-20", bis: "2026-10-20", modus: "aufenthalt" }];
  const KOPF = { baustelle: "Musterstrecke Q", anr: "A-Q" };
  const v = lnwVorbereiten({ kunde: kundeEntscheidung(SD, "FWD").kunde, einsaetze: EIN, kopf: KOPF, material: MAT, baustelleKey: "k-q3" }).vorbereitungen[0];
  const pflichtFA = (v.entwurf.zuErgaenzen || []).filter((z) => z.pflicht && /meter/.test(z.feld));
  const props = (dokumente) => ({ stammdaten: SD, kundeName: "FWD", kopf: KOPF, einsaetze: EIN, material: MAT, baustelleKey: "k-q3",
    dokumente, darfSchreiben: true, sakra: "Zora Muster", onEntwurfAnlegen: () => null, onSenden: () => null, onOeffnen: () => {}, onQuittieren: () => null });

  it("le banc a bien un point FA obligatoire", () => { expect(pflichtFA.length).toBeGreaterThan(0); });

  it("point ouvert dans la pièce : « Als erledigt quittieren » est offert, l'envoi reste fermé", () => {
    const d = { ...neuesDokument({ id: "dq", ...v.entwurf, jetzt: "2026-10-26T10:00:00.000Z" }), baustelle: "k-q3" };
    const html = renderToStaticMarkup(createElement(LnwVorbereitung, props([d])));
    expect(html).toContain('data-testid="lnwv-quittieren"');
    expect(html).not.toContain('data-testid="lnwv-senden-');
  });

  it("point quittancé : visible avec qui/quand/motif, « Quelle noch korrigieren », réversible — et l'envoi est offert", () => {
    const basis = { ...neuesDokument({ id: "dq2", ...v.entwurf, jetzt: "2026-10-26T10:00:00.000Z" }), baustelle: "k-q3" };
    let d = basis;
    for (const o of offenePflicht(basis)) {
      const r = Q.pflichtQuittieren(d, { feld: o.feld, label: o.label, motiv: "von Hand korrigiert", von: "LN Muster", am: "2026-10-26T11:00:00.000Z" });
      if (!r.refus) d = r.dokument;
    }
    expect(offenePflicht(d)).toEqual([]);
    const html = renderToStaticMarkup(createElement(LnwVorbereitung, props([d])));
    expect(html).toContain('data-testid="lnwv-quittiert"');
    expect(html).toContain("LN Muster");
    expect(html).toContain("von Hand korrigiert");
    expect(html).toContain(PFLICHT_TEXT.quelleNoch);
    expect(html).toContain('data-testid="lnwv-quittung-zurueck"');
    expect(html).toContain('data-testid="lnwv-senden-');
    expect(html).not.toMatch(/wchip red[^<]*>Pflichtangaben offen/);
  });
});

// 27.10.2026 — Inhaber, après la capture du téléphone en mode sombre : « oui
// corrige les deux défauts ». ① les lignes grises (« Quittiert von … »,
// « Quelle noch korrigieren ») gardaient C.slate sur le fond sombre ; ② le
// point quittancé portait le liseré ROUGE des points ouverts.
import { readFileSync } from "node:fs";
describe("W2 · quittance lisible en mode sombre", () => {
  const CSS = readFileSync(new URL("../../../styles.js", import.meta.url), "utf8");
  const JSX = readFileSync(new URL("../components/PflichtOffen.jsx", import.meta.url), "utf8");
  it("① en sombre, les lignes d'un point lisent la couleur muette du thème", () => {
    expect(CSS).toContain("[data-theme=dark] .lnwv-offen li span{color:var(--tx-muted)}");
  });
  it("② la liste des quittancés a son propre liseré, vert, dans les deux thèmes", () => {
    expect(JSX).toContain('<ul className="lnwv-offen pflicht-ok">');
    // le jeton du thème : vert foncé en clair, #8FD19E en sombre — aucune couleur en dur (charte 4B)
    expect(CSS).toContain(".lnwv-offen.pflicht-ok li{border-left-color:var(--green)}");
  });
});
