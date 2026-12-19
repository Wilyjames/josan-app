// ============================================================
//  V2 · AUSFÜHRUNG · nachweis.js (compte 2, C2-NIVEAU4, 19.12.2026) — LA PREUVE SUPPLÉMENTAIRE DU TABLEAU 14.7, ligne par ligne.
//  AJOUT SEULEMENT : wirkung.js (quatre états, tableau 12/10/9/6/4, échange R57, covoiturage R58) reste tel quel et n'est pas
//  ré-exporté ici ; index.js n'est pas touché. Clé concept:v2_niveau4_1219 (AUS) ; fiche docs/schalter/concept-v2-niveau4-1219.md.
//  Ce qui manquait au moteur aktiviert :
//   · relance du planning   → dernière relance datée (Europe/Berlin), réponse reçue ou attendue, prochaine échéance ; une
//                             relance de plus ne résout AUCUN dossier ;
//   · constat et justificatif → identité, version, validation, Schichten réellement couvertes ; une pièce reçue peut
//                             rester à corriger ;
//   · justificatif carburant → autorisation HUMAINE du transfert, réponse du module, rapprochement ; aucun envoi depuis
//                             une simulation (Lexoffice jamais automatique, migration 20261214160200) ;
//   · surveillance par domaine → dernières exécutions, gestes retenus, délais, erreurs, reprises, corrections humaines ;
//                             une suspension bloque les NOUVEAUX départs, garde les actes transmis et leur rapprochement ;
//                             une même variante peut mêler geste admissible, geste sous accord et geste interdit seul.
//  Valeurs par défaut (sources) :
//   · délai de réponse à une relance : 24 Std. (signalPlan.js « bestaetigung_erinnerung » : « Einmal, 24 Std. nach dem
//     Senden ohne Antwort ») ;
//   · Lohn : jamais (autonomie/zulaessigkeit.js LOHN_SATZ) ; Lexoffice : humain à tout niveau (20261214160200) ;
//     Projekte : manuel (ordre du Chef du 18.12).
//  PUR : aucun import de l'app, aucune lecture, aucune écriture, aucune exécution.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";   // I163e : fix:datum_anzeige_1219 — moteur : ni zeit/ ni ansicht/ (règle 16.1 n° 5), l'année vient du même Intl que zeit/anzeigeDatum.js

export const NIVEAU4_SCHALTER = "concept:v2_niveau4_1219";
export const ANTWORT_FRIST_STD = 24;
const STD = 3600000;
const txt = (v) => (v == null ? "" : String(v)).trim();
const ms = (iso) => { const t = Date.parse(iso || ""); return Number.isFinite(t) ? t : null; };

const TAG = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
/** « Mo 14.12., 18:00 » en heure de Berlin, explicitement ; illisible → null. */
export function berlinText(iso) {
  const t = ms(iso);
  if (t == null) return null;
  const an = schalterAn("fix:datum_anzeige_1219") === true;   // I163e : AN → « Mo 14.12.2026, 18:00 »
  const f = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", weekday: "short", day: "2-digit", month: "2-digit", ...(an ? { year: "numeric" } : {}), hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  const p = Object.fromEntries(f.formatToParts(new Date(t)).map((x) => [x.type, x.value]));
  const wd = new Intl.DateTimeFormat("en-US", { timeZone: "Europe/Berlin", weekday: "short" }).format(new Date(t));
  const i = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(wd);
  return an ? `${TAG[i]} ${p.day}.${p.month}.${p.year}, ${p.hour}:${p.minute}` : `${TAG[i]} ${p.day}.${p.month}., ${p.hour}:${p.minute}`;
}

/**
 * RELANCE DU PLANNING (14.7, ligne 1).
 * { relancen: [{ zeit }], antwort: { zeit } | null, zustand: "offen"|"geloest"|null (relu dans le module), fristStd?, jetzt }
 * → { stand, versuche, letzte, letzteText, antwort, naechsteFrist, naechsteFristText, geloest, text }
 */
