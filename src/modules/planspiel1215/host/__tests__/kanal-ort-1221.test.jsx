// ============================================================
//  L8 P-V2-KANAL-ORT · 21.12.2026 (C3, ordre n°138) — banc de planspiel:v2_kanal_ort_1221.
//   ① la clé : littérale, exactement « an » ; une ligne dans v2/pilot/plan.js ; une fiche avec son retour ; le pied au registre ;
//   ② AUS : l'intérieur de « Kommunikation » s'ouvre sans pied (aucun prop `fuss`) ;
//   ③ AN : « Kommunikation » (ort.kanal) reçoit le pied, avec le profil de la ville ; un autre lieu : rien ;
//   ④ la section : TauschVerlauf monté tel quel (lu / non lu), clé de l'écran AUS → « ausgeschaltet », sans droit → refus dit ;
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
  it("TauschVerlauf lu : monté tel quel, les quatre états ; aucun ✓", () => {
    const r = { aus: false, recht: true, gelesen: true, text: "1 Tausch gelesen", zeilen: [{ tag: "15.12.2026", stand: "imPlan", abschluss: true,
      schritte: [{ name: "Zustimmung", stand: "erreicht" }, { name: "Im Plan", stand: "erreicht" }, { name: "Bestätigung an die Mitarbeiter", stand: "nicht gelesen" }, { name: "Ergebnis", stand: "nicht gelesen" }] }] };
    const h = renderToStaticMarkup(<KanalOrt profil="chefin" lesen={() => r} zustand={an} />);
    expect(h).toContain('data-v2kanal-tausch="gelesen"');
    expect(h).toContain("data-v2-tausch-verlauf");
    expect(h).toContain("Bestätigung an die Mitarbeiter · nicht gelesen");
    expect(h).toContain('data-v2kanal-sofort="an"');
    expect(h).toContain(TEXT.sofortAn);
    expect(h).toContain('data-v2kanal-liste="nicht"');
    expect(h).not.toMatch(/✓|✔/);
  });
  it("non lu : « nicht gelesen » de l'écran ; clé de l'écran AUS ; sans droit", () => {
    expect(renderToStaticMarkup(<KanalOrt lesen={() => ({ aus: false, recht: true, gelesen: false, text: "Tausch: nicht gelesen" })} zustand={aus} />)).toContain("data-v2-nicht-gelesen");
    const a = renderToStaticMarkup(<KanalOrt lesen={() => ({ aus: true })} zustand={aus} />);
    expect(a).toContain(TEXT.tauschAus);
    expect(a).toContain('data-v2kanal-sofort="aus"');
    expect(a).toContain(TEXT.sofortAus);
    expect(renderToStaticMarkup(<KanalOrt lesen={() => ({ aus: false, recht: false })} zustand={aus} />)).toContain(TEXT.tauschRecht);
    expect(renderToStaticMarkup(<KanalOrt lesen={() => { throw new Error("x"); }} zustand={() => { throw new Error("y"); }} />)).toContain(TEXT.tauschAus);
  });
  it("le profil de la ville est passé au droit de l'écran", () => {
    const vu = [];
    renderToStaticMarkup(<KanalOrt profil="chefin" lesen={(o) => { vu.push(o); return { aus: true }; }} zustand={aus} />);
    expect(vu[0]).toHaveProperty("profil");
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
