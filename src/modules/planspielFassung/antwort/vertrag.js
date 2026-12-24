// ============================================================
//  PLANSPIEL-FASSUNG · ANTWORT — LE MESSAGE « répondre aux propositions du Zwilling » (page ↔ app), même canal que geste/, regeln/ et stopp/. PUR.
//    page → app : { kanal, v: 1, art: "antwort-lesen", ruf }                               demande les questions ouvertes ; n'ouvre rien, n'écrit rien
//    page → app : { kanal, v: 1, art: "antwort", ruf, gruppe: "<état>:<geste>", tun }       ouvre la feuille de l'app ; un humain y répond
//                 tun : "ja" | "nein" (un ordre qui attend un Ja) · "einspruch" (un ordre qui part seul) · "nein" (une simple proposition ; « ja » si C2-BLOCKADEN le permet : zusatzGeste)
//    app → page : { kanal, v: 1, art: "antwort-stand", ruf, gelesen: true, um: ISO, lohn, gruppen: [GRUPPE] }
//                 { kanal, v: 1, art: "antwort-stand", ruf, gelesen: false, satz }          jamais une liste vide à la place d'une lecture ratée
//      GRUPPE   : { k, thema, status, anzahl, mindestens, seit, bis, wer: [profil lisible], darf: [tun], entscheidet? (« Das entscheidet: … », seulement si darf est vide faute de droit), rueck, grenze, ort: { pfad, name } | null }
//    app → page : antwort(ruf, "offen"|"zu"|"ganz"|"teilweise"|"nichts"|"abgelehnt", satz)  la suite de la feuille (geste/vertrag.js)
//  Une question = un sujet dans un état : 94 fois « Dokument anfordern » est UNE question. La page ne reçoit aucun nom de personne : ils sont dans la feuille.
// ============================================================
import { KANAL, VERSION } from "../geste/vertrag.js";
import { auftraegeGruppieren, ortVon, OFFEN } from "../../zwillingNeu/mein/auftraege.js";
import { gesteGrenzeText } from "../../../lib/vernetzung/gesten.js";
import { istAbwesenheit, istLohnAblauf } from "../../planspiel1215/host/plan1222/motor/_form.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { NUR_ANSEHEN } from "../rechte/planspielRechte.js";
export { OFFEN };
export const AN_MARKE = "josan-planspiel-antwort-an", TUN = Object.freeze(["ja", "nein", "einspruch"]);
const text = (v, n) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, n) : ""), nein = (grund) => ({ ok: false, grund }), L = (x) => (Array.isArray(x) ? x : []);

