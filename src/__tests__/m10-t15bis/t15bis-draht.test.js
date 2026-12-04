// ============================================================
//  M10 · LOT T15-bis (04.12.2026, décision M10 59) — LE BANC PUR du lien S104 (Schicht « Problem » lue au SERVEUR,
//  jumeau de S22). DONNÉES INVENTÉES (sids « s1-t15b-* »). Aucun nom de personne, aucune donnée de paie.
//   ① AUS : le catalogue d'hier, LE MÊME OBJET ; aucun lien ; la clé : seul « an » (carte) ou true (lecteur)
//   ② AN : S104 à la FIN du catalogue, jamais deux fois ; même Ablauf que S22 ; le noyau l'accepte (aucun constat)
//   ③ l'id S104 est LIBRE dans tous les catalogues d'hier (QE, T4+T5, T15) : une collision à l'intégration rougit ici
//   ④ la chaîne : le groupe « plan » (déjà appelé) → ereignisseSammeln → netzLauf : « starten » problem_baustelle,
//      niveau ≤ 1, seulement après le « Ja » ; le type de fait est celui que rend la migration
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import { netzLauf, ereignisseSammeln, NETZ_EREIGNIS_GRUPPEN, zeileFehler } from "../../lib/zwilling/netzLauf.js";
import { drahtKatalog, DRAHT_VORSCHLAEGE, DRAHT_T45_SCHALTER } from "../../lib/zwilling/drahtVorschlaege.js";
import { DRAHT_T15_1204 } from "../../lib/zwilling/drahtT15.js";
import { verdrahten } from "../../lib/zwilling/verdrahtungKern.js";
import KERN from "../../lib/zwilling/netzKern.gen.json";
import MODELLE from "../../lib/zwilling/katalogModelle.gen.json";
import { T15BIS_SCHALTER, T15BIS_FAKTEN, DRAHT_T15BIS_1204, t15bisSchalter, drahtKatalogT15bis, t15bisDraht } from "../../lib/zwilling/drahtT15bis.js";

const T45_AN = Object.fromEntries(Object.values(DRAHT_T45_SCHALTER).map((k) => [k, true]));
const FAKT = T15BIS_FAKTEN.S22;
const FAKTEN = [{ typ: FAKT, objekt: "s1-t15b-a" }, { typ: FAKT, objekt: "s0-1a2b3c4d" }];
const lage = (extra = {}) => ({ heute: "2026-12-04", feiertage: [],
  funktionen: ["einsatzleitung", "teamleiter", "verwaltung"].map((id, i) => ({ id, name: id, position: i + 1 })),
  aufgaben: [], ablaeufe: MODELLE.modelle, glocken: [], dossiers: [],
  entscheidungen: [{ draht_id: "S104", entscheidung: "ja", stufe: 1 }], ereignisse: FAKTEN, ...extra });

describe("T15-bis · ① AUS : hier, le même objet", () => {
  it("la clé : seul « an » (carte) ou true (lecteur) allume ; toute erreur = AUS", () => {
    expect(T15BIS_SCHALTER).toBe("netz:signale_server_plan_1204");
    for (const x of [undefined, null, {}, [], "an", { [T15BIS_SCHALTER]: "AN" }, { [T15BIS_SCHALTER]: true }, { [T15BIS_SCHALTER]: "aus" }, () => "an", () => { throw new Error("x"); }])
      expect(t15bisSchalter(x), String(x)).toBe(false);
    expect(t15bisSchalter({ [T15BIS_SCHALTER]: "an" })).toBe(true);
    expect(t15bisSchalter((k) => k === T15BIS_SCHALTER)).toBe(true);
  });
  it("clé AUS : chaque catalogue d'hier rendu tel quel (même objet) ; aucun lien", () => {
    for (const basis of [DRAHT_VORSCHLAEGE, drahtKatalog(false), drahtKatalog(true), drahtKatalog(true, T45_AN)]) {
      expect(drahtKatalogT15bis(basis, false)).toBe(basis);
      expect(drahtKatalogT15bis(basis, t15bisSchalter({}))).toBe(basis);
    }
    expect(drahtKatalogT15bis(null, true)).toBe(null);
    expect(t15bisDraht("S104", false)).toBeUndefined();
  });
});

