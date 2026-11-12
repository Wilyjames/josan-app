// ============================================================
//  22.10.2026 · ORDRE DE LE PROPRIÉTAIRE (15 h 12, chantier Istzeiten) :
//  « si on change les uhrzeit dans un chantier les mitarbeiter planifier
//    n ont pas besoin de neuebestätigen ».
//
//  Même famille que la clause 553 : l'empreinte de confirmation ne se
//  périme pas sur un champ d'horaire. L'Uhrzeit RESTE dans l'empreinte
//  stockée (aucune migration, aucun parc invalidé) ; seule la COMPARAISON
//  l'ignore — exactement le geste de la 553 pour la fonction
//  (`funktionsSchluessel`). Par cette seule porte obéissent à la fois
//  `statusFuer` (plus de « geändert » pour une heure déplacée) et
//  `torBestaetigt` (la paie continue de compter la Schicht confirmée).
//
//  Et la garde ne s'affaiblit pas ailleurs : un changement de date, de
//  Baustelle, de Treffpunkt ou de fonction redemande toujours une
//  confirmation — les témoins contraires le tiennent.
// ============================================================
import { describe, it, expect } from "vitest";
import { gleicherFingerprint, fingerprint, schnappschuss } from "../lib/woche.js";
import { statusFuer } from "../modules/bestaetigung/logic.js";
import { bestaetigungErneutNoetig } from "../modules/bestaetigung/versionierung.js";

const MONDAY = "2026-11-02"; // la semaine financière de la campagne (KW45)

const einsatz = (o = {}) => ({
  block: 0, tag: 2, pi: 1, name: "Alice Muster",
  uhrzeit: "07:00-15:00", baustelle: "Mainz Hbf", tp: "Tor 3",
  funktion: "150 SA", ...o,
});

describe("l'Uhrzeit ne périme plus une confirmation (ordre du 22.10, 15 h 12)", () => {
  it("deux empreintes qui ne diffèrent que par l'Uhrzeit désignent la MÊME Schicht", () => {
    const alt = fingerprint(schnappschuss(einsatz(), MONDAY));
    const neu = fingerprint(schnappschuss(einsatz({ uhrzeit: "22:00-06:00" }), MONDAY));
    expect(alt).not.toBe(neu); // l'empreinte stockée garde l'heure…
    expect(gleicherFingerprint(alt, neu)).toBe(true); // …la comparaison l'ignore
  });

  it("statusFuer : une Schicht confirmée dont l'heure a bougé reste « bestaetigt », pas « geaendert »", () => {
    const e0 = einsatz();
    const snap = schnappschuss(e0, MONDAY);
    const eintrag = { st: "bestaetigt", ts: "2026-10-22T10:00:00Z", v: fingerprint(snap), snap };
    const st = statusFuer(einsatz({ uhrzeit: "09:30-17:30" }), MONDAY, null, eintrag, true);
    expect(st.st).toBe("bestaetigt");
  });

  it("bestaetigungErneutNoetig : l'heure qui change est dite, mais rien n'est à re-signer", () => {
    const alt = { d: "2026-11-04", u: "07:00-15:00", b: "Mainz Hbf", t: "Tor 3", f: "150 SA" };
    const r = bestaetigungErneutNoetig({ alt, neu: { ...alt, u: "05:00-13:00" } });
    expect(r.noetig).toBe(false);
    expect(r.unwesentlich).toContain("Uhrzeit");
  });

  it("témoins contraires : date, Baustelle, Treffpunkt et fonction redemandent toujours", () => {
    const alt = { d: "2026-11-04", u: "07:00-15:00", b: "Mainz Hbf", t: "Tor 3", f: "150 SA" };
    expect(bestaetigungErneutNoetig({ alt, neu: { ...alt, d: "2026-11-05" } }).noetig).toBe(true);
    expect(bestaetigungErneutNoetig({ alt, neu: { ...alt, b: "Worms Hbf" } }).noetig).toBe(true);
    expect(bestaetigungErneutNoetig({ alt, neu: { ...alt, t: "Tor 9" } }).noetig).toBe(true);
    expect(bestaetigungErneutNoetig({ alt, neu: { ...alt, f: "325 BÜP" } }).noetig).toBe(true);
    const altF = fingerprint(schnappschuss(einsatz(), MONDAY));
    const neuB = fingerprint(schnappschuss(einsatz({ baustelle: "Worms Hbf" }), MONDAY));
    expect(gleicherFingerprint(altF, neuB)).toBe(false);
  });

  it("une retouche cosmétique de l'heure reste « unwesentlich », comme avant", () => {
    const alt = { d: "2026-11-04", u: "07:00-15:00", b: "Mainz Hbf", t: "Tor 3", f: "150 SA" };
    const r = bestaetigungErneutNoetig({ alt, neu: { ...alt, u: "7.00 – 15.00" } });
    expect(r.noetig).toBe(false);
    expect(r.unwesentlich).toContain("Uhrzeit");
  });
});
