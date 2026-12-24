// 24.12.2026 (COORD, 18:25) — BUSSGELD UND SELBSTBETEILIGUNG ZÄHLEN NETTO. Ce que le Lohn a retenu au Mitarbeiter n'est plus un coût de l'entreprise,
//  comme l'avance de Kraftstoff remboursée (décisions 33 et 34 : le net, au jour de la retenue, jamais plus que le coût). Le coût entier reste dans son
//  mois ; la retenue est une position à elle, négative. Clé `statistik:kosten_voll_1224`. La décision vit dans une clé de paie (lohn/fuhrparkAbzug.js) :
//  la porte serveur fuhrpark_abzuege_bestaetigt (009300) rend l'Ereignis, le montant et le jour, jamais la personne.
import { sGet, istTeamModus } from "../../lib/storage.js"; import { berlinTag } from "../../lib/dates.js";
import { kostenVollAn } from "./kostenVoll1224.js";

export const LOHNABZUG_QUELLE = "fuhrpark_lohnabzug";
const ARTEN = { bussgeld: "Bußgeld", unfall_selbstbeteiligung: "Selbstbeteiligung Unfall" }, cent = (x) => Math.round((+x || 0) * 100);

/** → [{ ereignisId, art, betrag, tag }], ou null : pas lu (alors le coût reste entier). `rpc` : pour l'essai. */
export async function lohnabzuegeLesen({ rpc = null, an = kostenVollAn(), team = istTeamModus() } = {}) {
  if (!an) return [];
  try {
    if (!team && !rpc) return (((await sGet("state:lohnabzug_fuhrpark", null)) || {}).entscheidungen || []).filter((d) => d && d.status === "bestaetigt")
      .map((d) => ({ ereignisId: d.ereignisId, art: d.art, betrag: d.betrag, tag: d.entschiedenAm ? berlinTag(d.entschiedenAm) : null }));
    const { data, error } = await (rpc || (async (name) => (await import("../../supabase.js")).supabase.rpc(name)))("fuhrpark_abzuege_bestaetigt");
    return error ? null : (data || []).map((d) => ({ ereignisId: d.ereignis_id, art: d.art, betrag: d.betrag, tag: d.tag }));
  } catch { return null; }
}

/** Les retenues en positions, à côté de leur coût (Ereignis, ou sa ligne des Kfz-Kosten). `positionen` : tous les coûts ; `kfzKosten` : pour relier la ligne à son Ereignis. */
export function lohnabzugPositionen(abzuege, positionen = [], kfzKosten = []) {
  const ereignisVon = new Map((kfzKosten || []).filter((k) => k && k.ereignisId).map((k) => [k.id, k.ereignisId])), brutto = new Map();
  for (const p of positionen || []) {
    const id = !p ? null : p.quelle === "fuhrpark_ereignis" ? p.quelleId : p.quelle === "fuhrpark_kosten" ? ereignisVon.get(p.quelleId) : null;
    if (id) { const b = brutto.get(id) || { ct: 0, p }; b.ct += cent(p.betrag); brutto.set(id, b); }
  }
  const brutto0 = new Map([...brutto].map(([id, b]) => [id, b.ct]));
  return (abzuege || []).flatMap((a) => {
    const b = a && ARTEN[a.art] && brutto.get(a.ereignisId); if (!b) return [];
    const ct = Math.min(cent(a.betrag), b.ct); if (!(ct > 0)) return []; b.ct -= ct;
    return [{ id: `lohnabzug:${a.ereignisId}:${a.art}`, kategorie: b.p.kategorie, kategorieFrei: b.p.kategorieFrei || null, bezeichnung: `Vom Lohn einbehalten: ${b.p.bezeichnung}`, betrag: -ct / 100, datum: a.tag || b.p.datum,
      baustelle: b.p.baustelle || null, fahrzeugId: b.p.fahrzeugId || null, ...(b.p.verteilungsregel ? { verteilungsregel: b.p.verteilungsregel } : {}), quelle: LOHNABZUG_QUELLE, quelleId: a.ereignisId, brutto: brutto0.get(a.ereignisId) / 100, erstelltRolle: "fuhrpark", eigen: false, abgeleitet: true }];
  });
}

/** Brutto, vom Lohn einbehalten, netto — sur toutes les positions ; rien de retenu : null. */
export function lohnabzugSumme(positionen = []) {
  const ab = (positionen || []).filter((p) => p && p.quelle === LOHNABZUG_QUELLE); if (!ab.length) return null;
  const einbehalten = -ab.reduce((a, p) => a + cent(p.betrag), 0), brutto = [...new Map(ab.map((p) => [p.quelleId, cent(p.brutto)])).values()].reduce((a, x) => a + x, 0);
  return { brutto: brutto / 100, einbehalten: einbehalten / 100, netto: (brutto - einbehalten) / 100 };
}
