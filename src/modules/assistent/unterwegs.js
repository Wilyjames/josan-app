// ============================================================
//  JOSAN UNTERWEGS (S2-HANDELN, 24.12.2026) — CE QUI SE DIT SUR LA ROUTE : clé `josan:zwilling_eins_1223` (AUS : `null`, l'écran d'hier).
//
//  Une journée entière à la voix, en Einsatzleitung, a montré sept accrocs : « Dario Beispiel ist heute krank » ouvrait MA Krankmeldung,
//  « Wir kommen eine Stunde später » citait des manuels, « Wer kann für ihn einspringen » listait 22 noms, « ja » n'était pas compris.
//  Ici une Meldung se lit comme une Meldung : ce qui est vrai maintenant, en une ou deux phrases ; UNE question ; un bouton vers l'endroit.
//
//  RIEN N'EST ÉCRIT ICI. Une phrase devient une réponse courte, ou la phrase que Josan sait déjà préparer (`satz`), qui garde sa carte, son
//  droit et son « Ja ». Le motif d'une absence ne se répète jamais à un tiers. Pas lu se dit. Un nom double se demande.
// ============================================================
import { laeuft as gespraechLaeuft } from "../../lib/stimme/gespraech1225.js";
import { tagesFrage, tagWer, ohneGerede, ohneBitte, TAG_ROLLEN } from "../../lib/assistent/tagesFrage1225.js"; import { fragtNur, istFrage } from "../../lib/assistent/antwortZuerst1225.js";
import { wertTreu } from "./voll1224/wertTreu1225.js"; import { maReich, maZeug } from "./voll1224/maReich1225.js"; import { maSinn, bueroSinn } from "./voll1224/sinnTreu1225.js"; import { werteKlar, werteKommenMit, wagenStatt, fremderTag } from "./voll1224/werteKlar1225.js"; import { maSatzAn, bueroAnAbteilung } from "./voll1224/maAbteilung1225.js"; import { grundNach, grundBleibt } from "./voll1224/grundNach1225.js"; import { klarSchon, klarSatz } from "./voll1224/klarSatz1225.js"; import { istFreieFrage } from "../../lib/assistent/freieSaetze1225.js"; import { mundAmt } from "./voll1224/mundAmt1225.js";
import { dossierAn, dossierSagt } from "./dossierGespraech1225.js"; import { dossierAuftrag } from "./dossierAuftrag1225.js"; import { heuteNichtMehr } from "./wilyBeginnt1225.js"; import { DIENST } from "../../lib/zwilling/loesen/vertrag.js"; import { loestAn } from "../../components/loesen/schalter.js";   // zwilling:loest_alles_1224
import { katalogFrage } from "../../lib/assistent/katalogWort1225.js"; import { geldSatz } from "./voll1224/mundGeld1225.js";
import { qmKlar } from "./voll1224/qmWorte.js";
import { kraftFrage } from "./kraftFragen1224.js";
import { eigeneFrage, geglaettet, verbessert } from "../../lib/assistent/freieSaetze1225.js"; import { ausNebensatz } from "./ausNebensatz1225.js"; export { ausNebensatz }; import { kurzAuftrag } from "./kurzAuftrag1225.js"; import { istKlarerBefehl } from "../../lib/assistent/auftragOffen1224.js";
import { istLohnOrdre } from "./voll1224/geldLohnA5.js"; import { istAzkOrdre } from "./voll1224/geldAzkA5.js"; import { istHausOrdre } from "./voll1224/haus-a5.js";
import { endeInsBild } from "./insBild.js"; import { schickDas, dauerKurz, kurzSatz } from "./voll1224/schickDas.js"; import { dossierKurz } from "./voll1224/lageGesten.js"; import { planDarf, tauschLeute, planTagZahl } from "./voll1224/planRecht1225.js"; import { planOrdre, planKurz, sagtAlleAb } from "./voll1224/planOrdres.js"; import { tagKlar, tagKurz, funktionen } from "./voll1224/planWorte.js"; import { mundart as landMundart } from "../../lib/assistent/mundart1225.js"; import { planAlltag, planSchiebt } from "./voll1224/planAlltag1225.js"; import { planSatz } from "./voll1224/planSatz1225.js"; import { fehltSatz } from "./voll1224/fehltSatz1225.js"; import { planReden, planZuerst } from "./voll1224/planReden1225.js"; import { antragReden, lageReden, teamReden } from "./voll1224/antragReden1225.js"; import { sagtNicht } from "./voll1224/nichtWache1225.js";
import { kontoHandelnAn } from "./handelnKonto.js"; import { maStimme, jaNein, meinst } from "../../lib/assistent/maStimme1224.js";
import { maMeint } from "./voll1224/maMeint1225.js"; import { eigeneMeldung, maAngabe } from "./voll1224/aufgabeWahl1225.js"; import { masterBau } from "./voll1224/teamBau1225.js"; import { bueroIch } from "./voll1224/bueroIch1225.js"; import { betragGesprochen } from "../../lib/assistent/betragGesprochen1225.js"; import { geradeRuecken } from "./voll1224/geradeRuecken1225.js"; import { ortGefahr } from "./voll1224/ortGefahr1225.js"; import { istAussage, stelleFuer, UND_BUERO } from "./voll1224/aussage1225.js"; import { zugGefahr } from "./voll1224/maBau1225.js"; import { unterwegsMa } from "./unterwegsMa.js"; import { zweiFragen } from "../../lib/assistent/zweiFragen1225.js"; import { maFrage } from "./voll1224/maFrage1225.js"; import { arbeiterSatz, tagBleibt } from "./voll1224/arbeiterSatz1225.js"; import { maKartenDa, maVorrang, maKurz, maMeldung, maErzaehlt, maErledigt, maSache } from "./voll1224/vorrang.js"; import { unfallGemeldet, notfallZuerst, notfallJetzt, beinaheUnfall } from "./unterwegsUnfall.js"; import { unterwegsBaustelle } from "./unterwegsBaustelle.js";
import { personenImSatz, teamAmTag } from "./handelnEmpfaenger.js"; import { ohneNamen } from "./voll1224/personalHilfe.js";
import { verwaltungSatz, nurAmSchirm } from "./voll1224/verwaltungSaetze1225.js"; import { lohnSatz } from "./voll1224/lohnSaetze1225.js"; import { eigeneStunden } from "./voll1224/lohnMehr1225.js"; import { hochdeutsch } from "../../lib/assistent/berlinisch1225.js"; import { ausDemSueden, diktiert } from "../../lib/assistent/sueddeutsch1225.js";
import { amtSatz, amtStatt } from "./voll1224/auftragAmt1225.js"; import { korrigiert } from "./korrektur1224.js"; import { notfallStufe } from "./notfall1225.js"; import { tafelSatz, gleichGesagt } from "./voll1224/auftragTafel1225.js"; import { teamleiterSatz, krankSatz } from "./voll1224/teamleiter1225.js"; import { tlAuftrag, orteZuerst } from "./voll1224/tlAuftrag1225.js"; import { maReichB, maVerliert, istKlar } from "./voll1224/maReichB1225.js"; import { antwortFremd } from "./voll1224/antwortWache1225.js"; import { alltag } from "./alltag1224.js"; import { anrufHref } from "../../lib/kontakt.js"; import { SACHE_FRAGE } from "../../lib/assistent/gesprochenZwilling1224.js"; import { antwortAufDeutsch } from "../../lib/assistent/antwortSprachen1224.js"; import { FERTIGE_AUFGABE, txt, klein, tagLesen, maVon, orteIm, darf, TAGWORT } from "./handelnBueroHilfe.js";
import { ressourcenWort } from "./voll1224/ressourcenWort1225.js"; import { FESTE_FORM } from "./voll1224/fuhrWortKarten1225.js"; import { istFest } from "./voll1224/fuhrWort1225.js"; import { MEHR_SATZ } from "./voll1224/mehrWort1225.js"; import { MATERIAL_FORM } from "./voll1224/materialWort1225.js"; import { mundart, maTreu } from "./voll1224/maMundart1225.js"; import { ansichtenVon, darfSchreiben, schreibRechteAktuell } from "../../lib/roles.js"; import { anHaus } from "../../lib/assistent/kolonneSatz1224.js"; import { ordreKurz } from "../../lib/assistent/ordreKurz1224.js"; import { woerterDerWelt } from "../../lib/assistent/faktenraum.js"; import { fahrzeugeImSatz } from "../../lib/assistent/fahrzeugImSatz.js"; import { ressourcenOrdre } from "./handelnRessourcen.js"; import { hausFahrtOrdre } from "./hausFahrtOrdre1224.js"; import { arbeitStopp, qmOrdre } from "./voll1224/qmOrdre1225.js"; import { lohnOrdre } from "./lohnOrdre1224.js"; import { siebenOrdre, siebenFragt } from "./siebenOrdre1224.js"; import { personalOrdre } from "./personalOrdre1224.js"; import { teamSatz } from "./voll1224/teamBescheid.js"; import { planFrei } from "./voll1224/planFrei.js"; import { klartext, klartextVor, genauer, schriftlich, frageText } from "./voll1224/klartext1225.js"; import { vorrangSatz } from "./voll1224/vorrangSatz1225.js"; import { selbstKorrektur } from "./voll1224/selbstKorrektur.js"; import { bueroSatz, nichtHier, gutSchreiben, mirZeigen } from "./voll1224/bueroSaetze.js";
import { orteImSatz } from "./handelnBueroHilfe.js"; import { satzAufDeutsch } from "../../lib/assistent/handelnSprachen.js";   // A1 : die kurzen Tage (hausTag)
import { kanzleiSatz } from "./kanzleiStil1225.js";
import { weekEinsaetze } from "../../lib/woche.js";
import { berlinTag, dayDate, isoDay, isoWeek, anzeigeTag, berlinTagPlus } from "../../lib/dates.js";

const FRAGEWORT = /^(?:wer|wen|wem|wessen|was|wann|wo|woher|wohin|wie|wieso|weshalb|warum|welche[mnrs]?|ist|sind|hat|haben|gibt|kann|darf|muss)(?=\s|$)/u;
const W = (s) => ` ${klein(s).replace(/[^a-z0-9äöüß]+/g, " ").trim()} `;
const gross = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
const satzende = (s) => { const t = gross(txt(s).replace(/[.!,;:]+$/u, "")); return t ? (/\?$/u.test(t) ? t : `${t}.`) : ""; };   // une question garde son « ? » seul (avant : « ?. », et le micro ne se rouvrait pas ; T1, 24.12.)
const TAGE = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];
export const tagWort = (iso, heute) => (iso === heute ? "heute" : iso === berlinTagPlus(heute, 1) ? "morgen" : `am ${TAGE[new Date(`${iso}T12:00:00Z`).getUTCDay()]}, ${anzeigeTag(iso)}`);
/** Le jour dit, sinon aujourd'hui ; `gesagt` : la personne l'a nommé. */
function tagIm(q, jetzt) {
  const m = new RegExp(`(?:^|\\s)(${TAGWORT})(?=$|[\\s,.!?])`, "iu").exec(q); const iso = m ? tagLesen(m[1], jetzt) : null;
  return { iso: iso || berlinTag(jetzt), gesagt: !!iso };
}
const F = (kopf, { mehr = [], frage = "", chips = [], gesten = [], grenze = "", ...rest } = {}) => ({ sprache: "de", art: frage ? "praezisierung" : "antwort", kurz: true,
  saetze: [{ text: kopf, kopf: true }, ...mehr.filter(Boolean).map((t) => ({ text: t })), ...(grenze ? [{ text: grenze, grenze: true }] : []), ...(frage ? [{ text: frage }] : [])],
  gesten, ...(chips.length ? { vorschlaege: chips } : {}), ...rest });
const zuPlan = (weekTag, bi) => ({ id: "plan", art: "navigation", ziel: { view: "plan", ...(weekTag ? { weekTag } : {}), ...(Number.isInteger(bi) ? { bi } : {}) }, text: "Im Wochenplan öffnen" });
const zu = (view, text) => ({ id: view, art: "navigation", ziel: { view }, text });
const nurSichtbar = (gesten, kontext) => gesten.filter((g) => istSichtbar(g.ziel.view, kontext));

const istSichtbar = (view, kontext) => { try { return (ansichtenVon(kontext.drole) || []).includes(view); } catch { return false; } };
const FEHLT_TYP = ["urlaub", "krank", "abwesend"], FEHLT_STAND = ["genehmigt", "eingereicht", "in_pruefung"];   // comme faktenraum.js : sans le motif
/** "genehmigt" | "beantragt" | null (rien d'inscrit) | undefined (les Anträge ne sont pas lus). */
export function abwesendHeute(welt, person, iso) {
  if (!welt || !Array.isArray(welt.antraege)) return undefined;
  const l = welt.antraege.filter((a) => a && !a.deletedAt && FEHLT_TYP.includes(txt(a.typ)) && FEHLT_STAND.includes(txt(a.status)) && txt(a.von) && txt(a.von).slice(0, 10) <= iso && txt(a.bis || a.von).slice(0, 10) >= iso && ((txt(a.maId) && txt(a.maId) === person.maId) || klein(a.name) === klein(person.name)));
  return l.some((a) => txt(a.status) === "genehmigt") ? "genehmigt" : l.length ? "beantragt" : null;
}
const wochen = (welt) => (welt && welt.data && Array.isArray(welt.data.weeks) ? welt.data.weeks : null);
/** Les Schichten d'une personne ce jour-là ; `null` : la semaine n'est pas lue. */
export function schichtenAm(welt, person, iso) {
  const w = (wochen(welt) || []).find((x) => x && Array.from({ length: 7 }, (_, t) => isoDay(dayDate(x.monday, t))).includes(iso)); if (!w) return null;
  return weekEinsaetze(w).filter((e) => e && isoDay(dayDate(w.monday, e.tag)) === iso && (person.maId && txt(e.maId) ? txt(e.maId) === person.maId : klein(e.name) === klein(person.name)))
    .map((e) => ({ zeit: [txt(e.von), txt(e.bis)].filter(Boolean).join(" bis "), ort: txt(e.baustelle), weekTag: w.tag, bi: Number(txt(e.id).split("_").at(-3)) }));
}
const wo = (l) => l.map((s) => [s.zeit, s.ort].filter(Boolean).join(", ")).join("; ");
/** Les Baustellen de ce jour, une fois chacune, dans l'ordre du plan. */
export function orteAm(welt, iso) {
  const out = []; for (const o of orteIm(welt)) { const t = teamAmTag(welt, o, iso); if (t && t.length) out.push(o); } return out;
}
/** Les Baustellen de ces jours-là ; `null` : une des semaines n'est pas lue. */
export function orteAnTagen(welt, tage) {
  const da = new Set((wochen(welt) || []).filter(Boolean).flatMap((w) => Array.from({ length: 7 }, (_, t) => isoDay(dayDate(w.monday, t))))); if (!(tage || []).every((t) => da.has(t))) return null;
  return [...new Set(tage.flatMap((t) => orteAm(welt, t)))];
}
/** La Baustelle dite : son titre entier, sinon un mot qui n'en désigne qu'UNE (« Beispielhausen »). `mehrere` : à demander. */
export function ortImSatz(q, orte) {
  const s = W(q), ganz = orte.find((o) => s.includes(W(o))); if (ganz) return { ort: ganz };
  const l = orte.filter((o) => klein(o).split(/[^a-zäöüß0-9]+/).some((w) => w.length >= 5 && !/^(bahnhof|strecke|brücke|abzweig|gleis|nordost|süd|baustelle)$/.test(w) && s.includes(` ${w} `)));
  return l.length === 1 ? { ort: l[0] } : l.length ? { mehrere: l } : {};
}
/** De qui parlait-on ? La dernière personne nommée dans les six dernières phrases de la personne. */
function zuletzt(faden, welt) {
  for (const x of [...(faden || [])].reverse().slice(0, 6)) { const p = personenImSatz(txt(x && (x.satz || x.text)), maVon(welt)); if (p.personen.length === 1 && !p.mehrdeutig.length) return { person: p.personen[0], iso: x.f && x.f.tag }; }
  return null;
}
const ichBin = (p, kontext) => { const k = kontext && kontext.person; return !!k && ((p.maId && txt(k.maId) === p.maId) || klein(k.name) === klein(p.name)); };

