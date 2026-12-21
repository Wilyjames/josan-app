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
import { KanalOrt, KANAL_ORT_CSS, TEXT } from "../KanalOrt1221.jsx";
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
  // K-PS-HOTES L8 (21.12, accord du Chef : KanalOrt1221.jsx inscrit dans V2_HOSTS) — entrée exacte remplacée, plus étroite :
  //  les trois autres fichiers du lot n'importent toujours pas la V2 ; la section : import() seulement, exactement ses deux cibles.
  it("hors la section, aucun fichier du lot n'importe la V2 ; la section : import() seulement, exactement ses cibles", () => {
    for (const f of ["kanalOrt1221.js", "pied1221/kanalOrt.js", "innenPied1221.js"]) expect(readFileSync(resolve(__dirname, "..", f), "utf8"), f).not.toMatch(/(?:\bfrom\s*|\bimport\s*\(\s*|^\s*import\s+)["'][^"']*\/v2\//m);
    const h = readFileSync(resolve(__dirname, "..", "KanalOrt1221.jsx"), "utf8");
    expect(h).not.toMatch(/(?:\bfrom\s*|^\s*import\s+)["'][^"']*\/v2\//m);
    expect([...h.matchAll(/\bimport\s*\(\s*["']\.\.\/\.\.\/v2\/([^"']+)["']/g)].map((m) => m[1]).sort()).toEqual(["ansicht/tausch/TauschVerlauf.jsx", "ansicht/tausch/tauschVerlaufEcht.js"]);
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

// ============================================================
//  ⑥ K-PS-HOTES L8 (21.12, accord du Chef) — clé fix:l8_ecrans_v2_1221.
//   AUS : la section d'avant à l'octet (§4.1 « nicht verfügbar ») ; AN : TauschVerlauf monté avec sa lecture et son droit.
//  DONNÉES INVENTÉES : aucun serveur, aucune écriture.
// ============================================================
describe("⑥ K-PS-HOTES L8 : fix:l8_ecrans_v2_1221", () => {
  const ganz = async (el) => { const { prerender } = await import("react-dom/static"); const { prelude } = await prerender(el); return (await new Response(prelude).text()).split("<!-- -->").join(""); };
  const V = () => import("../KanalOrt1221.jsx");
  it("la clé : littérale, exactement « an », illisible = AUS ; pas de ligne dans plan.js", async () => {
    const { ECRANS_V2_SCHALTER, ecransV2An } = await V();
    expect(ECRANS_V2_SCHALTER).toBe("fix:l8_ecrans_v2_1221");
    expect(ecransV2An((k) => k === ECRANS_V2_SCHALTER)).toBe(true);
    expect(ecransV2An(() => false)).toBe(false);
    expect(ecransV2An(() => { throw new Error("x"); })).toBe(false);
    expect(SCHLUESSEL.map((x) => x.key)).not.toContain(ECRANS_V2_SCHALTER);
  });
  it("AUS : même HTML qu'avec la clé ≠ « an » ; §4.1 « nicht verfügbar »", () => {
    SK.schalterLeserSetzen(() => ({}));
    const a = renderToStaticMarkup(<KanalOrt profil="chefin" zustand={() => "an"} />);
    SK.schalterLeserSetzen(() => ({ "fix:l8_ecrans_v2_1221": "aus" }));
    expect(renderToStaticMarkup(<KanalOrt profil="chefin" zustand={() => "an"} />)).toBe(a);
    expect(a).toContain('data-v2kanal-tausch="nicht-verfuegbar"');
  });
  it("AN : la lecture de l'écran décide (aus / recht / gelesen / nicht) ; TauschVerlauf tel quel ; « nicht verfügbar » absent", async () => {
    const { tauschZustand, ecransV2Laden } = await V();
    expect([tauschZustand(null), tauschZustand({ aus: true }), tauschZustand({ recht: false }), tauschZustand({ recht: true, gelesen: true }), tauschZustand({ recht: true, gelesen: false })]).toEqual(["aus", "aus", "recht", "gelesen", "nicht"]);
    SK.schalterLeserSetzen(() => ({ "fix:l8_ecrans_v2_1221": "an" }));
    const ohne = await ganz(<KanalOrt profil="chefin" zustand={() => "an"} />);
    expect(ohne).not.toContain(TEXT.tauschGesperrt);
    expect(ohne).toContain('data-v2kanal-tausch="aus"');   // concept:v2_tausch_verlauf_1220 AUS : dit, rien lu
    expect(ohne).toContain(TEXT.tauschAus);
    expect(ohne).toContain('data-v2kanal-liste="nicht"');   // relances retirées : aucune lecture (sans hôte possible)
    const m = await ecransV2Laden();
    SK.schalterLeserSetzen(() => ({ "fix:l8_ecrans_v2_1221": "an", "concept:v2_tausch_verlauf_1220": "an" }));
    const r = m.tauschVerlaufLesen({ profil: m.profilAusAkteur({ drole: "chefin" }) });
    const h = await ganz(<KanalOrt profil="chefin" zustand={() => "an"} />);
    expect(h).toContain(`data-v2kanal-tausch="${tauschZustand(r)}"`);
    if (tauschZustand(r) === "gelesen" || tauschZustand(r) === "nicht") expect(h).toContain(await ganz(<m.TauschVerlauf r={r} />));
    expect(h).not.toMatch(/✓|✔/);
  });
});
