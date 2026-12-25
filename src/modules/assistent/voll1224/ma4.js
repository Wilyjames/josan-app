// ============================================================
//  MA-3 (24.12.2026) — LES RÉPONSES DE LA PERSONNE, DITES : « Ich kann morgen nicht kommen, weil … », « Ich weiß noch nicht, ob ich morgen kommen
//  kann », « Ich komme morgen doch », « Ich fahre morgen (nicht) mit », « Ich nehme den Tausch an ». Mesuré : 48 phrases sur 62 n'avaient pas de carte.
//  Toujours pour SOI. `lesen` n'écrit rien ; portes : ma4Tueren.js, celles des boutons (planGesten.js, MaSonstigeAntraege).
// ============================================================
import { txt, klein, periodeLesen, EIN_TAG, rufNeu } from "../handelnBueroHilfe.js"; import { anzeigeTag, berlinTag, dayDate, dateLabel, DAYS } from "../../../lib/dates.js";
/** Was sich gerade nicht lesen lässt, geht als Nachricht an die Disposition (hier, weil ma5 und ma6 es beide brauchen ; so rufen sie sich nicht im Kreis). */
export async function alsNachricht(o, was) { const r = await (await import("./ma2.js")).nachrichtLesen(o); return { ...r, offen: [`${was} gerade nicht gelesen. Darum geht es als Nachricht an die Disposition.`, ...(r.offen || [])] }; }

export const MA4_TUER = Object.freeze({ ABLEHNEN: "maSchichtAblehnen", UNSICHER: "maSchichtNochUnsicher", ABSAGE: "maAbsage", DOCH: "maDochKommen", FAHRT_JA: "maMitfahrtJa", FAHRT_NEIN: "maMitfahrtNein", FAHRT_PROBLEM: "maMitfahrtProblem", TAUSCH_ANTWORT: "maTauschAntwort" });
const PLAN_FEHLT = { halt: "Dein Plan lädt gerade nicht. Es wird nichts gesendet." };
export const kahl = (s) => txt(s).replace(/^(?:(?:josan|w[iy]l+(?:[iy]e?|ey))[,:]?\s+|bitte\s+|(?:ok|okay|so|ja|nein|hallo|hi|moin|sorry|leider|entschuldigung|guten\s+(?:morgen|tag|abend))[\s,.!]+)+/iu, "").replace(/[\s.!]+$/u, "");
export const nenn = (x) => [anzeigeTag(x.tag), txt(x.e.von) && txt(x.e.bis) ? `${x.e.von}–${x.e.bis}` : txt(x.e.uhrzeit), txt(x.e.baustelle)].filter(Boolean).join(" · ");
/** Le motif : après « : », derrière « weil / wegen / denn / da », ou la phrase qui suit une virgule. Pas le jour (« am 4.1. ab » : « Grund : Ab »), pas la demande elle-même. */
export function grundAus(satz) {
  const s = kahl(satz); let m = /:\s+(.+)$/u.exec(s) || /\b((?:weil|wegen|denn)\b.+)$/iu.exec(s); let g = txt(m && m[1]);
  if (!g) { m = /^.{6,}?(?:[,;]|[^\d\s]\.)\s+(.+)$/u.exec(s); g = txt(m && m[1]); if (/^(?:ob|dass|wann|wo|bitte|danke)\b/iu.test(g)) g = ""; }
  return g ? `${g[0].toUpperCase()}${g.slice(1)}`.replace(/[\s.!]+$/u, "") : "";
}
/** Mes Schichten à venir (ou commencées), pour le jour dit ; sans jour, la prochaine. */
export async function meineKommende(o, { alleImZeitraum = false } = {}) {
  const M = o.welt && o.welt.ma; const [{ meine }, { selbstAntwortErlaubt }] = await Promise.all([import("./ma.js"), import("../../bestaetigung/logic.js")]); const alle = meine(M); if (!alle || !txt(M.maId)) return PLAN_FEHLT;
  const kopf = kahl(o.satz).replace(/(?::\s|\b(?:weil|wegen|denn)\b).*$/iu, ""), wann = periodeLesen(kopf, o.jetzt); const l = alle.filter((x) => selbstAntwortErlaubt(x.e, x.week.monday, o.jetzt) && !(M.fehlt && M.fehlt(dayDate(x.week.monday, x.e.tag))) && (!wann || (x.tag >= wann.von && x.tag <= wann.bis)));
  if (!l.length) return { halt: wann ? `${wann.von === wann.bis ? `Am ${anzeigeTag(wann.von)}` : "In dieser Zeit"} steht keine Schicht von dir im Plan.` : "In deinem Plan steht keine kommende Schicht.", keine: true, wann, M };
  const ort = l.filter((x) => txt(x.e.baustelle) && klein(kopf).includes(klein(x.e.baustelle))), nimm = ort.length ? ort : l; return { M, wann, x: nimm[0], liste: alleImZeitraum && wann ? nimm : [nimm[0]] };
}
const standVon = async (o, l) => { const s = await o.lesen.maBestaetigung([...new Map(l.map((x) => [x.week.tag, x.week])).values()]); return s ? (x) => ((s.get(x.week.tag) && s.get(x.week.tag).get(x.e.id)) || { st: "offen" }).st : null; };
const SCHON_AB = "Diese Schicht hast du schon abgelehnt. Kannst du doch, sag: Ich komme doch";

