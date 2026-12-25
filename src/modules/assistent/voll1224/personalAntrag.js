// ============================================================
//  JOSAN · LES AUTRES DEMANDES (A6, 24.12.2026) : clé `josan:zwilling_eins_1223` (appelé par handelnBuero.js, à travers personal.js).
//  Tausch, Vorschuss, Gespräch, Sonstiges : « Genehmige den Tausch von … », « Lehne den Vorschuss von … ab: … », et pour TOUTE demande, Urlaub et
//  Krankmeldung compris : « Frag … zum Urlaub: … », « Gib den Antrag von … zurück: das Datum fehlt ». Règle de l'utilisateur, 24.12. : Wily n'approuve
//  que si la personne qui a le droit l'a décidé ; son « Ja » est cette décision, et sans le droit la demande part à qui décide, sans être lue.
//  Les portes sont celles des écrans (antraege/repository.js, abwesenheit/ohneSchirm1224.js) ; un montant ne se montre qu'à qui le voit à l'écran.
// ============================================================
import { ohneGrundOk, KEIN_GRUND } from "../../antraege/ohneGrund.js"; import { anzeigeTag, berlinTag } from "../../../lib/dates.js";
import { txt, klein, nein, RUECKNAHME } from "../handelnBueroHilfe.js"; import { selbstLesen } from "../../../lib/assistent/selbstLesen1224.js";
import { spanne, tage, kurz, namen, grundTrennen, personenLesen, zeitImSatz } from "./personalHilfe.js"; import { entscheidenLesen, antraegeLesen, UNGELESEN, weitergeben, kern, ABWESEND_TUER } from "./personalAbwesenheit.js";

export const ANTRAG_TUER = Object.freeze({ SONSTIGE: "sonstigenAntragEntscheiden" });
const ART = Object.freeze({ tausch: "Schichttausch", vorschuss: "Vorschuss", urlaub: "Urlaub", krank: "Krankmeldung", gespraech: "Gespräch", sonstige: "Antrag" });
const ARTIKEL = Object.freeze({ tausch: "den Tausch", vorschuss: "den Vorschuss", urlaub: "den Urlaub", krank: "die Krankmeldung", gespraech: "das Gespräch", sonstige: "den Antrag" });
const WORT = Object.freeze({ genehmigt: "genehmigen", abgelehnt: "ablehnen", rueckfrage: "zurückgeben", pruefung: "wieder prüfen" });
const GETAN = Object.freeze({ genehmigt: "Genehmigt", abgelehnt: "Abgelehnt", rueckfrage: "Zurückgegeben", pruefung: "Wieder in Prüfung" });
/** La nature dite ; « den Antrag » sans plus : toutes. */
export const artIm = (s) => (/\btausch|schichttausch/iu.test(s) ? "tausch" : /\bvorschu(?:ss|ß)|\bvorsch(?:ü|ue)sse/iu.test(s) ? "vorschuss" : /\burlaub/iu.test(s) ? "urlaub" : /\bkrank|\bau\b/iu.test(s) ? "krank" : /\bgespräch|mitarbeitergespräch/iu.test(s) ? "gespraech" : /\bsonstige/iu.test(s) ? "sonstige" : null);
const logik = () => import("../../antraege/logic.js"), lager = async () => (await import("../../antraege/repository.js")).sonstigeAntraegeRepository;
/** Les demandes « Tausch » et « Vorschuss » ; pas lues : `null`. */
const sonstigeLesen = async (o) => (await selbstLesen(async () => { const s = o.lesen.sonstigeAntraege ? await o.lesen.sonstigeAntraege() : await (await lager()).uebersicht(); return s && Array.isArray(s.antraege) && !s.leseFehler ? s.antraege : null; }, { gut: Array.isArray })).wert;
const EIGEN = new Set(["tausch", "vorschuss"]);

