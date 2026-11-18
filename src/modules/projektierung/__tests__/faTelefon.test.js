// ============================================================
//  PROJEKTIERUNG · LE TÉLÉPHONE DE L'ABSCHNITT 1, RETENU SUR L'APPAREIL (banc)
//
//  Le propriétaire, 17.11.2026 : « c'est le système qui remplit l'Abschnitt 1 », « automatiquement ».
//  La ligne « Telefon-Nr. » : tapée une fois, retenue sur l'appareil pour le compte, proposée ensuite.
//  Derrière la clé projektierung:fa_telefon_merken, éteinte par défaut. Données inventées.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { FA_TELEFON_PRAEFIX, telefonGemerkt, telefonMerken, telefonOk } from "../faTelefon.js";
import { faAbschnitt1 } from "../faAbschnitt1.js";
import { SCHALTER_FA_TELEFON_MERKEN, faTelefonMerkenAn } from "../schalter.js";
import FaAbschnitt1 from "../components/FaAbschnitt1.jsx";
import { agl, ngl, rechnen } from "./szenarienFixture.js";

const KONTO = "planung@banc.example";
const NUMMER = "+49 151 0000 0000";
function lager(anfang = {}) {
  const m = new Map(Object.entries(anfang));
  return { m, getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: (k) => { m.delete(k); } };
}
function fall() {
  const r = rechnen({ gleise: [
    agl({ name: "XMS / Bf Musterstadt, Gleis 302", km: [71.44, 72.043] }),
    ngl({ nr: 1, name: "XMS / Bf Musterstadt, Gleis 303", km: [71.44, 72.043], massnahme: 1, v: 0 }),
    ngl({ nr: 2, name: "XMS / Bf Musterstadt, Gleis 101", km: [71.44, 72.043], massnahme: 2, v: 60 }),
  ] });
  return { modell: r.modell, plan: r.plan };
}
const html = (f, mehr = {}) => renderToStaticMarkup(createElement(FaAbschnitt1, { plan: f.plan, modell: f.modell, optionen: {}, setzen: () => true, heute: "2026-11-18", akteurEmail: KONTO, ...mehr }));

afterEach(() => { _readFromFuerBank(null); vi.unstubAllGlobals(); });

describe("① un numéro, et rien d'autre", () => {
  it("chiffres, espaces et signes d'un numéro ; de 5 à 20 chiffres", () => {
    for (const ok of [NUMMER, "0151 00000000", "(06157) 00 00-0", "06157/000000", "+49.151.000.000"]) expect(telefonOk(ok), ok).toBe(true);
    for (const nein of ["", "1234", "kein Telefon", "0151 0000 x", "planung@banc.example", "0".repeat(21), "<b>0151</b>"]) expect(telefonOk(nein), nein).toBe(false);
  });
});

describe("② retenu sur l'appareil, une clef par compte", () => {
  it("retenir, relire, oublier ; la casse du compte ne compte pas", () => {
    const s = lager();
    expect(telefonGemerkt(KONTO, { speicher: s })).toBe("");
    expect(telefonMerken(KONTO, `  ${NUMMER} `, { speicher: s })).toBe(true);
    expect([...s.m.keys()]).toEqual([FA_TELEFON_PRAEFIX + KONTO]);
    expect(telefonGemerkt("Planung@Banc.Example", { speicher: s })).toBe(NUMMER);
    expect(telefonGemerkt("buero@banc.example", { speicher: s })).toBe("");   // un autre compte ne le voit pas
    expect(telefonMerken(KONTO, "", { speicher: s })).toBe(true);
    expect(s.m.size).toBe(0);
  });
  it("ce qui n'est pas un numéro n'est ni retenu ni rendu", () => {
    const s = lager({ [FA_TELEFON_PRAEFIX + KONTO]: "kein Telefon" });
    expect(telefonGemerkt(KONTO, { speicher: s })).toBe("");
    expect(telefonMerken(KONTO, "ruf mich an", { speicher: s })).toBe(false);
    expect(s.m.get(FA_TELEFON_PRAEFIX + KONTO)).toBe("kein Telefon");
  });
  it("appareil partagé : le compte B ne voit pas le numéro de A ; sans adresse de compte, rien n'est retenu ni proposé", () => {
    // Le contrôle, 18.11.2026 : « Le compte A tape son numéro puis se déconnecte : le compte B ne doit PAS voir le numéro de A.
    // Sans adresse, rien ne doit être proposé à un autre compte. Un numéro de téléphone est une donnée personnelle. »
    const s = lager();
    expect(telefonMerken(KONTO, NUMMER, { speicher: s })).toBe(true);          // A tape son numéro
    expect(telefonGemerkt("buero@banc.example", { speicher: s })).toBe("");    // B, sur le même appareil
    for (const ohne of ["", "   ", null, undefined, "geraet", "ohne-at", "a@b"]) {
      expect(telefonGemerkt(ohne, { speicher: s }), String(ohne)).toBe("");
      expect(telefonMerken(ohne, "0151 11111111", { speicher: s }), String(ohne)).toBe(false);
    }
    expect([...s.m.keys()]).toEqual([FA_TELEFON_PRAEFIX + KONTO]);              // aucune clef « de l'appareil »
    // Une ancienne clef sans compte, si elle existait, n'est lue par personne.
    s.m.set(FA_TELEFON_PRAEFIX + "geraet", NUMMER);
    expect(telefonGemerkt("", { speicher: s })).toBe("");
    expect(telefonGemerkt("buero@banc.example", { speicher: s })).toBe("");
    // B tape le sien : chacun garde le sien.
    expect(telefonMerken("buero@banc.example", "06157 000000", { speicher: s })).toBe(true);
    expect(telefonGemerkt(KONTO, { speicher: s })).toBe(NUMMER);
    expect(telefonGemerkt("buero@banc.example", { speicher: s })).toBe("06157 000000");
  });
  it("sans stockage, ou un stockage qui jette : rien, sans erreur", () => {
    expect(telefonGemerkt(KONTO, { speicher: null })).toBe("");
    expect(telefonMerken(KONTO, NUMMER, { speicher: null })).toBe(false);
    const kaputt = { getItem: () => { throw new Error("gesperrt"); }, setItem: () => { throw new Error("voll"); }, removeItem: () => { throw new Error("gesperrt"); } };
    expect(telefonGemerkt(KONTO, { speicher: kaputt })).toBe("");
    expect(telefonMerken(KONTO, NUMMER, { speicher: kaputt })).toBe(false);
  });
});

