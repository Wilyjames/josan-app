// 24.12.2026 (COORD, 18:25) — BUSSGELD UND SELBSTBETEILIGUNG ZÄHLEN NETTO. Ce que le Lohn a retenu au Mitarbeiter n'est plus un coût de l'entreprise,
//  comme l'avance de Kraftstoff remboursée (décisions 33 et 34 : le net, au jour de la retenue, jamais plus que le coût). Le coût entier reste dans son
//  mois ; la retenue est une position à elle, négative. Clé `statistik:kosten_voll_1224`. La décision vit dans une clé de paie (lohn/fuhrparkAbzug.js) :
//  la porte serveur fuhrpark_abzuege_bestaetigt (009300) rend l'Ereignis, le montant et le jour, jamais la personne.
//  A4, 24.12.2026 : verlorenes Material ebenso. Die Tür material_abzuege_bestaetigt (20261224011300) nennt den Verlust ; seine Kosten stehen an der Ausgabe,
//  die nicht zurückkam, oder am nachträglichen Verlust.
import { sGet, istTeamModus } from "../../lib/storage.js"; import { berlinTag } from "../../lib/dates.js";
import { kostenVollAn } from "./kostenVoll1224.js";

export const LOHNABZUG_QUELLE = "fuhrpark_lohnabzug", MATERIAL_LOHNABZUG_QUELLE = "material_lohnabzug";
const ohneTuer = (e) => !!e && (e.code === "PGRST202" || e.code === "42883");   // die Migration ist noch nicht da : es gibt noch keinen solchen Abzug
const ARTEN = { bussgeld: "Bußgeld", unfall_selbstbeteiligung: "Selbstbeteiligung Unfall", material_verlust: "Verlorenes Material" }, cent = (x) => Math.round((+x || 0) * 100);

/** → [{ ereignisId, art, betrag, tag }], ou null : pas lu (alors le coût reste entier). `rpc` : pour l'essai. */
export async function lohnabzuegeLesen({ rpc = null, an = kostenVollAn(), team = istTeamModus() } = {}) {
  if (!an) return [];
  try {
    if (!team && !rpc) return (((await sGet("state:lohnabzug_fuhrpark", null)) || {}).entscheidungen || []).filter((d) => d && d.status === "bestaetigt")
      .map((d) => ({ ereignisId: d.ereignisId, art: d.art, betrag: d.betrag, tag: d.entschiedenAm ? berlinTag(d.entschiedenAm) : null }));
    const ruf = rpc || (async (name) => (await import("../../supabase.js")).supabase.rpc(name)), [f, m] = await Promise.all([ruf("fuhrpark_abzuege_bestaetigt"), ruf("material_abzuege_bestaetigt")]);
    return f.error || (m && m.error && !ohneTuer(m.error)) ? null : [...(f.data || []).map((d) => ({ ereignisId: d.ereignis_id, art: d.art, betrag: d.betrag, tag: d.tag })),
      ...((m && !m.error && m.data) || []).filter((d) => d.verlust_id).map((d) => ({ ereignisId: d.verlust_id, art: "material_verlust", betrag: d.betrag, tag: d.tag }))];
  } catch { return null; }
}

/** Was der verlorene Teil gekostet hat und an welcher Position es steht : { ct, p }, oder null (kein Preis, keine Kosten : nichts abzuziehen). */
function verlustKosten(id, positionen, material) {
  const spaet = positionen.find((p) => p && p.quelle === "material_verlust_nachtraeglich" && p.quelleId === id); if (spaet) return { ct: cent(spaet.betrag), p: spaet };
  const B = ((material && material.bewegungen) || []).filter(Boolean), v = B.find((b) => b.id === id && b.typ === "verlust"); if (!v) return null;
  const ort = (x) => String(x || "").trim().toLowerCase(), aus = B.filter((b) => b.typ === "ausgabe" && b.artikelId === v.artikelId && ort(b.baustelle) === ort(v.baustelle) && String(b.ts || "") <= String(v.ts || "")).sort((a, b) => String(b.ts || "").localeCompare(String(a.ts || "")));
  for (const a of aus) {
    const p = positionen.find((x) => x && x.quelle === "material_ausgabe" && x.quelleId === a.id); if (!p) continue;
    const preis = +a.preis > 0 ? +a.preis : +(((material.inventar || []).find((i) => i && i.id === a.artikelId) || {}).preis) || 0, ct = cent(p.betrag);
    return { ct: preis > 0 ? Math.min(ct, cent(preis * (+v.menge || 0))) : ct, p };
  }
  return null;
}

