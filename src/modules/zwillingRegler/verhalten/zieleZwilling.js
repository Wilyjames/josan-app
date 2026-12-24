// ============================================================
//  Z1 · F5b tour 2 (13.12.2026) — LEITUNG · ZIELE « Jedes Ziel mit seinem Ist, gemessen, nie erfasst » (concept ch. 6).
//  Clé zwilling:modul_verhalten_1213. Logique PURE, aucune lecture, aucune écriture.
//
//  Un Ziel de la Koordination (Tag / Woche, adressé à une Abteilung) porte un statut ERFASST : « erreicht » est un
//  clic. Son IST GEMESSEN est rattaché à la Kennzahl que l'app mesure déjà pour cette Abteilung — ses Aufgaben (la
//  même liste et les mêmes règles que TeamleiterBereich / gfAbteilungSteuerung : massgeblicheFrist, istUeberfaellig) —
//  et compté comme le Regler du Zwilling compte un objectif (« der Anteil der Schritte, die in ihrer Frist erledigt
//  wurden ») : parmi les Aufgaben de l'Abteilung dont la Frist tombe dans la période du Ziel, celles erledigt avant leur
//  Frist (erledigtAm), en retard, encore ouvertes et déjà überfällig.
//   · ROT    : erfasst « erreicht », mais la mesure le dément (Aufgaben de la période überfällig ou erledigt en retard) ;
//   · ORANGE : période finie sans verdict, ou mesure qui manque sa Frist (überfällig) ;
//   · OK     : toutes les Aufgaben de la période erledigt dans leur Frist ;
//   · INFO   : période en cours, rien d'überfällig — ou « nicht gemessen » : Ziel sans Abteilung (adressé à des
//     Mitarbeiter), aucune Aufgabe de l'Abteilung avec Frist dans la période, liste non lue. Jamais un Ist inventé.
//  Aucun nom de Mitarbeiter n'est repris (un Ziel adressé à une personne se dit « Mitarbeiter-Ziel »).
//
//  COORDINATION MESURE (z1/mesure-1213 @ c6c82792fd, lu sans fusion) : MESURE mesure les objectifs de PROFIL du ch. 11
//  (messung/ziele.js : messungZiel, messungFaelle, sur zwilling_messung_lesen + leitstand/ziele.js profilZieleVoll ctx.messung),
//  PAS un Ist par Ziel de la Koordination. Repris ici : QUELLEN_MESSEN.ziele (leitstand/ziele.js, identique des deux côtés)
//  = « période finie sans verdict », la même règle que l'objectif teamleiter:ziele_zu. Gardé : zielIst (Aufgaben de
//  l'Abteilung dans la Frist) — À REMPLACER si MESURE publie un jour un Ist par Ziel de la Koordination : remplacer
//  `zielIst` de ce fichier par cette fonction ; aucune requête SQL de MESURE n'est dupliquée ici.
// ============================================================
import { massgeblicheFrist, istUeberfaellig, fristVorbei, periodenKey, ZIEL_AN_ALLE } from "../../koordination/logic.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { QUELLEN_MESSEN } from "../leitstand/ziele.js";   // la mesure du Regler « teamleiter:ziele_zu », identique sur z1/mesure-1213 (c6c82792fd)

