// « Mein digitaler Zwilling · Fokus » (hotfix M3 08.12, clé zwilling:mein_fokus_1208) : la logique pure de l'écran
// (statut de Frist, éléments à plat triés par Frist, compteurs = la liste, groupes par Vorgang). Rendu : components/MeinZwillingFokus.jsx.
import { tt } from "../../i18n.js";
import { viaText } from "./meinZwillingTag.js"; import { fokusWoche } from "../../lib/hotfixChiffresZwilling1215.js";   // REPRISE 15.12 hotfix:chiffres_zwilling_1215 (Z-04 ; AUS : heute + woche, hier)

export const liste = (v) => (Array.isArray(v) ? v : []);
export const iso = (x) => (/^\d{4}-\d{2}-\d{2}/.test(String(x || "")) ? String(x).slice(0, 10) : "");
const WT = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const tagNr = (d) => { const [j, m, t] = d.split("-").map(Number); return Date.UTC(j, m - 1, t) / 86400000; };
export const kurz = (d) => `${d.slice(8, 10)}.${d.slice(5, 7)}.`;
export const wochentag = (d) => { const [j, m, t] = d.split("-").map(Number); return WT[new Date(Date.UTC(j, m - 1, t)).getUTCDay()]; };

/** Le statut de Frist d'une date ISO par rapport au jour du serveur : ueberfaellig | heute | woche | spaeter | ohne. */
export function fristStatus(frist, heute) {
  const f = iso(frist); const h = iso(heute);
  if (!f || !h) return "ohne";
  const d = tagNr(f) - tagNr(h);
  if (d < 0) return "ueberfaellig";
  if (d === 0) return "heute";
  const [j, m, t] = h.split("-").map(Number);
  const isoWt = (new Date(Date.UTC(j, m - 1, t)).getUTCDay() + 6) % 7;   // 0 = lundi
  return d <= 6 - isoWt ? "woche" : "spaeter";
}

export const BADGE = {
  ueberfaellig: (f) => `${tt("Überfällig")} · ${kurz(f)}`,
  heute: () => tt("Heute fällig"),
  woche: (f) => `${tt(wochentag(f))} ${kurz(f)}`,
  spaeter: (f) => `${tt(wochentag(f))} ${kurz(f)}`,
  ohne: () => tt("Ohne Frist"),
};

/** Tous les éléments à faire, à plat, dans un même format ; les étapes du moteur déjà listées par la lecture du jumeau
 *  (même Ablauf, même n°, même titre) ne sont pas répétées. */