// ---- 1. je ne peux pas venir -----------------------------------------------------------------
/** Encore sans réponse → « Ablehnen » (la Bestätigung). Déjà confirmée, ou plan pas encore envoyé → « Kann nicht » : le mot au bureau et sa cloche. */
async function absageLesen(o) {
  const r = await meineKommende(o, { alleImZeitraum: true }); if (r.halt) return r.keine && r.wann ? { halt: `${r.halt} Es gibt nichts abzusagen.` } : r; const { M, liste } = r, st = await standVon(o, liste); if (!st) return { halt: "Deine Bestätigungen laden gerade nicht. Es wird nichts gesendet." };
  const offen = liste.filter((x) => st(x) !== "abgelehnt"), zeilen = liste.map((x) => ["Schicht", nenn(x)]); if (!offen.length) return { halt: SCHON_AB, fertig: true, zeilen };
  const grund = grundAus(o.satz); if (!grund) return { halt: `Warum kannst du nicht? Die Einsatzleitung braucht den Grund. Zum Beispiel: Ich kann ${txt((EIN_TAG.exec(kahl(o.satz)) || [])[1]).replace(/^(?=\d|\p{L}+(?:tag|woch|abend)$)/iu, "am ").replace(/ \p{Ll}(?=\p{L}+$)/u, (x) => x.toUpperCase()) || "morgen"} nicht kommen, weil ich einen Arzttermin habe`, zeilen: [...zeilen, ["Grund", "fehlt"]] };
  return { zeilen: [...offen.map((x) => ["Schicht", nenn(x)]), ["Grund", grund]], offen: ["Die Einsatzleitung plant dann um."],
    schritte: offen.map((x) => { const nur = st(x) !== "bestaetigt" && (!M.frei || M.frei(x.week)); return { porte: nur ? MA4_TUER.ABLEHNEN : MA4_TUER.ABSAGE, args: { weekTag: x.week.tag, sid: x.e.id, grund, ruf: rufNeu() }, text: `${nur ? "Schicht ablehnen" : "Absagen, die Einsatzleitung informieren"}: ${nenn(x)}` }; }) };
}
// ---- 2. je ne sais pas encore ------------------------------------------------------------------
async function unsicherLesen(o) {
  const r = await meineKommende(o); if (r.halt) return r; const { M, x } = r, zeilen = [["Schicht", nenn(x)], ["Deine Antwort", "Noch unsicher"]]; if (M.frei && !M.frei(x.week)) return { halt: "Der Plan für diesen Tag ist noch nicht an dich gesendet. Sobald er da ist, kannst du antworten.", zeilen };
  const st = await standVon(o, [x]); if (!st) return { halt: "Deine Bestätigungen laden gerade nicht. Es wird nichts gesendet." }; const s = st(x); if (s === "pendeln") return { halt: "Das steht schon so im Plan: noch unsicher.", fertig: true, zeilen };
  if (s === "abgelehnt") return { halt: SCHON_AB, zeilen }; return { zeilen, offen: [...(s === "bestaetigt" ? ["Du hattest diese Schicht schon bestätigt. Danach gilt: noch unsicher."] : []), "Du kannst danach jederzeit bestätigen oder absagen."], schritt: { porte: MA4_TUER.UNSICHER, args: { weekTag: x.week.tag, sid: x.e.id }, text: `„Noch unsicher“ antworten: ${nenn(x)}` } };
}
// ---- 3. finalement si --------------------------------------------------------------------------
async function dochLesen(o) {
  const r = await meineKommende(o); if (r.halt) return r; const { x } = r; return { zeilen: [["Schicht", nenn(x)], ["Meldung", "Ich kann doch kommen"]], offen: ["Hat die Einsatzleitung schon Ersatz gefunden, meldet sie sich."], schritt: { porte: MA4_TUER.DOCH, args: { weekTag: x.week.tag, sid: x.e.id, ruf: rufNeu() }, text: "Der Einsatzleitung melden, dass du doch kommst" } };
}
/** Le texte que l'écran écrit sous une Absage ou un « doch » : chantier, jour, date (planGesten.js). */
export const schichtText = (x) => { const dd = x.week && x.week.monday ? dayDate(x.week.monday, x.e.tag) : null; return `${x.e.baustelle} · ${DAYS[x.e.tag]}${dd ? ` ${dateLabel(dd)}` : ""}`; };

