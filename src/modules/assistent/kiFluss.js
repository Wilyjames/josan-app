// ============================================================
//  27.10.2026 — L'IA DU JOSAN-ASSISTENT (choix de Proprietaire : « Cloudflare
//  Workers AI », « Répondre + proposer »), ET LES MANUELS ENFIN BRANCHÉS.
//
//  Quand le moteur local ne comprend pas une phrase :
//   ① l'IA la REFORMULE en une phrase de la maison (modules/assistent/ki.js,
//      noms pseudonymisés) ; le moteur relit cette phrase avec les droits de
//      l'utilisateur, et l'écran dit « Verstanden als : … » — une lecture
//      fausse se voit du premier coup d'œil, et un ordre attend son « oui » ;
//   ② sinon, les MANUELS de la maison (handbuchSuche, jusqu'ici branché
//      nulle part) : la section qui en parle, citée, jamais recopiée ;
//   ③ sinon, le refus d'avant, mot pour mot.
//  L'IA ne répond jamais elle-même et n'écrit rien.
// ============================================================
import { verdachtZeigen } from "./unterwegsUnfall.js";
import { auftragWeiter } from "./auftragWeiter1225.js";
import { ttFor } from "../../i18n.js"; import { istAenderungsauftrag, NICHTS_GETAN } from "../../lib/assistent/auftragOffen1224.js"; import { alsAufgabe } from "../../lib/assistent/auftragWeiter1225.js";
import { woerterDerWelt } from "../../lib/assistent/faktenraum.js";
import { handbuchSuche, handbuchSaetze } from "../../lib/assistent/handbuch.js"; import { wortNormal } from "../../lib/assistent/worte.js"; import { fragenAn } from "../../lib/assistent/wissen/fragen/schalter.js";
import { kiBereit } from "./ki.js"; import { pseudonymisieren } from "../../lib/ki/pseudonym.js";
import { sagbar } from "./trainiert1225.js"; import { eigeneFrage, freieFrage, geglaettet } from "../../lib/assistent/freieSaetze1225.js";
import { berlinTag } from "../../lib/dates.js";   // SM-11 / T-04
import { handbuecher } from "../../lib/assistent/handbuch.js"; import { HANDBUECHER as HANDBUECHER_PROD } from "../../lib/assistent/handbuchIndex.js";   // n°112 T-12 (nuit 21.11) : l'index servi (prod, ou titres allemands sous assistent:handbuch_deutsch_titel_1121)
import { spracheRaten } from "../../lib/assistent/grammatik.js";
import { readFromKarte } from "../../data/backendFlag.js";

const LEERE_WOERTER = new Set(["morgen", "heute", "gestern", "uebermorgen", "bitte", "einmal", "wieder", "demain", "aujourd", "tomorrow", "today", "yarin", "jutro", "maine", "zeigen", "machen", "welche", "welcher", "welches", "comment", "pourquoi"]);

export function kiBereitFuer(ki) { return typeof ki === "function" && kiBereit(); }

export function kiVerstanden(f, satz, sprache) {
  const t = (x) => ttFor(sprache, x);
  return { ...f, saetze: [{ schluessel: "ki_verstanden", werte: null, text: `${t("Verstanden als")}: „${sagbar(satz)}“`,
    quelle: "ki", quelleText: t("KI — nur umformuliert"), grenze: true }, ...(f.saetze || [])] };
}

/** S1-FRAGEN (24.12.2026, clé josan:zwilling_eins_1223 ; AUS : toujours vrai) : « Welches Auto … ? », « Wer … ? » attend une donnée, pas « Dazu steht etwas in 3 Abschnitten » parce qu'un seul mot (Baustelle, Mitarbeiter) tombe dans un manuel.
 *  Au bureau, une telle question ne cite un manuel que si deux mots porteurs s'y trouvent, dont un dans le titre. « Wie … ? » et le Mitarbeiter : comme hier. */
