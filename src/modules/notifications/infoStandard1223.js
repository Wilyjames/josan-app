// ============================================================
//  23.12.2026 · A5-MITTEILUNGEN — UNE CLOCHE QUI SERT (planspiel-direkt-1223/INFO-STANDARD.md, ordre du Chef).
//  Une ligne dit quoi, depuis quand, jusqu'à quand et ce qui arrive si personne ne fait rien ; la carte ouverte répond aux sept questions.
//  Rien n'est inventé : la Schicht vient du plan lu par l'écran, le reste de la cloche elle-même. Ce qui n'est pas su se tait dans la ligne et
//  se dit dans la carte. L'ordre : passiert gerade, heute noch, diese Woche, später. Aucune cloche n'est retirée ni réécrite.
//  Clé `glocke:info_standard_1223`, éteinte : le panneau d'avant. Fiche : docs/schalter/glocke-info-standard-1223.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { weekEinsaetze } from "../../lib/woche.js";
import { berlinTag, berlinTagPlus, dayDate, isoDay, montagVonWeekTag } from "../../lib/dates.js";
import { DROLE_LABEL } from "../../lib/roles.js";
import { istOffen, prioNorm, vergleicheZuErledigen } from "./logic.js";

export const INFO_STANDARD_SCHALTER = "glocke:info_standard_1223";
export const infoStandardAn = () => { try { return schalterAn(INFO_STANDARD_SCHALTER) === true; } catch { return false; } };

const t = (v) => String(v ?? "").trim(), glatt = (v) => t(v).replace(/\s+/g, " ").toLowerCase();
const uhr = (d) => new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" }).format(d);
const TAGE = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];
/** « heute », « morgen », « gestern », sinon « Donnerstag, 24.12. » (l'année seulement si elle change). */
export function tagWort(tag, heute) {
  if (tag === heute) return "heute"; if (tag === berlinTagPlus(heute, 1)) return "morgen"; if (tag === berlinTagPlus(heute, -1)) return "gestern";
  const [j, m, d] = tag.split("-"), w = TAGE[new Date(`${tag}T12:00:00Z`).getUTCDay()];
  return `${w}, ${d}.${m}.${j === heute.slice(0, 4) ? "" : j}`;
}
export const zeitpunkt = (iso, heute) => { const d = new Date(iso); return isNaN(d) ? "" : `${tagWort(berlinTag(d), heute)}, ${uhr(d)} Uhr`; };

/** Le plan d'une semaine, lu une fois pour toutes les cloches du même affichage (deux secondes, puis relu). */
const MERK = new WeakMap();
function einsaetze(w) {
  const m = MERK.get(w), jetzt = Date.now(); if (m && jetzt - m.am < 2000) return m.liste;
  const liste = weekEinsaetze(w); MERK.set(w, { am: jetzt, liste }); return liste;
}
/** Le jour dont parle la cloche : son ziel (semaine + jour), sinon la date écrite dans les cloches qui ne portent que du texte. */
function tagVon(n, weeks) {
  const z = n.ziel || {}, d = z.tag, montag = z.weekTag && (((weeks || []).find((x) => x && x.tag === z.weekTag) || {}).monday || montagVonWeekTag(z.weekTag));
  if (montag && d !== null && d !== "" && typeof d !== "boolean" && Number.isInteger(Number(d)) && d >= 0 && d <= 6) return { tag: isoDay(dayDate(montag, Number(d))), block: Number.isInteger(Number(z.block ?? z.bi ?? NaN)) ? Number(z.block ?? z.bi) : null };
  if (!["ma_absage", "ma_problem", "abwesenheit_konflikt"].includes(n.typ)) return null;
  const m = /(\d\d)\.(\d\d)\.(\d{4}|\d\d)(?!\d)/.exec(t(n.text));
  return m ? { tag: `${m[3].length === 2 ? "20" + m[3] : m[3]}-${m[2]}-${m[1]}`, block: null } : null;
}
/** La Schicht de la cloche, lue au plan : { tag, baustelle, von, bis, leute } ; `null` : pas de jour ; sans `von` : l'heure n'est pas au plan. */
export function schichtVon(n, weeks) {
  const s = tagVon(n, weeks); if (!s) return null;
  for (const w of weeks || []) {
    if (!w || !w.monday || !Array.isArray(w.blocks)) continue;
    const d = Array.from({ length: 7 }, (_, i) => i).find((i) => isoDay(dayDate(w.monday, i)) === s.tag); if (d === undefined) continue;
    const alle = einsaetze(w).filter((e) => e.tag === d && e.wirk && (e.wirk.zaehlt || e.unbestaetigt)), worte = glatt(n.text);
    const hier = s.block !== null ? alle.filter((e) => e.block === s.block) : alle.filter((e) => t(e.baustelle) && worte.includes(glatt(e.baustelle)));
    if (!hier.length || new Set(hier.map((e) => e.block)).size > 1) return { tag: s.tag };
    const u = /(\d{1,2}):(\d\d)\s*[-–]\s*(\d{1,2}):(\d\d)/.exec(t(hier[0].uhrzeit));
    return { tag: s.tag, baustelle: hier[0].baustelle, leute: [...new Set(hier.map((e) => t(e.name)).filter(Boolean))], ...(u ? { von: `${u[1].padStart(2, "0")}:${u[2]}`, bis: `${u[3].padStart(2, "0")}:${u[4]}` } : {}) };
  }
  return { tag: s.tag };
}