const GEZAEHLT = /\b(?:wie\s*oft|wie\s*viele?|wieviele?|wie\s*lange?|dies(?:es)?\s+jahr|letztes\s+jahr|insgesamt)\b/iu;   // « linus wie oft krank dies jahr » : eine Frage, keine Meldung (MA-1)
const FRAGT = /\?\s*$|^(?:wer|wie|was|wann|wo|warum|welche\S*|gibt|hat|haben|ist|sind|kann|können|darf)\b/iu;
const FEHLT_JETZT = /\b(?:krank|krankgemeldet|krankgeschrieben|fällt\b.*\baus|ausgefallen|kommt\b.*\b(?:heute |morgen )?nicht|nicht\s+gekommen|nicht\s+(?:da|aufgetaucht|erschienen))\b/iu;
const SPRINGT = /\b(?:einspringen|ersetzen|vertreten|vertretung|ersatz|springt\b.*\bein)\b|\sübernehmen\b/iu;
const SPAETER = /\b(?:später|verspät\S*|(?:im|in)\s+(?:einem\s+)?stau|nicht\s+pünktlich|unpünktlich)\b/iu;
const FREI = /\b(?:möchte|will|braucht|hätte|bittet|wünscht|beantragt|fragt)\b.*\b(?:urlaub|frei)\b/iu;
const DEFEKT = /\b(?:springt\s+nicht\s+an|kaputt|defekt|panne|liegen\s*geblieben|platten|plattfuß|streikt|qualmt|leuchtet)\b/iu;
const WAGEN = /\b(?:auto|wagen|fahrzeug|bus|transporter|sprinter|lkw|kombi)\b/iu;
const ANRUF = /^(?:bitte\s+)?(?:ruf\S*|telefonier\S*)\b/iu;
const SCHREIB = /^(?:bitte\s+)?(?:schick\S*|schreib\S*|send\S*|sag\S*|gib|informier\S*|benachrichtig\S*)\b/iu;
const TRUPP = /\b(?:kolonne|team|mannschaft|trupp\w*|leuten?|jungs|kollegen|alle[nr]?)\b/iu;
const ICH_EIN = /^(?:wo|wann|was)\b.*\bich\b.*\b(?:eingesetzt|eingeteilt|eingeplant|arbeite\w*|schicht|dienst)\b|^(?:wo|wann)\s+(?:arbeite|muss)\s+ich\b/iu;
const JA = /^(?:ja|jawohl|jep|ja bitte|ja gerne?|gerne?|ok|okay|(?:(?:ja|ok|okay) )?mach(?: das| es)?(?: bitte)?|genau|passt|ja ausführen|einverstanden)$/iu;
const NEIN = /^(?:nein|nein danke|nee|nö|lass(?: es)?|nicht nötig|abbrechen|stopp)$/iu;

const vermehrt = (p, q) => F(`Mehrere Personen heißen ${p.mehrdeutig[0]}.`, { frage: "Wen meinst du? Sag bitte Vor- und Nachnamen.", ...(q ? { tag: undefined } : {}) });

const BESATZUNG = /^(?:bitte\s+)?\S+\s+(?:an\s+)?(?:die|der|den)\s+(?:besatzung|mitfahrern?|fahrgemeinschaft)(?![\p{L}])/iu;   // « Informiere die Besatzung von X » : die Karte nennt jedem seine Fahrt, da fehlt kein Text
const SACHE = /^(?:die|den|das|der|seine?n?|ihre?n?|als)\s+(?!(?:\S+\s+)?(?:ist|sind|wird|werden|kommt|kommen|fällt|muss|kann|soll|hat|haben|war)\b)[^,.:!?]*[.!]*$/iu;
const GIB_SACHE = /^(?:bitte\s+)?gib\b(?!.*\b(?:bescheid|nachricht|info)\b)/iu;
/** Les deux-points qui ouvrent un texte ; ceux d'une heure (« um 5:30 Uhr ») n'en sont pas : la dictée écrit toutes les heures ainsi. */
const DOPPEL = /(?:^|\D):\s*\S|\d:(?!\d\d(?:\D|$))\s*\S/u;
/** Une nouvelle dictée sans deux-points : à qui, puis quoi. */
function nachricht(q, { welt, jetzt }) {
  if (GIB_SACHE.test(q)) return null;   // « Gib den Urlaub von X frei », « Gib X die Tankkarte » : eine Freigabe oder eine Ausgabe, keine Nachricht (Z0, Prüfung 24.12.)
  if (!SCHREIB.test(q) || DOPPEL.test(q) || istLohnOrdre(q) || istAzkOrdre(q) || istHausOrdre(q) || BESATZUNG.test(q)) return null;
  if (/^(?:bitte\s+)?schick\S*\b.*\b(?:zurück|in\s+rente|nach\s+hause)\b/iu.test(q) && !/nachricht/iu.test(q)) return null;   // « Schick den Bagger zurück » n'est pas une nouvelle
  const { iso } = tagIm(q, jetzt), k = q.replace(SCHREIB, "").trim();
  if (TRUPP.test(k.split(/\s+/).slice(0, 4).join(" "))) {
    const O = ortImSatz(q, orteAm(welt, iso)); if (O.mehrere) return wahl("Welches Team meinst du?", O.mehrere, (o) => `${q} in ${o}`);
    if (!O.ort) return teamRuht(q, k, { welt, jetzt, iso });
    const wort = klein(O.ort).split(/\s+/).find((w) => W(q).includes(W(w))) || klein(O.ort), i = klein(k).lastIndexOf(wort), ganz = klein(k).indexOf(klein(O.ort));
    let rest = k.slice(ganz >= 0 ? ganz + O.ort.length : i + wort.length); return brief(`dem Team von ${O.ort} am ${anzeigeTag(iso)}`, `dem Team in ${O.ort}`, rest);
  }
  const vorDass = /,?\s+dass\s+/iu.test(q) ? q.split(/,?\s+dass\s+/iu)[0] : q;   // « Sag X, dass er mit Y fährt » : der Brief geht an X, Y steht im Text
  const p = personenImSatz(vorDass, maVon(welt)); if (p.mehrdeutig.length && !p.personen.length) return { f: vermehrt(p) }; if (p.personen.length !== 1) return null;
  const n = p.personen[0].name, teile = [n, ...n.split(/\s+/)], t = teile.find((x) => W(q).includes(W(x))); const i = t ? klein(k).indexOf(klein(t)) : -1;   // S5 25.12 : der Name war vertippt oder gebeugt ; hier stürzte Wily ab
  const rest = i < 0 ? "" : k.slice(i + t.length); if (i > 0 && FUER_IHN.test(k.slice(0, i))) return null; if (/^(?:bitte\s+)?(?:schick|send|gib|mach)\S*\s+(?:mir|uns)\b/iu.test(q) || (/^(?:bitte\s+)?(?:schick|send)/iu.test(q) && !/\bdass\b/iu.test(q) && SACHE.test(txt(rest)) && !nurSache(txt(rest)))) return null;   // examen de Z0 : « schick Alba die Adresse » : la chose, pas ces mots-là
  return brief(n, n, rest);
}
/** A6 25.12 : « Schreib eine Bescheinigung für Joris fürs Amt » : das Papier ist für ihn, die Nachricht geht nicht an ihn (Wily wollte Joris « Fürs Amt. » schicken). */
const FUER_IHN = /^(?!.*(?:\bnachricht|\bbescheid|\bmitteilung|:)).*\p{L}{4,}\s+(?:für|über)\s+(?:(?:den|die|herrn?|frau|unseren?)\s+)*$/iu;
/** A1 24.12 : « Sag den Jungs in Probeheim morgen: … », aber morgen ist dort niemand eingeplant. Wily sagt es und bietet die nächsten Tage an, an denen dort jemand arbeitet (auch heute, wenn die Nacht bis morgen früh geht). */
function teamRuht(q, k, { welt, jetzt, iso }) {
  const O = ortImSatz(q, orteIm(welt)); if (!O.ort) return null; const heute = berlinTag(jetzt), da = Array.from({ length: 15 }, (_, i) => berlinTagPlus(iso, i - 1)).filter((t) => t >= heute && t !== iso && orteAm(welt, t).includes(O.ort)).slice(0, 2), wort = klein(O.ort).split(/\s+/).find((w) => W(q).includes(W(w))) || klein(O.ort), i = klein(k).lastIndexOf(wort), ganz = klein(k).indexOf(klein(O.ort)), rest = i < 0 ? "" : k.slice(ganz >= 0 ? ganz + O.ort.length : i + wort.length);
  return { f: F(`${gross(tagWort(iso, heute))} ist in ${O.ort} niemand eingeplant.`, da.length ? { frage: "An wen soll die Nachricht gehen?", chips: da.map((t) => ({ text: `Team ${tagWort(t, heute)}`, frage: (brief(`dem Team von ${O.ort} am ${anzeigeTag(t)}`, `dem Team in ${O.ort}`, rest).satz) || `Schick dem Team von ${O.ort} am ${anzeigeTag(t)} eine Nachricht: ` })) } : {}) };
}
/** « Schick Enno seine Abrechnung », « … die Adresse und den Code », « … als PDF » : eine Sache, kein Text. Wily hängt nichts an ; er sagt es und fragt, was er schreiben soll (Z0, Prüfung 24.12.). */
const DATEI = /\b(?:\p{L}*abrechnung(?:en)?|lohnzettel|adressen?|code|pdf|excel|belege?|tankbelege?|\p{L}*listen?|\p{L}*nachweise?|rechnung(?:en)?|vertr(?:ag|äge)|formulare?|dokumente?|datei(?:en)?|fotos?|\p{L}*bericht|wochenplan|dienstplan)\b/iu;
const TUWORT = /\b(?:ist|is|sind|war|hat|haben|habe|kommt|kommen|bin|bist|soll\w*|muss\w*|kann\w*|darf\w*|wird|werden|fehlt|fehlen|liegt|geht|gibt|braucht?|brauchen|bitte|steht|passt|stimmt|gilt|fährt|bringt?|schickt?|\p{L}{3,}(?:bringen|holen|schicken|geben|machen|füllen|laden|rufen|melden|reichen))\b/iu;
const nurSache = (t) => DATEI.test(t) && !TUWORT.test(t) && /^(?:(?:bitte|mal|noch|nochmal)\s+)*(?:sein|ihr|die|das|den|dem|der|als|alle|ein|unser|dein|\p{L}*abrechnung|adresse|lohnzettel)/iu.test(t);
function brief(an, wem, rest) {
  const text = ausNebensatz(txt(rest).replace(/^(?:[,.:-]\s*)?(?:(?:heute|morgen|bitte|eine?|kurze?|nachricht|bescheid|dort)[,:]?\s+|(?:nachricht|bescheid|heute)$)*/iu, "").replace(/^[,.:-]\s*/u, ""), { anPerson: an === wem }).replace(/^(?:es|wir|ich)\s.*\s(?:losgeht|losfahren|losfahre|anfängt|ausfällt)$/iu, (t) => ausNebensatz(`dass ${t}`));
  if (nurSache(text)) return { f: F("Dateien und Daten kann ich noch nicht mitschicken. Es ist nichts gesendet.", { frage: `Was soll ich ${wem.replace(/^dem /u, "dem ")} schreiben?`, weiter: `Schick ${an} eine Nachricht: ` }) };
  if (text.split(/\s+/).filter(Boolean).length >= 2) return { satz: `Schick ${an} eine Nachricht: ${satzende(text)}` };
  return { f: F(`Eine Nachricht an ${wem.replace(/^dem /u, "das ")}.`, { frage: "Was soll ich schreiben?", weiter: `Schick ${an} eine Nachricht: ` }) };
}
/** Wer Abwesenheiten selbst einträgt, wird nicht gefragt, ob es die Verwaltung tun soll (ABNAHME-2, 24.12.) : ein Auftrag oder ein Zeitraum geht an voll1224/personalAbwesenheit.js, mit beiden Tagen auf der Karte. */
const traegtEin = (k) => !!(k && k.drole) && k.drole !== "mitarbeiter" && darfSchreiben("abwesenheit", k.drole, schreibRechteAktuell());
const SELBST = /^(?:bitte\s+)?(?:trag\S*|nimm|erfass\S*|notier\S*)\b|\b(?:bis|seit|ab)\b/iu;
const wahl = (frage, liste, satz, kopf = "Das habe ich.") => ({ f: F(kopf, { frage, chips: liste.slice(0, 6).map((o) => ({ text: o, frage: satz(o) })) }) });

function verspaetet(q, { welt, jetzt }) {
  if (!SPAETER.test(q) || FRAGT.test(q) || !/\b(?:ich|wir|bin|sind|kolonne|kommen|komme|stehe\w*)\b/iu.test(q)) return null;
  const { iso } = tagIm(q, jetzt), orte = orteAm(welt, iso), O = ortImSatz(q, orte), satz = (o) => { const w = klein(o).split(/\s+/)[0]; const t = q.replace(new RegExp(`\\s+(?:nach|in|auf|zur?|zum|bei)\\s+(?:der\\s+baustelle\\s+)?${o.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}|\\s+(?:nach|in|auf|zur?|zum|bei)\\s+(?:der\\s+baustelle\\s+)?${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?=$|[\\s,.!])`, "iu"), ""); return `Schick dem Team von ${o} am ${anzeigeTag(iso)} eine Nachricht: ${satzende(t)}`; };
  if (O.ort) return { satz: satz(O.ort) };
  if (!orte.length) return { f: F("Für diesen Tag ist im Wochenplan keine Baustelle gelesen.", { frage: "Wem soll ich Bescheid geben? Sag mir einen Namen." }) };
  return orte.length === 1 ? { satz: satz(orte[0]) } : wahl("Welcher Baustelle soll ich Bescheid geben?", O.mehrere || orte, satz, "Verstanden, ihr kommt später.");
}

const FRAG_ABT = /^Frag [^:]+: Könnt ihr mir bitte sagen,/u;   // « Frag den Fuhrpark, ob … » : wer gefragt wird, steht da ; keine Gegenfrage
/** S2 25.12 : « dr elif da kleinwaga siebe » : wer den Wochenplan nicht sieht (Fuhrpark, Material, Kraftstoff), bekommt den Namen hier ganz ; nur ein Name, den genau eine Person trägt. */
const nameGanz = (s, welt) => { const { personen, mehrdeutig } = personenImSatz(s, maVon(welt)); return mehrdeutig.length || personen.length !== 1 || klein(s).includes(klein(personen[0].name)) ? s : s.replace(new RegExp(`(^|[^\\p{L}])${personen[0].name.split(/\s+/u)[0].replace(/[.*+?^${}()|[\]\\]/gu, "\\$&")}(?![\\p{L}])`, "iu"), (g, v) => `${v}${personen[0].name}`); };
function fehlt(q, { welt, kontext, jetzt }) {
  if (/^(?:bitte\s+)?trag .+ am \d{2}\.\d{2}\.\d{4} als (?:ab|an)wesend ein/iu.test(q)) return null;   // MA-3 25.12 : der Tag ist vorbei, das ist die Anwesenheit und keine Krankmeldung für heute
  if (!FEHLT_JETZT.test(q) || FRAGT.test(q) || /\bschicht\s+(?:von|in|auf|bei)\b[^:]*\bausgefallen\b/iu.test(q) || (/^(?:bitte\s+)?(?:heb|storn|lösch|setz|änder|korrigier|verlänger|öffne|schließ)\p{L}*\s[^:]+:\s/iu.test(q) && !FEHLT_JETZT.test(q.slice(0, q.search(/:\s/u)))) || GEZAEHLT.test(q) || /^(?:bitte\s+)?melde\b/iu.test(q) || (SELBST.test(q) && traegtEin(kontext))) return null;
  const ohneOrte = orteIm(welt).filter((o) => txt(o).length > 3).sort((x, y) => y.length - x.length).reduce((t, o) => t.replace(new RegExp(txt(o).replace(/[.*+?^${}()|[\]\\]/gu, "\\$&"), "giu"), " "), q);   // MA-3 25.12 : « Funk in Gleis Beispiel ausgefallen » meldete Beispiel Ben als abwesend ; der Name einer Baustelle ist keine Person
  const p = personenImSatz(ohneOrte, maVon(welt)); if (p.mehrdeutig.length && !p.personen.length) return { f: vermehrt(p) };
  if (p.personen.length !== 1 || ichBin(p.personen[0], kontext)) return null;
  const x = p.personen[0], heute = berlinTag(jetzt), { iso } = tagIm(ohneNamen(q, [x]), jetzt), t = tagWort(iso, heute), E = schichtenAm(welt, x, iso), A = abwesendHeute(welt, x, iso);
  const kopf = A === undefined ? `Ob ${x.name} schon abgemeldet ist, ist gerade nicht gelesen.` : A === "genehmigt" ? `${x.name} ist ${t} schon als abwesend eingetragen.` : A ? `Für ${x.name} liegt ${t} schon eine Meldung vor, sie ist noch nicht entschieden.` : `${x.name} ist ${t} noch nicht als abwesend eingetragen.`;
  const ein = E === null ? "Der Wochenplan für diesen Tag ist nicht gelesen." : E.length ? `Eingeteilt: ${wo(E)}.` : `Im Wochenplan steht ${x.name} ${t} nicht.`;
  // selbst eintragen : den Grund sagt die Person ; hat sie ihn nicht gesagt, fragt Wily danach und rät nicht
  const selbst = traegtEin(kontext), tagS = anzeigeTag(iso), krank = { text: "Abwesenheit eintragen", frage: `Trag eine Krankmeldung für ${x.name} ein am ${tagS}` }, gesagt = /\bkrank/iu.test(q);
  const melden = { text: "Abwesenheit eintragen lassen", frage: `Weise der Verwaltung eine Aufgabe zu: Abwesenheit von ${x.name} am ${anzeigeTag(iso)} eintragen, bis ${anzeigeTag(iso)}` };
  const gesten = nurSichtbar([zuPlan(E && E[0] && E[0].weekTag, E && E[0] ? E[0].bi : undefined), zu("antr", "Abwesenheiten öffnen")], kontext);
  if (E && E.length && darf(["plan"], kontext)) return { f: F(kopf, { mehr: [ein], frage: "Soll ich Ersatz suchen?", chips: [{ text: "Ja, Ersatz suchen", frage: `Wer kann am ${anzeigeTag(iso)} für ${x.name} einspringen?` }, ...(A === null ? [!selbst ? melden : gesagt ? krank : zu("antr", "Abwesenheit eintragen")].filter((c) => c.frage) : [])], gesten, tag: iso }) };
  return { f: F(kopf, { mehr: [ein], ...(A === null ? (!selbst ? { frage: "Soll die Verwaltung die Abwesenheit eintragen?", chips: [{ ...melden, text: "Ja, eintragen lassen" }] } : gesagt ? { frage: "Soll ich die Abwesenheit eintragen?", chips: [{ ...krank, text: "Ja, eintragen" }] } : { frage: "Was soll ich eintragen?", chips: [{ text: "Krankmeldung", frage: krank.frage }, { text: "Urlaub", frage: `Trag für ${x.name} Urlaub ein vom ${tagS} bis ${tagS}` }] }) : {}), gesten, tag: iso }) };
}