export function relanceStand({ relancen = [], antwort = null, zustand = null, fristStd = ANTWORT_FRIST_STD, jetzt = null } = {}) {
  const zeiten = (Array.isArray(relancen) ? relancen : []).map((r) => ms(r && r.zeit)).filter((t) => t != null).sort((a, b) => a - b);
  const versuche = zeiten.length;
  const frist = Number.isFinite(fristStd) && fristStd > 0 ? fristStd : ANTWORT_FRIST_STD;
  if (!versuche) return { stand: "keine_relance", versuche: 0, letzte: null, letzteText: null, antwort: "keine", naechsteFrist: null, naechsteFristText: null, geloest: false, text: "Keine Erinnerung gesendet." };
  const letzte = new Date(zeiten[versuche - 1]).toISOString();
  const antwortZeit = antwort && ms(antwort.zeit) != null && ms(antwort.zeit) >= zeiten[0] ? new Date(ms(antwort.zeit)).toISOString() : null;
  const naechste = new Date(zeiten[versuche - 1] + frist * STD).toISOString();
  const z = zustand === "geloest" || zustand === "offen" ? zustand : null;
  const geloest = z === "geloest";   // seule la relecture du module résout ; jamais le nombre de relances
  let stand, antwortTxt;
  if (antwortZeit) { stand = geloest ? "geloest" : "antwort_erhalten"; antwortTxt = "erhalten"; }
  else if (ms(jetzt) != null && ms(jetzt) > ms(naechste)) { stand = "ueberfaellig"; antwortTxt = "überfällig"; }
  else { stand = "antwort_erwartet"; antwortTxt = "erwartet"; }
  if (geloest && !antwortZeit) stand = "geloest";
  const teile = [`Letzte Erinnerung ${berlinText(letzte)}`, `${versuche} ${versuche === 1 ? "Versuch" : "Versuche"}`];
  teile.push(antwortZeit ? `Antwort erhalten ${berlinText(antwortZeit)}` : stand === "ueberfaellig" ? `Antwort überfällig seit ${berlinText(naechste)}` : `Antwort erwartet bis ${berlinText(naechste)}`);
  teile.push(z == null ? "Stand nicht gelesen" : geloest ? "Fall gelöst" : "Fall offen");
  return { stand, versuche, letzte, letzteText: berlinText(letzte), antwort: antwortTxt, naechsteFrist: geloest || antwortZeit ? null : naechste, naechsteFristText: geloest || antwortZeit ? null : berlinText(naechste), geloest, zustand: z ?? "nicht gelesen", text: teile.join(" · ") };
}

/**
 * CONSTAT ET JUSTIFICATIF (14.7, ligne 4).
 * { dokument: { id, version, validiert: bool|null, korrektur?: string } | null, schichtenGemeldet: [id], schichtenAbgedeckt: [id] | null }
 * → { stand, dokument, version, fehlend, text }
 */
export function belegStand({ dokument = null, schichtenGemeldet = [], schichtenAbgedeckt = null } = {}) {
  const d = dokument && typeof dokument === "object" ? dokument : null;
  if (!d || !txt(d.id)) return { stand: "nicht_eingegangen", dokument: null, version: null, fehlend: null, text: "Kein Beleg eingegangen." };
  const kopf = `Beleg ${txt(d.id)}${d.version != null ? ` · Version ${txt(d.version)}` : " · Version nicht gelesen"}`;
  if (txt(d.korrektur)) return { stand: "zu_korrigieren", dokument: txt(d.id), version: d.version ?? null, fehlend: null, text: `${kopf} · eingegangen, zu korrigieren: ${txt(d.korrektur)}` };
  if (d.validiert !== true) return { stand: d.validiert === false ? "zu_korrigieren" : "eingegangen", dokument: txt(d.id), version: d.version ?? null, fehlend: null, text: `${kopf} · ${d.validiert === false ? "nicht freigegeben" : "eingegangen, noch nicht geprüft"}` };
  if (!Array.isArray(schichtenAbgedeckt)) return { stand: "validiert_deckung_nicht_gelesen", dokument: txt(d.id), version: d.version ?? null, fehlend: null, text: `${kopf} · freigegeben · abgedeckte Schichten: nicht gelesen` };
  const gemeldet = [...new Set((Array.isArray(schichtenGemeldet) ? schichtenGemeldet : []).map(txt).filter(Boolean))];
  const ab = new Set(schichtenAbgedeckt.map(txt));
  const fehlend = gemeldet.filter((s) => !ab.has(s));
  return fehlend.length
    ? { stand: "validiert_teilweise", dokument: txt(d.id), version: d.version ?? null, fehlend, text: `${kopf} · freigegeben · ${gemeldet.length - fehlend.length} von ${gemeldet.length} Schichten abgedeckt` }
    : { stand: "validiert", dokument: txt(d.id), version: d.version ?? null, fehlend: [], text: `${kopf} · freigegeben · alle ${gemeldet.length} Schichten abgedeckt` };
}

