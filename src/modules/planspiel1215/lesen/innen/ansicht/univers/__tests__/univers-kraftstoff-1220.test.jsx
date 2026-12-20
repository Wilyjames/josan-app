// P-INNEN-UNIVERS · 20.12.2026 (ordre n°92) — banc de la vue dessinée, Kraftstoff d'abord. DONNÉES INVENTÉES ET NEUTRES, de la
// forme prod (le lecteur réel lesenInnenKraftstoff les lit) : aucun nom, aucune donnée de paie.
// Modèle pour les fenêtres suivantes : copier ce banc, changer DOMAENE et les données.
import React from "react";
import { afterEach, describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../../../lib/schalterKarte.js";
import { lesenInnenKraftstoff } from "../../../kraftstoff.js";
import InnenAnsicht from "../../InnenAnsicht.jsx";
import { Karte, tonVon } from "../karte.jsx";
import { ansichtFuer } from "../../../../../host/innenAnsichten.js";
import { UNIVERS_SCHALTER, UNIVERS_DOMAENEN, universAn, universFuer } from "../universSchalter.js";
import { universModell, zustandWort, HAEUSER_MAX, OBJEKTE_NG, leerText, BILD_QUELLEN } from "../universModell.js";
import UniversBild, { quartiere } from "../UniversBild.jsx";
import { universHuelle, UniversSeite } from "../UniversAnsicht.jsx";

afterEach(() => schalterLeserSetzen(null));
const karte = (m) => schalterLeserSetzen(() => m);
const DOMAENE = "kraftstoff";
const HEUTE = "2026-12-18";

// forme prod du Leitstand (src/modules/kraftstoff) ; valeurs inventées, aucun nom
const leitstand = () => ({
  anfragen: [
    { id: "a1", maId: "m1", status: "eingereicht", fahrzeugId: "fz-1", kmBerechnet: 40, schichtInfo: { datum: "2026-12-17" }, beleg: null },
    { id: "a2", maId: "m2", status: "angenommen", schichtInfo: { datum: "2026-12-15" }, transaktion: { id: "t2" }, beleg: { status: "fehlt" } },
    { id: "a3", maId: "m1", status: "angenommen", schichtInfo: { datum: "2026-12-22" }, transaktion: { id: "t3" }, beleg: null },
    { id: "a4", maId: "m3", status: "beleg_erhalten", schichtInfo: { datum: "2026-12-10" }, transaktion: { id: "t4" }, beleg: { status: "eingereicht", betrag: 10 } },
    { id: "a5", maId: "m3", status: "angenommen", rueckzahlungStatus: "offen", transaktion: { id: "t5" }, beleg: null },
  ],
  rueckzahlungen: [{ id: "r5", anfrageId: "a5", status: "offen", betrag: 5 }],
  belegverluste: [],
  tankbelegPapierkorb: [{ id: "b9", deletedAt: "2026-12-16T10:00:00Z" }],
});
const fahrzeuge = [{ id: "fz-1", kennzeichen: "XX-YY 1", typ: "auto", status: "verfuegbar" }];
const quellen = (o = {}) => ({ leitstand: leitstand(), fahrzeuge, signale: [{ code: "kraftstoff_offen", anfrageId: "a1" }], baustellen: [], mitarbeiter: [], ...o });
const lesen = (q = quellen()) => lesenInnenKraftstoff(q, { profil: "kraftstoff", heute: HEUTE, rechte: ["fuel"] });
const PFAD = [{ titel: "Stadt", ziel: "stadt" }, { titel: "Kraftstoff" }];
const props = (innen) => ({ innen, pfad: PFAD, onZiel: () => {}, onZurueck: () => {}, nacht: true, thema: "dunkel", aktionen: null });
const html = (C, p) => renderToStaticMarkup(<C {...p} />);
const breit = (s) => { const i = s.indexOf('class="pu-breit"'); return s.slice(i, s.indexOf("</svg>", i)); };
const labels = (svg) => [...svg.matchAll(/<g role="button" tabindex="0" aria-label="([^"]*)"/g)].map((m) => m[1]);

describe("AUS : la vue d'hier, à l'octet", () => {
  it("clé absente, « aus », autres valeurs, lecteur qui tombe : ansichtFuer rend InnenAnsicht elle-même, même HTML", async () => {
    const I = lesen();
    karte({}); const ref = html(InnenAnsicht, props(I));
    for (const m of [{}, { [UNIVERS_SCHALTER]: "aus" }, { [UNIVERS_SCHALTER]: "ein" }, { [UNIVERS_SCHALTER]: true }, null]) {
      if (m === null) schalterLeserSetzen(() => { throw new Error("x"); }); else karte(m);
      expect(universAn()).toBe(false);
      const A = await ansichtFuer(DOMAENE);
      expect(A).toBe(InnenAnsicht);
      expect(html(A, props(I))).toBe(ref);
    }
  });
  it("AN mais domaine hors table : la vue d'hier", async () => {
    karte({ [UNIVERS_SCHALTER]: "an" });
    expect(UNIVERS_DOMAENEN).toEqual(["kraftstoff", "mitarbeiter", "baustelle", "fuhrpark", "material", "unterkunft", "fahrgemeinschaft", "antraege", "finanzen", "berichte", "projekte", "qm", "verwaltung", "kommunikation", "signale", "zwilling", "wochenplan", "profil"]);
    expect(universFuer("zentrale")).toBe(false);
    expect(await ansichtFuer("ablauf")).toBe((await import("../../AblaufAnsicht.jsx")).default);   // domaine hors table : sa vue d'hier, non enveloppée
  });
});

describe("AN : Kraftstoff dessiné", () => {
  it("ansichtFuer enveloppe la vue (une enveloppe par vue) ; onglets Bild | Liste ; Bild ouvert d'abord", async () => {
    karte({ [UNIVERS_SCHALTER]: "an" });
    expect(universFuer(DOMAENE)).toBe(true);
    const A = await ansichtFuer(DOMAENE);
    expect(A).not.toBe(InnenAnsicht);
    expect(A.liste).toBe(InnenAnsicht);
    expect(await ansichtFuer(DOMAENE)).toBe(A);
    const s = html(A, props(lesen()));
    expect([...s.matchAll(/role="tab" aria-selected="(true|false)"[^>]*>([^<]*)</g)].map((m) => [m[2], m[1]])).toEqual([["Bild", "true"], ["Liste", "false"]]);
    expect(s).toContain('data-univers=""');
    expect(s).not.toContain('class="pi-teil"');   // les cartes et listes sont dans l'onglet Liste
  });
  it("maisons dessinées = objets lus, un pour un, rien d'inventé (dessin large et téléphone)", () => {
    const I = lesen();
    const s = html(universHuelle(InnenAnsicht, DOMAENE), props(I));
    const objekte = I.objekte;
    const erwartet = [];
    for (const art of [...new Set(objekte.map((o) => o.art))]) for (const o of objekte.filter((x) => x.art === art)) erwartet.push(`${o.titel} · ${zustandWort(o)}`);
    const signale = I.signale.filter((x) => x.anzahl > 0).map((x) => x.titel || x.code);
    const ablaeufe = I.ablaeufe.filter((a) => a.laufend > 0);
    const alle = labels(breit(s));
    expect(alle.filter((l) => !/^(Signal|Ablauf): /.test(l)).sort()).toEqual(erwartet.slice().sort());   // la même liste exacte (le dessin pose de l'arrière vers l'avant)
    expect(alle.filter((l) => l.startsWith("Signal: ")).length).toBe(signale.length);
    expect(alle.filter((l) => l.startsWith("Ablauf: ")).length).toBe(ablaeufe.length);
    const i = s.indexOf('class="pu-schmal"'); const schmal = s.slice(i, s.indexOf("</svg>", i));
    expect(labels(schmal)).toEqual(alle);
    expect(objekte.length).toBeGreaterThan(5);
    expect(s).toContain(`data-objekte="${objekte.length}"`);
    // le centre : l'élément, son Stand
    expect(s).toContain(">Kraftstoff</text>");
    expect(s).toContain("Stand 18.12.2026 · KW 51 · 2026");
    // aucun montant dans le dessin
    expect(breit(s)).not.toMatch(/€|\d+,\d\d/);
  });
  it("au-delà de 12 objets d'une sorte : 12 maisons et « +n weitere » (ouvre la Liste)", () => {
    const viele = leitstand(); viele.anfragen = Array.from({ length: 15 }, (_, k) => ({ id: `x${k}`, maId: "m1", status: "eingereicht", beleg: null }));
    viele.rueckzahlungen = []; viele.tankbelegPapierkorb = [];
    const M = universModell(lesen(quellen({ leitstand: viele, fahrzeuge: [] })), { domaene: DOMAENE });
    expect(M.gruppen.map((g) => [g.art, g.anzahl, g.objekte.length, g.mehr])).toEqual([["anfrage", 15, HAEUSER_MAX, 3]]);
    const s = renderToStaticMarkup(<UniversBild modell={M} onWahl={() => {}} />);
    expect(labels(breit(s)).filter((l) => l.startsWith("Kraftstoff-Anfrage")).length).toBe(12);
    expect(breit(s)).toContain(">+3 weitere</text>");
  });
  it("vide et source lue : « Keine Einträge. » au centre, aucune maison ; source non lue : « Objekte: nicht gelesen. »", () => {
    const leer = { anfragen: [], rueckzahlungen: [], belegverluste: [], tankbelegPapierkorb: [] };
    const I = lesen(quellen({ leitstand: leer, signale: [] }));
    expect(I.objekte).toEqual([]);
    const s = html(universHuelle(InnenAnsicht, DOMAENE), props(I));
    expect(breit(s)).toContain('role="status">Keine Einträge.</text>');
    expect(labels(breit(s))).toEqual([]);
    const J = lesen(quellen({ leitstand: null, signale: [] }));
    const t = html(universHuelle(InnenAnsicht, DOMAENE), props(J));
    expect(breit(t)).toContain(`role="status">${OBJEKTE_NG}</text>`);
    expect(t).not.toContain("Keine Einträge.");
    expect(labels(breit(t))).toEqual([]);
  });
  it("clic sur une maison → onWahl reçoit l'objet LU lui-même ; la fiche = la carte de la Liste (mêmes valeurs, mêmes liens)", () => {
    const I = lesen(); const M = universModell(I, { domaene: DOMAENE });
    const gewaehlt = [];
    // déroule l'arbre (composants sans hook) et clique chaque bouton du dessin large
    const knoepfe = [];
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
    const objektWahl = gewaehlt.filter((w) => w.art === "objekt").map((w) => w.item.o);
    const nachId = (a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
    expect(objektWahl.slice().sort(nachId)).toEqual(I.objekte.slice().sort(nachId));   // chaque objet lu, une fois (ordre du dessin : de l'arrière vers l'avant)
    for (const o of objektWahl) expect(I.objekte.includes(o)).toBe(true);
    // la fiche
    const fz = I.objekte.find((o) => o.art === "fahrzeug");
    const wahl = { art: "objekt", item: M.gruppen.find((g) => g.art === "fahrzeug").objekte[0] };
    const s = renderToStaticMarkup(<UniversSeite modell={M} innen={I} pfad={PFAD} onZiel={() => {}} wahl={wahl} onWahl={() => {}} zurListe={() => {}} ficheZu={() => {}} />);
    const karteHtml = renderToStaticMarkup(<Karte innen={I} o={fz} onZiel={() => {}} links={I.links.filter((l) => l.von === fz.id)} treffer={false} />);
    expect(s).toContain(karteHtml);
    expect(karteHtml).toContain("Fuhrpark öffnen");   // son propre intérieur, par le même onZiel (même fil)
    // le fil « Stadt › Kraftstoff » et Zurück, comme la Liste
    expect(s).toContain('<button type="button" class="pi-krumel">Stadt</button>');
    expect(s).toContain('aria-current="page">Kraftstoff</button>');
  });
  it("la fiche = la carte de la Liste À L'OCTET, et le ton = celui de la Liste, pour chaque objet lu (copie conforme, karte.jsx)", () => {
    const I = lesen();
    const liste = html(InnenAnsicht, props(I));
    const karten = [...liste.matchAll(/<article class="pi-karte"[\s\S]*?<\/article>/g)].map((m) => m[0]);
    expect(karten.length).toBe(I.objekte.length);   // ≤ 12 par sorte : toutes en cartes dans la Liste
    for (const o of I.objekte) {
      const k = renderToStaticMarkup(<Karte innen={I} o={o} onZiel={() => {}} links={I.links.filter((l) => l.von === o.id)} treffer={false} />);
      expect(karten).toContain(k);
      expect(k).toContain(`data-ton="${tonVon(o.zustand)}"`);
    }
    // le ton sur tous les mots d'état connus (et des pièges) = celui que la Liste écrit
    const woerter = ["eingereicht", "angenommen", "fehlt", "erwartet", "verloren", "papierkorb", "offen", "erledigt", "abgelehnt", "verfuegbar", "werkstatt",
      "teilweise gestoppt", "gestoppt", "nicht gelesen", "nicht möglich", "zu bestätigen", "bereit", "unbekannt", "", "fällig", "aktiv", "inaktiv"];
    for (const z of woerter) {
      const o = { id: `objekt:${z || "leer"}`, art: "objekt", titel: "T", zustand: z, zustandText: z, werte: {}, innen: null };
      const l = html(InnenAnsicht, props({ ...I, objekte: [o], links: [] }));
      expect(l, z).toContain(`data-ton="${tonVon(z)}"`);
    }
  });
  it("onglet Liste = le rendu d'avant, tel quel (rien n'est perdu)", () => {
    for (const I of [lesen(), lesen(quellen({ leitstand: null }))]) {
      karte({}); const ref = html(InnenAnsicht, props(I));
      karte({ [UNIVERS_SCHALTER]: "an" });
      const s = html(universHuelle(InnenAnsicht, DOMAENE, { start: "liste" }), props(I));
      expect(s.startsWith('<div class="pu-huelle" data-reiter="liste"><style>')).toBe(true);
      expect(s.endsWith(`${ref}</div>`)).toBe(true);
      expect(s.slice(s.indexOf("</div>", s.indexOf('class="pu-reiter"')) + 6)).toBe(`${ref}</div>`);
    }
  });
  it("vide, sources du dessin (BILD_QUELLEN) : Mitarbeiter lu sur Tankanfragen et Anträge → « Keine Einträge. », l'une non lue → nicht gelesen", () => {
    expect(BILD_QUELLEN.mitarbeiter).toEqual(["tankanfragen", "antraege"]); expect(BILD_QUELLEN.baustelle).toEqual(["schichten", "unterkunft", "tagesberichte", "ln"]);   // la table entière : univers-lot2-1220
    const bau = (ng, st) => ({ domaene: "baustelle", objekte: { schichten: [], unterkunft: [], tagesberichte: [], ln: [] }, stand: { quellen: st }, nichtGelesen: ng.map((id) => ({ id })) });
    const bLu = { schichten: "gelesen", unterkunft: "gelesen", tagesberichte: "gelesen", ln: "gelesen", material: "nicht gelesen" };
    expect(leerText(bau(["material"], bLu), "baustelle")).toBe("Keine Einträge.");
    expect(leerText(bau(["ln"], { ...bLu, ln: "nicht gelesen" }), "baustelle")).toBe(OBJEKTE_NG);
    const ma = (ng, st) => ({ domaene: "mitarbeiter", objekte: [], stand: { quellen: st }, nichtGelesen: ng.map((id) => ({ id })) });
    const gelesen = { tankanfragen: "gelesen", antraege: "gelesen", tagesberichte: "nicht gelesen", ln: "nicht gelesen", nachrichten: "nicht gelesen" };
    expect(leerText(ma(["tagesberichte", "ln", "nachrichten"], gelesen), "mitarbeiter")).toBe("Keine Einträge.");
    expect(leerText(ma(["antraege"], { ...gelesen, antraege: "nicht gelesen" }), "mitarbeiter")).toBe(OBJEKTE_NG);
    expect(leerText(ma([], { antraege: "gelesen" }), "mitarbeiter")).toBe(OBJEKTE_NG);   // tankanfragen absente du Stand = pas lue
    expect(leerText(ma(["x"], {}), "unbekannt")).toBe(OBJEKTE_NG);
    expect(leerText(ma([], {}), "unbekannt")).toBe("Keine Einträge.");
  });
  it("refus : la vue d'hier seule, sans onglet", () => {
    const V = lesenInnenKraftstoff(quellen(), { profil: "material", heute: HEUTE, rechte: ["material"] });
    expect(V.verweigert).toBe(true);
    expect(html(universHuelle(InnenAnsicht, DOMAENE), props(V))).toBe(html(InnenAnsicht, props(V)));
    expect(quartiere(null)).toEqual([]);
  });
});

describe("règles d'écran", () => {
  const dir = path.resolve(__dirname, "..");
  const quellen = fs.readdirSync(dir).filter((f) => /\.(js|jsx)$/.test(f)).map((f) => fs.readFileSync(path.join(dir, f), "utf8"));
  it("pas de select, pas de px sauf 1px, pas de lookbehind, tailles en var(--fs-*)", () => {
    for (const q of quellen) {
      expect(q).not.toMatch(/<select/);
      expect(q.replace(/\b1px\b/g, "")).not.toMatch(/\d(px)\b/);
      expect(q).not.toMatch(/\(\?<[=!]/);
      expect(q).not.toMatch(/font-size:\s*\d/);
    }
  });
  it("aucun mot de code à l'écran (dessin AN)", () => {
    karte({ [UNIVERS_SCHALTER]: "an" });
    const s = html(universHuelle(InnenAnsicht, DOMAENE), props(lesen()));
    const text = s.replace(/<style>[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ");
    expect(text).not.toMatch(/\b(anfrage|beleg|rueckzahlung|papierkorb|fahrzeug|kraftstoff_offen|undefined|null|NaN)\b/);
  });
});
