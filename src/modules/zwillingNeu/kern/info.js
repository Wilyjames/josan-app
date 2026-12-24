// ZWILLING NEU — un eintrag de la liste (./liste.js) → les sept réponses d'INFO-STANDARD, pour la ligne commune (modules/gemeinsam/info). PUR.
// Rien n'est deviné : ce que la liste ne porte pas reste vide, et la ligne écrit « Grund nicht eingetragen ». Un sujet protégé (absence, paie) ne donne ni nom ni raison : la liste les a déjà ôtés.
import { DROLE_LABEL } from "../../../lib/roles.js";
import { antworten } from "../../gemeinsam/info/info.js";
import { sachen } from "./liste.js";
import { berlinJetzt, deTag, tagePlus, vorbei } from "./zeit.js";

const s = (x) => String(x ?? "").trim(), QUELLE = Object.freeze({ Lage: "aus der gemeinsamen Lage", Planspiel: "vom Digitalen Zwilling aus dem Wochenplan berechnet", Aufgaben: "aus den Aufgaben", Abläufe: "aus den laufenden Abläufen" });
const uhr = (iso) => { const ms = Date.parse(iso); if (!Number.isFinite(ms)) return ""; const j = berlinJetzt(ms); return `${deTag(j.tag)}, ${j.uhr} Uhr`; };
/** Le groupe d'INFO-STANDARD, pour la Lage (S5). Une chose grave de lundi prochain n'est pas « heute noch zu retten » : la date décide, la gravité seulement quand il n'y a pas de date. */
export const gruppeVon = (e, heute) => (e.dringend && e.tag && e.tag < heute ? "jetzt" : e.dringend && (!e.tag || e.tag <= tagePlus(heute, 1)) ? "heute" : e.tag && e.tag > tagePlus(heute, 7) ? "spaeter" : "woche");
// Z1 et Z0, 23.12 : dans la feuille, en retard = aujourd'hui à régler (cela ne « se passe » pas en ce moment) ; sans date = plus tard, sauf si c'est pressé
const gruppe = (e, heute) => (e.tag && e.tag < heute ? "heute" : !e.tag && !e.dringend ? "spaeter" : gruppeVon(e, heute));

/** Les réponses du Planspiel (`e.lage`) d'abord : elles connaissent le vrai début ; sinon celles de l'entrée. */
export function punktVon(e, jetzt = Date.now()) {
  const heute = berlinJetzt(jetzt).tag, la = e.lage || {}, f = e.fall || {}, leute = f.leute > 1 ? `${f.leute} Personen` : "", wer = s(e.dran), quelle = QUELLE[e.quelle] || s(e.quelle), seitUm = uhr(e.seitUm);
  const spaet = (b) => (vorbei(b, heute) ? `${b} (überfällig)` : b);
  const wen = [sachen(e) > 1 ? `${sachen(e)} Fälle` : "", s(e.person) || leute, s(e.wo) === s(e.person) ? "" : s(e.wo)].filter(Boolean).join(" · ");
  return { id: e.id, gruppe: la.jetzt ? "jetzt" : gruppe(e, heute), was: e.was, wen: la.wen || wen, seit: la.seit || (e.seit ? deTag(e.seit) : ""), ueberfaellig: !la.seit && !!e.seit && e.seit === e.tag, bis: spaet(la.bis || s(e.bis)), warum: la.warum || s(e.warum), folge: la.folge || [s(e.folge).replace(/\.$/, ""), s(f.stundenText)].filter(Boolean).join(" · "),
    tun: { text: e.entscheidet ? `Das entscheidet: ${e.entscheidet}` : e.geste, dran: wer ? `${DROLE_LABEL[wer] || wer}${e.vertreten ? `, heute vertreten durch ${DROLE_LABEL[e.vertreten] || e.vertreten}` : ""}` : "", ziel: e.ziel }, woher: la.quelle || (quelle ? `${quelle}${seitUm ? `, zuerst gemeldet am ${seitUm}` : ""}` : ""), anzahl: sachen(e), stunden: Number.isFinite(f.stunden) ? f.stunden : undefined };
}

/** « Mehr dazu » au bureau (réception h98 : 25 fois « nicht eingetragen ») : une réponse que l'app n'a pas ne s'affiche pas ; d'une réponse à moitié connue, la moitié connue. « Sonst » est déjà sur la carte. */
export function mehrDa(e) {
  const p = punktVon(e), a = antworten(p), tun = [s(p.tun.text), p.tun.dran ? `dran: ${p.tun.dran}` : ""].filter(Boolean).join(" · ");
  return a.antworten.filter((x) => x.k !== "folge").map((x) => (x.k === "zeit" ? { ...x, text: p.seit || p.bis ? a.kurz : "", da: true } : x.k === "tun" ? { ...x, text: tun, da: true } : { ...x, text: x.da ? x.text : "" })).filter((x) => x.text);
}

/** « Mehr dazu » chez le Mitarbeiter (`e.nurBekannt`) : seulement ce que l'app sait et que la carte ne dit pas déjà ; la Frist de la ligne s'y relit. Rien de plus : [] et pas de bouton. */
export function mehrBekannt(e) {
  const p = punktVon(e), wann = /^seit /.test(s(e.wann)) ? "" : s(e.wann), da = antworten(p).antworten.filter((a) => a.da && (a.k === "warum" || a.k === "woher"));
  return p.seit ? [{ k: "zeit", frage: "Seit wann, bis wann", text: [`seit ${p.seit}`, wann].filter(Boolean).join(", "), da: true }, ...da] : da;
}
