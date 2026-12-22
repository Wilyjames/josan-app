// ============================================================
//  C2-PS-INTERIEURS-3 · 22.12.2026 — D'UN DOMAINE AU DESSIN (clé planspiel:innen_modell_1222). PUR. Les fichiers domaenen/*.js disent des
//  pièces ({ raum: { name, moebel, wort }, leer }), des objets avec leur porte (tuer), une entrée, une sortie et les contenus d'aujourd'hui
//  (inhalte) ; le bâtiment (bild/) dessine des meubles, des figures et des étiquettes. Ici, seulement la traduction : rien n'est calculé,
//  rien n'est ajouté ; ce qui n'est pas dit reste non dit. Un modèle déjà prêt (Einsatzleitung) garde ce qu'il dit lui-même.
// ============================================================
import { ARTEN, ZUSTAND_WORT, zahlWort } from "./_vertrag.js";
import { ortSchluessel, nachbarn } from "./register.js";

const liste = (v) => (Array.isArray(v) ? v : []);
const FORM = { schreibtisch: "buero", besprechung: "runde", postfach: "fach", bett: "betten", parkplatz: "hof" };
const WORT = { Telefontisch: "telefon", Aktenschrank: "akten", Belegordner: "akten", Fahrtenbuch: "akten", Wartebank: "bank" };
export const moebelVon = (raum) => (raum ? WORT[raum.wort] || FORM[raum.moebel] || raum.moebel : undefined);

/** Une pièce : le nom de la porte, l'étape du travail dessous, pourquoi elle est vide. */
function raumDrehen(s, M, zurueck) {
  if (!s.raum) return s;
  const leer = !M.objekte.some((o) => o.stufe === s.id), blind = /nicht gelesen/.test(s.leer || "") || (!s.leer && !M.objekte.length && liste(M.nichtGelesen).length > 0);
  return { id: s.id, name: s.raum.name, schritt: s.name && s.name !== s.raum.name ? s.name : null, moebel: moebelVon(s.raum), leer: !leer ? null : blind ? "nicht gelesen" : liste(M.nichtGelesen).length && !s.leer ? "leer, nicht alles gelesen" : "gerade leer",
    leerSatz: leer ? s.leer || null : null, text: s.name && s.name !== s.raum.name ? s.name : null, zurueck: zurueck.map((z) => z.name).filter(Boolean),
    inhalte: liste(M.inhalte).filter((x) => x.stufe === s.id) };
}
/** « 22:00–06:00 » passe minuit. */
const nachts = (t) => { const m = /(\d{1,2}):\d{2}\s*[–-]\s*(\d{1,2}):\d{2}/.exec(t || ""); return !!m && +m[2] < +m[1]; };
/** De quoi dessiner l'objet : seulement ce que l'objet dit déjà. */
function bildVon(o) {
  if (o.art === "schicht") { const n = o.links.filter((l) => /^(mitarbeiter|person):/.test(l)).length; return n ? { leute: Array.from({ length: n }, () => "da"), nacht: nachts(o.name) } : { nacht: nachts(o.name) }; }
  if (o.art === "bett" && Array.isArray(o.naechte)) return { naechte: o.naechte.map((n) => n.zustand === "belegt") };
  if (o.art === "fahrzeug" && Array.isArray(o.plaetze)) return { sitze: o.plaetze.map((p) => p.zustand) };
  if (o.art === "fahrzeug" && Array.isArray(o.woche)) return { tage: o.woche.map((t) => t.zustand) };
  if (o.art === "person") return { art: o.stufe === "abwesend" ? "weg" : o.stufe === "bestaetigung" && o.zustand !== "ok" ? "offen" : "da" };
  return {};
}
const punktlos = (t) => (typeof t === "string" ? t.replace(/\.$/, "") : t);
/** L'étiquette dit la raison en peu de mots (la phrase entière est dans la fiche) ; un jour y devient « Do ». */
const TAGE = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const tagKurz = (t) => { const m = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(t || ""); return m ? TAGE[new Date(Date.UTC(+m[3], +m[2] - 1, +m[1])).getUTCDay()] : t; };
const STARK = /überfällig|abgelaufen|vorbei|nicht|kein|niemand|fehl|abwesend/i, SCHWACH = /offen|wartet|endet|doppelt|mehr als|\d von \d/i;
/** Le morceau de la raison qui dit ce qui ne va pas (jamais « Bestätigt » pour « Bestätigt: 1 von 2 ») ; aucun ne le dit : la phrase entière. */
export function knapp(grund, ok = false) {
  if (typeof grund !== "string") return null;
  const d = /^(\d{2}\.\d{2}\.\d{4}): (.*)$/.exec(grund), t = punktlos(d ? d[2] : grund), vor = d ? `${tagKurz(d[1])} · ` : "", kurz = (x) => x.replace(/^(aber|hat aber|das sind) /, "").replace(/^(Der|Die|Das|der|die|das) (?=[A-ZÄÖÜ])/, "");
  const teile = t.replace(/([a-zäöüß]{3})\. (?=[A-ZÄÖÜ])/g, "$1; ").split(/, | · |; |: /); if (ok) return vor + kurz(teile[0]);
  const w = teile.find((x) => STARK.test(x)) || teile.find((x) => SCHWACH.test(x)); if (!w || /^(ist|sind|hat) (?!aber)/.test(w)) return vor + kurz(t);
  const k = teile.indexOf(w), wort = k > 0 && t.includes(`${teile[k - 1]}: ${w}`) && !/^(niemand|kein)|abwesend/i.test(w) ? `${teile[k - 1]}: ${w}` : null;
  return vor + kurz(wort && wort.length <= 40 ? wort : w);
}
function objektDrehen(o) {
  if (o.bild || o.kurz) return o;
  const i = o.name.indexOf(", "), name = i > 0 ? o.name.slice(0, i) : o.name, rest = i > 0 ? o.name.slice(i + 2).split(", ")[0] : null;
  return { ...o, schild: name, kurz: [tagKurz(rest), knapp(o.grund, o.zustand === "ok") || ZUSTAND_WORT[o.zustand]].filter(Boolean).join(" · "), unter: `${ARTEN[o.art][0]}, ${ZUSTAND_WORT[o.zustand]}`, bild: bildVon(o) };
}
/** La phrase du haut : combien n'avancent pas, parmi ce qui est dans le bâtiment. */
export function antwortVon(M) {
  const o = M.objekte.filter((x) => x.stufe != null), n = o.length, arten = new Set(o.map((x) => x.art)), was = (k) => (arten.size === 1 ? zahlWort(k, o[0].art) : k === 1 ? "1 Eintrag" : `${k.toLocaleString("de-DE")} Einträgen`);
  if (!n) return liste(M.nichtGelesen).length ? "Noch nichts gelesen" : "Gerade wartet hier nichts";
  const b = o.filter((x) => x.zustand === "blockiert").length, f = o.filter((x) => x.zustand === "offen").length, ohne = o.filter((x) => x.zustand === "ohne").length;
  const dativ = (k) => (k === 1 || arten.size !== 1 ? was(k) : was(k).replace(/e$/, "en"));
  if (b) return `${b.toLocaleString("de-DE")} von ${dativ(n)} ${b === 1 ? "kommt" : "kommen"} nicht weiter`;
  if (f) return `${f.toLocaleString("de-DE")} von ${dativ(n)} ${f === 1 ? "ist" : "sind"} noch offen`;
  return ohne ? `Nichts ist blockiert, ${ohne.toLocaleString("de-DE")} ohne Stand` : n === 1 ? `${was(n)}, in Ordnung` : `${arten.size === 1 ? was(n) : `${n.toLocaleString("de-DE")} Einträge`}, alles in Ordnung`;
}

