// ============================================================
//  Lot 5 (n°105, compte 3) — banc de concept:v2_variante_neu_1220 (concept 13.6 : après reprise, la variante d'origine est gardée et
//  une variante recalculée dit les postes touchés). Moteur : zeit/zeitachse.js#varianteNeuBerechnen, appelé par
//  anschluss/neuberechnen.js#varianteNachReprise ; carte de l'écran Zeit : ansicht/zeitluecken1220/variante.js + Variante.jsx.
//  EMPILÉ sur le lot 4 (fix:v2_antwort_woche_1220).
//   ① clé AUS (absente, « aus », « AN », « true ») : l'écran Zeit (v2ZeitDazu) est identique À L'OCTET (toEqual) à la capture de la prod
//      af681c95c5 faite AVANT le lot (fixtures/variante-neu-1220.vorher.json), monde echt et fiktiv ;
//   ② clé AN : première lecture → « Ursprüngliche Variante » ; nouvelle version déposée → l'originale reste, la recalculée dit les
//      postes touchés (comptes) ; même version → rien de recalculé ;
//   ③ aucun nom, aucun id, aucun lieu à l'écran ; dates TT.MM.JJJJ ; sans droit plan : « kein Zugriff » ;
//   ④ moteur : varianteNachReprise appelle varianteNeuBerechnen (comptes justes : geändert, entfallen, neu).
//  Données INVENTÉES (anschluss/__tests__/_echtWelt.js). Aucune paie.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { createElement as h, Fragment } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, it, expect, afterEach, vi } from "vitest";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { appStandMelden, _appStandLeeren } from "../../anschluss/appStand.js";
import { v2ZeitDazu } from "../../ansicht/zeit/V2ZeitBand.jsx";
import { echtStand, echtWoche } from "../../anschluss/__tests__/_echtWelt.js";
import { alsProfil } from "../../anschluss/__tests__/_rechte.js";

const KEY = "concept:v2_variante_neu_1220";
const ECHT = "concept:v2_echte_daten_1217";
const ZEIT = { "concept:v2_ecran_zeit_1219": "an", "concept:v2_zeit_genau_1219": "an" };
const JETZT = new Date("2026-12-15T11:00:00Z");   // 15.12.2026 12:00 Berlin
const T1 = Math.floor(Date.UTC(2026, 11, 15, 7, 30) / 60000), T2 = T1 + 90;   // dépôts 08:30 et 10:00 Berlin
const EL = h("div", { "data-host": "" }, "Wochenplan");
const FIX = path.resolve(__dirname, "fixtures/variante-neu-1220.vorher.json");
const html = (x) => renderToStaticMarkup(h(Fragment, null, x));
afterEach(() => { schalterLeserSetzen(null); _appStandLeeren(); vi.useRealTimers(); });

/** Une semaine modifiée : Nord lundi, SAKRA e02 → e03 ; Ost mercredi supprimé ; un Kasten neu le samedi. */
function woche2() {
  const w = echtWoche();
  w.blocks[0].pers[1].perDay[0] = { ...w.blocks[0].pers[1].perDay[0], gemeldet: "MA-03", maId: "e03" };
  w.blocks[2].titles = Array(7).fill("");
  w.blocks.push({ titles: ["", "", "", "", "", "Neu", ""], days: Array.from({ length: 7 }, (_, i) => (i === 5 ? { uhrzeit: "06:00-14:00" } : {})), pers: [] });
  return w;
}
function zeigen(karte, { stand = echtStand(), um = T1, profil = "chefin" } = {}) {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT);
  alsProfil(profil);
  schalterLeserSetzen(() => karte);
  appStandMelden(stand, { an: () => true, jetzt: () => um });
  return html(v2ZeitDazu(EL));
}

describe("① clé AUS : l'écran Zeit d'hier, à l'octet", () => {
  it("capture de la prod af681c95c5 (echt et fiktiv × 4 valeurs de clé)", async () => {
    const out = {};
    for (const welt of ["echt", "fiktiv"]) for (const v of [undefined, "aus", "AN", "true"]) {
      _appStandLeeren();
      const k = { ...ZEIT, ...(welt === "echt" ? { [ECHT]: "an" } : {}), ...(v === undefined ? {} : { [KEY]: v }) };
      out[`${welt}/${v}`] = zeigen(k);
    }
    if (process.env.VARIANTE_CAPTURE) { fs.writeFileSync(process.env.VARIANTE_CAPTURE, JSON.stringify(out, null, 1)); return; }
    expect(out).toEqual(JSON.parse(fs.readFileSync(FIX, "utf8")));
  });
});