/** Ce que la phrase vise : la demande, dans l'un des deux magasins, avec le droit de ce profil pour chaque nature. */
async function finden(o, kopf, status) {
  const drole = o.kontext.drole, art = artIm(kopf), L = await logik(), k = await kern(), darf = (t) => (EIGEN.has(t) ? L.antragEntscheidetWirklich(drole, t) : k.darfAbwesenheitEntscheiden(drole, t));
  const arten = (art ? [art] : ["urlaub", "krank", "tausch", "vorschuss", "gespraech", "sonstige"]).filter(darf);
  if (!arten.length) { const wer = art && EIGEN.has(art) ? L.antragEntscheider(art).find((d) => d !== drole && d !== "master") : null; return { fertig: await weitergeben(o, EIGEN.has(art) ? "sonstige" : art || "urlaub", k, status === "rueckfrage" ? "macht" : "entscheidet", wer) }; }
  const p = personenLesen(kopf, o.welt); if (p.halt) return { fertig: p }; const leute = p.personen, v = zeitImSatz(kopf, o.welt, o.jetzt);
  const [abw, son] = await Promise.all([arten.some((t) => !EIGEN.has(t)) ? antraegeLesen(o) : [], arten.some((t) => EIGEN.has(t)) ? sonstigeLesen(o) : []]); if (!Array.isArray(abw) || !Array.isArray(son)) return { fertig: UNGELESEN };
  const meine = (a) => !leute.length || leute.some((x) => (txt(a.maId || a.mitarbeiterId) && x.maId ? txt(a.maId || a.mitarbeiterId) === x.maId : klein(x.name) === klein(a.name))), wartet = (a) => (status === "pruefung" ? ["genehmigt", "abgelehnt"].includes(a.status) : L.antragWartetAufEntscheidung(a.status));
  const l = [...abw, ...son].filter((a) => a && !a.deletedAt && arten.includes(a.typ) && meine(a) && wartet(a) && (!v || !a.von || (tage(a).von <= v.bis && tage(a).bis >= v.von)));
  const nameVon = (a) => txt(a.name) || (leute[0] && leute[0].name) || "ohne Namen", was = (a) => `${ART[a.typ]} von ${nameVon(a)}${a.von ? `, ${spanne(tage(a))}` : a.schichtRef && a.schichtRef.label ? `, ${txt(a.schichtRef.label)}` : a.createdAt ? `, vom ${anzeigeTag(berlinTag(new Date(a.createdAt)))}` : ""}`;
  if (!l.length) return { fertig: { halt: status === "pruefung" ? "Hier ist keine Entscheidung, die sich zurücknehmen lässt." : `Es wartet kein ${art === "vorschuss" ? "Vorschuss" : art === "tausch" ? "Schichttausch" : "Antrag"}${leute.length ? ` von ${namen(leute.map((x) => x.name))}` : ""} auf eine Entscheidung.` } };
  if (l.length > 1) return { fertig: { halt: `Das sind mehrere: ${kurz(l.map(was))}. Nenn die Person und die Art, zum Beispiel Urlaub oder Tausch.`, zeilen: [["Gefunden", String(l.length)]] } };
  return { a: l[0], L, k, was, nameVon };
}
const oeffnen = { porte: "gehZu", args: { ziel: "antr", view: "antr" }, text: "Die Anträge öffnen; das Dokument ansehen und dort entscheiden" };