const DATEN_FRAGE = /^\s*(?:wer|wen|wem|wessen|welche[rsnm]?|wie ?viele?|wie (?:hoch|teuer|lange|oft|alt|weit)|wann|hat|haben|ist|sind|gibt|gab|qui|quel(?:le)?s?|combien|kto|ile|kim|cine)(?=\s)/i;
export function passtZurFrage(x, q, kontext) {
  if (!fragenAn() || !(kontext && kontext.drole) || !DATEN_FRAGE.test(String(q || ""))) return true;
  const w = [...new Set((x.woerter || []).map(String).filter((k) => k.length >= 6 && !LEERE_WOERTER.has(k)))], titel = wortNormal(x.titel);
  return w.length >= 2 && w.some((k) => titel.includes(k));
}

export function handbuchAntwort(q, e, sprache, kontext = null) {
  if (e && (e.erkannt || e.auftragOffen)) return null;   // COORD 21:59 : ein Auftrag endet nie als Zitat aus dem Handbuch
  if (deutschZuerstAn() && deutschGefragt(q, sprache)) return handbuchAntwortDeutsch(q, sprache, kontext);   // SMART-JA02 (josan.deutsch_zuerst, AUS = la suite, inchangée)
  // La recherche des manuels compte aussi les petits mots (« einen »,
  // « morgen ») : on ne cite une section que si un mot PORTEUR de la question
  // s'y trouve — sinon « Mach mir einen Kaffee » citait « Fristen auf einen
  // Blick ». Mieux vaut le refus qu'une citation hors sujet.
  const gesehen = new Set();
  const treffer = handbuchSuche(q, { max: 6 })
    .filter((x) => (x.woerter || []).some((w) => String(w).length >= 6 && !LEERE_WOERTER.has(w)))
    .filter((x) => passtZurFrage(x, q, kontext))
    .filter((x) => { const k = x.handbuch + "|" + x.titel; if (gesehen.has(k)) return false; gesehen.add(k); return true; })
    .slice(0, 3);
  if (!treffer.length) return null;
  const t = (x) => ttFor(sprache, x);
  return { sprache, art: "antwort", gesten: [],
    saetze: handbuchSaetze(treffer, q).map((s) => ({ schluessel: s.text, werte: null, text: t(s.text),
      quelle: "handbuch", quelleText: s.quelle || t("Handbuch"), grenze: !!s.grenze })) };
}

/**
 *  30.10.2026 · FEHLER 26 — « ÖFFNEN UND ZEIGEN » NE RESTE PLUS SEUL.
 *
 *  MESURÉ SUR STAGING r363 (Einsatzleiter, `/assistent`) : « Wie lege ich
 *  einen Urlaubsantrag an? », « Was bedeutet die Wirksamkeitsprüfung? » et
 *  « Was ist der Ablauf einer Arbeitswoche? » recevaient trois fois la même
 *  réponse — l'ordre « Öffnen und zeigen » — et pas une ligne des manuels.
 *
 *  CE N'ÉTAIT PAS LE GARDE CI-DESSUS. Le Faktenraum ne reconnaît aucune des
 *  trois (`erkannt: false`), donc `if (e && e.erkannt) return null` ne joue
 *  pas. C'est le CATALOGUE DES ORDRES qui répond d'abord : la grammaire lit
 *  « wie » et « was » comme le verbe `zeig`, le catalogue y voit son ordre le
 *  plus faible — `oeffnen`, « Den Schirm öffnen, der das zeigt » — et la
 *  branche de l'ordre rend la main avant la ligne qui interroge les manuels.
 *  La citation n'était pas filtrée : elle n'était jamais calculée.
 *
 *  CE QUI EST AJOUTÉ, ET RIEN DE PLUS. À côté de CET ordre — celui qui ne
 *  touche à rien et se contente d'ouvrir un écran — la réponse des manuels
 *  est posée quand il y en a une. L'ordre, son titre, son aperçu et son
 *  « oui » ne changent pas ; aucun ordre qui PRÉPARE ou qui ÉCRIT n'est
 *  accompagné (une citation ne s'invite pas devant un travail) ; sans
 *  section, rien n'est dit — le filtre des mots porteurs de `handbuchAntwort`
 *  vaut ici aussi, et mieux vaut le silence qu'une citation hors sujet.
 *
 *  Banc : `modules/assistent/__tests__/handbuch-neben-oeffnen-und-zeigen`.
 */
