// ============================================================
//  09.10.2026 · Wortlaut 526 — LE LEISTUNGSNACHWEIS LÀ OÙ L'ON EN A BESOIN.
//
//  « an der LN-Manager zurück ne fonctionne pas, le LN-Manager ne reçoit
//  pas le LN signé … il y a pas d'écran correspondant chez le LN-Manager »
//  et « le wochenplan doit également être de telle sorte qu'en bas on puisse
//  voir sur chaque baukasten les Leistungsnachweise correspondants … voir et
//  même télécharger … lorsque le LN est déjà zugeordnet » (Wilfrid, 09.10).
//
//  FICHIER PUR. Il ne lit rien et n'écrit rien : il trie des dossiers que
//  `postfachLesen` (postfach.js) a déjà construits. Les deux écrans (le haut
//  du LN-Management, le pied de chaque Kasten) lisent CETTE règle, aucun ne
//  la recopie.
// ============================================================
import { ueberlappt, KONTROLLE_ANGENOMMEN } from "./postfach.js";

const txt = (v) => String(v == null ? "" : v).trim();

/**
 *  LA PIÈCE À MONTRER pour un dossier, dans l'ordre de la preuve :
 *   ① la feuille SIGNÉE rendue au manager (`rueckmeldung`) ;
 *   ② le scan du papier signé (`rueckgabe`) ;
 *   ③ la pièce tirée sur l'original (`dateien`, que la clause 451 a déjà
 *     filtrée : une pièce engendrée par le système n'y est pas).
 *  `null` quand aucune pièce n'existe : l'écran le dit, il ne fabrique rien.
 */
export function nachweisDatei(dossier) {
  if (!dossier) return null;
  const r = dossier.rueckmeldung;
  if (r && txt(r.dateiId)) {
    return { fileId: txt(r.dateiId), art: "rueckmeldung", vomSystem: !!r.vomSystem };
  }
  const g = dossier.nachweise && dossier.nachweise.rueckgabe;
  if (g && txt(g.dateiId)) return { fileId: txt(g.dateiId), art: "rueckgabe", vomSystem: false, name: txt(g.name) || null };
  const a = Array.isArray(dossier.dateien) ? dossier.dateien.find((x) => x && txt(x.fileId)) : null;
  if (a) return { fileId: txt(a.fileId), art: "ausgabe", vomSystem: false, name: txt(a.fname) || null };
  return null;
}

/** Le nom de fichier proposé au téléchargement : chantier, A-Nr, période. */
export function nachweisDateiName(dossier) {
  const teile = [
    "Leistungsnachweis",
    txt(dossier && dossier.baustelle),
    txt(dossier && dossier.anr),
    dossier && dossier.zeitraum ? `${txt(dossier.zeitraum.von)}_${txt(dossier.zeitraum.bis)}` : "",
    dossier && dossier.version ? `v${dossier.version}` : "",
  ].filter(Boolean).join(" ");
  return `${teile.replace(/[\\/:*?"<>|]+/g, "-").replace(/\s+/g, " ").trim()}.pdf`;
}

/**
 *  LES LN D'UN KASTEN. Un dossier appartient au Kasten
 *   · quand sa Zuordnung NOMME ce Kasten (`<wtag>|<bi>`), ou
 *   · quand il porte une A-Nr de ce Kasten ET que sa période touche la
 *     semaine : une semaine refaite depuis l'Excel (clause 527) peut
 *     renuméroter ses Kästen, et le LN déjà zugeordnet ne doit pas
 *     disparaître du pied de son chantier pour autant.
 *  Seuls les dossiers ZUGEORDNET comptent (« lorsque le LN est déjà
 *  zugeordnet ») : un LN sans chantier ni période confirmée reste au Postfach.
 */
export function fuerKasten(dossiers, { kastenKey = "", anrs = [], von = "", bis = "" } = {}) {
  if (!Array.isArray(dossiers)) return null;
  const k = txt(kastenKey);
  const nummern = new Set((Array.isArray(anrs) ? anrs : []).map((a) => txt(a).toLowerCase()).filter(Boolean));
  return dossiers.filter((d) => {
    if (!d || !d.zugeordnet) return false;
    if (k && txt(d.baustelleKey) === k) return true;
    const anr = txt(d.anr).toLowerCase();
    return !!anr && nummern.has(anr) && ueberlappt(d.zeitraum, von, bis);
  });
}

/**
 *  CE QUI ATTEND LE MANAGER : les LN rendus signés et pas encore acceptés,
 *  le plus récent d'abord. Un LN accepté quitte la liste (il n'attend plus
 *  rien) ; il reste au Postfach et au pied de son Kasten.
 */
export function zurueckgemeldetOffen(dossiers) {
  if (!Array.isArray(dossiers)) return null;
  return dossiers
    .filter((d) => d && d.rueckmeldung && !(d.kontrolle && d.kontrolle.stand === KONTROLLE_ANGENOMMEN))
    .sort((a, b) => txt(b.rueckmeldung.am).localeCompare(txt(a.rueckmeldung.am)));
}