/** Tausch, Vorschuss, Gespräch, Sonstiges : genehmigen, ablehnen, la décision reprise. Urlaub et Krank gardent leur geste (personalAbwesenheit.js). */
async function sonstigeEntscheiden(o) {
  const { kopf, grund } = grundTrennen(o.satz), status = /^(?:bitte\s+)?(?:genehmig|bewillig|bestätig)/iu.test(kopf) ? "genehmigt" : /^(?:bitte\s+)?lehn/iu.test(kopf) ? "abgelehnt" : "pruefung", f = await finden(o, kopf, status); if (f.fertig) return f.fertig;
  if (["urlaub", "krank"].includes(f.a.typ)) return entscheidenLesen({ ...o, satz: `${status === "genehmigt" ? "Genehmige" : status === "abgelehnt" ? "Lehne" : "Öffne"} ${ARTIKEL[f.a.typ]} von ${f.nameVon(f.a)} vom ${anzeigeTag(tage(f.a).von)} bis ${anzeigeTag(tage(f.a).bis)}${status === "abgelehnt" ? " ab" : status === "pruefung" ? " wieder" : ""}${grund ? `: ${grund}` : ""}` });   // « den Antrag » était un Urlaub : la carte de l'Urlaub, avec le compte et les Schichten
  const { a, L, was, nameVon } = f, zeilen = [["Antrag", was(a)]], ich = o.kontext.drole;
  if (a.typ === "vorschuss" && a.betrag != null && L.vorschussBetragSichtbar(ich)) { const { euro } = await import("../../../lib/format.js"); zeilen.push(["Betrag", euro(a.betrag)]); }
  if (a.typ === "tausch" && a.zielMitarbeiterId) { const z = ((o.welt && o.welt.data && o.welt.data.stammdaten && o.welt.data.stammdaten.mitarbeiter) || []).find((m) => m && txt(m.id) === txt(a.zielMitarbeiterId)); if (z) zeilen.push(["Mit", txt(z.name)]); }
  const ohne = status === "abgelehnt" && !grund && ohneGrundOk(a.typ); if (grund || ohne) zeilen.push(["Grund", grund || "keiner angegeben"]);
  if (status !== "pruefung" && (a.dateiId || a.fileId)) return { zeilen, offen: ["Hier liegt ein Dokument bei. Bitte sieh es zuerst an."], schritt: oeffnen };
  if (status !== "genehmigt" && !grund && !ohne) return { zeilen, halt: `Es fehlt der Grund. Zum Beispiel: ${status === "abgelehnt" ? `Lehne ${ARTIKEL[a.typ]} von ${nameVon(a)} ab: zu wenig Leute in dieser Woche` : `Nimm die Entscheidung über ${ARTIKEL[a.typ]} von ${nameVon(a)} zurück: falsche Angabe`}` };
  const offen = [];
  if (EIGEN.has(a.typ)) {
    const [{ tauschKollegeFehler }, { vorschussSelbstGesperrt, EIGENER_VORSCHUSS_TEXT }, { tauschGenehmigenSperre }] = await Promise.all([import("../../antraege/timeline.js"), import("../../antraege/vorschussNichtSelbst.js"), import("../../antraege/tauschPruefungLesen1213.js")]);
    if (a.typ === "vorschuss" && vorschussSelbstGesperrt(a)) return { zeilen, halt: EIGENER_VORSCHUSS_TEXT }; const kf = status === "genehmigt" ? tauschKollegeFehler(a, "genehmigt") : null; if (kf) return { zeilen, halt: `${kf}.`.replace(/\.\.$/u, ".") };
    if (a.typ === "tausch" && status === "genehmigt") { const s = await tauschGenehmigenSperre(a, { bestaetigt: a.einweisungBestaetigt || null }); if (s) return { zeilen, halt: s }; offen.push("Der Plan ändert sich noch nicht. Die Einsatzleitung bekommt eine Nachricht und trägt den Tausch ein."); }
    if (a.typ === "vorschuss" && status === "genehmigt") offen.push("Die Lohnbuchhaltung bekommt eine Nachricht und zieht den Vorschuss später vom Lohn ab.");
    if (status === "pruefung" && Array.isArray(a.abzuege) && a.abzuege.length) return { zeilen, halt: "Vom Lohn wurde schon abgezogen. Zuerst muss der Abzug zurück; das macht die Lohnbuchhaltung im Schirm." };
  }
  if (status === "genehmigt") offen.push(`Du entscheidest: Mit „Ja“ genehmigst du ${ARTIKEL[a.typ]}.`); offen.push("Die Person bekommt eine Nachricht.");
  return { zeilen, offen, schritt: schrittFuer(a, status, ohne ? KEIN_GRUND : grund, ich, `${ARTIKEL[a.typ][0].toUpperCase()}${ARTIKEL[a.typ].slice(1)} von ${nameVon(a)} ${WORT[status]}`) };
}
const schrittFuer = (a, status, grund, profil, text) => (EIGEN.has(a.typ)
  ? { porte: ANTRAG_TUER.SONSTIGE, args: { id: a.id, status, grund, erwartet: a.status, profil, name: txt(a.name) }, text }
  : { porte: ABWESEND_TUER.ENTSCHEIDEN, args: { status: status === "pruefung" ? "eingereicht" : status, grund, profil, faelle: [{ id: a.id, erwartet: a.status, name: txt(a.name), ab: tage(a).von || berlinTag(new Date()), bis: tage(a).bis || berlinTag(new Date()) }] }, text });

