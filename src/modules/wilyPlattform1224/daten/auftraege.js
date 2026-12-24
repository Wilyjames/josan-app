// ============================================================
//  24.12.2026 · DIE PLATTFORM « SMART + WILY » — « AUFTRÄGE » : ce que l'app a lu, RANGÉ pour l'écran (lot 4 ; référence fein-auftraege). PUR.
//   · `auftraegeSicht` : les lignes de la porte `assistent/wilyAuftraege.js` et les préparations des Daueraufträge — d'abord ce qui attend un « Ja »,
//     puis « Heute », puis ce qui est plus ancien. Le livre n'est pas lu : `gelesen: false`, à dire ; jamais « aucun » ;
//   · les mots d'état sont ceux de la porte (`standText`) ; trois cas qu'elle ne sépare pas gardent les mots de la liste d'hier (AuftraegeListe.jsx) :
//     un ordre en train de courir (« Läuft »), sans réponse du serveur (« Nicht bestätigt »), resté sur l'appareil (« Wartet auf Netz ») ;
//   · `dauerZeilen`, `wachenZeilen`, `fragenZeilen` : la colonne de droite (les ordres permanents, les rappels, mes questions à un autre service).
//  Rien n'est jugé ni écrit ici, aucun nombre n'est à nous.
// ============================================================
import { tt } from "../../../i18n.js";
import { ANTWORT_FEHLT, WARTET_AUF_NETZ } from "../../../lib/assistent/antwortFehlt.js";
import { DAUER_STAND } from "../../../lib/assistent/dauerauftraege.js";
import { rhythmusWorte } from "../../../lib/assistent/heute.js";
import { profilWort } from "../../../lib/assistent/staffelstab.js";
import { berlinTag, berlinTagPlus } from "../../../lib/dates.js";
import { WACHE_FAKT } from "../../assistent/handelnKonto.js";
import { uhrVon } from "./quellen.js";

const txt = (v) => (v == null ? "" : String(v)).replace(/\s+/g, " ").trim();
const punkte = (...t) => t.filter(Boolean).join(" · ");
const zeit = (iso) => { const ms = Date.parse(txt(iso)); return Number.isFinite(ms) ? ms : null; };
const kurzTag = (tag, heute) => { const [j, m, t] = tag.split("-"); return `${t}.${m}.${j === heute.slice(0, 4) ? "" : j}`; };
/** Le jour d'un instant, en un mot : « heute », « gestern », « morgen », « 21.12. » (jour de Berlin) ; illisible : "". */
function tagVon(iso, jetzt) {
  const ms = zeit(iso); if (ms === null) return "";
  const tag = berlinTag(new Date(ms)), heute = berlinTag(new Date(jetzt));
  return tag === heute ? tt("heute") : tag === berlinTagPlus(heute, -1) ? tt("gestern") : tag === berlinTagPlus(heute, 1) ? tt("morgen") : kurzTag(tag, heute);
}
/** « 16:20 Uhr » aujourd'hui, sinon « gestern, 16:20 Uhr », « 21.12., 16:20 Uhr ». `immer` : dit aussi « heute ». */
export function wannWort(iso, jetzt = Date.now(), immer = false) {
  const tag = tagVon(iso, jetzt); if (!tag) return "";
  const uhr = `${uhrVon(zeit(iso))} ${tt("Uhr")}`;
  return tag === tt("heute") && !immer ? uhr : `${tag}, ${uhr}`;
}

const SCHWEBT = (grund) => (grund.endsWith(ANTWORT_FEHLT.text) ? "Nicht bestätigt" : grund === WARTET_AUF_NETZ.text ? "Wartet auf Netz" : "");
const TON = Object.freeze({ offen: "gold", erledigt: "gut", gescheitert: "rot" });

/** Une ligne du livre : ce qu'on en lit, et les seuls gestes qu'elle permet encore. */
function zeile(a, { jetzt, laeuft }) {
  const stand = txt(a.stand), grund = txt(a.grund), titel = txt(a.titel), frage = txt(a.frage), lauf = stand === "offen" && laeuft(a.id) === true;
  const schwebt = stand === "gescheitert" ? SCHWEBT(grund) : "", gesagt = frage && frage !== titel ? `„${frage}“` : "";
  return {
    id: a.id, titel, stand: lauf ? "laeuft" : stand, zeit: zeit(a.zeit), roh: a,
    unter: punkte(stand === "gescheitert" && grund ? tt(grund) : gesagt, wannWort(a.zeit, jetzt)),
    standText: tt(lauf ? "Läuft" : schwebt || txt(a.standText) || stand), ton: lauf || schwebt ? "still" : TON[stand] || "still",
    // la phrase revient avec SON brouillon : le « Ja » le ferme, aucun second (startFrage.entwurfId)
    ansehen: stand === "offen" && !lauf && frage ? { satz: frage, entwurfId: a.id } : null, verwerfen: stand === "offen" && !lauf,
    zurueck: Array.isArray(a.zurueck) ? a.zurueck.map(txt).filter(Boolean) : [],
    nochmal: stand === "gescheitert" && !schwebt && frage ? frage : "",   // peut-être fait, ou encore en route : on ne propose pas de le refaire
  };
}
/** Ce qu'un Dauerauftrag a préparé et qui attend un « Ja ». */
const vorbereitet = (v, jetzt) => ({
  id: `${txt(v.dauerauftragId)}|${txt(v.faelligAm)}`, titel: txt(v.satz), stand: "offen", zeit: zeit(v.faelligAm), roh: v, vorbereitung: true, standText: tt("Wartet auf dein Ja"), ton: "gold",
  unter: punkte(tt("Dauerauftrag"), `${tt("fällig seit")} ${wannWort(v.faelligAm, jetzt, true)}`, v.verpasst > 0 ? `${v.verpasst} ${tt("verpasst")}` : ""), ansehen: null, verwerfen: true, zurueck: [], nochmal: "",
});
const neueste = (a, b) => (b.zeit || 0) - (a.zeit || 0);

