// 24.12.2026 — urlaub:prorata_fiche_1224 (AUS) : « Urlaub/J. » aus der Akte nimmt im Jahr des Ein- oder Austritts den Anteil nicht mehr weg.
//  Fiche : docs/schalter/urlaub-prorata-fiche-1224.md. Kein Konto wird von selbst geändert; `prorataPruefen` zeigt nur.
import { schalterAn } from "../../lib/schalterKarte.js";
import { ad4Anteil } from "./urlaubAnteilig.js";

export const PRORATA_FICHE = "urlaub:prorata_fiche_1224";
export const prorataFicheAn = () => { try { return schalterAn(PRORATA_FICHE) === true; } catch { return false; } };

const leer = (v) => v == null || String(v).trim() === "";
const jahrVon = (konto) => +(konto && konto.jahr) || new Date().getFullYear();

/** Zählt in diesem Jahr nur ein Teil ? Gefragt wird die Regel selbst, mit einem großen Anspruch : was sie kürzt, ist anteilig. */
export const nurAnteilig = (ma, jahr) => !!ma && ad4Anteil(1200, ma, jahr) !== 1200;

/** Beim Speichern der Akte : schreibt sie den ganzen Anspruch NICHT ins Konto ? */
export const ficheLaesstAnteil = (ma, konto) => prorataFicheAn() && nurAnteilig(ma, jahrVon(konto));

/** Die Konten mit einer Zahl, die nicht dem Anteil entspricht : [{ ma, jahr, konto, anteil }]. `anteilFuer(ma, jahr)` = der Anspruch ohne Zahl im Konto. */
export function prorataPruefen({ mitarbeiter = [], urlaubKonto = {}, anteilFuer }) {
  if (!prorataFicheAn()) return [];
  return (mitarbeiter || []).flatMap((ma) => {
    const k = ma && (urlaubKonto || {})[ma.id];
    if (!k || leer(k.anspruch) || !Number.isFinite(+k.anspruch)) return [];
    const jahr = jahrVon(k), anteil = nurAnteilig(ma, jahr) ? anteilFuer(ma, jahr) : null;
    return anteil == null || +anteil === +k.anspruch ? [] : [{ ma, jahr, konto: +k.anspruch, anteil: +anteil }];
  });
}
