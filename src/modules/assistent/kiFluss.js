// ============================================================
//  27.10.2026 — L'IA DU JOSAN-ASSISTENT (choix de Wilfrid : « Cloudflare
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
import { ttFor } from "../../i18n.js";
import { woerterDerWelt } from "../../lib/assistent/faktenraum.js";
import { handbuchSuche, handbuchSaetze } from "../../lib/assistent/handbuch.js";
import { kiBereit } from "./ki.js";
import { berlinTag } from "../../lib/dates.js";

const LEERE_WOERTER = new Set(["morgen", "heute", "gestern", "uebermorgen", "bitte", "einmal", "wieder", "demain", "aujourd", "tomorrow", "today", "yarin", "jutro", "maine", "zeigen", "machen", "welche", "welcher", "welches", "comment", "pourquoi"]);

export function kiBereitFuer(ki) { return typeof ki === "function" && kiBereit(); }

export function kiVerstanden(f, satz, sprache) {
  const t = (x) => ttFor(sprache, x);
  return { ...f, saetze: [{ schluessel: "ki_verstanden", werte: null, text: `${t("Verstanden als")}: „${satz}“`,
    quelle: "ki", quelleText: t("KI — nur umformuliert"), grenze: true }, ...(f.saetze || [])] };
}

export function handbuchAntwort(q, e, sprache) {
  if (e && e.erkannt) return null;
  // La recherche des manuels compte aussi les petits mots (« einen »,
  // « morgen ») : on ne cite une section que si un mot PORTEUR de la question
  // s'y trouve — sinon « Mach mir einen Kaffee » citait « Fristen auf einen
  // Blick ». Mieux vaut le refus qu'une citation hors sujet.
  const gesehen = new Set();
  const treffer = handbuchSuche(q, { max: 6 })
    .filter((x) => (x.woerter || []).some((w) => String(w).length >= 6 && !LEERE_WOERTER.has(w)))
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
export function handbuchNebenBefehl(befehl, q, e, sprache) {
  const auftrag = befehl && befehl.auftrag ? befehl.auftrag : null;
  if (!auftrag || auftrag.id !== BEFEHL_NUR_ZEIGEN) return null;
  return handbuchAntwort(q, e, sprache);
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

export async function kiNachdenken({ ki, q, w0, sprache, jetzt, gross, zaehler, setFaden, setText, setErgebnis, setReiter, stellen, handbuchStatt, dauerId = null }) {
  zaehler.current += 1;
  const id = `a${zaehler.current}`;
  const t = (x) => ttFor(sprache, x);
  const warten = { id, text: q, e: { erkannt: false }, denkt: true, zeit: (jetzt || new Date()).toISOString(),
    f: { sprache, art: "antwort", gesten: [], saetze: [{ schluessel: "ki_denkt", werte: null, text: t("Josan denkt nach …"), quelle: "ki", quelleText: t("KI"), grenze: true }] } };
  setErgebnis(null);
  setFaden((alt) => (gross ? [...alt, warten] : [warten]));
  setText(""); setReiter("gespraech");
  const r = await Promise.resolve()
    .then(() => ki(q, { woerter: woerterDerWelt(w0), sprache, heute: berlinTag(jetzt || new Date()) }))   // T-04 (audit transverse 11.11) : le jour de Berlin, pas le jour UTC
    .catch(() => null);
  const dau = dauerId ? { dauerId } : {};   // audit 11.11 : le Dauerauftrag suit sa phrase jusqu'au oui
  if (r && r.satz) { stellen(r.satz, { ohneKi: true, kiSatz: { satz: r.satz, frage: q }, ersetzt: id, ...dau }); return; }
  const fH = handbuchStatt();
  if (fH) { setFaden((alt) => alt.map((x) => (x.id === id ? { ...x, denkt: false, f: fH } : x))); return; }
  stellen(q, { ohneKi: true, ersetzt: id, ...dau });
}
