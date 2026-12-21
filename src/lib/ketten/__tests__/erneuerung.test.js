// ============================================================
//  SMART CH8 · 12.11.2026 — banc « une échéance propose sa chaîne »
//  (docs/PLAN-SMART-1112.md, CH8).
//
//  FIN (plan) : sur le banc, chaque échéance à J-30 avec Schicht touchée rend
//  une proposition de chaîne ; rien ne démarre sans oui.
//  AUS : read_from["smart.vorschau_kette"] absent = la Lage d'avant.
//  Le module neuf est importé à la demande : avant le chantier, chaque
//  assertion EIN rougit pour elle-même ; les gardes AUS restent vertes.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo } from "../../storage.js";
import { setVerlaufAkteur } from "../../verlauf.js";
import { _resetDemo } from "../../../modules/notifications/repository.js";
import { kettenRepository as K } from "../repository.js";
import { lageFuer } from "../../smart/lage.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import Lage from "../../../modules/smart/components/Lage.jsx";

const SCHALTER = "smart.vorschau_kette";
const JETZT = "2026-11-12T08:00:00.000Z";
const modul = async () => { try { return await import("../erneuerung.js"); } catch { return null; } };
const schicht = (tag) => ({ sid: `s-${tag}`, tag, baustelle: "Bank-Baustelle", name: "Bank Person" });

// Le monde de banc : une échéance par source à J+20 avec une Schicht touchée,
// et une échéance hors horizon (J+60) qui ne doit RIEN proposer.
const WELT = {
  jetzt: JETZT,
  nachweisLaeuftAb: [
    { id: "d1", title: "G25", person: "Bank Person", frist: "2026-12-02", betroffen: [schicht("2026-11-20")] },
    { id: "d2", title: "Erste Hilfe", person: "Bank Person", frist: "2027-01-11", betroffen: [schicht("2026-11-21")] },
  ],
  fahrzeugTuevLaeuftAb: [{ id: "f1", name: "B-AA 1", stand: "dringend", frist: "2026-12-02" }],
  fuehrerscheinLaeuftAb: [{ id: "fs|m1", name: "Bank Person", person: "Bank Person", frist: "2026-12-02", betroffen: [schicht("2026-11-25")] }],
  materialRueckgabeUeberfaellig: [{ id: "a1|bank", name: "Rüttelplatte", baustelle: "Bank-Baustelle", frist: "2026-11-10" }],
};
const lage = (profil, welt = WELT) => lageFuer(profil, welt, { jetzt: JETZT, aufschuebe: [], erlaubt: ["lage"], quellen: {} });

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  _resetDemo();
  setVerlaufAkteur({ name: "Bank Verwaltung", drole: "verwaltung" });
});
afterEach(() => { _readFromFuerBank({}); setVerlaufAkteur(null); setDemo(false); });

describe("CH8 · AUS : rien ne change", () => {
  it("sans interrupteur, la Lage ne porte aucune proposition", () => {
    _readFromFuerBank({});
    expect("fristKetten" in lage("verwaltung")).toBe(false);
  });
  it("sans interrupteur, l'écran Lage ne montre pas le bloc", () => {
    _readFromFuerBank({});
    const h = renderToStaticMarkup(createElement(Lage, { lage: lage("verwaltung"), drole: "verwaltung", jetzt: JETZT }));
    expect(h).not.toContain('data-anker="lage.fristketten"');
  });
});

