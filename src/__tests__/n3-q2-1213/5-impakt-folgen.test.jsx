// ============================================================
//  N3 · reste Q2 (13.12.2026), contre-audit 6.P1 — L'APERÇU D'IMPACT DIT CE QUI SUIT LA PERSONNE : lit, Einweisung,
//  matériel (clé n3:q2_reste_1213 ; le volet lui-même est sous zwilling:modul_band_1213).
//   ① AUS : le volet d'hier — aucune section « Unterkunft, Einweisung, Material », aucune lecture, rendu identique
//      qu'on lui passe des données ou non (le manque : un Tausch se décidait sans voir lit, Einweisung, matériel)
//   ② AN, Tausch : lit du repreneur au mauvais chantier, lit du partant qui reste, Einweisung Pflicht non erfasst,
//      matériel remis au partant ; confirmations et absences dites, jamais inventées
//   ③ AN, Plan senden : Schicht à Einweisung obligatoire non faite (compte des personnes), matériel nommé pour un absent
//   ④ AN, Bestätigung (refus) : le lit reste gebucht ; Unterkünfte non lues → « nicht geprüft », jamais « ok »
//   ⑤ le rendu réel, volet d'hier et premium, clair/sombre par jetons ; le lecteur lit une fois par semaine
//  Données INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import * as F from "../../data/backendFlag.js";
import ImpaktVorschau from "../../modules/zwillingRegler/etape5/ImpaktVorschau.jsx";
import { planSchicht, wechselFolgen, tauschWechsel, einsaetzeWechsel, q2ImpaktAn, einsatzOrt } from "../../modules/zwillingRegler/q2rest/impaktFolgen.js";
import { folgenDatenLesen, gesteQuelle, folgenAus } from "../../modules/zwillingRegler/q2rest/impaktFolgenLesen.js";

afterEach(() => F._readFromFuerBank({}));
const AN = { "n3:q2_reste_1213": "an" };

const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
const zeile = (d, name, fn, maId) => ({ perDay: Array.from({ length: 7 }, (_, t) => (t === d ? { funktion: fn, gemeldet: name, abgerechnet: "", auto: "", maId, abMaId: "" } : leer())) });
const woche = ({ pflicht = true, status = "", mat = [] } = {}) => ({ tag: "KW51", monday: "2026-12-14", blocks: [{
  titles: ["", "", "Bf Talheim", "", "", "", ""], addr: "Bahnhofstr. 1, 74388 Talheim",
  days: Array.from({ length: 7 }, (_, d) => (d === 2 ? { uhrzeit: "06:00-14:00", z: { einweisung: { ...(pflicht ? { pflicht: true } : {}), ...(status ? { status } : {}) } } } : {})),
  pers: [zeile(2, "Lio Fenn", "300 SAS", "t-lio"), zeile(2, "Ina Kessler", "300 SAS", "t-ina")], mat }] });
const UK = [
  { id: "u1", name: "Pension Talblick", baustelle: "Bf Talheim", belegungen: [{ id: "b1", maId: "t-lio", name: "Lio Fenn", von: "2026-12-14", bis: "2026-12-18" }] },
  { id: "u2", name: "Haus am Ring", baustelle: "Bf Neckarau", belegungen: [{ id: "b2", maId: "t-ole", name: "Ole Brandt", von: "2026-12-14", bis: "2026-12-18" }] },
];
const TAUSCH = { id: "t1", typ: "tausch", status: "beantragt", name: "Lio Fenn", mitarbeiterId: "t-lio", zielMitarbeiterId: "t-ole", zielName: "Ole Brandt",
  schichtRef: { weekTag: "KW51", block: 0, tag: 2, pi: 0 } };
const MAT = [{ tag: 2, name: "Funkgerät", menge: "1", status: "", standort: "", empfaenger: "Lio Fenn", empfaengerId: "t-lio", einheit: "Stk" }];
const W = (w) => new Map([["KW51", w]]);
const texte = (l) => l.map((f) => `${f.art}|${f.ton}|${f.text}`).join("\n");
const vorschau = (extra = {}) => r(h(ImpaktVorschau, { geste: "tausch", antrag: TAUSCH, an: true, welt: null, profil: "", lektionen: [], ...extra }));

describe("① AUS — le volet d'hier, rien lu", () => {
  it("aucune section, aucune lecture, rendu identique avec ou sans données", () => {
    expect(q2ImpaktAn()).toBe(false);
    const ohne = vorschau();
    const mit = vorschau({ folgenDaten: { wochen: W(woche({ mat: MAT })), unterkuenfte: UK } });
    expect(ohne).toBe(mit);
    expect(ohne).not.toContain("zwilling.impakt.folgen");
    expect(ohne).not.toContain("Einweisung Pflicht");
    expect(ohne).not.toContain("Bett");
  });
  it("le lecteur n'est jamais appelé sous AUS (la scène n'a pas de données : seule la lecture pourrait les fournir)", () => {
    const html = vorschau({ q2an: undefined });
    expect(html).not.toContain("werden geprüft");
  });
});

