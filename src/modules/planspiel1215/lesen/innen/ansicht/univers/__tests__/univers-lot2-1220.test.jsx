// P-INNEN-UNIVERS-2 · 20.12.2026 — banc des 15 autres domaines dessinés (table _faelle2.js, lecteurs réels, données inventées neutres).
// Par domaine : AUS = la vue d'hier à l'octet ; AN : maisons = objets lus un pour un, rien d'inventé ; vide (source lue) → « Keine
// Einträge. » ; source non lue → « Objekte: nicht gelesen. » ; fiche = carte de la Liste à l'octet ; onglet Liste = rendu d'avant.
import React from "react";
import { afterEach, describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../../../lib/schalterKarte.js";
import InnenAnsicht from "../../InnenAnsicht.jsx";
import { ansichtFuer } from "../../../../../host/innenAnsichten.js";
import { UNIVERS_SCHALTER, UNIVERS_DOMAENEN, universFuer } from "../universSchalter.js";
import { universModell, zustandWort, OBJEKTE_NG, BILD_QUELLEN } from "../universModell.js";
import { universHuelle } from "../UniversAnsicht.jsx";
import { Karte } from "../karte.jsx";
import { FAELLE } from "./_faelle2.js";
import { PROFIL_INNEN } from "../../../profil/index.js";
import { PAIE_VIEWS } from "../../../../../../../lib/hotfixTexte1214.js";
import { lesenInnenProjekte } from "../../../projekte.js";
import { lesenInnenQm } from "../../../qm.js";

afterEach(() => schalterLeserSetzen(null));
const karte = (m) => schalterLeserSetzen(() => m);
const V = (F) => F.Ansicht || InnenAnsicht;   // la vue d'hier du domaine (spéciale pour Wochenplan et Profil)
const objekteVon = (I, d) => { const M = universModell(I, { domaene: d }); return M ? M.gruppen.flatMap((g) => g.objekte.map((x) => x.o)) : null; };
const props = (innen, titel) => ({ innen, pfad: [{ titel: "Stadt", ziel: "stadt" }, { titel }], onZiel: () => {}, onZurueck: () => {}, nacht: true, thema: "dunkel", aktionen: null });
const html = (C, p) => renderToStaticMarkup(<C {...p} />);
const svg = (s, cls) => { const i = s.indexOf(`class="${cls}"`); return i < 0 ? "" : s.slice(i, s.indexOf("</svg>", i)); };
const labels = (t) => [...t.matchAll(/<g role="button" tabindex="0" aria-label="([^"]*)"/g)].map((m) => m[1]);

describe("la table des domaines dessinés", () => {
  it("liste exacte des domaines et de leurs sources dessinées", () => {
    expect(UNIVERS_DOMAENEN).toEqual(["kraftstoff", "mitarbeiter", "baustelle", "fuhrpark", "material", "unterkunft", "fahrgemeinschaft", "antraege", "finanzen", "berichte", "qm", "verwaltung", "kommunikation", "signale", "zwilling", "wochenplan", "profil"]);
    expect(BILD_QUELLEN).toEqual({
      mitarbeiter: ["tankanfragen", "antraege"], baustelle: ["schichten", "unterkunft", "tagesberichte", "ln"],
      fuhrpark: ["uebersicht"], material: ["uebersicht"], unterkunft: ["unterkuenfte"], fahrgemeinschaft: ["fahrgemeinschaften", "vorschlaege", "probleme"], antraege: ["antraege"],
      finanzen: ["rechnreg"], berichte: ["tbStand", "weeks"], qm: ["nichtkonformitaeten", "auditmappen", "schulungen", "einweisungen", "unfaelle"],
      verwaltung: ["verwaltung", "mitarbeiter"], kommunikation: ["nachrichten", "faeden"], signale: ["karte", "meldungen"],
      zwilling: ["profilNamen"], wochenplan: ["weeks", "sperren"], profil: ["dossiers", "schirme"],
    });
    expect(FAELLE.map((f) => f.domaene)).toEqual(UNIVERS_DOMAENEN.slice(3));
  });
});

for (const F of FAELLE) {
  describe(`${F.titel} dessiné`, () => {
    const I = F.lesen(F.voll());
    it("le lecteur réel rend des objets (données de la forme prod)", () => {
      expect(objekteVon(I, F.domaene).length).toBeGreaterThan(2);
      expect(I.verweigert).not.toBe(true);
    });
    it("AUS (absente, « aus », autre, lecteur qui tombe) : InnenAnsicht elle-même, même HTML", async () => {
      karte({}); const ref = html(V(F), props(I, F.titel));
      for (const m of [{}, { [UNIVERS_SCHALTER]: "aus" }, { [UNIVERS_SCHALTER]: "ein" }, null]) {
        if (m === null) schalterLeserSetzen(() => { throw new Error("x"); }); else karte(m);
        const A = await ansichtFuer(F.domaene);
        expect(A).toBe(V(F));
        expect(html(A, props(I, F.titel))).toBe(ref);
      }
    });
    it("AN : maisons = objets lus, un pour un, rien d'inventé ; aucun montant dans le dessin", async () => {
      karte({ [UNIVERS_SCHALTER]: "an" });
      expect(universFuer(F.domaene)).toBe(true);
      const A = await ansichtFuer(F.domaene);
      expect(A.liste).toBe(V(F));
      const s = html(A, props(I, F.titel));
      const M = universModell(I, { domaene: F.domaene });
      const gezeigt = M.gruppen.flatMap((g) => g.objekte.map((x) => x.o));
      expect(gezeigt.length).toBe(M.gruppen.reduce((n, g) => n + Math.min(g.anzahl, 12), 0));   // 12 maisons au plus par sorte
      if (Array.isArray(I.objekte)) { for (const o of gezeigt) expect(I.objekte.includes(o)).toBe(true); expect(M.objekteZahl).toBe(I.objekte.length); }
      const erwartet = gezeigt.map((o) => `${o.titel} · ${zustandWort(o)}`).sort();
      const b = labels(svg(s, "pu-breit"));
      const mehr = M.gruppen.filter((g) => g.mehr > 0).map((g) => `${g.titel}: ${g.mehr} weitere in der Liste`).sort();
      expect(b.filter((l) => / weitere in der Liste$/.test(l)).sort()).toEqual(mehr);   // « +n weitere » : un bouton par sorte de plus de 12 (ouvre la Liste)
      expect(b.filter((l) => !/^(Signal|Ablauf): /.test(l) && !/ weitere in der Liste$/.test(l)).sort()).toEqual(erwartet);
      expect(labels(svg(s, "pu-schmal"))).toEqual(b);
      expect(svg(s, "pu-breit")).not.toMatch(/€/);
    });
    it("vide, source lue → « Keine Einträge. » au centre ; source non lue → « Objekte: nicht gelesen. » ; aucune maison", () => {
      if (!F.ungelesen) return;   // objets venus d'un catalogue (Signalarten, relevé du Zwilling) : jamais vides
      if (F.leer) {
      const L = F.lesen(F.leer());
      expect(objekteVon(L, F.domaene)).toEqual([]);
      const a = svg(html(universHuelle(V(F), F.domaene), props(L, F.titel)), "pu-breit");
      expect(a).toContain('role="status">Keine Einträge.</text>');
      expect(labels(a).filter((l) => !/^(Signal|Ablauf): /.test(l))).toEqual([]);
      }
      const U = F.lesen(F.ungelesen());
      expect(objekteVon(U, F.domaene)).toEqual([]);
      const u = svg(html(universHuelle(V(F), F.domaene), props(U, F.titel)), "pu-breit");
      expect(u).toContain(`role="status">${OBJEKTE_NG}</text>`);
      expect(u).not.toContain("Keine Einträge.");
    });
    it("fiche = la carte de la Liste à l'octet, pour chaque objet dessiné (vue générique ; Profil : pas de carte dans sa Liste)", () => {
      if (!Array.isArray(I.objekte)) return;
      karte({});
      const liste = html(InnenAnsicht, props(I, F.titel));
      const karten = [...liste.matchAll(/<article class="pi-karte"[\s\S]*?<\/article>/g)].map((m) => m[0]);
      const M = universModell(I, { domaene: F.domaene });
      for (const g of M.gruppen) {
        if (g.anzahl > 12) continue;   // au-delà de 12, la Liste montre des lignes, pas des cartes
        for (const x of g.objekte) {
          const k = renderToStaticMarkup(<Karte innen={I} o={x.o} onZiel={() => {}} links={(I.links || []).filter((l) => l.von === x.o.id)} treffer={false} />);
          expect(karten).toContain(k);
        }
      }
    });
    it("onglet Liste = le rendu d'avant, tel quel", () => {
      karte({}); const ref = html(V(F), props(I, F.titel));
      karte({ [UNIVERS_SCHALTER]: "an" });
      const s = html(universHuelle(V(F), F.domaene, { start: "liste" }), props(I, F.titel));
      expect(s.slice(s.indexOf("</div>", s.indexOf('class="pu-reiter"')) + 6)).toBe(`${ref}</div>`);
    });
  });
}

describe("Profil : le dessin ne lit ni la partie de paie ni « arbeit »", () => {
  it("un écran ou un profil de paie n'a pas de maison ; « arbeit » n'est jamais lu", () => {
    const I = PROFIL_INNEN.einsatzleiter({ dossiers: { ketten: [] }, schalter: {}, ansichtenVon: () => ["plan", ...PAIE_VIEWS] }, { kw: "2026-W51", heute: "2026-12-18", profil: "chefin" });
    const piege = { ...I, objekte: { ...I.objekte, austausch: [...(I.objekte.austausch || []), ...PAIE_VIEWS.map((v) => ({ mit: v, name: "X", gibt: 1, bekommt: 1, meldet: 1 }))],
      arbeit: [{ ketteId: "k", ablauf: "FALLE", schritt: "FALLE", frist: "2026-12-18" }] } };
    const M = universModell(piege, { domaene: "profil" });
    const ids = M.gruppen.flatMap((g) => g.objekte.map((x) => x.id));
    expect(ids).toContain("schirm:plan");
    for (const v of PAIE_VIEWS) { expect(ids).not.toContain(`schirm:${v}`); expect(ids).not.toContain(`austausch:${v}`); }
    expect(JSON.stringify(M.gruppen.map((g) => g.objekte.map((x) => x.o)))).not.toContain("FALLE");
  });
});

describe("Projekte reste OFF (règle du compte) : jamais dessiné, même clé AN", () => {
  it("projekte hors de la table ; ansichtFuer rend InnenAnsicht elle-même, même HTML que clé absente", async () => {
    const I = lesenInnenProjekte({ projekte: [{ id: "p1", titel: "Gleisbau Nord", anrs: ["A-100"], zeitraum: { von: "2026-10-01" } }], nachtraege: [], weeks: [], baustellen: [], signale: [] },
      { profil: "projektmanager", heute: "2026-12-18", rechte: ["projekte"] });
    karte({}); const ref = html(InnenAnsicht, props(I, "Projekte"));
    karte({ [UNIVERS_SCHALTER]: "an" });
    expect(UNIVERS_DOMAENEN.includes("projekte")).toBe(false);
    expect(universFuer("projekte")).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(BILD_QUELLEN, "projekte")).toBe(false);
    const A = await ansichtFuer("projekte");
    expect(A).toBe(InnenAnsicht);
    expect(html(A, props(I, "Projekte"))).toBe(ref);
    expect(FAELLE.some((f) => f.domaene === "projekte")).toBe(false);
  });
});

describe("QM · einweisungen : le dessin ne lit rien ; en prod la source n'est pas passée (elle ne se dérive que de la paie) → nicht gelesen", () => {
  it("sans la source einweisungen (cas prod), le reste lu et vide : « Objekte: nicht gelesen. », jamais « Keine Einträge »", () => {
    karte({ [UNIVERS_SCHALTER]: "an" });
    const I = lesenInnenQm({ nichtkonformitaeten: [], auditmappen: [], schulungen: [], unfaelle: [], baustellen: [], mitarbeiter: [], signale: [] }, { profil: "qm", heute: "2026-12-18", rechte: ["qmcockpit"] });
    expect(I.objekte).toEqual([]);
    expect(I.nichtGelesen.map((n) => n.id)).toContain("einweisungen");
    const s = svg(html(universHuelle(InnenAnsicht, "qm"), props(I, "QM")), "pu-breit");
    expect(s).toContain(`role="status">${OBJEKTE_NG}</text>`);
    expect(s).not.toContain("Keine Einträge.");
  });
});
