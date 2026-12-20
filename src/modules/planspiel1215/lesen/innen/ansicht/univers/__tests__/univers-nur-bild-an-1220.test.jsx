// P-INNEN-NUR-BILD · 20.12.2026 (ordres n°95 et n°96) — banc de la clé fix:planspiel_innen_nur_bild_1220 AN (avec univers AN).
// L'intérieur s'ouvre TOUJOURS dessiné : ni onglets ni Liste ; quartier (nom, sol) et « +n weitere » → panneau dessiné paginé ; maison
// → fiche = la carte de la Liste à l'octet ; domaine sans dessin ou modèle illisible → sa page d'hier. Projekte : dessiné seulement clés
// projekte ET univers AN. Lecteurs réels, données inventées neutres (_nurBildFaelle.js) : aucun nom, aucune paie.
import React from "react";
import { afterEach, describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../../../lib/schalterKarte.js";
import InnenAnsicht from "../../InnenAnsicht.jsx";
import AblaufAnsicht from "../../AblaufAnsicht.jsx";
import { ansichtFuer } from "../../../../../host/innenAnsichten.js";
import { UNIVERS_SCHALTER, UNIVERS_DOMAENEN, NUR_BILD_SCHALTER, PROJEKTE_SCHALTER, nurBildAn, universFuer } from "../universSchalter.js";
import { universModell, BILD_QUELLEN, PROJEKTE_BILD_QUELLEN, OBJEKTE_NG, KEINE_EINTRAEGE } from "../universModell.js";
import { quartiere } from "../UniversBild.jsx";
import { UniversSeite } from "../UniversAnsicht.jsx";
import { Karte } from "../karte.jsx";
import { QUARTIER_SEITE, QuartierPanel, quartierVoll, seiten, nurBildSchritt } from "../nurBild.jsx";
import { ALLE, PROJEKTE, SIGNALE_VIELE } from "./_nurBildFaelle.js";

afterEach(() => schalterLeserSetzen(null));
const karte = (m) => schalterLeserSetzen(() => m);
const AN = { [UNIVERS_SCHALTER]: "an", [NUR_BILD_SCHALTER]: "an" };
const props = (innen, titel) => ({ innen, pfad: [{ titel: "Stadt", ziel: "stadt" }, { titel }], onZiel: () => {}, onZurueck: () => {}, nacht: true, thema: "dunkel", aktionen: null });
const html = (C, p) => renderToStaticMarkup(<C {...p} />);
const svg = (s, cls) => { const i = s.indexOf(`class="${cls}"`); return i < 0 ? "" : s.slice(i, s.indexOf("</svg>", i)); };
const ent = (t) => t.replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const labels = (t) => [...t.matchAll(/<g role="button" tabindex="0" aria-label="([^"]*)"/g)].map((m) => ent(m[1]));
const z = (n) => n.toLocaleString("de-DE");
const hausLabel = (art, x) => (art === "ablauf" ? `Ablauf: ${x.titel} · ${z(x.laufend)} laufend` : art === "signal" ? `Signal: ${x.titel} · ${z(x.anzahl)}` : `${x.titel} · ${x.zustandText}`);
const erwarteteLabels = (M) => quartiere(M).flatMap((q) => [
  ...q.haeuser.map((x) => hausLabel(q.art, x)),
  `Quartier öffnen: ${q.titel} · ${z(q.anzahl)}`,
  ...(q.mehr > 0 ? [`${q.titel}: ${z(q.mehr)} weitere im Bild zeigen`] : []),
]).sort();

describe("les clés", () => {
  it("nur Bild : AN seulement si univers ET nur_bild disent « an »", () => {
    const faelle = [[{}, false], [{ [NUR_BILD_SCHALTER]: "an" }, false], [{ [UNIVERS_SCHALTER]: "an" }, false], [{ [UNIVERS_SCHALTER]: "an", [NUR_BILD_SCHALTER]: "aus" }, false],
      [{ [UNIVERS_SCHALTER]: "an", [NUR_BILD_SCHALTER]: true }, false], [AN, true]];
    expect(faelle.map(([m]) => { karte(m); return nurBildAn(); })).toEqual(faelle.map(([, w]) => w));
    schalterLeserSetzen(() => { throw new Error("x"); }); expect(nurBildAn()).toBe(false);
    expect(NUR_BILD_SCHALTER).toBe("fix:planspiel_innen_nur_bild_1220");
  });
  it("Projekte : dessiné seulement planspiel:innen_projekte_1218 ET univers AN ; jamais dans la table des 17", () => {
    expect(PROJEKTE_SCHALTER).toBe("planspiel:innen_projekte_1218");
    const faelle = [[{}, false], [{ [PROJEKTE_SCHALTER]: "an" }, false], [{ [UNIVERS_SCHALTER]: "an" }, false], [AN, false],
      [{ [UNIVERS_SCHALTER]: "an", [PROJEKTE_SCHALTER]: "aus" }, false], [{ [UNIVERS_SCHALTER]: "an", [PROJEKTE_SCHALTER]: "an" }, true]];
    expect(faelle.map(([m]) => { karte(m); return universFuer("projekte"); })).toEqual(faelle.map(([, w]) => w));
    expect(UNIVERS_DOMAENEN.includes("projekte")).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(BILD_QUELLEN, "projekte")).toBe(false);
    expect(PROJEKTE_BILD_QUELLEN).toEqual(["projekte", "nachtraege"]);
  });
  it("le pas d'un clic : quartier et « +n » (art liste d'hier) → panneau ; maison → fiche", () => {
    expect(nurBildSchritt({ art: "quartier", schluessel: "signale", seite: 2 })).toEqual({ wahl: null, quartier: { schluessel: "signale", seite: 2 } });
    expect(nurBildSchritt({ art: "liste", schluessel: "objekte:x" })).toEqual({ wahl: null, quartier: { schluessel: "objekte:x", seite: 0 } });
    const w = { art: "objekt", item: { o: {} } };
    expect(nurBildSchritt(w)).toEqual({ wahl: w, quartier: undefined });
    expect(nurBildSchritt(null)).toEqual({ wahl: null, quartier: undefined });
  });
});

