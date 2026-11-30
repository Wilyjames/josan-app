// ============================================================
//  L1 v2 · 30.11.2026 (C03-ERSATZ) — L'ÉTAT « ersatz_abgelehnt » ET LE
//  REMPLAÇANT SUIVANT.
//
//  Constat (INVENTAIRE NUIT-1130, C03) : quand le remplaçant REFUSE la Schicht
//  que la chaîne lui a posée, la chaîne n'a aucun état pour le dire. Le dossier
//  montre « im Plan, abgelehnt » (`ersatzSichtbarkeit`) et s'arrête là : le
//  remplaçant ne se change plus (`ersatz_gesperrt`, l'étape 1 est partie), et
//  personne ne propose le suivant.
//
//  Sous read_from["ketten:ersatz_abgelehnt_1130"] = "an" :
//   · `ersatzAbgelehntLage` nomme l'état `ersatz_abgelehnt` et propose le
//     PREMIER candidat du Planungsassistent qui n'est ni l'absent, ni celui qui
//     a refusé, ni un remplaçant déjà refusé dans ce dossier, ni déclaré
//     indisponible (« nicht verfügbar ») ;
//   · `ersatzAbgelehntWeiter` met le suivant en place par les PORTES DÉJÀ
//     ÉCRITES, dans l'ordre inverse de l'aller : l'étape 2 se retire (la cloche
//     du refuseur), puis l'étape 1 (la cellule revient à l'absent,
//     `ersatzZurueck`), puis `vorbereiten` inscrit le nouveau remplaçant.
//     Les deux étapes redemandent un OUI neuf (S066-8) : rien ne repart seul.
//     Une étape au-delà de la 2 déjà partie (un message envoyé ne se reprend
//     pas, §10) : refus nommé, rien n'est touché.
//  AUS : rien de tout cela — ni état, ni proposition, ni geste.
//  Aucune donnée de paie lue ou écrite ; le plan n'est pas envoyé.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { kettenRepository } from "./repository.js";

export const ERSATZ_ABGELEHNT_SCHALTER = "ketten:ersatz_abgelehnt_1130";
export function ersatzAbgelehntAn() { try { return schalterAn(ERSATZ_ABGELEHNT_SCHALTER) === true; } catch { return false; } }

const txt = (v) => (v == null ? "" : String(v).trim());
const norm = (v) => txt(v).toLowerCase().replace(/\s+/g, " ");
const liste = (v) => (Array.isArray(v) ? v : []);
// Les deux étapes que le geste défait lui-même ; toute autre étape partie bloque.
const EIGENE = new Set(["plan_ersetzen", "bestaetigung_anfordern"]);
const FREI = new Set(["offen", "zu_genehmigen"]);

export const ERSATZ_ABGELEHNT_WORT = Object.freeze({
  schalter_aus: "Diese Funktion ist ausgeschaltet.",
  nicht_abgelehnt: "Der Ersatz hat diese Schicht nicht abgelehnt.",
  andere_schritte: "Die Kette ist schon weiter (eine spätere Nachricht ist raus): bitte die Kette abbrechen und neu vorbereiten.",
  ohne_naechsten: "Kein weiterer Ersatz gewählt.",
  schon_abgelehnt: "Diese Person hat die Schicht schon abgelehnt oder ist die abwesende Person.",
});
const refus = (code) => ({ refus: { code: "ersatz_abgelehnt_" + code, text: ERSATZ_ABGELEHNT_WORT[code] } });

/** Les étapes parties au-delà des deux que le geste défait (codes). */
function weitereGestartet(kette) {
  return liste(kette && kette.schritte)
    .filter((s) => s && !EIGENE.has(s.code) && !FREI.has(txt(s.stand)))
    .map((s) => s.code);
}

/** Les noms qui ne peuvent plus être proposés pour cette cellule. */
function ausgeschlossen(ktx) {
  return new Set([ktx.ersatz, ktx.abwesender, ...liste(ktx.abgelehnteErsatz).map((a) => a && a.name)]
    .map(norm).filter(Boolean));
}

