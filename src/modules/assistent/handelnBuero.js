// ============================================================
//  JOSAN HANDELN 6 (S2-HANDELN, 23.12.2026) — LES GESTES QUOTIDIENS DU BUREAU : clé `josan:zwilling_eins_1223` (AUS : `null`, rien n'est lu).
//
//  Hier ces phrases du catalogue ouvraient seulement un écran. Ici chacune a son geste : Josan lit ce qui manque et chez qui, la carte
//  montre noms, texte et délai, le oui passe par la porte que l'écran du module utilise déjà (elle juge le droit), et le retour existe.
//  Pas lu n'est pas « rien » : c'est dit, et rien ne part. L'échelle d'autonomie reste devant : sous sa Stufe, Josan prépare seulement.
//  Le plan : Josan passe la phrase au Planungsassistent (planenSmart), qui calcule, montre et demande le oui ; pas de second moteur ici.
// ============================================================
import { kontoHandelnAn } from "./handelnKonto.js";
import { personenImSatz, wocheFinden } from "./handelnEmpfaenger.js";
import { STUFE } from "../../lib/assistent/auftraege.js";
import { vollBefehl } from "../../lib/assistent/wissen/vollHandeln.js";
import { ansichtenVon, darfSchreiben, DROLE_LABEL } from "../../lib/roles.js";
import { zeitpunkt } from "../../lib/assistent/wacheSatz.js";
import { satzAufDeutsch } from "../../lib/assistent/handelnSprachen.js";
import { isoWeek, isoDay, dayDate, berlinTag, berlinTagPlus, anzeigeTag } from "../../lib/dates.js";
import { weekEinsaetze } from "../../lib/woche.js";
import { maByName } from "../../lib/lohn.js";

