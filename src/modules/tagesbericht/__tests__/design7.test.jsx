// ============================================================
//  TAGESBERICHT · DESIGN TB.2 lot 7 — les écarts VISIBLES des 18 décisions (audit design prod, 26.11.2026).
//  Chaque point se garde sous la clé tagesbericht:design : AN, la décision ; AUS (absente, « aus », « AN »
//  majuscules, design sans le module), l'écran d'hier (les empreintes AUS restent celles de d-aus-empreintes).
//  Aucune personne réelle : la démo de la maison (noms inventés, uuid inventés).
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const D = vi.hoisted(() => ({ speicher: null, bandAn: false, band: [], ueb: null }));
vi.mock("../../../lib/frage.js", () => ({ frage: async () => null }));
vi.mock("../../../supabase.js", () => ({ supabase: { auth: { onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) } } }));
vi.mock("../../dispoteam/kontenLeser.js", () => ({ dispoKontenLesen: async () => ({ konten: null, grund: "lokal" }) }));
vi.mock("../../gemeinsam/enteteModell.js", async (orig) => ({ ...(await orig()),
  useModulBandMelden: (view, x) => { D.band.push({ view, x }); }, enteteVueAn: () => D.bandAn }));
vi.mock("../uebergabe.js", async (orig) => ({ ...(await orig()),
  useUebergabe: () => ({ daten: D.ueb, laedt: false, fehler: null, schreiben: async () => null, laeuft: false }) }));
vi.mock("../hooks.js", async (orig) => ({
  ...(await orig()),
  useBericht: (profil, von, bis) => ({ bericht: D.speicher.lesen({ profil, von, bis }), laedt: false, fehler: null, neuLaden: () => {} }),
  useTagSpeichern: () => ({ speichern: async () => null, laeuft: false, fehler: null, zuruecksetzen: () => {} }),
  useTeam: (von, bis) => ({ team: D.speicher.team({ von, bis }), laedt: false, fehler: null, neuLaden: () => {} }),
  useStamm: () => ({ stamm: D.speicher.stammLesen(), laedt: false, fehler: null, neuLaden: () => {}, schreiben: async () => null, laeuft: false, schreibFehler: null }),
  useStand: (von, bis) => ({ stand: D.speicher.standLesen({ von, bis }), laedt: false, fehler: null, neuLaden: () => {} }),
  useErinnern: () => ({ erinnern: async () => null, vermerken: async () => null, laeuft: false, fehler: null }),
  useHinweis: () => ({ hinweis: D.speicher.hinweisLesen(), laedt: false, fehler: null, bestaetigen: async () => null, laeuft: false, bestaetigenFehler: null }),
  useAuskunft: (jahr) => ({ auskunft: D.speicher.auskunft(jahr), laedt: false, fehler: null }),
  useSchwaerzen: () => ({ schwaerzen: async () => null, laeuft: false, fehler: null }),
  useHinweisAngaben: () => ({ angaben: null, laedt: false, fehler: null, neuLaden: () => {}, schreiben: async () => null, laeuft: false }),
  tagesberichtNeuLaden: () => {},
}));

import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { demoSpeicherErstellen } from "../demo.js";
import TagesberichteTeam from "../components/TagesberichteTeam.jsx";
import ThemaKarte from "../components/ThemaKarte.jsx";
import StatusSpiegel from "../components/StatusSpiegel.jsx";
import { MeineVertretungAnsicht } from "../components/MeineVertretung.jsx";
import UebergabeNotiz from "../components/UebergabeNotiz.jsx";
import MeinTagesbericht from "../components/MeinTagesbericht.jsx";

const HEUTE = "2026-11-25";
const M = "tagesbericht:modul", DS = "tagesbericht:design";
const karte = (k) => schalterLeserSetzen(k === undefined ? null : () => k);
const AUS = {
  "sans clé design": { [M]: "an" },
  "« aus »": { [M]: "an", [DS]: "aus" },
  "« AN » majuscules": { [M]: "an", [DS]: "AN" },
};
const AN = { [M]: "an", [DS]: "an" };