/**
 * L'état du dossier quand le remplaçant a refusé — ou `null`.
 *
 * `dossier` : ce que rend `kettenRepository.dossierStand` (sa `sichtbarkeit`
 * lit déjà conf2 avec les clés du module qui les fabrique, A22 compris).
 * `kandidaten` : `kandidatenLage(...)` de l'hôte ; `null` = non lus, et alors
 * `naechster` reste `null` avec `kandidatenGelesen: false` (jamais « personne »).
 *
 * → { code: "ersatz_abgelehnt", abgelehnt, naechster: { name, maId } | null,
 *     kandidatenGelesen, gesperrt: [codes] }
 */
export function ersatzAbgelehntLage({ kette = null, dossier = null, kandidaten = null } = {}) {
  if (!kette || kette.abgebrochen) return null;
  const sicht = dossier && dossier.sichtbarkeit;
  if (!sicht || sicht.code !== "im_plan_abgelehnt") return null;
  const ktx = kette.kontext || {};
  const weg = ausgeschlossen(ktx);
  const roh = kandidaten && Array.isArray(kandidaten.kandidaten) ? kandidaten.kandidaten : null;
  const frei = liste(roh).filter((c) => c && txt(c.name) && !weg.has(norm(c.name))
    && txt(c.verfuegbarkeit) !== "nicht_verfuegbar");
  const n = frei[0] || null;
  return {
    code: "ersatz_abgelehnt",
    abgelehnt: txt(ktx.ersatz),
    naechster: n ? { name: txt(n.name), maId: txt(n.maId) } : null,
    kandidatenGelesen: !!roh,
    gesperrt: weitereGestartet(kette),
  };
}

/**
 * Le geste : le remplaçant suivant prend la place de celui qui a refusé.
 * Chaque morceau passe par sa porte (file d'écriture et garde de domaine) ;
 * le premier refus arrête tout et se rend tel quel.
 */
export async function ersatzAbgelehntWeiter({ ketteId, naechster = "", naechsterMaId = "",
  woche = null, von = null, drole = null } = {}) {
  if (!ersatzAbgelehntAn()) return refus("schalter_aus");
  const kette = await kettenRepository.holen(ketteId);
  if (!kette || kette.refus) return kette && kette.refus ? kette : refus("nicht_abgelehnt");
  const dossier = await kettenRepository.dossierStand({ ketteId: kette.id });
  if (dossier && dossier.refus) return dossier;
  const lage = ersatzAbgelehntLage({ kette, dossier });
  if (!lage) return refus("nicht_abgelehnt");
  if (lage.gesperrt.length) return { ...refus("andere_schritte"), gesperrt: lage.gesperrt };
  const name = txt(naechster);
  if (!name) return refus("ohne_naechsten");
  const ktx = kette.kontext || {};
  if (ausgeschlossen(ktx).has(norm(name))) return refus("schon_abgelehnt");
  const grund = "Ersatz hat abgelehnt";
  let w = woche;
  for (const code of ["bestaetigung_anfordern", "plan_ersetzen"]) {
    const s = liste(kette.schritte).find((x) => x && x.code === code);
    if (!s || s.stand !== "erledigt") continue;
    const r = await kettenRepository.schrittZurueckziehen({ ketteId: kette.id, schritt: code, grund, von, drole, woche: w });
    if (!r || r.refus || r.art !== "zurueckgezogen") return r || refus("nicht_abgelehnt");
    if (r.woche) w = r.woche;
  }
  const am = new Date().toISOString();
  const v = await kettenRepository.vorbereiten({ kette: kette.kette, von, drole, kontext: {
    ...ktx, ersatz: name, ersatzMaId: txt(naechsterMaId),
    abgelehnteErsatz: [...liste(ktx.abgelehnteErsatz), { name: txt(ktx.ersatz), maId: txt(ktx.ersatzMaId), am }],
  } });
  if (!v || v.refus) return v || refus("nicht_abgelehnt");
  return { art: "weiter", abgelehnt: txt(ktx.ersatz), naechster: name, kette: v.kette, ...(w && w !== woche ? { woche: w } : null) };
}
