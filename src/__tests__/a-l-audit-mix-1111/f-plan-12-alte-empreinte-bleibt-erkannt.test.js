// F-PLAN-12 · la preuve demandée : une empreinte ENREGISTRÉE AVANT
// l'échappement est relue et reste reconnue. Le parc de confirmations déjà
// données ne se périme pas parce que le format a changé sous les hommes.
// Cas inventés.
import { describe, it, expect } from "vitest";
import { schnappschuss, fingerprint, gleicherFingerprint } from "../../lib/woche.js";

const mon = new Date(2026, 10, 9).toISOString();
// L'ancienne écriture, mot pour mot : les cinq champs collés par un « | » brut.
const altFingerprint = (s) => `${s.d}|${s.u}|${s.b}|${s.t}|${s.f || ""}`;

describe("F-PLAN-12 : l'empreinte d'avant reste lisible", () => {
  const ohnePipe = { tag: 0, uhrzeit: "07:00-15:00", baustelle: "Strecke 6340", tp: "Bf A", funktion: "150 SA" };

  it("sans « | » dans aucun champ, la nouvelle écriture est OCTET POUR OCTET l'ancienne", () => {
    const s = schnappschuss(ohnePipe, mon);
    expect(fingerprint(s)).toBe(altFingerprint(s));
  });

  it("une empreinte d'avant, relue, reconnaît sa Schicht inchangée", () => {
    const alt = altFingerprint(schnappschuss(ohnePipe, mon));
    expect(gleicherFingerprint(alt, fingerprint(schnappschuss(ohnePipe, mon)))).toBe(true);
  });

  it("une empreinte d'avant à QUATRE champs (sans fonction) reste reconnue", () => {
    const s = schnappschuss(ohnePipe, mon);
    expect(gleicherFingerprint(`${s.d}|${s.u}|${s.b}|${s.t}`, fingerprint(s))).toBe(true);
  });

  it("une empreinte d'avant d'une Baustelle À « | » reconnaît encore sa Schicht inchangée", () => {
    const mitPipe = { ...ohnePipe, baustelle: "Strecke 6340 | km 12" };
    const alt = altFingerprint(schnappschuss(mitPipe, mon));   // décalée à l'écriture
    expect(gleicherFingerprint(alt, fingerprint(schnappschuss(mitPipe, mon)))).toBe(true);
  });

  it("… et, elle, voit enfin la fonction changer", () => {
    const mitPipe = { ...ohnePipe, baustelle: "Strecke 6340 | km 12" };
    const alt = altFingerprint(schnappschuss(mitPipe, mon));
    const neu = fingerprint(schnappschuss({ ...mitPipe, funktion: "325 BÜP" }, mon));
    expect(gleicherFingerprint(alt, neu)).toBe(false);
  });
});