/** Les retenues en positions, à côté de leur coût (Ereignis, ou sa ligne des Kfz-Kosten). `positionen` : tous les coûts ; `kfzKosten` : pour relier la ligne à son Ereignis ; `material` : pour relier une perte à sa sortie. */
export function lohnabzugPositionen(abzuege, positionen = [], kfzKosten = [], material = null) {
  const ereignisVon = new Map((kfzKosten || []).filter((k) => k && k.ereignisId).map((k) => [k.id, k.ereignisId])), brutto = new Map();
  for (const p of positionen || []) {
    const id = !p ? null : p.quelle === "fuhrpark_ereignis" ? p.quelleId : p.quelle === "fuhrpark_kosten" ? ereignisVon.get(p.quelleId) : null;
    if (id) { const b = brutto.get(id) || { ct: 0, p }; b.ct += cent(p.betrag); brutto.set(id, b); }
  }
  for (const a of abzuege || []) if (a && a.art === "material_verlust" && !brutto.has(a.ereignisId)) { const k = verlustKosten(a.ereignisId, positionen || [], material); if (k) brutto.set(a.ereignisId, k); }
  const brutto0 = new Map([...brutto].map(([id, b]) => [id, b.ct]));
  return (abzuege || []).flatMap((a) => {
    const b = a && ARTEN[a.art] && brutto.get(a.ereignisId); if (!b) return [];
    const ct = Math.min(cent(a.betrag), b.ct); if (!(ct > 0)) return []; b.ct -= ct;
    return [{ id: `lohnabzug:${a.ereignisId}:${a.art}`, kategorie: b.p.kategorie, kategorieFrei: b.p.kategorieFrei || null, bezeichnung: `Vom Lohn einbehalten: ${b.p.bezeichnung}`, betrag: -ct / 100, datum: a.tag || b.p.datum,
      baustelle: b.p.baustelle || null, fahrzeugId: b.p.fahrzeugId || null, ...(b.p.zuordnung ? { zuordnung: b.p.zuordnung } : {}), folgt: b.p.id, ...(/^\d{4}-\d{2}/.test(String(b.p.datum || "")) ? { anteilMonat: String(b.p.datum).slice(0, 7) } : {}), ...(b.p.verteilungsregel ? { verteilungsregel: b.p.verteilungsregel } : {}), quelle: a.art === "material_verlust" ? MATERIAL_LOHNABZUG_QUELLE : LOHNABZUG_QUELLE, quelleId: a.ereignisId, brutto: brutto0.get(a.ereignisId) / 100, erstelltRolle: a.art === "material_verlust" ? "material" : "fuhrpark", eigen: false, abgeleitet: true }];
  });
}

/** Dasselbe je Vorgang, für den Klick auf die Zahl (kostenTeile1224.js). `kp` : die Zeile des Lohnabzugs, ihr `quelleId` führt zum Eintrag. */
export function lohnabzugPosten(positionen = [], quelle = LOHNABZUG_QUELLE) {
  const je = new Map(); for (const p of (positionen || []).filter((x) => x && x.quelle === quelle)) { const x = je.get(p.quelleId) || { kp: p, b: 0, e: 0 }; x.b = cent(p.brutto); x.e -= cent(p.betrag); je.set(p.quelleId, x); }
  return [...je.values()].map(({ kp, b, e }) => ({ kp, brutto: b / 100, einbehalten: e / 100, netto: (b - e) / 100 }));
}

/** Brutto, vom Lohn einbehalten, netto — sur toutes les positions d'une source ; rien de retenu : null. */
export function lohnabzugSumme(positionen = [], quelle = LOHNABZUG_QUELLE) {
  const ab = (positionen || []).filter((p) => p && p.quelle === quelle); if (!ab.length) return null;
  const einbehalten = -ab.reduce((a, p) => a + cent(p.betrag), 0), brutto = [...new Map(ab.map((p) => [p.quelleId, cent(p.brutto)])).values()].reduce((a, x) => a + x, 0);
  return { brutto: brutto / 100, einbehalten: einbehalten / 100, netto: (brutto - einbehalten) / 100 };
}
