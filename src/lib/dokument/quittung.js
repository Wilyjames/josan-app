// ============================================================
//  W2 · 26.10.2026 — LA QUITTANCE D'UNE PFLICHTANGABE, PAR LE LN-MANAGER.
//
//  Décision du Inhaber (par le coordinateur) : « Oui, avec motif ». Après une
//  correction à la main (LnwBearbeiten), celui qui a le droit d'écrire le LN
//  peut quittancer un point obligatoire comme « erledigt » :
//    · le MOTIF est obligatoire ;
//    · la quittance s'écrit au Verlauf du document (qui, quand, quel point,
//      quel motif) et au journal de la maison ;
//    · elle se voit sur le point, et elle se reprend (même trace) ;
//    · la SOURCE (Stammdaten, plan, Schicht) reste à corriger : l'écran le
//      dit au point (« Quelle noch korrigieren ») ;
//    · un point quittancé ne compte plus comme ouvert pour l'envoi au Sakra
//      (`offenePflicht`, objekt.js).
//
//  La quittance vit SUR l'entrée de la liste « zu ergänzen » (`quittung`).
//  Quand le plan recompose la pièce (planFolger, « aktualisieren »), elle
//  passe sur l'entrée identique (même champ, même libellé) ; un point que la
//  source a levé disparaît, et sa quittance avec lui.
// ============================================================
import { normDokument, offenePflicht, Z_ENTWURF, Z_ZU_ERGAENZEN } from "./objekt.js";
import { logEreignis } from "../verlauf.js";
import { kopfStattDokument } from "./kopfWache.js";

const txt = (v) => String(v == null ? "" : v).trim();
const gleich = (a, b) => !!a && !!b && txt(a.feld) === txt(b.feld) && txt(a.label || a.feld) === txt(b.label || b.feld);

export const QUITTUNG_TEXT = Object.freeze({
  motivFehlt: "Ohne Begründung wird nichts quittiert",
  keinPunkt: "Diese Pflichtangabe gibt es in der abgelegten Vorbereitung nicht (mehr)",
  schonQuittiert: "Diese Pflichtangabe ist bereits quittiert",
  nichtQuittiert: "Diese Pflichtangabe ist nicht quittiert",
  zustand: "Nur eine Vorbereitung, die noch nicht gesendet ist, kann quittiert werden",
  verlaufQuittiert: "Pflichtangabe als erledigt quittiert",
  verlaufZurueck: "Quittung zurückgenommen",
});

const refus = (code, text) => ({ refus: { code, text } });

/** La quittance valide d'une entrée, ou `null`. */
export function quittungVon(z) {
  const q = z && z.quittung;
  return q && typeof q === "object" && txt(q.motiv) ? q : null;
}

/** Les entrées obligatoires QUITTANCÉES d'un document. */
export function quittiertePflicht(dok) {
  const d = normDokument(dok);
  return (d && Array.isArray(d.zuErgaenzen) ? d.zuErgaenzen : []).filter((z) => z && z.pflicht && quittungVon(z));
}

/** Ce point (champ + libellé) est-il quittancé dans ce document ? */
export function istQuittiert(dok, punkt) {
  return quittiertePflicht(dok).some((z) => gleich(z, punkt));
}

function setzen(dok, punkt, quittung, { am, von, grund }) {
  const d = normDokument(dok);
  if (!d) return refus("kein_dokument", QUITTUNG_TEXT.keinPunkt);
  if (![Z_ENTWURF, Z_ZU_ERGAENZEN].includes(d.zustand)) return refus("zustand", QUITTUNG_TEXT.zustand);
  const liste = Array.isArray(d.zuErgaenzen) ? d.zuErgaenzen : [];
  const treffer = liste.filter((z) => z && z.pflicht && gleich(z, punkt));
  if (!treffer.length) return refus("kein_punkt", QUITTUNG_TEXT.keinPunkt);
  if (quittung && treffer.every((z) => quittungVon(z))) return refus("schon_quittiert", QUITTUNG_TEXT.schonQuittiert);
  if (!quittung && !treffer.some((z) => quittungVon(z))) return refus("nicht_quittiert", QUITTUNG_TEXT.nichtQuittiert);
  const zuErgaenzen = liste.map((z) => {
    if (!(z && z.pflicht && gleich(z, punkt))) return z;
    if (quittung) return { ...z, quittung };
    const { quittung: _weg, ...rest } = z; // eslint-disable-line no-unused-vars
    return rest;
  });
  const zwischen = { ...d, zuErgaenzen };
  // L'état suit la liste, comme à la naissance (`neuesDokument`) : plus rien
  // d'ouvert → Entwurf ; de nouveau quelque chose d'ouvert → zu ergänzen.
  const nach = offenePflicht(zwischen).length ? Z_ZU_ERGAENZEN : Z_ENTWURF;
  const schritt = { von: d.zustand, nach, am: txt(am) || null, wer: txt(von) || null, grund };
  return { dokument: { ...zwischen, zustand: nach, geaendertAm: txt(am) || d.geaendertAm, verlauf: [...(d.verlauf || []), schritt] } };
}

