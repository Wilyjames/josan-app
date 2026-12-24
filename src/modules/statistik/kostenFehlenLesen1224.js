// A4, 24.12.2026 — was « Welche Kosten fehlen? » liest : die Zeilen, wie der Server sie diesem Konto gibt. Nur lesen ; kein Recht ändert sich.
import { sGetStand } from "../../lib/storage.js"; import { ansichtenVon } from "../../lib/roles.js"; import { berlinTag } from "../../lib/dates.js";
import { kostenFehlen, FEHLT_MODULE } from "./kostenFehlen1224.js";

const L = (x) => (Array.isArray(x) ? x : null);
/** Eine Zeile : { w } gelesen, { w: null } gibt es nicht (oder gehört diesem Konto nicht), null = die Lesung ist gefallen. */
async function zeile(key) { try { const { wert, gefallen } = await sGetStand(key, null); return wert == null && gefallen ? null : { w: wert && typeof wert === "object" ? wert : null }; } catch { return null; } }

/** → die Module von kostenFehlen1224.js. Eine Zeile, die nicht kommt, ist nur für das Profil « leer », das diesen Schirm im Menü hat ; sonst wird über das Modul nichts gesagt. */
export async function kostenFehlenLesen({ drole = null, jetzt = new Date() } = {}) {
  const menue = (() => { try { return ansichtenVon(drole) || []; } catch { return []; } })(), sieht = (k) => menue.includes(FEHLT_MODULE.find((m) => m.key === k).view);
  const [mat, fuhr, haus, vertraege, zahlungen, verw] = await Promise.all(["state:material", "state:fuhrpark", "state:unterkunft", "state:unterkunft_vertraege", "state:unterkunft_zahlungen", "state:verwaltung"].map(zeile));
  const aus = (z, k, fn) => (z === null ? null : z.w ? fn(z.w) : sieht(k) ? {} : undefined);
  // Der Server nimmt manchen Profilen einen Teil weg (Liste fehlt, Feld « kosten » fehlt) : dann ist nichts zu behaupten.
  const teil = (z, k, feld, betrag) => { if (z === null) return null; if (!z.w) return sieht(k) ? [] : undefined; const l = L(z.w[feld]); if (!l) return sieht(k) && !(feld in z.w) && k === "schulungen" ? [] : undefined; return l.some((x) => x && !(betrag in x)) ? undefined : l; };
  // Kein Artikel trägt das Feld « preis », und dieses Profil pflegt das Lager nicht : dann ist der Preis verborgen, nicht vergessen.
  const q = { material: aus(mat, "material", (w) => (!sieht("material") && (L(w.inventar) || []).length && !w.inventar.some((a) => a && "preis" in a) ? undefined : { inventar: L(w.inventar) || [], bewegungen: L(w.bewegungen) || [], miete: L(w.miete) || [] })),
    fuhrpark: aus(fuhr, "fuhrpark", (w) => (L(w.fahrzeuge) && !("kfzKosten" in w) && !sieht("fuhrpark") ? undefined : w)),
    unterkunft: vertraege === null || zahlungen === null ? null : aus(haus, "unterkunft", (w) => ({ liste: L(w.unterkuenfte) || [], vertraege: (vertraege.w && L(vertraege.w.vertraege)) || [], zahlungen: (zahlungen.w && L(zahlungen.w.zahlungen)) || [] })),
    schulungen: teil(verw, "schulungen", "schulungen", "kosten"), psa: teil(verw, "psa", "psaBestellungen", "betrag") };
  return kostenFehlen(q, berlinTag(jetzt));
}