export const BEFEHL_NUR_ZEIGEN = "oeffnen";

/** La réponse des manuels à poser À CÔTÉ d'un ordre, ou `null`. */
export function handbuchNebenBefehl(befehl, q, e, sprache, kontext = null) {
  const auftrag = befehl && befehl.auftrag ? befehl.auftrag : null;
  if (!auftrag || auftrag.id !== BEFEHL_NUR_ZEIGEN || befehl.buero) return null;   // un geste du bureau montre déjà les faits : pas de manuel à côté (A4, 24.12.)
  return handbuchAntwort(q, e, sprache, kontext);
}

/**
 *  L'ENTRÉE DU FIL pour un ordre, avec la citation POSÉE DESSUS (« Répondre +
 *  proposer », le choix de la maison). Sans citation, l'entrée est rendue
 *  telle quelle et rien ne change.
 *
 *  UNE SEULE ENTRÉE, ET C'EST VOULU. Deux entrées auraient peint la question
 *  DEUX FOIS en haut du fil (l'écran pose son en-tête par entrée) : un défaut
 *  de plus pour en fermer un. La carte de l'ordre et la réponse vivent donc
 *  sur la même entrée, et le rendu des réponses — déjà mesuré — s'en charge.
 */
export function befehlEintrag(eintrag, antwort) {
  return antwort ? { ...eintrag, f: antwort } : eintrag;
}

/** S2, 25.12.2026 : ein Auftrag, den niemand lesen konnte, endet nicht mit zwei fremden Fragen. Wily sagt, dass nichts geschehen ist, und legt ihn auf Wunsch als Aufgabe hin (auftragWeiter1225.js). */
export function auftragLiegt(q, kontext, sprache) {
  if (!(kontext && kontext.drole) || !istAenderungsauftrag(q)) return null; const w = alsAufgabe(q, kontext.drole), t = (x) => ttFor(sprache, x); if (!w) return null;
  return { sprache, art: "refus", ohneWort: true, gesten: [], saetze: [{ schluessel: "auftrag_offen", werte: null, text: t(NICHTS_GETAN), kopf: true }, { schluessel: "auftrag_frage", werte: null, text: t(w.frage), quelleText: "", grenze: false }], vorschlaege: [{ text: t(w.text), frage: w.satz }] };
}
/** « Pas compris » se dit de deux façons : rien trouvé, ou « Meintest du … ? » (frage_nah). Dans les deux cas l'IA est demandée d'abord (S5, 24.12.2026). */
export const kiOffen = (e) => !!e && (!e.erkannt || e.frage === "wissen:frage_nah");
/** Deux lectures possibles : Wily demande, deux boutons, rien n'est deviné. */
export function auswahlAntwort(saetze, sprache) {
  const t = (x) => ttFor(sprache, x), l = saetze.slice(0, 3);
  return { sprache, art: "praezisierung", gesten: [], saetze: [{ schluessel: "ki_auswahl", werte: null, art: "frage", text: `${t("Meinst du")} ${l.map((s) => `„${String(sagbar(s)).replace(/[.\s]+$/, "")}“`).join(` ${t("oder")} `)}?`, quelle: "ki", quelleText: t("KI — nur umformuliert"), kopf: true }],
    vorschlaege: l.map((s) => ({ art: "frage", text: sagbar(s), ersetzen: s })) };
}
/** Personne n'a compris, ni Wily ni l'IA : les deux questions du profil les plus proches, au lieu d'un refus seul. Rien de proche : « nicht verstanden » et trois questions à toucher ; le Mitarbeiter garde la sienne (leicht1224.js). */
export async function nachbarnZeigen({ q, w0, kontext, sprache }) {
  const nf = verdachtZeigen(q, { drole: (kontext && kontext.drole) || null }); if (nf) return { sprache, art: "refus", ohneWort: true, gesten: [], saetze: [{ schluessel: "notfall_verdacht", werte: null, text: nf.kopf, kopf: true }, ...nf.mehr.map((x, i) => ({ schluessel: `notfall_verdacht_${i}`, werte: null, text: x, quelleText: "" })), { schluessel: "notfall_verdacht_frage", werte: null, art: "frage", text: nf.frage, quelleText: "" }], vorschlaege: nf.chips };
  const auf = auftragLiegt(q, kontext, sprache); if (auf) return auf;
  const { naechsteFragen, AUSWEG } = await import("../../lib/ki/beispiele1224.js"), l = naechsteFragen(pseudonymisieren(q, woerterDerWelt(w0)).text, kontext), t = (x) => ttFor(sprache, x);
  if (!l.length) return kontext && kontext.drole ? { sprache, art: "refus", ohneWort: true, gesten: [], saetze: [{ schluessel: "ki_unklar", werte: null, text: t("Das habe ich nicht verstanden."), kopf: true }, { schluessel: "ki_unklar2", werte: null, text: t("Sag es bitte mit anderen Worten, oder tippe auf eine Frage."), quelleText: "" }], vorschlaege: AUSWEG.map((x) => ({ art: "frage", text: x, ersetzen: x })) } : null;
  return { ...auswahlAntwort(l, sprache), ausNaehe: true };
}