/** La question dite : après « : », sinon après « , ob / warum / wann … ». */
function frageIm(satz) {
  const s = txt(satz), d = /^(.*?):\s+(\S.*)$/u.exec(s) || /^(.*?),?\s+(?:weil|denn)\s+(.+)$/iu.exec(s) || /^(.*?),?\s+(?=(?:ob|warum|wieso|wann|wie\s+lange|welche[rnms]?|wer|wo)\s)(.+)$/iu.exec(s); if (!d) return { kopf: s, frage: "" };
  const f = txt(d[2]).replace(/^["„“»«]+|["“”»«]+$/gu, "").replace(/[\s.!]+$/u, ""), indirekt = /^(?:ob|warum|wieso|wann|wie\s+lange|welche[rnms]?|wer|wo)\s/iu.test(f) && !/\?$/u.test(f); return { kopf: txt(d[1]), frage: f ? (indirekt ? `Bitte sag uns, ${f[0].toLowerCase()}${f.slice(1)}.` : f[0].toUpperCase() + f.slice(1)) : "" };
}
/** Nachfragen, zurückgeben : la demande reste ouverte, la personne reçoit la question. */
async function rueckfrageLesen(o) {
  const { kopf, frage } = frageIm(o.satz), f = await finden(o, kopf, "rueckfrage"); if (f.fertig) return f.fertig; const { a, was, nameVon } = f, zeilen = [["Antrag", was(a)], ...(frage ? [["Frage", frage]] : [])];
  if (!frage) return { zeilen, halt: `Was soll Wily fragen? Zum Beispiel: Frag ${nameVon(a)} zum ${a.typ === "krank" ? "Antrag" : ART[a.typ]}: Stimmt das Datum?` };
  return { zeilen, offen: ["Der Antrag ist damit nicht entschieden. Er wartet auf die Antwort der Person."], schritt: schrittFuer(a, "rueckfrage", frage, o.kontext.drole, `${nameVon(a)} fragen und den Antrag offen lassen`) };
}