const FERTIG = new Set(["erledigt", "geprueft"]);
const OFFEN = new Set(["offen", "zugewiesen", "in_arbeit", "blockiert", "unzureichend"]);
const URTEIL = new Set(["erreicht", "verfehlt"]);
const FENSTER_TAGE = 28;
const txt = (v) => (v == null ? "" : String(v)).trim();
const tagPlus = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const kurz = (iso) => (iso ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.` : "");
const pzt = (a, b) => (b ? Math.round((a / b) * 100) : 0);

/** Le jour (Berlin, ISO) d'une date. */
const tagVon = (x) => { const k = periodenKey(x, "tag"); return k || ""; };

/** Fin (ISO, inclus) de la période d'un Ziel. */
export function periodeEnde(z) {
  const t = tagVon(z && z.datum);
  if (!t) return "";
  if (z.periode !== "woche") return t;
  const d = new Date(`${t}T12:00:00Z`);
  return tagPlus(t, 6 - ((d.getUTCDay() + 6) % 7));
}

/** L'Ist mesuré d'UN Ziel. → { gemessen:false, grund } | { gemessen:true, alle, inFrist, spaet, ueber, laeuft, anteil } */
export function zielIst(z, todos, jetzt = new Date()) {
  const rolle = txt(z && z.rolle);
  if (!rolle || rolle === ZIEL_AN_ALLE) return { gemessen: false, grund: txt(z && z.an) ? "Mitarbeiter-Ziel: in der App gibt es dafür keine Kennzahl" : "Keine Abteilung: nichts, woran das Ist gemessen werden kann" };
  const key = periodenKey(z.datum, z.periode === "woche" ? "woche" : "tag");
  if (!key) return { gemessen: false, grund: "Ziel ohne Datum" };
  const l = (Array.isArray(todos) ? todos : []).filter((t) => t && t.besitzerRolle === rolle && !t.deletedAt && (FERTIG.has(t.status) || OFFEN.has(t.status)) && massgeblicheFrist(t)
    && periodenKey(massgeblicheFrist(t), z.periode === "woche" ? "woche" : "tag") === key);
  if (!l.length) return { gemessen: false, grund: "Keine Aufgabe der Abteilung mit Frist in diesem Zeitraum" };
  let inFrist = 0, spaet = 0, ueber = 0, laeuft = 0;
  for (const t of l) {
    if (FERTIG.has(t.status)) {
      const am = Date.parse(t.erledigtAm || "");
      if (Number.isFinite(am) && fristVorbei(massgeblicheFrist(t), new Date(am))) spaet++; else inFrist++;
    } else if (istUeberfaellig(t, jetzt)) ueber++;
    else laeuft++;
  }
  return { gemessen: true, alle: l.length, inFrist, spaet, ueber, laeuft, anteil: pzt(inFrist, l.length) };
}

/**
 * @param ziele    ko.ziele (TeamleiterBereich, déjà lus)
 * @param todos    ko.todos
 * @param gelesen  ko.gelesen : false → « nicht gemessen », jamais « 0 »
 * @param jetzt    Date
 */
export function zieleIstBefund({ ziele = [], todos = [], gelesen = true, jetzt = new Date() } = {}) {
  const heute = tagVon(jetzt.toISOString());
  const ab = tagPlus(heute, -FENSTER_TAGE);
  const sicht = (Array.isArray(ziele) ? ziele : []).filter((z) => z && !z.deletedAt && tagVon(z.datum) && (periodeEnde(z) >= ab || !URTEIL.has(z.status)));
  if (!sicht.length) return { titel: "Kein Ziel im Zeitraum", ruhig: true, ruhigText: "Kein Ziel der letzten vier Wochen", ruhigSub: "Sobald ein Ziel gesetzt ist, steht hier sein gemessenes Ist.", zahlen: [], zeilen: [] };
  if (!gelesen) return { titel: "Ist nicht gemessen", ruhig: true, ruhigText: "Ist der Ziele: nicht gemessen", ruhigSub: "Die Aufgaben der Abteilungen sind gerade nicht gelesen — kein Ist wird angenommen.", zahlen: [], zeilen: [] };
  const ohneUrteil = new Set(((QUELLEN_MESSEN.ziele(sicht, { heute }) || {}).faelle || []).map((f) => f.id));
  const zeilen = [];
  let widerspruch = 0, nicht = 0, gemessen = 0;
  for (const z of sicht) {
    const ist = zielIst(z, todos, jetzt);
    const ende = periodeEnde(z);
    const unbewertet = ohneUrteil.has(`ziel:${z.id}`);
    const erfasst = txt(z.status) || "offen";
    const abt = DROLE_LABEL[z.rolle] || txt(z.rolle) || (txt(z.an) ? "Mitarbeiter-Ziel" : "—");
    const zeitraum = z.periode === "woche" ? `Woche ${kurz(ende && tagPlus(ende, -6))}–${kurz(ende)}` : `Tag ${kurz(tagVon(z.datum))}`;
    const titel = txt(z.titel).length > 70 ? `${txt(z.titel).slice(0, 69)}…` : txt(z.titel) || "Ziel";
    if (!ist.gemessen) {
      nicht++;
      zeilen.push({ key: `n|${z.id}`, tag: "—", klein: "keine Kennzahl", wer: titel, was: `${abt} · ${zeitraum}`, grund: ist.grund, warum: [`Erfasst: ${erfasst}. Ohne Kennzahl bleibt das Ziel ungemessen — der Haken ersetzt keine Messung.`], ton: "info" });
      continue;
    }
    gemessen++;
    const daneben = ist.ueber + ist.spaet;
    const rot = erfasst === "erreicht" && daneben > 0;
    if (rot) widerspruch++;
    const ton = rot ? "rot" : (ist.ueber > 0 || (unbewertet)) ? "orange" : (ist.inFrist === ist.alle ? "ok" : "info");
    const grund = rot ? `Erfasst „erreicht“ — gemessen ${daneben} von ${ist.alle} Aufgaben nicht in der Frist`
      : ist.ueber ? `${ist.ueber} ${ist.ueber === 1 ? "Aufgabe" : "Aufgaben"} überfällig — erfasst: ${erfasst}`
        : unbewertet ? `Zeitraum vorbei, noch ohne Urteil — gemessen ${ist.anteil}\u00a0% in der Frist`
          : ist.inFrist === ist.alle ? `Gemessen: alle ${ist.alle} Aufgaben in der Frist erledigt — erfasst: ${erfasst}`
            : `Läuft: ${ist.laeuft} offen in der Frist — erfasst: ${erfasst}`;
    zeilen.push({ key: `g|${z.id}`, tag: `${ist.inFrist}/${ist.alle}`, klein: "in der Frist", wer: titel, was: `${abt} · ${zeitraum}`, grund,
      warum: [`${ist.inFrist} in der Frist erledigt, ${ist.spaet} verspätet, ${ist.ueber} überfällig, ${ist.laeuft} noch offen — von ${ist.alle} Aufgaben der Abteilung mit Frist in diesem Zeitraum.`, "Gemessen aus den Aufgaben (Frist und Erledigt-Zeitpunkt), nie aus dem Haken des Ziels."], ton });
  }
  const rang = { rot: 0, orange: 1, info: 2, ok: 3 };
  zeilen.sort((a, b) => (rang[a.ton] - rang[b.ton]) || (a.klein === "keine Kennzahl") - (b.klein === "keine Kennzahl"));
  return {
    titel: widerspruch ? `${widerspruch} ${widerspruch === 1 ? "Ziel" : "Ziele"} „erreicht“ erfasst, aber nicht so gemessen` : `${gemessen} von ${sicht.length} Zielen mit gemessenem Ist`,
    sub: "Das Ist jedes Ziels kommt aus den Aufgaben seiner Abteilung im Zeitraum (in der Frist erledigt / alle) — gemessen, nie erfasst. Ohne Aufgaben mit Frist gibt es keine Kennzahl; der Grund steht am Ziel.",
    ruhig: false,
    zahlen: [
      { n: gemessen, text: "Ist gemessen", ton: gemessen ? "info" : "ok" },
      { n: widerspruch, text: "Widerspruch", ton: widerspruch ? "rot" : "ok" },
      { n: nicht, text: "ohne Kennzahl", ton: nicht ? "orange" : "ok" },
    ],
    zeilen,
    listeLabel: "Ziele mit ihrem Ist",
    aktion: null,
  };
}
