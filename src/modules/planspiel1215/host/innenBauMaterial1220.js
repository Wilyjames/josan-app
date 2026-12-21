// ============================================================
//  P-INNEN-WOCHE-BAU L5 · 20.12.2026 — MATERIAL ET LAGER DE L'INTÉRIEUR « BAUSTELLE » (clé fix:planspiel_innen_bau_material_1220, AUS).
//  Ordre n°102 (COORD2) : relevé INNEN-BRANCHEMENT-1220 — Baustelle · material, lager : « nicht gelesen » ; ils n'existent que
//  dans le Wochenplan (le matériel d'un Kasten : block.mat = [{ tag, artikelId, name, menge, einheit, … }]), exclu par la liste
//  blanche de lesen/innen/_schichten.js.
//  Ici : RIEN de plus n'est lu sur le réseau — on relit les semaines du Wochenplan que l'hôte a DÉJÀ (quellen.weeks), et on en
//  tire, par liste blanche :
//   · material = [{ baustelle, datum, kasten, artikel, text, menge, einheit }] (forme de lesen/innen/baustelle.js) ;
//   · lager    = [{ id, name }] : les articles du Lager nommés par ce matériel (une ligne avec artikelId vient du Lager).
//  JAMAIS lus : aucun prix ni montant (preis, ek, vk, wert, betrag, kosten…), ni standort, status, nachweis, eigentum, ni
//  aucun autre champ du Kasten (days.z, perDay.abgerechnet…). Un jour storniert ne sort pas (même règle que _schichten.js).
//  weeks absent → material/lager absents → « nicht gelesen » (jamais 0). Semaines lues sans matériel → liste vide = vrai 0.
//  AUS : rien n'est ajouté, l'objet reçu est rendu tel quel (le même).
// ============================================================
import { kwGrenzen } from "../lesen/innen/kw.js";
import { baustellenIndex, isoTag } from "../lesen/innen/_innen.js";

export const BAU_MATERIAL_SCHALTER = "fix:planspiel_innen_bau_material_1220";

const istObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const txt = (v) => String(v == null ? "" : v).trim();
const liste = (v) => (Array.isArray(v) ? v : []);
const storniert = (d) => /storn|abgesagt|entf/i.test(txt(d && d.status));
const MENGE = /^-?\d+(?:[.,]\d+)?$/;
const menge = (v) => { const s = txt(v); return MENGE.test(s) ? s.replace(",", ".") : null; };

/** La clé, lue comme toutes les autres (read_from) : seul « an » allume ; illisible = AUS. */
export function bauMaterialAn(an) {
  try { return typeof an === "function" && an(BAU_MATERIAL_SCHALTER) === true; } catch { return false; }
}

/** PUR : les semaines du Wochenplan → { material, lager }, ou null (« nicht gelesen »). Liste blanche : tag, artikelId, name, menge, einheit. */
export function materialAusWeeks(weeks, { baustellen = null } = {}) {
  if (!Array.isArray(weeks)) return null;
  const bauId = baustellenIndex(baustellen) || (() => null);
  const material = [], lager = new Map();
  for (const w of weeks) {
    if (!istObj(w)) continue;
    const g = kwGrenzen(isoTag(w.monday));
    if (!g) continue;
    liste(w.blocks).forEach((b, bi) => {
      if (!istObj(b)) return;
      const titel = liste(b.titles).map(txt);
      for (const m of liste(b.mat)) {
        if (!istObj(m)) continue;
        const d = Number(m.tag);
        if (!Number.isInteger(d) || d < 0 || d > 6) continue;
        const name = titel[d] || titel.find(Boolean) || "";
        if (!name) continue;
        const day = istObj(liste(b.days)[d]) ? b.days[d] : {};
        if (storniert(day)) continue;
        const artikel = txt(m.artikelId), text = txt(m.name);
        if (!artikel && !text) continue;   // une ligne vide du Kasten (« + Material » sans saisie) n'est pas du matériel
        material.push({ baustelle: bauId(name), datum: g.tage[d], kasten: bi, artikel: artikel || null, text: text || null, menge: menge(m.menge), einheit: txt(m.einheit) || null });
        if (artikel && text && !lager.has(artikel)) lager.set(artikel, { id: artikel, name: text });
      }
    });
  }
  return { material, lager: [...lager.values()] };
}

/** L'hôte : pour le domaine « baustelle », clé AN → quellen.material et quellen.lager tirés des semaines déjà lues. */
export function innenBauMaterial1220(domaene, quellen, { an } = {}) {
  if (domaene !== "baustelle" || !bauMaterialAn(an) || !istObj(quellen)) return quellen;
  if (Array.isArray(quellen.material) || Array.isArray(quellen.lager)) return quellen;   // une lecture d'ailleurs garde la main
  let r = null; try { r = materialAusWeeks(quellen.weeks, { baustellen: quellen.baustellen }); } catch { r = null; }
  return r ? { ...quellen, material: r.material, lager: r.lager } : quellen;
}