/** Relu champ par champ. → { ok: true, wahl: { ruf, gruppe, status, geste, tun } } | { ok: false, grund } */
export function antwortWahl(roh) {
  if (!roh || typeof roh !== "object" || roh.kanal !== KANAL || roh.art !== "antwort") return nein("Das ist keine Antwort.");
  if (roh.v !== VERSION) return nein("Der Digitale Zwilling ist eine andere Fassung als die App. Bitte neu laden.");
  const ruf = text(roh.ruf, 80), m = /^([a-z_]+):([\w.-]{1,160})$/.exec(typeof roh.gruppe === "string" ? roh.gruppe : ""); if (!ruf) return nein("Die Antwort hat keine Kennung.");
  if (!m || !OFFEN.includes(m[1]) || !TUN.includes(roh.tun)) return nein("Diese Frage ist nicht bekannt. Nichts wurde geöffnet.");
  if (!moeglich(m[1], null).includes(roh.tun)) return nein("Diese Antwort passt nicht zu dieser Frage. Nichts wurde geöffnet.");
  return { ok: true, wahl: { ruf, gruppe: roh.gruppe, status: m[1], geste: m[2], tun: roh.tun } };
}
/** Une lecture coupée par le serveur : 200 lignes hier, 1 000 depuis la migration 20261223140000. */
export const gekappt = (n) => n === 200 || n >= 1000;
/** Ce qu'on peut répondre à un état. `g` donné : « ja » seulement si l'app sait exécuter le geste ; à une simple proposition, seulement si `zusatz` (pflege1223.js) le dit. */
export function moeglich(status, g = null, zusatz = null) {
  if (status === "wartet_ja") return g && !g.ausfuehren ? ["nein"] : ["ja", "nein"];
  return status === "einspruch_frist" ? ["einspruch"] : status === "vorschlag" ? (!g || zusatz === "vorschlag_ja" ? ["ja", "nein"] : ["nein"]) : [];
}
/** Les listes lues, un état à la fois ({ vorschlag: [...], … }) → les questions. La paie n'est jamais répondue ici : seulement comptée. */
export function fragenAus(listen, { gesteVon = () => null, zustaendig = null, zusatz = () => null } = {}) {
  let lohn = 0; const gruppen = [];
  for (const status of ["einspruch_frist", "wartet_ja", "vorschlag"]) {
    const roh = L(listen[status]), l = roh.filter((a) => a && !istLohnAblauf(a.ablauf)); lohn += roh.length - l.length;
    for (const x of (auftraegeGruppieren(l, gesteVon) || { gruppen: [] }).gruppen) gruppen.push({ ...x, mindestens: gekappt(roh.length), g: gesteVon(x.geste), darf: meine(x).length ? moeglich(status, gesteVon(x.geste) || {}, zusatz(meine(x)[0])) : [], wer: werVon(x.auftraege, zustaendig), seit: x.auftraege.map((a) => a.erstellt_am).filter(Boolean).sort()[0] || null });
  }
  return { gruppen, lohn };
}
/** Le métier qui tient cet Ablauf dans le catalogue ; inconnu : la Geschäftsführung, qui peut répondre à tout. */
export function werVon(auftraege, zustaendig) {
  const ab = new Set(L(auftraege).map((a) => a.ablauf)), p = Object.keys(zustaendig || {}).filter((k) => k !== "chefin" && L(zustaendig[k]).some((a) => ab.has(a)));
  return (p.length ? p : ["chefin"]).map((k) => DROLE_LABEL[k] || k);
}
export const WARUM = Object.freeze({ aus: "Die Ausführung des Zwillings ist in der App ausgeschaltet.", 55000: "Die Ausführung des Zwillings ist am Server aus.", 42501: "Für dein Profil ist das nicht offen.", FREIGABE: "Für dein Profil ist das nicht offen." });
/** zwilling:ja_nur_zustaendige_1223 : les ordres de la question que CETTE personne peut décider ; clé éteinte : tous. */
export const meine = (x) => L(x && x.auftraege).filter((a) => a.darf_entscheiden !== false);
/** « Das entscheidet: … » quand aucun ordre de la question n'est à elle ; sinon "". */
export const entscheidetSatz = (x) => { const l = L(x && x.auftraege); return l.length && !meine(x).length ? l.map((a) => a.entscheidet).find(Boolean) || "" : ""; };
/** Le résultat de `lesen` (tun.js) → le message pour la page. `darf` faux (sans planspiel.simulieren) : les questions se lisent, sans réponse, et la raison est dite. */
export function standNachricht(r, ruf, um, darf = true) {
  const kopf = { kanal: KANAL, v: VERSION, art: "antwort-stand", ruf: text(ruf, 80) };
  if (!r || !r.gelesen) return { ...kopf, gelesen: false, satz: WARUM[r && r.code] || "" };
  return { ...kopf, gelesen: true, um: new Date(um).toISOString(), lohn: r.lohn, gruppen: r.gruppen.map((x) => ({
    k: x.id, status: x.status, anzahl: x.anzahl, mindestens: x.mindestens, seit: x.seit, bis: x.bis, wer: x.wer, darf: darf ? x.darf : [], ...(entscheidetSatz(x) ? { entscheidet: entscheidetSatz(x) } : {}), rueck: !!(x.g && x.g.rueckgaengig),
    thema: x.auftraege.some((a) => istAbwesenheit(a.ablauf, a.schritt, a.geste)) ? "Schritt einer Abwesenheit" : x.thema,
    grenze: entscheidetSatz(x) || (!darf ? NUR_ANSEHEN : x.status === "vorschlag" && !x.darf.includes("ja") ? (x.g && x.g.deckelGrund) || (x.g ? gesteGrenzeText(x.g) : "") : ""), ort: ortVon(x.auftraege[0].ablauf) || ortMehr(x.auftraege[0].ablauf) })) };
}
/** Un module que la table de Z1 ne nomme pas, et dont l'écran est sûr. */
const ortMehr = (ablauf) => (/^D4\.verwaltung\./.test(String(ablauf || "")) ? { pfad: "/dokumente", name: "Dokumente" } : null);