export function fokusEintraege({ schritte = [], netz = [], auftraege = [], katalog = [], nurKatalog = false } = {}, heute = "") {
  // Z1 · étape 8 (clé zwilling:alt_rueckbau_1213, avec le catalogue lu) : « Meine Schritte » lit zwilling_meine_ablaeufe
  //  SEUL. Une étape d'hier (moteur, Netz) n'entre que si le catalogue me la donne — elle garde alors son geste ; les
  //  autres se taisent. Les Aufträge (pas des étapes d'Ablauf) restent. `nurKatalog` faux : l'écran d'avant, à l'octet.
  if (nurKatalog === true) {
    const kIds = new Set(liste(katalog).map((z) => z.aufgabe_id).filter(Boolean));
    const kSig = new Set(liste(katalog).map((z) => `${z.name}|${z.nr}|${z.titel}`));
    schritte = liste(schritte).filter((z) => (z.aufgabe_id && kIds.has(z.aufgabe_id)) || kSig.has(`${z.name}|${z.nr}|${z.titel}`));
    netz = liste(netz).filter((z) => kSig.has(`${z.name || z.ablauf}|${z.nr}|${z.titel}`));
  }
  const aus = [];
  const gesehen = new Set();
  const aufgaben = new Set();   // Z1 (13.12) : une étape déjà listée n'entre pas une seconde fois par le catalogue
  for (const z of liste(schritte)) {
    gesehen.add(`${z.name}|${z.nr}|${z.titel}`);
    if (z.aufgabe_id) aufgaben.add(z.aufgabe_id);
    aus.push({ key: `a:${z.aufgabe_id}`, art: "schritt", z, vorgang: z.name || tt("Ablauf"), nr: z.nr, anzahl: z.anzahl, titel: z.titel,
      frist: iso(z.frist), meta: `${z.funktion || ""}${viaText(z)}` });
  }
  for (const z of liste(netz)) {
    const name = z.name || z.ablauf;
    if (gesehen.has(`${name}|${z.nr}|${z.titel}`)) continue;
    if (nurKatalog === true) gesehen.add(`${name}|${z.nr}|${z.titel}`);   // étape 8 : l'étape du Netz que le catalogue donne n'entre pas deux fois
    aus.push({ key: `n:${z.vorgang}`, art: "netz", z, vorgang: name, nr: z.nr, anzahl: z.anzahl, titel: z.titel || "",
      frist: iso(z.frist), meta: `${z.funktion || ""}${z.via === "profil" ? ` · ${tt("über Profil")}` : ""}` });
  }
  // Z1 · étape 1 (clé zwilling:katalog_verteilung_1213) : les étapes que le catalogue m'adresse sans que je les porte —
  //  « zur Kenntnis » (le porteur les ferme) ; comptées, parce que listées. Clé AUS : `katalog` vide, rien ne change.
  for (const z of liste(katalog)) {
    if ((z.aufgabe_id && aufgaben.has(z.aufgabe_id)) || gesehen.has(`${z.name}|${z.nr}|${z.titel}`)) continue;
    gesehen.add(`${z.name}|${z.nr}|${z.titel}`);
    aus.push({ key: `k:${z.aufgabe_id || z.kette_id + "#" + z.nr}`, art: "katalog", z, vorgang: z.name || tt("Ablauf"), nr: z.nr, anzahl: z.anzahl,
      titel: z.titel || "", frist: iso(z.frist),
      meta: `${z.funktion ? z.funktion + " · " : ""}${z.vertretung ? tt("in Vertretung") + " · " : ""}${tt("aus dem Katalog")}` });
  }
  for (const a of liste(auftraege)) {
    if (a.empfang && a.empfang.art) continue;
    aus.push({ key: `t:${a.id}`, art: "auftrag", z: a, vorgang: tt("Auftrag"), titel: a.titel || tt("Auftrag"), frist: iso(a.frist),
      meta: `${a.funktion || ""}${a.als === "vertretung" ? ` · ${tt("in Vertretung")}` : ""}` });
  }
  for (const e of aus) e.status = fristStatus(e.frist, heute);
  const rang = (e) => (e.frist ? tagNr(e.frist) : Number.MAX_SAFE_INTEGER);
  aus.sort((a, b) => rang(a) - rang(b) || String(a.vorgang).localeCompare(String(b.vorgang), "de") || String(a.titel).localeCompare(String(b.titel), "de"));
  return aus;
}

/** Les compteurs de la tête : ce qui est listé, rien d'autre. */
export function fokusZahlen(eintraege) {
  const n = (s) => eintraege.filter((e) => s.includes(e.status)).length;
  return { offen: eintraege.length, ueberfaellig: n(["ueberfaellig"]), heute: n(["heute"]), woche: fokusWoche(n(["heute", "woche"]), n(["woche"])) };
}

/** Les cartes par Vorgang, dans l'ordre de la première Frist. */
export function fokusGruppen(eintraege) {
  const m = new Map();
  for (const e of eintraege) {
    const k = `${e.art === "auftrag" ? "t" : "v"}:${e.vorgang}`;
    if (!m.has(k)) m.set(k, { key: k, vorgang: e.vorgang, art: e.art, eintraege: [] });
    m.get(k).eintraege.push(e);
  }
  return [...m.values()];
}