function rendern(el, band = false) {
  D.speicher = demoSpeicherErstellen({ heute: HEUTE });
  D.bandAn = band; D.band = [];
  try { return renderToStaticMarkup(el); } finally { D.bandAn = false; }
}
const team = (start, band = false) => rendern(<TagesberichteTeam heute={HEUTE} start={start} />, band);

beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-25T10:00:00Z")); try { globalThis.localStorage?.clear?.(); } catch { /* sans stockage */ } });
afterEach(() => { vi.useRealTimers(); karte(undefined); D.ueb = null; });

describe("n° 11 : la direction est impersonnelle (Team › Lesen, choix de la personne)", () => {
  it("clé AN : « Wessen Bericht lesen? », aucun « Sie »", () => {
    karte(AN);
    const h = team("lesen");
    expect(h).toContain("Wessen Bericht lesen?");
    expect(h).not.toContain("möchten Sie");
  });
  it.each(Object.keys(AUS))("clé AUS (%s) : la phrase d'hier", (n) => {
    karte(AUS[n]);
    const h = team("lesen");
    expect(h).toContain("Wessen Tagesbericht möchten Sie lesen?");
    expect(h).not.toContain("Wessen Bericht lesen?");
  });
});

// une journée « zu vertreten » avec une Übergabe-Notiz et ses points (MeineVertretungAnsicht, la vue pure)
const VDATEN = {
  tage: [{ datum: HEUTE, funktionen: [{ funktion_id: "f-qm", name: "Qualitätsmanagement", rolle: "zu_vertreten", rang: 1 }] }],
  uebergaben: [{ funktion_id: "f-qm", ab: HEUTE, bis: HEUTE, notiz: "Audit vorbereiten", offene_punkte: [{ text: "Checkliste" }] }],
  fenster: [], rueckgaben: [],
};
const vertretung = (extra = {}) => renderToStaticMarkup(<MeineVertretungAnsicht daten={VDATEN} datum={HEUTE} heute={HEUTE} basisId="t" {...extra} />);

describe("n° 9 : le vocabulaire (Aufgabe, Themen der Funktion)", () => {
  const karteH = () => renderToStaticMarkup(<ThemaKarte thema={{ id: "t1", titel: "Post" }} nr={1} idPraefix="x" />);
  const spiegel = () => renderToStaticMarkup(<StatusSpiegel zeilen={[{ profil_id: "p1", name: "Anna", status: { buero: 1 }, themen: 2, geplant: 1, ziel: 0, erfasst: 1, offen: 0 }]} />);
  it("clé AN : « Pro Aufgabe konkret », « Aufgabeneinträge », le Stamm dit « Aufgaben », Übergabe « Themen der Funktion »", () => {
    karte(AN);
    const k = karteH();
    expect(k).toContain("Pro Aufgabe konkret, mit Bezug und Ergebnis");
    expect(k).not.toContain("Thema");
    const sp = spiegel();
    expect(sp).toContain("Aufgabeneinträge");
    expect(sp).not.toContain("Themeneinträge");
    team("cockpit");
    const b = D.band.at(-1).x.bereiche.find((x) => x.id === "stamm");
    expect(b.unter).toBe("Funktionen, Aufgaben und Zuordnungen.");
    const v = vertretung();
    expect(v).not.toContain('aria-label="Offene Punkte"');
    expect(v.split('aria-label="Themen der Funktion"').length - 1).toBe(1);
  });
  it.each(Object.keys(AUS))("clé AUS (%s) : les libellés d'hier", (n) => {
    karte(AUS[n]);
    expect(karteH()).toContain("Pro Thema konkret, mit Bezug und Ergebnis");
    expect(spiegel()).toContain("Themeneinträge");
    team("cockpit");
    expect(D.band.at(-1).x.bereiche.find((x) => x.id === "stamm").unter).toBe("Funktionen, Themen und Zuordnungen.");
    expect(vertretung()).toContain('aria-label="Offene Punkte"');
  });
});