// ---- la porte ---------------------------------------------------------------
async function setzen({ id, status, grund = "", erwartet, profil, name }) {
  const [repo, L, { urteil, ANTWORT_FEHLT }, { spurJetzt }, { ANTRAG_UEBERGANG }] = await Promise.all([lager(), logik(), import("../../../lib/assistent/antwortFehlt.js"), import("../../../lib/antwortSpur.js"), import("../../antraege/timeline.js")]);
  const s = await repo.uebersicht().catch(() => null), a = s && Array.isArray(s.antraege) ? s.antraege.find((x) => x && x.id === id) : null; if (!s) return nein("nicht_gelesen", UNGELESEN.halt); if (!a) return nein("weg", "Diesen Antrag gibt es nicht mehr. Es wird nichts geändert.");
  if (a.status !== erwartet) return nein("geaendert", "Der Antrag wurde inzwischen geändert. Es wird nichts überschrieben."); if (!L.antragEntscheidetWirklich(profil, a.typ)) return nein("recht", "Das entscheidet eine andere Abteilung.");
  const ab = spurJetzt();
  try {
    if (status === "pruefung" && a.status === "genehmigt") await repo.genehmigungZuruecknehmen({ id, grund, akteur: profil, rolle: profil });
    else { if (!(ANTRAG_UEBERGANG[a.status] || []).includes(status)) await repo.antragBearbeiten({ id, status: "pruefung", notiz: grund, bearbeitetVon: profil }); await repo.antragBearbeiten({ id, status, notiz: grund, bearbeitetVon: profil }); }   // une question ou un accord depuis « Rückfrage » passe d'abord par « In Prüfung », comme à l'écran
  } catch (e) { return urteil(e, ab).art === "nein" ? nein("abgelehnt", txt(e && e.message) || "Der Server hat die Änderung abgelehnt.") : nein(ANTWORT_FEHLT.code, ANTWORT_FEHLT.text); }
  try { const [{ queryClient }, { UEBERSICHT }] = await Promise.all([import("../../../data/queryClient.js"), import("../../antraege/aktionen.js")]); queryClient.invalidateQueries({ queryKey: UEBERSICHT }); } catch { /* l'écran se relit seul */ }
  return { ok: true, hinweis: `${GETAN[status]}${name ? `: ${name}` : ""}`, nachher: status };
}
export const antragTueren = () => ({
  [ANTRAG_TUER.SONSTIGE]: setzen,
  /** Une décision ne s'efface pas : elle se rouvre, la demande est de nouveau en Prüfung (la règle de l'écran). */
  sonstigenAntragZurueck: ({ id, status, profil, name }) => setzen({ id, status: "pruefung", grund: RUECKNAHME, erwartet: status, profil, name }),
});

// ---- les phrases ---------------------------------------------------------------
const B = "^(?:bitte\\s+)?", SACHE = "(?:(?:[\\p{L}]*antr[aä]g(?:e|es|s)?|[\\p{L}]*tausch\\p{L}*|vorschu(?:ss|ß)\\p{L}*|vorschüsse|mitarbeitergespräch|gespräch)(?![\\p{L}]))", JEDE = `(?:${SACHE}|\\b(?:urlaub|krankmeldung|krankschreibung|au)(?![\\p{L}]))`;
const NICHT = /\b(?:aufgabe|tankanfrage|abweichung|erinnerung|schulung|mein(?:en?|e[nrms])?|projektanfrage|nachtrag|angebot)\b/iu, passt = (s) => !NICHT.test(grundTrennen(s).kopf), g = (id, titel, re, lesen, p = passt) => ({ id, titel, auftrag: "aufgabe-zuweisen", ansichten: null, schirme: ["antr"], re: new RegExp(re, "iu"), passt: p, lesen });
export const ANTRAG_GESTEN = Object.freeze([
  g("antrag_nachfragen", "Zum Antrag nachfragen", `${B}(?:frag\\S*\\s+(?!mich\\b|mir\\b|(?:die|den|das|bei\\s+der|im)\\s+(?:abteilung|verwaltung|lohn|einsatzleitung|geschäftsführung|disposition)).*(?:\\b|\\B(?=[äöüÄÖÜ]))(?:zu[mr]?|wegen|über|nach)\\b.*${JEDE}|(?:stell|schick|mach)\\S*\\s.*\\b(?:rück|nach)frage\\b.*${JEDE}|(?:gib|schick|weis)\\S*\\s+(?:\\S+\\s+)?(?:\\S+\\s+)?${JEDE}.*\\bzurück\\b)`, rueckfrageLesen),
  g("antrag_entscheiden", "Antrag entscheiden", `${B}(?:genehmig|bewillig|bestätig|lehn)\\S*\\b(?!.*\\b(?:urlaub|krank|vorschu)).*${SACHE}`, sonstigeEntscheiden),   // « den Vorschuss » : le geste du Lohn (geldLohnA5.js)
  g("antrag_wieder_pruefen", "Entscheidung zurücknehmen", `${B}nimm\\b.*\\b(?:entscheidung|genehmigung|ablehnung)\\b(?!.*\\b(?:urlaub|krank)).*${SACHE}.*\\bzurück\\b`, sonstigeEntscheiden),
]);