describe("② AN, Tausch — les trois conséquences", () => {
  it("planSchicht lit Einweisung, matériel du jour, personnes", () => {
    const s = planSchicht(woche({ mat: MAT }), 0, 2);
    expect(s).toMatchObject({ datum: "2026-12-16", baustelle: "Bf Talheim", einweisungPflicht: true, einweisungStatus: "" });
    expect(s.mat).toHaveLength(1);
    expect(s.personen.map((p) => p.name)).toEqual(["Lio Fenn", "Ina Kessler"]);
    expect(planSchicht(woche(), 0, 5)).toMatchObject({ einweisungPflicht: false });
    expect(planSchicht(woche(), 3, 2)).toBeNull();
  });
  it("lit au mauvais chantier, lit qui reste, Einweisung non erfasst, matériel remis au partant", () => {
    const { folgen } = wechselFolgen({ wechsel: tauschWechsel(TAUSCH, W(woche({ mat: MAT }))), unterkuenfte: UK });
    const t = texte(folgen);
    expect(t).toContain("unterkunft|warn|Ole Brandt hat am 16.12. ein Bett in Haus am Ring (Baustelle Bf Neckarau) — passt nicht zur Schicht auf Bf Talheim.");
    expect(t).toContain("unterkunft|warn|Lio Fenn verlässt die Schicht, das Bett in Pension Talblick am 16.12. bleibt gebucht");
    expect(t).toContain("einweisung|warn|Auf Bf Talheim am 16.12. ist eine Einweisung Pflicht — für Ole Brandt ist auf dieser Schicht keine Einweisung erfasst.");
    expect(t).toContain("material|warn|„Funkgerät“ (1 Stk) ist Lio Fenn zugeteilt — geht nicht von selbst an Ole Brandt über.");
    expect(folgen.every((f, i) => i === 0 || ["gefahr", "warn", "ungemessen", "info", "ok"].indexOf(folgen[i - 1].ton) <= ["gefahr", "warn", "ungemessen", "info", "ok"].indexOf(f.ton))).toBe(true);
  });
  it("Einweisung confirmée → ok ; pas de Pflicht → rien ; matériel sans destinataire → aucune phrase", () => {
    const best = wechselFolgen({ wechsel: tauschWechsel({ ...TAUSCH, einweisungBestaetigt: { von: "Einsatzleitung" } }, W(woche())), unterkuenfte: UK });
    expect(texte(best.folgen)).toContain("einweisung|ok|Einweisung von Ole Brandt für Bf Talheim am 16.12. ist erfasst.");
    const ohne = wechselFolgen({ wechsel: tauschWechsel(TAUSCH, W(woche({ pflicht: false, mat: [{ ...MAT[0], empfaenger: "", empfaengerId: "" }] }))), unterkuenfte: UK });
    expect(ohne.folgen.some((f) => f.art === "einweisung" || f.art === "material")).toBe(false);
  });
  it("Tausch sans collègue nommé : l'Einweisung est exigée de qui reprendra ; lit qui correspond → ok", () => {
    const egal = wechselFolgen({ wechsel: tauschWechsel({ ...TAUSCH, zielMitarbeiterId: null, zielName: "" }, W(woche())), unterkuenfte: UK });
    expect(texte(egal.folgen)).toContain("wer die Schicht übernimmt, braucht eine erfasste Einweisung");
    const UK2 = [{ ...UK[1], baustelle: "Bf Talheim" }];
    const gut = wechselFolgen({ wechsel: tauschWechsel(TAUSCH, W(woche({ pflicht: false }))), unterkuenfte: UK2 });
    expect(texte(gut.folgen)).toContain("unterkunft|ok|Ole Brandt hat am 16.12. ein Bett in Haus am Ring — passt zur Baustelle Bf Talheim.");
    const kein = wechselFolgen({ wechsel: tauschWechsel(TAUSCH, W(woche({ pflicht: false }))), unterkuenfte: [] });
    expect(texte(kein.folgen)).toContain("unterkunft|info|Ole Brandt hat am 16.12. kein Bett gebucht");
  });
});