describe("n° 8 : « Ich bin abwesend » en tête du bloc Meine Vertretung", () => {
  const pos = (h) => ({ abw: h.indexOf('data-aktion="abwesend"'), titel: h.indexOf('class="tb-vertr-titel"'), block: h.indexOf('data-rolle="zu_vertreten"'), abwesenheiten: h.indexOf("Meine Abwesenheiten") });
  it("clé AN : juste sous le titre, avant les blocs « zu vertreten » et « Meine Abwesenheiten » (bouton et formulaire)", () => {
    karte(AN);
    const p = pos(vertretung());
    expect(p.titel).toBeGreaterThan(0);
    expect(p.abw).toBeGreaterThan(p.titel);
    expect(p.abw).toBeLessThan(p.block);
    expect(p.abw).toBeLessThan(p.abwesenheiten);
    const f = vertretung({ formular: { von: HEUTE, bis: HEUTE, endeOffen: false } });
    expect(f.indexOf('class="tb-vertr-form"')).toBeLessThan(f.indexOf('data-rolle="zu_vertreten"'));
    expect(f.split('class="tb-vertr-form"').length - 1).toBe(1);
  });
  it.each(Object.keys(AUS))("clé AUS (%s) : en bas, comme hier", (n) => {
    karte(AUS[n]);
    const p = pos(vertretung());
    expect(p.abw).toBeGreaterThan(p.abwesenheiten);
    expect(p.abw).toBeGreaterThan(p.block);
  });
});

describe("n° 17 : la Vertretung est bleue (feuille, sous .tb-modul[data-design] seulement)", () => {
  it("le bloc de remplacement prend --st-info (trait, bord, aplat) et la mention « Vertretung » est en --st-info", async () => {
    const { TAGESBERICHT_CSS: css } = await import("../../../styles/tagesbericht.js");
    const regel = (sel) => { const i = css.indexOf(sel + "{"); return i < 0 ? "" : css.slice(i, css.indexOf("}", i)); };
    const block = regel(".tb-modul[data-design] .tb-funktion--vertretung");
    expect(block).toContain("border-color:color-mix(in oklab,var(--st-info) 45%");
    expect(block).not.toContain("border-inline-start");   // design3 2e passe : plus de barre à gauche
    expect(block).toContain("background:var(--st-info-fl)");
    expect(regel(".tb-modul[data-design] .tb-funktion--vertretung>.tb-funktion-kopf>.tb-hinweis")).toContain("color:var(--st-info)");
    // AUS : la règle d'hier, intacte (aplat à 4 %)
    expect(css).toContain(".tb-funktion--vertretung{border-style:dashed;border-inline-start-style:solid;background:color-mix(in oklab,var(--st-info) 4%,var(--flaeche))}");
  });
});

describe("ETAT (a), Lesen : une Aufgabe vide se replie en lecture", () => {
  const T = { id: "t9", titel: "Post" };
  const lesen = (eintrag, extra = {}) => renderToStaticMarkup(<ThemaKarte thema={T} nr={2} idPraefix="x" nurLesen eintrag={eintrag} {...extra} />);
  it("clé AN : vide → une ligne « Post · „noch leer“ », aucun des trois libellés ; non vide → les trois champs", () => {
    karte(AN);
    for (const leer of [null, { erledigt: "", geplant: null, zielbezug: "  " }]) {
      const h = lesen(leer);
      expect(h).toContain('data-leer="ja"');
      expect(h).toContain("tb-thema--zu");
      expect(h).toContain("Post");
      expect(h).toContain("noch leer");
      expect(h).not.toContain("tb-feld-label");
    }
    const voll = lesen({ erledigt: "Belege geprüft", geplant: null, zielbezug: null });
    expect(voll).not.toContain('data-leer="ja"');
    expect(voll.split("tb-feld-label").length - 1).toBe(3);
    // noirci : jamais replié (la marque « — geschwärzt — » reste lisible)
    expect(lesen(null, { geschwaerzt: { erledigt: true } })).toContain("geschwärzt");
    // en saisie : jamais replié (les champs restent)
    expect(renderToStaticMarkup(<ThemaKarte thema={T} nr={2} idPraefix="x" eintrag={null} />)).not.toContain('data-leer="ja"');
  });
  it.each(Object.keys(AUS))("clé AUS (%s) : les trois champs d'hier", (n) => {
    karte(AUS[n]);
    const h = lesen(null);
    expect(h).not.toContain('data-leer="ja"');
    expect(h.split("tb-feld-label").length - 1).toBe(3);
  });
});

