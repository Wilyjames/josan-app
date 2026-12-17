// ============================================================
//  FIX-PROFILS LOT 1 (REPRISE, 16.12.2026) — clé fix:profile_sicht_1216, côté client. DONNÉES INVENTÉES.
//   ① AUS (absente, « aus », « AN », « ja ») : les écrans d'aujourd'hui, À L'OCTET ; vorausblickSicht rend LE MÊME objet ;
//   ② G1 : la carte « Regler & Simulation » seulement si le compte porte chefin ou master (union des profils) ;
//   ③ G2 : Vorausblick sans « Abwesenheiten » ni « LV-Budget » hors master / chefin / einsatzleiter (union) ;
//   ④ G10 : « Zu den Vorschlägen » pour la Leitung ; l'Einsatzleitung lit qui donne le Ja, plus de bouton mort.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import * as F from "../../data/backendFlag.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { profileSichtAn, meineProfile, reglerKarteSichtbar, vorausblickSicht, vorschlaegeKnopfSichtbar, VORSCHLAEGE_HINWEIS } from "../../lib/fixProfileSicht1216.js";
import EreignisStartKarte from "../../modules/zwillingRegler/q2rest/EreignisStartKarte.jsx";

const CLE = "fix:profile_sicht_1216";
const N3 = "n3:q2_reste_1213";
function karte(k) { F._readFromFuerBank(k); schalterLeserSetzen(() => k); }
afterEach(() => { F._readFromFuerBank({}); schalterLeserSetzen(F.readFromKarte); setVerlaufAkteur(null); });
const AUS_WERTE = [undefined, "aus", "AN", "ja"];
const mit = (v, extra = {}) => ({ ...extra, ...(v === undefined ? {} : { [CLE]: v }) });
const D = { starts: [{ art: "neuer_auftrag", tun: "starten", ablauf: "neue_baustelle", nr: 1, stufe: 1, name: "Neue Baustelle", stand: "offen", gestartet: false, am: "2026-12-16T09:41:00Z" }] };
const VB = { abdeckung: { stand: "gemessen", wochen: [] }, ablauf: { stand: "gemessen", treffer: [] }, abwesenheit: { stand: "gemessen" }, lv: { stand: "gemessen", alarme: [] } };

describe("① AUS : l'app d'aujourd'hui", () => {
  it("les fonctions rendent le comportement d'hier", () => {
    for (const v of AUS_WERTE) {
      karte(mit(v));
      expect(profileSichtAn()).toBe(false);
      expect(reglerKarteSichtbar({ drole: "material", droles: ["material"] })).toBe(true);
      expect(vorausblickSicht(VB, { drole: "kraftstoff" })).toBe(VB);
      expect(vorschlaegeKnopfSichtbar("einsatzleiter")).toBe(true);
    }
  });
  it("la carte « Vom Ereignis gestartet » est identique à l'octet (Einsatzleitung, GF)", () => {
    karte({ [N3]: "an" });
    const ref = { einsatzleiter: r(h(EreignisStartKarte, { start: D, drole: "einsatzleiter" })), chefin: r(h(EreignisStartKarte, { start: D, drole: "chefin" })) };
    expect(ref.einsatzleiter).toContain("Zu den Vorschlägen");
    for (const v of AUS_WERTE) {
      karte(mit(v, { [N3]: "an" }));
      for (const p of ["einsatzleiter", "chefin"]) expect(r(h(EreignisStartKarte, { start: D, drole: p }))).toBe(ref[p]);
    }
  });
});

describe("② G1 · Regler : direction seulement (union des profils)", () => {
  it("AN", () => {
    karte({ [CLE]: "an" });
    expect(reglerKarteSichtbar({ drole: "material", droles: ["material", "fuhrpark"] })).toBe(false);
    expect(reglerKarteSichtbar({ drole: "teamleiter", droles: ["teamleiter", "chefin"] })).toBe(true);
    expect(reglerKarteSichtbar({ drole: "master" })).toBe(true);
    expect(reglerKarteSichtbar(null)).toBe(false);
    setVerlaufAkteur({ name: "Test (erfunden)", drole: "lohn", droles: ["lohn"] });
    expect(meineProfile()).toEqual(["lohn"]);
    expect(reglerKarteSichtbar()).toBe(false);
  });
});

describe("③ G2 · Vorausblick : absences et LV pour direction et Einsatzleitung", () => {
  it("AN", () => {
    karte({ [CLE]: "an" });
    const k = vorausblickSicht(VB, { drole: "kraftstoff", droles: ["kraftstoff"] });
    expect(k).not.toHaveProperty("abwesenheit");
    expect(k).not.toHaveProperty("lv");
    expect(k.abdeckung).toBe(VB.abdeckung);
    for (const p of ["master", "chefin", "einsatzleiter"]) expect(vorausblickSicht(VB, { drole: p })).toBe(VB);
    expect(vorausblickSicht(VB, { drole: "material", droles: ["material", "einsatzleiter"] })).toBe(VB);
    const ohne = { abdeckung: VB.abdeckung };
    expect(vorausblickSicht(ohne, { drole: "lohn" })).toBe(ohne);
    expect(vorausblickSicht(null, { drole: "lohn" })).toBeNull();
  });
});

describe("④ G10 · « Zu den Vorschlägen »", () => {
  it("AN : bouton pour la Leitung, phrase pour l'Einsatzleitung", () => {
    karte({ [CLE]: "an", [N3]: "an" });
    const el = r(h(EreignisStartKarte, { start: D, drole: "einsatzleiter" }));
    expect(el).not.toContain("Zu den Vorschlägen");
    expect(el).toContain("Ja oder Nein gibt die Geschäftsführung");
    expect(el).not.toMatch(/<select|type="date"|type="time"/);
    const gf = r(h(EreignisStartKarte, { start: D, drole: "chefin" }));
    expect(gf).toContain("Zu den Vorschlägen");
    expect(gf).not.toContain(VORSCHLAEGE_HINWEIS);
  });
});