function ersatz(q, o) {
  const { welt, kontext, faden, jetzt } = o; if (!SPRINGT.test(q) || /\b(?:aufgabe|anfrage|kosten|antrag)\b/iu.test(q) || /^(?:bitte\s+)?(?:such|find)/iu.test(q) || !darf(["plan"], kontext)) return null;
  const p = personenImSatz(q, maVon(welt)), er = /\b(?:ihn|ihm|für\s+sie)\b/iu.test(q) ? zuletzt(faden, welt) : null; if (p.mehrdeutig.length && !p.personen.length) return { f: vermehrt(p) };
  const x = p.personen.length === 1 && /\b(?:für|von)\s|\b(?:ersetzen|vertreten)\b/iu.test(q) ? p.personen[0] : !p.personen.length && er ? er.person : null; if (!x) return null;
  const heute = berlinTag(jetzt), T = tagIm(q, jetzt), iso = !T.gesagt && er && er.iso ? er.iso : T.iso, t = tagWort(iso, heute);
  return { lies: async (weltNeu, lesen = null) => {
    const E = schichtenAm(weltNeu, x, iso), gesten = nurSichtbar([zuPlan(E && E[0] && E[0].weekTag, E && E[0] ? E[0].bi : undefined)], kontext), such = `Such einen Ersatz für ${x.name} am ${anzeigeTag(iso)}`;
    if (E && !E.length) return F(`${x.name} steht ${t} nicht im Wochenplan. Es wird kein Ersatz gebraucht.`, { gesten, tag: iso });
    const L = lesen || (await import("./handelnErsatz.js")).ersatzLesen, r = await L({ welt: weltNeu, person: x.name, von: iso, bis: iso, jetzt }).catch(() => null);
    if (!r || !r.gelesen) return F("Wer einspringen kann, ist gerade nicht gelesen.", { frage: "Soll ich im Planungsassistenten suchen?", chips: [{ text: "Ja, dort suchen", frage: such }], gesten, tag: iso });
    const s = r.stellen[0]; if (!s) return F(`Die Schicht von ${x.name} ${t} ist schon vorbei oder steht nicht mehr im Plan.`, { gesten, tag: iso });
    const [a, ...b] = s.personen, ort = `${s.baustelle}, ${s.zeit}`; if (!a) return F(`Für ${x.name} ${t} (${ort}) kommt niemand in Frage.`, { mehr: [s.keiner && satzende(s.keiner)], gesten, tag: iso });
    return F(`Für ${x.name} ${t} passt ${a.name} am besten.`, { mehr: [a.offen.length ? `Vorher klären: ${a.offen.flatMap((y) => y.split("; ")).slice(0, 2).join("; ")}.` : "", `${ort}.`, b.length ? `Danach: ${b.slice(0, 3).map((y) => y.name).join(", ")}.` : "", r.stellen.length > 1 ? `Dazu ${r.stellen.length === 2 ? "kommt eine weitere Schicht" : `kommen ${r.stellen.length - 1} weitere Schichten`} an diesem Tag.` : ""],
      frage: "Soll ich das im Plan vorbereiten?", chips: [{ text: "Ja, vorbereiten", frage: such }], gesten, tag: iso });
  } };
}

const KEIN_URLAUB = /\burlaub\b(?=.*(?:\bnicht\s+mehr\b|\bdoch\s+nicht\b|\bweg\b|\bzurück\b|\bstorn|\braus\b|\bstreich|\babgesagt\b))|\b(?:nicht\s+mehr|doch\s+(?:nicht|kein(?:en)?)|kein(?:en)?|storn\S*|streich\S*)\b.*\burlaub(?:\s+mehr)?\b/iu;   // « Sverre will nicht mehr Urlaub, weg damit » nimmt weg, es trägt nicht ein
function urlaub(q, { welt, kontext, jetzt }) {
  const weg = KEIN_URLAUB.test(q) && !/\?\s*$|^(?:bitte\s+)?(?:storn|lösch|nimm|streich|zieh|widerruf|ist|sind|hat|kann|warum|trag)/iu.test(q); if ((!FREI.test(q) && !weg) || /^(?:wer|wie|wann|welche[rsnm]?)\b/iu.test(q) || (/^(?:bitte\s+)?trag\S*\b/iu.test(q) && traegtEin(kontext))) return null;
  const p = personenImSatz(q, maVon(welt)); if (p.personen.length === 1 && weg) return { satz: `Storniere den Urlaub von ${p.personen[0].name}` }; if (p.mehrdeutig.length && !p.personen.length) return { f: vermehrt(p) }; if (p.personen.length !== 1 || ichBin(p.personen[0], kontext)) return null;
  const x = p.personen[0], T = tagIm(ohneNamen(q, [x]), jetzt), heute = berlinTag(jetzt); if (!T.gesagt) return { f: F(`${x.name} möchte frei haben.`, { frage: "An welchem Tag?", weiter: `${x.name} möchte Urlaub: ` }) };
  const t = tagWort(T.iso, heute), E = schichtenAm(welt, x, T.iso), A = abwesendHeute(welt, x, T.iso);
  const kopf = E === null ? `Der Wochenplan ${t} ist nicht gelesen.` : E.length ? `${x.name} ist ${t} eingeteilt: ${wo(E)}.` : `${x.name} ist ${t} nicht eingeteilt.`, gesten = nurSichtbar([zu("antr", "Abwesenheiten öffnen"), zuPlan(E && E[0] && E[0].weekTag)], kontext);
  if (A) return { f: F(A === "genehmigt" ? `${x.name} ist ${t} schon als abwesend eingetragen.` : `Für ${x.name} liegt ${t} schon ein Antrag vor, er ist noch nicht entschieden.`, { gesten, tag: T.iso }) };
  return { f: F(kopf, { mehr: [A === undefined ? "Ob schon ein Antrag da ist, ist nicht gelesen." : "Ein Antrag liegt noch nicht vor."], ...(traegtEin(kontext) ? { frage: "Soll ich den Urlaub eintragen?", chips: [{ text: "Ja, Urlaub eintragen", frage: `Trag für ${x.name} Urlaub ein vom ${anzeigeTag(T.iso)} bis ${anzeigeTag(T.iso)}` }] } : { frage: "Soll die Verwaltung den Urlaub prüfen und eintragen?", chips: [{ text: "Ja, an die Verwaltung", frage: `Weise der Verwaltung eine Aufgabe zu: Urlaub von ${x.name} am ${anzeigeTag(T.iso)} prüfen und eintragen, bis ${anzeigeTag(T.iso > heute ? berlinTagPlus(heute, 1) : heute)}` }] }), gesten, tag: T.iso }) };
}

function defekt(q, { welt, kontext, jetzt }) {
  if (!DEFEKT.test(q) || FRAGT.test(q) || istFreieFrage(q) || /\b(?:versicherung|unfallbericht|schadens?meldung|werkstatt)\b/iu.test(q)) return null;   // S2 24.12 : « Bereite die Meldung an die Versicherung vor: Panne » ist ein eigener Auftrag, kein Ausfall von heute
  const src = welt && welt.wissen && welt.wissen.r_fuhrpark, l = src && Array.isArray(src.fahrzeuge) ? src.fahrzeuge.filter((f) => f && txt(f.kennzeichen)) : null, da = fahrzeugeImSatz(q, l || []);
  const f = da.length === 1 ? da[0] : null; if (!f && !WAGEN.test(q)) return null; const mel = /^(?:bitte\s+)?(?:meld\S*|sag\S*|schreib\S*|gib|informier\S*)\s+(?:es\s+)?(?:dem|den|an\s+den)\s+fuhrpark\b(?:\s+bescheid)?\s*[,:]?\s*(?:dass\s+)?(.+)$/iu.exec(q); if (mel) return { satz: `Weise dem Fuhrpark eine Aufgabe zu: ${mel[1].replace(/[.!]+$/u, "")}, bis ${anzeigeTag(berlinTag(jetzt))}` };   // S2 25.12 : wer den Fuhrpark anspricht, bekommt die Aufgabe an ihn
  const was = (k) => `Weise dem Fuhrpark eine Aufgabe zu: ${k} ist ausgefallen, bitte Ersatzfahrzeug für heute stellen, bis ${anzeigeTag(berlinTag(jetzt))}`, gesten = nurSichtbar([zu("fzliste", "Fahrzeuge öffnen")], kontext);
  if (!f) return { f: F(l ? "Verstanden, ein Fahrzeug fällt aus." : "Verstanden. Die Fahrzeuge sind gerade nicht gelesen.", { frage: "Welches Kennzeichen hat es?", weiter: "Kaputt ist das Fahrzeug ", gesten }) };
  const wer = txt(f.mitarbeiterName) || txt((maVon(welt).find((m) => txt(m.id) === txt(f.mitarbeiterId)) || {}).name);
  return { f: F(`${txt(f.kennzeichen)} fällt aus.`, { mehr: [wer ? `Zugeordnet ist es ${wer}.` : ""], frage: "Soll der Fuhrpark ein Ersatzfahrzeug stellen?", chips: [{ text: "Ja, Fuhrpark beauftragen", frage: was(txt(f.kennzeichen)) }], gesten }) };
}

function anruf(q, { welt, kontext }) {
  if (!ANRUF.test(q)) return null; const p = personenImSatz(q, maVon(welt)); if (p.mehrdeutig.length && !p.personen.length) return { f: vermehrt(p) }; if (p.personen.length !== 1) return null;
  const n = p.personen[0].name, sd = (welt && welt.data && welt.data.stammdaten) || {}, m = istSichtbar("stamm", kontext) ? (sd.mitarbeiter || []).find((x) => x && (p.personen[0].maId ? txt(x.id) === txt(p.personen[0].maId) : klein(x.name) === klein(n))) : null, href = m ? anrufHref(m.tel) : "";   // A5 24.12 : wer die Nummer sehen darf (Stammdaten), ruft mit einem Tipp an
  if (href) return { f: F(`${n}: ${txt(m.tel)}`, { gesten: [{ id: "anruf", art: "link", text: "Anrufen", href }], chips: [{ text: "Lieber schreiben", frage: `Schick ${n} eine Nachricht` }] }) };
  return { f: F(m ? `Bei ${n} ist keine Nummer eingetragen, die ich anrufen kann.` : "Die Nummer habe ich hier nicht.", { frage: `Soll ich ${p.personen[0].name} schreiben?`, chips: [{ text: "Ja, schreiben", frage: `Schick ${p.personen[0].name} eine Nachricht` }] }) };
}
function meinEinsatz(q, { welt, kontext, jetzt }) {
  const k = kontext && kontext.person; if (!ICH_EIN.test(q) || !k || !txt(k.name)) return null;
  const { iso } = tagIm(q, jetzt), t = tagWort(iso, berlinTag(jetzt)), E = schichtenAm(welt, { name: txt(k.name), maId: txt(k.maId) }, iso);
  return { f: F(E === null ? `Der Wochenplan ${t} ist nicht gelesen.` : E.length ? `Du bist ${t} eingeteilt: ${wo(E)}.` : `Du bist ${t} nicht im Wochenplan eingeteilt.`, { gesten: nurSichtbar([zuPlan(E && E[0] && E[0].weekTag), zu("heute", "Meine Aufgaben öffnen")], kontext), tag: iso }) };
}

const k0 = (q) => klein(q);
/** Antwortet der Satz auf « Was soll ich schreiben? », oder fängt etwas Neues an ? */
const anderesThema = (q, weiter, z) => { if (istKlarerBefehl(q) || /\d+(?:[.,]\d+)?\s*(?:€|euro\b)|\b(?:kriegt|bekommt|verdient)\b.*\d/iu.test(q)) return true; const p = personenImSatz(q, maVon(z.welt)).personen || []; return p.length > 0 && p.every((x) => !txt(weiter).includes(x.name)); };
/** Wily fragte nach einem Tag : ohne Tag, oder mit einer anderen Person, ist der Satz etwas Neues. Ein, zwei Worte bleiben eine Antwort. */
const neuesThema = (q, f, z) => { const w = txt(q).split(/\s+/u); if (w.length < 3 || /\bNachricht: $/u.test(f.weiter)) return false; if (!/:\s*$/u.test(f.weiter) && /^\p{L}{3,}\s[^:]*:\s+\p{L}/u.test(txt(q))) return true;   /* 25.12. : « Notiz am Kombi 3: Reifen quietschen » ist keine Uhrzeit für das Bußgeld davor */ if (!/:\s*$/u.test(f.weiter) && /^(?:wer|wann|wie\s+viele?|welche\S*|wo|warum|zeig\S*)\s/iu.test(txt(q))) return true; if (/\bFahrzeug\s*$/u.test(f.weiter) && /^(?:brauch\p{L}*|ich|wir|schick\p{L}*|sag|schreib\p{L}*|alle\p{L}*)\s/iu.test(txt(q)) && !/\b(?:kennzeichen|auto|bus|wagen|\p{L}*wagen|sprinter|transporter|kombi|bulli)\b|\b\p{L}{1,3}[-\s]\p{L}{1,2}[-\s]?\d{1,4}\b/iu.test(txt(q))) return true;   /* MA-3 25.12 : « Welches Kennzeichen? » verschluckte « wer hat morgen frei » */ const p = personenImSatz(q, maVon(z.welt)).personen || []; if (p.length && p.every((y) => !txt(f.weiter).includes(y.name))) return !/\bTermin mit\b/u.test(f.weiter); return /\bUrlaub: $/u.test(f.weiter) && !tagIm(q, z.jetzt || new Date()).gesagt && !/\d/u.test(q); };
/** La réponse à la question que Josan vient de poser : oui, non, un des choix, ou la suite demandée. */
/** K7 25.12 : « Schulung Brandschutz Cleo zurückholen » ist ein neuer Auftrag und nicht der fehlende Grund der offenen Karte. */
function antwortDarauf(gesagt, faden, z = {}) { const { welt, ordre } = z, ganzNeu = () => { const s = txt(gesagt); return !!(ordre && z.kontext && z.kontext.drole && s.split(/\s+/u).length > 2 && ((n) => typeof n === "string" && ordre(n))(amtSatz(s, z))); }, istAuftrag = () => !!(ordre && ordre(q)) || ganzNeu();
  const x = (faden || []).at(-1), q = x ? antwortAufDeutsch(gesagt, { vorher: x.text, offen: !!x.befehl && x.stand === "offen" && !(ordre && ordre(gesagt)) }) : gesagt, k = txt(q).replace(/[.!]+$/u, ""), ja = JA.test(k.replace(/\s*,\s*/gu, " "))   /* « Ja, mach das. » : la virgule ne change rien */, nein = NEIN.test(k); if (x && x.f && x.f.loesen && loestAn() && !x.befehl && (ja || nein)) return nein ? { f: F("Gut, ich mache nichts.") } : x.f.loesen.haupt ? { loesen: x } : { f: F(x.f.loesen.tippen ? "Das bestätigst du bitte selbst. Tipp dafür oben auf den Knopf." : "Dafür brauche ich noch eine Angabe. Tipp bitte oben auf den Knopf.") }; if (x && x.f && x.f.nachfrage && !x.befehl && (ja || nein)) return nein ? { f: F(x.f.vorschlaege[0].ziel ? "Gut, ich öffne nichts." : "Gut, ich frage nicht.") } : x.f.vorschlaege[0].ziel ? { genau: x.f.vorschlaege[0] } : { satz: x.f.vorschlaege[0].frage, ...(x.f.vorschlaege[0].sofort ? { sofort: x.f.vorschlaege[0].sofort } : {}) }; { const g1 = ja && x && x.f && !x.befehl && x.f.kurz === undefined && x.f.art !== "refus" ? (x.f.gesten || []).filter((g) => g && g.art === "auftrag") : []; if (g1.length === 1) return { geste: g1[0], von: x }; }   /* « Mach das » après CHAQUE proposition de Wily (T1, 24.12.) : la réponse propose UN ordre (son bouton) → le oui le pose, il attend alors son propre « Ja ». Deux boutons ou plus : on ne devine pas. */
  if (!x || (x.f && x.f.kurz === undefined && !x.befehl && x.f.art !== "refus")) return null;
  if (x.zurueckFragt && x.stand === "lauf" && (ja || nein)) return ja ? { zurueck: x } : { f: F("Gut, es bleibt so.") };   // la carte ramenée par « Mach das rückgängig » attend ce oui
  if (x.befehl && x.stand === "offen") { const paket = x.paket ? faden.filter((y) => y.paket === x.paket && y.stand === "offen" && !y.befehl.blockiert) : []; if (nein) return paket.length > 1 ? { nein: x, alle: paket } : { nein: x }; if (!ja) { const k = eigeneMeldung(q, x) || /^(?:bitte\s+)?(?:leg|mach|schreib|erstell|melde|trag|nimm|buch|schick)\p{L}*\s/iu.test(txt(q)) && mundAmt(q, z) ? null : korrigiert(q, x, { welt });   /* A5 25.12 : ein neuer, ganzer Auftrag ist keine Angabe zur offenen Karte */ return !k || (!/^(?:nein|nee|doch|lieber|sondern|ich\s+mein)/iu.test(k0(q)) && istAuftrag()) ? null : k.nein ? { nein: x } : { satz: k.satz, statt: x }; } if (paket.length > 1) return { ja: x, alle: paket }; const zu = !x.befehl.auftrag || x.befehl.blockiert, w = (x.befehl.pruefungen || []).find((p) => p && p.stand === "verweigert"); return zu ? { f: F(w ? satzende(w.text) : "Das ist noch nicht bereit. Es ist nichts passiert.") } : { ja: x }; }
  const f = x.f || {}, v = f.vorschlaege || []; if (ja && f.art === "refus") return { relais: x }; if (!f.kurz) return null;
  if (ja && v.length && /^Ja\b/u.test(v[0].text)) return v[0].ziel ? { genau: v[0] } : { satz: v[0].frage, ...(v[0].sofort ? { sofort: v[0].sofort } : {}) }; const nv = nein && v.find((c) => /^Nein\b/u.test(c.text)); if (nv) return { satz: nv.frage }; if (nein && f.art === "praezisierung") return { f: F("Gut, ich mache nichts.") };
  // S2 24.12 : « Soll ich es weitergeben? », « Soll ich? » : « Ja » suffit ; plusieurs services : lequel ; « Nein » : rien.
  if ((ja || nein) && v.length && (f.saetze || []).some((y) => /\bsoll\s+ich\b[^?]*\?/iu.test(txt(y && y.text)))) return nein ? { f: F("Gut, ich mache nichts.") } : v.length === 1 ? { satz: v[0].frage } : { f: { ...F("An wen?"), vorschlaege: v } };
  if (/^Schick\b/u.test(txt(f.weiter)) && f.weiter.endsWith(": ") && !FRAGT.test(q) && !SCHREIB.test(q) && anderesThema(q, f.weiter, z)) {   // Z0, Prüfung 24.12. : « cleo kriegt ab januar 19,50 » ging als Nachricht an Alba. Nennt der Satz jemand anderen, Geld oder einen Auftrag, fragt Wily, bevor daraus ein Brief wird
    const wem = txt(f.weiter).replace(/^Schick\s+/u, "").replace(/\s+eine Nachricht:.*$/u, "");
    return { f: F(`„${txt(q)}“`, { frage: "Soll ich das so schreiben, oder ist es etwas Neues?", chips: [{ text: `An ${wem} schreiben`, frage: `${f.weiter}${satzende(q)}` }, { text: "Etwas Neues", frage: txt(q) }] }) };
  }
  if (/^Erinnere mich:/u.test(txt(f.weiter)) && q.split(/\s+/u).length > 5) return null;   // S2 25.12 : « Wann soll ich dich erinnern? » hört auf eine Zeit, nicht auf den nächsten ganzen Satz
  if (f.weiter && !FRAGT.test(q) && !SCHREIB.test(q) && !(!f.weiter.endsWith(": ") && (ordre && ordre(q) || lesen(q, z))) && !ganzNeu()) return { satz: `${f.weiter}${f.weiter.endsWith(": ") ? satzende(q) : txt(q)}`, nochmal: true };
  const worte = W(k).trim(), treffer = v.filter((c) => W(c.text).includes(` ${worte} `) || (!FRAGEWORT.test(worte) && klein(c.text).split(/\s+/)[0] === worte.split(" ")[0]));   // « Wer arbeitet morgen? » ist nicht der Vorschlag « Wer ist heute im Einsatz? », nur weil beide mit « Wer » anfangen
  return worte && worte.split(" ").length <= 4 && treffer.length === 1 ? { satz: treffer[0].frage } : null;
}