describe("n° 7 : Team › Vertretung, « Übergabe-Notizen » (la leitung lit, RPC D4 tagesbericht_uebergabe_lesen)", () => {
  const UEB = "tagesbericht:uebergabe", V = "tagesbericht:vertretung";
  const NOTIZ = { id: "00000000-0000-4000-8000-0000000000n1", fenster_id: "w1", funktion_id: "f-qm", funktion: "Qualitätsmanagement",
    text: "Audit-Ordner liegt im Schrank.", version: 1, archiviert: false, profil_id: "00000000-0000-4000-8000-000000000002", von: "2026-11-30", bis: "2026-12-04" };
  const LEER = { heute: HEUTE, eigene: [], fuer_mich: [] };
  it("clé AN (+ vertretung + uebergabe) : la section, sa note, son titre ; rien dans Mein (déplacée)", () => {
    karte({ ...AN, [V]: "an", [UEB]: "an" });
    D.ueb = { ...LEER, leitung: [NOTIZ] };
    const h = team("vertretung");
    expect(h).toContain('data-anker="tagesbericht.uebergabe.leitung"');
    expect(h).toContain("Übergabe-Notizen");
    expect(h).toContain("Audit-Ordner liegt im Schrank.");
    expect(h).toContain("30.11.2026 – 04.12.2026");
    expect(renderToStaticMarkup(<UebergabeNotiz />)).not.toContain("Übergaben (Leitung)");
    // aucune note (hors leitung : pas de part `leitung` ; leitung sans note) : aucun libellé vide
    for (const d of [LEER, { ...LEER, leitung: [] }, null]) {
      D.ueb = d;
      const x = team("vertretung");
      expect(x).not.toContain("Übergabe-Notizen");
      expect(x).not.toContain("tagesbericht.uebergabe.leitung");
    }
  });
  it("clé uebergabe AUS : aucune section, même sous la clé design", () => {
    karte({ ...AN, [V]: "an" });
    D.ueb = { ...LEER, leitung: [NOTIZ] };
    expect(team("vertretung")).not.toContain("Übergabe-Notizen");
  });
  it.each(Object.keys(AUS))("clé design AUS (%s) : Team › Vertretung d'hier, et Mein garde « Übergaben (Leitung) »", (n) => {
    karte({ ...AUS[n], [V]: "an", [UEB]: "an" });
    D.ueb = { ...LEER, leitung: [NOTIZ] };
    expect(team("vertretung")).not.toContain("Übergabe-Notizen");
    expect(renderToStaticMarkup(<UebergabeNotiz />)).toContain("Übergaben (Leitung)");
  });
});

