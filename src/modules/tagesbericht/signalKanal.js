// ============================================================
//  ZWILLING · KANAL UND RUHEZEITEN EINES SIGNALS (M10-A14, 04.12, lot t6b ; clé netz:signal_kanal_1204).
//  Trou T6 du concept (§8 « Steuerung », ligne « Signal ») : le CANAL d'un type de signal — glocke (comme hier), digest
//  (« Sammelmeldung » : une Übersicht par personne et par jour, à partir de 7 h), still (aucune Glocke, une trace) — et les
//  HEURES CALMES (heures pleines de Berlin, von → bis, peut passer minuit) pendant lesquelles un geste qui SONNERAIT attend la fin
//  de la fenêtre. Seuils en jours et priorité : lot t6a, rien ici. Serveur : 20261204200800 (netz_motor_ausfuehren, clé AN).
//
//  CE FICHIER EST PUR : ni React, ni I/O, ni horloge. Ids et nombres, aucun nom de personne, aucune donnée de paie.
//   ① LA RÈGLE, en miroir EXACT du serveur (netz_signal_kanal_zeile / _von / _ruhe_ende / _form) — le banc de gleichlauf
//      (zwilling-signal-kanal-1204-gleich-pglite) la confronte au moteur réel, heure par heure, changements d'heure compris ;
//   ② LE REJEU : le réglage proposé REJOUÉ sur les 4 dernières semaines RÉELLES (netz_zwilling_verlauf, lecture seule) — chaque
//      geste du Netz qui a sonné (starten / weitergeben / erinnern, exécuté par le moteur, au moins un destinataire), au moment
//      où il a été exécuté : sous le réglage en vigueur (alt) et sous le proposé (neu) — Glocken tout de suite, Glocken
//      retenues jusqu'à la fin des heures calmes (étapes ouvertes plus tard), Hinweise de la Sammelmeldung, Hinweise muets.
//      RIEN N'EST ÉCRIT, RIEN N'EST APPELÉ. Seul « Übernehmen » écrit (versionné, annulable).
//  DÉCISIONS M10 (04.12, pts 20–23) : une escalade vers la Leitung / la GF (erinnern, palier ≥ 3) sonne toujours (glocke) ;
//  l'heure de la Sammelmeldung (« * », 7 h par défaut) et les jours calmes (« * », samedi / dimanche, éteints par défaut) se règlent.
//  LES PLAFONDS NE BOUGENT PAS (3 Glocken par personne et par jour, 10 par passage) : un Hinweis en digest ou muet prend sa
//  place comme une Glocke — jamais plus de signalements qu'hier.
// ============================================================
import { berlinMitternacht, tagPlus } from "../../lib/zwilling/reglerSimulation.js"; import { nurAnsehen } from "../../lib/planspielRecht1223.js";

const txt = (v) => (v == null ? "" : String(v).trim());
const istObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
const liste = (x) => (Array.isArray(x) ? x.filter(istObj) : []);
const ms = (x) => { const t = typeof x === "string" || typeof x === "number" ? Date.parse(x) : NaN; return Number.isFinite(t) ? t : null; };
const TAG = /^\d{4}-\d{2}-\d{2}$/;
const H = 3_600_000;

