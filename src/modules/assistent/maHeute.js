// ============================================================
//  SMART-JA09 · 12.11.2026 — LE MITARBEITER A SON JOSAN COMPLET
//  (docs/PLAN-SMART-1112.md §5 JA9 ; interrupteur `josan.ma_heute`, fiche
//   docs/schalter/josan-ma_heute.md).
//
//  AVANT : l'onglet Heute du Mitarbeiter montait le champ de question avec UN
//  seul exemple (`was_fehlt`, et seulement comme texte d'attente du champ),
//  Josan se taisait jusqu'à la première question, et le vers du jour
//  (`modules/ma/maVers.js`, `modules/smart/tagesvers.js`) était écrit, testé,
//  et monté nulle part.
//
//  SOUS EIN (et seulement dans l'onglet Heute du Mitarbeiter) :
//   ① Josan parle le premier : « Was fehlt für meine Schicht? », par la MÊME
//     porte qu'une question (le Faktenraum, avec le droit du Mitarbeiter) ;
//   ② quatre exemples à toucher : ce qui manque pour ma Schicht, ma prochaine
//     Schicht, mon Antrag (l'ordre existant « Urlaub beantragen », qui ouvre le
//     formulaire où l'on dit oui), ce qui vient cette semaine ;
//   ③ « meine nächste Schicht » et « was kommt » se lisent dans le plan que
//     l'hôte tient déjà (`maWochen`), pour CETTE personne seulement, en
//     lecture : rien n'est écrit, rien n'est deviné — un plan non transmis se
//     dit « nicht gelesen », jamais « keine Schicht » ;
//   ④ le vers du jour (maVers), et le soir l'Feierabend-Wort (tagesvers).
//
//  AUS (défaut, prod) : rien de ce fichier n'est appelé par l'écran.
//  Pur : aucune écriture, aucun réseau ; seule la carte `read_from` est lue.
// ============================================================
import { fragenAn } from "../../lib/assistent/wissen/fragen/schalter.js";
import { readFromKarte } from "../../data/backendFlag.js";
import { weekEinsaetze } from "../../lib/woche.js";
import { dayDate, revDate } from "../../lib/dates.js";
import { ttFor } from "../../i18n.js";
import { versFuerTag } from "../ma/maVers.js";
import { feierabendWort } from "../smart/tagesvers.js"; import { VORLESEN, vorleseSatz, maGeste } from "./voll1224/ma.js";

export const MA_HEUTE_SCHALTER = "josan.ma_heute";

/** EIN seulement si la carte `read_from` porte « ein » ; tout le reste = AUS. */
export function maHeuteAn(karte) {
  try { const k = karte === undefined ? readFromKarte() : karte; return !!k && k[MA_HEUTE_SCHALTER] === "ein"; } catch { return false; }
}

/** L'onglet Heute du Mitarbeiter : le champ petit (pas l'écran « Josan-Assistent »)
 *  d'une personne sans profil de bureau — `drole: null` est le Mitarbeiter partout
 *  dans l'assistant (Faktenraum, relais, App.jsx). */
export const istMaHeute = ({ gross = false, kontext = null } = {}) =>
  !gross && !!kontext && typeof kontext === "object" && !kontext.drole && !!(kontext.person && kontext.person.name);

/** Les quatre exemples, dans l'ordre de l'onglet. `satz` = la phrase posée au toucher. */
export const MA_BEISPIELE = Object.freeze([
  Object.freeze({ id: "was_fehlt", satz: "Was fehlt für meine Schicht?" }),
  Object.freeze({ id: "meine_schicht", satz: "Wann ist meine nächste Schicht?" }),
  Object.freeze({ id: "mein_antrag", satz: "Urlaub beantragen" }),
  Object.freeze({ id: "was_kommt", satz: "Was kommt diese Woche?" }),
]);

/** La question que Josan se pose à l'ouverture de l'onglet. */
export const MA_BRIEFING = MA_BEISPIELE[0].satz;

const norm = (s) => String(s == null ? "" : s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ß/g, "ss");