for (const F of ALLE) {
  describe(`${F.titel} : nur Bild`, () => {
    const I = F.lesen(F.voll());
    it("ni onglets ni Liste ; le dessin ; quartiers et « +n » cliquables ; maisons = objets lus", async () => {
      karte(AN);
      const A = await ansichtFuer(F.domaene);
      expect(A.liste).toBe(F.Ansicht || InnenAnsicht);
      const s = html(A, props(I, F.titel));
      expect(s.startsWith('<div class="pu-huelle" data-nur-bild="">')).toBe(true);
      for (const nie of ['role="tablist"', 'class="pu-reiter"', ">Liste</button>", "In der Liste", "data-reiter="]) expect(s.includes(nie)).toBe(false);
      const M = universModell(I, { domaene: F.domaene });
      expect(labels(svg(s, "pu-breit")).sort()).toEqual(erwarteteLabels(M));
      expect(labels(svg(s, "pu-schmal")).sort()).toEqual(erwarteteLabels(M));
      expect(s).toContain('<nav class="pi-leiste" aria-label="Pfad">');   // le fil « Stadt › … » d'hier
    });
  });
}

describe("le panneau d'un quartier (Signale : 117 Signalarten lues, « +105 weitere »)", () => {
  const I = SIGNALE_VIELE.lesen(SIGNALE_VIELE.voll());
  const M = universModell(I, { domaene: "signale", alle: true });
  const q = quartierVoll(M, "objekte:signaltyp");
  it("le quartier entier, dans l'ordre de lecture ; aucune maison inventée", () => {
    expect(q.haeuser.length).toBe(117);
    expect(q.haeuser.map((x) => x.o)).toEqual(I.objekte.filter((o) => o.art === "signaltyp"));
    expect(seiten(117, 0)).toEqual({ zahl: 5, seite: 0 });
    expect(seiten(117, 99)).toEqual({ zahl: 5, seite: 4 });
    expect(seiten(117, -3)).toEqual({ zahl: 5, seite: 0 });
    expect(QUARTIER_SEITE).toBe(24);
  });
  it("chaque page : ses maisons (24, la dernière 21), les mots de page, les flèches bornées", () => {
    for (let p = 0; p < 5; p++) {
      const s = renderToStaticMarkup(<QuartierPanel modell={M} schluessel="objekte:signaltyp" seite={p} onWahl={() => {}} onSeite={() => {}} onZu={() => {}} />);
      const stueck = q.haeuser.slice(p * 24, p * 24 + 24);
      expect(labels(s).sort()).toEqual(stueck.map((x) => hausLabel("objekt", x)).sort());
      expect(s).toContain(`<span>Seite ${p + 1} von 5</span>`);
      expect(s).toContain(`Signalarten · ${p * 24 + 1}–${p * 24 + stueck.length} von 117`.replace("Signalarten", q.titel));
      expect(s.includes('disabled="" aria-disabled="true"><span aria-hidden="true">‹</span> Vorherige')).toBe(p === 0);
      expect(s.includes('disabled="" aria-disabled="true">Nächste')).toBe(p === 4);
      expect(s).toContain("Alle Quartiere</button>");
    }
  });
  it("dans l'enveloppe : le panneau remplace le dessin entier, le fil reste ; une page seule : sans flèches", () => {
    const s = renderToStaticMarkup(<UniversSeite modell={M} innen={I} {...props(I, "Signale")} nurBild quartier={{ schluessel: "objekte:signaltyp", seite: 1 }} onWahl={() => {}} />);
    expect(s).toContain('data-quartier-panel="objekte:signaltyp" data-seite="1"');
    expect(s.includes('class="pu-breit"')).toBe(false);
    expect(s).toContain('<nav class="pi-leiste" aria-label="Pfad">');
    const t = renderToStaticMarkup(<QuartierPanel modell={M} schluessel="objekte:meldung" seite={0} />);
    expect(labels(t).length).toBe(quartierVoll(M, "objekte:meldung").haeuser.length);
    expect(t.includes("Seiten")).toBe(false);
    // quartier inconnu (relecture d'un autre intérieur) : le dessin entier, jamais un écran vide
    const u = renderToStaticMarkup(<UniversSeite modell={M} innen={I} {...props(I, "Signale")} nurBild quartier={{ schluessel: "objekte:gibtsnicht", seite: 0 }} onWahl={() => {}} />);
    expect(u).toContain('class="pu-breit"');
  });
  it("Abläufe et Signale actifs : leur quartier s'ouvre aussi en panneau", () => {
    const qs = quartiere(M).map((x) => x.schluessel);
    for (const k of qs) expect(quartierVoll(M, k)).not.toBe(null);
    expect(quartierVoll(M, "signale").haeuser).toEqual(M.signaleAlle);
    expect(quartierVoll(M, "ablaeufe").haeuser).toEqual(M.ablaeufeAlle);
  });
});