export const KANAL_ALLE = "*";
export const KANAELE = Object.freeze(["standard", "glocke", "digest", "still"]);
export const RUHEN = Object.freeze(["standard", "keine", "fenster"]);
export const KANAL_MAX_GESTEN = 5000;
/** Un type de signal réglable (le serveur juge pareil : 22023 sinon) — jamais un pseudonyme ni une uuid. */
export const KANAL_SIGNAL = /^[a-z]+:[A-Za-z0-9_:#./-]{1,120}$/;
const PSEUDO = /pt_[0-9a-f]{12}|[0-9A-Fa-f]{8}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{12}/;
const SONNT = new Set(["starten", "weitergeben", "erinnern"]);

export const KANAL_TEXT = Object.freeze({
  titel: "Kanal und Ruhezeiten",
  was: "Wie das Netz meldet, was es selbst getan hat: sofort als Glocke, gesammelt in einer Übersicht am Morgen, oder still. In den Ruhezeiten wartet eine Glocke bis zum Ende der Ruhezeit. Die Grenzen (Glocken je Person und Tag, je Lauf) bleiben, wie sie sind.",
  nicht_gelesen: "Die letzten vier Wochen konnten nicht gelesen werden — keine Simulation möglich.",
  kanaele_nicht_gelesen: "Kanal und Ruhezeiten konnten nicht gelesen werden — keine Simulation möglich.",
  typ: "Ein Signaltyp ohne Kennung (z. B. glocke:krank_gemeldet) oder „alle Signale“.",
  ungueltig: "Kanal (Glocke, Sammelmeldung oder still) und Ruhezeit (keine oder von–bis in vollen Stunden, verschieden).",
  standard_alle: "„Wie alle Signale“ gibt es nur für einen einzelnen Signaltyp.",
  gleich: "Das gilt schon.",
  digest_nicht_bereit: "Sammelmeldung nicht bereit: der Zustell-Lauf läuft nicht (seit mehr als 2 Stunden kein Takt). Das Netz läutet bis dahin wie bisher.",
  kein_signal: "Das Netz hat bei diesem Signal in den letzten vier Wochen nichts von selbst gemeldet — nichts nachzuspielen.",
  simuliert: "Simuliert: vier Wochen nachgespielt — nichts gespeichert. Prüf den Unterschied, dann „Übernehmen“ oder „Verwerfen“.",
  verworfen: "Verworfen — nichts gespeichert.",
  uebernommen: "Übernommen — neue Version",
  zurueck: "Zurückgesetzt — neue Version",
  grund_fehlt: "Der Grund ist zu lang (höchstens 300 Zeichen).",
  kein_recht: "Nur die Geschäftsführung ändert Kanal und Ruhezeiten.",
  aus: "Kanal und Ruhezeiten sind ausgeschaltet.",
  konflikt: "Kanal oder Ruhezeit wurden inzwischen geändert — neu geladen. Bitte erneut simulieren.",
  nicht_gespeichert: "Nicht gespeichert — bitte erneut versuchen.",
  annahme: "Nachgespielt mit den echten Zeitpunkten, zu denen das Netz gemeldet hat. Nur was das Netz selbst tut: das „Ja“ der Leitung läutet immer sofort; Erinnerungen an die Leitung oder die Geschäftsführung läuten immer (nie gesammelt, nie still). Lohn und Geld: das Netz schlägt nur vor (höchstens Stufe 1) — dort wirkt der Kanal nie.",
  grenzen: "Grenzen unverändert: höchstens {e} Glocken je Person und Tag, {l} je Lauf — eine Sammelmeldung oder ein stiller Hinweis zählt wie eine Glocke.",
  gekappt: "Mehr Meldungen als gezählt — die Zahlen sind eine Untergrenze.",
});

export const KANAL_WORT = Object.freeze({ standard: "wie alle Signale", glocke: "Glocke sofort", digest: "Sammelmeldung (Übersicht ab 7 Uhr)", still: "still (keine Glocke)" });
const h2 = (n) => `${String(n).padStart(2, "0")}:00`;
/** Une ligne de réglage en mots : « Glocke sofort · Ruhezeit 22:00–06:00 ». */
export function kanalWorte(z) {
  if (!istObj(z)) return "";
  const k = KANAL_WORT[z.kanal] || txt(z.kanal);
  const r = z.ruhe === "fenster" ? `Ruhezeit ${h2(z.ruhe_von)}–${h2(z.ruhe_bis)}` : z.ruhe === "keine" ? "keine Ruhezeit" : "Ruhezeit wie alle Signale";
  const extra = Number.isInteger(z.digest_stunde) ? ` · Sammelmeldung ${h2(z.digest_stunde)}${z.wochenende === true ? " · Wochenende ruhig" : ""}` : "";
  return `${k} · ${r}${extra}`;
}

// ---- ① la règle (miroir du serveur) -------------------------------------------------------------
let fmt = null;
function berlin(t) {   // { tag, stunde, off } — heure de Berlin d'un instant (ms) et décalage en heures
  fmt = fmt || new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  const p = {}; for (const x of fmt.formatToParts(new Date(t))) p[x.type] = x.value;
  const lokal = Date.UTC(Number(p.year), Number(p.month) - 1, Number(p.day), Number(p.hour) % 24, Number(p.minute));
  const tag = `${p.year}-${p.month}-${p.day}`;
  const wt = new Date(Date.UTC(Number(p.year), Number(p.month) - 1, Number(p.day))).getUTCDay();   // 0 = dimanche
  return { tag, stunde: Number(p.hour) % 24, isodow: wt === 0 ? 7 : wt, off: Math.round((lokal - Math.floor(t / 60_000) * 60_000) / H) };
}
/** L'instant de « tag, heure pleine » à Berlin, comme PostgreSQL (`timestamp at time zone 'Europe/Berlin'`) : heure qui n'existe
 *  pas (passage à l'heure d'été) ou qui existe deux fois (retour) → le décalage de l'heure d'hiver (+1). */
export function berlinStunde(tag, stunde) {
  const [y, m, d] = tag.split("-").map(Number);
  const u = Date.UTC(y, m - 1, d, stunde);
  const winter = u - H; const sommer = u - 2 * H;
  if (berlin(winter).off === 1) return winter;
  if (berlin(sommer).off === 2) return sommer;
  return winter;
}
/** netz_signal_kanal_ruhe_ende : la fin de la fenêtre si `jetzt` (ms) est dedans, sinon null. */
export function ruheEnde(von, bis, jetzt) {
  if (!Number.isInteger(von) || !Number.isInteger(bis) || von === bis || von < 0 || von > 23 || bis < 0 || bis > 23 || !Number.isFinite(jetzt)) return null;
  const b = berlin(jetzt); const h = b.stunde;
  let ende = null;
  if (von < bis) { if (h >= von && h < bis) ende = berlinStunde(b.tag, bis); }
  else if (h >= von) ende = berlinStunde(tagPlus(b.tag, 1), bis);
  else if (h < bis) ende = berlinStunde(b.tag, bis);
  if (ende === null || ende <= jetzt) return null;   // jamais une fin dans le passé (changement d'heure) : alors, sonner
  return ende;
}
/** netz_signal_kanal_ruhe_bis : samedi / dimanche de Berlin si « wochenende » (→ lundi 0 h), sinon la fenêtre ; null hors du calme. */
export function ruheBis(v, jetzt) {
  if (!istObj(v) || !Number.isFinite(jetzt)) return null;
  if (v.wochenende === true) { const b = berlin(jetzt); if (b.isodow >= 6) return berlinStunde(tagPlus(b.tag, 8 - b.isodow), 0); }
  return ruheEnde(v.ruhe_von, v.ruhe_bis, jetzt);
}
/** netz_signal_kanal_zeile : la ligne telle qu'écrite (réponse de lecture : `kanaele`), ou son défaut. */
export function kanalZeile(kanaele, signal) {
  const z = liste(kanaele).find((x) => x.signal === signal);
  if (z) return { kanal: z.kanal, ruhe: z.ruhe, ruhe_von: z.ruhe_von ?? null, ruhe_bis: z.ruhe_bis ?? null, digest_stunde: z.digest_stunde ?? null,
    wochenende: z.wochenende ?? null, version: Number.isInteger(z.version) ? z.version : 0 };
  return signal === KANAL_ALLE ? { kanal: "glocke", ruhe: "keine", ruhe_von: null, ruhe_bis: null, digest_stunde: 7, wochenende: false, version: 0 }
    : { kanal: "standard", ruhe: "standard", ruhe_von: null, ruhe_bis: null, digest_stunde: null, wochenende: null, version: 0 };
}
/** netz_signal_kanal_von : ce qui VAUT pour un geste de ce signal — { kanal (jamais standard), ruhe_von, ruhe_bis, wochenende }. */
export function kanalVon(kanaele, signal, { digestBereit = false } = {}) {
  const s = kanalZeile(kanaele, KANAL_ALLE);
  const z = signal == null || signal === KANAL_ALLE ? null : kanalZeile(kanaele, signal);
  let kanal = (z && z.kanal !== "standard" ? z.kanal : null) || s.kanal || "glocke";
  let von = null; let bis = null; let we = false;
  if (z && z.ruhe === "fenster") { von = z.ruhe_von; bis = z.ruhe_bis; }
  else if (z && z.ruhe === "keine") { /* aucune fenêtre */ }
  else { if (s.ruhe === "fenster") { von = s.ruhe_von; bis = s.ruhe_bis; } we = s.wochenende === true; }
  if (kanal === "digest" && !digestBereit) kanal = "glocke";   // dans le doute, sonner
  return { kanal, ruhe_von: von, ruhe_bis: bis, wochenende: we };
}
/** Le sort d'UN geste qui sonne, exécuté par le Netz seul à `jetzt` : { kanal, bis } (bis = fin du calme, sinon null).
 *  `geste` = { aktion, palier } : une escalade vers la Leitung / la GF (erinnern, palier ≥ 3) sonne toujours. */
export function kanalGeste(kanaele, signal, jetzt, { digestBereit = false, geste = null } = {}) {
  const v = kanalVon(kanaele, signal, { digestBereit });
  const eskalation = istObj(geste) && geste.aktion === "erinnern" && (Number.isInteger(geste.palier) ? geste.palier : 1) >= 3;
  const kanal = eskalation ? "glocke" : v.kanal;
  if (kanal !== "glocke") return { kanal, bis: null };
  return { kanal: "glocke", bis: ruheBis(v, jetzt) };
}
/** netz_signal_kanal_form : la forme FERMÉE { kanal, ruhe, ruhe_von, ruhe_bis } ou { fehler }. */
export function kanalForm(signal, e) {
  if (!istObj(e) || typeof e.kanal !== "string" || !KANAELE.includes(e.kanal)) return { fehler: KANAL_TEXT.ungueltig };
  if (signal === KANAL_ALLE && e.kanal === "standard") return { fehler: KANAL_TEXT.standard_alle };
  if (typeof e.ruhe !== "string" || !RUHEN.includes(e.ruhe)) return { fehler: KANAL_TEXT.ungueltig };
  if (signal === KANAL_ALLE && e.ruhe === "standard") return { fehler: KANAL_TEXT.standard_alle };
  if (e.ruhe === "fenster") {
    const ok = (x) => Number.isInteger(x) && x >= 0 && x <= 23;
    if (!ok(e.ruhe_von) || !ok(e.ruhe_bis) || e.ruhe_von === e.ruhe_bis) return { fehler: KANAL_TEXT.ungueltig };
  } else if (e.ruhe_von != null || e.ruhe_bis != null) return { fehler: KANAL_TEXT.ungueltig };
  const fenster = e.ruhe === "fenster" ? { ruhe_von: e.ruhe_von, ruhe_bis: e.ruhe_bis } : { ruhe_von: null, ruhe_bis: null };
  if (signal === KANAL_ALLE) {
    const ds = e.digest_stunde == null ? 7 : e.digest_stunde;
    if (!Number.isInteger(ds) || ds < 0 || ds > 23) return { fehler: KANAL_TEXT.ungueltig };
    const we = e.wochenende == null ? false : e.wochenende;
    if (typeof we !== "boolean") return { fehler: KANAL_TEXT.ungueltig };
    return { kanal: e.kanal, ruhe: e.ruhe, ...fenster, digest_stunde: ds, wochenende: we };
  }
  if (e.digest_stunde != null || e.wochenende != null) return { fehler: KANAL_TEXT.ungueltig };
  return { kanal: e.kanal, ruhe: e.ruhe, ...fenster, digest_stunde: null, wochenende: null };
}
const signalOk = (s) => s === KANAL_ALLE || (KANAL_SIGNAL.test(s) && !PSEUDO.test(s));

// ---- ② le changement et le rejeu ------------------------------------------------------------------
/** Les signaux réglables (« * » d'abord) : ceux des gestes du Netz qui ont sonné dans la fenêtre, et ceux déjà réglés. */
export function kanalSignale(verlauf, kanaele = []) {
  const s = new Set();
  for (const a of liste(verlauf && verlauf.aktionen)) {
    const q = txt(a.signal);
    if (SONNT.has(a.aktion) && a.durch_motor === true && q && signalOk(q)) s.add(q);
  }
  for (const z of liste(kanaele)) if (z.signal !== KANAL_ALLE && signalOk(txt(z.signal))) s.add(txt(z.signal));
  return [KANAL_ALLE, ...[...s].sort()];
}

/**
 * Le changement demandé ({ art: "signal_kanal", signal, kanal, ruhe, ruhe_von, ruhe_bis }) contre la réponse de
 * netz_signal_kanal_lesen. → { art, signal, neu, alt, stand } | { fehler, … }
 */
export function kanalAenderung(entwurf, antwort) {
  const e = istObj(entwurf) ? entwurf : null;
  if (!e || e.art !== "signal_kanal") return { fehler: KANAL_TEXT.ungueltig };
  if (!istObj(antwort) || !Array.isArray(antwort.kanaele)) return { fehler: KANAL_TEXT.kanaele_nicht_gelesen, nichtGelesen: true };
  const signal = txt(e.signal);
  if (!signalOk(signal)) return { fehler: KANAL_TEXT.typ, typ: true };
  const neu = kanalForm(signal, e);
  if (neu.fehler) return neu;
  const z = kanalZeile(antwort.kanaele, signal);
  const alt = { kanal: z.kanal, ruhe: z.ruhe, ruhe_von: z.ruhe_von, ruhe_bis: z.ruhe_bis, digest_stunde: z.digest_stunde, wochenende: z.wochenende };
  if (Object.keys(alt).every((k) => alt[k] === neu[k])) return { fehler: KANAL_TEXT.gleich, gleich: true };
  const bereit = istObj(antwort.digest) && antwort.digest.bereit === true;
  const wird = neu.kanal !== "standard" ? neu.kanal : kanalZeile(antwort.kanaele, KANAL_ALLE).kanal;
  if (wird === "digest" && !bereit) return { fehler: KANAL_TEXT.digest_nicht_bereit, nichtBereit: true };
  return { art: "signal_kanal", signal, neu, alt, stand: z.version };
}
/** Les lignes `kanaele` avec le changement posé (pour rejouer « neu »). */
export function kanaeleMit(kanaele, a) {
  const rest = liste(kanaele).filter((z) => z.signal !== a.signal);
  return [...rest, { signal: a.signal, ...a.neu, version: 0 }];
}

const median = (xs) => { if (!xs.length) return null; const s = [...xs].sort((x, y) => x - y); const m = Math.floor(s.length / 2); return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const rund1 = (x) => (x === null ? null : Math.round(x * 10) / 10);

/**
 * LE REJEU sur les 4 semaines du verlauf. `antwort` = netz_signal_kanal_lesen (kanaele, digest.bereit).
 * → { von, stichtag, signal, gesten, alt, neu, verschoben, hinweise, ergebnis, … } | { fehler }. Pur ; aucun appel.
 */
export function kanalVergleich(verlauf, a, antwort) {
  if (!istObj(verlauf) || !TAG.test(txt(verlauf.stichtag))) return { fehler: KANAL_TEXT.nicht_gelesen, nichtGelesen: true };
  if (!a || a.fehler) return { fehler: (a && a.fehler) || KANAL_TEXT.ungueltig };
  if (!istObj(antwort) || !Array.isArray(antwort.kanaele)) return { fehler: KANAL_TEXT.kanaele_nicht_gelesen, nichtGelesen: true };
  const stichtag = verlauf.stichtag;
  const von = TAG.test(txt(verlauf.von)) ? verlauf.von : tagPlus(stichtag, -28);
  const vonMs = berlinMitternacht(von); const endeMs = berlinMitternacht(tagPlus(stichtag, 1));
  const bereit = istObj(antwort.digest) && antwort.digest.bereit === true;
  const kAlt = antwort.kanaele; const kNeu = kanaeleMit(antwort.kanaele, a);
  // les gestes du Netz qui ont sonné : ceux dont le réglage change (un type : ce type ; « * » : tous ceux qui le suivent)
  const betroffen = (sig) => (a.signal === KANAL_ALLE ? true : sig === a.signal);
  const alle = liste(verlauf.aktionen).filter((x) => SONNT.has(x.aktion) && x.durch_motor === true && x.zustand === "ausgefuehrt"
    && Number(x.empfaenger_n) > 0 && betroffen(txt(x.signal) || null) && (ms(x.erledigt_am) ?? -Infinity) >= vonMs && (ms(x.erledigt_am) ?? Infinity) < endeMs)
    .sort((x, y) => ms(x.erledigt_am) - ms(y.erledigt_am) || txt(x.id).localeCompare(txt(y.id)));
  if (!alle.length) return { fehler: KANAL_TEXT.kein_signal, nichtVerfuegbar: true };
  const gekappt = alle.length > KANAL_MAX_GESTEN;
  const gs = alle.slice(0, KANAL_MAX_GESTEN);
  const leer = () => ({ sofort: 0, verschoben: 0, digest: 0, still: 0, schritteSpaeter: 0, verz: [] });
  const seite = { alt: leer(), neu: leer() };
  let geaendert = 0;
  for (const g of gs) {
    const t = ms(g.erledigt_am); const n = Number(g.empfaenger_n); const sig = txt(g.signal) || null;
    const geste = { aktion: g.aktion, palier: g.palier };
    const r = { alt: kanalGeste(kAlt, sig, t, { digestBereit: bereit, geste }), neu: kanalGeste(kNeu, sig, t, { digestBereit: bereit, geste }) };
    if (r.alt.kanal !== r.neu.kanal || r.alt.bis !== r.neu.bis) geaendert += 1;
    for (const k of ["alt", "neu"]) {
      const x = r[k]; const s = seite[k];
      if (x.kanal === "digest") s.digest += n;
      else if (x.kanal === "still") s.still += n;
      else if (x.bis !== null) { s.verschoben += n; s.verz.push((x.bis - t) / H); if (g.aktion !== "erinnern") s.schritteSpaeter += 1; }
      else s.sofort += n;
    }
  }
  const zahlen = (s) => ({ sofort: s.sofort, verschoben: s.verschoben, digest: s.digest, still: s.still, schritte_spaeter: s.schritteSpaeter, verschoben_median_h: rund1(median(s.verz)) });
  const alt = zahlen(seite.alt); const neu = zahlen(seite.neu);
  const w = istObj(antwort.grenzen) ? antwort.grenzen : {};
  const grenzen = { max_glocken_pro_empfaenger_tag: Number.isInteger(w.max_glocken_pro_empfaenger_tag) ? w.max_glocken_pro_empfaenger_tag : 3,
    max_glocken_pro_lauf: Number.isInteger(w.max_glocken_pro_lauf) ? w.max_glocken_pro_lauf : 10 };
  const hinweise = [];
  if (gekappt) hinweise.push(KANAL_TEXT.gekappt);
  const ergebnis = { von, stichtag, art: "signal_kanal", signal: a.signal, alt: a.alt, neu: a.neu, gesten: gs.length, geaendert,
    glocken_sofort_alt: alt.sofort, glocken_sofort_neu: neu.sofort, verschoben_alt: alt.verschoben, verschoben_neu: neu.verschoben,
    digest_alt: alt.digest, digest_neu: neu.digest, still_alt: alt.still, still_neu: neu.still, schritte_spaeter_neu: neu.schritte_spaeter };
  return { von, stichtag, signal: a.signal, aenderung: a, gesten: gs.length, geaendert, alt, neu, grenzen, gekappt, hinweise, ergebnis };
}

// ---- en mots (l'écran) ----
const vz = (d) => (d > 0 ? `+${d}` : d < 0 ? `${d}` : "±0");
const signalWort = (s) => (s === KANAL_ALLE ? "alle Signale" : s);
/** Ce que change le brouillon, en une ligne. */
export function kanalText(a) {
  if (!a || a.fehler) return "";
  return `${signalWort(a.signal)}: ${kanalWorte(a.alt)} → ${kanalWorte(a.neu)}`;
}
/** Les lignes de la différence : [{ key, text }]. */
export function kanalZeilen(r) {
  if (!r || r.fehler) return [];
  const z = [];
  const zeile = (key, wort, x, y) => z.push({ key, text: `${wort}: ${x} → ${y} (${vz(y - x)})` });
  z.push({ key: "gesten", text: `Meldungen des Netzes in vier Wochen: ${r.gesten} (davon anders gemeldet: ${r.geaendert})` });
  zeile("sofort", "Glocken sofort", r.alt.sofort, r.neu.sofort);
  zeile("verschoben", "Glocken nach der Ruhezeit", r.alt.verschoben, r.neu.verschoben);
  if (r.neu.verschoben_median_h !== null) z.push({ key: "spaeter", text: `Wartezeit bis zur Glocke (Median): ${String(r.neu.verschoben_median_h).replace(".", ",")} h — davon Schritte später geöffnet: ${r.neu.schritte_spaeter}` });
  zeile("digest", "In der Sammelmeldung", r.alt.digest, r.neu.digest);
  zeile("still", "Still (keine Glocke)", r.alt.still, r.neu.still);
  return z;
}
/** La réponse d'erreur d'un dépôt ({ fehler, code }) en mots ; { text, gesperrt, neuLaden }. PT409 arrive en 40001 (fehlerAus). */
export function kanalFehler(r) {
  const code = txt(r && r.code); const f = txt(r && r.fehler);
  if (code === "42501") return { text: nurAnsehen(KANAL_TEXT.kein_recht), gesperrt: true, neuLaden: false };
  if (code === "PT409" || code === "40001") return { text: KANAL_TEXT.konflikt, gesperrt: false, neuLaden: true };
  if (code === "55000" && (r.simulation === true || /Simulation/.test(f))) return { text: "Ohne aktuelle Simulation keine Übernahme — bitte erneut „Simulieren“.", gesperrt: false, neuLaden: false };
  if (code === "55000" && (r.nichtBereit === true || /Sammelmeldung/.test(f))) return { text: KANAL_TEXT.digest_nicht_bereit, gesperrt: false, neuLaden: true };
  if (code === "55000") return { text: KANAL_TEXT.aus, gesperrt: true, neuLaden: false };
  if (code === "22023") return { text: f || KANAL_TEXT.ungueltig, gesperrt: false, neuLaden: false };
  return { text: f || KANAL_TEXT.nicht_gespeichert, gesperrt: false, neuLaden: false };
}
const VERSION_ART = Object.freeze({ anwenden: "Übernommen", zurueck: "Zurückgesetzt" });
/** L'historique (netz_signal_kanal_lesen().liste) en mots ; « Zurücksetzen » sur chaque version encore en vigueur.
 *  `wort` (porte visuelle t6b) : le libellé du signal à l'écran ; défaut = hier. */
export function kanalVersionZeilen(antwort, wort = signalWort) {
  const r = istObj(antwort) ? antwort : {};
  return liste(r.liste).map((v) => ({ version: v.version, art: VERSION_ART[v.art] || txt(v.art), zurueckAuf: v.zurueck_auf ?? null,
    text: `${wort(txt(v.signal))}: ${kanalWorte(v.alt)} → ${kanalWorte(v.neu)}`, grund: txt(v.grund), am: txt(v.geaendert_am),
    von: v.von_ich ? "ich" : "Leitung", kannZurueck: v.gilt === true }));
}
