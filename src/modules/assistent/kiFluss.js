// ============================================================
//  27.10.2026 — L'IA DU JOSAN-ASSISTENT (choix de Wilfrid : « Mistral via
//  serveur », « Répondre + proposer »), ET LES MANUELS ENFIN BRANCHÉS.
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

const LEERE_WOERTER = new Set(["morgen", "heute", "gestern", "uebermorgen", "bitte", "einmal", "wieder", "demain", "aujourd", "tomorrow", "today", "yarin", "jutro", "maine", "zeigen", "machen", "welche", "welcher", "welches", "comment", "pourquoi"]);

export function kiBereitFuer(ki) { return typeof ki === "function" && kiBereit(); }

export function kiVerstanden(f, satz, sprache) {
  const t = (x) => ttFor(sprache, x);
  return { ...f, saetze: [{ schluessel: "ki_verstanden", werte: null, text: `${t("Verstanden als")}: „${satz}“`,
    quelle: "ki", quelleText: t("KI (Mistral) — nur umformuliert"), grenze: true }, ...(f.saetze || [])] };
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

export async function kiNachdenken({ ki, q, w0, sprache, jetzt, gross, zaehler, setFaden, setText, setErgebnis, setReiter, stellen, handbuchStatt }) {
  zaehler.current += 1;
  const id = `a${zaehler.current}`;
  const t = (x) => ttFor(sprache, x);
  const warten = { id, text: q, e: { erkannt: false }, denkt: true, zeit: (jetzt || new Date()).toISOString(),
    f: { sprache, art: "antwort", gesten: [], saetze: [{ schluessel: "ki_denkt", werte: null, text: t("Josan denkt nach …"), quelle: "ki", quelleText: t("KI (Mistral)"), grenze: true }] } };
  setErgebnis(null);
  setFaden((alt) => (gross ? [...alt, warten] : [warten]));
  setText(""); setReiter("gespraech");
  const r = await Promise.resolve()
    .then(() => ki(q, { woerter: woerterDerWelt(w0), sprache, heute: (jetzt || new Date()).toISOString().slice(0, 10) }))
    .catch(() => null);
  if (r && r.satz) { stellen(r.satz, { ohneKi: true, kiSatz: { satz: r.satz, frage: q }, ersetzt: id }); return; }
  const fH = handbuchStatt();
  if (fH) { setFaden((alt) => alt.map((x) => (x.id === id ? { ...x, denkt: false, f: fH } : x))); return; }
  stellen(q, { ohneKi: true, ersetzt: id });
}

