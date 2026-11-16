// ============================================================
//  AUD-D08-418 (05.11.2026, Business-Audit, lot E1) — LES CARTES LN DU
//  SALARIÉ SE RANGENT PAR PÉRIODE.
//
//  Constat (g3b, app MA › Anträge › ⭐ Leistungsnachweise) : « 17 offene
//  Nachweise » en 17 cartes à plat, une par Schicht, alors que la règle
//  d'unité affichée juste au-dessus (LN_EINHEIT_REGEL, AUD-D08-422) dit
//  « ein Leistungsnachweis je Baustelle und Leistungszeitraum ». Le salarié
//  ne voyait pas quelles Schichten un même Nachweis couvre.
//
//  Les cartes sont regroupées par Baustelle et par semaine du plan (le
//  `tag` de la semaine, standard de la maison : « danach je ISO-Woche »).
//  Rien ne change aux gestes : chaque carte garde sa clé (dépôt, Zeitraum,
//  retrait) ; le groupe ne fait que dire la période et ce qui y reste ouvert.
// ============================================================
import { isoWeek, isoDay } from "../../lib/dates.js";

const OFFEN = new Set(["angefordert", "abgelehnt"]);

/** [{ key, baustelle, kw, von, bis, offen, eintraege }] dans l'ordre des
 *  Schichten (la liste arrive triée par date). */
export function sakraLnGruppen(eintraege) {
  const je = new Map();
  for (const e of Array.isArray(eintraege) ? eintraege : []) {
    if (!e) continue;
    const k = `${e.tag || String(e.key || "").split("|")[0]}|${e.baustelle || ""}`;
    if (!je.has(k)) je.set(k, { key: k, baustelle: e.baustelle || "", kw: null, von: "", bis: "", offen: 0, eintraege: [] });
    const g = je.get(k);
    g.eintraege.push(e);
    if (OFFEN.has(e.status)) g.offen++;
    const iso = e.dd ? isoDay(e.dd) : "";
    if (iso) {
      if (!g.von || iso < g.von) g.von = iso;
      if (!g.bis || iso > g.bis) g.bis = iso;
      if (g.kw == null) { const w = isoWeek(e.dd); g.kw = Number.isFinite(w) ? w : null; }
    }
  }
  return [...je.values()];
}

/** « KW 45 · 02.11.–04.11.2026 » (ou un seul jour). */
export function sakraLnGruppenTitel(g) {
  const de = (iso) => (iso ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.` : "");
  const zr = !g.von ? "" : g.von === g.bis ? `${de(g.von)}${g.von.slice(0, 4)}` : `${de(g.von)}–${de(g.bis)}${g.bis.slice(0, 4)}`;
  return [g.kw != null ? `KW ${g.kw}` : "", zr].filter(Boolean).join(" · ");
}
