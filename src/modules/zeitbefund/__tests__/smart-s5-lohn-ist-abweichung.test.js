import "../../../__tests__/_ln-abgleich-aus.js";   // LN-ABGLEICH 04.11.2026 : Orakel auf der Rechnung vor dem Abgleich geeicht — Stichtag « aus » (vor allen anderen Importen)
// ============================================================
//  02.10.2026 · CONCEPT SMART v1, §5 (Wortlaut 268, 290, 340) — LA LIGNE DU
//  COMPAS DU LOHN, À DEUX ÉTAGES.
//
//  « Écart d heures réel à examiner lorsqu il existe, avec ses justificatifs. »
//  UNIT : `istAbweichungFuerLohn` ne retient qu une heure réelle CONFIRMÉE,
//  au-delà de la tolérance, pas encore décomptée. KETTE : la file, le compas
//  du profil Lohn, le résumé du matin. Noms et chantier inventés.
// ============================================================
import { describe, it, expect } from "vitest";
import { istAbweichungFuerLohn } from "../abrechnung.js";
import { netMinutes } from "../../../lib/lohn.js";
import { entscheidungen } from "../../../lib/entscheidungen.js";
import { weltFuerKoordination } from "../../koordination/sichten.js";
import { kompassFuerProfil, KOMPASS_HEIMAT, KOMPASS_SCHWERPUNKT } from "../../../lib/kompass.js";
import { DROLE_START } from "../../../lib/roles.js";
import { morgenLage } from "../../../lib/assistent/morgen.js";

const JETZT = "2026-09-29T08:00:00.000Z";
const PLAN = netMinutes("22:00", "06:00");
const zb = (ist, extra = {}) => ({
  id: "zb-1", sid: "sid-musterstadt-1", tag: "2026-09-30",
  person: { name: "Erika Muster", maId: "" },
  plan: { baustelle: "Musterstadt", von: "22:00", bis: "06:00", netto: PLAN },
  ist, korrekturen: [], ...extra });
const ok = (von, bis) => ({ von, bis, abgleich: "ok" });

describe("SMART §5 · UNIT — l écart réel, et rien d autre", () => {
  it("rien n est lu, ou la tolérance est inconnue : null, jamais une liste vide", () => {
    expect(istAbweichungFuerLohn(null, { toleranz: 15 })).toBeNull();
    expect(istAbweichungFuerLohn([zb(ok("22:00", "07:00"))], { toleranz: null })).toBeNull();
  });

  it("une heure confirmée au-delà de la tolérance est un fait, avec son sens", () => {
    const r = istAbweichungFuerLohn([zb(ok("22:00", "07:00"))], { toleranz: 15 });
    expect(r.length).toBe(1);
    expect(r[0].stand).toBe("mehr");
    expect(r[0].person).toBe("Erika Muster");
    expect(r[0].baustelle).toBe("Musterstadt");
    expect(r[0].minuten).toBe(netMinutes("22:00", "07:00") - PLAN);
    const w = istAbweichungFuerLohn([zb(ok("22:00", "05:00"))], { toleranz: 15 });
    expect(w[0].stand).toBe("weniger");
  });

  it("dans la tolérance, ce n est pas un écart", () => {
    expect(istAbweichungFuerLohn([zb(ok("22:00", "06:10"))], { toleranz: 15 })).toEqual([]);
  });

  it("une heure encore « offen » est à l Einsatzleitung, pas au Lohn", () => {
    expect(istAbweichungFuerLohn([zb({ von: "22:00", bis: "07:00", abgleich: "offen" })], { toleranz: 15 })).toEqual([]);
  });

  it("TÉMOIN POSITIF — le décompte du Lohn ferme le fait", () => {
    const avant = istAbweichungFuerLohn([zb(ok("22:00", "07:00"))], { toleranz: 15 });
    expect(avant.length).toBe(1);
    const decompte = zb(ok("22:00", "07:00"), { korrekturen: [{ id: "k1", art: "abrechnung", minuten: 480, kategorie: "sonstiges", text: "geprüft" }] });
    expect(istAbweichungFuerLohn([decompte], { toleranz: 15 })).toEqual([]);
  });
});

describe("SMART §5 · KETTE — de la source au compas du Lohn", () => {
  const quelle = istAbweichungFuerLohn([zb(ok("22:00", "07:00"))], { toleranz: 15 });

  it("la file en fait UN fait, chez le Lohn, vers le mois de paie", () => {
    const f = entscheidungen(weltFuerKoordination({ jetzt: JETZT, lohnIstAbweichung: quelle }))
      .filter((e) => e.regel === "lohn_ist_abweichung");
    expect(f.length).toBe(1);
    expect(f[0].nichtGemessen).toBeFalsy();
    expect(f[0].text).toBe("Mehr Ist-Stunden als geplant");
  });

  it("une source non lue dit « nicht gemessen »", () => {
    const f = entscheidungen(weltFuerKoordination({ jetzt: JETZT }))
      .find((e) => e.regel === "lohn_ist_abweichung");
    expect(f && f.nichtGemessen).toBe(true);
  });

  it("le compas du Lohn le porte en tête, sur l écran par lequel il entre", () => {
    expect(KOMPASS_HEIMAT.lohn).toBe(DROLE_START.lohn);
    expect(KOMPASS_SCHWERPUNKT.lohn).toEqual(["lohn_ist_abweichung"]);
    const k = kompassFuerProfil("lohn", weltFuerKoordination({ jetzt: JETZT, lohnIstAbweichung: quelle }), { jetzt: JETZT });
    expect(k.aufgaben.length).toBeGreaterThan(0);
    expect(k.aufgaben[0].regel).toBe("lohn_ist_abweichung");
  });

  it("le résumé du matin du Lohn lit la règle, et un vrai zéro vaut zéro", () => {
    const l = morgenLage("lohn", weltFuerKoordination({ jetzt: JETZT, lohnIstAbweichung: [] }));
    const lu = l.lesungen.find((x) => x.wort === "Ist-Stunden, die vom Plan abweichen");
    expect(lu.gemessen).toBe(true);
    expect(lu.zahl).toBe(0);
  });
});
