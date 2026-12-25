// ============================================================
//  EINSTELLUNGEN DES ZWILLINGS, NACH THEMEN (Chef, 25.12.2026, REGLER-100-1225.md n° 4). PUR : ni React, ni réseau.
//  Mêmes thèmes, mêmes parties, mêmes mots que la fenêtre « Einstellungen » de la ville (seite/einst-themen.js) ; la maison d'un
//  réglage vient de la même fonction que la ville (direkt/bauer/einst.js#hausVon), donc une ligne est au même endroit des deux côtés.
// ============================================================
import { hausVon } from "../../planspielFassung/direkt/bauer/einst.js";
import { BEREICH_HAUS, KATALOG_HAUS } from "../../planspielFassung/direkt/einst/tabellen.js";
import { BED_NAME, GLIED, dauerText } from "../../planspiel1215/host/plan1222/regler/namen.js";
import { profilName } from "../../planspiel1215/host/plan1222/regler/katalog.js";

/** Nom, maisons, et à quels mots on reconnaît une ligne sans maison. */
export const THEMEN = Object.freeze([
  ["Planung und Schichten", ["einsatzleitung", "wochenplan"], /Wochenplan|Schicht|Einsatz|Baustelle koordinieren|einplanen|Belegung der Schicht/],
  ["Personen und Nachweise", ["mitarbeiter", "verwaltung"], /Mitarbeiter|Nachweis|Dokument|Altfall|Altfälle|Vertrag|Eintritt|Austritt|Schulung/],
  ["Anträge und Abwesenheit", ["antraege"], /Antrag|Anträge|Urlaub|Krank|Abwesenheit|Vorschuss/],
  ["Baustellen und Projekte", ["baustelle", "teamleiter", "projektmanager", "projekte"], /Projekt|Baustelle|\bLV\b|Nachtrag|Sicherungspl|Abweichungen Soll|Mehrleistung/],
  ["Leistungsnachweise", ["berichte", "sakra"], /\bLN\b|Leistungsnachweis|Unterschrift des Kunden/],
  ["Fahrzeuge und Fahrten", ["fuhrpark", "fahrgemeinschaft"], /Fahrzeug|Fahrer|Fahrt|Panne|TÜV|Führerschein/],
  ["Kraftstoff", ["kraftstoff"], /Tank|Kraftstoff|Verbrauch/],
  ["Unterkunft", ["unterkunft"], /Unterkunft|Bett|Belegung/],
  ["Material", ["material"], /Material|Inventar|QR-|Bestand|Mietmaterial/],
  ["Qualität", ["qm"], /Nichtkonform|Unfall|Audit|Mangel|Maßnahme|Baustellencheck|Prüfung/],
  ["Geld und Bilanz", ["finanzen", "statistiker"], /Zahlung|Rechnung|Bilanz|Lexoffice|Steuer|Buchung/],
  ["Meldungen", ["kommunikation", "signale"], /Meldung|Nachricht|Erinnerung/],
  ["Der Zwilling", ["zwilling", "administrator", "chefin"], /./],
  ["Lohn", ["lohn"], null],
].map(([name, haus, wort]) => Object.freeze({ name, haus, wort })));
export const LOHN = 13;
/** Une ligne sans maison : d'abord les thèmes étroits, à la fin Planung et Zwilling. */
const REIHE = [6, 7, 5, 4, 8, 9, 10, 2, 1, 3, 0, 11, 12];
const HAUS = new Map(THEMEN.flatMap((t, i) => t.haus.map((h) => [h, i])));
export const themaVomHaus = (haus, name = "") => (HAUS.has(haus) ? HAUS.get(haus) : REIHE.find((i) => THEMEN[i].wort.test(name)));

export const TEILE = Object.freeze([
  ["Fristen", ["frist", "netz"]], ["Ziele", ["soll", "profilziel"]], ["Wer macht es", ["vertretung", "traeger"]], ["Betriebswerte", ["wert", "betrieb"]],
  ["Wie viel der Zwilling allein macht", ["selbst", "ablauf", "schwelle"]], ["Aufgaben: wer bekommt sie", ["aufgabe"]],
]);
export const teilVon = (art) => Math.max(0, TEILE.findIndex(([, a]) => a.includes(art)));

/** Les Abläufe du Pult : { id → { dom } }, pour la maison d'une ligne « abl.… » ; et le nom des modèles, pour la reconnaître à ses mots. */
export function ablaeufeVon(quellen = {}) {
  const p = quellen.pult || {}, m = new Map();
  for (const d of [...(p.domaenen || []), ...(p.lohn ? [p.lohn] : [])]) for (const a of d.ablaeufe || []) m.set(a.id, { dom: d.id, titel: a.titel });
  return m;
}
const modellName = (quellen) => new Map((Array.isArray(quellen.modelle) ? quellen.modelle : (quellen.modelle || {}).ablaeufe || []).filter(Boolean).map((m) => [m.id, m.name || ""]));