/** Compris, mais Wily ne sait pas encore le faire : il le dit, sans répondre à côté ; les questions voisines restent à toucher. */
export function fehltAntwort(sinn, sprache, nah = []) {
  const t = (x) => ttFor(sprache, x), s = String(sinn).replace(/[.\s]+$/, "");
  return { sprache, art: "refus", ohneWort: true, gesten: [], saetze: [{ schluessel: "ki_fehlt", werte: null, text: t("Das kann ich noch nicht."), kopf: true }, { schluessel: "ki_fehlt_sinn", werte: null, text: `${t("Verstanden habe ich")}: ${String(s).replace(/^⇢\S+\s+/u, "")}${/\?$/.test(s) ? "" : "."}`, quelleText: "" }], ...(nah.length ? { vorschlaege: nah.map((x) => ({ art: "frage", text: x, ersetzen: x })) } : {}) };
}
/** L'IA D'ABORD (S5, 24.12.2026) : quand la phrase n'est pas une phrase connue. `wissen` = beispiele1224.js déjà chargé ; sinon, le chemin d'hier (l'IA après l'échec). */
export function kiZuerst(wissen, q, { w0, kontext, sicherHier = false }) {
  if (!wissen || String(q).trim().split(/\s+/).length < 2) return false; const text = pseudonymisieren(q, woerterDerWelt(w0)).text;
  if (wissen.istBekannt(text, kontext)) return false; return !sicherHier || wissen.fremdeWorte(text, kontext).length > 0;
}

/** S5 25.12 : die KI weiß nicht weiter, aber eine geschriebene Zeile (freieSaetze1225.js) kennt genau diesen Satz : dann antwortet Wily, statt Nachbarfragen zu zeigen. */
export const eigeneZeile = (q, w0, kontext) => { const w = woerterDerWelt(w0), d = (kontext && kontext.drole) || null, g = d ? geglaettet(q, w) : ""; return !!d && !!(freieFrage(g, w, d) || eigeneFrage(g, w, d)); };
const nummer = (x) => Number(/^a(\d+)$/.exec((x && x.id) || "")?.[1]) || 0;
/** 26.12.2026 — eine späte Antwort bleibt an ihrem Platz : was `los` neu in den Faden stellt (Nummer über `bis`), rückt vor
 *  die Fragen, die der Mensch inzwischen gestellt hat (Nummer zwischen der Wartezeile `id` und `bis`). */
