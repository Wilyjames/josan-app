// ============================================================
//  24.12.2026 · DIE PLATTFORM « SMART + WILY » — « HEUTE IM BLICK » : trois cartes au plus. PUR, aucun nombre à nous.
//   ① « Bei dir » : le nombre et la phrase de la Lage et de « Mein Überblick » (smart/lageStand.js, zeilenWorte.js#einfachSatz) ;
//   ② « Heute im Einsatz » (le soir : « Morgen im Einsatz ») quand la fiche du métier le porte ;
//   ③ puis les lignes du jour de ce métier, dans l'ordre que `profilTag` leur donne (ce qui presse d'abord).
//  Chaque carte dit ce que son nombre ouvre (`oeffnen`) : l'onglet « Heute » (la liste), ou l'écran où cela se règle.
//  La ligne `smart` : ce que Wily sait déjà faire de la chose (smart/profil/auftrag.js) — la phrase part chez Wily, qui pose
//  sa carte ; rien ne s'exécute sans « Ja ». Pas lu : `stand: "ungelesen"` et la phrase « Nicht gelesen: … » — jamais un 0.
// ============================================================
import { tt } from "../../../i18n.js";
import { SCHIRM } from "../../planspielFassung/direkt/gesten/tabelle.js";
import { auftragFuer, auftragFuerZeile } from "../../smart/profil/auftrag.js";
import { tatVon } from "../../smart/josanTat.js";
import { bestandDer, istGelesen, nurMitlesen, saetzeDer, ungelesenDer } from "./liste.js";
import { kurzerFakt } from "./fakt.js";
import { karteWorte, kurzeZeile } from "./worte.js";

export const KARTEN_MAX = 3;
export const GELESEN = "gelesen", UNGELESEN = "ungelesen", LAEDT = "laedt";
const HEUTE = Object.freeze({ art: "reiter", id: "heute" });
const L = (x) => (Array.isArray(x) ? x : []);

/** La phrase part chez Wily. Une phrase à compléter (`ergaenzen`) n'a pas de bouton ici : le champ n'est pas à nous. `was` : la chose dont il s'agit, quand la carte ne la nomme pas déjà. */
const smartAus = (a, was = "") => (a && a.satz && !a.ergaenzen ? { text: `Wily: ${was ? `${tt(was)}: ` : ""}${tt(a.wort)}`, tat: { art: "frage", satz: a.satz } } : null);
/** Ce que Wily sait faire d'une chose de la liste, tout de suite : sa phrase, ou null (rien, un autre métier la tient, une phrase à compléter). Le bouton de sa ligne dans « Heute » (HeuteListe.jsx#mitGeste). */
export function wilyAuftrag(e, { profil = "", jetzt = Date.now(), schreibRechte = null } = {}) {
  const t = tatVon(e, profil), a = t && t.art === "relais" ? null : auftragFuer(profil, e, { jetzt, schreibRechte });
  return a && !a.ergaenzen ? a : null;
}
/** « Nicht gelesen: Offene Fälle » : les deux premiers noms, puis combien d'autres (une seule ligne). */
const namenKurz = (l) => [l.slice(0, 2).join(" · "), l.length > 2 ? `+${l.length - 2} ${tt("weitere")}` : ""].filter(Boolean).join(" · ");

/** ① La liste commune → sa carte ; pas de liste (clé de la liste éteinte) : null. */
export function beiDirKarte(liste, { profil = "", jetzt = Date.now(), schreibRechte = null } = {}) {
  if (!liste) return null;
  const basis = { id: "bei-dir", ueber: tt("Bei dir"), bild: "bei-dir", oeffnen: HEUTE, smart: null }, { fehlt, laedt } = ungelesenDer(liste);
  if (!istGelesen(liste)) {
    return laedt.length ? { ...basis, zahl: null, wort: "", zeile: tt("Wird geladen …"), stand: LAEDT }
      : { ...basis, zahl: null, wort: "", zeile: `${tt("Nicht gelesen")}: ${namenKurz(fehlt) || tt("Was jetzt bei dir liegt")}`, stand: UNGELESEN };
  }
  const b = bestandDer(liste), s = saetzeDer(liste);
  if (!b) return { ...basis, zahl: null, wort: "", zeile: tt("Wird geladen …"), stand: LAEDT };   // une source charge encore : aucun nombre provisoire
  const n = b.offen, mit = nurMitlesen(liste);
  const zeile = mit ? s.kopf : n ? s.rest : fehlt.length ? tt("Soweit gelesen, liegt nichts bei dir.") : s.einfach || s.stand;
  const erste = L(liste.vorn).map((e) => [wilyAuftrag(e, { profil, jetzt, schreibRechte }), e]).find(([a]) => a);   // une ligne : le fait en deux mots, puis le geste (fakt.js)
  return { ...basis, zahl: n, wort: tt(mit ? (n === 1 ? "Sache zum Mitlesen" : "Sachen zum Mitlesen") : n === 1 ? "Sache" : "Sachen"), zeile, stand: GELESEN, smart: erste ? smartAus(erste[0], kurzerFakt(erste[1], erste[0].wort)) : null };
}