describe("n° 1 : au bureau, 72 caractères et les raccourcis visibles (la semaine en miniature : données non lues, non fait)", () => {
  const mein = (ansicht = "tag", extra = {}) => rendern(<MeinTagesbericht heute={HEUTE} ansicht={ansicht} {...extra} />);
  it("clé AN, sa saisie, vue Tag : les raccourcis (Strg+S, Strg+B/I/U, Esc) dans la colonne de travail ; ni hors Tag ni en lecture", () => {
    karte(AN);
    const h = mein("tag");
    expect(h).toContain('data-anker="tagesbericht.tasten"');
    for (const t of ["<kbd>S</kbd>", "<kbd>B</kbd>", "<kbd>I</kbd>", "<kbd>U</kbd>", "<kbd>Esc</kbd>"]) expect(h).toContain(t);
    const arbeit = h.indexOf('class="tb-zwei-arbeit"');
    expect(h.indexOf("tagesbericht.tasten")).toBeGreaterThan(arbeit);
    expect(mein("kw")).not.toContain("tagesbericht.tasten");
    expect(rendern(<MeinTagesbericht heute={HEUTE} ansicht="tag" profil="00000000-0000-4000-8000-000000000002" nurLesen bandMelden={false} />)).not.toContain("tagesbericht.tasten");
  });
  it("feuille : 72 caractères du texte (72ch × 16/13) pour les champs du jour et les raccourcis seulement ≥ 1024 px, sous .tb-modul[data-design]", async () => {
    const { TAGESBERICHT_CSS: css } = await import("../../../styles/tagesbericht.js");
    expect(css).toContain(".tb-modul[data-design] .tb-tasten{display:none}");
    const i = css.indexOf("@media(min-width:1024px){\n  .tb-modul[data-design] .tb-zwei[data-tag=\"ja\"]>.tb-zwei-arbeit .tb-feld{max-width:min(100%,calc(72ch * 16 / 13))}");   // 72 signes du texte de 16 px
    expect(i).toBeGreaterThan(0);
  });
  it.each(Object.keys(AUS))("clé AUS (%s) : aucun raccourci affiché", (n) => {
    karte(AUS[n]);
    expect(mein("tag")).not.toContain("tagesbericht.tasten");
  });
});

describe("n° 18 : la palette Atelier — bouton principal, rayons (feuille, sous .tb-modul[data-design])", () => {
  // M8 design3 (demande de la gérante : « retravailler le CSS en profondeur », l'or RARE, jamais de grands aplats) : le faux
  //  dégradé d'or et le rayon 13 du lot 7 cèdent à la couche commune --tbd-* — le principal en or plein, texte d'encre, rayon
  //  --tbd-r (12) ; les cartes à --tbd-r-l (16). Ce que le n° 18 protégeait reste : jamais d'or en TEXTE, la règle AUS d'hier.
  it("bouton principal en or plein, texte d'encre (--akzent-tinte), rayon --tbd-r ; cartes --tbd-r-l ; la règle d'hier reste pour AUS", async () => {
    const { TAGESBERICHT_CSS: css } = await import("../../../styles/tagesbericht.js");
    const regel = (sel) => { const i = css.indexOf(sel + "{"); return i < 0 ? "" : css.slice(i, css.indexOf("}", i)); };
    const prim = regel(".tb-modul[data-design] .tb-knopf-prim");
    expect(prim).toContain("background:var(--tbd-or)");
    expect(prim).toContain("color:var(--akzent-tinte)");
    expect(prim).not.toContain("inset 0 -1.6em");
    expect(regel(".tb-modul[data-design] :is(.tb-knopf,.tb-knopf-prim)")).toContain("border-radius:var(--tbd-r)");
    expect(regel(".tb-modul[data-design] .tb-funktion")).toContain("border-radius:var(--tbd-r-l)");
    for (const sel of [".tb-modul[data-design] :is(.tb-vertr,.tb-vertr-plan)", ".tb-modul[data-design] .tb-uebergabe"]) expect(regel(sel), sel).toContain("border-radius:var(--tbd-r-l)");
    // l'or n'est jamais une couleur de TEXTE dans la feuille du module (le texte or passe par --akzent-tx = #6F5926)
    expect(css).not.toMatch(/[;{]color:var\(--(akzent|tbd-or|tbd-gold)\)[;}](?![^{]*progress)/);
    expect(css).toContain(".tb-knopf-prim{border-color:var(--akzent);background:var(--akzent);color:var(--akzent-tinte);font-weight:650;box-shadow:var(--sh-1)}");
  });
});