export function anSeinenPlatz(faden, id, bis) {
  const ab = nummer({ id }), i = faden.findIndex((x) => nummer(x) > ab && nummer(x) <= bis);
  if (i < 0) return faden;
  const spaet = (x) => nummer(x) > bis;
  return [...faden.slice(0, i).filter((x) => !spaet(x)), ...faden.filter(spaet), ...faden.slice(i).filter((x) => !spaet(x))];
}
export async function kiNachdenken({ ki, q, w0, kontext = null, sprache, jetzt, gross, zaehler, setFaden, setText, setErgebnis, setReiter, stellen, handbuchStatt, dauerId = null, hier = null }) {
  zaehler.current += 1;
  const id = `a${zaehler.current}`;
  const t = (x) => ttFor(sprache, x);
  const warten = { id, text: q, e: { erkannt: false }, denkt: true, zeit: (jetzt || new Date()).toISOString(),
    f: { sprache, art: "antwort", gesten: [], saetze: [{ schluessel: "ki_denkt", werte: null, text: t("Wily denkt nach …"), quelle: "ki", quelleText: t("KI"), grenze: true }] } };
  setErgebnis(null);
  setFaden((alt) => (gross ? [...alt, warten] : [warten]));
  setText(""); setReiter("gespraech");
  const r = await Promise.resolve()
    .then(() => ki(q, { woerter: woerterDerWelt(w0), kontext, sprache, heute: berlinTag(jetzt || new Date()) }))   // SM-11 / T-04 (audit transverse 11.11) : le jour de Berlin, pas le jour UTC — entre minuit et 1 h (hiver) ou 2 h (ete), l'IA recevait la veille.
    .catch(() => null);
  const dau = dauerId ? { dauerId } : {};   // audit 11.11 : le Dauerauftrag suit sa phrase jusqu'au oui
  if (r && r.satz) { try { stellen(r.satz, { ohneKi: true, kiSatz: { satz: r.satz, frage: q }, ersetzt: id, ...dau }); } catch (err) { console.error("kiNachdenken", err); stellen(q, { ohneKi: true, ersetzt: id, ...dau }); } return; }   // une panne de lecture ne laisse jamais « Wily denkt nach … » à l'écran
  //  L'IA hésite. La lecture de Wily est l'une des deux, ou la phrase n'a aucun mot inconnu : Wily répond, sans question inutile.
  if (r && r.auswahl && hier && hier.lese) { const id0 = hier.lese(q), ids = r.auswahl.map(hier.lese); if (id0 && (ids[0] === id0 || (!ids.includes(id0) && !hier.fremdAlle))) { setFaden((alt) => alt.filter((x) => x.id !== id)); hier.los(id); return; } if (ids[0] && r.auswahl.length > 1 && ids.every((x) => x === ids[0])) r.satz = r.auswahl[0]; }
  if (r && r.satz && r.auswahl) { stellen(r.satz, { ohneKi: true, kiSatz: { satz: r.satz, frage: q }, ersetzt: id, ...dau }); return; }
  if (r && r.auswahl && hier && hier.auftrag) { setFaden((alt) => alt.filter((x) => x.id !== id)); hier.los(id); return; }   // S5 25.12 : Wily hat schon die Karte, die KI ist unsicher : die Karte bleibt, sie fragt ja selbst « Ja »
  if (r && r.auswahl && r.auswahl.length > 1) { const f = auswahlAntwort(r.auswahl, sprache); setFaden((alt) => alt.map((x) => (x.id === id ? { ...x, denkt: false, e: { erkannt: true, frage: "ki:auswahl", verstanden: [] }, f } : x))); return; }
  if (r && r.auswahl && r.auswahl.length === 1) { const f = { ...auswahlAntwort(r.auswahl, sprache) }; setFaden((alt) => alt.map((x) => (x.id === id ? { ...x, denkt: false, e: { erkannt: true, frage: "ki:auswahl", verstanden: [] }, f } : x))); return; }
  //  « Welche Bankverbindung hat Max? » : l'app sait dire pourquoi elle ne l'a pas (fuehrtNicht.js) ; cette phrase est meilleure que « noch nicht ».
  if (r && r.fehlt && hier && hier.lese) { const f7 = (s) => /(?:^|\|)(?:koo-f7|ma-f90)$/.test(hier.lese(s) || ""); if (f7(q)) { setFaden((alt) => alt.filter((x) => x.id !== id)); hier.los(id); return; } if (f7(r.fehlt)) { stellen(r.fehlt, { ohneKi: true, kiSatz: { satz: r.fehlt, frage: q }, ersetzt: id, ...dau }); return; } }
  if (r && r.fehlt && !(hier && hier.karte)) { const { naechsteFragen } = await import("../../lib/ki/beispiele1224.js"), f = (sprache === "de" && auftragWeiter(q, { auftragOffen: true }, null, { kontext, jetzt: jetzt || new Date() })) || auftragLiegt(q, kontext, sprache) || fehltAntwort(r.fehlt, sprache, naechsteFragen(pseudonymisieren(q, woerterDerWelt(w0)).text, kontext, 3)); setFaden((alt) => alt.map((x) => (x.id === id ? { ...x, denkt: false, e: { erkannt: true, frage: "ki:fehlt", verstanden: [] }, f } : x))); return; }
  //  wi-f35 und wi-f36 lesen den Satz ganz und geben auf, sobald ein Wort übrig bleibt : « Nachtstunden » ist der Liste fremd, ihnen nicht (Z2, 25.12.2026).
  if (r && r.unklar && hier && hier.fremd && !eigeneZeile(q, w0, kontext) && !(hier.lese && /(?:^|\|)wi-f3[56]$/.test(hier.lese(q) || ""))) { const f = await nachbarnZeigen({ q, w0, kontext, sprache }).catch(() => null); if (f) { setFaden((alt) => alt.map((x) => (x.id === id ? { ...x, denkt: false, e: { erkannt: true, frage: "ki:unklar", verstanden: [] }, f } : x))); return; } }
  if (hier) { setFaden((alt) => alt.filter((x) => x.id !== id)); hier.los(id); return; }   // l'IA n'a rien d'autre, ou elle ne répond pas : la lecture de Wily, comme sans réseau
  const fH = handbuchStatt();
  if (fH) { setFaden((alt) => alt.map((x) => (x.id === id ? { ...x, denkt: false, f: fH } : x))); return; }
  stellen(q, { ohneKi: true, ersetzt: id, ...dau });
}

