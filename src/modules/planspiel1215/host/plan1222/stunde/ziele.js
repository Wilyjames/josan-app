// ============================================================
//  PLANSPIEL · PLAN 1222 · STUNDE — LES OBJECTIFS D'UN PROFIL, mesurés comme dans « Mein Zwilling › Mein Regelkreis »
//  (leitstand/ProfilZieleVoll.jsx) : même fonction (profilZieleVoll), mêmes entrées, même goulot, même poids. PUR.
//  Pour SA file seulement : la file d'un profil ne dit rien des objectifs d'un autre (il paraîtrait « erreicht » à tort).
//  Le texte des cas (il peut nommer une personne) ne sort pas : seul le texte général de la règle.
// ============================================================
import { startZeitraum } from "../../../../../lib/einFenster1222.js";
import { regelVon } from "../../../../../lib/entscheidungen.js";
import { ketteVoll } from "../../../../zwillingRegler/leitstand/kette.js";
import { profilZieleVoll } from "../../../../zwillingRegler/leitstand/ziele.js";
import { profilSollStand } from "../../../../zwillingRegler/eineSeite/sollZiele.js";
import { messungAn } from "../../../../zwillingRegler/messung/schalter.js";
import { wocheQuelle } from "../../../../zwillingRegler/quelle/zahlenQuelle1216.js";
import { verteilungStand, katalogProfileFuerRegel, katalogGibt } from "../../../../zwillingRegler/stand.js";

const FELDER = ["id", "text", "stand", "faelle", "spaet", "imTakt", "unbekannt", "stunden", "stundenArt", "schwelle", "grund", "erlaubt"];

/** → { ziele, aktionen (≤ 3), alleWahr } ; null : profil sans boucle. File pas lue : chaque objectif « nicht_gemessen ». */
export function zieleDesProfils({ profil, daten = null, faelle = null, heute = "", jetzt = new Date(), gemerkt = (_, fn) => fn() }) {
  const alle = Array.isArray(faelle) ? faelle : null;
  const kompass = { gelesen: !!alle, aufgaben: (alle || []).filter((f) => f && !f.nichtGemessen), stumm: (alle || []).filter((f) => f && f.nichtGemessen) };
  const d = daten && Array.isArray(daten.weeks) ? daten : null;
  const v = d ? gemerkt("ziele", () => ketteVoll(d.weeks, { lnState: d.lnState, istState: d.istState, projekte: d.projekte, stand: d.stand, vorschau: false, wahr: d.wahr || null })) : null;
  const w = d ? wocheQuelle(d, kompass.aufgaben, heute, startZeitraum(heute), { gemerkt }) : null;
  const verteilung = verteilungStand();
  const r = profilZieleVoll(profil, kompass, { profilSoll: profilSollStand(), heute, jetzt: jetzt.toISOString(), fristen: d ? d.fristen : null, quellen: d ? d.quellen || {} : {}, ...(messungAn() && d && d.messung ? { messung: d.messung } : {}),
    einsaetze: v ? v.einsaetze : [], katalogGibt: (regel) => !verteilung || katalogProfileFuerRegel(regel, verteilung) == null || katalogGibt(profil, regel, verteilung),
    gewicht: w ? w.gewichte[profil] || null : null, gesamt: null, engpass: w && w.engpass ? w.engpass.nr : null });
  if (!r) return null;
  return {
    ziele: r.ziele.map((z) => Object.fromEntries(FELDER.map((k) => [k, z[k] ?? null]))),
    aktionen: (r.aktionen || []).map((a) => { const rg = regelVon(a.regel); return { regel: a.regel, text: (rg && rg.text) || "Offener Fall", anzahl: a.anzahl ?? null, stunden: a.stunden ?? null }; }),
    alleWahr: r.alleWahr === true,
  };
}

/** Pose sur le profil du compte ses `ziele`, `aktionen`, `alleWahr`, calculés à la première lecture seulement (rien si personne ne les regarde). */
export function zieleAnhaengen(stand, eingabe, rechnen = zieleDesProfils) {
  const p = stand && Array.isArray(stand.profile) ? stand.profile.find((x) => x.key === eingabe.profil) : null;
  if (!p) return stand;
  let wert; const hol = () => { if (wert === undefined) { try { wert = rechnen(eingabe); } catch (e) { console.error(e); wert = null; } } return wert; };
  for (const [k, leer] of [["ziele", []], ["aktionen", null], ["alleWahr", null]]) Object.defineProperty(p, k, { configurable: true, enumerable: true, get: () => { const w = hol(); return w ? w[k] : leer; } });
  return stand;
}
