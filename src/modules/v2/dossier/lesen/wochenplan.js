// ============================================================
//  V2 · DOSSIER · LECTEUR (T-A, 16.12.2026, vague 2) · lesen/wochenplan.js — LECTURE SEULE des Schichten déjà lues par l'app.
//  Entrée : les lignes rendues par la lecture EXISTANTE `schichtenLesen(weeks)` (src/modules/projektierung/wochenplan.js:196-223),
//  appelée par l'appelant (l'app), pas par ce module. Forme d'une ligne (wochenplan.js:213-218) :
//    { wi, weekTag, bi, tag, sid, datum, baustelle, adresse, uhrzeit, von, bis, status, entfaellt, z, nummern,
//      personal: { personen: [{ pi, name, maId, funktion, code }], offenePositionen: [{ pi, funktion, code }], ohneFunktion } }
//  (personal = besetzung.js:176-197 `personalDerSchicht`, règle « abgerechnet prime » de la maison).
//  Vague 2 (banc keine-lohn de REPRISE, b4829f8781) : ce lecteur N'IMPORTE PLUS schichtenLesen — sa chaîne d'import mène à la
//  paie (besetzung.js → woche.js, lib/lohn.js). Il reçoit ses lignes : même lecture, aucun lien avec la paie.
//  Rend, sans rien écrire :
//   · un Bedarf (kern) par Schicht non annulée : engagementId = identité native de la Schicht (sid, sinon semaine|bloc|jour) ;
//   · une relation datée poste → personne (« besetzt ») par personne posée : poste « <engagement>|<funktion>|<n> » (même
//     numérotation que einsatzDossier.postenAusBedarf) ; personne = maId (vérifiée, la Wochenplan fait foi pour l'affectation) ;
//     sans maId, le nom seul ne suffit pas : nœud distinct « person-unbestimmt:<poste> » (jamais fusionné) et pruefung « offen » ;
//   · les Schichten annulées (sortent du besoin net, restent retrouvables), les heures illisibles (« Daten fehlen: Uhrzeit »).
//  schichten absentes (null/undefined) → la source est « nicht gelesen » : rien n'est déduit.
// ============================================================
import { schichtSegment, istIsoTag } from "../../kern/zeit.js";
import { beziehung } from "../beziehung.js";
import { schichtIdentitaet } from "../identitaet.js";

export const QUELLE = "wochenplan";
const txt = (v) => (v == null ? "" : String(v)).trim();
const UHR = /^\d{1,2}:\d{2}$/;

function segmentVon(row) {
  if (!istIsoTag(row.datum) || !UHR.test(txt(row.von)) || !UHR.test(txt(row.bis))) return null;
  try { return schichtSegment(row.datum, txt(row.von), txt(row.bis)); } catch { return null; }
}

/**
 * @param schichten  lignes de `schichtenLesen(weeks)` déjà lues par l'app, ou null (non lu)
 * @param o.version  version de la source (texte), o.gelesenAm minute de lecture
 */
export function wochenplanLesen(schichten, { version = null, gelesenAm = null } = {}) {
  if (schichten == null) return { quelle: QUELLE, zustand: "nicht gelesen", bedarfe: [], beziehungen: [], entfallen: [], fehlendeDaten: [], nichtZugeordnet: [] };
  const bedarfe = [], beziehungen = [], entfallen = [], fehlendeDaten = [], nichtZugeordnet = [];
  for (const row of Array.isArray(schichten) ? schichten : []) {
    if (!row) continue;
    const ident = schichtIdentitaet({ sid: row.sid, weekTag: row.weekTag, bi: row.bi, tag: row.tag });
    if (!ident) { fehlendeDaten.push(`Schicht ohne Kennung (${txt(row.baustelle) || "ohne Baustelle"}, ${txt(row.datum) || "ohne Datum"})`); continue; }
    const eng = ident.id;
    if (row.entfaellt) { entfallen.push({ engagementId: eng, datum: row.datum, baustelle: row.baustelle, status: row.status }); continue; }
    const segment = segmentVon(row);
    if (!segment) { fehlendeDaten.push(`Uhrzeit der Schicht ${eng} (${txt(row.uhrzeit) || "leer"})`); continue; }
    const p = row.personal || { personen: [], offenePositionen: [] };
    const plaetze = [...(p.personen || []).map((x) => ({ ...x, belegt: true })), ...(p.offenePositionen || []).map((x) => ({ ...x, belegt: false }))]
      .filter((x) => txt(x.funktion)).sort((a, b) => a.pi - b.pi);
    const zaehler = {}, anzahl = {};
    for (const x of plaetze) anzahl[x.funktion] = (anzahl[x.funktion] || 0) + 1;
    if (!plaetze.length) { fehlendeDaten.push(`Besetzung der Schicht ${eng} (keine Funktion eingetragen)`); continue; }
    bedarfe.push({ engagementId: eng, baustelle: txt(row.baustelle) || "—", segment, posten: Object.keys(anzahl).sort().map((f) => ({ funktion: f, anzahl: anzahl[f], pflicht: true })) });
    for (const x of plaetze) {
      zaehler[x.funktion] = (zaehler[x.funktion] || 0) + 1;
      if (!x.belegt) continue;
      const postenId = `${eng}|${x.funktion}|${zaehler[x.funktion]}`;
      const maId = txt(x.maId);
      const nach = maId ? { art: "person", id: maId } : { art: "person-unbestimmt", id: postenId };
      if (!maId) nichtZugeordnet.push({ postenId, fehlt: "Personalnummer", zustaendig: "Disposition" });
      beziehungen.push(beziehung({ von: { art: "posten", id: postenId }, nach, typ: "besetzt", bindung: "pflicht", segment,
        quelle: QUELLE, version, gelesenAm, pruefung: maId ? "geprueft" : "offen" }));
    }
  }
  return { quelle: QUELLE, zustand: "gelesen", bedarfe, beziehungen, entfallen, fehlendeDaten, nichtZugeordnet };
}