/** La Baustelle nommée par (semaine, Kasten), quand la cloche n'écrit que des chiffres. */
function ortVon(n, weeks) {
  const z = n.ziel || {}, w = (weeks || []).find((x) => x && x.tag === z.weekTag), b = w && Array.isArray(w.blocks) && w.blocks[z.bi], name = b ? t((b.titles || []).find((x) => t(x))) : "";
  return name && !glatt(n.text).includes(glatt(name)) ? `${name}, Woche ${z.weekTag}` : "";
}

// Par sorte : ce qui arrive si personne ne fait rien (`folge`), le geste (`tun`), d'où l'app le sait (`woher`). Des faits de l'app, jamais une estimation.
const PLATZ = "der Platz fehlt auf der Baustelle", BEST = "aus der Bestätigung", MA = "aus der App der Person", PLAN = "aus dem Wochenplan";
const SORTEN = Object.freeze({
  ma_notfall: { folge: "die Person bleibt ohne Hilfe", tun: "sofort anrufen", woher: MA },
  ma_absage: { folge: PLATZ, tun: "Ersatz einteilen", woher: MA },
  ma_problem: { folge: "die Person bleibt ohne Antwort", tun: "antworten", woher: MA },
  abwesenheit_konflikt: { folge: PLATZ, tun: "Ersatz einteilen", woher: "aus dem Antrag und dem Wochenplan" },
  schicht_zuweisung: { folge: "ohne deine Antwort weiß die Einsatzleitung nicht, ob du kommst", tun: "bestätigen oder ablehnen", woher: PLAN },
  schicht_aenderung: { folge: "die Schicht gilt als nicht bestätigt", tun: "neu bestätigen", woher: PLAN },
  schicht_problem: { folge: "die Schicht bleibt als Problem im Plan", tun: "die Schicht im Plan klären", woher: PLAN },
  antrag_neu: { folge: "die Person bekommt keine Entscheidung", tun: "Antrag entscheiden", woher: "aus dem Antrag" },
  antrag_rueckfrage: { folge: "über den Antrag wird nicht entschieden", tun: "Rückfrage beantworten", woher: "aus dem Antrag" },
  au_fehlt: { folge: "die Krankmeldung bleibt ohne Bescheinigung", tun: "AU nachreichen", woher: "aus der Krankmeldung" },
  au_eingegangen: { tun: "AU ansehen", woher: "aus der hochgeladenen Bescheinigung" },
  dokument_ablauf: { folge: "nach dem Ablauf fehlt der Nachweis", tun: "neues Dokument hochladen", woher: "aus der Personalakte" },
  dokument_angefordert: { folge: "der Nachweis fehlt weiter in der Akte", tun: "Dokument hochladen", woher: "aus der Personalakte" },
  kraftstoff_anfrage: { folge: "die Person kann nicht tanken", tun: "Anfrage entscheiden", woher: "aus der Anfrage" },
  kraftstoff_rueckzahlung: { folge: "die Rückzahlung bleibt offen", tun: "Rückzahlung klären", woher: "aus dem Tankkonto" },
  kraftstoff_belegverlust: { folge: "der Tankbeleg fehlt weiter", tun: "Tankbeleg einreichen", woher: "aus dem Tankkonto" },
  ln_klaerung: { folge: "die Frage zur Schicht bleibt ohne Antwort", tun: "Frage beantworten", woher: "aus dem Leistungsnachweis" },
  ln_abgelehnt: { folge: "der Leistungsnachweis zählt noch nicht", tun: "Leistungsnachweis korrigieren", woher: "aus der Prüfung" },
  material_rueckgabe_faellig: { folge: "das Material fehlt im Lager", tun: "Material zurückgeben", woher: "aus der Materialausgabe" },
  material_geplant: { folge: "das Material ist nicht vorbereitet", tun: "Material vorbereiten", woher: PLAN },
  kraftstoff_freigabe: { woher: "aus der Kraftstoff-Freigabe" }, postfach_eingang: { tun: "Foto ansehen", woher: "aus dem Baustellen-Postfach" },
});
function sorteVon(n) {
  if (n.typ === "zuweisung_status") return prioNorm(n.prioritaet) === "info" ? { woher: BEST } : /ist noch unsicher/.test(t(n.text))
    ? { folge: "niemand weiß, ob die Person kommt", tun: "nachfragen", woher: BEST } : { folge: PLATZ, tun: "Ersatz einteilen", woher: BEST };
  if (n.typ === "abwesenheit_konflikt" && t(n.an).startsWith("ma:")) return { tun: "nichts, du musst nicht antreten", woher: "aus deiner Abwesenheit" };
  return SORTEN[n.typ] || {};
}
/** La personne n'est plus sur cette Schicht (elle est nommée au début du texte ou du titre) : l'affaire a déjà avancé, la suite annoncée serait fausse. */
function ersetzt(n, s) {
  if (!s || !s.leute || !["zuweisung_status", "abwesenheit_konflikt"].includes(n.typ) || t(n.an).startsWith("ma:")) return false;
  const name = t(n.typ === "zuweisung_status" ? n.titel : n.text).split(":")[0];
  return !!name && !s.leute.some((x) => glatt(x) === glatt(name));
}
/** Le serveur a remis au bureau la cloche d'une personne sans App-Konto (« <id> · ohne App-Konto — … ») : c'est elle qui n'est pas prévenue. */
function ohneKonto(n, weeks) {
  const m = /^(.{1,80}?) · ohne App-Konto — /.exec(t(n.text)); if (!m || t(n.an).startsWith("ma:")) return "";
  for (const w of weeks || []) { const e = w && w.monday && Array.isArray(w.blocks) && einsaetze(w).find((x) => t(x.maId) === m[1]); if (e) return t(e.name); }
  return /\s/.test(m[1]) ? m[1] : "die Person";
}
/** Qui est attendu : le profil de l'adresse, ou « du ». */
function dran(n) { const a = t(n.an); return a.startsWith("ma:") ? "du" : DROLE_LABEL[a.replace(/^dispo:/, "")] || null; }