describe("T15-bis · ② AN", () => {
  it("S104 à la fin, jamais deux fois ; même Ablauf que S22 ; jumeau de S22", () => {
    const basis = drahtKatalog(true, T45_AN);
    const k = drahtKatalogT15bis(basis, true);
    expect(k.slice(0, -DRAHT_T15BIS_1204.length)).toEqual(basis);   // M40-T15C : un lien par règle portée (S104, S105…), tous à la fin, dans l'ordre
    expect(k.slice(-DRAHT_T15BIS_1204.length)).toEqual([...DRAHT_T15BIS_1204]);
    expect(k.at(-DRAHT_T15BIS_1204.length)).toBe(DRAHT_T15BIS_1204[0]);
    expect(Object.isFrozen(k)).toBe(true);
    expect(drahtKatalogT15bis(k, true)).toBe(k);
    const s22 = DRAHT_VORSCHLAEGE.find((d) => d.id === "S22");
    expect(s22.von).toBe("regel:schicht_problem");
    expect(DRAHT_T15BIS_1204[0]).toMatchObject({ id: "S104", von: `ereignis:${FAKT}`, nach: s22.nach, wirkung: "startet", zwilling: "S22" });
    expect(DRAHT_T15BIS_1204[0].schutz).toBeUndefined();
    expect(t15bisDraht("S104", true)).toBe(DRAHT_T15BIS_1204[0]);
    expect(t15bisDraht("S22", true)).toBeUndefined();
  });
  it("S105 (M40-T15C) : jumeau de S57, même Ablauf, fait plan:fahrzeug_bedarf ; chaque lien T15-bis vise l'Ablauf de son jumeau", () => {
    const s105 = DRAHT_T15BIS_1204.find((d) => d.id === "S105");
    const s57 = DRAHT_VORSCHLAEGE.find((d) => d.id === "S57");
    expect(s57.von).toBe("regel:fahrzeug_bedarf");
    expect(s105).toMatchObject({ von: "ereignis:plan:fahrzeug_bedarf", nach: s57.nach, wirkung: "startet", zwilling: "S57" });
    expect(s105.schutz).toBeUndefined();
    for (const d of DRAHT_T15BIS_1204) expect(d.nach, d.id).toBe(DRAHT_VORSCHLAEGE.find((x) => x.id === d.zwilling).nach);
    expect(new Set(DRAHT_T15BIS_1204.map((d) => d.id)).size).toBe(DRAHT_T15BIS_1204.length);
    expect(Object.values(T15BIS_FAKTEN).map((f) => `ereignis:${f}`)).toEqual(DRAHT_T15BIS_1204.map((d) => d.von));
    const mig = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261204202110_netz_signale_server_plan_s57.sql"), "utf8");
    expect(mig).toContain(`'typ', '${T15BIS_FAKTEN.S57}'`);
    expect(t15bisDraht("S105", true)).toBe(s105);
    expect(t15bisDraht("S105", false)).toBeUndefined();
  });
  it("S106 (M40-T15C) : jumeau de S90, même Ablauf, fait plan:unterkunft_fehlt (repli sans Stamm)", () => {
    const s106 = DRAHT_T15BIS_1204.find((d) => d.id === "S106");
    const s90 = DRAHT_VORSCHLAEGE.find((d) => d.id === "S90");
    expect(s90.von).toBe("regel:unterkunft_fehlt");
    expect(s106).toMatchObject({ von: "ereignis:plan:unterkunft_fehlt", nach: s90.nach, wirkung: "startet", zwilling: "S90" });
    const mig = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261204202120_netz_signale_server_plan_s90.sql"), "utf8");
    expect(mig).toContain(`'typ', '${T15BIS_FAKTEN.S90}'`);
    const k = drahtKatalogT15bis(drahtKatalog(false), true);
    const F = [{ typ: T15BIS_FAKTEN.S90, objekt: "ma-t15c-2.20261130" }];
    const z = netzLauf({ lage: lage({ ereignisse: F, entscheidungen: [{ draht_id: "S106", entscheidung: "ja", stufe: 1 }] }), register: KERN.register, vorschlaege: k })
      .zeilen.filter((x) => x.draht_id === "S106");
    expect(z.length).toBe(1);
    expect(z[0]).toMatchObject({ tun: "starten", ablauf_id: "unterkunft" });
    expect(z[0].stufe <= 1 && zeileFehler(z[0]) === null).toBe(true);
    expect(netzLauf({ lage: lage({ ereignisse: F, entscheidungen: [] }), register: KERN.register, vorschlaege: k }).zeilen.filter((x) => x.draht_id === "S106")).toEqual([]);
  });
  it("S107 (M40-T15C) : jumeau de S70, même Ablauf, fait plan:fahrt_nach_planaenderung (objet = l'id du covoiturage)", () => {
    const s107 = DRAHT_T15BIS_1204.find((d) => d.id === "S107");
    const s70 = DRAHT_VORSCHLAEGE.find((d) => d.id === "S70");
    expect(s70.von).toBe("regel:fahrt_nach_planaenderung");
    expect(s107).toMatchObject({ von: "ereignis:plan:fahrt_nach_planaenderung", nach: s70.nach, wirkung: "startet", zwilling: "S70" });
    const mig = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261204202130_netz_signale_server_plan_s70.sql"), "utf8");
    expect(mig).toContain(`'typ', '${T15BIS_FAKTEN.S70}'`);
    const k = drahtKatalogT15bis(drahtKatalog(false), true);
    const F = [{ typ: T15BIS_FAKTEN.S70, objekt: "fg-t15c-1" }];
    const z = netzLauf({ lage: lage({ ereignisse: F, entscheidungen: [{ draht_id: "S107", entscheidung: "ja", stufe: 1 }] }), register: KERN.register, vorschlaege: k })
      .zeilen.filter((x) => x.draht_id === "S107");
    expect(z.length).toBe(1);
    expect(z[0]).toMatchObject({ tun: "starten", ablauf_id: "fahrgemeinschaft_ausfall" });
    expect(z[0].stufe <= 1 && zeileFehler(z[0]) === null).toBe(true);
    expect(netzLauf({ lage: lage({ ereignisse: F, entscheidungen: [] }), register: KERN.register, vorschlaege: k }).zeilen.filter((x) => x.draht_id === "S107")).toEqual([]);
  });
  it("S108 (M40-T15C) : jumeau de S80, même Ablauf, fait plan:material_nicht_bereit (objet = état.id du signalement)", () => {
    const s108 = DRAHT_T15BIS_1204.find((d) => d.id === "S108");
    const s80 = DRAHT_VORSCHLAEGE.find((d) => d.id === "S80");
    expect(s80.von).toBe("regel:material_nicht_bereit");
    expect(s108).toMatchObject({ von: "ereignis:plan:material_nicht_bereit", nach: s80.nach, wirkung: "startet", zwilling: "S80" });
    const mig = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261204202140_netz_signale_server_plan_s80.sql"), "utf8");
    expect(mig).toContain(`'typ', '${T15BIS_FAKTEN.S80}'`);
    const k = drahtKatalogT15bis(drahtKatalog(false), true);
    for (const objekt of ["fremd.ne-t15c-1", "unbekannt.ne-t15c-2", "eigentum_ungemessen.ne-t15c-3", "josan.ne-t15c-4"]) {
      const F = [{ typ: T15BIS_FAKTEN.S80, objekt }];
      const z = netzLauf({ lage: lage({ ereignisse: F, entscheidungen: [{ draht_id: "S108", entscheidung: "ja", stufe: 1 }] }), register: KERN.register, vorschlaege: k })
        .zeilen.filter((x) => x.draht_id === "S108");
      expect(z.length, objekt).toBe(1);
      expect(z[0], objekt).toMatchObject({ tun: "starten", ablauf_id: "material_verlust" });
      expect(z[0].stufe <= 1 && zeileFehler(z[0]) === null, objekt).toBe(true);
      expect(netzLauf({ lage: lage({ ereignisse: F, entscheidungen: [] }), register: KERN.register, vorschlaege: k }).zeilen.filter((x) => x.draht_id === "S108")).toEqual([]);
    }
  });
  it("S108 · D25 ÉCART ÉCRIT : l'état change (eigentum_ungemessen → fremd) → objet NEUF → seconde proposition alors qu'un dossier tourne", () => {
    const k = drahtKatalogT15bis(drahtKatalog(false), true);
    const alt = "eigentum_ungemessen.ne-t15c-1", neu = "fremd.ne-t15c-1";
    const dossiers = [{ id: "d-t15c-1", modell: "material_verlust", anlass: alt, schritte: [{ nr: 1, stand: "offen" }] }];
    const lauf = (objekt) => netzLauf({ lage: lage({ ereignisse: [{ typ: T15BIS_FAKTEN.S80, objekt }], dossiers,
      entscheidungen: [{ draht_id: "S108", entscheidung: "ja", stufe: 1 }] }), register: KERN.register, vorschlaege: k }).zeilen.filter((x) => x.draht_id === "S108");
    expect(lauf(alt)).toEqual([]);                                   // même objet : le dossier ouvert est reconnu
    expect(lauf(neu).map((z) => z.tun)).toEqual(["starten"]);        // objet neuf : une seconde proposition (le navigateur garde sa clé)
  });
  it("le noyau (verdrahten) accepte S104 ; l'Ablauf visé existe en prod", () => {
    expect(MODELLE.modelle.some((m) => m.id === "problem_baustelle" && !m.archiviert)).toBe(true);
    const l = lage();
    const v = verdrahten({ funktionen: l.funktionen, aufgaben: [], ablaeufe: l.ablaeufe, draehte: drahtKatalogT15bis(drahtKatalog(false), true), stichtag: l.heute, register: KERN.register });
    expect((v.befunde || []).filter((b) => b.draht === "S104")).toEqual([]);
    expect((v.befunde || []).filter((b) => DRAHT_T15BIS_1204.some((d) => d.id === b.draht))).toEqual([]);   // M40-T15C : S105 aussi
    for (const d of DRAHT_T15BIS_1204) expect(MODELLE.modelle.some((m) => m.id === d.nach && !m.archiviert), d.id).toBe(true);
  });
});