/**
 *  @param zeilen          ce que `wilyAuftraege({ person })` a rendu (`null` : pas lu)
 *  @param vorbereitungen  `josan_dauer_lage().vorbereitungen` ; `undefined` (donc sans valeur par défaut) : encore en lecture ; `null` : pas lu, ou pas de compte
 *  @param laeuft          (id) => vrai si cet ordre court en ce moment
 */
export function auftraegeSicht({ zeilen = null, vorbereitungen, jetzt = Date.now(), laeuft = () => false } = {}) {
  if (!Array.isArray(zeilen)) return { gelesen: false, laedt: false, satz: `${tt("Nicht gelesen")}: ${tt("Aufträge")}`, wartend: [], heute: [], frueher: [] };
  const alle = zeilen.filter((a) => a && txt(a.id)).map((a) => zeile(a, { jetzt, laeuft })), laedt = vorbereitungen === undefined, tag = berlinTag(new Date(jetzt));
  const wartend = [...alle.filter((z) => z.stand === "offen"), ...(Array.isArray(vorbereitungen) ? vorbereitungen : []).filter((v) => v && txt(v.stand) === "wartet_auf_ja").map((v) => vorbereitet(v, jetzt))].sort(neueste);
  const rest = alle.filter((z) => z.stand !== "offen").sort(neueste), istHeute = (z) => z.zeit !== null && berlinTag(new Date(z.zeit)) === tag, n = wartend.length;
  return {
    gelesen: true, laedt, wartend, heute: rest.filter(istHeute), frueher: rest.filter((z) => !istHeute(z)),
    // tant que les préparations se lisent, aucun nombre : il pourrait grandir
    satz: laedt ? tt("Deine Aufträge") : n === 1 ? tt("Ein Auftrag wartet auf dein Ja.") : n ? `${n} ${tt("Aufträge warten auf dein Ja.")}` : tt(alle.length ? "Nichts wartet auf dein Ja." : "Noch nichts aufgetragen."),
  };
}

/** « jeden Freitag, 15:00 Uhr », « täglich, 08:00 Uhr » ; un rythme illisible se dit. */
export function rhythmusSatz(r) {
  const w = rhythmusWorte(r); if (!w) return tt("nicht gelesen");
  return `${w.tag === "Täglich" ? tt("täglich") : `${tt("jeden")} ${tt(w.tag)}`}${w.uhrzeit ? `, ${w.uhrzeit} ${tt("Uhr")}` : ""}`;
}
/** Les ordres permanents qui courent ou sont en pause (`beendet` : plus là). */
export const dauerZeilen = (auftraege) => (Array.isArray(auftraege) ? auftraege : []).filter((a) => a && txt(a.id) && txt(a.stand) !== DAUER_STAND.BEENDET)
  .map((a) => ({ id: a.id, titel: txt(a.satz), an: txt(a.stand) === DAUER_STAND.AKTIV, unter: punkte(rhythmusSatz(a.rhythmus), txt(a.stand) === DAUER_STAND.AKTIV ? "" : tt("pausiert")), roh: a }));
/** Les rappels et ce que Wily surveille (« Sag mir, wenn … »). */
export const wachenZeilen = (wachen, jetzt = Date.now()) => (Array.isArray(wachen) ? wachen : []).filter((w) => w && txt(w.id)).map((w) => ({ id: w.id, titel: txt(w.satz), roh: w,
  unter: w.art === "zeit" ? wannWort(w.faelligAm, jetzt, true) : WACHE_FAKT[w.art] ? tt(WACHE_FAKT[w.art].wort) : punkte(tt("Leistungsnachweis"), txt(w.baustelle) || tt("jede Baustelle"), w.kw ? `KW ${w.kw}` : "") }));

const AUSGANG = Object.freeze({ antwort: "beantwortet", erledigt: "erledigt", abgelehnt: "abgelehnt", zurueckgezogen: "von dir zurückgezogen" });
/** Mes questions à un autre service (`josan_relais_lage().meine`) : `offen` attend une réponse ; sinon la réponse, qui l'a donnée, et quand. */
export const fragenZeilen = (meine, jetzt = Date.now()) => (Array.isArray(meine) ? meine : []).filter((x) => x && txt(x.id)).map((x) => {
  const wer = x.an_profil === "mitarbeiter" ? tt("Mitarbeiter") : tt(profilWort(x.an_profil)), offen = !x.beantwortet_am, seit = tagVon(x.angelegt_am, jetzt);
  return { id: x.id, titel: txt(x.frage), offen, roh: x, antwort: offen ? "" : txt(x.antwort),
    unter: offen ? punkte(`${tt("wartet auf Antwort")}: ${wer}`, seit ? `${tt("seit")} ${seit}` : "")
      : punkte(tt(AUSGANG[x.ausgang] || "beantwortet"), x.ausgang === "zurueckgezogen" ? "" : txt(x.beantwortet_name) || wer, wannWort(x.beantwortet_am, jetzt, true)) };
});