/** Pur : quittance un point (toutes ses occurrences : « 7× FA » est UN point). */
export function pflichtQuittieren(dok, { feld, label, motiv, von = null, am = null } = {}) {
  const m = txt(motiv);
  if (!m) return refus("motiv_fehlt", QUITTUNG_TEXT.motivFehlt);
  const punkt = { feld, label };
  return setzen(dok, punkt, { von: txt(von) || null, am: txt(am) || null, motiv: m },
    { am, von, grund: `${QUITTUNG_TEXT.verlaufQuittiert}: ${txt(label) || txt(feld)} — ${m}` });
}

/** Pur : reprend la quittance d'un point. Le motif de la reprise est libre. */
export function quittungZuruecknehmen(dok, { feld, label, von = null, am = null, grund = "" } = {}) {
  const g = txt(grund);
  return setzen(dok, { feld, label }, null,
    { am, von, grund: `${QUITTUNG_TEXT.verlaufZurueck}: ${txt(label) || txt(feld)}${g ? " — " + g : ""}` });
}

/** Pur : la nouvelle liste du plan reprend les quittances de l'ancienne sur
 *  les entrées identiques. Rien n'est inventé : sans ancienne liste, la
 *  nouvelle passe telle quelle. */
export function quittungenUebernehmen(alt, neu) {
  if (!Array.isArray(neu)) return neu;
  const q = (Array.isArray(alt) ? alt : []).filter((z) => z && z.pflicht && quittungVon(z));
  if (!q.length) return neu;
  return neu.map((z) => {
    if (!z || !z.pflicht || quittungVon(z)) return z;
    const t = q.find((a) => gleich(a, z));
    return t ? { ...z, quittung: t.quittung } : z;
  });
}

/**
 *  Le geste : pur, puis rangé par la porte `speichern` de l'ablage (qui juge
 *  le droit « dateien » et retire une libération posée), puis tracé au
 *  journal de la maison. Rend `{ dokument }` ou `{ refus }`.
 */
export async function quittungSpeichern(ablage, dok, auftrag, { zurueck = false } = {}) {
  const am = new Date().toISOString();
  // l-revue-b (11.11.2026) — LE GESTE PORTE SUR LA FICHE RANGÉE, PAS SUR LA COPIE
  // DE L'ÉCRAN. `speichern` remplace la fiche entière : appliqué à la copie de
  // l'écran, le geste effaçait la quittance qu'un collègue venait de poser, et
  // remettait « zu ergänzen » une pièce partie entre-temps. La fiche est relue ;
  // c'est SON état qui décide (une pièce partie refuse : `QUITTUNG_TEXT.zustand`).
  let basis = dok;
  try {
    const id = dok && dok.id;
    const liste = id && ablage && typeof ablage.liste === "function" ? await ablage.liste() : null;
    const abgelegt = Array.isArray(liste) ? liste.find((x) => x && x.id === id) : null;
    // Une TÊTE (tables, listenLeser.js) garde son refus « nur_kopf » par `speichern` (kopfWache.js, banc schalter/d2) : elle n'est pas remplacée ici.
    if (abgelegt && !kopfStattDokument(normDokument(dok), normDokument(abgelegt))) basis = abgelegt;
  } catch { /* relecture impossible : la copie de l'écran, comme avant */ }
  const r = zurueck ? quittungZuruecknehmen(basis, { ...auftrag, am }) : pflichtQuittieren(basis, { ...auftrag, am });
  if (r.refus) return r;
  const s = await ablage.speichern(r.dokument, { von: auftrag.von || null });
  if (!s || s.refus) return s || refus("keine_antwort", "Die Quittung konnte nicht gespeichert werden");
  try {
    logEreignis({
      aktion: zurueck ? "ln_pflicht_quittung_zurueck" : "ln_pflicht_quittiert", domaene: "dateien",
      ref: { typ: "dokument", id: r.dokument.id, version: r.dokument.version, vorlage: r.dokument.vorlage },
      grund: zurueck ? (txt(auftrag.grund) || null) : txt(auftrag.motiv),
      details: { feld: txt(auftrag.feld), label: txt(auftrag.label), motiv: zurueck ? null : txt(auftrag.motiv), wer: txt(auftrag.von) || null },
    });
  } catch { /* le journal ne retient pas le geste : le Verlauf du document le porte */ }
  return s;
}
