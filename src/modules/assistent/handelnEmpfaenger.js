// ============================================================
//  JOSAN HANDELN 4 (S2-HANDELN, 23.12.2026) — À QUI, ET QUEL TEXTE : clé `josan:zwilling_eins_1223` (AUS : le befehl lui-même).
//
//  Hier « Schick Max Muster eine Nachricht: Treffpunkt ist Tor Nord » envoyait la phrase ENTIÈRE de l'ordre, et « Erinnere alle, die noch
//  nicht bestätigt haben » n'avait personne à qui écrire. Ici : le texte se sépare de l'ordre ; les personnes se trouvent dans les données
//  de l'app ; et AVANT le oui la carte montre les noms et le texte exact. Une nouvelle par personne, jamais deux à la même.
//
//  Un nom qui désigne deux personnes n'est pas choisi : il est dit. Une source pas lue n'est pas « personne » : elle est dite, et rien ne
//  part. Un groupe ne se lit que par qui a l'écran correspondant dans son menu (droits d'aujourd'hui, `ansichtenVon`).
// ============================================================
import { merk, wort } from "../../lib/assistent/lauf1226.js";
import { nurMitKonto } from "./voll1224/kontoDa1225.js"; import { ausserIm } from "./voll1224/ausser1226.js"; import { kontoHandelnAn, laufIdNeu } from "./handelnKonto.js";
import { STUFE } from "../../lib/assistent/auftraege.js";
import { ansichtenVon, darfSchreiben } from "../../lib/roles.js";
import { isoWeek, isoDay, dayDate, berlinTag, anzeigeTag } from "../../lib/dates.js";
import { weekEinsaetze } from "../../lib/woche.js";
import { tauschPlaetze } from "../../lib/assistent/planTausch.js"; import { orteImSatz } from "./handelnBueroHilfe.js";
import { anHaus } from "../../lib/assistent/kolonneSatz1224.js";
import { satzAufDeutsch } from "../../lib/assistent/handelnSprachen.js";

const txt = (v) => String(v == null ? "" : v).trim();
const klein = wort((v) => txt(v).toLowerCase());
const gross = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
const worteFest = wort((s) => klein(s).split(/[^\p{L}\p{N}-]+/u).filter(Boolean)), worte = (s) => [...worteFest(s)];
export const GRUPPE = Object.freeze({ PERSONEN: "personen", UNBESTAETIGT: "unbestaetigt", NACHWEIS: "nachweis", TEAM: "team", ALLE: "alle", TAUSCH: "tausch" });
const ANSICHT = Object.freeze({ unbestaetigt: "unbest", nachweis: "dokumente", team: "plan", alle: "plan" });
export const ERINNERT_TUER = "bestaetigungErinnert";
const ZU_VIELE = 200;

/** « Remind everyone who has not confirmed » : la phrase en allemand, pour le catalogue des ordres. AUS, ou allemand : la phrase elle-même. */
const LEUTE_WORT = "(?:alle[nr]?|(?:meine[mnr]|unsere[mnr]|unserm|de[mn])\\s+(?:leuten?|team|teams|mannschaft|mitarbeitern|kollegen|teamleitern|kolonne))(?![\\p{L}])", AN_SIE = new RegExp(`^${LEUTE_WORT}`, "iu"), SACHE = /(?:^|\s)(?:nachricht|mail|e-mail|notiz|aufgabe|brief|kommentar|bericht|auf|ein|rein|dazu)$/iu;
/** A5 25.12 : « Schreib allen: … » und « Teil Alba mit: … » sind dasselbe wie « Sag allen: … » ; sie wurden nur eine Aufgabe. */
export function schreibAlsSag(satz, welt = null) {
  const s = txt(satz), m = /^((?:bitte\s+)?)(?:schreibe?|teile?)\s+((?:mal\s+|bitte\s+|kurz\s+)*)(?:an\s+)?([^:]{2,80}?)(\s+mit)?\s*:\s*(\S.*)$/isu.exec(s); if (!m || (/^(?:bitte\s+)?teil/iu.test(s) !== !!m[4])) return satz; const wem = m[3], erstes = wem.split(/[\s,]+/u)[0].toLowerCase();
  if (SACHE.test(wem)) return satz; const name = erstes.length > 2 && leuteVon(welt).some((x) => txt(x && x.name).toLowerCase().split(/\s+/u).includes(erstes)); return name || AN_SIE.test(wem) ? `${m[1]}Sag ${wem}: ${m[5].charAt(0).toUpperCase()}${m[5].slice(1)}` : satz;
}
export const satzDeutsch = (satz, welt = null) => { if (!kontoHandelnAn()) return satz; const s = (satzAufDeutsch(satz, { namen: leuteVon(welt).map((m) => m && m.name) }) || {}).satz || satz; return schreibAlsSag(s, welt); };

