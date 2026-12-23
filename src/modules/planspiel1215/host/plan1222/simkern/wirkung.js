// ============================================================
//  PLANSPIEL · PLAN 1222 · SIMKERN — LA PROPAGATION : maillons, conditions, profils, marques de la carte (PUR ; _vertrag.js).
//  Tout descend de la même liste de Schichten (avant / après) : la somme des maillons EST la différence, à la minute.
//  Les profils qui réagissent sont ceux du serveur (v2/propagation/ereignisse.js#SERVER_PROFILE = zwilling_ereignis_profile),
//  plus le LN-Management dès qu'une heure se perd avant le Nachweis (concept §6, Krankmeldung).
// ============================================================
import { DROLE_LABEL } from "../../../../../lib/roles.js";
import { stundenText } from "../../../../v2/kern/zeit.js";
import { SERVER_PROFILE, ereignisDef } from "../../../../v2/propagation/ereignisse.js";
import { GLIEDER, BEDINGUNGEN } from "../stunde/_vertrag.js";
import { liste } from "./lesen.js";

const h = (min) => Math.round((min / 60) * 100) / 100;
export const vorzeichen = (min) => (min > 0 ? `${stundenText(min)} weniger` : min < 0 ? `${stundenText(-min)} mehr` : "keine Änderung");

/** Les heures coupées par maillon : [0, m1 … m7]. Une Schicht retirée du plan perd ses heures au maillon 1. */
export function verlustJeGlied(schichten, weg = []) {
  const v = Array(8).fill(0);
  for (const s of schichten) if (s.minutenOffen) v[s.glied] += s.minutenOffen;
  for (const s of weg) v[1] += s.minuten;
  return v;
}
export function ketteBauen(vor, nach) {
  return GLIEDER.map((g) => { const m = nach[g.nr] - vor[g.nr]; return { nr: g.nr, key: g.key, label: g.label, profil: g.profil, minuten: m, stunden: h(m), text: vorzeichen(m) }; });
}

const RANG = { gut: 0, achtung: 1, rot: 2 };
const schlimmste = (l) => l.filter((x) => x != null).reduce((a, x) => (a == null || RANG[x] > RANG[a] ? x : a), null);
/** Les 8 conditions avant et après. `gelesen` : { [key]: bool } ; non lue = null, jamais « gut ». */
export function bedingungenBauen(vorher, danach, { gelesen, hinweis = {} }) {
  return BEDINGUNGEN.map((b) => {
    const vor = gelesen[b.key] ? schlimmste(vorher.map((s) => s.bed[b.key])) || "gut" : null;
    const nachRoh = schlimmste(danach.map((s) => s.bed[b.key]));
    const nach = gelesen[b.key] ? nachRoh || "gut" : nachRoh === "rot" ? "rot" : null;
    const alt = new Map(vorher.map((s) => [s.id, s]));
    const neu = danach.filter((s) => s.bed[b.key] === "rot" && !(alt.has(s.id) && alt.get(s.id).bed[b.key] === "rot"));
    const minuten = neu.reduce((n, s) => n + s.minutenOffen, 0);
    return { key: b.key, label: b.label, profil: b.profil, vorher: vor, danach: nach, neuRot: neu.length > 0, minuten, faelle: neu.length, ...(nach == null && hinweis[b.key] ? { hinweis: hinweis[b.key] } : {}),
      saetze: [...new Set(neu.flatMap((s) => s.gruende.filter((g) => g.bedingung === b.key).map((g) => `${s.baustelle}: ${g.text}.`)))] };
  });
}

const EREIGNIS_PROFILE = { krank: "krankmeldung", plan_aenderung: "planaenderung", auftrag_neu: "neuer_auftrag", baustelle_ende: "baustellenende", aufnahme: "aufnahme",
  nachweis_ab: "nachweis_ablauf", ln_abgelehnt: "ln_abgelehnt", unfall: "arbeitsunfall", panne: "panne", tuev_ab: "panne", ausfall: "ausfall" };