describe("② clé AN : l'originale reste, la recalculée dit les postes touchés", () => {
  it("première lecture, puis nouvelle version déposée, puis même version", async () => {
    const { _varianteLeeren, varianteMerken, varianteModell } = await import("../../ansicht/zeitluecken1220/variante.js");
    _varianteLeeren();
    const AN = { ...ZEIT, [ECHT]: "an", [KEY]: "an" };
    const a = zeigen(AN);
    expect(a).toContain('data-v2-variante=""');
    expect(a).toContain("Ursprüngliche Variante · Woche ab 14.12.2026 · Stand 15.12.2026 08:30 · 5 Posten");
    // l'effet de l'hôte (non joué au rendu serveur) : la variante d'origine est notée
    const m1 = varianteModell({ stand: echtStand(), L: { darf: { plan: true } }, zeiten: { weeks: T1 }, heute: "2026-12-15" });
    expect(m1.merken).toBe(true);
    varianteMerken(m1.von, m1.aktuell);
    const st2 = echtStand(); st2.weeks = [woche2()]; st2.week = st2.weeks[0];
    const b = zeigen(AN, { stand: st2, um: T2 });
    if (process.env.VARIANTE_BILD) { fs.writeFileSync(`${process.env.VARIANTE_BILD}/an.html`, b); _appStandLeeren(); fs.writeFileSync(`${process.env.VARIANTE_BILD}/aus.html`, zeigen({ ...ZEIT, [ECHT]: "an" }, { stand: st2, um: T2 })); }
    expect(b).toContain('data-neu-berechnet="ja"');
    expect(b).toContain("Ursprüngliche Variante (bleibt erhalten) · Woche ab 14.12.2026 · Stand 15.12.2026 08:30 · 5 Posten");
    expect(b).toContain("Neu berechnete Variante · Stand 15.12.2026 10:00 · 5 Posten");
    expect(b).toContain("Betroffene Posten: 3 (1 geändert, 1 entfallen, 1 neu)");
    _appStandLeeren();
    const c = zeigen(AN, { stand: echtStand(), um: T2 });
    expect(c).toContain("Seit dieser Lesung keine neue Version des Wochenplans");
    expect(c).toContain('data-neu-berechnet="nein"');
  });
});

describe("③ ni nom, ni id, ni lieu ; droits", () => {
  it("le texte de la carte ne porte aucun nom, id, Baustelle ; sans droit plan : kein Zugriff", async () => {
    const { _varianteLeeren, varianteMerken, varianteModell } = await import("../../ansicht/zeitluecken1220/variante.js");
    _varianteLeeren();
    const m1 = varianteModell({ stand: echtStand(), L: { darf: { plan: true } }, zeiten: { weeks: T1 }, heute: "2026-12-15" });
    varianteMerken(m1.von, m1.aktuell);
    const st2 = echtStand(); st2.weeks = [woche2()]; st2.week = st2.weeks[0];
    const m2 = varianteModell({ stand: st2, L: { darf: { plan: true } }, zeiten: { weeks: T2 }, heute: "2026-12-15" });
    const t = m2.zeilen.join(" | ");
    for (const x of ["MA-0", "e0", "Nord", "Süd", "Ost", "West", "Neu |", "Person", "SIPO", "SAKRA"]) expect(t, x).not.toContain(x);
    expect(t).not.toMatch(/\d{4}-\d{2}-\d{2}/);
    expect(varianteModell({ stand: st2, L: { darf: { plan: false } }, zeiten: {} }).zeilen).toEqual(["Variante: kein Zugriff"]);
  });
});

describe("④ moteur", () => {
  it("varianteNachReprise appelle varianteNeuBerechnen : comptes, et rien quand la version est la même", async () => {
    const { postenAusWoche, varianteNachReprise } = await import("../../anschluss/neuberechnen.js");
    const p1 = postenAusWoche(echtWoche()), p2 = postenAusWoche(woche2());
    expect(p1.map((p) => p.id)).toEqual(["0-0", "0-1", "1-0", "2-2", "3-3"]);
    expect(p2.map((p) => p.id)).toEqual(["0-0", "0-1", "1-0", "3-3", "4-5"]);
    expect(varianteNachReprise({ version: "v1", posten: p1 }, { version: "v1", posten: p2 })).toEqual({ neuBerechnet: false });
    expect(varianteNachReprise({ version: "v1", zeitpunkt: 1, posten: p1 }, { version: "v2", zeitpunkt: 2, posten: p2 })).toEqual({
      neuBerechnet: true, original: { zeitpunkt: 1, posten: 5 }, neu: { zeitpunkt: 2, posten: 5 }, betroffen: 3, geaendert: 1, entfallen: 1, hinzu: 1 });
    expect(varianteNachReprise(null, { posten: [] })).toBe(null);
    expect(postenAusWoche(null)).toBe(null);
  });
});