/** 1 passiert gerade · 2 heute noch · 3 diese Woche · 4 später. Une cloche réglée ou seulement informative : 4. */
export function stufeVon(n, s, now = new Date()) {
  if (!istOffen(n)) return 4;
  const heute = berlinTag(now), jetzt = uhr(now), sonntag = berlinTagPlus(heute, (7 - new Date(`${heute}T12:00:00Z`).getUTCDay()) % 7);
  if (n.typ === "ma_notfall") return 1;
  const frist = n.deadline ? berlinTag(n.deadline) : "", tag = [s && s.tag, frist].filter(Boolean).sort()[0] || "";
  if (s && s.tag === heute && s.von && s.von <= jetzt && (jetzt < s.bis || s.bis <= s.von)) return 1;
  if (tag) return tag <= heute ? 2 : tag <= sonntag ? 3 : 4;
  return prioNorm(n.prioritaet) === "kritisch" ? 2 : 3;
}
export const STUFEN = Object.freeze({ 1: "Passiert gerade", 2: "Heute noch", 3: "Diese Woche", 4: "Später" });

/** Pur : { stufe, zeile, karte } ; `zeile` : ce que la ligne ajoute au titre et au texte ; `karte` : [frage, antwort], sept lignes au plus. */
export function reich(n, { weeks = null, now = new Date() } = {}) {
  const heute = berlinTag(now), s = schichtVon(n, weeks), wer = dran(n), kein = ohneKonto(n, weeks), so = kein ? { folge: `${kein} hat keine App und erfährt es nicht`, tun: "anrufen", woher: "aus den App-Konten" } : sorteVon(n), offen = istOffen(n), seit = n.created_at ? zeitpunkt(n.created_at, heute) : "", vorbei = (!!s && s.tag < heute) || (!kein && ersetzt(n, s));
  const stufe = stufeVon(n, s, now), beginn = s ? (s.von ? `Schicht ${tagWort(s.tag, heute)}, ${s.von}–${s.bis} Uhr` : `Schicht ${tagWort(s.tag, heute)}`) : "";
  const frist = n.deadline ? `bis ${zeitpunkt(n.deadline, heute)}` : "", folge = offen && !vorbei ? so.folge || "" : "";
  const ort = n.typ === "postfach_eingang" ? ortVon(n, weeks) : "";
  const zeile = [ort, beginn && n.typ === "abwesenheit_konflikt" && !kein && wer === "du" ? `Du arbeitest nicht: ${beginn}` : beginn, frist, folge && `Wenn niemand etwas tut: ${folge}`].filter(Boolean).join(" · ");
  const leute = wer !== "du" && s && s.leute && s.leute.length ? `${s.leute.length} ${s.leute.length === 1 ? "Person" : "Personen"} auf dieser Schicht: ${s.leute.slice(0, 5).join(", ")}${s.leute.length > 5 ? ` und ${s.leute.length - 5} weitere` : ""}` : "";
  const grund = n.typ === "abwesenheit_konflikt" ? /Abwesenheit \(([^()]{2,})\)/.exec(t(n.text)) : /\(([^()]{2,})\)|: ([^:·]{2,})$/.exec(t(n.typ === "ma_absage" || n.typ === "zuweisung_status" ? n.text : ""));
  const karte = [
    ["Wen betrifft es?", leute], ["Seit wann?", seit && `gemeldet ${seit}`], ["Bis wann?", [beginn, frist].filter(Boolean).join(" · ")],
    ["Warum?", grund ? (n.typ === "abwesenheit_konflikt" ? `abwesend: ${grund[1]}` : t(grund[1] || grund[2])) : offen && ["ma_absage", "zuweisung_status"].includes(n.typ) ? "Grund nicht eingetragen" : ""],
    ["Wenn niemand etwas tut?", folge], ["Was tun?", !kein && ersetzt(n, s) ? "nichts, die Person steht nicht mehr auf dieser Schicht" : (offen || !n.gelesen_am) && !vorbei && so.tun ? `${so.tun}${wer && wer !== "du" ? ` · dran: ${wer}` : ""}` : ""], ["Woher weiß die App das?", so.woher ? `${so.woher}${seit ? `, ${seit}` : ""}` : ""],
  ].filter(([, a]) => a);
  return { stufe, zeile, karte };
}

