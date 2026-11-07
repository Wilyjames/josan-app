// ============================================================
//  AUDIT Lohn (07.11.2026) — réserve 2 de L-B4 : les contrats changés AVANT
//  le correctif n'ont pas de `vertragVerlauf`, donc un changement passé de
//  Vertragsart réécrit encore les mois d'avant (AZK, Krank, Zuschläge).
//  Le journal de paie garde pourtant chaque geste (`vertragsart_geaendert`,
//  domaine « lohn », vorher → nachher, ts) : ce module en refait le Verlauf.
//  PUR : il ne lit ni n'écrit aucune base. L'application aux données réelles
//  est un geste de A (scripts/lohn-vertrag-verlauf-nachtragen.mjs, à blanc).
// ============================================================
import { vertragWechsel } from "./vertrag.js";

const AKTIONEN = new Set(["vertragsart_geaendert", "vertragsart geaendert"]);
const leer = (v) => (v == null || v === "" || v === "—" ? "" : String(v));
/** Le jour civil à Berlin du geste (le changement vaut à partir de ce jour, comme le geste d'aujourd'hui). */
export function tagBerlin(ts) {
  const d = new Date(ts); if (!Number.isFinite(d.getTime())) return null;
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
}
const gehoert = (e, ma) => { const r = (e && e.ref) || {}; return (r.maId && r.maId === ma.id) || (!r.maId && r.mitarbeiter && r.mitarbeiter === ma.name); };

/** Rend `{ patch }` (à fusionner dans la fiche) ou `{ ohne: raison }`.
 *  - fiche qui a déjà un Verlauf : rien (le correctif l'écrit lui-même depuis) ;
 *  - aucune trace au journal : rien (aucune donnée ne dit le changement) ;
 *  - la chaîne du journal ne finit pas sur le contrat d'aujourd'hui : rien, et on le dit (à voir à la main). */
export function vertragVerlaufAusJournal(ma, ereignisse) {
  if (!ma) return { ohne: "keine Fiche" };
  if (Array.isArray(ma.vertragVerlauf) && ma.vertragVerlauf.length) return { ohne: "Verlauf schon da" };
  const spur = (ereignisse || []).filter((e) => e && AKTIONEN.has(e.aktion) && (!e.domaene || e.domaene === "lohn") && gehoert(e, ma) && tagBerlin(e.ts))
    .sort((a, b) => String(a.ts).localeCompare(String(b.ts)));
  if (!spur.length) return { ohne: "keine Spur im Journal" };
  let fiche = { ...ma, vertrag: leer(spur[0].vorher) || undefined, vertragVerlauf: undefined };
  for (const e of spur) {
    if (leer(e.vorher) !== String(fiche.vertrag || "")) return { ohne: `Journal-Kette bricht am ${tagBerlin(e.ts)} (${leer(e.vorher) || "—"} ≠ ${fiche.vertrag || "—"})` };
    fiche = { ...fiche, ...vertragWechsel(fiche, leer(e.nachher), tagBerlin(e.ts)) };
  }
  if (String(fiche.vertrag || "") !== String(ma.vertrag || "")) return { ohne: `Journal endet auf ${fiche.vertrag || "—"}, Fiche sagt ${ma.vertrag || "—"}` };
  return fiche.vertragVerlauf && fiche.vertragVerlauf.length ? { patch: { vertragVerlauf: fiche.vertragVerlauf } } : { ohne: "kein Wechsel übrig" };
}
