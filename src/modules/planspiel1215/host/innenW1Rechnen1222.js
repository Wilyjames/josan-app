// ============================================================
//  C2-PS-INNEN-W1 · 22.12.2026 — CE QUE L'APP SAIT DÉJÀ CALCULER, pour les bâtiments de W1 (clé planspiel:innen_modell_1222, AUS : jamais chargé).
//   · auftraege  les projets avec leurs heures de contrat et la consommation de leurs positions LV (projekte/lvVerbrauch1213.js#losVerbrauch).
//              JAMAIS un montant, un prix ou un budget.
//  LECTURE SEULE. Pas lu → null → « nicht gelesen ».
// ============================================================
import { isoTag } from "../lesen/innen/_innen.js";
import { einheitAusKurztext } from "../../projekte/lvLose.js";

const istObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const t = (v) => (v == null ? "" : String(v).trim());
const liste = (v) => (Array.isArray(v) ? v : []);

const zahl = (v) => { if (typeof v === "number") return Number.isFinite(v) ? v : null; const s = t(v); if (!s) return null; const n = Number(s.includes(",") ? s.replace(/\./g, "").replace(",", ".") : s); return Number.isFinite(n) ? n : null; };
/** PUR : projets et Nachträge → ce qui se dit sans argent. `verbrauch` = losVerbrauch. */
export function auftraegeFlach(projekte, nachtraege, verbrauch) {
  if (!Array.isArray(projekte)) return null;
  return projekte.filter((p) => istObj(p) && t(p.id) && !p.geloescht).map((p) => {
    const h = Object.values(istObj(p.sollStunden) ? p.sollStunden : {}).map(zahl).filter((x) => x != null), z = istObj(p.zeitraum) ? p.zeitraum : {};
    const lose = liste(p.lose).filter(istObj).map((l) => ({ nr: t(l.projektNr) || null, positionen: verbrauch(l, { nachtraege: liste(nachtraege) }).filter((x) => x.soll > 0 || x.verbraucht > 0).map((x) => {
      const k = einheitAusKurztext(x.kurztext), e = t((liste(l.positionen).find((y) => t(y && y.nr).replace(/\.+$/, "") === x.nr) || {}).einheit) || k.einheit;
      return { nr: x.nr, text: k.text.slice(0, 60), soll: x.soll, verbraucht: x.verbraucht, stufe: x.stufe, einheit: /^(h|std)\.?$/i.test(e) ? "Std." : e };
    }) }));
    return { id: t(p.id), titel: t(p.titel) || null, pnr: t(p.pnr) || null, anrs: liste(p.anrs).map(t).filter(Boolean), baustellen: liste(p.baustellen).map(t).filter(Boolean), archiviert: !!p.archiviert, von: isoTag(z.von) || null, bis: isoTag(z.bis) || null, stunden: h.length ? Math.round(h.reduce((a, x) => a + x, 0) * 10) / 10 : null, lose };
  });
}
export async function auftraegeLesen(b) {
  const [R, V] = await Promise.all([import("../../projekte/repository.js"), import("../../projekte/lvVerbrauch1213.js")]);
  const [p, n] = await Promise.all([Array.isArray(b.projekte) ? b.projekte : R.projekteRepository.liste(), Array.isArray(b.nachtraege) ? b.nachtraege : R.projekteRepository.nachtraege()]);
  return auftraegeFlach(p, n, V.losVerbrauch);
}