/** « Zu erledigen » dans l'ordre du standard : [{ stufe, wort, zeilen }], sans groupe vide. Dans un groupe, l'ordre de la cloche (Frist, priorité, date). */
export function nachStufen(liste, kontext = {}) {
  const g = new Map(); const { now = new Date(), weeks = null } = kontext;
  for (const n of liste || []) {   // un paquet (tagesBuendel1213.js) prend la place de sa cloche la plus pressée
    const [k, tag] = (n.mitglieder || [n]).map((x) => { const s = schichtVon(x, weeks); return [stufeVon(x, s, now), (s && s.tag) || "9999"]; }).sort((a, b) => a[0] - b[0] || a[1].localeCompare(b[1]))[0];
    if (!g.has(k)) g.set(k, []); g.get(k).push({ n, tag });
  }
  return [...g.keys()].sort().map((k) => ({ stufe: k, wort: STUFEN[k], zeilen: g.get(k).sort((a, b) => a.tag.localeCompare(b.tag) || vergleicheZuErledigen(a.n, b.n)).map((x) => x.n) }));
}
/** La phrase du haut : ce qui attend, compté par groupe, dans les lignes que le panneau montre (un paquet = une ligne). */
export function lageSatz(stufen) {
  const n = stufen.reduce((a, g) => a + g.zeilen.length, 0); if (!n) return "Nichts wartet auf dich.";
  return `${n} ${n === 1 ? "Sache wartet" : "Sachen warten"} auf dich: ${stufen.map((g) => `${g.zeilen.length} ${{ 1: "gerade jetzt", 2: "heute noch", 3: "diese Woche", 4: "später" }[g.stufe]}`).join(", ")}.`;
}
/** Un paquet nomme ses objets au lieu de répéter la dernière cloche : « Musterstadt Gbf, Tunnel und 3 weitere ». */
export function buendelText(mitglieder) {
  const teile = [...new Set((mitglieder || []).map((n) => t(n.text).split(/\s+[·—]\s+|: /).filter((x) => !/^[✋⚠🚨]|^ABSAGE$|^PROBLEM$/u.test(x))[0]).filter(Boolean))];
  return teile.length > 1 ? `${teile.slice(0, 3).join(", ")}${teile.length > 3 ? ` und ${teile.length - 3} weitere` : ""}` : "";
}
