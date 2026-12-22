// ============================================================
//  PLANSPIEL · PLAN 1222 · OPTIMUM — poser une perturbation, puis une option, sur une COPIE du monde de la V2 (PUR).
//  Le monde reçu n'est jamais modifié. Contrat : _vertrag.js.
// ============================================================
import { ohne, ueberlappt, istSegment } from "../../../../v2/kern/zeit.js";

export const liste = (x) => (Array.isArray(x) ? x : []);
export const txt = (v) => (v == null ? "" : String(v)).trim();
export const gleich = (a, b) => txt(a).toLowerCase() === txt(b).toLowerCase();
export const IMMER = Object.freeze({ von: 0, bis: 9e12 });

/** `[id | { id, von, bis }]` → Map id → [segment] (sans bornes : toujours). */
export function ausfaelle(roh) {
  const m = new Map();
  for (const x of liste(roh)) {
    const o = x && typeof x === "object" ? x : { id: x };
    const id = txt(o.id);
    if (!id) continue;
    const s = { von: Number.isInteger(o.von) ? o.von : IMMER.von, bis: Number.isInteger(o.bis) ? o.bis : IMMER.bis };
    if (istSegment(s)) m.set(id, [...(m.get(id) || []), s]);
  }
  return m;
}
export const faelltAus = (m, id, seg) => (m.get(id) || []).some((s) => ueberlappt(s, seg));

export function stoerungLesen(st = {}) {
  const s = st && typeof st === "object" ? st : {};
  return { personen: ausfaelle(s.ohnePersonen), fahrzeuge: ausfaelle(s.ohneFahrzeuge), haeuser: new Set(liste(s.ohneHaeuser).map(txt).filter(Boolean)) };
}

/** Le monde APRÈS la perturbation, avant toute réponse : la personne quitte ses Schichten, le véhicule et la maison ne servent plus. */
export function stoerungAnwenden(welt, stoerung) {
  const w = welt || {}, S = stoerungLesen(stoerung);
  const p = w.personal || {};
  const personal = { ...p,
    // toujours absente : elle sort de la liste ; absente un temps : ce temps devient une Sperre (l'existence, jamais le motif)
    ressourcen: liste(p.ressourcen).filter((r) => r && !(S.personen.get(r.id) || []).some((s) => s.bis >= IMMER.bis && s.von <= 0))
      .map((r) => (S.personen.has(r.id) ? { ...r, eigenschaften: { ...(r.eigenschaften || {}), sperren: [...liste(r.eigenschaften && r.eigenschaften.sperren), ...S.personen.get(r.id)] } } : r)),
    zuteilungen: liste(p.zuteilungen).filter((z) => z && !(z.segment && faelltAus(S.personen, z.ressourceId, z.segment))) };
  let fahrzeug = w.fahrzeug || null;
  if (fahrzeug) {
    const weg = (id) => (S.fahrzeuge.get(id) || []).some((s) => s.bis >= IMMER.bis && s.von <= 0);
    fahrzeug = { ...fahrzeug,
      fahrzeuge: Array.isArray(fahrzeug.fahrzeuge) ? fahrzeug.fahrzeuge.filter((f) => f && !weg(f.id)) : fahrzeug.fahrzeuge,
      belegt: [
        // la Zuordnung d'une personne absente ne retient plus le véhicule pendant son absence (il reste à remettre)
        ...liste(fahrzeug.belegt).flatMap((z) => {
          const aus = z && z.personId ? S.personen.get(z.personId) : null;
          return !aus || !istSegment(z.segment) ? [z] : ohne([z.segment], aus).map((segment) => ({ ...z, segment }));
        }),
        ...[...S.fahrzeuge].filter(([id]) => !weg(id)).flatMap(([id, segs]) => segs.map((segment) => ({ ressourceId: id, engagementId: "stoerung:ausfall", personId: null, segment, rolle: "ausfall" }))),
      ] };
  }
  const betten = w.betten && Array.isArray(w.betten.unterkuenfte) && S.haeuser.size
    ? { ...w.betten, unterkuenfte: w.betten.unterkuenfte.filter((u) => u && !S.haeuser.has(txt(u.id))) } : w.betten || null;
  return { ...w, personal, fahrzeug, betten };
}

/** Une option jouée sur la copie : → un nouveau monde, prêt pour gesamtPruefen. Rien n'est écrit. */
export function optionAnwenden(welt, stoerung, option, { fuehrerschein = () => "unbekannt" } = {}) {
  const w = stoerungAnwenden(welt, stoerung);
  const wahl = new Map(liste(option && option.wahl).filter((x) => x.zustand !== "nicht_moeglich").map((x) => [x.engagementId, x]));
  if (!wahl.size) return w;
  const zuteilungen = [...liste(w.personal.zuteilungen).filter((z) => !wahl.has(z.engagementId)),
    ...[...wahl.values()].flatMap((x) => x.besetzung.map((b) => ({ ressourceId: b.personId, engagementId: x.engagementId, segment: { ...x.segment }, rolle: b.funktion, ...(b.zweitfunktion ? { zweitfunktion: true } : {}) })))];
  const engagements = liste(w.engagements).map((e) => {
    const x = wahl.get(e.engagementId);
    if (!x) return e;
    const n = { ...e };
    if (x.fahrzeug && x.fahrzeug.art !== "nicht_gelesen") n.fahrzeug = { ...(e.fahrzeug || {}), fahrer: [...new Set(x.besetzung.map((b) => b.personId))].map((personId) => ({ personId, fuehrerschein: fuehrerschein(personId) })) };
    const bett = x.besetzung.filter((b) => b.unterkunft && b.unterkunft.art !== "nicht_noetig");
    if (bett.length) n.bett = { ...(e.bett || {}), naechte: bett[0].unterkunft.naechte, ort: (e.bett && e.bett.ort) || e.baustelle, personen: [...new Set(bett.map((b) => b.personId))].map((personId) => ({ personId })) };
    else delete n.bett;
    return n;
  });
  let fahrzeug = w.fahrzeug;
  if (fahrzeug) {
    const neu = [...wahl.values()].filter((x) => x.fahrzeug && x.fahrzeug.fahrzeugId && x.fahrzeug.art !== "bleibt");
    fahrzeug = { ...fahrzeug, belegt: [...liste(fahrzeug.belegt), ...neu.map((x) => ({ ressourceId: x.fahrzeug.fahrzeugId, engagementId: `option:${x.engagementId}`, personId: x.fahrzeug.fahrerId || (x.besetzung[0] && x.besetzung[0].personId) || null, segment: { ...x.segment }, rolle: "zuordnung" }))] };
  }
  return { ...w, engagements, personal: { ...w.personal, zuteilungen }, fahrzeug };
}
