// ============================================================
//  Z1 · RACCORDEMENT 6 — UNE SEULE MÉMOIRE (concept ch. 7 : « Les leçons d'Erfahrung sont lues par la Machbarkeit, les
//  Ketten et le Planungsassistent. La Bilanz compte les heures sauvées. Le Radar entre dans la Lage. »).
//  Clé zwilling:raccord_36_1213 — AUS : aucun appel. Fonctions PURES.
//
//   · lehrenNebenan — les leçons qui valent pour CE chantier ou CETTE situation (client du chantier, fonction de la
//     Schicht), jugées par le juge unique d'Erfahrung (`lehrenFuer`). Une leçon close ne revient pas.
//   · gerettet      — la Bilanz : les heures sauvées SI les faits fermés les portaient ; sinon le nombre de cas, dit
//     comme tel. Jamais une heure estimée.
//   · radarKurz     — la carte courte du Radar pour la Lage, à partir de `radarZusammenfassung`.
// ============================================================
import { lehrenFuer, LEHRE_BEREICHE } from "../../../lib/erfahrung/lehren.js"; import { leerSatz } from "../../../lib/planUngelesen.js";
import { baustellenDerWoche } from "../../erfahrung/lageQuellen.js"; import { radarZiel } from "../../smart/radarRepository.js";

const txt = (v) => (v == null ? "" : String(v).trim());

/** Les mots du domaine d'une leçon. */
export const BEREICH_WORT = Object.freeze({ ln: "Leistungsnachweis", unterkunft: "Unterkunft", material: "Material" });

/** Le client d'un chantier, lu dans les semaines que l'hôte tient déjà ; null s'il n'y est pas nommé. */
export function kundeAusWochen(wochen, baustelle) {
  const n = txt(baustelle).toLowerCase();
  if (!n) return null;
  for (const w of (Array.isArray(wochen) ? wochen : [wochen]).filter(Boolean)) {
    const b = baustellenDerWoche(w).find((x) => txt(x.name).toLowerCase() === n && txt(x.kunde));
    if (b) return txt(b.kunde);
  }
  return null;
}

/**
 * @param lehren   la liste du magasin : `undefined` = pas encore lue, `null` = magasin muet.
 * @param kontext  { baustelle, kunde, funktion } — ce que l'écran connaît déjà ; `funktion` peut être une liste (une
 *                 Anfrage de Machbarkeit demande plusieurs fonctions : une leçon vaut si elle vaut pour l'une d'elles).
 * @returns { stand: "laedt"|"stumm"|"ohne_ort"|"gelesen", treffen: [{ id, bereich, text }], unklar: number }
 */
export function lehrenNebenan(lehren, { baustelle = "", kunde = "", funktion = "" } = {}) {
  if (lehren === undefined) return { stand: "laedt", treffen: [], unklar: 0 };
  if (lehren === null) return { stand: "stumm", treffen: [], unklar: 0 };
  void baustelle;   // le nom du chantier seul ne juge rien : il sert à l'appelant pour retrouver son client
  const k = txt(kunde) ? { kunde: txt(kunde) } : {};
  const fn = [...new Set((Array.isArray(funktion) ? funktion : [funktion]).map(txt).filter(Boolean))];
  // Sans client ni fonction connus, aucune leçon ne se rattache (une leçon a toujours une portée) : un zéro honnête,
  // pas toute la mémoire de la maison.
  if (!k.kunde && !fn.length) return { stand: "ohne_ort", treffen: [], unklar: 0 };
  const kontexte = fn.length ? fn.map((f) => ({ ...k, funktion: f })) : [k];
  const treffen = [], gesehen = new Set(), unklarIds = new Set();
  for (const bereich of LEHRE_BEREICHE) {
    for (const kontext of kontexte) {
      const r = lehrenFuer({ lehren, bereich, kontext });
      if (!r) continue;
      for (const t of r.treffen) {
        const l = t.lehre;
        if (!l || gesehen.has(l.id)) continue;
        gesehen.add(l.id);
        treffen.push({ id: txt(l.id), bereich, text: txt(l.text) });
      }
      for (const t of r.unklar) if (t.lehre) unklarIds.add(t.lehre.id);
    }
  }
  for (const id of gesehen) unklarIds.delete(id);
  return { stand: "gelesen", treffen, unklar: unklarIds.size };
}

/**
 * La Bilanz en heures sauvées. `bilanz` : `bilanzDerWoche(...)` ; `vorher` : la photo de la semaine (ses faits).
 * Un fait « angenommen und erledigt » compte ses heures s'il les portait (`stunden`) ; sinon il compte comme un cas.
 * → { gemessen, faelle, mitStunden, stunden } ; `stunden` null quand aucun cas ne porte d'heures.
 */
export function gerettet(bilanz, vorher = null) {
  const a = bilanz && bilanz.angenommen;
  if (!a || !a.gelesen || !Array.isArray(a.liste)) return { gemessen: false, faelle: null, mitStunden: 0, stunden: null };
  const jeId = new Map((Array.isArray(vorher) ? vorher : []).filter((e) => e && e.id).map((e) => [txt(e.id), e]));
  let summe = 0, mit = 0;
  for (const e of a.liste) {
    const quelle = (e && e.stunden != null) ? e : jeId.get(txt(e && e.id));
    const s = quelle && Number(quelle.stunden);
    if (quelle && quelle.stunden != null && Number.isFinite(s) && s >= 0) { summe += s; mit++; }
  }
  return { gemessen: true, faelle: a.liste.length, mitStunden: mit, stunden: mit ? Math.round(summe * 10) / 10 : null };
}

/** La phrase de la Bilanz en heures. */
export function gerettetText(g) {
  if (!g || !g.gemessen) return "Gerettete Stunden: nicht gemessen";
  if (!g.faelle) return "Gerettete Stunden: in diesem Zeitraum nichts angenommen und erledigt";
  const faelle = `${g.faelle} ${g.faelle === 1 ? "Fall" : "Fälle"} angenommen und erledigt`;
  if (g.stunden == null) return `Gerettete Stunden: aus den vorhandenen Daten nicht messbar — ${faelle}`;
  const h = `${String(g.stunden).replace(".", ",")} Std. gerettet`;
  return g.mitStunden < g.faelle ? `${h} (aus ${g.mitStunden} von ${g.faelle} Fällen; die übrigen ohne Stunden)` : `${h} · ${faelle}`;
}

/**
 * La carte courte du Radar. `r` : `useRadarLage` (undefined = interrupteur du Radar éteint ou pas lu) ; `recht` : le
 * profil porte le droit de lire le Radar. → null (rien à montrer : pas le droit) ou { stand, text, schwaechste }.
 */
export function radarKurz(r, { recht = false } = {}) {
  if (!recht) return null;
  if (!r || !r.gelesen) return { stand: "ungemessen", text: "Radar: nicht gemessen", schwaechste: null };
  if (!r.gemessen) return { stand: "leer", text: leerSatz("Radar: noch keine Audit-Probe"), schwaechste: null };
  const l = `${r.luecken} ${r.luecken === 1 ? "Lücke" : "Lücken"}`;
  const s = Array.isArray(r.schwaechste) && r.schwaechste[0] ? r.schwaechste[0] : null;
  return { stand: r.luecken ? "luecken" : "ok", text: `Radar: ${r.score} % · ${l}`,
    schwaechste: s ? { name: txt(s.bezeichnung) || txt(s.ziel_id), score: s.score, ...(radarZiel(s) || {}) } : null };
}