describe("la fiche d'une maison : la carte de la Liste, à l'octet, sans « In der Liste zeigen »", () => {
  for (const F of ALLE) {
    it(F.titel, () => {
      const I = F.lesen(F.voll());
      const M = universModell(I, { domaene: F.domaene, alle: true });
      const item = M.gruppen[0].objekte[0];
      const links = (Array.isArray(I.links) ? I.links : []).filter((l) => l && l.von === item.o.id);
      const ref = renderToStaticMarkup(<Karte innen={I} o={item.o} onZiel={() => {}} links={links} treffer={false} />);
      const s = renderToStaticMarkup(<UniversSeite modell={M} {...props(I, F.titel)} nurBild wahl={{ art: "objekt", item }} onWahl={() => {}} ficheZu={() => {}} />);
      expect(s).toContain(`<div class="pu-fiche" role="region" aria-label="Ausgewählt"><div class="pu-fiche-kopf"><h2>Ausgewählt</h2><button type="button" class="pi-knopf">Schließen</button></div>${ref}</div>`);
      expect(s.includes("In der Liste")).toBe(false);
    });
  }
  it("signal et Ablauf : sans bouton vers la Liste ; « Ablauf öffnen » reste", () => {
    const I = SIGNALE_VIELE.lesen(SIGNALE_VIELE.voll());
    const M = universModell(I, { domaene: "signale", alle: true });
    const sig = renderToStaticMarkup(<UniversSeite modell={M} {...props(I, "Signale")} nurBild wahl={{ art: "signal", item: M.signale[0] }} onWahl={() => {}} />);
    expect(sig).toContain(`<h3>${M.signale[0].titel}</h3><p>${z(M.signale[0].anzahl)} gemeldet</p></div>`);
    const ab = renderToStaticMarkup(<UniversSeite modell={M} {...props(I, "Signale")} nurBild ablaufZiel={(id) => `ablauf:${id}`} wahl={{ art: "ablauf", item: M.ablaeufe[0] }} onWahl={() => {}} />);
    expect(ab).toContain('data-art="ablauf">Ablauf öffnen<span aria-hidden="true"> ↗</span></button></div>');
    for (const t of [sig, ab]) expect(t.includes("In der Liste")).toBe(false);
  });
});

