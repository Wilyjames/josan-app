// ============================================================
//  V2 · DOSSIER (T-A, 16.12.2026) · beziehung.js — LA RELATION DATÉE (concept 5.3, 16.3 « Relation »).
//  Une relation relie deux objets (Posten, Person, Fahrzeug, Bett, Artikel, Büro, Engagement, Projekt…) :
//    { id, von: {art,id}, nach: {art,id}, typ, bindung, gruppe, segment: {von, bis|null}, quelle, version,
//      gelesenAm, pruefung, sichtbarkeit }
//  · segment : minutes epoch, [von, bis) ; bis = null → relation encore ouverte (fin éventuelle, 5.3).
//  · bindung : pflicht (toutes nécessaires) | alternativ (au moins une de la `gruppe`) | fakultativ | provisorisch.
//  · pruefung : geprueft | offen | unbekannt (état de vérification).
//  · quelle / version / gelesenAm : la source qui fait foi, sa version, le moment de lecture (minute epoch ou null).
//  · id STABLE = « bz-<fnv64(von|nach|typ|segment.von|quelle)> » : la même relation relue garde son identité,
//    une nouvelle version de la source ne crée pas une seconde relation (elle la remplace : `neuesteJeId`).
//  PUR : importe seulement le kern (R-A).
// ============================================================
import { istSegment, ueberlappt } from "../kern/zeit.js";
import { fnv64 } from "../kern/verdikt.js";

export const BINDUNGEN = Object.freeze(["pflicht", "alternativ", "fakultativ", "provisorisch"]);
export const PRUEFUNGEN = Object.freeze(["geprueft", "offen", "unbekannt"]);
export const OFFEN_ENDE = null;

const txt = (v) => (v == null ? "" : String(v)).trim();

/** La clé d'un nœud : « <art>:<id> » ; "" si l'art ou l'id manque. */
export function knoten(art, id) {
  const a = txt(art), i = txt(id);
  return a && i ? `${a}:${i}` : "";
}
export const knotenVon = (ref) => (ref && typeof ref === "object" ? knoten(ref.art, ref.id) : txt(ref));

/** Segment d'une relation : fin ouverte admise (bis = null). */
export function istRelSegment(s) {
  if (!s || typeof s !== "object" || !Number.isInteger(s.von)) return false;
  return s.bis === null || (Number.isInteger(s.bis) && s.bis > s.von);
}

/** La relation est-elle valable pendant au moins une minute de `fenster` (segment) ? Sans fenêtre : oui. */
export function giltIn(bz, fenster) {
  if (!fenster) return true;
  if (!istSegment(fenster)) return false;
  const s = bz.segment;
  return ueberlappt({ von: s.von, bis: s.bis == null ? Math.max(s.von + 1, fenster.bis) : s.bis }, fenster);
}

/** La relation vaut-elle à cet instant ? */
export const giltAm = (bz, minute) => bz.segment.von <= minute && (bz.segment.bis == null || minute < bz.segment.bis);

export function beziehungsId({ von, nach, typ, segment, quelle }) {
  return `bz-${fnv64(`${knotenVon(von)}|${knotenVon(nach)}|${txt(typ)}|${segment.von}|${txt(quelle)}`)}`;
}

/** Contrôle sans correction : { ok, fehler: [texte allemand] }. */
export function pruefeBeziehung(b) {
  const f = [];
  if (!b || typeof b !== "object") return { ok: false, fehler: ["Beziehung: kein Objekt"] };
  if (!knotenVon(b.von)) f.push("Beziehung: von fehlt (art und id)");
  if (!knotenVon(b.nach)) f.push("Beziehung: nach fehlt (art und id)");
  if (knotenVon(b.von) && knotenVon(b.von) === knotenVon(b.nach)) f.push("Beziehung: von und nach sind dasselbe Objekt");
  if (!txt(b.typ)) f.push("Beziehung: typ fehlt");
  if (!BINDUNGEN.includes(b.bindung)) f.push(`Beziehung: bindung unbekannt (${txt(b.bindung) || "leer"})`);
  if (b.bindung === "alternativ" && !txt(b.gruppe)) f.push("Beziehung: alternativ braucht eine gruppe");
  if (!istRelSegment(b.segment)) f.push("Beziehung: segment ungültig ([von, bis) oder bis offen)");
  if (!txt(b.quelle)) f.push("Beziehung: quelle fehlt");
  if (!PRUEFUNGEN.includes(b.pruefung)) f.push(`Beziehung: pruefung unbekannt (${txt(b.pruefung) || "leer"})`);
  if (b.gelesenAm != null && !Number.isInteger(b.gelesenAm)) f.push("Beziehung: gelesenAm muss eine Minute sein");
  return { ok: f.length === 0, fehler: f };
}

/**
 * Construit une relation gelée et valide. Défauts prudents : bindung « pflicht », pruefung « unbekannt »,
 * version « nicht gelesen » absente → null, sichtbarkeit « fachbereich » (le détail reste au métier, 16.5).
 */
export function beziehung({ von, nach, typ, bindung = "pflicht", gruppe = null, segment, quelle, version = null,
  gelesenAm = null, pruefung = "unbekannt", sichtbarkeit = "fachbereich", merkmale = {} } = {}) {
  const v = { art: txt(von && von.art), id: txt(von && von.id) };
  const n = { art: txt(nach && nach.art), id: txt(nach && nach.id) };
  const seg = segment ? { von: segment.von, bis: segment.bis === undefined ? null : segment.bis } : segment;
  const b = { von: v, nach: n, typ: txt(typ), bindung, gruppe: gruppe == null ? null : txt(gruppe), segment: seg,
    quelle: txt(quelle), version: version == null ? null : txt(version), gelesenAm, pruefung, sichtbarkeit: txt(sichtbarkeit) || "fachbereich",
    merkmale: { ...(merkmale || {}) } };
  const p = pruefeBeziehung(b);
  if (!p.ok) throw new TypeError(`Beziehung ungültig: ${p.fehler.join("; ")}`);
  return Object.freeze({ id: beziehungsId(b), ...b });
}

/**
 * Une liste dont chaque relation n'apparaît qu'une fois : pour un même id, la version la plus récente
 * (ordre de version texte, puis gelesenAm) fait foi ; les autres sont rendues dans `ersetzt` (jamais effacées).
 */
export function neuesteJeId(liste = []) {
  const best = new Map(), ersetzt = [];
  const rang = (b) => [txt(b.version), Number.isInteger(b.gelesenAm) ? b.gelesenAm : -1];
  for (const b of Array.isArray(liste) ? liste : []) {
    if (!b || !b.id) continue;
    const alt = best.get(b.id);
    if (!alt) { best.set(b.id, b); continue; }
    const [va, ga] = rang(alt), [vb, gb] = rang(b);
    const neuer = vb.localeCompare(va, "de", { numeric: true }) > 0 || (vb === va && gb > ga);
    if (neuer) { ersetzt.push(alt); best.set(b.id, b); } else ersetzt.push(b);
  }
  return { beziehungen: [...best.values()], ersetzt };
}
