// ============================================================
//  M3 · glocke-push 1208 (commit 2) — la CLOCHE suit ②' sous la clé serveur glocke:push_noetig_1208 :
//  l'adresse personnelle (konto:) d'un profil master/chefin/teamleiter ne garde que kritisch/wichtig, échéance,
//  catégorie ≠ betrieb ou une mention nominative. Clé push AUS : la cloche de glocke:noetig_1208, à l'octet.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { alsGelesenVorStichtag } from "../../modules/notifications/stichtag.js";
import {
  GLOCKE_NOETIG_SCHALTER, GLOCKE_PUSH_NOETIG_SCHALTER, glockeSelect, kontoStrengAn, kontoNoetig, istNoetig, glockePushNoetig,
} from "../../modules/notifications/glockeNoetig.js";

const GF = { art: "dispo", drole: "chefin" };
const TL = { art: "dispo", drole: "teamleiter" };
const ADMIN = { art: "dispo", drole: "master" };
const EL = { art: "dispo", drole: "einsatzleiter" };
const MA = { art: "ma", id: "MA-1" };
const K = "konto:K-1";
let nr = 0;
const n = (o) => ({ id: "k" + (++nr), titel: "Titel " + "abcdefghij"[nr % 10], text: "", prioritaet: "info", created_at: "2026-12-08T09:00:00.000Z", gelesen_am: null, bestaetigt_am: null, ...o });
const LISTE = [
  n({ an: K, typ: "dispo_nachricht" }),                                 // pure info de groupe → non
  n({ an: K, typ: "nachricht" }),                                       // pure info → non
  n({ an: K, typ: "dispo_erwaehnung" }),                                // mention nominative → oui
  n({ an: K, typ: "tagesbericht_braucht_gf" }),                         // eskalation → oui
  n({ an: K, typ: "netz_motor", prioritaet: "wichtig" }),               // wichtig → oui
  n({ an: K, typ: "nachricht", deadline: "2026-12-10T10:00:00Z" }),     // échéance → oui
  n({ an: "dispo:chefin", typ: "lohn_monat_geschlossen", prioritaet: "wichtig" }),
];
const ids = (l) => l.map((x) => x.id);
afterEach(() => _readFromFuerBank(null));

describe("②' — clé glocke:push_noetig_1208", () => {
  it("AUS : clé absente ou autre valeur → la cloche de glocke:noetig_1208 telle quelle (konto: toujours)", () => {
    _readFromFuerBank({ [GLOCKE_NOETIG_SCHALTER]: "an" });
    expect(kontoStrengAn()).toBe(false);
    const f = glockeSelect(GF);
    expect(glockeSelect(GF, { streng: false })).toBe(f);
    expect(ids(f(LISTE)).length).toBe(LISTE.length);
    _readFromFuerBank({ [GLOCKE_NOETIG_SCHALTER]: "an", [GLOCKE_PUSH_NOETIG_SCHALTER]: "AN" });
    expect(kontoStrengAn()).toBe(false);
    expect(glockeSelect(GF)).toBe(f);
  });
  it("AN : konto: ne garde que le nécessaire, pour les trois profils ; select stable", () => {
    _readFromFuerBank({ [GLOCKE_NOETIG_SCHALTER]: "an", [GLOCKE_PUSH_NOETIG_SCHALTER]: "an" });
    expect(kontoStrengAn()).toBe(true);
    for (const who of [GF, TL, ADMIN]) {
      const f = glockeSelect(who);
      expect(glockeSelect(who)).toBe(f);
      const aus = ids(f(LISTE));
      expect(aus).not.toContain(LISTE[0].id);
      expect(aus).not.toContain(LISTE[1].id);
      for (const i of [2, 3, 4, 5]) expect(aus, who.drole + " " + LISTE[i].typ).toContain(LISTE[i].id);
    }
  });
  it("AN : les autres profils et les Mitarbeiter ne changent pas ; glocke:noetig_1208 AUS : rien ne change", () => {
    _readFromFuerBank({ [GLOCKE_NOETIG_SCHALTER]: "an", [GLOCKE_PUSH_NOETIG_SCHALTER]: "an" });
    for (const who of [EL, MA]) expect(glockeSelect(who)).toBe(alsGelesenVorStichtag);
    _readFromFuerBank({ [GLOCKE_PUSH_NOETIG_SCHALTER]: "an" });
    expect(glockeSelect(GF)).toBe(alsGelesenVorStichtag);
  });
  it("istNoetig sans option = la règle d'hier (konto: toujours) ; kontoNoetig pur", () => {
    expect(istNoetig(LISTE[0], GF)).toBe(true);
    expect(istNoetig(LISTE[0], GF, { kontoStreng: true })).toBe(false);
    expect(LISTE.map(kontoNoetig)).toEqual([false, false, true, true, true, true, true]);
  });
  it("glockePushNoetig : le compte de la GF (chefin + einsatzleiter) est jugé par la Leitung", () => {
    const P = ["chefin", "einsatzleiter"];
    expect(glockePushNoetig({ an: "dispo", typ: "schicht_kritisch", prioritaet: "kritisch" }, P)).toBe(false);
    expect(glockePushNoetig({ an: "dispo", typ: "urlaub_freigabe", prioritaet: "info" }, P)).toBe(true);
    expect(glockePushNoetig({ an: "dispo:einsatzleiter", typ: "nachricht", prioritaet: "info" }, P)).toBe(false);
    expect(glockePushNoetig({ an: "dispo:einsatzleiter", typ: "schicht_kritisch", prioritaet: "kritisch" }, P)).toBe(true);
    expect(glockePushNoetig({ an: K, typ: "dispo_nachricht", prioritaet: "info" }, P)).toBe(false);
    expect(glockePushNoetig({ an: K, typ: "dispo_erwaehnung", prioritaet: "info" }, P)).toBe(true);
    expect(glockePushNoetig({ an: "dispo", typ: "nachricht" }, ["einsatzleiter"]), "sans Leitung : inchangé").toBe(true);
    expect(glockePushNoetig({ an: "ma:*", typ: "nachricht" }, P)).toBe(true);
  });
});