const txt = (v) => String(v == null ? "" : v).replace(/\s+/g, " ").trim();
const klein = (v) => txt(v).toLowerCase();
const nurZeichen = (v) => klein(v).replace(/[^a-z0-9äöü]+/g, "");
/** Une carte, un geste : le double envoi de la même carte est reconnu par la porte. */
const rufNeu = () => `josan-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
const VERLAUF = "Den Vorgang im Verlauf eintragen";
const homonym = (l) => `Mehrere Personen heißen so: ${l.join(", ")}. Bitte Vor- und Nachnamen nennen.`;
const ICH = /^(?:bitte\s+)?(?:erinner\S*|sag\S*|frag\S*)\s+(?:mich|mir)\b/iu;
const NICHT_GELESEN = "Das ist gerade nicht gelesen. Es wird nichts gesendet.";
export const BUERO_TUER = Object.freeze({ BITTEN: "bittenStellen", LN: "lnAnmahnen", AUFGABE: "aufgabeAnlegen", FRIST: "aufgabeFrist", FRAGEN: "abteilungFragen", FAHRZEUG: "fahrzeugPeriode", PLAN: "planSatz" });
/** Porte de l'aller → porte du retour (auftragLauf.js, WIDERRUF). */
export const BUERO_ZURUECK = Object.freeze({ bittenStellen: "bittenZurueck", lnAnmahnen: "lnAnmahnenZurueck", aufgabeAnlegen: "aufgabeWeg", aufgabeFrist: "aufgabeFristZurueck", abteilungFragen: "abteilungFragenZurueck", fahrzeugPeriode: "fahrzeugPeriodeWeg" });

// ---- les petits lecteurs de phrase ------------------------------------------
const ABTEILUNG = Object.freeze([
  ["lohn", /\blohn(?:buchhaltung|büro|abteilung)?\b/iu], ["verwaltung", /\bverwaltung\b/iu], ["einsatzleiter", /\beinsatzleit(?:ung|er)\b|\bdispo(?:sition)?\b/iu], ["fuhrpark", /\bfuhrpark(?:abteilung)?\b/iu],
  ["kraftstoff", /\bkraftstoff(?:abteilung)?\b|\btankstelle\b/iu], ["material", /\bmaterial(?:wirtschaft|abteilung)?\b|\blager\b/iu], ["lnb", /\bln-?management\b|\bln-?abteilung\b/iu], ["projektmanager", /\bprojektmanage(?:r|ment)\b/iu],
  ["unterkunft", /\bunterkunft(?:sabteilung)?\b/iu], ["fahrgemeinschaft", /\bfahrgemeinschaft(?:en)?\b/iu], ["qm", /\bqualitäts?management\b|\bqualitaetsmanagement\b|\bqm\b/iu], ["statistiker", /\bstatistik(?:er)?\b/iu],
  ["teamleiter", /\bteamleit(?:er|ung)\b/iu], ["chefin", /\bgeschäftsführung\b|\bgeschaeftsfuehrung\b|\bchef(?:in)?\b/iu]]);
/** Le service nommé, un seul ; deux services dans la tête de phrase : aucun. */
export function abteilungIm(kopf) {
  const l = ABTEILUNG.filter(([, re]) => re.test(kopf)).map(([p]) => p);
  return l.length === 1 ? l[0] : null;
}
const TAGWORT = "(?:heute|morgen|übermorgen|(?:nächsten?\\s+|kommenden?\\s+)?(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)|\\d{1,2}\\.\\d{1,2}\\.(?:\\d{2,4})?)";
/** Un jour dit, en ISO, jamais passé ; sinon `null`. */
export function tagLesen(wort, jetzt = new Date()) {
  const z = zeitpunkt(`${txt(wort)} um 23:59`, jetzt);
  return z.am ? berlinTag(new Date(z.am)) : null;
}
const kwIm = (s) => { const m = /\bkw\s*(\d{1,2})\b/iu.exec(s); return m ? Number(m[1]) : null; };
const kwVon = (w) => { const d = dayDate(w && w.monday, 0); return d ? isoWeek(d) : null; };
const sdVon = (welt) => (welt && welt.data && welt.data.stammdaten) || null;
const maVon = (welt) => { const s = sdVon(welt); return s && Array.isArray(s.mitarbeiter) ? s.mitarbeiter : []; };
/** La KW dite ; sinon cette semaine et la précédente. `null` : la semaine demandée n'est pas dans l'app. */
function wochenLesen(satz, welt, jetzt) {
  const kw = kwIm(satz); if (kw != null) { const w = wocheFinden(welt, { kw }, jetzt); return w ? [w] : null; }
  const l = [wocheFinden(welt, { kw: isoWeek(new Date(jetzt.getTime() - 7 * 864e5)) }, jetzt), wocheFinden(welt, {}, jetzt)].filter(Boolean);
  return l.length ? l : null;
}
const orteIm = (welt) => [...new Set(((welt && welt.data && welt.data.weeks) || []).flatMap((w) => ((w && w.blocks) || []).flatMap((b) => (b && b.titles) || [])).map(txt).filter(Boolean))].sort((a, b) => b.length - a.length);
const KEIN_NAME = /^(?:kw|woche|diese\w*|letzte\w*|heute|gestern|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|mitarbeiter\w*|person\w*|leuten?|team|kolleg\w*|baustellen?|alle\w*|fahrer\w*|ist|zeiten|kunden?)$/iu;
/** Un nom dit après « von / bei / für » que l'app ne connaît pas. Sans ce mot, la demande partait à tout le monde. */
function unbekannt(satz, welt) {
  const k = klein(satz); const orte = orteIm(welt).filter((x) => k.includes(klein(x))).map(klein); const leute = maVon(welt).flatMap((m) => klein(m && m.name).split(/[\s-]+/u));
  for (const m of satz.matchAll(/(?:^|\s)(?:von|bei|für)\s+(?:(?:der|dem|den|die)\s+)?(?:(?:Baustelle|Herrn?|Frau)\s+)?(\p{Lu}[\p{L}'’]+)/gu)) { const w = klein(m[1]); if (!KEIN_NAME.test(w) && !leute.includes(w) && !orte.some((x) => x.includes(w))) return m[1]; }
  return null;
}
const unbekanntText = (w) => `Josan findet „${w}“ weder bei den Personen noch auf den Baustellen. Schreib den Namen bitte so wie in der App.`;
const wochenWort = (l) => [...new Set(l.map((w) => `KW ${kwVon(w)}`))].join(", ");
async function stand(schluessel) {
  const { sGetStand } = await import("../../lib/storage.js");
  const x = await sGetStand(schluessel, null);
  return x && !x.gefallen && x.wert && typeof x.wert === "object" ? x.wert : null;
}

// ---- les gestes --------------------------------------------------------------
/** Demandes par personne : le moteur de S6 (`bittenBauen`), la porte des Anforderungen. */
async function bitten(art, personen, { satz, welt, jetzt, zeilen: vorher, leer, zahl }) {
  const gefragt = personenImSatz(satz, maVon(welt));
  if (gefragt.mehrdeutig.length) return { halt: homonym(gefragt.mehrdeutig), zeilen: vorher };
  const nur = gefragt.personen.length ? personen.filter((p) => gefragt.personen.some((g) => g.maId === txt(p.maId) || klein(g.name) === klein(p.name))) : personen; const zeilen = [...vorher, zahl(nur)];          // le nombre de ces personnes-là, pas de toutes
  if (!nur.length) return { halt: leer, zeilen };
  const { bittenBauen, BITTE } = await import("../planenSmart/gemeinsam/bitte.js");
  const b = bittenBauen({ art, personen: nur, jetztMs: jetzt.getTime() });
  const an = b.bitten.map((x) => x.name);
  return {
    zeilen: [...zeilen, [`An (${an.length})`, an.join(", ")], ["Text", BITTE[art].text.replace(/:$/u, ".")], ...(art === "beleg" ? [] : [["Dazu", "die eigenen Schichten, mit Tag und Baustelle"]]), ["Antwort bis", b.frist.text]],
    offen: b.ohneAkte.length ? [`Bekommt nichts, weil keine eindeutige Person gefunden ist: ${b.ohneAkte.join(", ")}`] : [],
    schritt: b.bitten.length ? { porte: BUERO_TUER.BITTEN, args: { bitten: b.bitten }, text: an.length === 1 ? `Eine Anfrage an ${an[0]} stellen` : `Je eine Anfrage an ${an.length} Personen stellen` } : null,
    halt: b.bitten.length ? null : "Keine dieser Personen ist eindeutig gefunden. Es wird nichts gesendet.",
  };
}

async function istLesen(o) {
  const wochen = wochenLesen(o.satz, o.welt, o.jetzt); if (!wochen) return { halt: "Diese Woche ist im Plan nicht geladen." };
  const [ist, { istLuecken }] = await Promise.all([o.lesen.ist(), import("../planenSmart/planung/luecken.js")]);
  if (!ist) return { halt: "Die Ist-Zeiten sind nicht gelesen. Es wird nichts gesendet." };
  const orte = orteIm(o.welt).filter((x) => klein(o.satz).includes(klein(x)));
  const l = istLuecken({ einsaetze: wochen.flatMap((w) => weekEinsaetze(w).map((e) => ({ ...e, date: dayDate(w.monday, e.tag) }))).filter((e) => !orte.length || orte.some((x) => x === txt(e.baustelle))), ist, maIdVon: (n) => { const m = maByName(sdVon(o.welt) || { mitarbeiter: [] }, n); return m ? m.id : null; }, jetztMs: o.jetzt.getTime() });
  return bitten("ist", l.personen, { ...o, zeilen: [["Woche", wochenWort(wochen)], ...(orte.length ? [["Baustelle", orte.join(", ")]] : [])], zahl: (p) => ["Beendete Schichten ohne Ist-Zeiten", String(p.reduce((n, x) => n + x.schichten.length, 0))], leer: "Zu jeder beendeten Schicht sind die Ist-Zeiten da." });
}

async function belegLesen(o) {
  const q = o.welt && o.welt.wissen ? o.welt.wissen.r_kraftstoff : null;
  if (!q || !Array.isArray(q.anfragen)) return { halt: "Die Tankbelege sind nicht gelesen. Es wird nichts gesendet." };
  const { belegFehlt } = await import("../kraftstoff/logic.js"); const je = new Map(); const ma = maVon(o.welt);
  for (const a of q.anfragen) {
    if (!belegFehlt(a, o.jetzt)) continue;
    const name = txt(a.name || a.maName) || txt((ma.find((m) => txt(m.id) === txt(a.maId || a.mitarbeiterId)) || {}).name); const maId = txt(a.maId || a.mitarbeiterId);
    if (name || maId) je.set(maId || klein(name), { maId: maId || txt((maByName({ mitarbeiter: ma }, name) || {}).id), name, schichten: [] });
  }
  return bitten("beleg", [...je.values()], { ...o, zeilen: [], zahl: (p) => ["Personen mit fehlendem Tankbeleg", String(p.length)], leer: "Kein Tankbeleg fehlt." });
}

async function lnLesen(o) {
  const wochen = wochenLesen(o.satz, o.welt, o.jetzt); if (!wochen) return { halt: "Diese Woche ist im Plan nicht geladen." };
  const [ln, { lnBaustellenboxen, verantwortlicheDerBox }] = await Promise.all([o.lesen.ln(), import("../ln/management.js")]);
  if (!ln) return { halt: "Die Leistungsnachweise sind nicht gelesen. Es wird nichts gesendet." };
  const heute = berlinTag(o.jetzt); const boxen = []; const ohne = []; const k = klein(o.satz);
  for (const w of wochen) for (const b of lnBaustellenboxen(w, ln, sdVon(o.welt), null)) {
    const bis = b.bis ? isoDay(b.bis) : ""; if (!b.needsLn || !bis || bis >= heute) continue;            // le chantier court encore : rien à réclamer
    const v = verantwortlicheDerBox(w, b.bi, sdVon(o.welt)); const empfaenger = v.personen.filter((p) => p.id);
    (empfaenger.length ? boxen : ohne).push({ key: b.key, tag: w.tag, bi: b.bi, titel: b.title, anr: b.anr, von: b.von ? isoDay(b.von) : null, bis, empfaenger: empfaenger.map(({ id, name }) => ({ id, name })), ganzesTeam: v.ganzesTeam });
  }
  const { personen, mehrdeutig } = personenImSatz(o.satz, maVon(o.welt)); if (mehrdeutig.length) return { halt: homonym(mehrdeutig) };
  const genannt = boxen.filter((b) => k.includes(klein(b.titel))); const nur = (genannt.length ? genannt : boxen).filter((b) => !personen.length || b.empfaenger.some((e) => personen.some((p) => p.maId === txt(e.id))));
  const zeilen = [["Woche", wochenWort(wochen)]]; const offen = ohne.length ? [`Bekommt nichts, weil keine eindeutige Person gefunden ist: ${ohne.map((b) => b.titel).join(", ")}`] : [];
  if (!nur.length) return { halt: ohne.length ? offen[0] : "In diesen Wochen fehlt kein Leistungsnachweis.", zeilen };
  return { offen, zeilen: [...zeilen, ...nur.map((b) => [`${b.titel}, ${anzeigeTag(b.von)} bis ${anzeigeTag(b.bis)}`, `${b.empfaenger.map((p) => p.name).join(", ")}${b.ganzesTeam ? " (ganzes Team)" : ""}`])],
    schritt: { porte: BUERO_TUER.LN, args: { boxen: nur }, text: nur.length === 1 ? `Den Leistungsnachweis für ${nur[0].titel} anfordern` : `${nur.length} Leistungsnachweise anfordern` } };
}

const AUFGABE = /^(?:bitte\s+)?(?:(?:weise|gib|erteile|stell\S*|leg\S*)\s+.*?\baufgabe\b|(?:neue\s+)?aufgabe\s+(?:für|an)\b)/iu;
const AM_ENDE = new RegExp(`[,;]?\\s*(?:bis\\s+(?:zum\\s+|am\\s+)?|fällig\\s+(?:am\\s+)?)(${TAGWORT})\\s*[.!]*$`, "iu");
const BRAUCHT_TITEL = "Es fehlt, was zu tun ist. Schreib es nach einem Doppelpunkt, zum Beispiel: Weise der Verwaltung eine Aufgabe zu: Vertrag prüfen, bis Freitag";
async function aufgabeLesen(o) {
  const i = o.satz.indexOf(":"); const kopf = i > 0 ? o.satz.slice(0, i) : o.satz; const an = abteilungIm(kopf); const zeilen = an ? [["An", DROLE_LABEL[an]]] : [];
  if (!an) return { halt: "Es fehlt die Abteilung, oder es sind zwei genannt. Zum Beispiel: Weise der Verwaltung eine Aufgabe zu: Vertrag prüfen, bis Freitag" };
  const rest = i > 0 ? txt(o.satz.slice(i + 1)) : ""; const m = AM_ENDE.exec(rest); const titel = txt((m ? rest.slice(0, m.index) : rest).replace(/^["„“»«]+|["“”»«.!]+$/gu, "")); const bis = m ? tagLesen(m[1], o.jetzt) : null;
  if (!titel) return { halt: BRAUCHT_TITEL, zeilen };
  if (m && !bis) return { halt: "Dieser Tag ist schon vorbei.", zeilen: [...zeilen, ["Aufgabe", titel]] };
  if (!bis) return { halt: "Es fehlt der Termin, zum Beispiel: bis Freitag.", zeilen: [...zeilen, ["Aufgabe", titel]] };
  const { darfAufgabeZuweisen } = await import("../koordination/logic.js");
  if (!darfAufgabeZuweisen(o.kontext.drole)) return { halt: "Dein Profil schlägt Aufgaben vor, es weist keine zu.", zeilen };
  return { zeilen: [...zeilen, ["Aufgabe", titel], ["Bis", anzeigeTag(bis)]], schritt: { porte: BUERO_TUER.AUFGABE, args: { an, titel, bis, ruf: rufNeu(), profil: o.kontext.drole }, text: `Die Aufgabe an ${DROLE_LABEL[an]} geben` } };
}

const FRIST = new RegExp(`^(?:bitte\\s+)?versch(?:ieb|ieben)\\S*\\s+(?:die\\s+)?aufgabe\\s+(.+?)\\s+auf\\s+(?:den\\s+)?(${TAGWORT})\\s*[.!]*$`, "iu");
async function fristLesen(o) {
  const m = FRIST.exec(o.satz); if (!m) return { halt: "Zum Beispiel: Verschieb die Aufgabe „Vertrag prüfen“ auf Freitag." };
  const wort = klein(m[1].replace(/["„“”»«]/gu, "")); const bis = tagLesen(m[2], o.jetzt); if (!bis) return { halt: "Dieser Tag ist schon vorbei." };
  const todos = await o.lesen.todos(o.kontext.drole); if (!todos) return { halt: "Die Aufgaben sind nicht gelesen. Es wird nichts geändert." };
  const ich = o.kontext.drole; const { istEndzustand } = await import("../koordination/logic.js");
  // Déplacer un délai donné par quelqu'un d'autre appartient à celui qui l'a donné : ici seulement ses propres tâches et celles qu'on a données.
  const l = todos.filter((t) => t && !istEndzustand(t) && klein(t.titel).includes(wort) && (t.zugewiesenVon ? t.zugewiesenVon === ich : t.besitzerRolle === ich)); const genau = l.filter((t) => klein(t.titel) === wort); const eins = genau.length === 1 ? genau : l;
  if (!eins.length) return { halt: "Diese Aufgabe ist nicht bei deinen Aufgaben, oder jemand anderes hat ihre Frist gesetzt." };
  if (eins.length > 1) return { halt: `Mehrere Aufgaben passen: ${eins.slice(0, 5).map((t) => t.titel).join(" · ")}. Bitte den ganzen Titel nennen.` };
  const t = eins[0]; const alt = t.deadline ? berlinTag(new Date(t.deadline)) : null;
  if (alt === bis) return { halt: "Die Aufgabe steht schon auf diesem Tag.", zeilen: [["Aufgabe", t.titel]] };
  return { zeilen: [["Aufgabe", t.titel], ["Bisher", alt ? anzeigeTag(alt) : "ohne Frist"], ["Neu", anzeigeTag(bis)]], schritt: { porte: BUERO_TUER.FRIST, args: { id: t.id, bis, vorher: t.deadline || null, profil: ich }, text: `Die Frist auf den ${anzeigeTag(bis)} setzen` } };
}

const FRAGEN = /^(?:bitte\s+)?frage?\s+(?:bitte\s+)?(?:mal\s+)?(?:(?:bei\s+)?(?:der|die|das|den|dem|beim|im|in\s+der)\s+)?(\S+(?:\s+\S+)?)(?::\s*|,\s*)(.+)$/iu;
async function fragenLesen(o) {
  const m = FRAGEN.exec(o.satz); const an = m ? abteilungIm(m[1]) : null;
  if (!m || !an) return { halt: "Zum Beispiel: Frag die Lohnbuchhaltung: Sind alle Zeiten der KW 51 da?" };
  if (an === o.kontext.drole) return { halt: "Das ist dein eigenes Profil." };
  const { josanRelaisAn } = await import("../smart/relaisRepository.js"); if (!josanRelaisAn()) return { halt: "Fragen an andere Abteilungen sind auf diesem Server noch nicht eingeschaltet." };
  const frage = txt(m[2]); const satz = frage[0].toUpperCase() + frage.slice(1);
  return { zeilen: [["An", DROLE_LABEL[an]], ["Frage", satz]], schritt: { porte: BUERO_TUER.FRAGEN, args: { an, frage: satz, profil: o.kontext.drole }, text: `Die Frage an ${DROLE_LABEL[an]} senden; die Antwort kommt zu dir zurück` } };
}

const PERIODE = new RegExp(`\\bvo[nm]\\s+(${TAGWORT})\\s+bis\\s+(?:zum\\s+)?(${TAGWORT})`, "iu");
const EIN_TAG = new RegExp(`\\b(?:am\\s+|für\\s+)?(${TAGWORT})`, "iu");
/** La période dite : un jour, « von … bis … », une KW, « nächste Woche ». Toujours bornée : le conducteur courant ne change pas. */
export function periodeLesen(satz, jetzt = new Date()) {
  const p = PERIODE.exec(satz); if (p) { const von = tagLesen(p[1], jetzt); let bis = tagLesen(p[2], jetzt); if (von && bis && bis < von && !/\d/.test(p[2])) bis = berlinTagPlus(bis, 7); return von && bis && bis >= von ? { von, bis } : null; }
  const heute = berlinTag(jetzt); const kw = kwIm(satz); const naechste = /\bnächste[rn]?\s+woche\b/iu.test(satz);
  if (kw != null || naechste || /\bdiese[rn]?\s+woche\b/iu.test(satz)) {
    let mo = heute; while (new Date(`${mo}T12:00:00Z`).getUTCDay() !== 1) mo = berlinTagPlus(mo, -1);
    if (naechste) mo = berlinTagPlus(mo, 7); if (kw != null) { let n = 0; while (isoWeek(new Date(`${mo}T12:00:00Z`)) !== kw && n < 53) { mo = berlinTagPlus(mo, 7); n += 1; } if (n >= 53) return null; }
    return { von: mo < heute ? heute : mo, bis: berlinTagPlus(mo, 6) };
  }
  const e = EIN_TAG.exec(satz); const t = e ? tagLesen(e[1], jetzt) : null; return t ? { von: t, bis: t } : null;
}
async function fahrzeugLesen(o) {
  const q = o.welt && o.welt.wissen ? o.welt.wissen.r_fuhrpark : null; if (!q || !Array.isArray(q.fahrzeuge)) return { halt: "Die Fahrzeuge sind nicht gelesen. Es wird nichts geändert." };
  const s = nurZeichen(o.satz); const f = q.fahrzeuge.filter((x) => x && !x.deletedAt && nurZeichen(x.kennzeichen).length >= 4 && s.includes(nurZeichen(x.kennzeichen))); const { personen, mehrdeutig } = personenImSatz(o.satz, maVon(o.welt)); const wann = periodeLesen(o.satz, o.jetzt);
  const zeilen = [...(personen.length === 1 ? [["Person", personen[0].name]] : []), ...(f.length === 1 ? [["Fahrzeug", f[0].kennzeichen]] : []), ...(wann ? [["Zeitraum", wann.von === wann.bis ? anzeigeTag(wann.von) : `${anzeigeTag(wann.von)} bis ${anzeigeTag(wann.bis)}`]] : [])];
  if (mehrdeutig.length) return { halt: homonym(mehrdeutig), zeilen };
  if (personen.length !== 1 || !personen[0].maId || f.length !== 1 || !wann) return { halt: "Josan braucht eine Person, ein Kennzeichen und den Zeitraum. Zum Beispiel: Weise Max Muster das Fahrzeug B-AB 123 zu, von Montag bis Freitag", zeilen };
  const { zuordnungPeriodeFehler, fuehrerscheinSperrTextFuerZeitraum, fahrzeugNutzungssperre } = await import("../fuhrpark/logic.js");
  // Les mêmes règles que la porte, dites avant le oui ; la porte les rejoue sur l'état du moment.
  const nein = fuehrerscheinSperrTextFuerZeitraum((q.fuehrerscheine || {})[personen[0].maId], personen[0].name, wann.von, wann.bis) || fahrzeugNutzungssperre(f[0], new Date(wann.von)) || fahrzeugNutzungssperre(f[0], new Date(wann.bis)) || zuordnungPeriodeFehler({ mitarbeiterId: personen[0].maId, von: wann.von, bis: wann.bis, fahrzeugId: f[0].id, zuordnungen: q.zuordnungen });
  if (nein) return { halt: nein, zeilen };
  return { zeilen, schritt: { porte: BUERO_TUER.FAHRZEUG, args: { fahrzeugId: f[0].id, mitarbeiterId: personen[0].maId, mitarbeiterName: personen[0].name, zeitVon: wann.von, bis: wann.bis, ruf: rufNeu(), profil: o.kontext.drole, schreibRechte: (sdVon(o.welt) || {}).schreibrechte || null }, text: `${personen[0].name} für diesen Zeitraum als Fahrer eintragen` } };
}

// ---- des nouvelles, une par personne (la cloche ; le retour propose une seconde nouvelle) ----
/** leute : [{ maId, name, text }]. Sans adresse sûre : nommé, et rien ne lui part. */
function nachrichten(leute, { kontext, welt, erinnern = false, zeilen, mitText = true }) {
  const wer = txt(kontext.person && kontext.person.name); const titel = erinnern ? "Erinnerung" : wer ? `Nachricht von ${wer}` : "Nachricht"; const da = new Map(); const ohne = [];
  for (const p of leute) {
    const gleich = maVon(welt).filter((m) => m && klein(m.name) === klein(p.name)); const id = txt(p.maId) || (gleich.length === 1 ? txt(gleich[0].id) : "");
    if (!id) { if (!ohne.includes(p.name)) ohne.push(p.name || "ohne Namen"); } else if (!da.has(id)) da.set(id, { ...p, id });
  }
  const ziel = [...da.values()]; const offen = ohne.length ? [`Bekommt nichts, weil keine eindeutige Person gefunden ist: ${ohne.join(", ")}`] : [];
  if (!ziel.length) return { halt: "Empfänger unbekannt: niemand bekäme die Nachricht.", zeilen, offen };
  return { offen, zeilen: [...zeilen, ...(mitText ? [[ziel.length === 1 ? "An" : `An (${ziel.length})`, ziel.map((p) => p.name).join(", ")], ["Text", ziel[0].text]] : ziel.map((p) => [p.name, p.text]))],
    schritte: ziel.map((p) => ({ porte: "sende", args: { an: `ma:${p.id}`, anName: p.name, typ: erinnern ? "erinnerung" : "mitteilung", titel, text: p.text, betreff: p.text }, text: `Senden an ${p.name}` })) };
}

async function rueckgabeLesen(o) {
  const m = o.welt && o.welt.wissen ? o.welt.wissen.r_material : null; if (!m || !Array.isArray(m.inventar)) return { halt: "Das Material ist nicht gelesen. Es wird nichts gesendet." };
  const [{ materialRueckgabeQuelle }, { traegerAnteile }] = await Promise.all([import("../../lib/vorschau/material.js"), import("../material/logic.js")]);
  const ueber = materialRueckgabeQuelle({ inventar: m.inventar, bewegungen: m.bewegungen, weeks: (o.welt.data && o.welt.data.weeks) || [], rueckgaben: m.rueckgaben || [], jetzt: o.jetzt }); if (!ueber) return { halt: "Das Material ist nicht gelesen. Es wird nichts gesendet." };
  const { personen, mehrdeutig } = personenImSatz(o.satz, maVon(o.welt)); if (mehrdeutig.length) return { halt: homonym(mehrdeutig) };
  const je = new Map();
  for (const x of ueber) for (const a of traegerAnteile(m.bewegungen, { artikelId: x.id.split("|")[0], baustelle: x.baustelle || "—", menge: 1e9 }).anteile) {
    if (!txt(a.name) || (personen.length && !personen.some((p) => klein(p.name) === klein(a.name)))) continue;
    const k = klein(a.name); if (!je.has(k)) je.set(k, { name: txt(a.name), maId: txt(a.bewegung && a.bewegung.empfaengerId), dinge: [] }); je.get(k).dinge.push(`${a.menge} × ${x.name}${x.baustelle ? ` (${x.baustelle})` : ""}`);
  }
  if (!je.size) return { halt: ueber.length ? "Zu den überfälligen Rückgaben steht keine passende Person im Material." : "Keine Rückgabe ist überfällig." };
  return nachrichten([...je.values()].map((p) => ({ ...p, text: `Bitte zurückgeben: ${p.dinge.join(", ")}` })), { ...o, erinnern: true, zeilen: [], mitText: false });
}

async function besatzungLesen(o) {
  const q = o.welt && o.welt.wissen ? o.welt.wissen.r_fahrgemeinschaften : null; if (!Array.isArray(q)) return { halt: "Die Fahrgemeinschaften sind nicht gelesen. Es wird nichts gesendet." };
  const i = o.satz.search(/:\s/u); const kopf = i > 0 ? o.satz.slice(0, i) : o.satz; const eigen = i > 0 ? txt(o.satz.slice(i + 1)) : ""; const p = periodeLesen(kopf, o.jetzt); const heute = berlinTag(o.jetzt);
  const { personen, mehrdeutig } = personenImSatz(kopf, maVon(o.welt)); if (mehrdeutig.length) return { halt: homonym(mehrdeutig) };
  const leute = (f) => [f.fahrer, ...(f.mitfahrer || [])].filter((x) => x && txt(x.name)); const tag = (f) => txt(f.datum).slice(0, 10);
  const l = q.filter((f) => f && !f.deletedAt && ["Bestätigt", "Problem", "Änderung erforderlich"].includes(f.status || "Bestätigt") && tag(f) >= heute && (!p || (tag(f) >= p.von && tag(f) <= p.bis)) && (personen.length ? personen.every((x) => leute(f).some((y) => klein(y.name) === klein(x.name))) : txt(f.baustelle) && klein(kopf).includes(klein(f.baustelle)))).sort((a, b) => tag(a).localeCompare(tag(b)));
  if (!personen.length && !l.length) return { halt: "Nenn eine Person aus dem Auto oder die Baustelle. Zum Beispiel: Informiere die Besatzung von Max Muster am Montag: Treffpunkt ist um 5 Uhr" };
  if (!l.length) return { halt: "Für diesen Tag steht keine Fahrgemeinschaft im Plan." };
  if (l.length > 1 && (!p || tag(l[1]) === tag(l[0]) || p.von !== p.bis)) return { halt: `Mehrere Autos passen: ${l.slice(0, 4).map((f) => `${anzeigeTag(tag(f))}, ${txt((f.fahrer || {}).name) || "Fahrer offen"}`).join(" · ")}. Nenn bitte den Tag und eine Person.` };
  const f = l[0]; const standard = [`Deine Fahrt am ${anzeigeTag(tag(f))} nach ${txt(f.baustelle)}`, f.abfahrtZeit ? `Abfahrt ${txt(f.abfahrtZeit)} Uhr` : "", f.treffpunkt ? `Treffpunkt ${txt(f.treffpunkt)}` : "", (f.fahrer || {}).name ? `Fahrer ${txt(f.fahrer.name)}` : ""].filter(Boolean).join(", ");
  return nachrichten(leute(f).map((x) => ({ name: txt(x.name), maId: txt(x.maId), text: eigen || standard })), { ...o, zeilen: [["Fahrt", `${anzeigeTag(tag(f))}, ${txt(f.baustelle)}`]] });
}

const PLAN_WAS = [[/^(?:bitte\s+)?(?:kopier|übernimm)\S*\b.*\b(?:woche|kw)\b/iu, "Woche kopieren"], [/^(?:bitte\s+)?(?:kopier|duplizier)/iu, "Tag kopieren"], [/^(?:bitte\s+)?(?:füll|besetz)\S*\b.*\b(?:posten|offene|woche|kw|lücken)\b/iu, "Offene Posten füllen"], [/^(?:bitte\s+)?(?:such|find)\S*\b.*\bersatz\b/iu, "Ersatz suchen"]];
/** L'écran le permet aussi : le même droit d'écriture que ses boutons (la porte et le serveur jugent encore après). */
const darf = (bereiche, kontext) => (bereiche || []).some((b) => { try { return darfSchreiben(b, kontext.drole, kontext.schreibRechte || undefined); } catch { return false; } });
const planWas = (s) => (PLAN_WAS.find(([re]) => re.test(s)) || [])[1] || null;

/** `auftrag` : la ligne du catalogue d'autonomie (vollHandeln.js) ; `ansichten` : l'un de ces écrans doit être dans le menu du profil ; `recht` : et l'un de ces droits d'écriture. */
const GESTEN = Object.freeze([
  { id: "ist", titel: "Ist-Zeiten anfordern", auftrag: "erinnern", ansichten: ["plan", "lohnauto"], recht: ["plan", "lohn"], re: /^(?:bitte\s+)?(?:fordere|mahne|erinnere)\b.*(?:\bist-?zeit|\barbeitszeit|\bstundenzettel)/iu, lesen: istLesen },
  { id: "beleg", titel: "Tankbelege anfordern", auftrag: "erinnern", ansichten: ["fuel"], recht: ["kraftstoff", "lohn"], re: /^(?:bitte\s+)?(?:fordere|mahne)\b.*(?:\btankbeleg|\b(?:fehlenden?|offenen?)\s+belege?\b)/iu, lesen: belegLesen },
  { id: "ln", titel: "Leistungsnachweise anmahnen", auftrag: "erinnern", ansichten: ["ln"], recht: ["ln", "ln_anforderung"], re: /^(?:bitte\s+)?(?:fordere\b(?!.*unterschrift).*(?:\bfehlend|\boffen|\balle\b)|mahne\b).*(?:\bleistungsnachweis|\blns?\b)/iu, lesen: lnLesen },
  { id: "aufgabe", titel: "Aufgabe zuweisen", auftrag: "aufgabe-zuweisen", ansichten: ["todos"], re: AUFGABE, lesen: aufgabeLesen },
  { id: "frist", titel: "Aufgabe verschieben", auftrag: "aufgabe-zuweisen", ansichten: ["todos"], re: /^(?:bitte\s+)?verschieb\S*\s+(?:die\s+|eine\s+)?aufgabe\b/iu, lesen: fristLesen },
  { id: "fragen", titel: "Andere Abteilung fragen", auftrag: "nachricht-senden", ansichten: null, re: /^(?:bitte\s+)?frage?\b.*\babteilung\b|^(?:bitte\s+)?frage?\s+(?:bitte\s+)?(?:die|den|das|bei|beim|im)\b/iu, passt: (s) => /\bandere\s+abteilung\b/iu.test(s) || !!(FRAGEN.exec(s) && abteilungIm(FRAGEN.exec(s)[1])), lesen: fragenLesen },
  { id: "fahrzeug", titel: "Fahrzeug zuweisen", auftrag: "fahrzeug-zuweisen", ansichten: ["fzzuord", "fzliste"], recht: ["fuhrpark"], re: /^(?:bitte\s+)?(?:weise|gib|teile)\b.*\b(?:fahrzeug|auto|wagen|transporter|bus)\b/iu, lesen: fahrzeugLesen },
  { id: "rueckgabe", titel: "Rückgabe anmahnen", auftrag: "erinnern", ansichten: ["matverfolgung", "material"], recht: ["material"], re: /^(?:bitte\s+)?(?:mahne|erinnere|fordere)\b.*\brückgaben?\b/iu, lesen: rueckgabeLesen },
  { id: "besatzung", titel: "Besatzung informieren", auftrag: "nachricht-senden", ansichten: ["fahrgemeinschaft"], recht: ["fahrgemeinschaft"], re: /^(?:bitte\s+)?(?:informiere?|benachrichtige?|schick\S*|sag\S*)\b.*\b(?:besatzung|mitfahrern?|fahrgemeinschaft)\b/iu, lesen: besatzungLesen },
]);

/** Sans nom, ces gestes écrivent à toutes les personnes concernées : un nom pas reconnu y arrête l'ordre. */
const EMPFAENGER = new Set(["ist", "beleg", "ln", "rueckgabe"]);
/** Première passe, synchrone. `null` : une autre phrase, ou AUS. */
export function bueroBefehl(roh, { welt = null, kontext = null, jetzt = new Date() } = {}) {
  if (!kontoHandelnAn() || !kontext || !kontext.drole) return null;
  const d = satzAufDeutsch(roh, { namen: maVon(welt).map((m) => m && m.name), orte: orteIm(welt) });   // fr, en, tr, pl, ro : la même phrase en allemand, puis les mêmes règles
  const satz = d ? d.satz : txt(roh); if (ICH.test(satz)) return null; const was = planWas(satz); const menue = (() => { try { return ansichtenVon(kontext.drole) || []; } catch { return []; } })();
  if (was) {
    if (!menue.includes("plan") || !darf(["plan"], kontext)) return null;                 // le chemin d'hier dit le refus de la navigation
    const kw = kwIm(satz) ?? (/\bwoche\s+(\d{1,2})\b/iu.exec(satz) || [])[1]; const w = kw == null ? null : wocheFinden(welt, { kw: Number(kw) }, jetzt);
    const t = "Den Satz an den Planungsassistenten geben: dort steht die Vorschau, und dort sagst du Ja";
    return { titel: "Im Plan vorbereiten", fehlt: [], lesart: { roh: satz }, wartetAufJa: true, pruefungen: [], entwurf: { art: "plan-satz", zeilen: [["Was", was], ["Satz", satz], ...(w ? [["Woche", `KW ${kwVon(w)}`]] : [])] },
      auftrag: { id: "oeffnen", titel: "Im Plan vorbereiten", stufe: STUFE.ZEIGEN, schritte: [{ porte: BUERO_TUER.PLAN, args: { satz, weekTag: w ? w.tag : null }, text: t }], vorschau: [t, VERLAUF] } };
  }
  const g = GESTEN.find((x) => x.re.test(satz) && (!x.passt || x.passt(satz))); if (!g) return null;
  const schirm = (g.ansichten || []).find((a) => menue.includes(a)) || null;
  const platz = `${g.titel}: Empfänger und Text stehen auf der Karte`;
  const b = { titel: g.titel, fehlt: [], lesart: { roh: satz }, buero: { id: g.id, satz, unklar: (d && d.unklar[0]) || (EMPFAENGER.has(g.id) ? unbekannt(satz, welt) : null), fremd: (!!g.ansichten && !schirm) || (!!g.recht && !darf(g.recht, kontext)) }, wartetAufJa: true, entwurf: { art: "buero", zeilen: [] }, pruefungen: [],
    auftrag: { id: g.auftrag, titel: g.titel, stufe: STUFE.AUSFUEHREN, schritte: [{ porte: "", args: {}, text: platz }], vorschau: [platz, VERLAUF] } };
  const v = vollBefehl(b, { welt, schirm });
  return { ...v, blockiert: true, entwurf: b.entwurf, pruefungen: [...(v.pruefungen || []).filter((p) => p.art === "autonomie"), { art: "buero", stand: "offen", text: "Josan liest nach …" }] };
}

/** Deuxième passe : ce qui manque, chez qui ; l'ordre s'ouvre au oui. Rien n'est écrit. `lesen` : bancs. */
export async function bueroLesen(befehl, { welt = null, kontext = null, jetzt = new Date(), lesen = null } = {}) {
  const b = befehl && befehl.buero; if (!b) return befehl;
  const g = GESTEN.find((x) => x.id === b.id); const autonomie = (befehl.pruefungen || []).filter((p) => p && p.art === "autonomie");
  const nurVorbereitet = !befehl.auftrag || /:vorbereitet$/.test(txt(befehl.auftrag.id));
  let r;
  if (b.fremd) r = { halt: "Das gehört nicht zu deinem Bereich." };
  else if (b.unklar) r = { halt: unbekanntText(b.unklar) };
  else { try { r = await g.lesen({ satz: b.satz, welt, kontext, jetzt, lesen: { ...STANDARD_LESEN, ...(lesen || {}) } }); } catch { r = { halt: NICHT_GELESEN }; } }
  const pruefungen = [...(r.halt && !nurVorbereitet ? [] : autonomie), ...(r.offen || []).map((text) => ({ art: "offen", stand: "offen", text })), ...(r.halt ? [{ art: "halt", stand: nurVorbereitet && !b.fremd ? "offen" : "verweigert", text: r.halt }] : [])];
  const entwurf = { art: "buero", zeilen: r.zeilen || [] };
  if (nurVorbereitet) return { ...befehl, blockiert: !befehl.auftrag || b.fremd, entwurf, pruefungen };
  const schritte = r.schritte || (r.schritt ? [r.schritt] : []);
  if (r.halt || !schritte.length) return { ...befehl, blockiert: true, entwurf, pruefungen };
  return { ...befehl, blockiert: false, entwurf, pruefungen, auftrag: { ...befehl.auftrag, schritte, vorschau: [...schritte.map((x) => x.text), VERLAUF] } };
}
const STANDARD_LESEN = Object.freeze({
  ist: () => stand("state:ist"), ln: () => stand("state:ln"),
  todos: async (drole) => { const { koordinationRepository } = await import("../koordination/repository.js"); const s = await koordinationRepository.uebersicht({ drole }); return s && !s.leseFehler && Array.isArray(s.todos) ? s.todos : null; },
});

// ---- les portes ---------------------------------------------------------------
const nein = (code, text) => ({ ok: false, refus: { code, text } });
const RUECKNAHME = "Über Josan zurückgenommen";
/** AUS : `tueren` lui-même. Chaque porte est l'écriture que l'écran du module fait déjà. */
export function mitBueroTueren(tueren) {
  if (!tueren || typeof tueren !== "object" || !kontoHandelnAn()) return tueren;
  const anf = async () => (await import("../anforderungen/anforderungen.js")).anforderungenRepository;
  const lnR = async () => (await import("../ln/anfrageRepository.js")).lnAnfrageRepository;
  const koord = async () => (await import("../koordination/repository.js")).koordinationRepository;
  const fuhr = async () => (await import("../fuhrpark/repository.js")).fuhrparkRepository;
  return {
    ...tueren,
    [BUERO_TUER.BITTEN]: async ({ bitten: l = [] } = {}) => {
      const { bittenSenden } = await import("../planenSmart/gemeinsam/bitte.js"); const repo = await anf(); const neu = [];
      const r = await bittenSenden(l, async (a) => { const x = await repo.stellen(a); if (!(x && x.neu === false)) neu.push(a.id); return x; });
      const hinweis = [r.schon.length ? `Heute schon gefragt: ${r.schon.join(", ")}` : "", r.ohneKonto.length ? `Ohne Konto in der App, nicht erreicht: ${r.ohneKonto.join(", ")}` : "", r.fehler.length ? `Nicht gesendet: ${r.fehler.map((f) => f.name).join(", ")} (${[...new Set(r.fehler.map((f) => f.text))].join(", ")})` : ""].filter(Boolean).join(" · ") || null;
      return r.gesendet.length || (r.schon.length && !r.fehler.length) ? { ok: true, ids: neu, hinweis } : nein("nicht_gesendet", hinweis || "Es wurde nichts gesendet.");
    },
    bittenZurueck: async ({ ergebnis } = {}) => {
      const ids = (ergebnis && ergebnis.ids) || []; if (!ids.length) return nein("nichts", "Hier ist nichts zurückzunehmen: die Anfragen waren schon vorher gestellt.");
      const repo = await anf(); let offen = 0; for (const id of ids) { try { await repo.zurueckziehen(id); } catch { offen += 1; } }
      return offen ? nein("teilweise", `${offen} von ${ids.length} Anfragen ließen sich nicht zurückziehen.`) : { ok: true };
    },
    [BUERO_TUER.LN]: async ({ boxen = [], von: wer = null } = {}) => {
      const repo = await lnR(); const vorher = new Set((await repo.list()).filter((a) => a && a.status === "offen").map((a) => a.key)); const neu = []; const weg = []; let grund = null;
      for (const { von, ...b } of boxen) { try { await repo.anfordern({ ...b, von, wer, clientRequestId: `josan:${b.key}:${berlinTag(new Date())}` }); if (!vorher.has(b.key)) neu.push(b.key); } catch (e) { weg.push(b.titel); grund = txt(e && e.message) || null; } }
      if (weg.length === boxen.length) return nein("nicht_gesendet", grund || "Es wurde nichts gesendet.");
      const erinnert = boxen.filter((b) => vorher.has(b.key) && !weg.includes(b.titel)).map((b) => b.titel);
      return { ok: true, keys: neu, hinweis: [erinnert.length ? `War schon angefordert, jetzt erinnert: ${erinnert.join(", ")}` : "", weg.length ? `Nicht gesendet: ${weg.join(", ")}` : ""].filter(Boolean).join(" · ") || null };
    },
    lnAnmahnenZurueck: async ({ ergebnis } = {}) => {
      const keys = (ergebnis && ergebnis.keys) || []; if (!keys.length) return nein("nichts", "Eine Erinnerung an eine ältere Anforderung lässt sich nicht zurücknehmen.");
      const repo = await lnR(); for (const key of keys) await repo.erledigen({ key, grund: RUECKNAHME }); return { ok: true };
    },
    [BUERO_TUER.AUFGABE]: async ({ an, titel, bis, profil, ruf } = {}) => {
      const t = await (await koord()).todoSpeichern({ titel, besitzerRolle: an, deadline: bis, prioritaet: "wichtig", quelle: "zugewiesen", zugewiesenVon: profil, gesetztVon: profil, clientRequestId: ruf || null });
      return { ok: true, id: t.id, hinweis: t.glockeFehler ? "Die Aufgabe steht, aber die Abteilung ist noch nicht benachrichtigt." : null };
    },
    aufgabeWeg: async ({ profil, ergebnis } = {}) => {
      const repo = await koord(); const s = await repo.uebersicht({ drole: profil }); if (s.leseFehler) return nein("nicht_gelesen", "Die Aufgaben sind nicht gelesen. Es wird nichts geändert.");
      const t = s.todos.find((x) => x.id === (ergebnis && ergebnis.id)); if (!t) return nein("weg", "Diese Aufgabe gibt es nicht mehr.");
      if (!["offen", "zugewiesen"].includes(t.status)) return nein("begonnen", "Diese Aufgabe wird schon bearbeitet. Sprich bitte mit der Abteilung.");
      await repo.todoLoeschen(t.id, RUECKNAHME, { rolle: profil }); return { ok: true };
    },
    [BUERO_TUER.FRIST]: async ({ id, bis } = {}) => { await (await koord()).todoSpeichern({ id, deadline: bis }); return { ok: true }; },
    aufgabeFristZurueck: async ({ id, bis, vorher, profil } = {}) => {
      const repo = await koord(); const s = await repo.uebersicht({ drole: profil }); const t = s.leseFehler ? null : s.todos.find((x) => x.id === id);
      if (!t || t.deadline !== bis) return nein("geaendert", "Die Frist wurde inzwischen geändert. Es wird nichts überschrieben.");
      await repo.todoSpeichern({ id, deadline: vorher }); return { ok: true };
    },
    [BUERO_TUER.FRAGEN]: async ({ an, frage, profil, von: wer } = {}) => {
      const [{ josanRelaisStellen }, { relaisId }] = await Promise.all([import("../smart/relaisRepository.js"), import("../../lib/assistent/staffelstab.js")]); const id = relaisId(profil, an, frage);
      await josanRelaisStellen({ id, an: `dispo:${an}`, text: frage, vonLabel: wer }); return { ok: true, id };
    },
    abteilungFragenZurueck: async ({ ergebnis } = {}) => {
      const { josanRelaisZurueckziehen } = await import("../smart/relaisRepository.js");
      return (await josanRelaisZurueckziehen(ergebnis && ergebnis.id)) ? { ok: true } : nein("beantwortet", "Diese Frage ist schon beantwortet oder zurückgenommen.");
    },
    [BUERO_TUER.FAHRZEUG]: async ({ fahrzeugId, mitarbeiterId, mitarbeiterName, zeitVon, bis, profil, schreibRechte, ruf } = {}) => {
      await (await fuhr()).zuordnungPeriodeSpeichern({ fahrzeugId, mitarbeiterId, mitarbeiterName, von: zeitVon, bis, akteur: profil, rolle: profil, schreibRechte, clientRequestId: ruf });
      return { ok: true, ruf };
    },
    fahrzeugPeriodeWeg: async ({ profil, schreibRechte, ergebnis } = {}) => {
      const repo = await fuhr(); const d = await repo.uebersicht(); const z = ((d && d.zuordnungen) || []).find((x) => x && x.clientRequestId && x.clientRequestId === (ergebnis && ergebnis.ruf));
      if (!z) return nein("weg", "Dieser Eintrag ist nicht mehr da."); await repo.zuordnungPeriodeLoeschen({ id: z.id, rolle: profil, schreibRechte, grund: RUECKNAHME }); return { ok: true };
    },
    [BUERO_TUER.PLAN]: async ({ satz, weekTag } = {}) => {
      const { satzAblegen } = await import("../../lib/planung/satzPost.js");
      if (typeof tueren.gehZu !== "function" || !satzAblegen(satz)) return nein("ohne_tuer", "Der Plan lässt sich von hier nicht öffnen.");
      return tueren.gehZu({ view: "plan", ...(weekTag ? { weekTag } : {}) }) === false ? nein("ohne_tuer", "Der Plan lässt sich von hier nicht öffnen.") : { ok: true };
    },
  };
}
