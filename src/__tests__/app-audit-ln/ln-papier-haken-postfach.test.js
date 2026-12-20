// ============================================================
//  AUDIT APP · LOT LN (28.11.2026) — LE LN PAPIER DU POSTFACH POSE LA CROIX LN
//  POUR QUI JUGE LE LN (lnb), SOUS ln:papier_haken_ln_1128.
//  Circuit : Baustellen-Postfach › LN papier (lnPapierMehrfachAblegen : lnHochladen + alsErhalten
//  = « whatsapp », accepté) › marque du plan (lnPlanMarkeSetzen) › Rechnung zuordnen (R9 serveur :
//  un jour sans croix LN ne reçoit pas de RE — banc ln-papier-haken-r9-pglite.test.js).
//  AUS : la garde d'hier (lnb : pas de croix — banc hotfix-ln-papier-beweis-1112 B inchangé).
//  AN  : lnb (domaine ln) pose la croix ; Teamleiter (ni plan ni ln) toujours rien ; master inchangé.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { lnPlanMarkeSetzen, LN_PAPIER_HAKEN_SCHALTER } from "../../modules/dateien/logic.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../lib/roles.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { reOhneLnGrund } from "../../modules/ln/rechnungLnPflicht.js";

const als = (drole) => { setSchreibRechteAktuell(null); setVerlaufAkteur({ name: "Bank " + drole, rolle: drole, drole }); };
afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); _readFromFuerBank(null); });

const woche = () => ({ tag: "23.11-29.11.26", blocks: [{ days: Array.from({ length: 7 }, () => ({ ln: "", re: "" })) }] });
const Z = { wi: 0, bi: 0, tage: [2, 3], weekTag: "23.11-29.11.26", title: "Baustelle P" };
function marke(drole) {
  als(drole);
  const w = woche();
  const ok = lnPlanMarkeSetzen((wi, mut) => mut(w), Z);
  return { ok, ln: w.blocks[0].days.map((d) => d.ln).join(",") };
}

describe("LN papier du Postfach : la croix LN suit le droit de juger le LN (clé AN)", () => {
  it("AUS (prod d'aujourd'hui) : lnb ne pose pas la croix — et R9 grise alors la RE de ces jours", () => {
    _readFromFuerBank({ "db:pflichten": "ein" });
    const r = marke("lnb");
    expect(r.ok).toBe(false);
    expect(reOhneLnGrund({ ln: false })).toMatch(/Leistungsnachweis/);
  });
  it("AN : lnb pose la croix LN sur les jours de la box (2 et 3)", () => {
    _readFromFuerBank({ "db:pflichten": "ein", [LN_PAPIER_HAKEN_SCHALTER]: "an" });
    expect(marke("lnb")).toEqual({ ok: true, ln: ",,X,X,,," });
  });
  it("AN : le Teamleiter (ni plan ni ln) ne pose toujours rien", () => {
    _readFromFuerBank({ [LN_PAPIER_HAKEN_SCHALTER]: "an" });
    expect(marke("teamleiter").ok).toBe(false);
  });
  it("AN comme AUS : master pose la croix (inchangé)", () => {
    expect(marke("master").ok).toBe(true);
    _readFromFuerBank({ [LN_PAPIER_HAKEN_SCHALTER]: "an" });
    expect(marke("master").ok).toBe(true);
  });
  it("valeur autre que « an » : AUS", () => {
    _readFromFuerBank({ [LN_PAPIER_HAKEN_SCHALTER]: "ein" });
    expect(marke("lnb").ok).toBe(false);
  });
});