describe("③ la proposition de l'Abschnitt 1", () => {
  it("le numéro retenu devient la proposition ; une saisie l'emporte ; sans numéro, la ligne reste libre", () => {
    const f = fall();
    const feld = (a1) => a1.felder.find((x) => x.id === "telefon");
    expect(feld(faAbschnitt1(f.modell, f.plan, {}, { akteurTelefon: NUMMER }))).toMatchObject({ wert: NUMMER, herkunft: "gemerkt" });
    expect(feld(faAbschnitt1(f.modell, f.plan, {}, {}))).toMatchObject({ wert: "", herkunft: "eingabe" });
    const a1 = faAbschnitt1(f.modell, f.plan, {}, { akteurTelefon: NUMMER });
    const eigen = faAbschnitt1(f.modell, f.plan, { [a1.gleis]: { telefon: "06157 000000" } }, { akteurTelefon: NUMMER });
    expect(feld(eigen)).toMatchObject({ wert: "06157 000000", herkunft: "eigen", vorschlag: NUMMER });
    // Le numéro n'est pas une rubrique obligatoire : il ne compte jamais parmi les manquants.
    expect(faAbschnitt1(f.modell, f.plan, {}, {}).offen).not.toContain("telefon");
  });
});

describe("④ la clé et l'écran", () => {
  it("éteinte par défaut ; allumée seulement avec le module", () => {
    expect(SCHALTER_FA_TELEFON_MERKEN).toBe("projektierung:fa_telefon_merken");
    expect(faTelefonMerkenAn()).toBe(false);
    _readFromFuerBank({ [SCHALTER_FA_TELEFON_MERKEN]: "an" });
    expect(faTelefonMerkenAn()).toBe(false);
    _readFromFuerBank({ "projektierung:modul": "an", [SCHALTER_FA_TELEFON_MERKEN]: "an" });
    expect(faTelefonMerkenAn()).toBe(true);
  });
  it("clé éteinte : le stockage n'est pas lu, la ligne reste à saisir comme avant", () => {
    const s = lager({ [FA_TELEFON_PRAEFIX + KONTO]: NUMMER });
    const lesen = vi.spyOn(s, "getItem");
    vi.stubGlobal("localStorage", s);
    _readFromFuerBank({ "projektierung:modul": "an" });
    const seite = html(fall());
    expect(lesen).not.toHaveBeenCalled();
    expect(seite).toMatch(/<textarea[^>]*data-anker="projektierung-fa1-feld-telefon"/);
    expect(seite).not.toContain(NUMMER);
  });
  it("clé allumée : le numéro retenu se lit sur la ligne, avec sa provenance ; plus rien à saisir pour lui", () => {
    vi.stubGlobal("localStorage", lager({ [FA_TELEFON_PRAEFIX + KONTO]: NUMMER }));
    _readFromFuerBank({ "projektierung:modul": "an", [SCHALTER_FA_TELEFON_MERKEN]: "an" });
    const seite = html(fall());
    expect(seite).toContain(`data-anker="projektierung-fa1-feld-telefon" data-lesen="ja">${NUMMER}<`);
    expect(seite).toMatch(/data-anker="projektierung-fa1-zeile-telefon" data-herkunft="gemerkt"/);
    expect(seite).toContain("zuletzt von Ihnen eingetragen");
    expect(seite).not.toMatch(/<textarea[^>]*data-anker="projektierung-fa1-feld-telefon"/);
    // Un autre compte sur le même appareil ne reçoit pas ce numéro ; sans adresse de compte, personne ne le reçoit.
    expect(html(fall(), { akteurEmail: "buero@banc.example" })).not.toContain(NUMMER);
    const ohneKonto = html(fall(), { akteurEmail: "" });
    expect(ohneKonto).not.toContain(NUMMER);
    expect(ohneKonto).toMatch(/<textarea[^>]*data-anker="projektierung-fa1-feld-telefon"/);
  });
});