// ---- 4. le covoiturage ----------------------------------------------------------------------------
const fahrtLesen = (art) => async (o) => {
  const M = o.welt && o.welt.ma; if (!M || !txt(M.maId)) return PLAN_FEHLT; const heute = berlinTag(o.jetzt), wann = periodeLesen(kahl(o.satz).replace(/:\s.*$/u, ""), o.jetzt); const l = await o.lesen.maFahrten({ maId: M.maId, name: M.name }); if (!Array.isArray(l)) return { halt: "Deine Mitfahrten laden gerade nicht. Es wird nichts gesendet." };
  const da = l.filter((f) => f.datum >= heute && (!wann || (f.datum >= wann.von && f.datum <= wann.bis))), f = da[0]; if (!f && art === "problem" && grundAus(o.satz)) return { zeilen: [["An", "Disposition"], ["Text", `${kahl(o.satz)}.`]], offen: ["Eine gesendete Nachricht lässt sich nicht zurückholen."], schritt: { porte: "maNachricht", args: { text: `${kahl(o.satz)}.`, thema: "problem", ruf: rufNeu() }, text: "Die Nachricht an die Disposition senden" } }; if (!f) return { halt: wann ? `Am ${anzeigeTag(wann.von)} ist keine Fahrgemeinschaft für dich eingetragen.` : "Für dich ist keine kommende Fahrgemeinschaft eingetragen." };
  const zeilen = [["Fahrt", [anzeigeTag(f.datum), f.baustelle].filter(Boolean).join(" · ")], [f.binFahrer ? "Du" : "Fahrer", f.binFahrer ? "fährst" : f.fahrer || "offen"]], args = { fgId: f.id, datum: f.datum, baustelle: f.baustelle };
  if (art === "ja") return f.zugesagt ? { halt: "Das hast du schon bestätigt.", fertig: true, zeilen } : { zeilen: [...zeilen, ["Deine Antwort", "Ich komme mit"]], schritt: { porte: MA4_TUER.FAHRT_JA, args, text: "Die Mitfahrt bestätigen" } };
  const grund = grundAus(o.satz), bsp = art === "nein" ? "Ich fahre morgen nicht mit, weil ich selbst fahre" : "Problem mit der Fahrt morgen: der Treffpunkt ist gesperrt"; if (!grund) return { halt: `${art === "nein" ? "Warum fährst du nicht mit?" : "Was ist das Problem?"} Zum Beispiel: ${bsp}`, zeilen: [...zeilen, ["Grund", "fehlt"]] };
  if (art === "nein" && f.abgesagt) return { halt: "Diese Mitfahrt hast du schon abgesagt.", fertig: true, zeilen };
  return art === "nein" ? { zeilen: [...zeilen, ["Grund", grund]], offen: ["Deine Schicht bleibt bestehen. Nur die Mitfahrt ist abgesagt."], schritt: { porte: MA4_TUER.FAHRT_NEIN, args: { ...args, grund }, text: "Die Mitfahrt absagen; die Planung organisiert neu" } }
    : { zeilen: [...zeilen, ["Problem", grund]], schritt: { porte: MA4_TUER.FAHRT_PROBLEM, args: { ...args, grund }, text: "Das Problem mit der Fahrt melden" } };
};