/** S2 24.12 : la réécriture d'un ordre court (siebenOrdre) ne remplace pas un ordre que Josan lit déjà quand elle en perdrait quelque chose :
 *  le texte dit après « : », un nombre (date, heure, quantité), ou un mot écrit avec une majuscule (nom, Baustelle, chose). Mesuré sur zug27 :
 *  « Such einen Ersatz für … » devenait « Buche eine Unterkunft für … », « Erfass eine Abweichung zu X: … » devenait « …: Zu : … ». */
const verliert = (alt, neu) => { if (/:\s+\S/u.test(alt)) return true; const f = klein(neu);
  return (alt.match(/\d+(?:[.:,]\d+)*/gu) || []).some((x) => !f.includes(x)) || alt.split(/\s+/u).slice(1).map((w) => w.replace(/^[^\p{L}]+|[^\p{L}]+$/gu, "")).some((w) => w.length > 3 && /^\p{Lu}/u.test(w) && !f.includes(klein(w))); };
/**
 *  @param o.welt · o.kontext · o.faden (le fil de l'écran) · o.jetzt
 *  @returns `null` (la phrase d'hier, le chemin d'hier) · { satz } à poser à sa place · { f } la réponse · { lies(welt) } une réponse à lire ·
 *           { ja } | { nein } | { relais } : la réponse porte sur cette entrée du fil.
 */
