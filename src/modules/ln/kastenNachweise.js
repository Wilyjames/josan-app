// ============================================================
//  09.10.2026 · Wortlaut 526 — LE LEISTUNGSNACHWEIS LÀ OÙ L'ON EN A BESOIN.
//
//  « an der LN-Manager zurück ne fonctionne pas, le LN-Manager ne reçoit
//  pas le LN signé … il y a pas d'écran correspondant chez le LN-Manager »
//  et « le wochenplan doit également être de telle sorte qu'en bas on puisse
//  voir sur chaque baukasten les Leistungsnachweise correspondants … voir et
//  même télécharger … lorsque le LN est déjà zugeordnet » (le propriétaire, 09.10).
//
//  FICHIER PUR. Il ne lit rien et n'écrit rien : il trie des dossiers que
//  `postfachLesen` (postfach.js) a déjà construits. Les deux écrans (le haut
//  du LN-Management, le pied de chaque Kasten) lisent CETTE règle, aucun ne
//  la recopie.
// ============================================================
import { ueberlappt, KONTROLLE_ANGENOMMEN, KONTROLLE_ABGELEHNT, KONTROLLE_KLASSISCH, HERKUNFT_KLASSISCH } from "./postfach.js";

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
 *  17.10.2026, le propriétaire : « n'a le droit de figurer en bas du Baustellenkasten
 *  que le Leistungsnachweis VOLLSTÄNDIG qui a été zugeordnet par le
 *  LN-Manager. » Vollständig au sens du concept §4 (la complétude suit le
 *  contrat du modèle, obligations papier comprises) : la preuve est là —
 *   · la feuille signée est REVENUE au manager (`rueckmeldung`), ou
 *   · le papier signé est reçu (`nachweise.papier` : scan, retour, flux
 *     classique téléversé), ou
 *   · le modèle est entièrement signé DANS L'APP et ne porte aucune
 *     obligation papier (`vollstaendigImApp`, `papierZonen` vide).
 *  Un brouillon, un envoyé sans retour, une zone ouverte : pas au pied.
 */
export function istVollstaendig(d) {
  if (!d) return false;
  //  R3.3 — ein ABGELEHNTER Nachweis ist nicht der, den der LN-Manager
  //  zugeordnet hat : er stand mit rotem « abgelehnt » am Fuß seines Kastens,
  //  weil der Rec seine Datei behält (`papier`).
  if (d.kontrolle && d.kontrolle.stand === KONTROLLE_ABGELEHNT) return false;
  //  27.10.2026 (R3.3, Koordinator-Entscheid) — DIE REGEL VOM 17.10 GILT, sie
  //  ist jünger als Wortlaut 526 : ein Papier-LN des klassischen Ablaufs steht
  //  erst am Fuß, wenn der LN-Manager ihn GEPRÜFT hat (`klassisch_geprueft`).
  //  Hochgeladen-ungeprüft, WhatsApp- oder Excel-Vermerk : noch nicht.
  if (d.herkunft === HERKUNFT_KLASSISCH) return !!(d.kontrolle && d.kontrolle.stand === KONTROLLE_KLASSISCH);
  if (d.rueckmeldung) return true;
  if (d.nachweise && d.nachweise.papier) return true;
  const v = d.nachweise && d.nachweise.vollstaendigkeit;
  return !!(d.nachweise && d.nachweise.digital && v && v.gemessen
    && v.vollstaendigImApp && !(v.papierZonen || []).length);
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
 *
 *  17.10.2026, le propriétaire : « am Ende ce qui compte c'est le Leistungsnachweis
 *  qui a été zugeordnet par le LN-Manager ». Le repêchage par A-Nr servait la
 *  clé MORTE (semaine renumérotée) ; sur une clé VIVANTE il DOUBLAIT le LN au
 *  pied de chaque Kasten de la même A-Nr. Quand l'appelant donne les Kästen
 *  du plan (`kaesten`), la Zuordnung fait foi : un dossier dont la clé résout
 *  encore — un Kasten du plan la porte, avec la même A-Nr — vit à SON pied et
 *  seulement là ; le repêchage ne joue que pour une Zuordnung qui ne retrouve
 *  plus son chantier. Sans `kaesten`, l'ancien repêchage reste entier.
 */
export function fuerKasten(dossiers, { kastenKey = "", anrs = [], von = "", bis = "", kaesten = null } = {}) {
  if (!Array.isArray(dossiers)) return null;
  const k = txt(kastenKey);
  const nummern = new Set((Array.isArray(anrs) ? anrs : []).map((a) => txt(a).toLowerCase()).filter(Boolean));
  const lebend = Array.isArray(kaesten)
    ? new Map(kaesten.filter((x) => x && txt(x.key)).map((x) => [txt(x.key), txt(x.anr).toLowerCase()]))
    : null;
  return dossiers.filter((d) => {
    if (!d || !d.zugeordnet) return false;
    //  La loi du 17.10 : seul le VOLLSTÄNDIG figure au pied.
    if (!istVollstaendig(d)) return false;
    const heim = txt(d.baustelleKey);
    if (k && heim === k) return true;
    const anr = txt(d.anr).toLowerCase();
    if (!anr || !nummern.has(anr) || !ueberlappt(d.zeitraum, von, bis)) return false;
    if (lebend && heim && lebend.get(heim) === anr) return false;
    return true;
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