describe("jamais d'écran vide", () => {
  it("domaine sans dessin (Ablauf, Projekte clé AUS) : sa vue d'hier, elle-même", async () => {
    karte(AN);
    expect(await ansichtFuer("ablauf")).toBe(AblaufAnsicht);
    expect(await ansichtFuer("projekte")).toBe(InnenAnsicht);
  });
  it("modèle illisible (refus) : la vue d'hier seule, même HTML", async () => {
    karte(AN);
    const A = await ansichtFuer("kraftstoff");
    const I = { domaene: "kraftstoff", titel: "Kraftstoff", verweigert: true };
    expect(html(A, props(I, "Kraftstoff"))).toBe(html(InnenAnsicht, props(I, "Kraftstoff")));
  });
});

describe("Projekte dessiné (clés projekte ET univers AN ; en prod la clé projekte reste AUS)", () => {
  const I = PROJEKTE.lesen(PROJEKTE.voll());
  it("maisons = objets lus par lesen/innen/projekte.js, un pour un ; nur Bild AN : sans onglets", async () => {
    karte({ ...AN, [PROJEKTE_SCHALTER]: "an" });
    const A = await ansichtFuer("projekte");
    expect(A.liste).toBe(InnenAnsicht);
    const M = universModell(I, { domaene: "projekte" });
    expect(M.gruppen.flatMap((g) => g.objekte.map((x) => x.o))).toEqual(["nachtrag", "projekt"].flatMap((a) => I.objekte.filter((o) => o.art === a)));
    const s = html(A, props(I, "Projekte"));
    expect(labels(svg(s, "pu-breit")).sort()).toEqual(erwarteteLabels(M));
    expect(s.includes('role="tablist"')).toBe(false);
  });
  it("univers AN, nur Bild AUS, projekte AN : le Bild avec ses onglets d'hier", async () => {
    karte({ [UNIVERS_SCHALTER]: "an", [PROJEKTE_SCHALTER]: "an" });
    const s = html(await ansichtFuer("projekte"), props(I, "Projekte"));
    expect(s).toContain('role="tablist"');
  });
  it("vide : source lue → « Keine Einträge. » ; source non lue → « Objekte: nicht gelesen. »", () => {
    const leer = PROJEKTE.lesen({ ...PROJEKTE.voll(), projekte: [], nachtraege: [] });
    expect(universModell(leer, { domaene: "projekte" }).leer).toBe(KEINE_EINTRAEGE);
    const ng = PROJEKTE.lesen({ weeks: [], baustellen: [], signale: [] });
    expect(universModell(ng, { domaene: "projekte" }).leer).toBe(OBJEKTE_NG);
  });
});