// ---- 5. le collègue répond à un échange --------------------------------------------------------------
const tauschAntwortLesen = (ja) => async (o) => {
  const M = o.welt && o.welt.ma; if (!M || !txt(M.maId)) return { halt: "Dein Profil lädt gerade nicht. Es wird nichts gesendet." }; const l = await o.lesen.maTauschAnMich(M.maId); if (!Array.isArray(l)) return { halt: "Die Tauschanfragen an dich laden gerade nicht. Es wird nichts gesendet." };
  if (!l.length) return { halt: "Kein Kollege wartet auf deine Antwort zu einem Tausch." }; const s = klein(o.satz), nach = l.filter((t) => klein(t.von).split(/\s+/u).some((w) => w.length > 2 && s.includes(w))), t = (nach.length ? nach : l).length === 1 ? (nach.length ? nach : l)[0] : null;
  if (!t) return { halt: "Welcher Tausch? Mehrere Kollegen warten auf dich. Nenn bitte den Namen dazu.", zeilen: l.slice(0, 5).map((x) => ["Anfrage von", [x.von, x.schicht].filter(Boolean).join(" · ")]) }; const zeilen = [["Tausch mit", t.von], ["Schicht", t.schicht || "ohne Angabe"], ...(t.grund ? [["Sein Grund", t.grund]] : []), ["Deine Antwort", ja ? "Ja, ich tausche" : "Nein"]]; const grund = ja ? null : grundAus(o.satz);
  if (!ja && !grund) return { halt: "Warum geht es nicht? Zum Beispiel: Ich lehne den Tausch ab, weil ich an dem Tag selbst arbeite", zeilen: [...zeilen, ["Grund", "fehlt"]] };
  return { zeilen: [...zeilen, ...(grund ? [["Grund", grund]] : [])], offen: [ja ? "Danach entscheidet die Einsatzleitung. Diese Antwort lässt sich hier nicht zurückholen." : "Diese Antwort lässt sich hier nicht zurückholen."], schritt: { porte: MA4_TUER.TAUSCH_ANTWORT, args: { id: t.id, ja, grund }, text: ja ? "Dem Tausch zustimmen" : "Den Tausch ablehnen" } };
};

