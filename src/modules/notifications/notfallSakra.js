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
import { maByName } from "../../lib/lohn.js";
import { berlinTag, berlinTagPlus, montagVonWeekTag } from "../../lib/dates.js";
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

/** Der Sakra der Schicht, in der `wer` an Tag `tag` steht — `{ id, name }`
 *  oder `null`.
 *
 *  `null` heißt hier immer dasselbe: es gibt niemanden zu rufen. Kein Einsatz
 *  an diesem Tag, kein Sakra im Kasten, keine Id zur Adresse — oder der
 *  Melder IST der Sakra. Niemand bekommt seinen eigenen Notruf. */
export function sakraFuerMeldung({ week = null, tag = null, wer = null, sd = null } = {}) {
  const d = Number(tag);
  if (!week || !wer || !Number.isInteger(d) || d < 0 || d > 6) return null;
  const eins = weekEinsaetze(week);
  const meine = eins.filter((e) => e.tag === d && istEr(e, wer));
  for (const e of meine) {
    const sak = sakraOf(week, e.block, d, sd, eins);
    if (!sak || !clean(sak.name)) continue;
    // Seine Zelle in DIESEM Kasten trägt die Id (W1) ; die Stammdaten sind
    // der Rückweg für eine Woche, die vor W1 geschrieben wurde.
    const zeile = eins.find((x) => x.block === e.block && x.tag === d && gleicherName(x.name, sak.name));
    const id = clean(zeile && zeile.maId) || clean((maByName(sd, sak.name) || {}).id);
    if (!id) continue;
    if (istEr({ maId: id, name: sak.name }, wer)) continue;
    return { id, name: sak.name };
  }
  return null;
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
export async function notfallSakraFinden({ jetzt = new Date(), akteur, tore = null } = {}) {
  const wer = akteur === undefined ? verlaufAkteur() : akteur;
  if (!wer || (!clean(wer.maId) && !clean(wer.name))) return null;
  const t = tore || echteTore;
  try {
    const heute = berlinTag(jetzt);
    if (!heute) return null;
    // Erst den Wochen-Tag von heute aus dem Verzeichnis suchen, dann EINE
    // Woche lesen: der Notfall wartet nicht auf einen Rundgang durch alle.
    const tag = ((await t.listWeeks()) || []).find((x) => {
      const mo = berlinTag(montagVonWeekTag(x));
      return mo && heute >= mo && heute <= berlinTagPlus(mo, 6);
    });
    if (!tag) return null;
    const week = await t.readWeek(tag);
    const d = tagInWoche(week, jetzt);
    if (d == null) return null;
    // Les Stammdaten ne sont qu'un recours (semaine d'avant W1, téléphone) :
    // la cellule W1 porte déjà l'id du Sakra. Une lecture qui échoue ne doit
    // donc pas effacer un Sakra que le plan connaît.
    let sd = null;
    try { sd = await t.sdLesen(); } catch (e) { console.warn("[ma] Notfall-Sakra Stammdaten", e); }
    return sakraFuerMeldung({ week, tag: d, wer, sd });
  } catch (e) {
    console.warn("[ma] Notfall-Sakra", e);
    return null;
  }
}
