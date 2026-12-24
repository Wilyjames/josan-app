// ============================================================
//  PLANSPIEL-FASSUNG · STOPP — LE MESSAGE du vrai Stopp par Bereich (page ↔ app), même canal que geste/ et regeln/. PUR.
//    page → app : { kanal, v: 1, art: "stopp-lesen", ruf }                              demande l'état ; n'ouvre rien, n'écrit rien
//    page → app : { kanal, v: 1, art: "stopp", ruf, bereich, tun: "stopp" | "start" }    ouvre la feuille de l'app ; un humain y dit Ja
//    app → page : { kanal, v: 1, art: "stopp-stand", ruf, gelesen: true, um: ISO, darf, bereiche: [{ id, name, gestoppt, seit, grund, was }] }
//                   was : ce qu'un Stopp fait et ce qui continue quand même (pupitre/stopp.js#stoppWas), la même phrase partout
//                 { kanal, v: 1, art: "stopp-stand", ruf, gelesen: false, satz }          jamais un état d'avant, jamais « läuft » deviné
//    app → page : antwort(ruf, "offen"|"zu"|"ganz"|"nichts"|"unklar"|"abgelehnt", satz)   la suite de la feuille (geste/vertrag.js)
//                 « unklar » : l'écriture a pu passer, la relecture non ; la page dit satz (« Bitte lies den Stand neu ») et ne conclut rien
//  L'état est toujours relu au serveur. Le Lohn n'a pas de Stopp : rien n'y tourne seul.
// ============================================================
import { KANAL, VERSION } from "../geste/vertrag.js";
import { STOPP_BEREICHE, stoppAus } from "../../planspiel1215/host/pupitre/stopp.js";
import { DOMAENE_NAME } from "../../planspiel1215/lesen/pupitre.js";
export const AN_MARKE = "josan-planspiel-stopp-an";
const text = (v, n) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, n) : ""), nein = (grund) => ({ ok: false, grund });

/** Relu champ par champ. → { ok: true, wahl: { ruf, bereich, tun } } | { ok: false, grund } */
export function stoppWahl(roh) {
  if (!roh || typeof roh !== "object" || roh.kanal !== KANAL || roh.art !== "stopp") return nein("Das ist kein Stopp.");
  if (roh.v !== VERSION) return nein("Der Digitale Zwilling ist eine andere Fassung als die App. Bitte neu laden.");
  const ruf = text(roh.ruf, 80); if (!ruf) return nein("Die Anfrage hat keine Kennung.");
  if (roh.bereich === "lohn") return nein("Lohn braucht keinen Stopp: Dort läuft nichts von allein.");
  if (!STOPP_BEREICHE.includes(roh.bereich) || !["stopp", "start"].includes(roh.tun)) return nein("Dieser Bereich ist nicht bekannt. Nichts wurde geöffnet.");
  return { ok: true, wahl: { ruf, bereich: roh.bereich, tun: roh.tun } };
}
export const bereichName = (id) => DOMAENE_NAME[id] || id;
/** Pourquoi la lecture ou le geste n'a pas passé, en mots simples. */
export const WARUM = Object.freeze({ "55000": "Stopp je Bereich ist am Server aus.", "42501": "Nur die Geschäftsführung stoppt einen Bereich.", "0A000": "Lohn braucht keinen Stopp: Dort läuft nichts von allein." });
export const LESEN_WARUM = Object.freeze({ "55000": WARUM["55000"], "42501": "Für dein Profil ist das nicht offen." });

/** Le mot de la personne seul : « Stopp Planung: » est déjà dit par la ligne. */
const nurGrund = (id, g) => { const t = text(g, 300), v = `Stopp ${bereichName(id)}:`; return t.startsWith(v) ? t.slice(v.length).trim() : t; };
/** La réponse du serveur (stoppLesen) → le message pour la page. `um` : l'heure de cette lecture. */
export function standNachricht(roh, ruf, um, was = null) {
  const s = stoppAus(roh), kopf = { kanal: KANAL, v: VERSION, art: "stopp-stand", ruf: text(ruf, 80) };
  if (!s.gelesen) return { ...kopf, gelesen: false, satz: LESEN_WARUM[roh && roh.code] || "" };
  return { ...kopf, gelesen: true, um: new Date(um).toISOString(), darf: s.darf, bereiche: STOPP_BEREICHE.map((id) => ({ id, name: bereichName(id), gestoppt: s.gestoppt.has(id), seit: s.seit[id] || null, grund: s.gestoppt.has(id) ? nurGrund(id, roh.gestoppt[id] && roh.gestoppt[id].grund) : "", ...(was ? { was: was(id) } : {}) })) };
}
