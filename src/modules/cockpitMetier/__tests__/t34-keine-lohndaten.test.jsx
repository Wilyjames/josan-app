// T34 · M3 · train 37 (13.11.2026) — banc « aucune donnée de paie hors droit ».
// Le tableau métier ne montre que des COMPTES de cas, jamais un montant, et
// les cas de paie (lohn_*, monat_nicht_abschliessbar) ne vont qu'au profil Lohn.
// Monde inventé (comptes seulement, aucun nom, aucune donnée de paie).
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { ENTSCHEIDUNG_REGELN } from "../../../lib/entscheidungen.js";
import { METIER_KENNZAHLEN, METIER_ROLLEN, metierKennzahlen } from "../logik.js";
import CockpitMetier, { CockpitMetierAnsicht } from "../CockpitMetier.jsx";

const JETZT = "2026-11-12T08:00:00.000Z";
const LOHN_REGELN = ["lohn_ist_abweichung", "monat_nicht_abschliessbar"];
const istLohnRegel = (id) => id.startsWith("lohn_") || LOHN_REGELN.includes(id);

function weltAlles(n = 7) {
  const w = { jetzt: JETZT };
  for (const r of ENTSCHEIDUNG_REGELN) for (const q of r.quellen) w[q] = n;
  return w;
}

describe("T34 aucune donnée de paie hors droit", () => {
  it("les cas de paie ne figurent que chez le profil Lohn", () => {
    for (const p of METIER_ROLLEN) {
      if (p === "lohn") continue;
      for (const k of METIER_KENNZAHLEN[p]) expect(istLohnRegel(k.regel), `${p}:${k.regel}`).toBe(false);
      for (const k of metierKennzahlen(p, weltAlles())) expect(istLohnRegel(k.regel), `${p}:${k.regel}`).toBe(false);
    }
  });

  it("une tuile est un compte entier (ou « — »), jamais un montant", () => {
    for (const p of METIER_ROLLEN) {
      for (const k of metierKennzahlen(p, weltAlles())) {
        expect(k.wert === null || Number.isInteger(k.wert), `${p}:${k.regel}`).toBe(true);
      }
      const html = renderToStaticMarkup(<CockpitMetierAnsicht kennzahlen={metierKennzahlen(p, weltAlles())} aufgaben={[]} />);
      expect(html).not.toMatch(/€|EUR|\d+[.,]\d{2}\b/);
    }
  });

  it("aucun autre profil n'a le tableau, même interrupteur forcé « an »", () => {
    for (const p of ["teamleiter", "einsatzleiter", "qm", "geschaeftsfuehrung", "mitarbeiter", "dispo", "statistiker", "kraftstoff", "fuhrpark", ""]) {
      expect(metierKennzahlen(p, weltAlles())).toEqual([]);
      expect(renderToStaticMarkup(<CockpitMetier drole={p} welt={weltAlles()} an={true} />)).toBe("");
    }
  });
});