const DEF = { fuehrerschein_ab: "fahrer_fehlt", unterkunft_weg: "unterkunft_weg", material_fehlt: "material_fehlt" };
const reagieren = (e) => [...(SERVER_PROFILE[EREIGNIS_PROFILE[e.art]] || (ereignisDef(DEF[e.art]) || {}).reagieren || []), ...(e.profil ? [e.profil] : [])];
const GRUND = {
  chefin: "sieht die Störung sofort", einsatzleiter: "besetzt die Schicht neu", lohn: "bekommt die Meldung; der Lohn wird hier nicht gerechnet", fahrgemeinschaft: "prüft Fahrer und Mitfahrer",
  unterkunft: "prüft die Betten", lnb: "ohne Schicht kein Leistungsnachweis", projektmanager: "prüft Auftrag, Menge und Termin", fuhrpark: "prüft Fahrzeug und Fahrer", verwaltung: "prüft Akte und Nachweise",
  qm: "prüft Unterweisung und Qualität", material: "prüft Material und Rückgabe", sakra: "bekommt die Korrektur vor Ort", teamleiter: "hält die Aufgabe nach", kraftstoff: "prüft Tankbelege", statistiker: "sieht die Bilanz", master: "prüft die Konten",
};
const label = (p) => (p === "sakra" ? "Sakra vor Ort" : DROLE_LABEL[p] || p);

/** Les profils touchés, le plus d'heures d'abord. `minuten` : ce que CE profil voit bouger (son maillon, sa condition) ; null = pas mesurable en heures. */
export function profileBauen(ereignisse, kette, bedingungen) {
  const verlust = kette.reduce((n, g) => n + g.minuten, 0);
  const wer = new Map();
  const dazu = (p, rolle) => { if (!wer.has(p) || rolle === "verursacht") wer.set(p, rolle); };
  for (const e of ereignisse) for (const p of reagieren(e)) dazu(p, "betroffen");
  for (const g of kette) if (g.minuten > 0) dazu(g.profil, "verursacht");
  for (const b of bedingungen) if (b.neuRot) dazu(b.profil, "verursacht");
  if (kette.some((g) => g.nr < 6 && g.minuten > 0)) dazu("lnb", wer.get("lnb") || "betroffen");
  return [...wer].map(([key, rolle]) => {
    const glied = kette.filter((g) => g.profil === key), bed = bedingungen.filter((b) => b.profil === key);
    const eigen = glied.reduce((n, g) => n + g.minuten, 0) || bed.reduce((n, b) => n + b.minuten, 0);
    // la Bilanz et le LN reçoivent ce qui s'est perdu avant eux ; ce n'est pas ajouté, c'est la même heure vue plus loin
    const minuten = eigen || (["lnb", "projektmanager", "chefin"].includes(key) ? verlust : null);
    return { key, label: label(key), rolle, grund: `${label(key)}: ${GRUND[key] || "wird informiert"}.`, minuten: minuten || null, ziel: `prof.${key}` };
  }).sort((a, b) => Math.abs(b.minuten || 0) - Math.abs(a.minuten || 0) || (a.rolle === b.rolle ? 0 : a.rolle === "verursacht" ? -1 : 1) || a.label.localeCompare(b.label, "de"));
}

/** Les marques pour la carte : en mots, sans quantité inventée. */
export function markenBauen(kette, bedingungen, profile) {
  return [
    ...kette.filter((g) => g.minuten).map((g) => ({ an: `g${g.nr}`, zustand: g.minuten > 0 ? "rot" : "gut", text: g.text })),
    ...bedingungen.filter((b) => b.neuRot).map((b) => ({ an: `bed.${b.key}`, zustand: "rot", text: b.minuten ? `${stundenText(b.minuten)} hängen daran` : "neu gestört" })),
    ...liste(profile).filter((p) => p.key !== "sakra").map((p) => ({ an: `prof.${p.key}`, zustand: p.rolle === "verursacht" ? "rot" : "achtung", text: p.rolle === "verursacht" ? "muss handeln" : "ist betroffen" })),
  ];
}