/** Une ligne du jour du métier (`profilTag().zeilen`) → sa carte. Les mots : ceux de la fiche, accordés au nombre (worte.js). */
export function zeileKarte(z, { profil = "", jetzt = Date.now(), schreibRechte = null } = {}) {
  const view = z.ziel && z.ziel.view ? z.ziel.view : null, { ueber, wort } = karteWorte(z.wort, z.zahl, (view && SCHIRM[view]) || "");
  const basis = { id: z.id, ueber: tt(ueber), bild: z.id, smart: null,
    oeffnen: view ? { art: "ziel", ziel: { view, anker: z.ziel.anker || null, ...(z.ziel.unteransicht ? { unteransicht: z.ziel.unteransicht } : {}) } } : HEUTE };
  if (z.art === "nicht") return { ...basis, zahl: null, wort: "", zeile: tt("Nicht gelesen"), stand: UNGELESEN };
  const punkte = L(z.punkte), mehr = punkte.length > 1 ? `+${punkte.length - 1} ${tt("weitere")}` : z.mindestens ? tt("Es können mehr sein.") : "";
  const zeile = z.art === "gut"
    ? (z.satz ? tt(z.satz) : z.fremd ? `0 ${tt("bei dir")}, ${z.fremd} ${tt("bei anderen")}` : kurzeZeile(punkte[0]))
    : kurzeZeile(punkte.length ? punkte[0] : z.folge ? tt(z.folge) : "", mehr);
  return { ...basis, zahl: z.zahl, wort: tt(wort), zeile, stand: GELESEN, smart: smartAus(auftragFuerZeile(profil, z, { jetzt, schreibRechte })) };
}

/**
 * @param p.liste   la liste commune (useLageListe) ou null
 * @param p.tag     ce que rend `profilTag` ou null
 * @param p.smart   { einsatz: { text, tat } | null } — ce que Smart propose pour le plan (nuit, meilleur plan), lu par l'appelant
 * @returns [{ id, ueber, zahl, wort, zeile, bild, stand, oeffnen: TAT, smart: { text, tat: TAT } | null }]
 *          TAT = { art: "reiter", id } | { art: "ziel", ziel } | { art: "frage", satz }
 */
export function blickKarten({ liste = null, tag = null, profil = "", jetzt = Date.now(), schreibRechte = null, smart = null, max = KARTEN_MAX } = {}) {
  const opt = { profil, jetzt, schreibRechte }, zeilen = L(tag && tag.zeilen), einsatz = zeilen.find((z) => z.id === "einsatz") || null;
  const karten = [beiDirKarte(liste, opt)];
  if (einsatz) { const k = zeileKarte(einsatz, opt), vor = smart && smart.einsatz; karten.push(vor && k.stand === GELESEN ? { ...k, smart: vor } : k); }
  const rest = zeilen.filter((z) => z !== einsatz).map((z) => zeileKarte(z, opt));
  karten.push(...rest.filter((k) => k.stand === GELESEN));
  // une ligne pas lue n'a sa carte que s'il n'y a pas déjà deux cartes : la liste (onglet « Heute ») nomme tout ce qui n'est pas lu
  const da = karten.filter(Boolean);
  return (da.length < 2 ? [...da, ...rest.filter((k) => k.stand !== GELESEN).slice(0, 2 - da.length)] : da).slice(0, Math.max(0, max));
}
