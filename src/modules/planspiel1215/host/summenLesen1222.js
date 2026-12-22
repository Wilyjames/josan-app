// C2-KONZEPT-RESTE P11 · 22.12.2026 — les lectures de summenOrt1222.js (clé planspiel:summen_1222 ; AUS : jamais chargé). LECTURE SEULE, par
// les portes existantes des intérieurs (le Leitstand de Kraftstoff sans la paie, le Rechnungsausgang aux colonnes permises).
// Une lecture tombée → null (« nicht gelesen »), jamais une liste vide.
import { kraftstoffPosten, rechnungsPosten } from "./summenOrt1222.js";

export const SUMMEN_LESER = Object.freeze({
  async kraftstoff() {
    const [Q, L] = await Promise.all([import("./innenQuellen1220.js"), import("../../kraftstoff/logic.js")]);
    return kraftstoffPosten(await Q.JE_QUELLEN_1220.kraftstoff.leitstand(), { fehltBeleg: (a) => L.belegFehlt(a) });
  },
  async finanzen() {
    const [F, E] = await Promise.all([import("./innenFinanzenLesen1220.js"), import("../../../lib/leseFehler.js")]);
    const r = await F.JE_FINANZEN_1220.rechnreg();
    return E.leseFehlerFuer(F.RECHNREG_KEY) ? null : rechnungsPosten(r);
  },
});
