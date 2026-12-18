// ============================================================
//  PLANSPIEL 1215 · BAUSTELLEN 1218 (clé planspiel:baustellen_1218) — HÔTE : ce que le lecteur pur lesen/baustellen.js reçoit.
//  Rien de neuf côté serveur, aucune écriture. Clé AUS : appDaten.jsx n'appelle rien de ce fichier (la ville d'hier, à l'octet).
//   · les semaines : celles que le Leitstand a DÉJÀ lues (leitstandLesen : −12 … +4 semaines sous Q6), mesurées par SA fonction
//     (leitstand/kette.js wocheMessenVoll, vorschau : tous les jours de la semaine comptent) — aucune copie du calcul ;
//     on n'en garde que jour, Baustelle, projet rattaché (gehoertZuProjekt du Leitstand), maillon 2 (Geplant), maillon 3
//     (Bestätigt), heures — et le NOM de la personne (e.name) pour un compte du BUREAU seulement (`namen`, règle de la Chefin,
//     18.12. 19:23 : « le bureau doit voir le nom de tous les Mitarbeiter ») ; rien d'autre de la personne (ni fonction, ni
//     motif, ni montant) ; aucune donnée de paie (maillon 6 jamais lu).
//   · les projets : ceux que le Leitstand a lus pour ce profil (Leitung, Projektmanager, Statistiker) ; sinon « nicht gelesen » ;
//   · le carnet des Baustellen des Stammdaten (app:stammdaten, la même lecture que ReglerF2b.jsx:293 et q3/SchichtLv.jsx:17) :
//     seulement ses CLÉS (les noms), par lesen/baustellen.js baustellenNamenAus — aucune adresse, aucun autre champ ne sort.
//  Aucune arête d'import neuve dans le graphe de l'hôte : kette.js (quellenLeser.js:18), lvAbrufe.js et dates.js (kette.js:22,44),
//  hotfixLesbar1215.js (quellenLeser.js:20), storage.js (leitstand/laden.js:167) y sont déjà. woche.js n'est pas importé ici.
// ============================================================
import { wocheMessenVoll } from "../../zwillingRegler/leitstand/kette.js";
import { aktiveProjekte } from "../../zwillingRegler/leitstand/lvAbrufe.js";
import { dayDate, isoDay } from "../../../lib/dates.js";
import { kwText } from "../../../lib/hotfixLesbar1215.js";
import { sGet } from "../../../lib/storage.js";
import { baustellenNamenAus } from "../lesen/baustellen.js";

export const STAMMDATEN_SCHLUESSEL = "app:stammdaten";
const txt = (v) => (v == null ? "" : String(v).trim());

/** Le lundi ISO d'une semaine du plan (même calcul que leitstand/kette.js : dayDate(week.monday, 0)), sinon null. */
export function montagVon(week) {
  try { const d = dayDate(week && week.monday, 0); return d ? isoDay(d) || null : null; } catch { return null; }
}

/**
 * Les Schichten de chaque semaine lue. `daten` = la lecture du Leitstand (q.leitstand) ; `namen` : compte du bureau (le nom de
 * la personne est joint, `person`) — sinon aucune personne.
 * → { wochen: [{ montag, kw, einsaetze: [{ iso, baustelle, projekt, geplant, bestaetigt, stunden, person? }] | null }], projekteGelesen,
 *     projektBaustellen: [{ projekt, baustellen }] | null } ; null = semaines pas lues.
 */
export function baustellenWochen(daten, { namen = false } = {}) {
  if (!daten || typeof daten !== "object" || !Array.isArray(daten.weeks)) return null;
  const projekte = Array.isArray(daten.projekte) ? daten.projekte : [];
  // projets lus pour ce profil : leitstandLesen ne remplit lvMeldungen que si la liste des projets a été lue (laden.js:211-216)
  const projekteGelesen = Array.isArray(daten.lvMeldungen) || projekte.length > 0;
  const wochen = [];
  for (const week of daten.weeks) {
    const montag = montagVon(week);
    if (!montag) continue;
    let m = null;
    try { m = wocheMessenVoll(week, { projekte, vorschau: true }); } catch { m = null; }
    const je = (m && m.jeProjekt) || {};
    const einsaetze = m && Array.isArray(m.einsaetze)
      ? m.einsaetze.map((x) => ({
        iso: txt(x && x.iso) || null,
        baustelle: txt(x && x.baustelle),
        projekt: x && je[x.projekt] && je[x.projekt].projektId != null ? txt(x.projekt) || null : null,
        geplant: !!(x && x.stufen && x.stufen[2] === true),
        bestaetigt: !!(x && x.stufen && x.stufen[3] === true),
        stunden: x && typeof x.stunden === "number" && Number.isFinite(x.stunden) ? x.stunden : 0,
        ...(namen === true ? { person: txt(x && x.e && x.e.name) || null } : {}),
      }))
      : null;
    wochen.push({ montag, kw: kwText(montag) || null, einsaetze });
  }
  let projektBaustellen = null;
  if (projekteGelesen) {
    try {
      projektBaustellen = aktiveProjekte(projekte).map((p) => ({ projekt: txt(p.titel) || txt(p.id), baustellen: (Array.isArray(p.baustellen) ? p.baustellen : []).map(txt).filter(Boolean) }));
    } catch { projektBaustellen = null; }
  }
  return { wochen, projekteGelesen, projektBaustellen };
}

/** Les noms du carnet des Baustellen (Stammdaten) ; null = pas lu. `lesen` : la porte de stockage (bancs). */
export async function baustellenNamenLesen({ lesen = sGet } = {}) {
  try { return baustellenNamenAus(await lesen(STAMMDATEN_SCHLUESSEL, null)); } catch { return null; }
}

/** Ce que reçoit lesenBaustellen (quellen.baustellen). `namen` : compte du bureau (PLANSPIEL_PROFILE = BUERO_PROFILE). */
export function baustellenQuellen({ leitstand = null, namenBuch = null, standard = null, gelesenAm = null, namen = false } = {}) {
  const w = baustellenWochen(leitstand, { namen: namen === true });
  return {
    namen: namen === true,
    wochen: w ? w.wochen : null,
    projekteGelesen: !!(w && w.projekteGelesen),
    projektBaustellen: w ? w.projektBaustellen : null,
    namenBuch: Array.isArray(namenBuch) ? namenBuch : null,
    standard: typeof standard === "string" && /^\d{4}-\d{2}-\d{2}$/.test(standard) ? standard : null,
    gelesenAm: typeof gelesenAm === "string" ? gelesenAm : null,
  };
}

// l'heure de lecture d'un objet lu (la première fois qu'on le voit) : la lecture du Leitstand reste la même entre deux relectures
const LESEZEIT = new WeakMap();
export function lesezeit(o, jetzt = () => new Date().toISOString()) {
  if (!o || typeof o !== "object") return null;
  if (!LESEZEIT.has(o)) LESEZEIT.set(o, jetzt());
  return LESEZEIT.get(o);
}