// ============================================================
//  SMART-JA02 · 12.11.2026 — DEUTSCH ZUERST (docs/PLAN-SMART-1112.md §5 JA2 ;
//  interrupteur `josan.deutsch_zuerst`, fiche docs/schalter/josan-deutsch_zuerst.md).
//
//  CONSTAT (vérifié sur l'index) : 35 manuels, 784 sections ; 17 manuels sont
//  en FRANÇAIS (« Notice d'utilisation », « Notice générale »), 18 en allemand
//  (`mitarbeiter-de` et les 17 « Unterweisung … »). La recherche classe par
//  mots et ne regarde pas la langue : « Wie weise ich ein Fahrzeug zu? »
//  citait trois sections de la notice française du Fuhrpark alors que
//  l'Unterweisung Fuhrpark répond en allemand.
//
//  CE QUI CHANGE SOUS EIN, et seulement pour une question allemande (ou un
//  profil réglé en allemand) :
//   ① on cherche dans TOUTES les sections (plus seulement les six premières),
//     avec le même filtre des mots porteurs qu'avant ;
//   ② s'il y a une section allemande : on ne cite QUE de l'allemand, dans cet
//     ordre — l'Unterweisung du profil, puis `mitarbeiter-de`, puis les autres
//     manuels allemands ; à rang égal, l'ordre de la recherche ;
//   ③ sinon on cite le français, et on le DIT : « Nur auf Französisch
//     verfügbar » — jamais du français servi sans prévenir.
//  Les 546 sections françaises ne sont pas traduites ici (hors de portée) :
//  l'assistant choisit, il ne réécrit pas.
//
//  AUS (défaut, prod) : `handbuchAntwort` rend exactement ce qu'elle rendait.
//  Rien n'est écrit dans `src/lib` : l'index et la recherche sont lus tels quels.
// ============================================================
export const DEUTSCH_ZUERST_SCHALTER = "josan.deutsch_zuerst";
/** EIN seulement si la carte `read_from` porte « ein » ; tout le reste = AUS. */
export function deutschZuerstAn(karte) {
  try { const k = karte === undefined ? readFromKarte() : karte; return !!k && k[DEUTSCH_ZUERST_SCHALTER] === "ein"; } catch { return false; }
}
/** La phrase qui prévient, en allemand (l'écran la traduit comme les autres). */
export const NUR_FRANZOESISCH = "Nur auf Französisch verfügbar: zu dieser Frage hat kein deutsches Handbuch einen Abschnitt.";
/** Un manuel est français quand son titre l'est (« Notice … ») — lu dans l'index, jamais deviné. */
const franzoesischeHefte = () => new Set(HANDBUECHER_PROD.filter((h) => /^Notice\b/i.test(String(h.titel || ""))).map((h) => h.h));   // HF 22.11 : la LANGUE DU TEXTE se lit dans l'index de la prod (titres « Notice … ») — l'index aux titres allemands (assistent:handbuch_deutsch_titel_1121) ne traduit que les titres ; AUS : même liste qu'hier
export const handbuchFranzoesisch = (stamm) => franzoesischeHefte().has(String(stamm || ""));
/** Question allemande, ou profil réglé en allemand. */
export const deutschGefragt = (q, sprache) => sprache === "de" || spracheRaten(String(q || ""), sprache || null) === "de";
/** L'Unterweisung du profil (`unterweisung-<drole>`, le Mitarbeiter sans drole), si l'index la connaît. */
export function eigeneUnterweisung(kontext) {
  const k = kontext && typeof kontext === "object" ? kontext : null;
  if (!k) return null;
  const s = "unterweisung-" + (k.drole ? String(k.drole) : "mitarbeiter");
  return handbuecher().some((h) => h.h === s) ? s : null;
}
const traegt = (x) => (x.woerter || []).some((w) => String(w).length >= 6 && !LEERE_WOERTER.has(w));

