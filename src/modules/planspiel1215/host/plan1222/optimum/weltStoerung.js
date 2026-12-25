// ============================================================
//  PLANSPIEL · PLAN 1222 · OPTIMUM — poser une perturbation, puis une option, sur une COPIE du monde de la V2 (PUR).
//  Le monde reçu n'est jamais modifié. Contrat : _vertrag.js.
// ============================================================
import { arbzgArbeitsMinuten } from "../../../../../lib/pauseRegel.js";
import { ohne, ueberlappt, istSegment, nacht, plusTage } from "../../../../v2/kern/zeit.js"; import { zuNah } from "../../../../v2/personal/ruhe1225.js";

export const liste = (x) => (Array.isArray(x) ? x : []);
export const txt = (v) => (v == null ? "" : String(v)).trim();
export const gleich = (a, b) => txt(a).toLowerCase() === txt(b).toLowerCase();
/** LES HEURES, partout les mêmes que SIMKERN et la chaîne de la semaine : sans la Pause (lib/pauseRegel.js). Par place. */
export const netto = (s) => arbzgArbeitsMinuten(s.bis - s.von);
/** Ce qu'une place perd si l'on commence `spaet` minutes après l'heure. Jamais moins en arrivant plus tard : la règle des pauses saute
 *  (361 min → 331, 360 min → 360), donc la plus petite durée restante sur le chemin fait foi. */
export function verlustBei(s, spaet) {
  const d = s.bis - s.von, rest = Math.max(0, d - Math.max(0, spaet));
  return Math.max(0, netto(s) - Math.min(arbzgArbeitsMinuten(rest), ...[361, 541, 600].filter((x) => x > rest && x <= d).map(arbzgArbeitsMinuten)));
}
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
  return { personen: ausfaelle(s.ohnePersonen), fahrzeuge: ausfaelle(s.ohneFahrzeuge), haeuser: new Set(liste(s.ohneHaeuser).map(txt).filter(Boolean)), scheine: ausfaelle(s.ohneFuehrerschein) };
}

/** Le lit d'une personne absente : libre pour les nuits ENTIÈREMENT dans l'absence ; les autres nuits restent à elle. */
function bettenFreigeben(unterkuenfte, personen) {
  if (!personen.size) return unterkuenfte;
  return unterkuenfte.map((u) => {
    if (!u || !liste(u.belegungen).some((b) => b && personen.has(txt(b.maId)))) return u;
    return { ...u, belegungen: u.belegungen.flatMap((b) => {
      const aus = b && personen.get(txt(b.maId)), von = txt(b && b.von).slice(0, 10), bis = txt(b && b.bis).slice(0, 10);
      if (!aus) return [b];
      const frei = (iso) => { return !ohne([nacht(iso).segment], aus).length; };
      if (aus.some((s) => s.von <= IMMER.von && s.bis >= IMMER.bis)) return [];
      if (!von || !bis || bis < von) return [b];                 // un séjour sans fin écrite : rien ne dit qu'il se libère
      const teile = [];
      for (let t = von, i = 0; t <= bis && i < 400; t = plusTage(t, 1), i += 1) {
        if (frei(t)) continue;
        const z = teile[teile.length - 1];
        if (z && plusTage(z.bis, 1) === t) z.bis = t; else teile.push({ von: t, bis: t });
      }
      return teile.length === 1 && teile[0].von === von && teile[0].bis === bis ? [b] : teile.map((x) => ({ ...b, von: x.von, bis: x.bis }));
    }) };
  });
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
  const betten = w.betten && Array.isArray(w.betten.unterkuenfte) && (S.haeuser.size || S.personen.size)
    ? { ...w.betten, unterkuenfte: bettenFreigeben(w.betten.unterkuenfte.filter((u) => u && !S.haeuser.has(txt(u.id))), S.personen) } : w.betten || null;
  // sans permis : la personne travaille, elle ne conduit plus
  const engagements = S.scheine.size ? liste(w.engagements).map((e) => (e && e.fahrzeug && liste(e.fahrzeug.fahrer).some((f) => f && faelltAus(S.scheine, f.personId, e.segment))
    ? { ...e, fahrzeug: { ...e.fahrzeug, fahrer: e.fahrzeug.fahrer.map((f) => (f && faelltAus(S.scheine, f.personId, e.segment) ? { ...f, fuehrerschein: "ungueltig" } : f)) } } : e)) : w.engagements;
  return { ...w, engagements, personal, fahrzeug, betten };
}

