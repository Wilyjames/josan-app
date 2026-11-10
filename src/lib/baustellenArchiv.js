// ============================================================
//  AUDIT 10.11.2026 · LN m1 — ARCHIVER UNE BAUSTELLE : CACHER, SE DÉFAIRE,
//  JAMAIS SUPPRIMER.
//
//  « Ni projet ni Baustelle ne s'archive. Il n'existe que « Löschen »
//  (Papierkorb). » Le projet a son « Archivieren » (lot ln-tank-ecrans,
//  89ee181161). La Baustelle, nom porté par les semaines du plan, n'avait que
//  la cascade de suppression (lib/baustelleCascade.js), qui retire tout.
//
//  LA RÈGLE. Archiver pose une marque dans les Stammdaten
//  (`baustellenArchiv[nom] = { am, wer }`). Rien n'est effacé : le plan, les
//  LN, les fichiers, les adresses restent tels quels. Les listes de CHOIX de
//  l'app (Unterkunft, Fahrgemeinschaft, Verwaltung) ne proposent plus la
//  Baustelle ; le panneau central la montre sous « Archivierte zeigen » et la
//  rend d'un clic (« Zurückholen »).
//
//  PAS DE MIGRATION. Un champ des Stammdaten sans projection propre tombe dans
//  le groupe « stamm » (20261031146100, BEFUND) : l'écrivent ceux qui écrivent
//  déjà les Baustellen (plan, verwaltung, stammdaten_import). Aucun droit neuf.
// ============================================================

const sauber = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();
const norm = (s) => sauber(s).toLowerCase();

/** La clé déjà écrite pour ce nom (même norme que la lecture), sinon le nom propre. */
function schluessel(sd, name) {
  const n = sauber(name);
  if (!n) return "";
  const a = (sd && sd.baustellenArchiv) || {};
  return Object.keys(a).find((k) => norm(k) === norm(n)) || n;
}

/** La Baustelle est-elle archivée ? */
export function istBaustelleArchiviert(sd, name) {
  const a = (sd && sd.baustellenArchiv) || {};
  const k = schluessel(sd, name);
  return !!(k && a[k]);
}

/** Les Stammdaten avec la Baustelle archivée (pur). */
export function mitBaustelleArchiviert(sd, name, { am = new Date().toISOString(), wer = "" } = {}) {
  const k = schluessel(sd, name);
  if (!k) return sd;
  return { ...(sd || {}), baustellenArchiv: { ...((sd && sd.baustellenArchiv) || {}), [k]: { am, wer: sauber(wer) } } };
}

/** Les Stammdaten avec la Baustelle rendue aux listes (pur). */
export function ohneBaustelleArchiviert(sd, name) {
  const k = schluessel(sd, name);
  const a = { ...((sd && sd.baustellenArchiv) || {}) };
  if (!k || !a[k]) return sd;
  delete a[k];
  return { ...(sd || {}), baustellenArchiv: a };
}

/** Les noms d'une liste de choix, sans les Baustellen archivées. */
export function ohneArchivierte(namen, sd) {
  return (namen || []).filter((n) => !istBaustelleArchiviert(sd, n));
}