function handbuchAntwortDeutsch(q, sprache, kontext) {
  const gesehen = new Set();
  const alle = handbuchSuche(q, { max: handbuecher().length * 1000 })
    .filter(traegt).filter((x) => passtZurFrage(x, q, kontext))
    .filter((x) => { const k = x.handbuch + "|" + x.titel; if (gesehen.has(k)) return false; gesehen.add(k); return true; });
  if (!alle.length) return null;
  const eigen = eigeneUnterweisung(kontext);
  const rang = (x) => (x.handbuch === eigen ? 0 : x.handbuch === "mitarbeiter-de" ? 1 : 2);
  const deutsch = alle.filter((x) => !handbuchFranzoesisch(x.handbuch))
    .map((x, i) => ({ x, i })).sort((a, b) => (rang(a.x) - rang(b.x)) || (a.i - b.i)).map((a) => a.x);
  const nurFranzoesisch = !deutsch.length;
  const treffer = (nurFranzoesisch ? alle : deutsch).slice(0, 3);
  const t = (x) => ttFor(sprache, x);
  const saetze = handbuchSaetze(treffer, q).map((s) => ({ schluessel: s.text, werte: null, text: t(s.text),
    quelle: "handbuch", quelleText: s.quelle || t("Handbuch"), grenze: !!s.grenze }));
  if (nurFranzoesisch) {
    saetze.splice(1, 0, { schluessel: NUR_FRANZOESISCH, werte: null, text: t(NUR_FRANZOESISCH),
      quelle: "handbuch", quelleText: t("Handbuch"), grenze: true, nurFranzoesisch: true });
  }
  return { sprache, art: "antwort", gesten: [], deutschZuerst: true, nurFranzoesisch, saetze };
}