describe("CH8 · EIN : chaque échéance à J-30 avec Schicht touchée propose sa chaîne", () => {
  it("le module des chaînes d'échéance existe", async () => {
    expect(await modul()).not.toBeNull();
  });

  it("une proposition par échéance dans l'horizon, aucune au-delà", async () => {
    const m = await modul();
    const v = m ? m.erneuerungVorschlaege(WELT, { jetzt: JETZT }) : null;
    expect(Array.isArray(v) ? v.map((x) => x.id).sort() : v).toEqual([
      "fahrzeugTuevLaeuftAb:f1", "fuehrerscheinLaeuftAb:fs|m1",
      "materialRueckgabeUeberfaellig:a1|bank", "nachweisLaeuftAb:d1"]);
  });

  it("une échéance avec Schicht touchée propose aussi le remplacement", async () => {
    const m = await modul();
    const v = m ? m.erneuerungVorschlaege(WELT, { jetzt: JETZT }) : [];
    const ketten = (id) => ((v || []).find((x) => x.id === id) || { vorschlaege: [] }).vorschlaege.map((k) => k.kette);
    expect(ketten("nachweisLaeuftAb:d1")).toEqual(["erneuerung_nachweis", "ersatz_schichten"]);
    expect(ketten("fuehrerscheinLaeuftAb:fs|m1")).toEqual(["erneuerung_fuehrerschein", "ersatz_schichten"]);
    expect(ketten("fahrzeugTuevLaeuftAb:f1")).toEqual(["erneuerung_tuev"]);
  });

  it("aucune source lue : « nicht gemessen » (null), jamais une liste vide", async () => {
    const m = await modul();
    expect(m ? m.erneuerungVorschlaege({ jetzt: JETZT }, { jetzt: JETZT }) : "absent").toBe(null);
  });

  it("chaque profil prévu reçoit ce dont il répond ; qui a le droit des Ketten voit tout et peut ouvrir", () => {
    _readFromFuerBank({ [SCHALTER]: "an" });
    const ketten = (p) => (lage(p).fristKetten || []).flatMap((v) => v.vorschlaege.map((k) => `${k.kette}${k.oeffnen ? "+" : ""}`)).sort();
    expect(ketten("verwaltung")).toEqual(["erneuerung_nachweis"]);
    expect(ketten("fuhrpark")).toEqual(["erneuerung_fuehrerschein", "erneuerung_tuev"]);
    expect(ketten("material")).toEqual(["erneuerung_material"]);
    expect(ketten("einsatzleiter")).toEqual(["erneuerung_fuehrerschein+", "erneuerung_material+", "erneuerung_nachweis+",
      "erneuerung_tuev+", "ersatz_schichten+", "ersatz_schichten+"]);
    expect(ketten("statistiker")).toEqual([]);
  });

  it("la Lage montre les propositions avec leurs étapes, et n'ouvre aucun dossier", async () => {
    _readFromFuerBank({ [SCHALTER]: "an" });
    const v = renderToStaticMarkup(createElement(Lage, { lage: lage("verwaltung"), drole: "verwaltung", jetzt: JETZT }));
    expect(v).toContain('data-anker="lage.fristketten"');
    expect(v).toContain('data-kette="erneuerung_nachweis"');
    expect(v).toContain("Erneuerung des Nachweises anstoßen → Betroffene Schichten absichern");
    // La Verwaltung n'a pas le droit des Ketten : elle lit, elle n'ouvre pas.
    expect(v).toContain('data-anker="lage.fristkette.nur-lesen"');
    expect(v).not.toContain('data-anker="kette.erneuerung_nachweis.oeffnen"');
    const e = renderToStaticMarkup(createElement(Lage, { lage: lage("einsatzleiter"), drole: "einsatzleiter", jetzt: JETZT }));
    expect(e).toContain('data-anker="kette.erneuerung_nachweis.oeffnen"');
    expect(e).toContain('data-anker="kette.ersatz_schichten.oeffnen"');
    expect(await K.liste()).toEqual([]);
  });

  it("rien ne démarre sans oui : le dossier ouvert n'exécute aucune étape sans son Ja", async () => {
    const m = await modul();
    const v = m ? m.erneuerungVorschlaege(WELT, { jetzt: JETZT }) : [];
    const p = (v || []).find((x) => x.id === "nachweisLaeuftAb:d1");
    const k = p && p.vorschlaege[0];
    expect(!!k).toBe(true);
    setVerlaufAkteur({ name: "Bank Einsatz", drole: "einsatzleiter" });
    const r = k ? await K.vorbereiten({ kette: k.kette, kontext: k.kontext, drole: "einsatzleiter" }) : null;
    expect(r && r.neu).toBe(true);
    expect(r && r.kette.schritte.map((s) => s.stand)).toEqual(["offen", "offen"]);
    const x = r ? await K.schrittAusfuehren({ ketteId: r.kette.id, schritt: "nachweis_erneuern", drole: "einsatzleiter" }) : null;
    expect(x && x.refus && x.refus.code).toBe("ohne_freigabe");
    // Le même geste rejoué ne fait pas un second dossier.
    const r2 = k ? await K.vorbereiten({ kette: k.kette, kontext: k.kontext, drole: "einsatzleiter" }) : null;
    expect(r2 && r2.neu).toBe(false);
    expect((await K.liste()).length).toBe(1);
  });

  it("magasin des échéances muet : la Lage dit « nicht gemessen »", () => {
    _readFromFuerBank({ [SCHALTER]: "an" });
    const l = lage("verwaltung", { jetzt: JETZT });
    expect("fristKetten" in l && l.fristKetten === null).toBe(true);
    const h = renderToStaticMarkup(createElement(Lage, { lage: l, drole: "verwaltung", jetzt: JETZT }));
    expect(h).toContain('data-anker="lage.fristketten.nicht-gemessen"');
  });
});
