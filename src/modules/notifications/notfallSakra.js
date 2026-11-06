// ============================================================
//  30.10.2026 · QCM LOS-N2 · Q-140 (N1) — DER SAKRA ERFÄHRT DEN NOTFALL.
//
//  DER ENTSCHEID DES INHABERS, Wortlaut: « Urgence sur chantier : prévenir
//  aussi le Sakra » → « a) Oui, lot séparé ».
//
//  DER BEFUND. Die Notfall-Glocke von W1-g (`maMeldung.js`) erreicht die
//  Profile, die den Einsatzplan schreiben. Sie planen um — aber sie sind
//  nicht auf der Baustelle. Der Sakra ist der Chef DIESER Schicht und der
//  einzige, der in Minuten dort sein kann; er stand bisher in keiner
//  Empfängerliste.
//
//  WER DER SAKRA IST, SAGT DAS HAUS AN GENAU EINER STELLE: `woche.js#sakraOf`
//  (dieselbe Autorität wie „⭐ Sakra“ am Schirm, wie `planNachricht` und wie
//  `maRecht`). Dieses Modul liest sie, es urteilt NICHT selbst über
//  Funktionsnummern — eine zweite Lesart wäre eine Kopie, die eines Tages
//  abweicht und dabei grün bleibt.
//
//  WARUM EIN EIGENES MODUL UND KEINE ÄNDERUNG AM SCHIRM. Die Regel soll ohne
//  Schirm prüfbar sein: das Haus hat weder jsdom noch testing-library, und
//  der Notfall-Knopf lebt in `legacy/App.jsx`, das in diesem Los unberührt
//  bleibt. Die Türen (Plan, Stammdaten, Sitzung) sind darum Parameter —
//  die Bank spielt die Regel, nicht eine Abschrift davon.
//
//  BEST EFFORT, IMMER. Ein Notfall darf an einer Plan-Lesung nicht scheitern:
//  jede Tür, die wirft, endet hier in `null`. Dann geht die Glocke eben nur
//  an die Einsatzleitung — so wie vorher.
// ============================================================
import { sakraOf, weekEinsaetze } from "../../lib/woche.js";
import { berlinTag, berlinTagPlus, berlinTeile, montagVonWeekTag } from "../../lib/dates.js";
import { mitFrist, SAKRA_FRIST_MS } from "./maMeldung.js";
import { clean, gleicherName } from "../../lib/format.js";
import { verlaufAkteur } from "../../lib/verlauf.js";

/** Ist `e` die Zeile von `wer`? Id zuerst (W1: die Zelle trägt sie), sonst
 *  der Name — eine alte Woche kennt keine Id, und der Melder bliebe sonst
 *  seiner eigenen Schicht fremd. */
const istEr = (e, wer) => !!e && !!wer
  && ((clean(wer.maId) && clean(e.maId) === clean(wer.maId))
    || (clean(wer.name) && gleicherName(e.name, wer.name)));

/** Der Tag-Index (0–6) von `jetzt` in dieser Woche, oder `null`. Gerechnet
 *  wird in BERLINER TAGEN, nicht in Millisekunden — dieselbe Lehre wie
 *  `weekIndexForDate` (woche.js): zwischen Mitternacht und der Stunde der
 *  Zeitzone fiel der Vergleich sonst auf den Vortag. */
export function tagInWoche(week, jetzt = new Date()) {
  const heute = berlinTag(jetzt);
  const montag = berlinTag(week && week.monday);
  if (!heute || !montag) return null;
  for (let d = 0; d < 7; d += 1) if (berlinTagPlus(montag, d) === heute) return d;
  return null;
}