/** « meine_schicht » | « was_kommt » | null — les deux questions que ce fichier sait lire. */
export function maFrageArt(text) {
  const t = norm(text);
  if (!t.trim()) return null; if (fragenAn()) { if (VORLESEN.test(String(text).trim())) return "vorlesen"; if (maGeste(String(text).trim())) return null; }   // JOSAN HANDELN 12 : « Bestätige meine Woche » est un ordre, pas une question
  if (/\bwas kommt\b|\bwas steht (mir )?(an|bevor)\b|\bmeine woche\b/.test(t)) return "was_kommt";
  if (/\b(naechste|nachste|kommende)\s+schicht\b|\bwann (ist|habe ich) meine (naechste |nachste )?schicht\b|\bwann arbeite ich\b/.test(t)) return fragenAn() ? null : "meine_schicht";   // S1-FRAGEN (josan:zwilling_eins_1223) : cette règle ne regarde qu'à partir de DEMAIN ; clé AN, la question du catalogue (ma-f1) compte aussi celle de tout à l'heure
  return null;
}

const tag0 = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
const ZWEI = (n) => String(n).padStart(2, "0");
const TAGE = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const datumWort = (d) => `${TAGE[d.getDay()]} ${ZWEI(d.getDate())}.${ZWEI(d.getMonth() + 1)}.`;

/** Les Schichten de CETTE personne dans les semaines lues, datées, triées.
 *  `null` = plan non transmis (trois états : jamais un « rien » inventé). */
export function meineSchichten(wochen, person) {
  if (!Array.isArray(wochen)) return null;
  const name = String((person && person.name) || "").trim();
  const maId = String((person && person.maId) || "").trim();
  if (!name && !maId) return null;
  const out = [];
  for (const w of wochen) {
    if (!w || !revDate(w.monday)) continue;
    for (const e of weekEinsaetze(w)) {
      const meins = (maId && e.maId && e.maId === maId) || (!(maId && e.maId) && name && e.name === name);
      if (!meins) continue;
      const datum = dayDate(w.monday, e.tag);
      if (!datum) continue;
      out.push({ datum, baustelle: e.baustelle || "—", uhrzeit: e.uhrzeit || "", funktion: e.funktion || "" });
    }
  }
  return out.sort((a, b) => a.datum - b.datum);
}

const zeile = (s) => [datumWort(s.datum), s.uhrzeit, s.baustelle, s.funktion].filter(Boolean).join(" · ");

/**
 *  LA RÉPONSE, à la forme de `formulieren` (`{ sprache, art, gesten, saetze }`),
 *  pour que l'écran la range comme les autres.
 */
export function maAntwort(art, { wochen = null, person = null, jetzt = null, sprache = "de" } = {}) {
  const t = (x) => ttFor(sprache, x);
  const satz = (text, extra = {}) => ({ schluessel: text, werte: null, text, quelle: "plan", quelleText: t("Wochenplan"), grenze: false, ...extra });
  if (art === "vorlesen") return { sprache, art: "antwort", gesten: [], saetze: [satz(vorleseSatz({ weeks: wochen, name: person && person.name, maId: person && person.maId }, jetzt ? new Date(jetzt) : new Date()))] };
  const alle = meineSchichten(wochen, person);
  if (alle === null) {
    return { sprache, art: "antwort", gesten: [], saetze: [satz(t("Der Wochenplan ist hier nicht gelesen: ich sage nichts über deine Schichten."), { grenze: true })] };
  }
  const heute = tag0(jetzt || new Date());
  if (art === "meine_schicht") {
    const morgen = heute.getTime() + 86400000;
    const n = alle.find((s) => tag0(s.datum).getTime() >= morgen);
    return { sprache, art: "antwort", gesten: [], saetze: n
      ? [satz(`${t("Deine nächste Schicht")}: ${zeile(n)}.`)]
      : [satz(t("In den gelesenen Wochen ist nach heute keine Schicht für dich geplant."))] };
  }
  const bis = heute.getTime() + 7 * 86400000;
  const woche = alle.filter((s) => { const x = tag0(s.datum).getTime(); return x >= heute.getTime() && x < bis; });
  if (!woche.length) return { sprache, art: "antwort", gesten: [], saetze: [satz(t("In den nächsten 7 Tagen ist keine Schicht für dich geplant."))] };
  return { sprache, art: "antwort", gesten: [], saetze: [
    satz(`${t("In den nächsten 7 Tagen")}: ${woche.length} ${t(woche.length === 1 ? "Schicht" : "Schichten")}.`),
    ...woche.map((s) => satz(zeile(s) + ".")),
  ] };
}

/** Le vers du jour, et le soir (dès 17 h) le mot du Feierabend. */
export function maVersHeute(jetzt = null) {
  const d = jetzt ? new Date(jetzt) : new Date();
  const vers = versFuerTag(d);
  return { text: vers.text, stelle: vers.stelle, feierabend: d.getHours() >= 17 ? feierabendWort(d) : null };
}