/** « di », « mi », « do » sind auch fremde Worte (« Yes, do it ») : sie zählen nur in einem deutschen Satz, der eine Person, eine Baustelle oder eine Funktion nennt. */
const hausTag = (q, welt) => { const k = tagKurz(q); if (k === q || /\bdo\s+(?:it|you|not|this|that|the|we|they)\b|[łśćźżąęńğışțșăâ]|(?:^|[^\p{L}])(?:w|na|za|jutro|dziś|bugün|yarın|azi|mâine)(?!\p{L})/iu.test(q)) return q; const orte = orteIm(welt), P = personenImSatz(k, maVon(welt)); if (satzAufDeutsch(q, { namen: maVon(welt).map((m) => m && m.name), orte })) return q; return P.personen.length || P.mehrdeutig.length || orteImSatz(k, welt).length || funktionen(k).length || /(?:^|[^\p{L}])(?:überall|lücken?|schicht(?:en)?|posten)(?!\p{L})/iu.test(k) ? k : q; };
/** S5 25.12 : ein ganzer Auftrag in drei Wörtern (« linus montag musterstadt ») ist keine Fortsetzung der Frage davor. */
export const ganzerKurzAuftrag = (q, o) => !!ordreKurz(q, o) || !!(o.drole && dossierAn() && (dossierAuftrag(q, { faden: o.faden || [], jetzt: o.jetzt }) || dossierSagt(q, { faden: o.faden || [], jetzt: o.jetzt })));
/** MA-1 25.12 : « wann Schicht fertig Samstag und wer kommt nach mir » : jede der zwei Fragen für sich gelesen ; das Faktenraum gibt die erste Antwort und den Knopf für die zweite (zweiFragen1225.js). */
const gelesenMa = (q, o) => mitTag(unterwegsLesen(q, o, false), q), zweiMal = (roh, o) => { const z = zweiFragen(roh); if (!z) return null; const kennt = (s) => !o.kennt || o.kennt(s), L = z.map((q) => { const r = gelesenMa(q, o); return r && r.f ? null : r && r.satz && !/:\s/u.test(r.satz) && kennt(r.satz) ? r.satz : kennt(q) ? q : ""; }); if (!L[0] || L[0] === L[1]) return null; const satz = `${L[0].replace(/[?.!\s]+$/u, "")}? und ${(L[1] || z[1]).replace(/^\p{Lu}/u, (x) => x.toLowerCase())}`; return satz.toLowerCase() === String(roh).toLowerCase() ? null : { satz, zeigt: txt(roh) }; };
/** MA-1 25.12 : in der App des Mitarbeiters geht der genannte Tag nie verloren (« mit wem arbeite ich am Dienstag » bekam den Plan von heute). */
const mitTag = (r, q) => (r && r.satz ? tagBleibt(r, q) : r);
/** Die Karte oder die Frage zum Unfall ist offen : « in den Finger geschnitten » ist dann die Antwort darauf, 112 stand schon da. */
const unfallOffen = (faden) => { const x = (faden || []).at(-1); return !!x && ((x.befehl && x.stand === "offen" && /unfall/iu.test(`${txt(x.befehl.titel)} ${txt((x.befehl.auftrag || {}).id)}`)) || /unfall/iu.test(txt(((x.f || {}).weiter || {}).satz))); };
const mitGrund = (r, roh) => { if (!r || !r.satz) return r; const satz = grundBleibt(txt(roh), r.satz); return satz === r.satz ? r : { ...r, satz }; };
/** MA-3 25.12 : in der App des Mitarbeiters zuerst Mundart und zerteilte Wörter (voll1224/maMundart1225.js), dann jeder Leser. */
const imPlan = (q, o) => { if (notfallStufe(q)) return null; const z = { jetzt: new Date(), ...o }, m = landMundart(q, woerterDerWelt(o.welt)); return (/urlaub/iu.test(m) && fehltSatz(m, z)) || planZuerst(q, z) || planAlltag(m, z) || planSchiebt(m, z)  || planSatz(m, z) || fehltSatz(m, z) || (/\d\d\.\d\d\.\d{4}/u.test(q) && z.ordre && z.ordre(q) ? null : antragReden(q, z) || teamReden(q, z) || lageReden(q, z) || planReden(q, z)); };
/** A1 25.12 : die Karte « Urlaubsverfall aufheben » fragte nach dem Grund ; « Die Änderung vom Urlaub von Ida ist ok » wurde dieser Grund. Ein ganzer Auftrag zu jemandem, der nicht auf der Karte steht, ist keine Antwort. */
export const eigenerSatz = (q, o, karte) => { try { const z = { jetzt: new Date(), ...o }, r = fehltSatz(landMundart(txt(q), woerterDerWelt(o.welt)), z) || planZuerst(q, z) || planReden(q, z), n = (typeof r === "string" || (r && r.kopf)) && personenImSatz(q, maVon(o.welt)).personen, da = klein(JSON.stringify([(karte && karte.entwurf) || "", (karte && karte.buero && karte.buero.satz) || ""])); return !!n && n.length > 0 && !n.some((p) => da.includes(klein(p.name).split(" ")[0])); } catch { return false; } };
/** A1 25.12 : « Alba nicht krank melden » fragte « Soll ich Ersatz suchen? » : ein « nicht » bekommt keine Gegenfrage. */
export function unterwegs(roh, o = {}, folge = false) {   // MA-3 25.12 : « Problem auf der Baustelle: Problem auf der Baustelle: … » stand so auf der Karte ; der Anfang bleibt einmal, und ein unveränderter Satz geht weiter
  if (!folge && o.kontext && kontoHandelnAn() && !unfallOffen(o.faden) && !txt((((o.faden || []).at(-1) || {}).f || {}).weiter)) {   // COORD 25.12 : eine Frage nach einem Tag bekommt ihre Antwort, nie einen Schirm (lib/assistent/tagesFrage1225.js)
    const tf = !o.kontext.drole || TAG_ROLLEN.includes(o.kontext.drole) ? tagesFrage(txt(roh), o.jetzt || new Date()) : null; if (tf) return { satz: o.kontext.drole ? `⇢plan-f28 tageslage ${tf.zeit}` : `Wo arbeite ich ${tf.zeit}?`, zeigt: txt(roh), klar: true };
    const tw = o.kontext.drole && TAG_ROLLEN.includes(o.kontext.drole) ? tagWer(txt(roh), o.jetzt || new Date()) : null; if (tw && !(tw.einfach && ohneGerede(txt(roh)) === txt(roh))) return { satz: tw.einfach ? `Wer arbeitet ${tw.zeit}?` : `⇢plan-f28 tageslage ${tw.nacht ? "nachts " : ""}${tw.zeit}`, zeigt: txt(roh), klar: true };   // S2 25.12 : « wer muss übermorgen raus », mit allem Gerede drumherum
    const rein = o.kontext.drole ? ohneGerede(txt(roh)) : txt(roh); if (rein !== txt(roh) && istFrage(rein)) { const w = unterwegs(rein, o, folge); return w && w.satz ? { ...w, zeigt: txt(roh) } : w || { satz: rein, zeigt: txt(roh), klar: true }; }
    const ob = /(?:^|[\s,])(?:nein|nee|nö|warte|quatsch|ich\s+mein\p{L}*|sondern)(?![\p{L}])/iu.test(txt(roh)) ? null : ohneBitte(txt(roh)); if (ob && ob !== txt(roh)) { const w = unterwegs(ob, o, folge); return w && w.satz ? { ...w, zeigt: txt(roh) } : w || { satz: ob, zeigt: txt(roh), klar: true }; }
  }
  const NEIN = { mehr: ["Es ist nichts passiert."] }, amt = !folge && o.kontext && o.kontext.drole && kontoHandelnAn(); if (amt && katalogFrage(roh, o.kontext.drole) && !(o.kontext.drole === "teamleiter" && !txt((((o.faden || []).at(-1) || {}).f || {}).weiter) && typeof tlSatz(roh, o) === "string")) return null; if (amt && /(?:^|\s)krank(?:\s|melden|schreiben|$)/iu.test(txt(roh)) && sagtNicht(roh)) return { klar: true, f: F("Gut, das mache ich nicht", NEIN) };
  const wK = !folge && o.kontext && kontoHandelnAn() && !txt((((o.faden || []).at(-1) || {}).f || {}).weiter), wZ = { jetzt: o.jetzt || new Date(), welt: o.welt, datum: !!(o.kontext && o.kontext.drole) }, klar = wK ? werteKlar(roh, wZ) : roh; { const ws = wK && o.kontext.drole ? wagenStatt(klar, personenImSatz(klar, maVon(o.welt)).personen.map((p) => p.name)) : null; if (ws && ws !== txt(roh) && (!o.ordre || o.ordre(ws))) return { satz: ws, zeigt: txt(roh), klar: true }; } let r = null; if (klar !== roh) { r = unterwegsGanz(roh, o, folge); r = r && r.klar && r.satz && !fremderTag(klar, r.satz, wZ.jetzt) ? { ...r, satz: werteKlar(r.satz, wZ) } : null; } if (!r) r = unterwegsGanz(klar, o, folge); if (wK && r && r.satz && o.karte) { const mit = werteKommenMit(klar, r.satz, { ...wZ, karte: (s) => o.karte(s) || (o.ordre && o.ordre(s) ? "auftrag" : null) }); if (mit !== r.satz) r = { ...r, satz: mit }; } if (wK && klar !== roh && klar !== txt(roh)) r = !r ? { satz: klar, zeigt: txt(roh) } : r.satz ? { ...r, zeigt: txt(roh) } : r;   // S5 25.12 : « am 4.1 », « Zeischtig », « bus6 », und der Tag, den ein Leser vergessen hat (voll1224/werteKlar1225.js)
  if (amt && r && r.f && (r.f.saetze || []).some((x) => /^Soll ich\b.*\?$/u.test(txt(x && x.text))) && sagtNicht(roh)) return { klar: true, f: F("Gut, das mache ich nicht", NEIN) }; if (!r || !r.satz) return r; if (amt && !r.gesagt && nurGefragt(roh, r.satz) && !(o.kontext.drole === "teamleiter" && r.satz === tlSatz(roh, o))) return null; const satz = r.satz.replace(/^([^:]{8,45}:\s+)(?:\1)+/u, "$1"); return satz === r.satz ? r : satz === txt(roh) ? null : { ...r, satz };
}
/** « Hat Enno seinen Urlaub schon genehmigt bekommen » wurde « Genehmige den Urlaub » : aus einer Frage wird nie ein Auftrag. */
/** MA-3 25.12 : « ist zeiten heute ok » und « haben die maßnahme umgesetzt » sagen etwas und fragen nichts. */
const GESAGT = /^(?:ist[\s-]?zeiten|haben\s+(?:die|den|das)\s+\S+\s+(?:um|ge|er|be|ver|ab|aus)\S*(?:t|en))\s*(?:(?:heute|gestern|von|ok|okay|passt|passen|stimmen).*)?$/iu;
const nurGefragt = (roh, satz) => fragtNur(txt(roh)) && !GESAGT.test(txt(roh)) && !/^⇢/u.test(satz) && !istFrage(satz);
/** Der Satz der Tafel, durch die übrigen Leser geführt, damit er in der Form seiner Karte ankommt ; « ⇢… » und zwei Aufträge (« … Dann … ») gehen unverändert weiter. */
/** Welche Karte der Satz bekäme. Der Schirm gibt `ordre` als Ja/Nein und `karte` als Name ; ein Auftrag ohne Bürokarte (Katalog, Nachricht) zählt als allgemein. */
const kartenId = (z, s) => { const b = z.ordre(s); return b && b !== true ? (b.buero && b.buero.id) || b.titel || "" : (z.karte && z.karte(s)) || (b ? "wissen" : ""); };
/** Fängt der Satz mit dem Tun an (« Leg … an »), liest ihn seine Karte selbst ; sonst (« neuer Artikel: Kniepolster ») bekommt sie den ganzen Satz. */
const TUT_VORN = /^(?:bitte\s+)?(?:leg|trag|setz|mach|nimm|gib|lösch|entfern|hol|zieh|schließ|öffne|erstell|erfass|bestell|bereite|melde?|markier|änder|korrigier|fordere?|erinner|schreib|verschieb|verlänger|benenn|storniere?|sperr|lade?|stell|halt|bewerte?|prüf|fass|entscheide|brich|bestätig|streich|notier|frag|schick|buch)\p{L}*\s/iu;
/** K7 25.12 : die Wendungen aus Personal, Dokumenten, Schulung, QM und Audit (voll1224/auftragAmt1225.js) ; nur wenn der Satz wirklich eine Karte ist, und nie, wenn er seine richtige schon hat. */
/** Der Leser der Büro-Module : eine Frage nur, wo sonst nichts käme ; eine Karte nie an die Stelle einer genauen Karte. */
const tlLiest = (q, o) => tlAuftrag(txt(q), { jetzt: o.jetzt || new Date(), namen: maVon(o.welt).map((m) => txt(m && m.name)).filter(Boolean), orte: orteIm(o.welt).filter(Boolean), kunden: (woerterDerWelt(o.welt).kunden || []).map(txt).filter(Boolean) });
function amtNeu(q, z) {
  if (!z.ordre || (z.kontext && z.kontext.drole === "teamleiter" && tlLiest(q, z))) return null;   // MA-3 kennt die Sätze der Teamleiter und rechnet « 5 Tage mehr » selbst
  const s = amtSatz(q, z); if (!s) return null; const m = mundAmt(q, z), war = kartenId(z, (m && (m.satz || (typeof m === "string" ? m : ""))) || q); if (typeof s !== "string") return !s.vor && (m || (war && war !== "wissen")) ? null : s;
  const neu = kartenId(z, s); if (!neu || neu === "wissen" || (war !== neu && !amtStatt(war, neu))) return null; return war === neu ? (m && (m.satz || typeof m === "string") ? null : imDialekt(q, z.welt) === txt(q) && TUT_VORN.test(q) ? { satz: q } : { satz: s }) : { satz: s };
}
/** K7 25.12 : « Abweichung Probeheim abschließen » wurde zur Abschluss-Probe : die genaue Karte von QM und Dokumenten geht vor. */
const LN_WORT = /leistungs|zettel|(?:^|[^\p{L}])lnw?s?(?![\p{L}])/iu;
const amtVorGeld = (g, roh, o) => {
  if (!g || !g.id) return false; const q = txt(roh), ln = /^ln/u.test(g.id) && !LN_WORT.test(q);
  if (ln && /(?:^|[^\p{L}])audits?(?!\p{L})/iu.test(q) || /^kunde_neu/u.test(g.id) && /angebot/iu.test(q) || /^(?:bitte\s+)?übernimm\s+den\s+auftrag(?!\p{L})/iu.test(q) || (g.f && g.id === "buero_kondition" && /[Kk]ondition\s+von\s+\p{Lu}/u.test(q)) || (g.id === "lnmail_senden" && /unterschr/iu.test(q)) || (g.id === "meldungag" && /^prüf\p{L}*\s.*anfrage/iu.test(q))) return true;
  const s = o.ordre || ln ? amtSatz(q, { jetzt: new Date(), ...o }) : null; if (!s) return false; if (!o.ordre) return ln; return ln && /^ln(?:_nein|_datei_wieder|_sammel)?$/u.test(g.id) || (typeof s === "string" && amtStatt(g.id, kartenId(o, s)));
};
function ausMundAmt(q, z, o) {
  const mein = amtNeu(q, z); if (mein) return mein.satz ? { satz: mein.satz, zeigt: q, klar: true } : { klar: true, f: F(mein.kopf, { mehr: mein.mehr, frage: mein.frage, chips: mein.chips, ...(mein.weiter ? { weiter: mein.weiter } : {}) }) };
  const am = mundAmt(q, z); if (!am || (typeof am === "string" && nurGefragt(q, am))) return null; if (typeof am === "object") return { klar: true, f: { ...F(am.kopf, { mehr: am.mehr, frage: am.frage, chips: am.chips }), passt: true } };
  if (am.startsWith("⇢") || /\.\s+Dann\s/u.test(am)) return { satz: am, zeigt: q, klar: true }; const w = unterwegs(am, { ...o, schonKurz: true, schonKlar: true }); return w ? { ...w, zeigt: q, klar: true } : { satz: am, zeigt: q, klar: true };
}
/** Der Satz im Hochdeutschen : erst übersetzen, dann verbessern (« vo Montag uff Dienschdag, ne, doch Mittwoch » ersetzte sonst den Montag). */
const imDialekt = (q, welt) => { const namen = [...maVon(welt).map((m) => m && m.name), ...orteIm(welt)]; return betragGesprochen(hochdeutsch(ausDemSueden(diktiert(q), namen), namen)); };
/** S2 25.12 : der ganze Satz, bevor ihn jemand an « und » teilt oder einen Namen darin sucht (« zeig mir wer keine Stunden hat und schick denen eine Erinnerung »). Ein Notfall und eine offene Rückfrage gehen vor. */
/** Ein Unfall, der schon in den Akten steht : gefragt wird nach der Meldung, geholfen werden muss niemandem mehr. */
export const UNFALL_AKTE = /\bunfall\s+(?:vom|von|der|des)\s.*(?:\bbg\b|gemeldet|abschließ|abgeschlossen|bericht)/iu;
export function mundFrueh(saetze, o = {}) {
  if (!(o.kontext && o.kontext.drole) || o.kontext.drole === "mitarbeiter" || !kontoHandelnAn() || unfallOffen(o.faden) || txt((((o.faden || []).at(-1) || {}).f || {}).weiter)) return null; const z = { jetzt: new Date(), ...o };
  for (const roh of new Set(saetze.map(txt).filter(Boolean))) { if ((notfallStufe(roh) && !UNFALL_AKTE.test(roh)) || zugGefahr(roh, { melden: false })) return null; for (const q of new Set([roh, imDialekt(roh, z.welt)])) { const am = ausMundAmt(q, z, o); if (am) return am; } } return null;
}
/** MA-3 25.12 : ein Auftrag des Teamleiters, kurz gesagt → Text · { kopf, … } · null. Der Schirm fragt damit auch, ob ein Satz neu ist und nicht der Rest der offenen Karte (« ursache war die fehlende einweisung » wurde die Begründung davor). */
export const tlSatz = (roh, o = {}) => tlAuftrag(txt(roh), { jetzt: o.jetzt || new Date(), namen: maVon(o.welt).map((m) => txt(m && m.name)).filter(Boolean), orte: orteZuerst(orteIm(o.welt).filter(Boolean), ((o.welt || {}).data || {}).weeks, o.jetzt || new Date()), kunden: (woerterDerWelt(o.welt).kunden || []).map(txt).filter(Boolean) });
function unterwegsGanz(roh, o = {}, folge = false) { if (o.kontext && o.kontext.drole && kontoHandelnAn() && (FESTE_FORM.test(txt(roh)) || istFest(roh, o) || ((folge || o.schonWort) && (MATERIAL_FORM.test(txt(roh)) || MEHR_SATZ.test(txt(roh)))))) return null;   // Z1 25.12 : schon in der Form seiner Karte
  if (!folge && o.kontext && o.kontext.drole === "teamleiter" && kontoHandelnAn() && !txt((((o.faden || []).at(-1) || {}).f || {}).weiter) && !notfallStufe(txt(roh)) && !beinaheUnfall(txt(roh)) && !zugGefahr(roh, { melden: false })) {   // MA-3 25.12 : die Aufträge des Teamleiters, kurz gesagt (voll1224/tlAuftrag1225.js) ; S5 : vor den Tafeln des Büros, die dieselben Worte anders lesen
    const t = tlSatz(roh, o); if (t && t.kopf) return { klar: true, f: F(t.kopf, { mehr: t.mehr, frage: t.frage, chips: t.chips }) }; if (t && klein(t) !== klein(roh)) return { satz: t, zeigt: txt(roh), klar: true, gesagt: !/\?\s*$/u.test(txt(roh)) }; }
  if (!folge && !o.schonKlar && !o.schonKurz && o.kontext && o.kontext.drole && kontoHandelnAn() && !unfallOffen(o.faden)) { let g = geldSatz(roh, { jetzt: new Date(), ...o }); if (g && amtVorGeld(g, roh, o)) g = null; if (g && (/^Trag (?:\p{L}+e )?Kosten ein/u.test(txt(g.satz)) || (/^(?:Ents|S)perr den Kunden/u.test(txt(g.satz)) && !/kund|firma/iu.test(txt(roh))) || /versicher/iu.test(txt(roh)))) { const z = txt((ressourcenWort(txt(roh), o) || {}).satz); if (z && (!/versicher/iu.test(txt(roh)) || /Versicherung/u.test(z))) g = null; } const offen = !!txt((((o.faden || []).at(-1) || {}).f || {}).weiter); if (offen && !(g && g.satz && txt(roh).split(" ").length > 4)) { /* die Antwort auf eine offene Frage */ } else if (g && g.f) return { klar: true, f: F(g.f.kopf, { mehr: g.f.mehr, frage: g.f.frage, chips: g.f.chips }) }; else if (g && !gleichGesagt(g.satz, roh)) return { satz: g.satz, zeigt: txt(roh), klar: true }; else if (g) return null; }   // Z2 25.12 : Finanzen, Rechnungen, Kunden, Leistungsnachweise, wie gesagt (voll1224/mundGeld1225.js)
  if (!folge && o.kontext && o.kontext.drole && kontoHandelnAn() && !unfallOffen(o.faden) && !txt((((o.faden || []).at(-1) || {}).f || {}).weiter)) { const g = hausTag(tagKlar(txt(roh)), o.welt), pa = imPlan(g, o); if (pa) return typeof pa === "string" ? { satz: pa, zeigt: txt(roh), klar: true } : { klar: true, f: F(pa.kopf, pa) }; }   // A1 25.12 : « arvid vertritt elif am dienstag », « modellingen dienstag ist gestorben » : vor der Unfall-Frage, vor jedem Rater (voll1224/planAlltag1225.js)
  if (!folge && o.kontext && kontoHandelnAn() && !unfallOffen(o.faden) && !beinaheUnfall(txt(roh))) { const n = notfallZuerst(roh, { drole: o.kontext.drole || null, jetzt: o.jetzt || new Date(), namen: o.kontext.drole ? maVon(o.welt).map((m) => txt(m && m.name)) : (((o.welt || {}).ma || {}).stamm || []).map((m) => txt(m && m.name)) }); if (n) return { f: F(n.kopf, { mehr: n.mehr, frage: n.frage, chips: n.chips, gesten: n.team ? [{ id: "chat", art: "navigation", ziel: { tab: "chat" }, text: "Team öffnen" }] : [], ...(n.sprache ? { sprache: n.sprache } : {}) }), klar: true }; }   // MA-3 25.12 : ein Verletzter vor jedem anderen Leser, auch mitten in einer Frage (notfall1225.js)
  if (!folge && o.kontext && kontoHandelnAn()) { const g = zugGefahr(roh, { melden: !o.kontext.drole }) || ortGefahr(roh, { rolle: o.kontext.drole || null, jetzt: o.jetzt || new Date() }); if (g) return { klar: true, f: F(g.kopf, { frage: g.frage, chips: g.chips }) }; }   // MA-3 25.12 : ein Zug im gesperrten Gleis (voll1224/maBau1225.js)
  if (!folge && !o.schonWort && !o.schonKlar && !o.schonKurz && o.kontext && o.kontext.drole && kontoHandelnAn()) {   // Z1 25.12, Ordre du Chef : jeder Auftrag seines Bereichs in allen seinen Worten (voll1224/ressourcenWort1225.js) ; danach geht der Satz den ganzen Weg weiter
    const l = (o.faden || []).at(-1), w0 = ressourcenWort(txt(roh), { ...o, weiter: txt(((l || {}).f || {}).weiter) }), w = w0 && !w0.satz && (w0.weiter || /^Welche/u.test(w0.frage)) && txt(roh).split(/\s+/u).length > 4 && !w0.fest && ressourcenOrdre(txt(roh), o.welt, o.kontext) ? null : w0; if (w && !w.satz) return { klar: true, f: F(w.kopf, w) };
    if (w) { const n = unterwegs(w.satz, { ...o, schonWort: true, faden: l && l.f && l.f.weiter ? [...o.faden.slice(0, -1), { ...l, f: { ...l.f, weiter: null } }] : o.faden }); if (n || w.satz !== txt(roh)) return n ? { ...n, zeigt: txt(roh), klar: true } : { satz: w.satz, zeigt: txt(roh), klar: true }; }
  }
  if (!folge && !o.schonKlar && !o.schonKurz && o.kontext && o.kontext.drole && kontoHandelnAn() && !txt((((o.faden || []).at(-1) || {}).f || {}).weiter)) { const am = ausMundAmt(txt(roh), { jetzt: new Date(), ...o }, o); if (am) return am; }   // S2 25.12 : die Sätze aus der Prüfung von Z0, die eine falsche Karte bekamen (voll1224/mundAmt1225.js)
  { const l = (o.faden || []).at(-1); if (l && l.f && txt(l.f.weiter) && neuesThema(txt(roh), l.f, o)) o = { ...o, faden: [...o.faden.slice(0, -1), { ...l, f: { ...l.f, weiter: null } }] }; }   // Z0 25.12 (examen) : « An welchem Tag? » pour Sverre avalait les trois phrases suivantes, et « alba krank » serait devenu une absence de Sverre
  if (!folge && !o.sinn && !o.schonMeint && o.kontext && !o.kontext.drole && kontoHandelnAn() && !unfallOffen(o.faden) && !txt((((o.faden || []).at(-1) || {}).f || {}).weiter)) {   // MA-1 25.12 : jeder Auftrag, zwanzig Arten ihn zu sagen (voll1224/maReich1225.js), vor den Lesern, die sonst eine Nachricht daraus machen
    const t0 = maReich(txt(roh), { ...maZeug(o), nurRegel: true, voll: true }), t = typeof t0 === "string" && maVerliert(txt(roh), t0) ? null : istKlar(t0); if (t && t.kopf) return { klar: true, f: F(t.kopf, { frage: t.frage, chips: t.chips }) }; if (t) { const r = /^(?:Mein Anliegen|Schreib |Frag das Büro|Problem auf der Baustelle: |Melde eine Abweichung: |In der Unterkunft gibt es ein Problem: )/u.test(t) ? null : unterwegs(t, { ...o, sinn: true, schonMeint: true }); return r && !r.satz ? r : { satz: (r && r.satz) || t, zeigt: txt(roh) }; }
  }
  if (!folge && o.kontext && kontoHandelnAn() && !txt((((o.faden || []).at(-1) || {}).f || {}).weiter)) { const an = o.kontext.drole ? bueroAnAbteilung(roh, o.kontext.drole) : null; if (an && an !== txt(roh)) return { satz: an, zeigt: txt(roh), klar: true }; if (an) return null; const mein = o.kontext.drole ? undefined : maSatzAn(roh); if (mein !== undefined) return mein && mein !== txt(roh) ? { satz: mein, zeigt: txt(roh), klar: true } : null; }   // S5 25.12 : « Schreib der Lohnbuchhaltung: … » geht an diese Abteilung, mit dem Text wie gesagt (voll1224/maAbteilung1225.js)
  if (!folge && o.kontext && !o.kontext.drole && kontoHandelnAn()) { const g = maAngabe(roh, (o.faden || []).at(-1)); if (g) return { ...g, zeigt: txt(roh), klar: true }; }   // A5 25.12
  if (o.kontext && !o.kontext.drole && kontoHandelnAn()) { if (/\S\?\s+und\s+\S/u.test(txt(roh)) && zweiFragen(roh)) return null; const z = folge ? null : zweiMal(txt(roh), o); if (z) return z; }
  if (!folge && maKartenDa() && !o.schonMeint && o.kontext && !o.kontext.drole && kontoHandelnAn() && !txt((((o.faden || []).at(-1) || {}).f || {}).weiter) && !notfallStufe(txt(roh)) && !beinaheUnfall(txt(roh))) {   // MA-3 25.12 : 28 Aufträge der Leute, nach den Worten (voll1224/maReichB1225.js)
    const M = (o.welt && o.welt.ma) || {}, b = maReichB(txt(roh), { namen: (M.stamm || []).map((m) => txt(m && m.name)).filter((n) => n && n !== txt(M.name)), jetzt: o.jetzt || new Date() }); const gefragt = typeof b === "string" && /^(?:Lade meinen Tankbeleg|Problem auf der Baustelle|Ich komme .*später)/u.test(b) && /\?$/u.test(txt(maStimme(txt(roh)))); if (gefragt) { /* « până la cât stau azi » ist rumänisch und eine Frage, kein Stau : was die Stimme als Frage kennt, wird hier keine Meldung (Beleg, Problem, später) */ } else if (b && b.kopf) return { klar: true, f: F(b.kopf, { mehr: b.mehr, frage: b.frage, chips: b.chips }) }; else if (b && klein(b) !== klein(roh)) return { satz: b, zeigt: txt(roh), klar: true }; }
  if (!folge && !o.schonMeint && o.kontext && !o.kontext.drole && kontoHandelnAn() && !txt((((o.faden || []).at(-1) || {}).f || {}).weiter)) {   // MA-3 25.12 : gemeint war die Meldung oder die eigene Auskunft, nicht nur eine Nachricht (voll1224/maMeint1225.js)
    const M = (o.welt && o.welt.ma) || {}, g = maMeint(mundart(txt(roh), { namen: (M.stamm || []).map((m) => txt(m && m.name)).filter(Boolean) }));
    if (g && g.kopf) return { klar: true, f: F(g.kopf, { mehr: g.mehr, frage: g.frage, chips: g.chips }) }; if (g) { const r = /^(?:Mein Anliegen|Schreib der Disposition|Problem auf der Baustelle|In der Unterkunft gibt es ein Problem): /u.test(g.satz) ? null : unterwegs(g.satz, { ...o, schonMeint: true }); return !r ? { satz: g.satz, zeigt: txt(roh) } : r.satz ? { ...r, zeigt: txt(roh) } : r; }
  }
  if (!folge && o.kontext && kontoHandelnAn() && !o.sinn && !unfallOffen(o.faden) && !txt((((o.faden || []).at(-1) || {}).f || {}).weiter)) { const dr = o.kontext.drole, t = dr ? bueroSinn(txt(roh), { drole: dr, jetzt: o.jetzt || new Date(), namen: maVon(o.welt).map((m) => txt(m && m.name)), orte: orteIm(o.welt) }) : istKlar(maSinn(txt(roh), maZeug(o))); if (t && t !== txt(roh) && (dr || !maVerliert(txt(roh), t))) { const r = unterwegs(t, { ...o, sinn: true }); return r && !r.satz ? r : { satz: (r && r.satz) || t, zeigt: txt(roh) }; } }   // MA-1 25.12 (S5) : die Funktion gibt es, die Wendung fehlte (voll1224/sinnTreu1225.js)
  if (!folge && o.kontext && !o.kontext.drole && kontoHandelnAn()) { const M = (o.welt && o.welt.ma) || {}, q = mundart(txt(roh), { namen: [...(M.stamm || []).map((m) => txt(m && m.name)), ...((((M.weeks || []).at(-1) || {}).blocks || []).flatMap((b) => (b && b.titles) || []))].filter(Boolean) }); if (q !== txt(roh)) { const r = mitTag(ausDerMaTafel(unterwegsLesen(q, o, false), q, o, false), q); return r ? (r.satz ? { ...r, zeigt: txt(roh) } : r) : { satz: q, zeigt: txt(roh) }; } }
  if (!folge && o.kontext && o.kontext.drole && kontoHandelnAn() && !txt((((o.faden || []).at(-1) || {}).f || {}).weiter) && !o.kanzlei) { const v = /[:?]/u.test(txt(roh)) || imDialekt(txt(roh), o.welt) !== txt(roh) ? txt(roh) : txt(verbessert(roh)), satz = kanzleiSatz(v, o.welt) || (v !== txt(roh) ? v : null); if (satz) { const r = unterwegs(satz, { ...o, kanzlei: true }, false); return r && !r.satz ? r : { ...(r || {}), satz: (r && r.satz) || satz, zeigt: txt(roh) }; } }   // S1 25.12 : der Auftrag im Stil eines Büros (kanzleiStil1225.js)
  if (!folge && o.kontext && o.kontext.drole && kontoHandelnAn()) { const satz = krankSatz(txt(roh), o.kontext.drole); if (satz) return { satz, zeigt: txt(roh) }; }   // MA-3 25.12 : im Büro gab es dafür kein Formular, das « Ja » tat nichts
  if (!folge && o.kontext && o.kontext.drole && kontoHandelnAn() && !txt((((o.faden || []).at(-1) || {}).f || {}).weiter)) {   // MA-3 25.12 (Z0) : « ich », « mein » im Büro : seine eigenen Daten, nie die aller (voll1224/bueroIch1225.js)
    const ich = txt(o.kontext.person && o.kontext.person.name) || null, t = bueroIch(txt(roh), { drole: o.kontext.drole, ich, bekannt: !!ich && maVon(o.welt).some((m) => klein(m && m.name) === klein(ich)) }); if (t && t !== txt(roh)) return typeof t === "string" ? { satz: t, zeigt: txt(roh) } : { klar: true, f: F(t.kopf, { frage: t.frage, chips: t.chips }) }; }
  if (!folge && o.kontext && /^(?:master|administrator)$/u.test(o.kontext.drole || "") && kontoHandelnAn() && !txt((((o.faden || []).at(-1) || {}).f || {}).weiter)) {   // MA-3 25.12 (Z0) : der Administrator, kurz gesagt (voll1224/teamBau1225.js)
    const t = masterBau(txt(roh), { namen: maVon(o.welt).map((m) => txt(m && m.name)).filter(Boolean) }); if (t) return typeof t === "string" ? { satz: t, zeigt: txt(roh) } : { klar: true, f: F(t.kopf, { frage: t.frage, chips: t.chips }) }; }
  if (!folge && o.kontext && o.kontext.drole && kontoHandelnAn() && !txt((((o.faden || []).at(-1) || {}).f || {}).weiter)) { const t = wertTreu(selbstKorrektur(txt(roh), o.welt) || txt(roh), { welt: o.welt, jetzt: o.jetzt || new Date(), haeuser: woerterDerWelt(o.welt).haeuser }); if (t && t !== txt(roh)) { const r = unterwegs(t, o); return r && !r.satz ? r : { satz: t, zeigt: txt(roh) }; } }   // MA-1 25.12 (Z0) : Haus, Nächte, Thema, « an alle » (voll1224/wertTreu1225.js)
  if (!folge && o.kontext && o.kontext.drole === "teamleiter" && kontoHandelnAn() && !txt((((o.faden || []).at(-1) || {}).f || {}).weiter) && !SACHE_FRAGE.test(txt(roh))) {   // MA-3 25.12 : der Teamleiter spricht wie seine Leute (voll1224/teamleiter1225.js)
    const ohneBuero = txt(roh).replace(UND_BUERO, ""), q = mundart(hausTag(tagKlar(istAussage(ohneBuero) ? ohneBuero : txt(roh)), o.welt), { namen: [...maVon(o.welt).map((m) => txt(m && m.name)), ...orteIm(o.welt)].filter(Boolean) }), t = notfallJetzt(q) || beinaheUnfall(q) ? null : krankSatz(q, "teamleiter") || teamleiterSatz(q, o.jetzt || new Date(), maVon(o.welt).map((m) => txt(m && m.name)).filter(Boolean), txt(o.kontext.person && o.kontext.person.name) || null);
    if (t) return typeof t === "string" ? { satz: t, zeigt: txt(roh) } : { f: F(t.kopf, { mehr: t.mehr, frage: t.frage, chips: t.chips }) };
    if (istAussage(q) && o.ordre && !o.ordre(q) && !notfallJetzt(q) && !beinaheUnfall(q) && !notfallStufe(q)) { const r = ausDerTafel(unterwegsLesen(q, o, false), q, o, false); return r || { satz: `Weise ${stelleFuer(q)} eine Aufgabe zu: ${q.slice(0, 1).toUpperCase()}${q.slice(1).replace(/[\s.!]+$/u, "")}, bis ${anzeigeTag(berlinTag(o.jetzt || new Date()))}`, zeigt: txt(roh) }; }   // voll1224/aussage1225.js
    if (q !== txt(roh)) { const r = ausDerTafel(unterwegsLesen(q, o, false), q, o, false); return r ? (r.satz ? { ...r, zeigt: txt(roh) } : r) : { satz: q, zeigt: txt(roh) }; }
  }
  if (!o.kontext || !o.kontext.drole) { const r = einKopf(ausDerMaTafel(unterwegsLesen(roh, o, folge), txt(roh), o, folge), txt(roh)); return o.kontext ? mitTag(r, txt(roh)) : r; }
  const q = !folge && o.kontext && o.kontext.drole ? hausTag(tagKlar(roh), o.welt) : roh, r = q && !folge && o.kontext && o.kontext.drole && kontoHandelnAn() && sagtAlleAb(q, o.welt) ? null : ausDerTafel(unterwegsLesen(q, o, folge), q, o, folge); if (q === roh || !kontoHandelnAn()) return mitGrund(r, roh);   // A1 25.12 : « mitwoch », « dinstag » : der Satz mit dem richtigen Tag, gezeigt wird der getippte
  return r ? (r.satz ? { ...mitGrund(r, roh), zeigt: roh } : r) : { satz: q, zeigt: roh };
}
/** « Problem auf der Baustelle: Problem auf der Baustelle: … » : ein Leser hat den Kopf vor einen fertigen Auftrag gesetzt ; einmal genügt. */
const einKopf = (r, roh) => { if (!r || !r.satz) return r; const satz = r.satz.replace(/^((?:Problem auf der Baustelle|Mein Anliegen|Schreib der Disposition): )\1+/u, "$1"); return satz === r.satz ? r : satz === roh ? null : { ...r, satz }; };
/** S5 25.12 (voll1224/auftragTafel1225.js) : kein anderer Leser hat aus diesem Auftrag eine Karte gemacht, oder dieselbe Karte ohne ihre Werte : die Tafel füllt sie. Was schon richtig ankommt, bleibt. */
/** « Meinst du … oder … ? » : niemand hat den Satz gelesen, das ist nur geraten. */
const rateFrage = (r) => !!(r && r.f && /^Meinst du „/u.test(txt(((r.f.saetze || [])[0] || {}).text)));
/** Nur geraten, oder eine Anleitung (« beantragst du im Bereich Tank ») : die fertige Karte ist besser. Eine Frage mit Knöpfen (« Bist du krank? ») bleibt. */
const weich = (r) => rateFrage(r) || !!(r && r.f && !r.klar && r.f.art === "antwort");
/** Dasselbe für die Mitarbeiter. Der Unfall bleibt zuerst ; wer « Schreib dem Büro » sagt, schreibt dem Büro ; was ein genauerer Leser schon als Karte kennt, bleibt. */
const MA_ALLGEMEIN = /^(?:ma_nachricht|ma_anliegen|ma-buero|ma_leute|ma_ruhe|ma_selbst)$/u, AN_BUERO = /\b(?:büro|dispo\p{L}*|disposition|einsatzleitung|verwaltung|chef\p{L}*|lohnabteilung)(?!\p{L})/iu;
/** « Frag mal die Lohnabteilung, warum … » ist ein Auftrag, keine Frage an Wily. */
const FRAG_LOHN = /^(?:bitte\s+)?frag\p{L}*\s.*lohn(?:abteilung|buchhaltung|büro)/iu;
function ausDerMaTafel(r, q, o, folge) {
  if (folge || !o.kontext || !o.welt || !o.welt.ma || o.schonKlar || !kontoHandelnAn() || (r && !weich(r) && !(r.f && FRAG_LOHN.test(q)) && (!r.satz || r.satz.startsWith("⇢") || /\bunfall\b/iu.test(r.satz) || r.ja || r.nein || r.statt)) || notfallStufe(q) || notfallJetzt(q) || beinaheUnfall(q) || unfallGemeldet(q) || /:\s*$/u.test(txt((((o.faden || []).at(-1) || {}).f || {}).weiter))) return r;
  const t = tafelSatz(q, o); if (!t || gleichGesagt(t.satz, q) || (r && gleichGesagt(t.satz, r.satz)) || !(o.ordre && o.ordre(t.satz))) return r; if (weich(r) || (r && r.f && t.id === "ma_frage")) return { satz: t.satz, zeigt: q }; if (r && r.f && t.id === "ma_zeit_falsch" && /\b(?:doppelt|falsch|zu\s+(?:viel|wenig))\b/iu.test(q)) return { satz: t.satz, zeigt: q };
  const ziel = r ? r.satz : q, karte = o.karte || (() => null); if (o.ordre(ziel)) { const id = karte(ziel); if (id !== t.id && !(t.id === "ma_zeit_falsch" && id === "ma_ist" && /\bsteht\s+aber\b/iu.test(q)) && !(id === "ma_tausch" && /^ma_tausch_/u.test(t.id)) && (!id || !MA_ALLGEMEIN.test(id) || (AN_BUERO.test(q) && t.id !== "ma_frage"))) return r; if (id === t.id && !verliert(t.satz, ziel)) return r; }
  return { satz: t.satz, zeigt: q };
}
function ausDerTafel(r, q, o, folge) {
  if (folge || o.schonKlar || o.schonKurz || !kontoHandelnAn() || (r && (r.klar && r.f || r.ja || r.nein || r.relais || r.geste || r.oeffne || r.zurueck || r.statt || r.anzeige)) || /:\s*$/u.test(txt((((o.faden || []).at(-1) || {}).f || {}).weiter))) return r;
  const t = tafelSatz(q, o); if (t && /^(?:team|feierabend)$/u.test(t.id)) { const b = r && r.f && !rateFrage(r) ? null : unterwegsLesen(t.satz, o, false); return b && (b.f || b.satz) ? (b.satz ? { ...b, zeigt: txt(q) } : b) : r; }   // welches Team : die Baustellen stehen als Knöpfe da
  if (!t || (r && r.f && !rateFrage(r) && t.id === "nachricht") || gleichGesagt(t.satz, q) || (r && r.satz && gleichGesagt(t.satz, r.satz))) return r; const ziel = r ? r.satz || "" : q, karte = o.karte || (() => null); if (!/^(?:erinnern|fragen)$/u.test(t.id) && !(o.ordre && o.ordre(t.satz))) return r;
  if (ziel && !ziel.startsWith("⇢") && o.ordre && o.ordre(ziel)) { const id = karte(ziel); if ((!id && t.id === "fragen") || (t.id === "aufgabe" && t.w && t.w.sollText && /^Plane\s/u.test(ziel))) return { satz: t.satz, zeigt: txt(q), klar: true }; if (!id || !t.id.split("|").includes(id) || verliert(ziel, t.satz)) return r; }
  return { satz: t.satz, zeigt: txt(q), klar: true };
}
function unterwegsLesen(roh, o = {}, folge = false) {
  if (!kontoHandelnAn() || !o.kontext) return null; const q = txt(roh), z = { jetzt: new Date(), ...o }; if (!q || q.length > 400 || q.startsWith("⇢") || SACHE_FRAGE.test(q)) return null;
  if (z.kontext.drole && !folge && !z.schonKlar && !z.schonKurz) { const g = grundNach(q, { faden: z.faden || [], ordre: z.ordre, welt: z.welt || null, frage: istFreieFrage }); if (g) return { satz: g, zeigt: q, klar: true }; }   // S2 25.12 : « kommt doch zur Arbeit » nach « Zum Stornieren fehlt der Grund »
  if (z.kontext.drole && z.kontext.drole !== "mitarbeiter" && !folge && klarSchon(q.replace(/[.!]+$/u, ""), z.kontext.drole)) return null;   // S2 25.12 : diese Sätze liest ihre Karte schon genau so
  if (!folge && (!z.kontext.drole || z.kontext.drole === "teamleiter")) { const e = eigeneStunden(q, z.jetzt); if (e) return { klar: true, f: F(e.kopf, e) }; }   // A6 25.12 : die eigenen Stunden genehmigt niemand selbst
  if (z.kontext.drole && !folge && !z.schonKlar && !z.schonKurz && !txt((((z.faden || []).at(-1) || {}).f || {}).weiter)) { const l = lohnSatz(selbstKorrektur(q, z.welt) || q, z); if (l) return l.kopf ? { klar: true, f: F(l.kopf, l) } : { satz: l, zeigt: q, klar: true }; }   // A6 25.12 : Lohn, Zeiten und Vorschuss frei gesagt (voll1224/lohnSaetze1225.js)
  if (z.kontext.drole && !folge) { const namen = [...maVon(z.welt).map((m) => m && m.name), ...orteIm(z.welt)], h = betragGesprochen(hochdeutsch(ausDemSueden(diktiert(q), namen), namen)); if (h !== q) { const r = unterwegs(h, o); return !r ? { satz: h, zeigt: q } : r.satz ? { ...r, zeigt: q } : r; } }   // A6 25.12 : « bruno wieda jesund ab montach » im Hochdeutschen lesen (berlinisch1225.js)
  if (z.kontext.drole && !folge && !z.schonKlar && !z.schonKurz && !txt((((z.faden || []).at(-1) || {}).f || {}).weiter)) { const am = ausMundAmt(q, z, o); if (am) return am; }   // S2 25.12 : noch einmal, jetzt im Hochdeutschen
  if (z.kontext.drole && !folge && !txt((((z.faden || []).at(-1) || {}).f || {}).weiter)) { const g = geradeRuecken(selbstKorrektur(q, z.welt) || q, { welt: z.welt, jetzt: z.jetzt }); if (g) return { klar: true, f: F(g.kopf, g) }; }   // S1 25.12 : « der war nicht krank am Montag », « schieb die Besprechung » (voll1224/geradeRuecken1225.js)
  if (z.kontext.drole && !folge && !txt((((z.faden || []).at(-1) || {}).f || {}).weiter)) { const n = nurAmSchirm(q, z); if (n) return { klar: true, f: F(n.kopf, { ...n, gesten: nurSichtbar(n.gesten || [], z.kontext) }) }; }
  if (!folge && !txt((((z.faden || []).at(-1) || {}).f || {}).weiter) && !(z.kontext.drole && SCHREIB.test(q)) && (notfallJetzt(q) || (z.kontext.drole !== "qm" && beinaheUnfall(q)))) { const n = z.kontext.drole ? unfallGemeldet(q, { jetzt: z.jetzt }) : unterwegsMa(q, z); if (n) return n.f ? n : { f: F(n.kopf, { mehr: n.mehr, frage: n.frage, chips: n.chips }) }; }   // Z0 24.12 : un blessé passe avant tout ordre
  if (z.kontext.drole && !folge && FERTIGE_AUFGABE.test(q)) return null;   // FONCTIONS-1 25.12 : der Titel einer Aufgabe ist kein neuer Satz (« Führerschein von … anfordern » wurde eine Nachricht an die Person)
  if (!folge && z.kontext.drole && dossierAn()) { const da = dossierAuftrag(q, { faden: z.faden || [], jetzt: z.jetzt, dossier: z.dossier }); if (da) return da.oeffne ? { oeffne: da.oeffne } : { f: da.f, klar: true }; const d = dossierSagt(q, { faden: z.faden || [], jetzt: z.jetzt, dossier: z.dossier, dienst: (x) => DIENST[x] || "" }); if (d) { if (d.spaeter) heuteNichtMehr(z.kontext.drole, { jetzt: z.jetzt }); return d.satz ? { satz: d.satz, zeigt: q, klar: true } : { f: d.f, klar: true }; } }   // S5 25.12 (V8) : « die zweite », « später », « was fehlt für Samstag? » : das Dossier in der Hand, ohne KI
  if (z.kontext.drole && !folge && !(((z.faden || []).at(-1) || {}).f || {}).weiter) { const qo = arbeitStopp(q, z), qs = qo ? { f: qo } : qmOrdre(q, z); if (qs) return qs.satz ? { satz: qs.satz, zeigt: q } : { f: F(qs.f.kopf, qs.f) }; }   // Z3 25.12 : « leg bitte an mangel an, …, und gib ihn dem joris », « die kontrolle von … verschieben » (voll1224/qmOrdre1225.js)
  if (!folge && !z.schonKurz && !z.schonKlar && z.kontext.drole && !((((z.faden || []).at(-1) || {}).f || {}).weiter)) { const s0 = selbstKorrektur(q, z.welt) || q, sN = klarSatz(s0, z.kontext.drole) ? s0 : nameGanz(s0, z.welt), sq = sN !== s0 && klarSatz(sN, z.kontext.drole) ? sN : s0, neu = kurzAuftrag(sq, z, { nurNeu: true }), w = woerterDerWelt(z.welt); if (neu) { const e2 = eigeneFrage(neu, w, z.kontext.drole); return { satz: e2 || neu, zeigt: q, ...(!e2 && (klarSatz(sq, z.kontext.drole) === neu || FRAG_ABT.test(neu)) ? { klar: true } : {}) }; } const e = eigeneFrage(geglaettet(sq, w), w, z.kontext.drole) || eigeneFrage(verbessert(sq), w, z.kontext.drole); if (e) return { satz: e, zeigt: q }; }   // A5 25.12 : die genauen Sätze von Haus, Fahrt, Kraftstoff, Lohn vor allen allgemeinen Lesern (kurzHaus1225.js, freieSaetzeHaus1225.js)
  if (!folge && !z.schonKlar && z.kontext.drole && !txt((((z.faden || []).at(-1) || {}).f || {}).weiter)) { const v = vorrangSatz(q, z); if (v && v.kopf) return { klar: true, f: F(v.kopf, { ...v, gesten: nurSichtbar(v.gesten || [], z.kontext) }) }; if (v) { const w = unterwegs(v.satz, { ...o, schonKurz: true, schonKlar: true }); return w ? { ...w, zeigt: q, klar: true } : { satz: v.satz, zeigt: q, klar: true }; } }   // S5 25.12 : Sätze, auf die eine andere Karte kam als gemeint (vorrangSatz1225.js)
  if (!folge && !z.schonKurz && !((((z.faden || []).at(-1) || {}).f || {}).weiter)) { const ok = ordreKurz(selbstKorrektur(q, z.welt) || q, { woerter: woerterDerWelt(z.welt), drole: z.kontext.drole || null, jetzt: z.jetzt }); if (ok && ok.frage) return wahl(ok.frage, ok.wahl.map(([t]) => t), (t) => ok.wahl.find((x) => x[0] === t)[1].replace(/\bam (\p{L}+)|(?:\b|\B(?=[äöüÄÖÜ]))(heute|morgen|übermorgen)\b/iu, (g, a, b) => { const iso = tagLesen(a || b, z.jetzt); return iso ? `am ${anzeigeTag(iso)}` : g; })); if (ok && ok !== q) { const w = unterwegs(ok, { ...o, schonKurz: true }); return w ? { ...w, zeigt: q, klar: true } : { satz: ok, zeigt: q, klar: true }; } }   // S5 25.12 : « enno raus morgen », « schick plan morgen » : l'ordre dit en trois mots
  if (z.kontext.drole && !folge && !txt((((z.faden || []).at(-1) || {}).f || {}).weiter)) { const pz = planTagZahl(q, z.jetzt || new Date()); if (pz !== q && (planOrdre(pz, z.welt) || planFrei(pz, z))) return { ...(unterwegs(pz, { ...o }) || { satz: pz }), zeigt: q }; }   // « nimm … am 28. raus » : ohne Monat ist es der nächste 28.
  if (!folge && !z.schonKlar) { const sk = selbstKorrektur(q, z.welt), kt = z.kontext.drole && !txt((((z.faden || []).at(-1) || {}).f || {}).weiter) ? (z.ordre && z.ordre(sk || q) && schriftlich(sk || q, z.jetzt) ? klartextVor : klartext)(sk || q, z) : null, gn = kt || !z.kontext.drole || txt((((z.faden || []).at(-1) || {}).f || {}).weiter) ? null : genauer(sk || q, z); if (kt || gn) { const w = unterwegs(kt || gn, { ...o, schonKurz: true, schonKlar: true }); if (w) return { ...w, zeigt: q, klar: true }; } if (sk && !z.kontext.drole) { const w = unterwegs(sk, { ...o, schonKlar: true }); if (w) return { ...w, zeigt: w.zeigt && w.zeigt !== sk ? w.zeigt : q }; } if (kt || gn || sk) return { satz: kt || gn || sk, zeigt: q, ...(kt || gn ? { klar: true } : {}) }; }   // S2 25.12 : « 300, nein 400 » meint 400 (voll1224/selbstKorrektur.js)
  if (z.kontext.drole && !folge && !z.schonKlar && !txt((((z.faden || []).at(-1) || {}).f || {}).weiter)) { const v = verwaltungSatz(q, z); if (v) return v.oeffne ? (istSichtbar(v.oeffne.view, z.kontext) ? v : null) : v.satz ? { satz: v.satz, zeigt: q, klar: true } : { klar: true, f: F(v.kopf, { ...v, gesten: nurSichtbar(v.gesten || [], z.kontext) }) }; }   // A6 25.12 : die freien Sätze der Verwaltung (voll1224/verwaltungSaetze1225.js)
  if (!folge && !z.schonKlar && z.kontext.drole && !txt((((z.faden || []).at(-1) || {}).f || {}).weiter)) { const ft = frageText(q, z); if (ft && ft.startsWith("⇢")) return { satz: ft, zeigt: q }; if (ft) return unterwegs(ft, { ...o, schonKurz: true, schonKlar: true }) || { satz: ft, zeigt: q, klar: true }; }   // S5 25.12 : « gibbet n wagen der doppelt vergeben is »
  if (/^(?:unterkunft|fahrgemeinschaft)$/u.test(z.kontext.drole || "") && !(((z.faden || []).at(-1) || {}).f || {}).weiter) { const h = hausFahrtOrdre(q, z); if (h === q) { const ka = folge ? null : kurzAuftrag(q, z); return ka ? { satz: ka, zeigt: q } : null; } if (h && !folge) return { satz: h, zeigt: q }; }   // A5 24.12 : « kleinwagen 7 statt 8 für den arvid, der 8er springt nich an » ist ein Tausch, keine Panne
  if (z.kontext.drole && !folge && !(((z.faden || []).at(-1) || {}).f || {}).weiter) { const l = lohnOrdre(q, z); if (l) return l.antwort ? { f: F(l.antwort.kopf, { mehr: l.antwort.mehr, frage: l.antwort.frage, chips: l.antwort.chips }) } : { satz: l.satz, zeigt: q }; }   // A5 25.12 : « cleo ab januar 18,50 », « linus gestern 10 std nicht 8, ändern »
  if (z.kontext.drole && !folge && !(((z.faden || []).at(-1) || {}).f || {}).weiter) { const ka = kurzAuftrag(q, z); if (ka && !(z.kontext.drole === "teamleiter" && /^Schick allen eine Nachricht/u.test(ka) && !/\bfirma\b|\bbetrieb\b|\balle[n]?\s+mitarbeiter/iu.test(q))) return { satz: ka, zeigt: q, ...(FRAG_ABT.test(ka) ? { klar: true } : {}) }; }   /* « allen » bei einer Teamleitung : ihr Team, nicht das ganze Haus (S5) */   // A5 25.12 : « joris is wieder gesund ab morgen », « plan raus an alle für kw 53 »
  if (z.kontext.drole && !folge && planDarf(z.kontext)) { const tl = tauschLeute(q, z); if (tl) return { satz: tl, zeigt: q }; }   // Z0 25.12 : hieß « Fahrzeug tauschen »
  if (z.kontext.drole && !folge && !(((z.faden || []).at(-1) || {}).f || {}).weiter) { const pf = personalOrdre(q, z) || siebenOrdre(q, z) ? null : planFrei(q, z); if (pf && pf.satz) return { satz: pf.satz, zeigt: q }; if (pf) { const da = pf.tag ? orteAm(z.welt, pf.tag) : [], l = (pf.wahl || []).filter(([o]) => !da.length || da.includes(o)); return l.length ? wahl(pf.frage, l.map(([o]) => o), (o) => l.find((x) => x[0] === o)[1]) : { f: F("Das habe ich.", { frage: pf.frage }) }; } }   // S2 24.12 : le plan, dit comme on parle (voll1224/planFrei.js)
  if (z.kontext.drole && folge && planOrdre(q, z.welt)) return null; if (z.kontext.drole && !folge) { if (planOrdre(q, z.welt)) return null; const pk = planKurz(q, z); if (pk) return { satz: pk, zeigt: q }; }   // A1 24.12 : die Plan-Aufträge liest handelnBuero.js, niemand davor
  if (z.kontext.drole && !folge && qmKlar(q) !== q && z.ordre && z.ordre(q) && !z.faden?.at?.(-1)?.f?.weiter) return null;   // Z3 24.12 : « Maßnahme … erledigt », « in … fehlt ein Schild, schreib das auf » : le geste du QM les lit entières ; réécrites, elles devenaient une nouvelle Maßnahme ou une demande de matériel
  if (z.kontext.drole && !folge && !(((z.faden || []).at(-1) || {}).f || {}).weiter) { const gs = gutSchreiben(q, z); if (gs && gs.satz) return { satz: gs.satz, zeigt: q, klar: true }; if (gs) return { f: F(gs.kopf, { ...gs, gesten: nurSichtbar(gs.gesten || [], z.kontext) }) }; const mz = mirZeigen(q); if (mz) return { satz: mz, zeigt: q }; const bs = bueroSatz(q, z); if (bs) return { satz: bs, zeigt: q }; const nh = nichtHier(q, z); if (nh) return { f: F(nh.kopf, { ...nh, gesten: nurSichtbar(nh.gesten || [], z.kontext) }) }; }   // S2 24.12 : gutschreiben, Zugänge, Kunden, kurze Sätze des Büros (voll1224/bueroSaetze.js)
  if (z.kontext.drole && !folge) { const sd = schickDas(q, z.faden, z.kontext, kurzGesagt) || dauerKurz(q) || kurzSatz(q) || planTag(q, z) || planWoche(q, z) || dossierKurz(q, z.kontext); if (sd) return sd.oeffne || sd.f ? sd : sd.satz ? { satz: sd.satz, zeigt: q } : { f: F(sd.frage) }; }   // Z0 24.12 : « Schick das an <Abteilung> »
  { const x = (z.faden || []).at(-1), wartet = x && x.f && x.f.weiter && !FRAGT.test(q); const al = wartet ? null : alltag(q, z); if (al) return al.satz ? { satz: al.satz, zeigt: q, auchFolge: true } : al; }   // A5 24.12 : Uhrzeit, Datum, Feiertag, Rechnen, Wecker, Route
  const ordre = z.kontext.drole ? ressourcenOrdre(q, z.welt, z.kontext) : null, offen = (z.faden || []).at(-1), schreibt = !!(offen && offen.f && /^Schick\b/u.test(txt(offen.f.weiter)));   // « Gib Max den Bus 6 » est un ordre, sauf quand Josan vient de demander le texte d'une nouvelle
  if (!folge && offen && offen.befehl && offen.stand === "offen" && /^(?:und\s+)?\S.*\s(?:auch|ebenfalls|genauso)[.!]*$/iu.test(q)) { const k = korrigiert(q, offen, { welt: z.welt }); if (k && k.satz) return { satz: k.satz, statt: offen }; }   // A5 24.12 : « Und Gesa Platzhalter auch » : l'ordre qui attend, avec cette personne en plus
  const frei = !folge && !(offen && offen.f && offen.f.weiter), neuO = frei ? siebenOrdre(q, z) : null, neuP = frei && !neuO ? personalOrdre(q, z) : null, kurzO = neuO && ((z.ordre && z.ordre(q) && verliert(q, neuO)) || (ordre && !schreibt && !nenntMehr(neuO, q))) ? null : neuO;   /* S2 24.12 : voir `verliert` ; A4 : la raison dite se perdait */ if (kurzO || neuP) return { satz: kurzO || neuP, zeigt: q }; const kf = frei && !ordre && !SCHREIB.test(q) ? kraftFrage(verbessert(q), z, { F, gesten: nurSichtbar([zu("fuel", "Kraftstoff öffnen")], z.kontext) }) : null; if (kf) return kf; /* A4 24.12 : die Fragen zum Kraftstoff, aus derselben Quelle wie sein Bildschirm */ if ((frei && siebenFragt(q, z)) || (folge && z.kontext.drole && /^(?:Informiere die Besatzung|Schreib eine Lektion|Erfasse eine Abweichung zu )/u.test(q))) return null;   // MA-2 : les ordres courts et les questions des sept profils
  if (ordre && !schreibt) return null; const a = folge ? null : antwortDarauf((!z.kontext.drole && jaNein(q)) || q, z.faden, z); if (!o.kontext.drole) { const mf = a || folge ? null : arbeiterSatz(q, { jetzt: z.jetzt }) || maFrage(q, { welt: z.welt, jetzt: z.jetzt }); if (mf && mf.f) return { f: F(mf.f.kopf, { ...mf.f, gesten: mf.f.tuer ? [{ id: "chat", art: "navigation", ziel: { tab: "chat" }, text: "Team öffnen" }] : [] }) }; if (mf && klein(mf.satz).replace(/[?.!]+$/u, "") !== klein(q).replace(/[?.!]+$/u, "")) return { satz: mf.satz, zeigt: q };   /* MA-3 25.12 : gebrochenes Deutsch, zuerst Thema und Tag */
    const kz = a || folge ? null : maKurz(q, z.welt && z.welt.ma); if (kz) return { satz: kz, zeigt: q }; const m0 = a || folge || maVorrang(q, z.welt && z.welt.ma) ? null : maStimme(q, { kennt: (s) => !!((z.ordre && z.ordre(s)) || (z.kennt ? z.kennt(s) : true) || unterwegsMa(s, z)), befehl: (s) => !!((z.ordre && z.ordre(s)) || unterwegsMa(s, z)) }); const m = m0 ? maTreu(m0, q) : m0; const tut = a || folge || !m || (z.ordre && z.ordre(q)) || /\?\s*$/u.test(q) ? null : m === "Es ist nichts zu melden" ? (maErledigt(q) ? null : maMeldung(q)) : m === "Es gab einen Unfall" && /\b(?:angefangen|verlegt|verlängert)\b/iu.test(q) ? maMeldung(q) : /^(?:Das Gerät ist kaputt|Hier fehlt Material)$/u.test(m) ? maSache(q, m) : null; if (tut) return { satz: tut, zeigt: q };   /* MA-3 25.12 : eine Meldung wird eine Karte, kein « Dann melde ich nichts » und kein Weg durch drei Menüs */
    const erz = a || folge || (z.ordre && (z.ordre(q) || (m && z.ordre(m)))) ? null : maErzaehlt(q); if (erz && m && /\?\s*$|^(?:wie|wann|wo|wer|was|welche\S*|zeig)\b/iu.test(m)) return zweiKnoepfe([m, erz]); if (erz && !m && z.kennt && z.kennt(q) && !unterwegsMa(q, { ...z, folge })) return { satz: erz, zeigt: q };   /* MA-3 25.12 : wer etwas erzählt, bekommt keine ungefragte Auskunft */
    return a || (m ? { satz: m, zeigt: q } : z.ordre && z.ordre(q) ? null : unterwegsMa(q, { ...z, folge }) || fremdeAntwort(q, z, folge) || (folge || !z.kennt || z.kennt(q) ? null : nachgefragt(q) || (maMeldung(q) ? { satz: maMeldung(q), zeigt: q } : null))); }   // MA-1 24.12 : die App des Mitarbeiters ; ce que Josan sait vraiment faire (voll1224/ma.js) passe devant
  if (a && a.nochmal) { const b = lesen(a.satz, z); return b || { satz: a.satz }; } if (a) return a;
  return lesen(q, z) || (folge ? null : nichtsBereit(q, z.faden));
}
/** MA-1 24.12, ordre du Chef : nicht sicher ? Wily fragt « Meinst du … oder … ? », zwei Knöpfe, statt « kenne ich nicht » allein. */
function nachgefragt(q) { const roh = meinst(q), mel = roh && roh.length === 2 ? maMeldung(q) : null, s = mel ? [roh[0], mel] : roh;   /* MA-3 : eine Aussage, die niemand kennt : der zweite Knopf schreibt sie der Disposition */ return s && s.length === 2 ? zweiKnoepfe(s) : null; }
/** MA-3 25.12 : die Antwort, die käme, hat mit den Wörtern des Satzes nichts zu tun : fragen, nicht behaupten (voll1224/antwortWache1225.js). */
function fremdeAntwort(q, z, folge) { if (folge || !z.kennt) return null; const id = z.kennt(q), f = typeof id === "string" ? antwortFremd(id, q) : null; return f ? zweiKnoepfe([f, `Schreib der Disposition: ${txt(q)[0].toUpperCase()}${txt(q).slice(1).replace(/[\s.!]+$/u, "")}`]) : null; }
const zweiKnoepfe = (s) => ({ f: F(`Meinst du „${s[0]}“ oder „${s[1]}“?`, { frage: "Tippe an, was du meinst.", chips: s.map((x) => ({ text: x, frage: x })) }) });
/** ZWILLING-SMART-1 24.12 : « Mach das » alors que rien n'attend. Vu dans l'app montée : Wily répondait « Diese Frage kenne ich nicht » et ses neuf questions. Il dit maintenant pourquoi il ne fait rien ; rien ne part. */
const MACH = /^(?:(?:ja|ok|okay) )?(?:mach(?: das| es)?|ausführen)(?: bitte)?$/iu;
export function nichtsBereit(q, faden) {
  if (!MACH.test(txt(q).replace(/[.!]+$/u, "").replace(/\s*,\s*/gu, " "))) return null;
  const f = ((faden || []).at(-1) || {}).f || {}, namen = (f.gesten || []).filter((g) => g && g.art === "auftrag").map((g) => txt(g.label || g.text)).filter(Boolean);
  if (/…$/u.test(txt(((f.saetze || [])[0] || {}).text))) return { f: F("Ich rechne noch. Warte bitte, bis meine Antwort da ist.") };
  return { f: namen.length > 1 ? F(`Ich habe dir ${namen.length} Wege vorgeschlagen. Tippe oben auf den, den du willst.`, { mehr: new Set(namen).size > 1 ? [...new Set(namen)].map((n) => `${n}.`) : [] }) : F("Hier wartet nichts, was ich ausführen kann. Sag mir, was ich tun soll.") };
}
// Z0 24.12 : « Öffne den 22.12. im Plan » ouvre le plan sur la semaine de ce jour. Un jour dit sans année est le plus proche d'aujourd'hui (le 22.12. dit le 24.12. est avant-hier, pas l'an prochain).
const PLAN_TAG = new RegExp(`^(?:bitte\\s+)?(?:öffne|zeig\\S*|geh\\S*)\\s+(?:mir\\s+)?(?:(?:(?:den|zum|auf\\s+den)\\s+)?(${TAGWORT})\\s+im\\s+(?:wochen)?plan|(?:den\\s+)?(?:wochen)?plan\\s+(?:am|vom|für\\s+den|für)\\s+(${TAGWORT}))[.!]*$`, "iu");
const PLAN_WOCHE = /^(?:bitte\s+)?(?:öffne|zeig\S*|geh\S*)\s+(?:mir\s+)?(?:den\s+|zum\s+)?(?:wochen)?plan\s+(?:für|von|der|in)?\s*(?:die\s+|der\s+)?(?:(diese|nächste|kommende|letzte|vorige)[rn]?\s+woche|kw\s*(\d{1,2}))[.!]*$/iu;
/** « Zeig mir den Plan für nächste Woche » (S5 24.12) : der Plan geht auf dieser Woche auf. */
function planWoche(q, z) {
  const m = PLAN_WOCHE.exec(q); if (!m || !istSichtbar("plan", z.kontext)) return null; const l = ((z.welt && z.welt.data && z.welt.data.weeks) || []).filter((x) => x && x.monday), heute = berlinTag(z.jetzt), mo = (x) => berlinTag(new Date(x.monday));
  const ziel = m[2] ? null : berlinTagPlus(heute, /^(?:nächste|kommende)/iu.test(m[1]) ? 7 : /^(?:letzte|vorige)/iu.test(m[1]) ? -7 : 0), w = m[2] ? l.filter((x) => isoWeek(new Date(x.monday)) === Number(m[2])).sort((a, b) => Math.abs(Date.parse(mo(a)) - Date.parse(heute)) - Math.abs(Date.parse(mo(b)) - Date.parse(heute)))[0] : l.find((x) => ziel >= mo(x) && ziel <= berlinTagPlus(mo(x), 6));
  return w ? { oeffne: { view: "plan", weekTag: w.tag } } : { f: F("Diese Woche ist im Plan nicht angelegt.", { gesten: nurSichtbar([zuPlan()], z.kontext) }) };
}
function planTag(q, z) {
  const m = PLAN_TAG.exec(q); if (!m || !istSichtbar("plan", z.kontext)) return null; const wort = m[1] || m[2], d = /^(\d{1,2})\.(\d{1,2})\.$/u.exec(wort), heute = berlinTag(z.jetzt); let iso = d ? null : tagLesen(wort, z.jetzt);
  if (d) { const j = Number(heute.slice(0, 4)), k = [j - 1, j, j + 1].map((y) => `${y}-${d[2].padStart(2, "0")}-${d[1].padStart(2, "0")}`), ab = (x) => Math.abs(Date.parse(`${x}T12:00:00Z`) - Date.parse(`${heute}T12:00:00Z`)); iso = k.filter((x) => !Number.isNaN(Date.parse(`${x}T12:00:00Z`))).sort((a, b) => ab(a) - ab(b))[0] || null; }
  if (!iso) return null; const w = (((z.welt && z.welt.data && z.welt.data.weeks) || []).find((x) => { const mo = x && x.monday ? berlinTag(new Date(x.monday)) : null; return mo && iso >= mo && iso <= berlinTagPlus(mo, 6); })) || null;
  return w ? { oeffne: { view: "plan", weekTag: w.tag } } : { f: F(`Die Woche mit dem ${anzeigeTag(iso)} ist im Plan nicht angelegt.`, { gesten: nurSichtbar([zuPlan()], z.kontext) }) };
}
/** La phrase réécrite nomme-t-elle quelqu'un ou quelque chose de plus (« warnbaken » → « Warnbake rot ») ? Sinon les mots de la personne valent mieux. */
const nenntMehr = (neu, alt) => { const da = txt(alt).toLowerCase(); return txt(neu).split(" ").slice(1).some((w) => /^[\p{Lu}\d]/u.test(w) && !da.includes(w.toLowerCase().replace(/[^\p{L}\d]+$/u, ""))); };
const OB_KANN = /^(?:bitte\s+)?frag\S*\s+(.+?)[,\s]+(?:ob|wann|nach)\b.*\b(?:arbeiten|kann|können|zeit|verfügbar\S*|einspringen|kommen|frei)\b/iu;
/** « Frag Kira Vorlage, ob sie am Mittwoch arbeiten kann » : la demande de disponibilité que Josan sait envoyer. */
function verfuegbar(q, { welt, jetzt }) {
  const m = OB_KANN.exec(q); if (!m || /\bnach\s+(?:der|ihrer|seiner)\s+verfügbarkeit\b/iu.test(q)) return null; const p = personenImSatz(m[1], maVon(welt)); if (p.mehrdeutig.length && !p.personen.length) return { f: vermehrt(p) }; if (p.personen.length !== 1) return null;
  const { iso, gesagt } = tagIm(q, jetzt); return { satz: `Frag ${p.personen[0].name} nach der Verfügbarkeit${gesagt ? ` am ${anzeigeTag(iso)}` : ""}` };
}
const HILFEN = (z) => ({ F, tagIm, tagWort, orteAm, ortImSatz, tagVon: (p, iso) => ({ schichten: schichtenAm(z.welt, p, iso), weg: abwesendHeute(z.welt, p, iso) }), zumPlan: (weekTag) => nurSichtbar([zuPlan(weekTag)], z.kontext), kennt: (wer, welt) => { const p = personenImSatz(wer, maVon(welt)); return p.personen.length + p.mehrdeutig.length > 0; },
  anTeam: (q, ort, iso) => { const k = txt(q).replace(SCHREIB, "").replace(/^\s*(?:bitte\s+|mal\s+)*(?:(?:dem|der|den|unserem?r?|meinem?r?|meinen|unseren)\s+)?(?:allen?|team|kolonne|mannschaft|truppe?|leuten|jungs|kollegen)\b/iu, ""), b = brief(`dem Team von ${ort} am ${anzeigeTag(iso)}`, `dem Team in ${ort}`, k); return b.satz && !/^\s*(?:die|den|das)\s+\S+[.!]*$/iu.test(k) ? b.satz : `Schick der Kolonne in ${ort} eine Nachricht`; } });