// ============================================================
//  06.11.2026 · LAUF 4, lot notfall-sakra (tour 2).
//   · ZWEI SCHICHTEN AM SELBEN TAG : es zählt die, die zur Stunde der
//     Meldung LÄUFT ; läuft keine, die nächstgelegene. (Vorher: der erste
//     Kasten, ohne auf die Uhr zu sehen — der Sakra der Frühschicht bekam den
//     Notruf der Spätschicht.)
//   · HOMONYME : der Rückweg über den Namen (Woche ohne Id) ruft nur, wenn
//     der Name GENAU EINE aktive Fiche trifft. Zwei Treffer → niemand wird
//     über diesen Weg gerufen, das Ergebnis sagt `mehrdeutig`, und die
//     Einsatzleitung liest « Sakra nicht eindeutig » (maMeldung.js).
//   · DIE STAMMDATEN NUR, WENN NÖTIG : trägt die Zelle die Id (W1), wird
//     nichts gelesen ; sonst mit Frist (`STAMMDATEN_FRIST_MS`).
// ============================================================
export const STAMMDATEN_FRIST_MS = 3000;
/** Tour 4 (m2) : chaque lecture de semaine a son délai court. Une semaine qui
 *  ne répond pas ne mange pas les 8 s de la recherche entière. */
export const WOCHE_FRIST_MS = 3000;
/** Le lundi, la nuit du dimanche n'est cherchée qu'AVANT midi (minute 720,
 *  exclue) : une Nachtschicht est finie à midi. */
export const VORWOCHE_BIS_MINUTE = 720;
/** Tour 5 (m-b) : le BUDGET de la recherche entière, une échéance unique.
 *  Chaque lecture (annuaire, semaine, Vorwoche, Stammdaten) reçoit
 *  min(son délai, le temps restant) : la somme ne dépasse jamais le budget,
 *  qui reste sous le délai global de `maMeldungSenden` (marge 500 ms) — la
 *  recherche rend sa réponse au lieu d'être coupée. */
export const SUCH_BUDGET_MS = SAKRA_FRIST_MS - 500;

/** Le jour de semaine (0 = lundi … 6 = dimanche) d'un jour berlinois nu. */
function wochentag(tagX) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(tagX || ""));
  if (!m) return null;
  return (new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])).getUTCDay() + 6) % 7;
}

const minuten = (hhmm) => {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(hhmm || ""));
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
};

/** Wie weit (Minuten) liegt `jetztMin` von der Schicht `e` (`von`/`bis`)?
 *  0 = sie läuft. Eine Nachtschicht (bis <= von) endet am Folgetag. Ohne
 *  Uhrzeit: unbekannt, also hinter jeder bekannten. */
export function abstandZurSchicht(e, jetztMin) {
  const von = minuten(e && e.von);
  const bis0 = minuten(e && e.bis);
  if (von == null || bis0 == null || jetztMin == null) return Number.MAX_SAFE_INTEGER;
  const bis = bis0 <= von ? bis0 + 1440 : bis0;
  // Tour 4 : une seule expression, bornes INCLUSES (06:00 pile pour une
  // nuit 22:00-06:00 rend 0). Le test « <= » à la borne était un mutant
  // équivalent (hors borne, la distance y vaut aussi 0) ; il n'y a plus de
  // comparaison à muter, et le banc « 06:00 pile » tient la borne.
  return Math.max(0, von - jetztMin, jetztMin - bis);
}

/** Die Minute des Tages in Berlin, oder `null`. */
function berlinMinute(jetzt) {
  const t = jetzt ? berlinTeile(jetzt) : null;
  return t ? t.stunde * 60 + t.minute : null;
}

/** Die Auflösung. `sd === undefined` heißt « noch nicht gelesen » : braucht
 *  der Weg den Namen, rend sie `{ braucheSd: true }`.
 *
 *  `vortag` (`{ week, tag }`, tour 3) : der Kalendertag davor. Eine
 *  Nachtschicht, die GESTERN begonnen hat und JETZT noch läuft (22:00-06:00,
 *  Meldung um 02:00), ist die laufende Schicht — nicht die Nacht von heute
 *  Abend. Vom Vortag zählt nur eine Schicht, die gerade läuft. */
