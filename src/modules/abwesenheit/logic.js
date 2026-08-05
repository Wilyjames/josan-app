// ============================================================
//  ABWESENHEITS-ÜBERSICHT (n°103) — « on doit avoir tout ces übersicht » :
//  la LISTE de qui est absent et quand — Urlaub (période), Krank (période),
//  Nicht verfügbar (jours « kann nicht » de la Verfügbarkeit, regroupés en
//  périodes). Logique PURE : l'écran ne fait que l'afficher.
//
//  L'ACTION sur la planification et la paie existe déjà ailleurs et n'est
//  pas dupliquée ici : buildAbsences/isAbsent (exclusion du Vorschlag,
//  marquage à la Zuweisung, alerte Cockpit), absenz.js (bascule « pendeln »
//  rétroactive), nachweis/vertrag (règles de paie n°64/n°104).
// ============================================================
import { isoDay } from "../../lib/dates.js";

const tag = (x) => String(x || "").slice(0, 10);

/** Statut temporel d'une période par rapport à aujourd'hui. */
export function periodenStatus(von, bis, heuteIso) {
  const h = tag(heuteIso), v = tag(von), b = tag(bis || von);
  if (!v) return "unbekannt";
  if (b < h) return "vorbei";
  if (v > h) return "kommend";
  return "aktiv";
}

/** Jours « nein » d'un Mitarbeiter (state:verf), regroupés en périodes
 *  CONTIGUËS von–bis — 20 croix isolées ne font pas 20 lignes. */
export function verfPerioden(tage) {
  const neinTage = Object.entries(tage || {})
    .filter(([, w]) => w === "nein").map(([iso]) => tag(iso))
    .filter(Boolean).sort();
  const out = [];
  for (const t of neinTage) {
    const letzte = out[out.length - 1];
    if (letzte) {
      const d = new Date(letzte.bis + "T12:00:00");
      d.setDate(d.getDate() + 1);
      if (isoDay(d) === t) { letzte.bis = t; letzte.tage++; continue; }
    }
    out.push({ von: t, bis: t, tage: 1 });
  }
  return out;
}

/** La liste complète — trois familles, chacune datée et qualifiée.
 *  antraege : les Anträge (seuls les GENEHMIGT comptent — un « eingereicht »
 *  n'agit encore nulle part) ; verf : { maId: { iso: "ja"|"nein" } } ;
 *  mitarbeiter : les Stammdaten (pour nommer les maId de verf). */
export function abwesenheitsListe({ antraege = [], verf = {}, mitarbeiter = [], heute } = {}) {
  const heuteIso = tag(heute || "");
  const mach = (a, art) => ({
    name: a.name, art, von: tag(a.von), bis: tag(a.bis || a.von),
    status: periodenStatus(a.von, a.bis, heuteIso),
    quelle: a.quelle === "buero" ? "telefonisch erfasst" : "vom Mitarbeiter beantragt",
    fileId: a.fileId || null, antragId: a.id,
  });
  const genehmigt = antraege.filter((a) => a && a.status === "genehmigt" && a.von);
  const urlaub = genehmigt.filter((a) => a.typ === "urlaub").map((a) => mach(a, "Urlaub"));
  const krank = genehmigt.filter((a) => a.typ === "krank").map((a) => mach(a, "Krank"));
  const nameVon = new Map((mitarbeiter || []).map((m) => [m.id, m.name]));
  const nichtVerfuegbar = [];
  for (const [maId, tage] of Object.entries(verf || {})) {
    for (const p of verfPerioden(tage)) {
      nichtVerfuegbar.push({ name: nameVon.get(maId) || maId, maId, art: "Nicht verfügbar",
        von: p.von, bis: p.bis, tage: p.tage, status: periodenStatus(p.von, p.bis, heuteIso) });
    }
  }
  const chrono = (a, b) => a.von.localeCompare(b.von) || a.name.localeCompare(b.name);
  return { urlaub: urlaub.sort(chrono), krank: krank.sort(chrono),
    nichtVerfuegbar: nichtVerfuegbar.sort(chrono) };
}

/** Qui manque AUJOURD'HUI — le bandeau d'en-tête de l'écran. */
export function heuteAbwesend(liste) {
  const alle = [...(liste.urlaub || []), ...(liste.krank || []), ...(liste.nichtVerfuegbar || [])];
  const heute = alle.filter((a) => a.status === "aktiv");
  const proName = new Map();
  for (const a of heute) if (!proName.has(a.name)) proName.set(a.name, a.art);
  return [...proName.entries()].map(([name, art]) => ({ name, art }))
    .sort((a, b) => a.name.localeCompare(b.name));
}