function lesen(q, z) {
  if (istLohnOrdre(q) || istAzkOrdre(q) || istHausOrdre(q)) return null;   // « Zieh … 50 Euro ab: Werkzeug verloren » ist ein Auftrag der Lohnbuchhaltung, kein fehlendes Werkzeug (A5, 24.12.)
  const haus = z.kontext && z.kontext.drole && (ansichtenVon(z.kontext.drole) || []).includes("plan") ? anHaus(q) : null;   // S5 24.12.2026 : à toute la maison ; chez qui mène une équipe, « allen » seul reste son équipe
  if (haus && haus.text && !/^schick allen eine nachricht: /iu.test(q) && (haus.ganz || !/^(?:teamleiter|einsatzleiter)$/u.test(z.kontext.drole))) return brief("allen", "allen", haus.text);
  if (DOPPEL.test(q) && (SCHREIB.test(q) || /^(?:bitte\s+)?(?:weise|erteile|erinner|frag)/iu.test(q))) return null;   // une phrase déjà complète : Josan la prépare telle quelle
  if (z.kontext && z.kontext.drole && teamSatz(q) && orteIm(z.welt).some((o) => klein(q).includes(klein(o)))) return null;   // S2 24.12 : « Schick dem Team in Hanau die Adresse » : le geste lit l'équipe et l'adresse dans le plan (avant : le texte envoyé était « … die Adresse. »)
  const uf = SCHREIB.test(q) ? null : unfallGemeldet(q, z); if (uf) return { f: F(uf.kopf, uf) };   // MA-1 24.12 : zuerst helfen
  for (const f of [verfuegbar, anruf, nachricht, ersatz, defekt, fehlt, verspaetet, urlaub, meinEinsatz]) { const r = f(q, z); if (r) return r; } return unterwegsBaustelle(q, z, HILFEN(z));
}