const ruheVon = (w) => { const r = Number(w && w.personal && w.personal.regeln && w.personal.regeln.ruheMinuten); return Number.isFinite(r) && r >= 0 ? r : 660; };
/** Cette place du plan est-elle quittée par l'option ? (la personne prend ailleurs une place qui la touche, repos compris) */
export const verlassen = (z, wahl, ruhe) => !!z && istSegment(z.segment) && [...wahl.values()].some((x) => x.engagementId !== z.engagementId
  && x.besetzung.some((b) => b.neu && b.personId === z.ressourceId) && zuNah(x.segment, z.segment, ruhe));

/** Une option jouée sur la copie : → un nouveau monde, prêt pour gesamtPruefen. Rien n'est écrit. */
export function optionAnwenden(welt, stoerung, option, { fuehrerschein = () => "unbekannt" } = {}) {
  const w = stoerungAnwenden(welt, stoerung), scheine = stoerungLesen(stoerung).scheine;
  const wahl = new Map(liste(option && option.wahl).filter((x) => x.zustand !== "nicht_moeglich").map((x) => [x.engagementId, x]));
  if (!wahl.size) return w;
  // qui aide ailleurs quitte la Schicht qui tombe de toute façon (plus personne pour conduire) : jamais inscrit aux deux endroits
  const zuteilungen = [...liste(w.personal.zuteilungen).filter((z) => !wahl.has(z.engagementId) && !verlassen(z, wahl, ruheVon(w))),
    ...[...wahl.values()].flatMap((x) => x.besetzung.map((b) => ({ ressourceId: b.personId, engagementId: x.engagementId, segment: { ...x.segment }, rolle: b.funktion, ...(b.zweitfunktion ? { zweitfunktion: true } : {}) })))];
  const engagements = liste(w.engagements).map((e) => {
    const x = wahl.get(e.engagementId);
    if (!x) return e;
    const n = { ...e };
    if (x.fahrzeug && x.fahrzeug.art !== "nicht_gelesen") n.fahrzeug = { ...(e.fahrzeug || {}), fahrer: [...new Set(x.besetzung.map((b) => b.personId))].map((personId) => ({ personId, fuehrerschein: faelltAus(scheine, personId, x.segment) ? "ungueltig" : fuehrerschein(personId) })) };
    const bett = x.besetzung.filter((b) => b.unterkunft && b.unterkunft.art !== "nicht_noetig");
    if (bett.length) n.bett = { ...(e.bett || {}), naechte: bett[0].unterkunft.naechte, ort: (e.bett && e.bett.ort) || e.baustelle, personen: [...new Set(bett.map((b) => b.personId))].map((personId) => ({ personId })) };
    else delete n.bett;
    return n;
  });
  let fahrzeug = w.fahrzeug;
  if (fahrzeug) {
    const neu = [...wahl.values()].filter((x) => x.fahrzeug && x.fahrzeug.fahrzeugId && x.fahrzeug.art !== "bleibt");
    // la remise : le véhicule choisi quitte la personne sans permis, pour cette Schicht seulement
    const alt = liste(fahrzeug.belegt).flatMap((z) => {
      const xs = z && z.personId && istSegment(z.segment) ? neu.filter((x) => x.fahrzeug.fahrzeugId === z.ressourceId && faelltAus(scheine, z.personId, x.segment)) : [];
      return xs.length ? ohne([z.segment], xs.map((x) => x.segment)).map((segment) => ({ ...z, segment })) : [z];
    });
    fahrzeug = { ...fahrzeug, belegt: [...alt, ...neu.map((x) => ({ ressourceId: x.fahrzeug.fahrzeugId, engagementId: `option:${x.engagementId}`, personId: x.fahrzeug.fahrerId || (x.besetzung[0] && x.besetzung[0].personId) || null, segment: { ...x.segment }, rolle: "zuordnung" }))] };
  }
  return { ...w, engagements, personal: { ...w.personal, zuteilungen }, fahrzeug };
}