/** Le voisin d'un bâtiment dans la forme de la ville : { titel, ziel }. */
const nachbar = (x) => { if (!x || !x.name || !x.domaene) return null; const [d, z] = String(x.domaene).split("/"); return { titel: x.name, ziel: z ? `profil:${z}` : `innen:${d}` }; };
/** Un voisin dont l'intérieur n'est pas ouvert (sa clé AUS) garde son nom, sans bouton qui ne mènerait nulle part. */
const tor = (n, offen) => (n && n.ziel && !offen(n.ziel.startsWith("profil:") ? "profil" : n.ziel.slice(6)) ? { ...n, ziel: null } : n || null);
/** Où l'on est : la clé du lieu (pour y revenir), son nom, d'où l'on vient, où l'on sort. */
export function ortVon(e, M, titel = null, offen = () => true) {
  const n = nachbarn(e.domaene, e.ziel);
  return { schluessel: e.domaene === "profil" || !e.ziel ? ortSchluessel(e.domaene, e.ziel) : `${e.domaene}:${e.ziel}`, titel: M.titel || titel || "", von: tor(nachbar(M.eingang) || n.von, offen), nach: tor(nachbar(M.ausgang) || n.nach, offen) };
}
/** Le modèle d'un domaine, prêt à dessiner. */
export function zumZeichnen(M) {
  if (!M || !M.achse || !Array.isArray(M.achse.stufen)) return null;
  const gaenge = liste(M.achse.gaenge), stufen = M.achse.stufen.map((s) => raumDrehen(s, M, gaenge.filter((g) => g.art === "zurueck" && g.von === s.id)));
  return { ...M, achse: { ...M.achse, stufen }, objekte: M.objekte.map(objektDrehen), antwort: M.antwort || antwortVon(M) };
}