function aufloesen({ week, tag, wer, sd, jetzt, vortag = null }) {
  const d = Number(tag);
  // Tour 4 (m1) : `week` peut manquer (semaine en cours absente de
  // l'annuaire) — la nuit de la veille compte alors seule.
  if (!wer || !Number.isInteger(d) || d < 0 || d > 6) return null;
  if (!week && !vortag) return null;
  const jm = berlinMinute(jetzt);
  const kandidaten = [];
  const sammeln = (w, t, laeuftNurNachts) => {
    if (!w || !Number.isInteger(t) || t < 0 || t > 6) return;
    const eins = weekEinsaetze(w);
    for (const e of eins) {
      if (e.tag !== t || !istEr(e, wer)) continue;
      // Vom Vortag aus gesehen ist « jetzt » 24 h später.
      const abst = laeuftNurNachts ? abstandZurSchicht(e, jm == null ? null : jm + 1440) : abstandZurSchicht(e, jm);
      if (laeuftNurNachts && abst !== 0) continue;
      kandidaten.push({ week: w, eins, e, d: t, abst });
    }
  };
  // L'ORDRE COMPTE, et il est voulu : d'abord les Schichten du jour, puis la
  // nuit de la veille. À égalité — la nuit 22:00-06:00 qui finit à 06:00 pile
  // et la Schicht du jour qui commence à 06:00, toutes deux « en cours » —
  // c'est le Sakra du JOUR qui gagne : la relève a eu lieu, c'est lui qui est
  // sur place à partir de cette minute.
  sammeln(week, d, false);
  if (vortag) sammeln(vortag.week, Number(vortag.tag), true);
  if (!kandidaten.length) return null;
  const best = Math.min(...kandidaten.map((k) => k.abst));
  for (const { week: w, eins, e, d: t } of kandidaten.filter((k) => k.abst === best)) {
    const sak = sakraOf(w, e.block, t, null, eins);
    if (!sak || !clean(sak.name)) continue;
    // Seine Zelle in DIESEM Kasten trägt die Id (W1) ; die Stammdaten sind
    // der Rückweg für eine Woche, die vor W1 geschrieben wurde.
    const zeile = eins.find((x) => x.block === e.block && x.tag === t && gleicherName(x.name, sak.name));
    let id = clean(zeile && zeile.maId);
    if (!id) {
      if (istEr({ maId: "", name: sak.name }, wer)) continue;
      if (sd === undefined) return { braucheSd: true };
      const ids = [...new Set(((sd && sd.mitarbeiter) || [])
        .filter((m) => m && m.aktiv !== false && gleicherName(m.name, sak.name))
        .map((m) => clean(m.id)).filter(Boolean))];
      if (ids.length > 1) return { name: sak.name, mehrdeutig: true };
      id = ids[0] || "";
    }
    if (!id) continue;
    if (istEr({ maId: id, name: sak.name }, wer)) continue;
    return { id, name: sak.name };
  }
  return null;
}

/** Der Sakra der Schicht, in der `wer` an Tag `tag` steht — `{ id, name }`,
 *  `{ name, mehrdeutig: true }` (zwei aktive Fiches dieses Namens, Woche ohne
 *  Id) oder `null`.
 *
 *  `null` heißt hier immer dasselbe: es gibt niemanden zu rufen. Kein Einsatz
 *  an diesem Tag, kein Sakra im Kasten, keine Id zur Adresse — oder der
 *  Melder IST der Sakra. Niemand bekommt seinen eigenen Notruf. */
export function sakraFuerMeldung({ week = null, tag = null, wer = null, sd = null, jetzt = null, vortag = null } = {}) {
  return aufloesen({ week, tag, wer, sd: sd === undefined ? null : sd, jetzt, vortag });
}

/** Die echten Türen: Plan und Stammdaten, beide erst beim ersten Notfall
 *  geladen. Der Notfall-Knopf soll nicht den ganzen Plan-Zweig in sein
 *  Bündel ziehen, und ein Ringschluss über die Glocke entsteht so auch nicht. */
const echteTore = {
  async listWeeks() {
    const { planungRepository } = await import("../../data/repositories/planung.js");
    return (await planungRepository.listWeeks()) || [];
  },
  async readWeek(tag) {
    const { planungRepository } = await import("../../data/repositories/planung.js");
    return await planungRepository.readWeek(tag, { basis: false });
  },
  // 06.11.2026 (lot notfall-sakra) : la lecture DÉDIÉE, colonnes accordées
  // seulement. `stammdatenSatzLesen` demandait pin/geburtstag/personalnr…,
  // refusés à `authenticated` (42501) : le Sakra manquait à chaque Notfall.
  async sdLesen() {
    const { notfallMitarbeiterLesen } = await import("../../data/repositories/stammdatenTabellen.js");
    return await notfallMitarbeiterLesen();
  },
};