/** Toutes les lignes de l'écran : { art, thema, teil, name, such, regler | aufgabe | betrieb }. `regler` : ceux du catalogue. */
export function zeilenBauen({ regler = [], quellen = {}, werte = [], betrieb = [] } = {}) {
  const abl = ablaeufeVon(quellen), modelle = modellName(quellen), aus = [];
  for (const r of regler) {
    const lohn = r.fest && /lohn/i.test(`${r.fest.satz} ${r.orte.join(" ")} ${r.id}`), m = (r.orte.find((o) => o.startsWith("abl.")) || "").slice(4);
    const ablauf = modelle.get(m) || "", name = r.name.replace(/^Frist: /, "");
    aus.push({ art: r.art, id: r.id, thema: lohn ? LOHN : themaVomHaus(r.id === "soll.glied.7" ? "finanzen" : hausVon(r.orte, abl), `${r.name} ${ablauf}`), teil: teilVon(r.art), name, ablauf, such: `${r.name} ${r.satz} ${ablauf}`, regler: r });
  }
  for (const r of werte) aus.push({ art: "wert", id: r.id, thema: r.thema, teil: teilVon("wert"), name: r.name, such: `${r.name} ${r.satz}`, regler: r });
  for (const b of betrieb) aus.push({ art: "betrieb", id: b.id, thema: themaVomHaus(b.haus, b.name), teil: teilVon("betrieb"), name: b.name, such: `${b.name} ${b.wert}`, betrieb: b });
  for (const z of (quellen.katalog && quellen.katalog.zeilen) || []) {
    if (!z || !z.id) continue;
    aus.push({ art: "aufgabe", id: `aufgabe.${z.id}`, thema: themaVomHaus(z.m === "lohn" ? "lohn" : KATALOG_HAUS[z.m || ""] || BEREICH_HAUS[z.d] || "", String(z.e || "")), teil: teilVon("aufgabe"), name: String(z.e || ""), such: String(z.e || ""), aufgabe: z.id });
  }
  return aus;
}

const STANDARD = /^(standard|start)$/;
/** Le standard d'un réglage : { wert, text } ; null : l'app n'en connaît pas d'autre que la valeur d'aujourd'hui. */
export function standardVon(r) {
  if (r.standard) return r.standard;
  if (r.frist && r.frist.hier != null && r.frist.portee === "firma" && (!r.frist.zeile || r.frist.zeile.einheit === r.frist.einheit)) return { wert: r.frist.hier, text: dauerText(r.frist.hier, r.frist.einheit) };
  if (STANDARD.test(r.heute.herkunft && r.heute.herkunft.key)) return r.heute.wert == null ? null : { wert: r.heute.wert, text: r.heute.text };
  return null;
}
export const istLeer = (z) => (z.betrieb ? z.betrieb.leer : !!z.regler && !z.regler.fest && !z.regler.heute.nichtGelesen && z.regler.heute.wert == null && z.regler.art !== "schwelle");
export const vonLeitung = (z) => (z.betrieb ? z.betrieb.eigen : !!z.regler && !z.regler.fest && !!z.regler.heute.herkunft && z.regler.heute.herkunft.key === "leitung");

/** D'où vient la valeur, en peu de mots : « Standard », « Standard: 2 Tage », « Von der Leitung », « In der App leer », « nicht gelesen ». */
export function standardText(r) {
  if (r.heute.nichtGelesen) return "nicht gelesen";
  const s = standardVon(r), k = (r.heute.herkunft || {}).key, gleich = s && JSON.stringify(s.wert) === JSON.stringify(r.heute.wert);
  if (r.heute.wert == null && r.art !== "schwelle") return s ? `In der App leer · Standard: ${s.text}` : r.empfohlen ? `In der App leer · Startwert: ${r.empfohlen.text}` : "In der App leer";
  if (k === "leitung") return s && !gleich ? `Von der Leitung · Standard: ${s.text}` : "Von der Leitung";
  if (gleich || STANDARD.test(k)) return "Standard";
  return [(r.heute.herkunft || {}).text, s ? `Standard: ${s.text}` : ""].filter(Boolean).join(" · ");
}

const ortName = (o) => { const [a, ...b] = o.split("."), k = b.join("."); return /^g\d$/.test(o) ? (GLIED[o.slice(1)] ? GLIED[o.slice(1)].name.replace(/^Ziel: /, "") : "") : a === "bed" ? BED_NAME[k] || "" : a === "prof" ? profilName(k) : ""; };
/** Sur quoi le réglage agit : les stations et conditions de la chaîne, par leur nom ; rien à nommer : "". */
export function wirktText(r) {
  if ((r.frist && r.frist.art === "schritt") || r.art === "vertretung" || r.art === "traeger" || r.art === "verteilung") return "";
  const l = [...new Set((r.wirktAuf || []).map(ortName).filter(Boolean))];
  return l.length ? `Wirkt auf: ${l.join(", ")}` : "";
}

export const ANSICHTEN = Object.freeze([["", "Alle"], ["leitung", "Von der Leitung"], ["leer", "In der App leer"], ["neu", "Geändert"]]);
/** Ce qui reste après la recherche et le filtre ; `neu` : les ids au brouillon. */
export function filtern(zeilen, { such = "", ansicht = "", thema = -1, neu = [] } = {}) {
  const w = such.trim().toLowerCase().split(/\s+/).filter(Boolean), da = new Set(neu);
  return zeilen.filter((z) => (thema < 0 || z.thema === thema) && (ansicht === "leitung" ? vonLeitung(z) : ansicht === "leer" ? istLeer(z) : ansicht === "neu" ? da.has(z.id) || (z.aufgabe && (da.has(`verteilung.${z.aufgabe}`) || da.has(`autonomie.${z.aufgabe}`))) : true)
    && (!w.length || w.every((x) => z.such.toLowerCase().includes(x))));
}
/** Une saisie allemande → nombre du réglage ; null : ce n'est pas un nombre admis. */
export function zahlLesen(r, text) {
  const t = String(text ?? "").trim(); if (!/^\d{1,3}(\.\d{3})+(,\d+)?$|^\d+([.,]\d+)?$/.test(t)) return null;
  const n = Number(/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(t) ? t.replace(/\./g, "").replace(",", ".") : t.replace(",", ".")), g = r.grenzen || {};
  return Number.isFinite(n) && (g.min == null || n >= g.min) && (g.max == null || n <= g.max) && (r.ganz === false || g.einheit === "prozent" || Number.isInteger(n)) ? n : null;
}