const FRAGE = /\?|^(?:wann|wo|wer|wie|was|warum|kann\s+ich|darf\s+ich|muss\s+ich|soll\s+ich)\b/iu;
const ANDERES = /(?:\b|\B(?=[äöüÄÖÜ]))(?:urlaub|krank(?!enhaus)\S*|vorschuss|tausch\S*|später|spaeter|pünktlich|früher|länger|mitfahr\S*|fahre?n?|auto|tank\S*|material|lesen|sehen|öffnen|finden|verstehen|nicht\s+mehr\s+krank)\b/iu;
const KOMMEN = "(?:kommen|arbeiten|antreten|da\\s+sein|dabei\\s+sein|erscheinen|zur\\s+(?:arbeit|schicht))";
const vor = (s) => kahl(s).replace(/(?::\s|,\s|\b(?:weil|wegen|denn)\b).*$/iu, "");
const ABSAGE = new RegExp(`^(?:ich\\s+)?(?:kann|schaffe?|schaff)\\b.*\\bnicht\\b(?:.*\\b${KOMMEN})?$|^ich\\s+komme\\b.*\\bnicht$|^ich\\s+(?:sage?|muss|möchte|will)\\b.*\\babsagen$|^ich\\s+sage?\\b.*\\bab$|^(?:ich\\s+)?lehne?\\b.*\\b(?:schicht|dienst)\\b.*\\bab$|^(?:sag|lehn)\\S*\\b.*\\b(?:schicht|dienst)\\b.*\\bab$`, "iu");
const DIREKT = /\b(?:absagen|ab)$/iu, NICHT_KRANK = /^ich\s+bin\s+nicht\s+krank\s+und\s+komme\b.*\bnicht$/iu;
const UNSICHER = /^(?:ich\s+(?:weiß|weiss)\s.*\bnicht\b.*\bob\b.*\b(?:kann|komme|kommen|arbeiten|schaffe)\b|ich\s+bin\s+(?:mir\s+)?(?:noch\s+)?(?:un|nicht\s+)sicher\b.*|(?:ich\s+komme\s+)?vielleicht\s+(?:komme\s+ich|kann\s+ich)\b.*|(?:die\s+)?(?:schicht|dienst)\b.*\bnoch\s+unsicher)/iu;
const DOCH = /^ich\s+(?:kann|komme|arbeite)\b.*\bdoch\b(?!.*\bnicht\b)/iu;
const MIT_JA = /^(?:ich\s+(?:fahre?|komme|möchte|will)\b.*\bmit(?:\s+(?:dem\s+)?(?:auto|bus|team)|fahren)?|(?:ich\s+)?(?:bestätige?|nehme?)\b.*\bmitfahrt\b.*)$/iu;
const MIT_NEIN = /^(?:ich\s+(?:fahre?|kann|möchte|will)\b.*\bnicht\b.*\bmit(?:fahren)?|ich\s+brauche\b.*\bkeine\s+mitfahr\S*|(?:ich\s+)?sage?\b.*\b(?:mitfahrt|fahrgemeinschaft)\b.*\bab|ich\s+fahre?\b.*\bselbst(?:er)?)$/iu;
const FAHRT_PROBLEM = /^(?:(?:ich\s+(?:habe|melde)\s+)?(?:ein\s+)?problem\S*\s+(?:mit|bei|in)\s+(?:der|meiner)\s+(?:fahrt|mitfahrt|fahrgemeinschaft)|(?:der|mein|unser)\s+fahrer\s+(?:kommt\s+nicht|ist\s+nicht\s+(?:da|gekommen)|fehlt|antwortet\s+nicht)|niemand\s+holt\s+mich\s+ab|ich\s+(?:wurde|werde|bin)\s+nicht\s+abgeholt|ich\s+kann\b.*\bnicht\s+(?:selbst\s+)?fahren)/iu;
const TAUSCH_JA = /^(?:(?:ich\s+)?(?:nehme?|stimme?|akzeptiere?|bestätige?|sage?)\b.*\btausch\b(?:.*\b(?:an|zu|ja))?|(?:ja\s+zum|ich\s+bin\s+(?:mit\s+dem|für\s+den))\s+tausch\b.*|ich\s+tausche\s+mit\s+\S+.*)$/iu;
const TAUSCH_NEIN = /^(?:(?:ich\s+)?(?:lehne?|sage?|will|möchte|kann)\b.*\btausch(?:en)?\b.*\b(?:ab|nein|nicht)|(?:ich\s+)?(?:will|möchte|kann)\b.*\bnicht\s+tauschen|nein\s+zum\s+tausch\b.*)$/iu;