// ---- la voix ----------------------------------------------------------------
const KURZ = 180;
/** Ce que Josan dit tout haut après une question DITE : l'essentiel, puis sa question. Le reste se lit à l'écran. */
export function kurzGesagt(x, { fragt = false } = {}) { return dicht(kurz(x, fragt)); }
/** Ce que Josan vient de dire finit par une question : le micro se rouvre tout seul, on répond sans toucher l'écran. */
export const fragtZurueck = (wort) => /\?\s*$/u.test(txt(wort)) || gespraechLaeuft();   // josan:gespraech_fluss_1225 : in einer Unterhaltung hört er nach jeder Antwort wieder zu
/** Pour l'oreille : « 07:00-15:00 » se dit « bis », « 14:00 Uhr » ne dit pas deux fois « Uhr ». */
const dicht = (t) => t.replace(/(\d{1,2}:\d{2})\s*[-–]\s*(\d{1,2}:\d{2})/gu, "$1 bis $2").replace(/(\d{1,2}:\d{2})\s+Uhr\b/gu, "$1");
/** Après « ja » ou « nein » : ce qui s'est passé, d'après le serveur. */
export function ergebnisGesagt(x) {
  if (!x || !x.befehl) return x && x.relaisGesendet ? "Die Frage ist gesendet." : ""; if (x.stand === "nein") return "Gut, ich mache nichts."; const l = x.lauf; if (!l) return "";
  if (l.ok) return "Erledigt."; const weg = (l.bericht || []).find((b) => b && b.refus), r = (l.refus && l.refus.text) || (weg && weg.refus && weg.refus.text); return `Nicht erledigt. ${satzende(r || "Bitte schau auf den Schirm")}`;
}
function kurz(x, fragt) {
  if (!x) return ""; if (x.befehl) { const b = x.befehl, z = ((b.entwurf || {}).zeilen || []).filter(([n]) => /^(?:An|Text|Aufgabe|Woran|Wann|Bis|Satz)\b/u.test(n)).map(([n, t]) => { const l = txt(t).split(", "); return `${n.replace(/\s*\(\d+\)/u, "")}: ${/^An/u.test(n) && l.length > 4 ? `${l.length} Personen` : t}`; }), nein = (b.pruefungen || []).find((p) => p && p.stand === "verweigert");
    if (!b.auftrag) return `${b.titel || "Das"}: das kann ich so noch nicht. Bitte schau auf den Schirm.`; return nein ? `${b.titel}: so geht es nicht. ${satzende(nein.text)}` : `${b.titel}. ${z.map(satzende).join(" ")} Soll ich das machen?`; }
  const f = x.f; if (!f || !Array.isArray(f.saetze)) return ""; const frage = f.art === "praezisierung" ? f.saetze.at(-1) : null, l = f.saetze.filter((s) => s && s !== frage && !s.grenze && txt(s.text)), kopf = l.find((s) => s.kopf) || l[0];
  let t = kopf ? satzende(kopf.text) : ""; const zuerst = f.kurz ? null : f.saetze.find((s) => s && s.karte && s.karte.name); if (zuerst) t += ` Zuerst: ${satzende(zuerst.karte.name)}`;
  else if (f.art !== "refus") for (const s of l) { if (s === kopf) continue; if (`${t} ${s.text}`.length > KURZ) break; t += ` ${satzende(s.text)}`; }
  return [t, frage ? txt(frage.text) : fragt ? "Soll ich fragen?" : ""].filter(Boolean).join(" ");
}
/** La réponse est-elle finie (plus rien à lire) ? */
export const fertigGelesen = (x, wartet) => !!x && (x.befehl ? !(x.befehl.pruefungen || []).some((p) => p && p.laeuft) : !!x.f && x.f !== wartet);

/** Die Antwort wächst nach der Frage: mitscrollen, bis sie steht, damit Rückfrage und Knöpfe nicht unter der Eingabe liegen. Fasst die Person selbst an, hört es auf. */
export function mitwachsen(ende, dauer = 4000) {
  const karte = ende && ende.previousElementSibling;
  if (!karte || typeof ResizeObserver !== "function" || typeof ende.scrollIntoView !== "function") return () => {};
  const HAND = ["wheel", "touchstart", "pointerdown", "keydown"];
  const zeig = () => endeInsBild(karte, ende);   // eine lange Antwort bleibt an ihrem Anfang stehen
  const ro = new ResizeObserver(zeig); let uhr = 0;
  const aus = () => { ro.disconnect(); clearTimeout(uhr); HAND.forEach((h) => window.removeEventListener(h, aus, true)); };
  HAND.forEach((h) => window.addEventListener(h, aus, { capture: true, passive: true }));
  uhr = setTimeout(aus, dauer); ro.observe(karte);
  return aus;
}