/**
 * JUSTIFICATIF CARBURANT → transfert (14.7, ligne 5). Lexoffice : jamais automatique.
 * { beleg: { id } | null, simulation: bool, freigabe: { wer, zeit } | null (humaine), modulAntwort: "ok"|"fehler"|null, abgleich: bool|null }
 * → { stand, senden: false (ce module n'envoie jamais), darfGesendetWerden, text }
 */
export function tankTransferStand({ beleg = null, simulation = false, freigabe = null, modulAntwort = null, abgleich = null } = {}) {
  if (!beleg || !txt(beleg.id)) return { stand: "kein_beleg", senden: false, darfGesendetWerden: false, text: "Kein Tankbeleg." };
  const k = `Tankbeleg ${txt(beleg.id)}`;
  if (simulation === true) return { stand: "simulation", senden: false, darfGesendetWerden: false, text: `${k} · Simulation: es wird nichts gesendet.` };
  const frei = freigabe && txt(freigabe.wer) && ms(freigabe.zeit) != null;
  if (!frei) return { stand: "zur_pruefung", senden: false, darfGesendetWerden: false, text: `${k} · bereit zur Prüfung: Freigabe nur von Hand.` };
  if (modulAntwort == null) return { stand: "freigegeben", senden: false, darfGesendetWerden: true, text: `${k} · von Hand freigegeben ${berlinText(freigabe.zeit)} · Antwort des Moduls nicht gelesen` };
  if (modulAntwort !== "ok") return { stand: "fehler", senden: false, darfGesendetWerden: true, text: `${k} · Übertragung fehlgeschlagen: erneut prüfen` };
  if (abgleich !== true) return { stand: "uebermittelt", senden: false, darfGesendetWerden: true, text: `${k} · übermittelt · Abgleich ${abgleich === false ? "stimmt nicht" : "nicht gelesen"}` };
  return { stand: "abgeglichen", senden: false, darfGesendetWerden: true, text: `${k} · übermittelt und abgeglichen` };
}

/** Classement d'un geste pour l'autonomie : « zulaessig » (peut partir seul), « nach_ja », « verboten_allein ». */
export function gesteKlasse(geste = {}) {
  const id = txt(geste.id), d = txt(geste.domaene);
  if (d === "lohn" || /(^|[:_])lohn([:_]|$)/i.test(id)) return { klasse: "verboten_allein", grund: "Lohn: immer Stufe 1, menschlich" };
  if (/lexoffice/i.test(id)) return { klasse: "verboten_allein", grund: "Lexoffice: immer erst prüfen und von Hand senden" };
  if (d === "projekte") return { klasse: "verboten_allein", grund: "Projekte: manuell, auf Wunsch des Chefs" };
  if (geste.braucheJa === true || geste.kunde === true || geste.unumkehrbar === true || geste.reservierung === true) return { klasse: "nach_ja", grund: "Erst nach Zustimmung" };
  return { klasse: "zulaessig", grund: "Darf allein laufen, Widerspruch möglich" };
}

/** Une même variante (14.7, fin) : chaque geste garde sa propre classe ; la variante n'hérite jamais de la plus permissive. */
export function varianteGesten(gesten = []) {
  const l = (Array.isArray(gesten) ? gesten : []).map((g) => ({ id: txt(g && g.id), ...gesteKlasse(g || {}) }));
  const z = (k) => l.filter((x) => x.klasse === k).length;
  return { gesten: l, zulaessig: z("zulaessig"), nachJa: z("nach_ja"), verbotenAllein: z("verboten_allein"), gemischt: new Set(l.map((x) => x.klasse)).size > 1 };
}