const g = (id, titel, auftrag, test, lesen) => ({ id, titel, auftrag, re: { test: (s) => !FRAGE.test(kahl(s)) && test(vor(s), kahl(s)) }, lesen });
/** Lues avant les autres gestes : « Ich fahre morgen nicht mit » n'est pas une Absage de la Schicht. */
export const MA4_GESTEN = Object.freeze([
  g("ma_tausch_nein", "Tausch ablehnen", "tausch-antworten", (s) => TAUSCH_NEIN.test(s), tauschAntwortLesen(false)),
  g("ma_tausch_ja", "Tausch annehmen", "tausch-antworten", (s) => TAUSCH_JA.test(s) && !/\b(?:nicht|kein\S*|schicht\s+am)\b/iu.test(s), tauschAntwortLesen(true)),
  g("ma_fahrt_problem", "Problem mit der Fahrt", "fahrt-problem", (s) => FAHRT_PROBLEM.test(s), fahrtLesen("problem")),
  g("ma_fahrt_nein", "Mitfahrt absagen", "mitfahrt-antworten", (s) => MIT_NEIN.test(s), fahrtLesen("nein")),
  g("ma_fahrt_ja", "Mitfahrt bestätigen", "mitfahrt-antworten", (s) => MIT_JA.test(s) && !/\b(?:nicht|kein\S*|urlaub)\b/iu.test(s), fahrtLesen("ja")),
  g("ma_unsicher", "Noch unsicher", "schicht-antworten", (s, ganz) => UNSICHER.test(ganz) && !ANDERES.test(s), unsicherLesen),
  g("ma_doch", "Doch kommen", "schicht-antworten", (s) => DOCH.test(s) && !ANDERES.test(s), dochLesen),
  // sans motif, « Ich komme heute nicht » garde son dialogue (« Bist du krank? », unterwegsMa.js) ; « Nein, nicht krank » revient ici et le motif est demandé
  g("ma_absage", "Schicht absagen", "schicht-antworten", (s, ganz) => (ABSAGE.test(s) ? DIREKT.test(s) || !!grundAus(ganz) : NICHT_KRANK.test(ganz)) && !ANDERES.test(s.replace(/\bnicht\s+krank\b/iu, "")) && !/\bich\s+(?:bin\s+(?!nicht)(?:\S+\s+)?krank|(?:\S+\s+)?krank\s+bin)\b/iu.test(ganz), absageLesen),
]);
export const MA4_LESEN = Object.freeze({
  /** Mes covoiturages confirmés, du plus proche au plus lointain ; `null` : pas lu. */
  maFahrten: async ({ maId, name }) => {
    const [{ fahrgemeinschaftenRepository, FAHRGN_KEY }, { leseFehlerFuer }, { fgDerSchicht }] = await Promise.all([import("../../fahrgemeinschaft/repository.js"), import("../../../lib/leseFehler.js"), import("../../maHeute/logic.js")]); const l = await fahrgemeinschaftenRepository.liste(); if (!Array.isArray(l) || leseFehlerFuer(FAHRGN_KEY)) return null;
    return l.map((f) => fgDerSchicht([f], { maId, name, datum: txt(f && f.datum), baustelle: "" })).filter(Boolean).map((r) => ({ id: r.fg.id, datum: r.fg.datum, baustelle: txt(r.fg.baustelle), fahrer: txt(r.fg.fahrer && r.fg.fahrer.name), binFahrer: r.binFahrer, zugesagt: r.zugesagt, abgesagt: r.abgesagt })).sort((a, b) => a.datum.localeCompare(b.datum));
  },
  /** Les échanges qui attendent MA réponse : même filtre que « Für dich » (fuerDichPalette.js) ; `null` : pas lu. */
  maTauschAnMich: async (maId) => {
    const [{ teamLeser }, { antraegeAnMich }] = await Promise.all([import("../../maTeamB1/teamLeser.js"), import("../../maTeamB1/fuerDichPalette.js")]);
    try { const a = await teamLeser(false).antraege(); return a && Array.isArray(a.antraege) ? antraegeAnMich(a, maId) : null; } catch { return null; }
  },
});