// ---- le texte ---------------------------------------------------------------
/** Le texte de la nouvelle, sans les mots de l'ordre ; `null` si la phrase n'en porte pas. */
export function nachrichtText(satz) {
  const s = txt(satz).replace(/\s+/g, " ");
  const nachDoppelpunkt = /:\s+(\S.*)$/u.exec(s) || /:\s*(["„»«].*)$/u.exec(s);
  if (nachDoppelpunkt) return txt(nachDoppelpunkt[1].replace(/^["„“»«]+|["“”»«]+$/gu, "")) || null;
  const an = /^erinner\S*\s+.+?\s+an\s+(?!alle\b)(.+?)[.!]*$/iu.exec(s);
  if (an && /^(?:ihre|seine|deine|die)\s+bestätigung(?:en)?$/iu.test(txt(an[1]))) return "Bitte bestätige deine Schichten.";
  if (an) return `Erinnerung an ${an[1].replace(/^(?:ihr|sein)(e[nmrs]?)?(?=\s)/iu, "dein$1")}`;   // A5 25.12 : « Erinnere Alba an ihren Ausweis » wird an Alba geschrieben
  const fordere = /^fordere\s+(.+?)\s+(?:von|bei)\s+.+?\s+an[.!]*$/iu.exec(s);
  if (fordere) return `Bitte einreichen: ${fordere[1].replace(/^(das|die|den)\s+/iu, "")}`;
  const mahne = /^mahne\s+(.+?)\s+(?:von|bei)\s+.+$/iu.exec(s);
  if (mahne) return `Bitte erledigen: ${mahne[1].replace(/^(das|die|den)\s+/iu, "")}`;
  return null;
}
/** Ce qui précède le texte : là se cherchent les noms (un nom cité DANS le texte n'est pas un destinataire). */
const kopf = (satz) => txt(satz).replace(/:\s+\S.*$/u, "").replace(/(\p{L}\s)an\s+(?:den|die|das|ihren?|seinen?|ihre|seine)\s+.+$/iu, "$1");

// ---- les personnes ----------------------------------------------------------
/**
 *  Les personnes nommées : le nom entier, sinon un prénom ou un nom de famille qui ne désigne qu'UNE personne.
 *  @returns `{ personen: [{ name, maId }], mehrdeutig: ["Stefan"] }`
 */
export function personenImSatz(...a) { return merk("personenImSatz", a, () => personenImSatzEinmal(...a), true); }   // Z2 26.12 : einmal je Lauf (lauf1226.js)
function personenImSatzEinmal(satz, mitarbeiter) {
  const liste = (Array.isArray(mitarbeiter) ? mitarbeiter : []).filter((m) => m && txt(m.name) && !m.deletedAt);
  let rest = ` ${worte(kopf(satz)).join(" ")} `;
  const aus = []; const mehrdeutig = [];
  const dazu = (m) => { if (!aus.some((x) => x.maId === txt(m.id) && x.name === txt(m.name))) aus.push({ name: txt(m.name), maId: txt(m.id) }); };
  for (const m of [...liste].sort((a, b) => txt(b.name).length - txt(a.name).length)) {
    const n = ` ${worte(m.name).join(" ")} `;
    if (n.trim().includes(" ") && rest.includes(n)) {
      const gleich = liste.filter((x) => klein(x.name) === klein(m.name));
      if (gleich.length > 1) mehrdeutig.push(txt(m.name)); else dazu(m);
      rest = rest.split(n).join(" ");
    }
  }
  for (const w of new Set(rest.trim().split(" ").filter((x) => x.length >= 3))) {
    let wer = liste.filter((m) => worte(m.name).includes(w));
    if (!wer.length && w.length >= 4 && w.endsWith("s")) wer = liste.filter((m) => worte(m.name).includes(w.slice(0, -1)));   // Z0 24.12 : le génitif, « Cleos Ausweis », « Brunos Betrag »
    if (wer.length && new RegExp(` (?:als|im|zum|eine?[nmr]?|keine?[nmr]?) ${w} `, "u").test(rest)) wer = wer.filter((m) => worte(m.name)[0] === w);   // Z0 26.12 : « die Rechnung als Entwurf » meint nicht Piet Entwurf ; der Vorname (« mehr als Bruno ») bleibt
    if (wer.length === 1) dazu(wer[0]); else if (wer.length > 1) mehrdeutig.push(gross(w));
  }
  return { personen: aus, mehrdeutig: [...new Set(mehrdeutig)] };
}

const wochenVon = (welt) => (welt && welt.data && Array.isArray(welt.data.weeks) ? welt.data.weeks : null);
/** Les personnes des Stammdaten, telles que le profil les lit (liste vide : rien n'est deviné). */
export function leuteVon(welt) { const sd = welt && welt.data && welt.data.stammdaten; return sd && Array.isArray(sd.mitarbeiter) ? sd.mitarbeiter : []; }
const kwVon = (w) => { const d = dayDate(w && w.monday, 0); return d ? isoWeek(d) : null; };
/** La semaine visée : la KW dite, sinon celle du jour. Deux années possibles : la plus proche d'aujourd'hui. */
export function wocheFinden(welt, zeit, jetzt = new Date()) {
  const weeks = wochenVon(welt); if (!weeks) return null;
  const heute = berlinTag(jetzt); const basis = new Date(jetzt); if (zeit && zeit.naechsteWoche) basis.setDate(basis.getDate() + 7);
  const kw = zeit && zeit.kw != null ? Number(zeit.kw) : isoWeek(basis);
  const abstand = (w) => Math.abs(new Date(isoDay(dayDate(w.monday, 0))) - new Date(heute));
  return weeks.filter((w) => w && kwVon(w) === kw).sort((a, b) => abstand(a) - abstand(b))[0] || null;
}
function tagIso(zeit, welt, jetzt) {
  const z = zeit || {};
  if (z.iso) return txt(z.iso);
  if (z.datum && z.datum.tag && z.datum.monat) {
    const p = (n) => String(n).padStart(2, "0"); const j = Number(berlinTag(jetzt).slice(0, 4)); const heute = berlinTag(jetzt);
    const f = (y) => `${y}-${p(z.datum.monat)}-${p(z.datum.tag)}`;
    return z.datum.jahr ? f(z.datum.jahr) : f(j) >= heute ? f(j) : f(j + 1);
  }
  if (Number.isInteger(z.wochentag)) {
    const w = wocheFinden(welt, z, jetzt); if (!w) return null; const iso = isoDay(dayDate(w.monday, z.wochentag));   // examen de Z0 : « am Mittwoch », dit un jeudi, vise le mercredi qui vient, jamais celui qui est passé
    if (iso >= berlinTag(jetzt) || z.kw != null || z.naechsteWoche) return iso; const d = wocheFinden(welt, { ...z, naechsteWoche: true }, jetzt); return d ? isoDay(dayDate(d.monday, z.wochentag)) : null;
  }
  return null;
}

/** Les personnes prévues sur une Baustelle un jour donné, une fois chacune. `null` : le plan de ce jour n'est pas lu. */
export function teamAmTag(welt, ort, iso) {
  const weeks = wochenVon(welt); if (!weeks) return null;
  const w = weeks.find((x) => x && Array.from({ length: 7 }, (_, t) => isoDay(dayDate(x.monday, t))).includes(iso)); if (!w) return null;
  const out = new Map();
  for (const e of weekEinsaetze(w)) {
    if (isoDay(dayDate(w.monday, e.tag)) !== iso) continue;
    const bi = Number(txt(e.id).split("_").at(-3)); const b = (w.blocks || [])[bi];
    if (klein(b && (b.titles || [])[e.tag]) !== klein(ort)) continue;
    out.set(txt(e.maId) || klein(e.name), { name: txt(e.name), maId: txt(e.maId) });
  }
  return [...out.values()];
}

/** Qui n'a pas encore confirmé, avec les mêmes lectures que l'écran « Unbestätigt » ; les jours passés ne se rappellent plus. */
/** Les lignes entières de « Unbestätigt », hors de React (aussi pour todo/vorschlaege.js). */
export async function unbestaetigtZeilen(week) {
  const [{ bestaetigungRepository, rueckRepository }, { wochenStatus }, { unbestaetigteZeilen }] = await Promise.all([
    import("../bestaetigung/repository.js"), import("../bestaetigung/logic.js"), import("../bestaetigung/rueck.js")]);
  const { abwesenheitsLeser } = await import("../einsatzsteuerung/planSenden.js"), [d, u, weg] = await Promise.all([bestaetigungRepository.list(week.tag), rueckRepository.uebersicht(week.tag), abwesenheitsLeser({ monday: week.monday }).catch(() => null)]);   // 25.12. : wer abwesend ist, wird nicht erinnert, wie im Schirm « Unbestätigt »
  return unbestaetigteZeilen(week, wochenStatus(week, d.conf, d.conf2), { erinnerungen: u.erinnerungen, nichtAntreten: weg });
}
async function unbestaetigtLesen(week, jetzt) {
  const heute = berlinTag(jetzt); const kommt = (e) => isoDay(dayDate(week.monday, e.tag)) >= heute;
  return (await unbestaetigtZeilen(week))
    .map((z) => ({ name: z.name, maId: txt(z.maId) || txt((z.offen[0] || z.geaendert[0] || z.pendeln[0] || {}).maId), offen: [...z.offen, ...z.pendeln, ...z.geaendert].filter(kommt).length, erinnert: z.erinnerungen.length }))
    .filter((z) => z.offen > 0);
}

// ---- le befehl --------------------------------------------------------------
const UNBEST = /\b(un|nicht\s+)best(ä|ae)tigt|\bbest(ä|ae)tigung\b/iu;
const ALLE = /\balle[nr]?\b/iu;
const ICH = /^(?:bitte\s+)?(?:erinner\S*|sag\S*)\s+(?:mich|mir)\b/iu;

/** Quel groupe la phrase vise, ou `null` (personnes nommées). Pur. */
export function gruppeAusSatz(satz, lesart) {
  const k = kopf(satz);
  if (ALLE.test(k) && UNBEST.test(satz)) return GRUPPE.UNBESTAETIGT;
  if (ALLE.test(k) && /\b(nachweis\S*|schein\S*|dokument\S*)\b/iu.test(satz)) return GRUPPE.NACHWEIS;
  if (anHaus(satz)) return GRUPPE.ALLE;   // S5 24.12.2026 : « Schick allen eine Nachricht: … », sans équipe : toutes les personnes actives, leurs noms sur la carte avant le « Ja »
  if (lesart && txt(lesart.ort) && (ALLE.test(k) || /\bteam\b/iu.test(k))) return GRUPPE.TEAM;
  return null;
}

const offen = (text) => ({ art: "empfaenger", stand: "offen", text });
const nein = (text) => ({ art: "empfaenger", stand: "verweigert", text });

/**
 *  « Tausche Max und Erika am Montag » : les deux noms, la date écrite, et qui va où, AVANT le oui (planTausch.js écrit).
 *  « Kopiere die Woche … » : l'écran du plan a son geste, avec son contrôle et son retour ; Josan y mène au lieu d'offrir un oui qui échoue.
 */
/** « tausch dario und falk am Mittwoch, dario modellingen, falk beispielhausen » : wer wohin soll, ist gesagt. → { Name : Baustelle } oder null (Z0 26.12 : die Karte schickte Dario nach Probeheim). */
function zielJe(satz, namen, welt) {
  const l = txt(satz).split(/[,;.]|\s+und\s+/iu).map(txt).filter(Boolean), aus = {};
  for (const n of namen) { const teile = n.toLowerCase().split(/[\s-]+/u), s = l.find((x) => { const w = x.toLowerCase().split(/\s+/u), i = w.findIndex((y) => teile.includes(y)); return i >= 0 && i < 2 && w.length <= i + 5 && orteImSatz(w.slice(i + 1).join(" "), welt).length === 1; }); if (s) aus[n] = txt(orteImSatz(s, welt)[0]); }
  return Object.keys(aus).length ? aus : null;
}
function planBefehl(befehl, satz, welt, jetzt) {
  const s0 = befehl.auftrag.schritte[0]; const was = /^(?:bitte\s+)?(?:kopier|duplizier)/iu.test(txt(satz)) ? "dupliziere" : s0 && s0.args && s0.args.was;   // « Kopiere … im Plan » : le mot « Plan » ne fait pas un « plane »
  if (was === "dupliziere") {
    const t = "Den Wochenplan öffnen: dort kopierst du den Tag, den Kasten oder die Woche selbst";
    return { ...befehl, titel: "Im Plan kopieren", auftrag: { id: "oeffnen", titel: "Im Plan kopieren", stufe: STUFE.ZEIGEN, schritte: [{ porte: "gehZu", args: { ziel: "plan", view: "plan" }, text: t }], vorschau: [t, "Den Vorgang im Verlauf eintragen"] } };
  }
  if (was !== "tausche") return befehl;
  const sd = welt && welt.data && welt.data.stammdaten;
  const { personen, mehrdeutig } = personenImSatz(satz, leuteVon(welt));
  const titel = "Im Plan tauschen"; const iso = tagIso(befehl.lesart && befehl.lesart.zeit, welt, jetzt);
  const fehlt = [...(personen.length !== 2 || mehrdeutig.length ? ["tausch_namen"] : []), ...(!iso ? ["zeit"] : [])];
  if (fehlt.length) return { ...befehl, auftrag: null, titel, fehlt };
  const namen = personen.map((p) => p.name), ziel = zielJe(satz, namen, welt); const args = { was, personen: namen, ...(ziel ? { ziel } : {}), iso, person: namen.join(" und "), ort: null, zeit: { datum: { jahr: Number(iso.slice(0, 4)), monat: Number(iso.slice(5, 7)), tag: Number(iso.slice(8, 10)) } }, funktion: null };
  const r = tauschPlaetze({ weeks: wochenVon(welt), args, stammdaten: sd });
  const wohin = r.ok ? [[r.a.name, r.pb], [r.b.name, r.pa]].map(([n, p]) => `${n}: ${p.baustelle} (${txt(p.z.funktion) || "ohne Funktion"})`) : [];
  return { ...befehl, titel, gruppe: { art: GRUPPE.TAUSCH, args }, wartetAufJa: true, blockiert: true, entwurf: { art: "schicht", zeilen: [["Person", namen.join(" und ")], ["Wann", anzeigeTag(iso)]] }, pruefungen: [{ art: "tausch", stand: "offen", laeuft: true, text: "Der Tausch wird geprüft …" }],
    auftrag: { ...befehl.auftrag, titel, schritte: [{ ...s0, args, text: `${namen.join(" und ")} am ${anzeigeTag(iso)} im Plan tauschen` }],
    vorschau: [...wohin, "Beide Zeilen im Wochenplan in einem Schritt schreiben", "Den Vorgang im Verlauf eintragen"] } };
}

/**
 *  Première passe, synchrone : l'ordre avec son texte, encore BLOQUÉ (les destinataires se lisent ensuite). AUS, ou un ordre qui n'envoie
 *  rien : `befehl` lui-même.
 */
export function empfaengerBefehl(...a) { return merk("empfaengerBefehl", a, () => empfaengerBefehlEinmal(...a), true); }   // Z2 26.12 : einmal je Lauf (lauf1226.js)
function empfaengerBefehlEinmal(befehl, satz, { welt = null, jetzt = new Date() } = {}) {
  if (!befehl || !befehl.auftrag || !kontoHandelnAn()) return befehl;
  const id = befehl.auftrag.id;
  if (id === "plan-schreiben") return planBefehl(befehl, satz, welt, jetzt);
  if ((id !== "nachricht-senden" && id !== "erinnern") || ICH.test(txt(satz))) return befehl;
  const ohne = ausserIm(satz, leuteVon(welt)), ganz = ohne ? ohne.rest : satz;   // S1 26.12 : « Schreib allen außer Hanno: … » : alle, und er bekommt nichts
  const art = gruppeAusSatz(ganz, befehl.lesart) || GRUPPE.PERSONEN;
  const text = nachrichtText(ganz);
  return { ...befehl, gruppe: { art, satz: txt(ganz), text, ...(ohne ? { ausser: ohne.namen, mehrdeutig: ohne.mehrdeutig } : {}) }, wartetAufJa: true, blockiert: true,
    ...(ANSICHT[art] && art !== GRUPPE.TEAM ? { schirm: ANSICHT[art] } : null),
    entwurf: { art: "nachfassen", zeilen: text ? [["Text", text]] : [] }, pruefungen: [{ ...offen("Empfänger werden gelesen …"), laeuft: true }] };
}

/**
 *  Deuxième passe : les personnes trouvées, une étape par personne, et l'ordre s'ouvre au oui. Rien n'est écrit ici.
 *  @param o.welt le monde de l'assistant · o.kontext · o.tueren (empfaengerFuer) · o.lesen (banc : le lecteur des non-confirmés)
 */
export async function empfaengerLesen(befehl, opt = {}) {
  let r;
  try { r = await nurMitKonto(await lesenUndBauen(befehl, opt), { welt: opt.welt, ...(opt.konto ? { konto: opt.konto } : {}) }); } catch { r = { ...befehl, blockiert: true, pruefungen: [...(befehl.pruefungen || []).filter((p) => p && p.art === "autonomie"), nein(befehl.gruppe && befehl.gruppe.art === GRUPPE.TAUSCH ? "Der Tausch ist nicht geprüft. Es wird nichts getauscht." : "Die Empfänger sind nicht gelesen. Es wird nichts gesendet.")] }; }
  if (!r || !r.gruppe || !/:vorbereitet$/.test(txt(befehl.auftrag && befehl.auftrag.id))) return r;
  // La Stufe ne permet que de préparer : les personnes et le texte se lisent, l'ordre reste « ouvrir l'écran ».
  return { ...r, auftrag: befehl.auftrag, blockiert: false, pruefungen: r.pruefungen.map((p) => (p.stand === "verweigert" ? { ...p, stand: "offen" } : p)) };
}
async function lesenUndBauen(befehl, { welt = null, kontext = null, tueren = null, jetzt = new Date(), lesen = unbestaetigtLesen } = {}) {
  const g = befehl && befehl.gruppe;
  if (!g) return befehl;
  if (g.art === GRUPPE.TAUSCH) {
    // Un profil qui n'écrit pas dans le plan l'apprend avant le « Ja » (avant : le « Ja » s'offrait, puis « Der Server hat nicht geantwortet »).
    const darfPlan = !(kontext && kontext.drole) || (() => { try { return darfSchreiben("plan", kontext.drole, kontext.schreibRechte || undefined); } catch { return false; } })();
    if (!darfPlan) { const { weitergeben, PLAN_GESTE } = await import("./voll1224/werMacht.js"), satz = txt((befehl.lesart && befehl.lesart.roh) || g.satz), antwort = satz ? weitergeben(PLAN_GESTE, { satz, kontext, jetzt }) : null; return { ...befehl, blockiert: true, ...(antwort ? { antwort } : {}), entwurf: befehl.entwurf, pruefungen: [{ art: "tausch", stand: "verweigert", text: "Das gehört nicht zu deinem Bereich: dein Profil schreibt nicht in den Plan." }] }; }
    return (await import("./handelnTausch.js")).tauschLesen(befehl, { welt });
  }
  const autonomie = (befehl.pruefungen || []).filter((p) => p && p.art === "autonomie");
  const halt = (text, zeilen = []) => ({ ...befehl, blockiert: true, entwurf: { art: "nachfassen", zeilen: [...zeilen, ...(g.text ? [["Text", g.text]] : [])] }, pruefungen: [...autonomie, nein(text)] });
  const menue = (() => { try { return ansichtenVon(kontext && kontext.drole) || []; } catch { return []; } })();
  if (ANSICHT[g.art] && !menue.includes(ANSICHT[g.art])) return halt("Diese Liste gehört nicht zu deinem Bereich.");
  const l = befehl.lesart || {}; const pruefungen = []; const mehr = []; let leute; let text = g.text; let woche = null; const zeilen = [];

  if (g.art === GRUPPE.UNBESTAETIGT) {
    woche = wocheFinden(welt, l.zeit, jetzt);
    if (!woche) return halt("Diese Woche ist im Plan nicht geladen.");
    try { leute = await lesen(woche, jetzt); } catch { return halt("Die Bestätigungen sind nicht gelesen. Es wird nichts gesendet."); }
    zeilen.push(["Woche", `KW ${kwVon(woche)}`]);
    if (!leute.length) return halt("In dieser Woche wartet keine Bestätigung mehr.", zeilen);
    text = text || `Bitte bestätige deine Schichten in der KW ${kwVon(woche)}.`;
    const schon = leute.filter((x) => x.erinnert > 0).length;
    if (schon) pruefungen.push({ art: "erinnert", stand: "offen", text: `Davon schon einmal erinnert: ${schon}` });
  } else if (g.art === GRUPPE.NACHWEIS) {
    const f = (welt && welt.file) || {}; const a = [f.pflichtVorEinsatz, f.fuehrerscheinLaeuftAb];
    if (!a.some(Array.isArray)) return halt("Die Nachweise sind nicht gelesen. Es wird nichts gesendet.");
    if (!a.every(Array.isArray)) pruefungen.push(offen("Nur ein Teil der Nachweise ist gelesen."));
    leute = a.filter(Array.isArray).flat().filter((x) => x && txt(x.person)).map((x) => ({ name: txt(x.person), maId: txt(x.maId) }));
    if (!leute.length) return halt("Kein Nachweis mit einer Person steht gerade an.");
    text = text || "Bitte bring deine Nachweise auf den neuen Stand.";
  } else if (g.art === GRUPPE.ALLE) {
    leute = leuteVon(welt).filter((m) => m && txt(m.name) && m.aktiv !== false && !m.archiviert && !m.ausgetreten && !m.deletedAt).map((m) => ({ name: txt(m.name), maId: txt(m.id) }));
    if (!leute.length) return halt("Die Mitarbeiter sind nicht gelesen. Es wird nichts gesendet.");
  } else if (g.art === GRUPPE.TEAM) {
    const iso = tagIso(l.zeit, welt, jetzt) || berlinTag(jetzt);
    zeilen.push(["Baustelle", txt(l.ort)], ["Einsatztag", anzeigeTag(iso)]);
    const t = teamAmTag(welt, l.ort, iso);
    if (!t) return halt("Diese Woche ist im Plan nicht geladen.", zeilen);
    if (!t.length) return halt("An diesem Tag ist dort niemand eingeplant.", zeilen);
    leute = t;
  } else {
    const r = personenImSatz(g.satz, leuteVon(welt));
    leute = r.personen; mehr.push(...r.mehrdeutig);
    if (!leute.length && !mehr.length && txt(l.person)) leute = [{ name: txt(l.person), maId: "" }];
  }
  if (g.ausser) {
    if (g.mehrdeutig.length) return halt(`Mehrere Personen heißen so: ${g.mehrdeutig.join(", ")}. Wen soll ich auslassen? Nenn bitte den ganzen Namen.`, zeilen);
    if (g.art === GRUPPE.PERSONEN) return halt("An wen soll die Nachricht gehen? Nenn mir bitte die Personen.", [...zeilen, ["Nicht dabei", g.ausser.join(", ")]]);
    leute = leute.filter((p) => !g.ausser.some((n) => klein(n) === klein(p.name))); if (!leute.length) return halt("Dann bleibt niemand übrig.", [...zeilen, ["Nicht dabei", g.ausser.join(", ")]]);
  }
  // Une personne, une nouvelle ; sans adresse sûre, elle est nommée et ne reçoit rien.
  const da = new Map(); const ohne = [];
  for (const p of leute) {
    let an = p.maId ? `ma:${p.maId}` : null;
    if (!an && tueren && typeof tueren.empfaengerFuer === "function") { try { an = txt(await tueren.empfaengerFuer(p.name)) || null; } catch { an = null; } }
    if (!an) { if (!ohne.includes(p.name)) ohne.push(p.name); } else if (!da.has(an)) da.set(an, { ...p, an });
  }
  const ziel = [...da.values()];
  if (mehr.length) pruefungen.push(nein(`Mehrere Personen heißen so: ${mehr.join(", ")}. Bitte Vor- und Nachnamen nennen.`));
  if (ohne.length) pruefungen.push(offen(`Bekommt nichts, weil keine eindeutige Person gefunden ist: ${ohne.join(", ")}`));
  if (!ziel.length && !mehr.length) return halt("Empfänger unbekannt: niemand bekäme die Nachricht.", zeilen);
  if (ziel.length > ZU_VIELE) return halt(`Das wären ${ziel.length} Personen, zu viele für einen Auftrag.`, zeilen);
  if (!text) return halt("Es fehlt der Text. Schreib ihn nach einem Doppelpunkt.", [...zeilen, ["An", ziel.map((p) => p.name).join(", ")]]);
  if (ziel.length) pruefungen.unshift({ art: "empfaenger", stand: "ok", text: ziel.length === 1 ? "Empfänger gefunden." : `Empfänger gefunden: ${ziel.length}` });

  const erinnern = /^erinnern/.test(befehl.auftrag.id);
  const wer = txt(kontext && kontext.person && kontext.person.name);
  const titel = erinnern ? "Erinnerung" : wer ? `Nachricht von ${wer}` : "Nachricht";
  const lauf = laufIdNeu();   // la clé de la cloche : ce brouillon et cette personne
  const schritte = ziel.map((p) => ({ porte: "sende", args: { id: `josan-nachricht:${lauf}:${p.an}`, an: p.an, anName: p.name, typ: erinnern ? "erinnerung" : "mitteilung", titel, text, betreff: text }, text: `Senden an ${p.name}` }));
  // La note « erinnert » s'écrit dans les Bestätigungen : seulement pour un profil qui y écrit (sinon la relance part, sans étape refusée après coup).
  const vermerken = g.art === GRUPPE.UNBESTAETIGT && (() => { try { return darfSchreiben("bestaetigung", kontext && kontext.drole, (kontext && kontext.schreibRechte) || undefined); } catch { return false; } })();
  if (vermerken && ziel.length) schritte.push({ porte: ERINNERT_TUER, args: { woche: woche.tag, namen: ziel.map((p) => p.name) }, text: "Die Erinnerung bei den Bestätigungen vermerken" });
  return {
    ...befehl, blockiert: pruefungen.some((p) => p.stand === "verweigert"),
    entwurf: { art: "nachfassen", zeilen: [...zeilen, [ziel.length === 1 ? "An" : `An (${ziel.length})`, ziel.map((p) => p.name).join(", ")], ...(g.ausser ? [["Nicht dabei", g.ausser.join(", ")]] : []), ["Text", text]] },
    pruefungen: [...autonomie, ...pruefungen],
    auftrag: { ...befehl.auftrag, stufe: STUFE.AUSFUEHREN, schritte,
      vorschau: [ziel.length === 1 ? `Eine Nachricht an ${ziel[0].name} senden` : `Je eine Nachricht an ${ziel.length} Personen senden`,
        ...(vermerken ? ["Die Erinnerung bei den Bestätigungen vermerken"] : []), "Den Vorgang im Verlauf eintragen"] },
  };
}

/** Les portes de ce lot, ajoutées au livre des ordres. AUS : `tueren` lui-même. */
export const mitEmpfaengerTueren = (tueren) => (tueren && typeof tueren === "object" && kontoHandelnAn() ? { ...tueren, [ERINNERT_TUER]: erinnertTuer } : tueren);

/** La porte du registre des relances : la même écriture que le bouton « Erinnern » de l'écran « Unbestätigt ». */
export const erinnertTuer = async ({ woche, namen } = {}) => {
  const { rueckRepository } = await import("../bestaetigung/repository.js");
  await rueckRepository.erinnern(woche, namen);
  return { ok: true };
};