describe("T15-bis · ③ l'id est libre", () => {
  it("S104 n'existe dans aucun catalogue d'hier (QE, T4+T5, T15) ; aucun lookbehind", () => {
    const ids = new Set([...drahtKatalog(true, T45_AN), ...DRAHT_T15_1204].map((d) => d.id));
    expect(ids.has("S104")).toBe(false);
    for (const d of DRAHT_T15BIS_1204) expect(ids.has(d.id), d.id).toBe(false);   // M40-T15C : S105…
    const src = fs.readFileSync(path.join(process.cwd(), "src/lib/zwilling/drahtT15bis.js"), "utf8");
    expect(src).not.toMatch(/\(\?<[=!]/);
  });
});

describe("T15-bis · ④ la chaîne : un fait, une proposition, niveau ≤ 1, après le « Ja »", () => {
  it("le type du fait est celui que rend la migration ; il passe ereignisseSammeln par le groupe « plan » (déjà appelé)", () => {
    const mig = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261204202100_netz_signale_server_plan.sql"), "utf8");
    expect(mig).toContain(`'typ', '${FAKT}'`);
    expect(NETZ_EREIGNIS_GRUPPEN).toContain("plan");
    const s = ereignisseSammeln([{ gruppe: "plan", data: [...FAKTEN, { typ: FAKT, objekt: "s1 kaputt" }], error: false }], NETZ_EREIGNIS_GRUPPEN);
    expect(s.ereignisse).toEqual(FAKTEN);
  });
  it("netzLauf : S104 « starten » problem_baustelle, niveau ≤ 1 ; sans « Ja » ou « Nein » : rien ; clé AUS : rien", () => {
    const k = drahtKatalogT15bis(drahtKatalog(false), true);
    const r = netzLauf({ lage: lage(), register: KERN.register, vorschlaege: k });
    const s104 = r.zeilen.filter((z) => z.draht_id === "S104");
    expect(s104.length).toBe(2);
    expect(s104.every((z) => z.tun === "starten" && z.ablauf_id === "problem_baustelle" && z.stufe <= 1)).toBe(true);
    expect(s104.map(zeileFehler)).toEqual([null, null]);
    expect(netzLauf({ lage: lage({ entscheidungen: [] }), register: KERN.register, vorschlaege: k }).zeilen.filter((z) => z.draht_id === "S104")).toEqual([]);
    expect(netzLauf({ lage: lage({ entscheidungen: [{ draht_id: "S104", entscheidung: "nein", stufe: 1 }] }), register: KERN.register, vorschlaege: k }).zeilen.filter((z) => z.draht_id === "S104")).toEqual([]);
    expect(netzLauf({ lage: lage(), register: KERN.register, vorschlaege: drahtKatalogT15bis(drahtKatalog(false), false) }).zeilen.filter((z) => z.draht_id === "S104")).toEqual([]);
  });
  it("netzLauf : S105 (M40-T15C) « starten » fahrzeug_nehmen, niveau ≤ 1, seulement après le « Ja » ; clé AUS : rien", () => {
    const k = drahtKatalogT15bis(drahtKatalog(false), true);
    const F57 = [{ typ: T15BIS_FAKTEN.S57, objekt: "ma-t15c-1.20261130" }];
    const l = (e) => lage({ ereignisse: F57, entscheidungen: e });
    const z = netzLauf({ lage: l([{ draht_id: "S105", entscheidung: "ja", stufe: 1 }]), register: KERN.register, vorschlaege: k }).zeilen.filter((x) => x.draht_id === "S105");
    expect(z.length).toBe(1);
    expect(z[0]).toMatchObject({ tun: "starten", ablauf_id: "fahrzeug_nehmen" });
    expect(z[0].stufe <= 1 && zeileFehler(z[0]) === null).toBe(true);
    expect(netzLauf({ lage: l([]), register: KERN.register, vorschlaege: k }).zeilen.filter((x) => x.draht_id === "S105")).toEqual([]);
    expect(netzLauf({ lage: l([{ draht_id: "S105", entscheidung: "ja", stufe: 1 }]), register: KERN.register, vorschlaege: drahtKatalogT15bis(drahtKatalog(false), false) })
      .zeilen.filter((x) => x.draht_id === "S105")).toEqual([]);
    const s = ereignisseSammeln([{ gruppe: "plan", data: [...F57, { typ: T15BIS_FAKTEN.S57, objekt: "ma t15c.20261130" }], error: false }], NETZ_EREIGNIS_GRUPPEN);
    expect(s.ereignisse).toEqual(F57);
  });
});
