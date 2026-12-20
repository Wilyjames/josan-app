// P-INNEN-UNIVERS-BAU · 20.12.2026 (ordre n°92) — banc de la vue dessinée, BAUSTELLE (copié de univers-kraftstoff-1220.test.jsx).
// DONNÉES INVENTÉES ET NEUTRES, de la forme prod (le lecteur réel lesenInnenBaustelle les lit) : aucun nom réel, aucune donnée de paie.
import React from "react";
import { afterEach, describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../../../lib/schalterKarte.js";
import { lesenInnenBaustelle } from "../../../baustelle.js";
import InnenAnsicht from "../../InnenAnsicht.jsx";
import { Karte as ObjektKarte } from "../karte.jsx";   // InnenAnsicht.jsx intacte (ba2871f485e) : la fiche = karte.jsx, copie conforme prouvée à l'octet
import BaustelleAnsicht from "../../baustelle.jsx";
import { ansichtFuer } from "../../../../../host/innenAnsichten.js";
import { UNIVERS_SCHALTER, UNIVERS_DOMAENEN, universAn, universFuer } from "../universSchalter.js";
import { universModell, zustandWort, OBJEKTE_NG } from "../universModell.js";
import UniversBild from "../UniversBild.jsx";
import { universHuelle, UniversSeite } from "../UniversAnsicht.jsx";

afterEach(() => schalterLeserSetzen(null));
const karte = (m) => schalterLeserSetzen(() => m);
const DOMAENE = "baustelle";
const HEUTE = "2026-12-18";

// forme prod des sources du lecteur (voir l'en-tête de lesen/innen/baustelle.js) ; valeurs inventées
const quellen = (o = {}) => ({
  baustellen: [{ id: "b1", name: "Baustelle Muster A", adresse: "Teststraße 1" }],
  mitarbeiter: [{ id: "m1", name: "Person Eins" }, { id: "m2", name: "Person Zwei" }],
  schichten: [
    { baustelle: "b1", datum: "2026-12-14", von: "07:00", bis: "15:00", kasten: 1, ma: "m1" },
    { baustelle: "b1", datum: "2026-12-15", von: "06:00", bis: "14:30", kasten: 1, ma: "m1" },
    { baustelle: "b1", datum: "2026-12-15", kasten: 1, ma: "m2", abwesend: true },
    { baustelle: "b1", datum: "2026-12-16", von: "07:00", bis: "15:00", kasten: 2, ma: "" },
    { baustelle: "b1", datum: "2026-12-22", kasten: 1, ma: "m1" },
  ],
  material: [{ baustelle: "b1", datum: "2026-12-15", kasten: 1, text: "Beispielmaterial", menge: 2, einheit: "t" }],
  lager: [],
  fahrzeuge: [{ baustelle: "b1", datum: "2026-12-15", kasten: 1, fahrzeug: "XX-YY 1" }],
  unterkunft: [{ ma: "m1", baustelle: "b1", von: "2026-12-13", bis: "2026-12-19" }],
  tagesberichte: [{ baustelle: "b1", datum: "2026-12-15", status: "eingereicht" }],
  ln: [{ baustelle: "b1", datum: "2026-12-16", status: "geprueft" }, { baustelle: "b1", datum: "2026-12-17", status: "offen" }],
  signale: [{ baustelle: "b1", id: "ln_fehlt", name: "Leistungsnachweis fehlt", datum: "2026-12-17" }],
  dossiers: { ketten: [] },
  ...o,
});
const LEER = { schichten: [], material: [], fahrzeuge: [], unterkunft: [], tagesberichte: [], ln: [], signale: [] };
const lesen = (q = quellen()) => lesenInnenBaustelle(q, { profil: "chefin", heute: HEUTE, ziel: "b1" });
const PFAD = [{ titel: "Stadt", ziel: "stadt" }, { titel: "Baustelle" }];
const props = (innen) => ({ innen, pfad: PFAD, onZiel: () => {}, onZurueck: () => {}, nacht: true, thema: "dunkel", aktionen: null });
const html = (C, p) => renderToStaticMarkup(<C {...p} />);
const breit = (s) => { const i = s.indexOf('class="pu-breit"'); return s.slice(i, s.indexOf("</svg>", i)); };
const labels = (svg) => [...svg.matchAll(/<g role="button" tabindex="0" aria-label="([^"]*)"/g)].map((m) => m[1]);

// ce que le lecteur a lu, objet par objet (même ordre que l'adaptateur)
const erwartet = (I) => {
  const o = I.objekte, t = (d) => `${d.slice(8, 10)}.${d.slice(5, 7)}.${d.slice(0, 4)}`;
  const aus = [];
  for (const s of o.schichten) aus.push(["schicht", s.datum]);
  for (const u of o.unterkunft) aus.push(["unterkunft", u.von]);
  for (const z of o.tagesberichte) aus.push(["tagesbericht", t(z.datum)]);
  for (const z of o.ln) aus.push(["ln", t(z.datum)]);
  return aus;
};

describe("AUS : la vue d'hier, à l'octet", () => {
  it("clé absente, « aus », autres valeurs, lecteur qui tombe : ansichtFuer rend la vue d'hier, même HTML que la référence", async () => {
    const I = lesen();
    karte({}); const ref = html(BaustelleAnsicht, props(I));
    for (const m of [{}, { [UNIVERS_SCHALTER]: "aus" }, { [UNIVERS_SCHALTER]: "ein" }, { [UNIVERS_SCHALTER]: true }, null]) {
      if (m === null) schalterLeserSetzen(() => { throw new Error("x"); }); else karte(m);
      expect(universAn()).toBe(false);
      const A = await ansichtFuer(DOMAENE);
      expect(A).toBe(BaustelleAnsicht);
      expect(html(A, props(I))).toBe(ref);
    }
  });
  it("la table contient « baustelle » en plus du premier domaine, rien d'autre", () => {
    expect(UNIVERS_DOMAENEN).toEqual(["kraftstoff", "mitarbeiter", "baustelle", "fuhrpark", "material", "unterkunft", "fahrgemeinschaft", "antraege", "finanzen", "berichte", "projekte", "qm", "verwaltung", "kommunikation", "signale", "zwilling", "wochenplan", "profil"]);
    karte({ [UNIVERS_SCHALTER]: "an" });
    expect(universFuer("baustelle")).toBe(true);
    expect(universFuer("zentrale")).toBe(false);   // wochenplan est entré dans la table (P-INNEN-UNIVERS-2)
  });
});

describe("AN : Baustelle dessinée", () => {
  it("ansichtFuer enveloppe la vue ; onglets Bild | Liste ; Bild ouvert d'abord", async () => {
    karte({ [UNIVERS_SCHALTER]: "an" });
    const A = await ansichtFuer(DOMAENE);
    expect(A).not.toBe(BaustelleAnsicht);
    expect(A.liste).toBe(BaustelleAnsicht);
    const s = html(A, props(lesen()));
    expect([...s.matchAll(/role="tab" aria-selected="(true|false)"[^>]*>([^<]*)</g)].map((m) => [m[2], m[1]])).toEqual([["Bild", "true"], ["Liste", "false"]]);
    expect(s).toContain('data-univers=""');
  });
  it("maisons dessinées = objets lus, un pour un, rien d'inventé (dessin large et téléphone)", () => {
    const I = lesen();
    const lu = erwartet(I);
    expect(lu.length).toBe(3 + 1 + 1 + 2);   // 3 Schichten (la Schicht de la KW 52 est écartée par le lecteur), 1 Unterkunft, 1 Bericht, 2 LN
    const s = html(universHuelle(BaustelleAnsicht, DOMAENE), props(I));
    const M = universModell(I, { domaene: DOMAENE });
    const erw = [];
    for (const g of M.gruppen) for (const h of g.objekte) erw.push(`${h.titel} · ${zustandWort(h.o)}`);
    expect(M.objekteZahl).toBe(I.objekte.schichten.length + I.objekte.unterkunft.length + I.objekte.tagesberichte.length + I.objekte.ln.length);
    const alle = labels(breit(s));
    expect(alle.filter((l) => !/^(Signal|Ablauf): /.test(l)).sort()).toEqual(erw.slice().sort());
    // chaque entrée lue a sa maison, avec sa date TT.MM.JJJJ
    const tt = (d) => (d.includes("-") ? `${d.slice(8, 10)}.${d.slice(5, 7)}.${d.slice(0, 4)}` : d);
    for (const [art, d] of lu) expect(M.gruppen.find((g) => g.art === art).objekte.some((h) => h.titel.includes(tt(d)))).toBe(true);
    expect(M.gruppen.map((g) => [g.art, g.anzahl])).toEqual([["schicht", 3], ["unterkunft", 1], ["tagesbericht", 1], ["ln", 2]]);
    const i = s.indexOf('class="pu-schmal"'); const schmal = s.slice(i, s.indexOf("</svg>", i));
    expect(labels(schmal)).toEqual(alle);
    expect(s).toContain(`data-objekte="${M.objekteZahl}"`);
    expect(s).toContain(">Baustelle Muster A</text>");
    expect(s).toContain("Stand 18.12.2026 · KW 51 · 2026");
    // aucun nom de personne, aucun montant, aucun motif d'absence
    expect(s.replace(/<style>[\s\S]*?<\/style>/g, "")).not.toMatch(/Person Eins|Person Zwei|€|\d+,\d\d|Krank|Urlaub/);
  });
  it("une source « nicht gelesen » ne donne aucune maison ; les autres restent", () => {
    const q = quellen(); delete q.tagesberichte; delete q.ln;
    const I = lesen(q);
    const M = universModell(I, { domaene: DOMAENE });
    expect(M.gruppen.map((g) => g.art)).toEqual(["schicht", "unterkunft"]);
    expect(M.leer).toBeNull();
  });
  it("l'état d'une Schicht vient de ce qui est lu (sans personne, avec absence, besetzt)", () => {
    const M = universModell(lesen(), { domaene: DOMAENE });
    const z = Object.fromEntries(M.gruppen.find((g) => g.art === "schicht").objekte.map((h) => [h.o.id, h.zustandText]));
    expect(z).toEqual({ "schicht:2026-12-14-1": "besetzt", "schicht:2026-12-15-1": "mit Abwesenheit", "schicht:2026-12-16-2": "nicht besetzt" });
  });
  it("vide et sources lues : « Keine Einträge. » au centre, aucune maison ; source non lue : « Objekte: nicht gelesen. »", () => {
    const I = lesen(quellen(LEER));
    expect(I.objekte.schichten).toEqual([]);
    const s = html(universHuelle(BaustelleAnsicht, DOMAENE), props(I));
    expect(breit(s)).toContain('role="status">Keine Einträge.</text>');
    expect(labels(breit(s))).toEqual([]);
    const J = lesen({});
    expect(J.objekte.schichten).toBe("nicht gelesen");
    const t = html(universHuelle(BaustelleAnsicht, DOMAENE), props(J));
    expect(breit(t)).toContain(`role="status">${OBJEKTE_NG}</text>`);
    expect(t).not.toContain("Keine Einträge.");
    expect(labels(breit(t))).toEqual([]);
  });
  it("clic sur une maison → onWahl reçoit l'objet construit sur la ligne lue ; la fiche = la carte de la Liste", () => {
    const I = lesen(); const M = universModell(I, { domaene: DOMAENE });
    const gewaehlt = [], knoepfe = [];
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
    const ids = gewaehlt.filter((w) => w.art === "objekt").map((w) => w.item.o.id).sort();
    expect(ids).toEqual(M.gruppen.flatMap((g) => g.objekte.map((h) => h.o.id)).sort());
    expect(new Set(ids).size).toBe(ids.length);
    const wahl = { art: "objekt", item: M.gruppen.find((g) => g.art === "schicht").objekte[0] };
    const s = renderToStaticMarkup(<UniversSeite modell={M} innen={I} pfad={PFAD} onZiel={() => {}} wahl={wahl} onWahl={() => {}} zurListe={() => {}} ficheZu={() => {}} />);
    expect(s).toContain(renderToStaticMarkup(<ObjektKarte innen={I} o={wahl.item.o} onZiel={() => {}} links={[]} treffer={false} />));
    expect(s).toContain('<button type="button" class="pi-krumel">Stadt</button>');
    expect(s).toContain('aria-current="page">Baustelle</button>');
  });
  it("aperçu des Baustellen (sans ziel, objekte = tableau) : les maisons sont les objets lus, comme pour Kraftstoff", () => {
    const I = lesenInnenBaustelle(quellen(), { profil: "chefin", heute: HEUTE });
    expect(Array.isArray(I.objekte)).toBe(true);
    const M = universModell(I, { domaene: DOMAENE });
    expect(M.objekteZahl).toBe(I.objekte.length);
  });
  it("onglet Liste = le rendu d'avant, tel quel", () => {
    for (const I of [lesen(), lesen({})]) {
      karte({}); const ref = html(BaustelleAnsicht, props(I));
      karte({ [UNIVERS_SCHALTER]: "an" });
      const s = html(universHuelle(BaustelleAnsicht, DOMAENE, { start: "liste" }), props(I));
      expect(s.startsWith('<div class="pu-huelle" data-reiter="liste"><style>')).toBe(true);
      expect(s.endsWith(`${ref}</div>`)).toBe(true);
    }
  });
  it("refus : la vue d'hier seule, sans onglet", () => {
    const V = lesenInnenBaustelle(quellen(), { profil: "mitarbeiter", heute: HEUTE, ziel: "b1", selbst: "m9" });
    expect(V.verweigert).toBe(true);
    expect(html(universHuelle(InnenAnsicht, DOMAENE), props(V))).toBe(html(InnenAnsicht, props(V)));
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
  it("aucun mot de code à l'écran (dessin AN)", () => {
    karte({ [UNIVERS_SCHALTER]: "an" });
    const s = html(universHuelle(BaustelleAnsicht, DOMAENE), props(lesen()));
    const text = s.replace(/<style>[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ");
    expect(text).not.toMatch(/\b(schicht|unterkunft|tagesbericht|ln_fehlt|geprueft|undefined|null|NaN)\b/);
  });
});