/** Der Sakra, der JETZT mit dem Melder auf der Baustelle ist — oder `null`.
 *
 *  Ohne Sitzung wird keine Tür angefasst: ohne Akteur gibt es keinen Melder,
 *  also auch keine Schicht, in der man suchen könnte. */
export async function notfallSakraFinden({ jetzt = new Date(), akteur, tore = null, sdFrist = STAMMDATEN_FRIST_MS, wocheFrist = WOCHE_FRIST_MS, budget = SUCH_BUDGET_MS } = {}) {
  const wer = akteur === undefined ? verlaufAkteur() : akteur;
  if (!wer || (!clean(wer.maId) && !clean(wer.name))) return null;
  const t = tore || echteTore;
  const ende = Date.now() + budget;
  const frist = (p, max, was) => mitFrist(p, Math.max(0, Math.min(max, ende - Date.now())), was);
  try {
    const heute = berlinTag(jetzt);
    if (!heute) return null;
    // Erst den Wochen-Tag von heute aus dem Verzeichnis suchen, dann EINE
    // Woche lesen: der Notfall wartet nicht auf einen Rundgang durch alle.
    const verzeichnis = (await frist(t.listWeeks(), wocheFrist, "Notfall-Verzeichnis")) || [];
    const wocheVon = (tagX) => verzeichnis.find((x) => {
      const mo = berlinTag(montagVonWeekTag(x));
      return mo && tagX >= mo && tagX <= berlinTagPlus(mo, 6);
    });
    const lies = (tagX) => frist(t.readWeek(tagX), wocheFrist, "Notfall-Woche");
    // Tour 4 (m1, m2) : la semaine en cours peut manquer — on ne sort plus :
    // la nuit de la veille peut encore être en cours. Chaque lecture a son délai.
    const tag = wocheVon(heute);
    let week = null;
    let d = wochentag(heute);
    if (tag) {
      try { week = await lies(tag); }
      catch (e) { console.warn("[ma] Notfall-Sakra Woche", e); }
      if (week) { const dw = tagInWoche(week, jetzt); if (dw == null) week = null; else d = dw; }
    }
    if (d == null) return null;
    // Die Nacht von gestern. Am Montag liegt der Sonntag in der Vorwoche —
    // sie wird nur vor `VORWOCHE_BIS_MINUTE` gelesen, und ihr Fehlen (oder
    // ihr Schweigen) hält nichts auf.
    let vortag = null;
    if (d > 0) { if (week) vortag = { week, tag: d - 1 }; }
    else if ((berlinMinute(jetzt) ?? 1440) < VORWOCHE_BIS_MINUTE) {
      const vorTag = wocheVon(berlinTagPlus(heute, -1));
      if (vorTag) {
        try { const vw = await lies(vorTag); if (vw) vortag = { week: vw, tag: 6 }; }
        catch (e) { console.warn("[ma] Notfall-Sakra Vorwoche", e); }
      }
    }
    // Redondant avec la garde d'`aufloesen` (même condition), gardé exprès :
    // sans semaine ni veille, inutile d'aller plus loin.
    if (!week && !vortag) return null;
    const r = aufloesen({ week, tag: d, wer, sd: undefined, jetzt, vortag });
    if (!r || !r.braucheSd) return r;
    // Der Rückweg über den Namen : die Stammdaten, mit Frist. Scheitert die
    // Lesung (oder die Frist), endet es im `catch` unten : der Name bleibt
    // ohne Adresse, niemand wird geraten. (Kein innerer `try` : nur dieser
    // Weg liest die Stammdaten, ein Sakra aus der Zelle ist dann schon
    // zurückgegeben — Mutant M2 « Fiche vor der Zelle » hält das fest.)
    const sd = await frist(t.sdLesen(), sdFrist, "Notfall-Stammdaten");
    return aufloesen({ week, tag: d, wer, sd, jetzt, vortag });
  } catch (e) {
    console.warn("[ma] Notfall-Sakra", e);
    return null;
  }
}
