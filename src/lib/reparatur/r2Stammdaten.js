// ============================================================
//  R2 (lot « réparation des données », 06.11.2026) — app:stammdaten FACE À
//  LA TABLE mitarbeiter.
//
//  Constat : des fiches divergent entre le blob (que l'écran lit) et la
//  ligne (read_from verwaltung = tables) : actives d'un côté, inactives de
//  l'autre ; funktionen absentes au blob ; nom vide au blob.
//  CE QUI FAIT FOI (décision du coordinateur) : la fiche la plus récente
//  d'après le journal (event_log, domaene stammdaten). Le journal de l'écran
//  (`mitarbeiter_geaendert`, App.jsx) nomme le CHAMP (`details.feld`) et sa
//  valeur d'après (`nachher`, en texte : « — » pour vide, une liste jointe
//  par des virgules) ; la suppression et la restauration du bureau
//  (`buero_fiche_geloescht` / `_wiederhergestellt`) disent l'état actif.
//
//  LA RÈGLE, champ par champ, puis fiche par fiche :
//   · pour chaque champ qui diffère, la DERNIÈRE ligne du journal qui le
//     nomme ; le côté (blob ou ligne) dont la valeur est son `nachher` fait
//     foi ; les deux, aucun, ou pas de ligne : INDÉCIDABLE ;
//   · tous les champs du même côté : l'autre côté reçoit la fiche entière de
//     ce côté-là ; un champ indécidable, ou des champs de côtés différents :
//     la fiche est MISE DE CÔTÉ pour Wilfrid ;
//   · une ligne ne porte pas un nom vide (la porte le refuse) : un blob sans
//     nom qui ferait foi met la fiche de côté ;
//   · les fiches sans nom ne sont PAS sautées (fichenAbgleichen les saute,
//     lib/lohnsaetze.js:386) : elles sont comparées et listées comme les autres.
//  Les valeurs ne s'impriment pas (données personnelles) : ids et champs.
//  Fonctions PURES : le banc les joue sans base.
// ============================================================
import { ficheAusZeile, ficheGleich } from "../../data/repositories/stammdatenTabellen.js";

/** La valeur telle que le journal de l'écran l'écrit (App.jsx, `mitarbeiter_geaendert`). */
export const alsJournalText = (v) => (v == null || v === "" ? "—" : Array.isArray(v) ? (v.length ? String(v) : "—") : String(v));

const AKTIV_AKTIONEN = { buero_fiche_geloescht: "false", buero_fiche_wiederhergestellt: "true" };

/** Les champs de premier niveau où deux fiches diffèrent (sans `id`). */
export function felderDiff(a, b) {
  const keys = new Set([...Object.keys(a || {}), ...Object.keys(b || {})]);
  keys.delete("id");
  return [...keys].filter((k) => !ficheGleich((a || {})[k] ?? null, (b || {})[k] ?? null)).sort();
}

/** La dernière ligne du journal qui dit la valeur d'un champ de cette fiche. */
export function letzteAussage(journal, id, feld) {
  let best = null;
  for (const e of journal || []) {
    if (!e || String(e.ref_text) !== String(id)) continue;
    const d = (e.payload && typeof e.payload === "object" ? (e.payload.details || e.payload) : null) || {};
    let nachher = null;
    if (e.aktion === "mitarbeiter_geaendert" && d.feld === feld) nachher = e.nachher;
    else if (feld === "aktiv" && AKTIV_AKTIONEN[e.aktion]) nachher = AKTIV_AKTIONEN[e.aktion];
    else continue;
    const t = Date.parse(e.am instanceof Date ? e.am.toISOString() : e.am);
    if (!best || t > best.t || (t === best.t && String(e.id) > String(best.id))) best = { t, id: e.id, aktion: e.aktion, nachher: nachher == null ? "—" : String(nachher) };
  }
  return best;
}

/**
 * @param {object} p
 * @param {Array}  p.blob     sd.mitarbeiter
 * @param {Array}  p.zeilen   les lignes de stammdaten_fichen_lesen (avec fiche_version)
 * @param {Array}  p.journal  event_log domaene stammdaten { id, am, aktion, ref_text, nachher, payload }
 */
export function r2Plan({ blob, zeilen, journal }) {
  const B = new Map((Array.isArray(blob) ? blob : []).filter((m) => m && m.id != null).map((m) => [String(m.id), m]));
  const Z = new Map((Array.isArray(zeilen) ? zeilen : []).filter((r) => r && r.source_key).map((r) => [String(r.source_key), { fiche: ficheAusZeile(r), version: Number(r.fiche_version || 0) }]));
  const faelle = [];
  for (const [id, b] of B) {
    const z = Z.get(id);
    if (!z) { faelle.push({ id, art: "beiseite", grund: "aucune ligne en table pour cette fiche (hors du cas R2)", felder: [] }); continue; }
    //  On compare ce que la ligne PEUT porter : les champs que ficheAusZeile rend, plus les autres (weitere).
    const felder = felderDiff(b, z.fiche);
    if (!felder.length) continue;
    const ohneName = !(typeof b.name === "string" && b.name.trim());
    const urteile = felder.map((f) => {
      const a = letzteAussage(journal, id, f);
      if (!a) return { feld: f, seite: null, grund: "aucune ligne du journal ne nomme ce champ" };
      const blobGleich = alsJournalText(b[f]) === a.nachher, zeileGleich = alsJournalText(z.fiche[f]) === a.nachher;
      if (blobGleich === zeileGleich) return { feld: f, seite: null, am: a.t, grund: blobGleich ? "les deux côtés disent la valeur du journal" : "aucun côté ne dit la valeur du journal" };
      return { feld: f, seite: blobGleich ? "blob" : "zeile", am: a.t, ereignis: a.id };
    });
    const seiten = [...new Set(urteile.map((u) => u.seite))];
    const basis = { id, felder, urteile, ohneName, blobFiche: b, zeileFiche: z.fiche, zeileVersion: z.version };
    if (seiten.includes(null)) { faelle.push({ ...basis, art: "beiseite", grund: `indécidable : ${urteile.filter((u) => !u.seite).map((u) => `${u.feld} (${u.grund})`).join(" ; ")}` }); continue; }
    if (seiten.length > 1) { faelle.push({ ...basis, art: "beiseite", grund: `les champs ne font pas foi du même côté (${urteile.map((u) => `${u.feld}→${u.seite}`).join(", ")})` }); continue; }
    if (seiten[0] === "blob") {
      if (ohneName) { faelle.push({ ...basis, art: "beiseite", grund: "le blob fait foi mais n'a pas de nom : une ligne ne porte pas un nom vide" }); continue; }
      faelle.push({ ...basis, art: "zeile_schreiben", grund: "le blob fait foi : la ligne reçoit la fiche du blob" });
    } else {
      faelle.push({ ...basis, art: "blob_schreiben", grund: "la ligne fait foi : le blob reçoit la fiche de la ligne" });
    }
  }
  for (const [id] of Z) if (!B.has(id)) faelle.push({ id, art: "beiseite", grund: "ligne sans fiche au blob (hors du cas R2)", felder: [] });
  return faelle;
}

/** Le blob avec les fiches remplacées par celles des lignes (ordre gardé). */
export function blobMitZeilen(sd, ersatz) {
  const E = new Map(ersatz.map((f) => [String(f.id), f]));
  return { ...sd, mitarbeiter: (sd.mitarbeiter || []).map((m) => (m && E.has(String(m.id)) ? E.get(String(m.id)) : m)) };
}
