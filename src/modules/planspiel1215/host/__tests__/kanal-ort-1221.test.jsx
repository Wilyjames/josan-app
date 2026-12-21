// ============================================================
//  L8 P-V2-KANAL-ORT · 21.12.2026 (C3, ordre n°138) — banc de planspiel:v2_kanal_ort_1221.
//   ① la clé : littérale, exactement « an » ; une ligne dans v2/pilot/plan.js ; une fiche avec son retour ; le pied au registre ;
//   ② AUS : l'intérieur de « Kommunikation » s'ouvre sans pied (aucun prop `fuss`) ;
//   ③ AN : « Kommunikation » (ort.kanal) reçoit le pied, avec le profil de la ville ; un autre lieu : rien ;
//   ④ la section : REPRISE (V2_HOSTS gelé) — Tausch « nicht verfügbar » ; les Erinnerungen (clé du serveur) ;
//      la règle du serveur dite « eingeschaltet » / « ausgeschaltet » ; la liste des relances retirées : « nicht gelesen » ; aucun ✓ ;
//   ⑤ règles d'écran : pas de liste déroulante, pas de px sauf 1px, polices var(--fs-*), pas de lookbehind.
//  DONNÉES INVENTÉES. Rien n'est lu au serveur, rien n'est écrit.
// ============================================================
import React from "react";
import { describe, it, expect, vi, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as SK from "../../../../lib/schalterKarte.js";
import { KANAL_ORT_SCHALTER, kanalOrtAn, KANAL_ORT, ERINNERUNG_SOFORT, erinnerungSofortZustand } from "../kanalOrt1221.js";
import { innenMotorBauen } from "../innenMotor.jsx";
import { KanalOrt, KANAL_ORT_CSS, TEXT, ECRANS_V2_SCHALTER, ecransV2An, ecransV2Laden, ecransV2Stand,
  RUECKZUG_FUNKTION, rueckzugZeitraum, rueckzugBereinigen, rueckzugLesen, rueckzugHolen, RueckzugTeil } from "../KanalOrt1221.jsx";
import { SCHLUESSEL } from "../../../v2/pilot/plan.js";
import { PIEDS, piedFuer } from "../innenPied1221.js";
import * as PIED from "../pied1221/kanalOrt.js";

const RACINE = resolve(__dirname, "../../../../..");
const MOTOR = "planspiel:innen_ansicht_1218";
const DOM = { "planspiel:innen_signale_1218": "an", "planspiel:innen_berichte_1218": "an" };
afterEach(() => { SK.schalterLeserSetzen(null); });

const bauen = (karte) => {
  const wurzeln = [];
  const wurzelBauen = (el) => { const w = { el, render: vi.fn(), unmount: vi.fn() }; wurzeln.push(w); return w; };
  const app = { baustellen: null, _innenQ: {}, _profil: "chefin" };
  SK.schalterLeserSetzen(() => karte);
  const I = innenMotorBauen({ app, profil: "chefin", heute: "2026-12-21", ansichtLaden: async () => null, wurzelBauen });
  return { app, I, wurzeln };
};
const warten = () => new Promise((r) => setTimeout(r, 50));
const letzteProps = (w) => w.render.mock.calls[w.render.mock.calls.length - 1][0].props;
const ohneFuss = (w) => w.render.mock.calls.every((c) => !Object.prototype.hasOwnProperty.call(c[0].props, "fuss"));

describe("① la clé", () => {
  it("littérale ; AN seulement si la carte dit vrai ; illisible = AUS", () => {
    expect(KANAL_ORT_SCHALTER).toBe("planspiel:v2_kanal_ort_1221");
    expect(kanalOrtAn((k) => k === KANAL_ORT_SCHALTER)).toBe(true);
    for (const an of [() => false, () => "an", () => { throw new Error("x"); }]) expect(kanalOrtAn(an)).toBe(false);
  });
  it("une ligne dans v2/pilot/plan.js ; une fiche avec son retour", () => {
    expect(SCHLUESSEL.filter((s) => s.key === KANAL_ORT_SCHALTER)).toHaveLength(1);
    const f = readFileSync(resolve(RACINE, "docs/schalter/planspiel-v2-kanal-ort-1221.md"), "utf8");
    expect(f.split("\n").slice(0, 8).join("\n")).toContain(`read_from["${KANAL_ORT_SCHALTER}"]`);
    expect(f).toMatch(/## Rückweg/);
  });
  it("le pied est au registre ; il ne va qu'à ort.kanal ; profil de la ville", () => {
    expect(PIEDS).toContain(PIED);
    expect(PIED.passt(KANAL_ORT)).toEqual({ ort: "ort.kanal" });
    for (const id of ["ort.zeit", "g4", "", null, undefined]) expect(PIED.passt(id)).toBeNull();
    expect(piedFuer(KANAL_ORT, { an: () => false })).toBeNull();
    expect(piedFuer(KANAL_ORT, { an: (k) => k === KANAL_ORT_SCHALTER })).toEqual({ pied: PIED, props: { ort: "ort.kanal" } });
    expect(PIED.dazu({ _profil: "chefin" })).toEqual({ profil: "chefin" });
    expect(PIED.dazu({})).toEqual({ profil: null });
  });
});

describe("② AUS : le Planspiel d'hier", () => {
  it("« Kommunikation » s'ouvre sans pied, même après le chargement", async () => {
    const { I, wurzeln } = bauen({ [MOTOR]: "an", ...DOM });
    expect(I.oeffnen({}, KANAL_ORT, {})).toBe(true);
    await warten();
    expect(ohneFuss(wurzeln[0])).toBe(true);
  });
});

describe("③ AN : le pied de « Kommunikation »", () => {
  it("ort.kanal : la couche reçoit KanalOrt avec le profil de la ville", async () => {
    const { I, wurzeln } = bauen({ [MOTOR]: "an", ...DOM, [KANAL_ORT_SCHALTER]: "an" });
    expect(I.oeffnen({}, KANAL_ORT, {})).toBe(true);
    await warten();
    const f = letzteProps(wurzeln[0]).fuss;
    expect(f && f.type).toBe(KanalOrt);
    expect(f.props).toMatchObject({ ort: "ort.kanal", profil: "chefin" });
  });
  it("un autre lieu (g4) : aucun pied", async () => {
    const { I, wurzeln } = bauen({ [MOTOR]: "an", ...DOM, [KANAL_ORT_SCHALTER]: "an" });
    expect(I.oeffnen({}, "g4", {})).toBe(true);
    await warten();
    expect(ohneFuss(wurzeln[0])).toBe(true);
  });
});

describe("④ la section", () => {
  const an = () => "an", aus = () => "aus";
  it("REPRISE (V2_HOSTS gelé, n°146) : §4.1 Tausch « nicht verfügbar » (BLOQUÉ) ; les Erinnerungen restent ; aucun ✓", () => {
    const h = renderToStaticMarkup(<KanalOrt profil="chefin" zustand={an} />);
    expect(h).toContain('data-v2kanal-tausch="nicht-verfuegbar"');
    expect(h).toContain(TEXT.tauschGesperrt);
    expect(TEXT.tauschGesperrt).toMatch(/nicht verfügbar/);
    expect(h).not.toContain("data-v2-tausch-verlauf");
    expect(h).toContain('data-v2kanal-sofort="an"');
    expect(h).toContain(TEXT.sofortAn);
    expect(h).toContain('data-v2kanal-liste="nicht"');
    expect(h).not.toMatch(/✓|✔/);
    const a = renderToStaticMarkup(<KanalOrt zustand={aus} />);
    expect(a).toContain('data-v2kanal-sofort="aus"');
    expect(a).toContain(TEXT.sofortAus);
    expect(renderToStaticMarkup(<KanalOrt zustand={() => { throw new Error("y"); }} />)).toContain(TEXT.sofortAus);
  });
  it("aucun fichier du lot hors v2 n'importe la V2", () => {
    for (const f of ["kanalOrt1221.js", "pied1221/kanalOrt.js", "innenPied1221.js"]) expect(readFileSync(resolve(__dirname, "..", f), "utf8"), f).not.toMatch(/(?:\bfrom\s*|\bimport\s*\(\s*|^\s*import\s+)["'][^"']*\/v2\//m);
    // autorisation du Chef 21.12 (LISTE-BLOQUE-HOTES-1221) : la section est un hôte inscrit — aucun import statique, import() de SES cibles (⑥)
    const src = readFileSync(resolve(__dirname, "../KanalOrt1221.jsx"), "utf8");
    expect(src).not.toMatch(/(?:\bfrom\s*|^\s*import\s+)["'][^"']*\/v2\//m);
    expect([...src.matchAll(/\bimport\s*\(\s*["']\.\.\/\.\.\/v2\/([^"']+)["']/g)].map((x) => x[1]).sort()).toEqual(["ansicht/tausch/TauschVerlauf.jsx", "ansicht/tausch/tauschVerlaufEcht.js"]);
  });
  it("la règle du serveur : sa clé, exactement « an »", () => {
    expect(ERINNERUNG_SOFORT).toBe("concept:v2_erinnerung_sofort_1218");
    expect(erinnerungSofortZustand((k) => k === ERINNERUNG_SOFORT)).toBe("an");
    for (const f of [() => false, () => "an", () => { throw new Error("x"); }]) expect(erinnerungSofortZustand(f)).toBe("aus");
  });
});

describe("⑤ règles d'écran", () => {
  it("pas de liste déroulante, px seulement 1px, polices var(--fs-*), pas de lookbehind", () => {
    const src = ["kanalOrt1221.js", "KanalOrt1221.jsx", "pied1221/kanalOrt.js"].map((f) => readFileSync(resolve(__dirname, "..", f), "utf8")).join("\n");
    expect(src).not.toMatch(/<select/);
    expect(KANAL_ORT_CSS.replace(/\b1px\b/g, "")).not.toMatch(/\d+px/);
    for (const m of KANAL_ORT_CSS.match(/font-size:[^;}]+/g) || []) expect(m).toMatch(/var\(--fs-/);
    expect(src).not.toMatch(/\(\?<[=!]/);
  });
});

describe("⑥ écrans V2 (autorisation du Chef 21.12, LISTE-BLOQUE-HOTES-1221)", () => {
  const an = () => "an", aus = () => "aus";
  const FIX = { [ECRANS_V2_SCHALTER]: "an" };
  it("la clé : littérale, fix:, exactement « an » ; illisible = AUS ; aucune ligne dans plan.js", () => {
    expect(ECRANS_V2_SCHALTER).toBe("fix:planspiel_l8_ecrans_v2_1221");
    expect(ecransV2An((k) => k === ECRANS_V2_SCHALTER)).toBe(true);
    for (const f of [() => false, () => "an", () => { throw new Error("x"); }]) expect(ecransV2An(f)).toBe(false);
    expect(SCHLUESSEL.filter((x) => x.key === ECRANS_V2_SCHALTER)).toHaveLength(0);
  });
  it("AUS : aucun module V2 chargé, « nicht verfügbar » ; même HTML avant et après un chargement ; `lesen` jamais appelé", async () => {
    const vu = [];
    const vor = [renderToStaticMarkup(<KanalOrt profil="chefin" zustand={an} lesen={(o) => { vu.push(o); return { aus: true }; }} />), renderToStaticMarkup(<KanalOrt zustand={aus} />)];
    expect(ecransV2Stand()).toBeNull();
    expect(vu).toEqual([]);
    expect(vor[0]).toContain(TEXT.tauschGesperrt);
    await ecransV2Laden();
    expect([renderToStaticMarkup(<KanalOrt profil="chefin" zustand={an} />), renderToStaticMarkup(<KanalOrt zustand={aus} />)]).toEqual(vor);
  });
  it("AN · TauschVerlauf lu : monté tel quel, les quatre états ; aucun ✓", async () => {
    await ecransV2Laden();
    SK.schalterLeserSetzen(() => FIX);
    const r = { aus: false, recht: true, gelesen: true, text: "1 Tausch gelesen", zeilen: [{ tag: "15.12.2026", stand: "imPlan", abschluss: true,
      schritte: [{ name: "Zustimmung", stand: "erreicht" }, { name: "Im Plan", stand: "erreicht" }, { name: "Bestätigung an die Mitarbeiter", stand: "nicht gelesen" }, { name: "Ergebnis", stand: "nicht gelesen" }] }] };
    const h = renderToStaticMarkup(<KanalOrt profil="chefin" lesen={() => r} zustand={an} />);
    expect(h).toContain('data-v2kanal-tausch="gelesen"');
    expect(h).toContain("data-v2-tausch-verlauf");
    expect(h).toContain("Bestätigung an die Mitarbeiter · nicht gelesen");
    expect(h).not.toContain(TEXT.tauschGesperrt);
    expect(h).toContain('data-v2kanal-liste="laedt"');   // autorisation du Chef 21.12 (L8 §4.1, totaux seulement) : la liste se lit sous la clé (⑦)
    expect(h).not.toMatch(/✓|✔/);
  });
  it("AN · non lu : « nicht gelesen » de l'écran ; clé de l'écran AUS ; sans droit ; le profil de la ville passé au droit", async () => {
    await ecransV2Laden();
    SK.schalterLeserSetzen(() => FIX);
    expect(renderToStaticMarkup(<KanalOrt lesen={() => ({ aus: false, recht: true, gelesen: false, text: "Tausch: nicht gelesen" })} zustand={aus} />)).toContain("data-v2-nicht-gelesen");
    expect(renderToStaticMarkup(<KanalOrt lesen={() => ({ aus: true })} zustand={aus} />)).toContain(TEXT.tauschAus);
    expect(renderToStaticMarkup(<KanalOrt lesen={() => ({ aus: false, recht: false })} zustand={aus} />)).toContain(TEXT.tauschRecht);
    expect(renderToStaticMarkup(<KanalOrt lesen={() => { throw new Error("x"); }} zustand={aus} />)).toContain(TEXT.tauschAus);
    expect(renderToStaticMarkup(<KanalOrt zustand={aus} />)).toContain(TEXT.tauschAus);   // la vraie lecture : clé de l'écran AUS → « ausgeschaltet »
    const vu = [];
    renderToStaticMarkup(<KanalOrt profil="chefin" lesen={(o) => { vu.push(o); return { aus: true }; }} zustand={aus} />);
    expect(vu[0]).toHaveProperty("profil");
  });
});

describe("⑦ rappels annulés (autorisation du Chef 21.12, L8 §4.1, totaux seulement)", () => {
  const FIX = { [ECRANS_V2_SCHALTER]: "an" };
  const client = (antwort) => { const vu = []; return { vu, rpc: async (n, a) => { vu.push([n, a]); return antwort; } }; };
  it("la fonction : nom littéral ; 7 jours de Berlin (minuit de Berlin compris)", () => {
    expect(RUECKZUG_FUNKTION).toBe("v2_erinnerungen_zurueckgezogen");
    expect(rueckzugZeitraum(Date.UTC(2026, 11, 21, 10))).toEqual({ von: "2026-12-15", bis: "2026-12-21" });
    expect(rueckzugZeitraum(Date.UTC(2026, 11, 20, 23, 30))).toEqual({ von: "2026-12-15", bis: "2026-12-21" });   // 00:30 à Berlin
    expect(rueckzugZeitraum(Date.UTC(2027, 0, 2, 9))).toEqual({ von: "2026-12-27", bis: "2027-01-02" });
  });
  it("le rendu : jour et nombre SEULEMENT (identité et id jamais gardés), sommés par jour, dates TT.MM.JJJJ ; illisible = non lu", () => {
    const r = rueckzugBereinigen([
      { tag: "2026-12-16", typ: "a", anzahl: 2, an: "x-1", quelle_id: "q-1", ma_id: "m-1" },
      { tag: "2026-12-15", typ: "b", anzahl: 1 }, { tag: "2026-12-16", typ: "b", anzahl: 3 },
    ]);
    expect(r).toEqual({ gelesen: true, zeilen: [{ tag: "15.12.2026", anzahl: 1 }, { tag: "16.12.2026", anzahl: 5 }] });
    expect(JSON.stringify(r)).not.toMatch(/x-1|q-1|m-1|ma_id|quelle_id/);
    for (const d of [null, {}, [{ tag: "2026-12-16", anzahl: -1 }], [{ tag: "x", anzahl: 1 }], [{ tag: "2026-12-16", anzahl: 1.5 }]]) expect(rueckzugBereinigen(d)).toEqual({ gelesen: false });
    expect(rueckzugBereinigen([])).toEqual({ gelesen: true, zeilen: [] });
  });
  it("la lecture : appelle la fonction avec p_von / p_bis ; fonction absente au serveur, erreur ou panne → « nicht gelesen »", async () => {
    const c = client({ data: [{ tag: "2026-12-21", anzahl: 4 }], error: null });
    expect(await rueckzugLesen({ von: "2026-12-15", bis: "2026-12-21", client: c })).toEqual({ gelesen: true, zeilen: [{ tag: "21.12.2026", anzahl: 4 }] });
    expect(c.vu).toEqual([["v2_erinnerungen_zurueckgezogen", { p_von: "2026-12-15", p_bis: "2026-12-21" }]]);
    const fehlt = client({ data: null, error: { code: "PGRST202", message: "Could not find the function" } });
    expect(await rueckzugLesen({ von: "2026-12-15", bis: "2026-12-21", client: fehlt })).toEqual({ gelesen: false });
    expect(await rueckzugLesen({ client: { rpc: async () => { throw new Error("netz"); } } })).toEqual({ gelesen: false });
  });
  it("au montage : clé AUS → rien appelé ; AN → la lecture des 7 jours ; un rejet = « nicht gelesen »", async () => {
    const vu = [];
    expect(rueckzugHolen(false, (z) => { vu.push(z); return { gelesen: true, zeilen: [] }; })).toBeNull();
    expect(vu).toEqual([]);
    expect(await rueckzugHolen(true, (z) => { vu.push(z); return { gelesen: true, zeilen: [] }; }, () => Date.UTC(2026, 11, 21, 10))).toEqual({ gelesen: true, zeilen: [] });
    expect(vu).toEqual([{ von: "2026-12-15", bis: "2026-12-21" }]);
    expect(await rueckzugHolen(true, () => { throw new Error("x"); })).toEqual({ gelesen: false });
    expect(await rueckzugHolen(true, async () => ({ gelesen: "ja" }))).toEqual({ gelesen: false });
  });
  it("l'écran : lecture en cours, non lu, vide, lu (sommes en mots, aucun ✓) ; AUS = la phrase d'hier, à l'octet", () => {
    expect(renderToStaticMarkup(<RueckzugTeil r={null} />)).toContain(TEXT.listeLaedt);
    expect(renderToStaticMarkup(<RueckzugTeil r={{ gelesen: false }} />)).toContain(TEXT.listeNicht);
    expect(renderToStaticMarkup(<RueckzugTeil r={{ gelesen: true, zeilen: [] }} />)).toContain(TEXT.listeLeer);
    const h = renderToStaticMarkup(<RueckzugTeil r={{ gelesen: true, zeilen: [{ tag: "15.12.2026", anzahl: 1 }, { tag: "16.12.2026", anzahl: 5 }] }} />);
    expect(h).toContain("am 15.12.2026: 1 Erinnerung zurückgezogen");
    expect(h).toContain("am 16.12.2026: 5 Erinnerungen zurückgezogen");
    expect(h).not.toMatch(/✓|✔/);
    expect(renderToStaticMarkup(<KanalOrt zustand={() => "aus"} />)).toContain(`<p data-v2kanal-liste="nicht">${TEXT.liste}</p>`);
  });
  it("AN : la section monte la lecture (« wird gelesen » au premier rendu), jamais la phrase d'hier", async () => {
    await ecransV2Laden();
    SK.schalterLeserSetzen(() => FIX);
    const h = renderToStaticMarkup(<KanalOrt zustand={() => "aus"} lesen={() => ({ aus: true })} rueckzug={async () => ({ gelesen: false })} />);
    expect(h).toContain('data-v2kanal-liste="laedt"');
    expect(h).not.toContain(TEXT.liste);
  });
});
