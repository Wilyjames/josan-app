// P-INNEN-UNIVERS-MA · 20.12.2026 (ordre n°92) — banc de la vue dessinée, domaine MITARBEITER (copié de univers-kraftstoff-1220).
// DONNÉES INVENTÉES ET NEUTRES, de la forme prod (le lecteur réel lesenInnenMitarbeiter les lit) : aucun nom réel, aucune donnée de paie.
import React from "react";
import { afterEach, describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../../../lib/schalterKarte.js";
import { lesenInnenMitarbeiter } from "../../../mitarbeiter.js";
import MitarbeiterAnsicht from "../../mitarbeiter.jsx";
import { Karte as ObjektKarte } from "../karte.jsx";   // ba2871f485e : InnenAnsicht.jsx intacte, la fiche = karte.jsx (copie conforme prouvée à l'octet)
import { ansichtFuer } from "../../../../../host/innenAnsichten.js";
import { UNIVERS_SCHALTER, UNIVERS_DOMAENEN, universAn, universFuer } from "../universSchalter.js";
import { universModell, zustandWort, OBJEKTE_NG } from "../universModell.js";
import UniversBild from "../UniversBild.jsx";
import { universHuelle, UniversSeite } from "../UniversAnsicht.jsx";

afterEach(() => schalterLeserSetzen(null));
const karte = (m) => schalterLeserSetzen(() => m);
const DOMAENE = "mitarbeiter";
const HEUTE = "2026-12-18";

// forme prod des sources (lesen/innen/mitarbeiter.js, en-tête) ; valeurs inventées, aucun nom réel
const quellen = (o = {}) => ({
  mitarbeiter: [{ id: "m1", name: "Testperson Eins" }, { id: "m2", name: "Testperson Zwei" }],
  schichten: [{ ma: "m1", datum: "2026-12-16", baustelle: "b1", baustelleName: "Teststelle" }],
  antraege: [
    { ma: "m1", art: "material", status: "offen", datum: "2026-12-15" },
    { ma: "m1", art: "schichttausch", status: "genehmigt", datum: "2026-12-17" },
    { ma: "m2", art: "kleidung", status: "offen", datum: "2026-12-16" },
  ],
  tankanfragen: [
    { ma: "m1", datum: "2026-12-16", status: "eingereicht" },
    { ma: "m2", datum: "2026-12-17", status: "angenommen" },
  ],
  tagesberichte: [], ln: [], unterkunft: [], fahrgemeinschaft: [], nachrichten: [], dossiers: { ketten: [] },
  ...o,
});
const lesen = (q = quellen(), opts = {}) => lesenInnenMitarbeiter(q, { profil: "chefin", heute: HEUTE, rechte: null, ...opts });
const PFAD = [{ titel: "Stadt", ziel: "stadt" }, { titel: "Mitarbeiter" }];
const props = (innen) => ({ innen, pfad: PFAD, onZiel: () => {}, onZurueck: () => {}, nacht: true, thema: "dunkel", aktionen: null });
const html = (C, p) => renderToStaticMarkup(<C {...p} />);
const breit = (s) => { const i = s.indexOf('class="pu-breit"'); return s.slice(i, s.indexOf("</svg>", i)); };
const labels = (svg) => [...svg.matchAll(/<g role="button" tabindex="0" aria-label="([^"]*)"/g)].map((m) => m[1]);

describe("AUS : la vue d'hier, à l'octet", () => {
  it("clé absente, « aus », autres valeurs, lecteur qui tombe : ansichtFuer rend la vue Mitarbeiter elle-même, même HTML", async () => {
    const I = lesen();
    karte({}); const ref = html(MitarbeiterAnsicht, props(I));
    for (const m of [{}, { [UNIVERS_SCHALTER]: "aus" }, { [UNIVERS_SCHALTER]: "ein" }, { [UNIVERS_SCHALTER]: true }, null]) {
      if (m === null) schalterLeserSetzen(() => { throw new Error("x"); }); else karte(m);
      expect(universAn()).toBe(false);
      const A = await ansichtFuer(DOMAENE);
      expect(A).toBe(MitarbeiterAnsicht);
      expect(html(A, props(I))).toBe(ref);
    }
  });
});

describe("AN : Mitarbeiter dessiné", () => {
  it("domaine dans la table ; ansichtFuer enveloppe la vue ; onglets Bild | Liste", async () => {
    karte({ [UNIVERS_SCHALTER]: "an" });
    expect(UNIVERS_DOMAENEN).toContain(DOMAENE);
    expect(universFuer(DOMAENE)).toBe(true);
    const A = await ansichtFuer(DOMAENE);
    expect(A).not.toBe(MitarbeiterAnsicht);
    expect(A.liste).toBe(MitarbeiterAnsicht);
    const s = html(A, props(lesen()));
    expect([...s.matchAll(/role="tab" aria-selected="(true|false)"[^>]*>([^<]*)</g)].map((m) => [m[2], m[1]])).toEqual([["Bild", "true"], ["Liste", "false"]]);
    expect(s).toContain('data-univers=""');
  });
  it("maisons = les faits LUS (Tankanfragen, Anträge), un pour un ; rien d'inventé, aucun nom, aucune source non lue dessinée", () => {
    const I = lesen();
    const s = html(universHuelle(MitarbeiterAnsicht, DOMAENE), props(I));
    const erwartet = [];
    for (const p of I.objekte) {
      for (const z of p.kraftstoff) erwartet.push(`Tankanfrage · ${z.datum.slice(8, 10)}.${z.datum.slice(5, 7)}.${z.datum.slice(0, 4)} · ${z.status}`);
      for (const z of p.antraege) erwartet.push(`${z.art} · ${z.datum.slice(8, 10)}.${z.datum.slice(5, 7)}.${z.datum.slice(0, 4)} · ${z.status}`);
    }
    const alle = labels(breit(s));
    expect(erwartet.length).toBe(5);
    expect(alle.slice().sort()).toEqual(erwartet.slice().sort());
    const i = s.indexOf('class="pu-schmal"'); expect(labels(s.slice(i, s.indexOf("</svg>", i)))).toEqual(alle);
    expect(s).not.toMatch(/Testperson/);
    expect(breit(s)).not.toMatch(/€|\d+,\d\d/);
  });
  it("un Mitarbeiter ne voit que lui-même : seules SES maisons", () => {
    const I = lesen(quellen(), { profil: "mitarbeiter", selbst: "m2" });
    const s = html(universHuelle(MitarbeiterAnsicht, DOMAENE), props(I));
    expect(labels(breit(s)).sort()).toEqual(["Arbeitskleidung · 16.12.2026 · offen", "Tankanfrage · 17.12.2026 · angenommen"].sort());
    const M = universModell(I, { domaene: DOMAENE });
    expect(M.objekteZahl).toBe(2);
    expect(JSON.stringify(M.gruppen.flatMap((g) => g.objekte.map((x) => x.o)))).not.toMatch(/2026-12-15|schichttausch/);
    expect(labels(breit(s)).some((l) => /15\.12\.2026|Schichttausch/.test(l))).toBe(false);
  });
  it("source « nicht gelesen » (tankanfragen, antraege absents) : aucune maison inventée ; vide + tout lu → « Keine Einträge. »", () => {
    const J = lesen(quellen({ tankanfragen: undefined, antraege: undefined }));
    const M = universModell(J, { domaene: DOMAENE });
    expect(M.objekteZahl).toBe(0);
    expect(M.leer).toBe(OBJEKTE_NG);
    const t = html(universHuelle(MitarbeiterAnsicht, DOMAENE), props(J));
    expect(breit(t)).toContain(`role="status">${OBJEKTE_NG}</text>`);
    expect(labels(breit(t))).toEqual([]);
    const K = lesen(quellen({ tankanfragen: [], antraege: [] }));
    const MK = universModell(K, { domaene: DOMAENE });
    expect(MK.leer).toBe("Keine Einträge.");
    const s = html(universHuelle(MitarbeiterAnsicht, DOMAENE), props(K));
    expect(breit(s)).toContain('role="status">Keine Einträge.</text>');
    expect(labels(breit(s))).toEqual([]);
  });
  it("clic → onWahl reçoit l'objet de l'adaptateur ; la fiche est une ObjektKarte, sans nom ni paie", () => {
    const I = lesen(); const M = universModell(I, { domaene: DOMAENE });
    const gewaehlt = []; const knoepfe = [];
    const lauf = (n) => {
      if (n == null || typeof n !== "object") return;
      if (Array.isArray(n)) { n.forEach(lauf); return; }
      if (typeof n.type === "function") { lauf(n.type(n.props)); return; }
      if (n.props && n.props.role === "button") knoepfe.push(n);
      if (n.props && n.props.className === "pu-schmal") return;
      lauf(n.props && n.props.children);
    };
    lauf(<UniversBild modell={M} onWahl={(w) => gewaehlt.push(w)} />);
    knoepfe.forEach((k) => k.props.onClick());
    expect(gewaehlt.filter((w) => w.art === "objekt").length).toBe(5);
    const item = M.gruppen.find((g) => g.art === "antrag").objekte[0];
    const s = renderToStaticMarkup(<UniversSeite modell={M} innen={I} pfad={PFAD} onZiel={() => {}} wahl={{ art: "objekt", item }} onWahl={() => {}} zurListe={() => {}} ficheZu={() => {}} />);
    expect(s).toContain(renderToStaticMarkup(<ObjektKarte innen={I} o={item.o} onZiel={() => {}} links={[]} treffer={false} />));
    expect(s).not.toMatch(/Testperson/);
    expect(zustandWort(item.o)).toBe("offen");
  });
  it("onglet Liste = le rendu d'avant, tel quel", () => {
    for (const I of [lesen(), lesen(quellen({ antraege: undefined }))]) {
      karte({}); const ref = html(MitarbeiterAnsicht, props(I));
      karte({ [UNIVERS_SCHALTER]: "an" });
      const s = html(universHuelle(MitarbeiterAnsicht, DOMAENE, { start: "liste" }), props(I));
      expect(s.endsWith(`${ref}</div>`)).toBe(true);
    }
  });
  it("refus (profil sans droit) : la vue d'hier seule, sans onglet", () => {
    const V = lesen(quellen(), { profil: "mitarbeiter" });   // sans « selbst » : refus
    expect(V.verweigert).toBe(true);
    expect(html(universHuelle(MitarbeiterAnsicht, DOMAENE), props(V))).toBe(html(MitarbeiterAnsicht, props(V)));
  });
});

describe("règles d'écran", () => {
  const dir = path.resolve(__dirname, "..");
  const dateien = fs.readdirSync(dir).filter((f) => /\.(js|jsx)$/.test(f)).map((f) => fs.readFileSync(path.join(dir, f), "utf8"));
  it("pas de select, pas de px sauf 1px, pas de lookbehind, tailles en var(--fs-*)", () => {
    for (const q of dateien) {
      expect(q).not.toMatch(/<select/);
      expect(q.replace(/\b1px\b/g, "")).not.toMatch(/\d(px)\b/);
      expect(q).not.toMatch(/\(\?<[=!]/);
      expect(q).not.toMatch(/font-size:\s*\d/);
    }
  });
  it("aucun mot de code à l'écran, aucun mot de paie (dessin AN)", () => {
    karte({ [UNIVERS_SCHALTER]: "an" });
    const s = html(universHuelle(MitarbeiterAnsicht, DOMAENE), props(lesen()));
    const text = s.replace(/<style>[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ");
    expect(text).not.toMatch(/\b(tankanfragen|antraege|undefined|null|NaN)\b/);
    expect(text).not.toMatch(new RegExp(["l", "o", "h", "n"].join(""), "i"));
  });
});