// ------------------------------------------------------------
//  Z1 HOTFIX 2 (13.12, clé zwilling:fokus_premium_1213) — « Was bei dir liegt » ultra premium : groupé par urgence,
//  chaque carte dit POURQUOI elle est là. Fonctions pures ajoutées ; rien de ce qui précède ne change (clé AUS : non appelées).
// ------------------------------------------------------------
const PROFIL_NAME = Object.freeze({ master: "Administrator", chefin: "Geschäftsführung", teamleiter: "Teamleiter", einsatzleiter: "Einsatzleitung",
  statistiker: "Statistiker", kraftstoff: "Kraftstoff", fuhrpark: "Fuhrpark", verwaltung: "Verwaltung", lohn: "Lohnbuchhaltung",
  material: "Materialwirtschaft", lnb: "LN-Management", projektmanager: "Projektmanager", unterkunft: "Unterkunft",
  fahrgemeinschaft: "Fahrgemeinschaft", qm: "Qualitätsmanagement" });
export const profilText = (p) => PROFIL_NAME[p] || String(p || "");

export const STUFEN = Object.freeze([
  { stufe: "ueberfaellig", titel: "Überfällig", satz: "Frist vorbei — zuerst erledigen" },
  { stufe: "heute", titel: "Heute", satz: "Heute fällig" },
  { stufe: "woche", titel: "Diese Woche", satz: "Bis Sonntag fällig" },
  { stufe: "spaeter", titel: "Später", satz: "Frist nach dieser Woche" },
  { stufe: "ohne", titel: "Ohne Frist", satz: "Keine Frist gesetzt" },
]);

/** Les groupes d'urgence, dans l'ordre (en retard d'abord) ; un groupe vide n'est pas rendu. */
export function fokusStufen(eintraege) {
  return STUFEN.map((s) => ({ ...s, eintraege: liste(eintraege).filter((e) => e.status === s.stufe) })).filter((s) => s.eintraege.length);
}

/** Jours de retard (≥ 1) d'une Frist dépassée, sinon 0. */
export function tageUeber(frist, heute) {
  const f = iso(frist); const h = iso(heute);
  if (!f || !h) return 0;
  return Math.max(0, tagNr(h) - tagNr(f));
}

/** Le libellé de Frist d'une carte premium. */
export function fristText(e, heute) {
  if (e.status === "ueberfaellig") {
    const t = tageUeber(e.frist, heute);
    return `${tt("Überfällig")} · ${t} ${tt(t === 1 ? "Tag" : "Tage")}`;
  }
  return BADGE[e.status] ? BADGE[e.status](e.frist) : "";
}

/** Pourquoi cette carte est chez moi : { text, vertretung } — jamais vide. */
export function fokusGrund(e) {
  const z = (e && e.z) || {};
  if (e.art === "katalog") {
    if (z.vertretung) return { text: `${tt("In Vertretung für")} ${tt(profilText(z.profil))}`, vertretung: true };
    if (z.traeger_quelle === "inhaberin") return { text: `${tt("Von der Inhaberin zugeteilt")}: ${tt(profilText(z.profil))}`, vertretung: false };
    return { text: `${tt("Dein Profil")}: ${tt(profilText(z.profil))}`, vertretung: false };
  }
  if (e.art === "auftrag") {
    return z.als === "vertretung"
      ? { text: `${tt("Auftrag")} · ${tt("in Vertretung")}`, vertretung: true }
      : { text: `${tt("Auftrag der Geschäftsführung")}`, vertretung: false };
  }
  if (z.via === "profil" && z.profil) return { text: `${tt("Dein Profil")}: ${tt(profilText(z.profil))}`, vertretung: false };
  if (z.als === "vertretung") return { text: `${tt("In Vertretung")}${z.funktion ? `: ${z.funktion}` : ""}`, vertretung: true };
  return { text: z.funktion ? `${tt("Deine Funktion")}: ${z.funktion}` : tt("Dein Schritt"), vertretung: false };
}