/**
 * Suspension d'un domaine (14.7, surveillance) : bloque les NOUVEAUX départs, garde les actes déjà transmis et leur rapprochement.
 * ops : [{ id, domaene, status: "neu"|"gesendet"|"bestaetigt"|"abgeglichen" }]
 */
export function suspension(ops = [], domaene) {
  const d = txt(domaene);
  const r = { blockiert: [], bewahrt: [], abgleichMoeglich: [], unberuehrt: [] };
  for (const o of Array.isArray(ops) ? ops : []) {
    if (!o || txt(o.domaene) !== d) { if (o) r.unberuehrt.push(txt(o.id)); continue; }
    if (o.status === "neu") r.blockiert.push(txt(o.id));
    else { r.bewahrt.push(txt(o.id)); if (o.status === "gesendet" || o.status === "bestaetigt") r.abgleichMoeglich.push(txt(o.id)); }
  }
  return { domaene: d, ...r, text: `${d}: ${r.blockiert.length} neue Starts gesperrt · ${r.bewahrt.length} übermittelte bleiben · ${r.abgleichMoeglich.length} weiter abgleichbar` };
}

const ART = Object.freeze(["ausfuehrung", "zurueckgehalten", "frist", "fehler", "wiederaufnahme", "korrektur"]);
/**
 * SURVEILLANCE PAR DOMAINE (14.7). ereignisse : [{ domaene, art (ART), zeit, id }] lus dans les traces, ou null (non lus).
 * → { [domaene]: { letzte: [{ id, zeit, zeitText }] (3 dernières exécutions), zurueckgehalten, fristen, fehler,
 *     wiederaufnahmen, korrekturen } } ; non lu → « nicht gelesen » partout, jamais 0.
 */
export function ueberwachungJeDomaene(ereignisse, domaenen = []) {
  const ds = (Array.isArray(domaenen) ? domaenen : []).map(txt).filter(Boolean);
  const leer = (wert) => ({ letzte: wert, zurueckgehalten: wert, fristen: wert, fehler: wert, wiederaufnahmen: wert, korrekturen: wert });
  if (!Array.isArray(ereignisse)) return Object.fromEntries(ds.map((d) => [d, leer("nicht gelesen")]));
  const out = Object.fromEntries(ds.map((d) => [d, { ...leer(0), letzte: [] }]));
  const feld = { zurueckgehalten: "zurueckgehalten", frist: "fristen", fehler: "fehler", wiederaufnahme: "wiederaufnahmen", korrektur: "korrekturen" };
  for (const e of ereignisse) {
    if (!e || !out[txt(e.domaene)] || !ART.includes(e.art)) continue;
    const o = out[txt(e.domaene)];
    if (e.art === "ausfuehrung") o.letzte.push({ id: txt(e.id), zeit: e.zeit ?? null, zeitText: berlinText(e.zeit) });
    else o[feld[e.art]] += 1;
  }
  for (const d of ds) out[d].letzte = out[d].letzte.sort((a, b) => (ms(b.zeit) ?? 0) - (ms(a.zeit) ?? 0)).slice(0, 3);
  return out;
}

/** L'entrée gardée par la clé : AUS → { aktiv: false } et rien d'autre n'est calculé. */
export function nachweisBild(karte, eingaben = {}) {
  let an = false;
  try { an = !!karte && typeof karte === "object" && karte[NIVEAU4_SCHALTER] === "an"; } catch { an = false; }
  if (!an) return { aktiv: false };
  const e = eingaben && typeof eingaben === "object" ? eingaben : {};
  return {
    aktiv: true,
    relance: e.relance ? relanceStand(e.relance) : null,
    beleg: e.beleg ? belegStand(e.beleg) : null,
    tank: e.tank ? tankTransferStand(e.tank) : null,
    ueberwachung: ueberwachungJeDomaene(e.ereignisse ?? null, e.domaenen ?? []),
    variante: e.variante ? varianteGesten(e.variante) : null,
  };
}