describe("③ AN, Plan senden", () => {
  const eins = [{ id: "KW51_0_2_0", name: "Lio Fenn", maId: "t-lio" }, { id: "KW51_0_2_1", name: "Ina Kessler", maId: "t-ina" }];
  it("Einweisung obligatoire non faite : une phrase par Schicht, avec le compte ; faite → rien", () => {
    expect(einsatzOrt(eins[0])).toEqual({ weekTag: "KW51", block: 0, tag: 2 });
    const f = wechselFolgen({ wechsel: einsaetzeWechsel(eins, W(woche())), unterkuenfte: UK, modus: "senden" });
    expect(texte(f.folgen)).toContain("einweisung|warn|Auf Bf Talheim am 16.12. ist eine Einweisung Pflicht und noch nicht erfasst — 2 Personen gehen mit diesem Plan hinaus.");
    expect(f.folgen.some((x) => x.ton === "ok" || x.ton === "info")).toBe(false);   // senden : seulement les désaccords
    const fertig = wechselFolgen({ wechsel: einsaetzeWechsel(eins, W(woche({ status: "erfolgt" }))), unterkuenfte: UK, modus: "senden" });
    expect(fertig.folgen.some((x) => x.art === "einweisung")).toBe(false);
  });
  it("matériel nommé pour quelqu'un qui n'est pas sur la Schicht", () => {
    const m = [{ ...MAT[0], empfaenger: "Ole Brandt", empfaengerId: "t-ole" }];
    const f = wechselFolgen({ wechsel: einsaetzeWechsel(eins, W(woche({ pflicht: false, mat: m }))), unterkuenfte: UK, modus: "senden" });
    expect(texte(f.folgen)).toContain("material|warn|„Funkgerät“ (1 Stk) ist Ole Brandt zugeteilt — am 16.12. steht Ole Brandt nicht auf Bf Talheim im Plan.");
    const gut = wechselFolgen({ wechsel: einsaetzeWechsel(eins, W(woche({ pflicht: false, mat: MAT }))), unterkuenfte: UK, modus: "senden" });
    expect(gut.folgen).toEqual([]);
  });
});

describe("④ AN, Bestätigung (refus) et lectures manquantes", () => {
  it("refus : le lit reste gebucht ; Unterkünfte non lues → « nicht geprüft »", () => {
    const q = gesteQuelle({ geste: "bestaetigung", einsaetze: [{ id: "KW51_0_2_0", name: "Lio Fenn", maId: "t-lio" }] });
    expect(q.modus).toBe("ablehnen");
    const f = folgenAus(q, { wochen: W(woche({ pflicht: false })), unterkuenfte: UK });
    expect(texte(f.folgen)).toContain("Lio Fenn verlässt die Schicht, das Bett in Pension Talblick am 16.12. bleibt gebucht");
    const n = folgenAus(q, { wochen: W(woche({ pflicht: false })), unterkuenfte: null });
    expect(texte(n.folgen)).toBe("unterkunft|ungemessen|Unterkünfte nicht gelesen — Betten nicht geprüft.");
    const ohnePlan = folgenAus(q, { wochen: new Map(), unterkuenfte: UK });
    expect(ohnePlan.gelesen.plan).toBe(false);
  });
  it("un geste sans changement de personne (Freigabe, Schicht-Detail) n'a pas de source", () => {
    expect(gesteQuelle({ geste: "freigabe" })).toBeNull();
    expect(gesteQuelle({ geste: "tausch", antrag: { typ: "vorschuss" } })).toBeNull();
  });
  it("le lecteur lit une fois par semaine, et une lecture tombée rend null", async () => {
    const woche1 = vi.fn(async () => woche());
    const d = await folgenDatenLesen(["KW51", "KW51", ""], { leser: { woche: woche1, unterkuenfte: async () => { throw new Error("x"); } } });
    expect(woche1).toHaveBeenCalledTimes(1);
    expect(d.wochen.get("KW51").blocks).toHaveLength(1);
    expect(d.unterkuenfte).toBeNull();
  });
});

describe("⑤ AN — le rendu réel dans le volet", () => {
  const daten = { wochen: W(woche({ mat: MAT })), unterkuenfte: UK };
  it("volet d'hier : section, pastilles par sorte, ligne repliée « Folgen prüfen »", () => {
    F._readFromFuerBank(AN);
    const html = vorschau({ folgenDaten: daten });
    expect(html).toContain('data-anker="zwilling.impakt.folgen"');
    expect(html).toContain("Unterkunft, Einweisung, Material");
    expect(html).toContain("4 Folgen prüfen");
    expect(html).toContain("passt nicht zur Schicht auf Bf Talheim");
    expect(html).not.toMatch(/<select|type="date"|undefined|NaN|\[object/);
  });
  it("premium : mêmes phrases, statuts forme + mot", () => {
    F._readFromFuerBank({ ...AN, "zwilling:premium_ueberall_1213": "an" });
    const html = vorschau({ folgenDaten: daten });
    expect(html).toContain('data-anker="zwilling.impakt.folgen"');
    expect(html).toContain("prüfen");
    expect(html).toContain("für Ole Brandt ist auf dieser Schicht keine Einweisung erfasst");
  });
  it("plan non lu / rien de touché : la phrase le dit", () => {
    F._readFromFuerBank(AN);
    expect(vorschau({ folgenDaten: { wochen: new Map(), unterkuenfte: UK } })).toContain("Plan dieser Schicht nicht gelesen");
    const UK2 = [{ ...UK[0], belegungen: [] }];
    const html = vorschau({ antrag: { ...TAUSCH, zielMitarbeiterId: "t-ina", zielName: "Ina Kessler", einweisungBestaetigt: { von: "EL" } }, folgenDaten: { wochen: W(woche({ pflicht: false })), unterkuenfte: UK2 } });
    expect(html).toContain("Ina Kessler hat am 16.12. kein Bett gebucht");
  });
});
