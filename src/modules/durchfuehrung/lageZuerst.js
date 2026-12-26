// ============================================================
//  A2-TERRAIN · 23.12.2026 — INFO-STANDARD (ordre du Chef) : CE QUI COMPTE D'ABORD À LA DURCHFÜHRUNG.
//
//  Clé `durchfuehrung:lage_zuerst_1223`, livrée AUS (fiche docs/schalter/durchfuehrung-lage-zuerst-1223.md).
//  Logique pure : l'écran apporte ce qu'il a déjà lu, rien n'est relu ici.
//  · UNE CAUSE = UNE LIGNE, et chaque Einsatz ouvert n'est que dans UNE cause : la somme des lignes « à constater »
//    est le nombre « Noch offen » de l'écran. `eintraege` est la liste exacte derrière le nombre.
//  · Une réponse que l'app n'a pas se dit ; rien n'est inventé.
//  Les suites pour la paie sont celles de la paie elle-même (JUMEAU-2 26.12) : depuis le 01.10.2026, une Schicht confirmée
//  sans constat NI Ist-Zeit freigegeben n'est PAS payée (lib/lohn.js, konstatOffen, D2) ; avant, comme prévue ; non confirmée, elle n'est pas payée ; Krank ET Schicht le même jour
//  se paient tous les deux (pruefassistent.js, « abwesend_mit_stunden »), sauf sous lohn:krank_tag_antwort_1224 : une seule fois.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js"; import { krankTagAn } from "../../lib/krankTagAntwort1224.js";
import { DAYS_S, isoDay } from "../../lib/dates.js"; import { KONSTAT_PFLICHT_AB, istEinsatz } from "../../lib/lohn.js";

export const LAGE_ZUERST_SCHALTER = "durchfuehrung:lage_zuerst_1223";
export function lageZuerstAn() { try { return schalterAn(LAGE_ZUERST_SCHALTER) === true; } catch { return false; } }

/** La paie retient-elle cette Schicht tant que personne ne l'a constatée ? La règle D2 (lib/lohn.js), dite aussi pour aujourd'hui. `rec` : son Ist-Zeit. */
export function wartetAufLohn(z, rec = null) { const t = z && z.datum ? isoDay(z.datum) : ""; return !!t && t >= KONSTAT_PFLICHT_AB && !istEinsatz(z, rec, t).ist; }
const BIS_FESTGESTELLT = "bis sie festgestellt oder die Ist-Zeit freigegeben ist";

export const zeilenId = (z) => `${z.name}|${z.schichtKey}`;
const ZWEI = (n) => String(n).padStart(2, "0");
const uhr = (x) => { const m = /^(\d{1,2})[:.](\d{2})/.exec(String(x || "").trim()); return m ? { h: +m[1], m: +m[2], text: `${ZWEI(+m[1])}:${m[2]}` } : null; };
const plusTage = (d, n) => { const x = new Date(d.getTime()); x.setDate(x.getDate() + n); return x; };

/** La fin de la Schicht (une nuit finit le lendemain) ; null sans date ou sans heure lisible. */
export function endeVon(z) {
  const b = uhr(z && z.bis), a = uhr(z && z.von);
  if (!b || !(z.datum instanceof Date) || Number.isNaN(z.datum.getTime())) return null;
  const d = plusTage(z.datum, a && b.h * 60 + b.m <= a.h * 60 + a.m ? 1 : 0);
  d.setHours(b.h, b.m, 0, 0);
  return d;
}
export const zeitText = (d) => (d ? `${DAYS_S[(d.getDay() + 6) % 7]} ${ZWEI(d.getDate())}.${ZWEI(d.getMonth() + 1)}., ${ZWEI(d.getHours())}:${ZWEI(d.getMinutes())} Uhr` : "");
export const stundenText = (min) => `${(Math.round(min / 6) / 10).toLocaleString("de-DE")} Std.`;
/** « Alba, Bruno und 3 weitere » : jamais une personne deux fois. */
export function namenText(zeilen, max = 2) {
  const n = [...new Set(zeilen.map((z) => z.name).filter(Boolean))];
  return n.length <= max + 1 ? n.join(", ").replace(/, ([^,]*)$/, " und $1") : `${n.slice(0, max).join(", ")} und ${n.length - max} weitere`;
}
const ortText = (zeilen) => { const o = [...new Set(zeilen.map((z) => z.baustelle).filter(Boolean))]; return o.length === 1 ? o[0] : `${o.length} Baustellen`; };
/** Une ligne de la liste derrière le nombre : « Alba Testmann · Musterstadt Gbf · Mo 21.12., 07:00–15:00 Uhr ». */
export const postenText = (z) => [z.name || "ohne Namen", z.baustelle, z.datum instanceof Date ? `${DAYS_S[(z.datum.getDay() + 6) % 7]} ${ZWEI(z.datum.getDate())}.${ZWEI(z.datum.getMonth() + 1)}.${z.von && z.bis ? `, ${z.von}–${z.bis} Uhr` : ""}` : ""].filter(Boolean).join(" · ");
/** Une cause → un Punkt de la ligne commune (gemeinsam/info). `darf` faux : la cause se lit, sans bouton. */
export const alsPunkt = (f, { darf = true } = {}) => ({ id: f.id, gruppe: f.gruppe, was: f.was, wen: f.wen, seit: f.seit, bis: f.bis, warum: f.warum, folge: f.folge, woher: f.woher, anzahl: f.anzahl, einheit: f.einheit,
  ...(f.minuten ? { stunden: f.minuten / 60 } : {}), tun: { text: f.tun.text, dran: f.tun.dran, ziel: darf ? { fall: f } : null },
  eintraege: (f.posten || []).map((p) => ({ id: p.id, text: p.text, ziel: p.id && f.eintraege.includes(p.id) ? { fall: f, einer: p.id } : null })) });
const einsaetze = (n) => `${n} ${n === 1 ? "Einsatz" : "Einsätze"}`;

/**
 *  @param liste      `df.liste` : les Einsätze finis de la semaine, par personne
 *  @param abwesend   (z) => Antrag | null
 *  @param statusVon  (z) => { st, grund } | undefined — la Zusage
 *  @param gesperrt   (z) => bool — mois clos : jamais dans le geste en lot
 *  @param istVon     (z) => { st, von, bis, abrechnung } | null — l'Ist-Zeit de la Schicht
 *  @param heute      groupes d'aujourd'hui déjà commencés, pas finis : [{ bi, tag, baustelle, beginn, personen:[{name, da}] }]
 */
export function durchfuehrungLage({ liste = [], abwesend = () => null, statusVon = () => null, gesperrt = () => false, istVon = () => null, heute = [] } = {}) {
  const wartet = (z) => wartetAufLohn(z, istVon(z)), minVon = (l) => l.reduce((n, z) => n + (Number.isFinite(+z.net) ? +z.net : 0), 0);
  const offen = liste.filter((z) => z.status !== "durchgefuehrt" && z.status !== "nicht_durchgefuehrt");
  const topf = { krank: [], frei: [], abgelehnt: [], ohneAntwort: [], zu: [], rest: [] };
  for (const z of offen) {
    const a = abwesend(z), s = statusVon(z) || {};
    if (a) topf[a.typ === "krank" ? "krank" : "frei"].push(z);
    else if (z.unbestaetigt) topf[s.st === "abgelehnt" ? "abgelehnt" : "ohneAntwort"].push(z);
    else topf[gesperrt(z) ? "zu" : "rest"].push(z);
  }
  const faelle = [];
  const fall = (id, zeilen, x) => {
    if (!zeilen.length) return;
    const enden = zeilen.map(endeVon).filter(Boolean).sort((a, b) => a - b);
    const minuten = zeilen.reduce((n, z) => n + (Number.isFinite(+z.net) ? +z.net : 0), 0);
    faelle.push({ id, gruppe: "woche", anzahl: zeilen.length, einheit: zeilen.length === 1 ? "Einsatz" : "Einsätze", minuten, eintraege: zeilen.map(zeilenId), posten: zeilen.map((z) => ({ id: zeilenId(z), text: postenText(z) })), bis: "zum Monatsabschluss",
      wen: `${namenText(zeilen)} · ${ortText(zeilen)}`, seit: enden.length ? zeitText(enden[0]) : "", ...x(minuten) });
  };
  const zugesagt = topf.krank.filter((z) => !z.unbestaetigt && !wartet(z)), zugesagtMin = zugesagt.reduce((n, z) => n + (Number.isFinite(+z.net) ? +z.net : 0), 0);
  fall("krank", topf.krank, () => ({ was: `${einsaetze(topf.krank.length)} trotz Krankmeldung noch offen`,
    warum: "Krankmeldung angenommen, die Schicht steht noch im Plan",
    folge: krankTagAn() && topf.krank.some((z) => !z.unbestaetigt) ? "Der Tag wird nur einmal bezahlt; bis zur Antwort lässt sich der Monat nicht abschließen" : zugesagt.length ? `${zugesagt.length < topf.krank.length ? `Bei ${zugesagt.length} von ${topf.krank.length} rechnet der Lohn` : "Der Lohn rechnet"} Krank und Schicht für denselben Tag (${stundenText(zugesagtMin)}), der Monat lässt sich nicht abschließen` : "Die Schicht bleibt ohne Feststellung",
    tun: { art: "liste", text: krankTagAn() ? "Öffnen und sagen, ob gearbeitet wurde" : "Öffnen und „Nicht durchgeführt“ wählen", dran: "Einsatzleitung" }, woher: "aus den genehmigten Anträgen" }));
  fall("frei", topf.frei, () => ({ was: `${einsaetze(topf.frei.length)} trotz genehmigtem Frei noch offen`,
    warum: "Urlaub oder Abwesenheit genehmigt, die Schicht steht noch im Plan",
    folge: topf.frei.every((z) => z.unbestaetigt || wartet(z)) ? "Bis zur Klärung zählt der Tag nicht als Arbeit, auch wenn doch gearbeitet wurde" : "Ohne Klärung zählt der Tag als Arbeit",
    tun: { art: "liste", text: "Öffnen und klären, wer da war", dran: "Einsatzleitung" }, woher: "aus den genehmigten Anträgen" }));
  fall("abgelehnt", topf.abgelehnt, (m) => {
    const g = [...new Set(topf.abgelehnt.map((z) => String((statusVon(z) || {}).grund || "").trim()).filter(Boolean))];
    return { was: `${einsaetze(topf.abgelehnt.length)} mit einer Absage noch ohne Feststellung`,
      warum: g.length ? `Absage mit Grund: ${g.map((x) => `„${x}“`).join(", ")}` : "Absage ohne eingetragenen Grund",
      folge: `${stundenText(m)} bleiben ohne Lohn, auch wenn doch gearbeitet wurde`,
      tun: { art: "liste", text: "Öffnen und Absage klären", dran: "Einsatzleitung" }, woher: "aus der Bestätigung" };
  });
  fall("ohne_antwort", topf.ohneAntwort, (m) => ({ was: `${einsaetze(topf.ohneAntwort.length)} ohne Zusage`,
    warum: "Die Schicht wurde nie bestätigt", folge: `${stundenText(m)} bleiben ohne Lohn, auch wenn gearbeitet wurde`,
    tun: { art: "liste", text: "Öffnen und feststellen, wer da war", dran: "Einsatzleitung" }, woher: "aus der Bestätigung" }));
  fall("rest", topf.rest, (m) => ({ was: `${einsaetze(topf.rest.length)} beendet, Durchführung nicht festgestellt`,
    warum: "Zugesagt und beendet, niemand hat sie festgestellt", folge: ((l) => (!l.length ? `${stundenText(m)} zählen in den Lohn, auch wenn jemand gefehlt hat` : `${l.length < topf.rest.length ? `${stundenText(minVon(l))} von ${stundenText(m)}` : stundenText(m)} bleiben ohne Lohn, ${BIS_FESTGESTELLT}`))(topf.rest.filter(wartet)),
    tun: { art: "alle", text: topf.rest.length === 1 ? "Als durchgeführt bestätigen" : `Alle ${topf.rest.length} als durchgeführt bestätigen`, dran: "Einsatzleitung" }, woher: "aus Plan und Bestätigung" }));
  fall("monat_zu", topf.zu, () => ({ was: `${einsaetze(topf.zu.length)} in einem abgeschlossenen Monat ohne Feststellung`,
    warum: "Der Monat wurde vorher abgeschlossen", folge: "Jede Änderung ist eine Korrektur und braucht einen Grund",
    tun: { art: "liste", text: "Öffnen und einzeln mit Grund erfassen", dran: "Einsatzleitung" }, woher: "aus dem Monatsabschluss" }));
  faelle.sort((a, b) => b.minuten - a.minuten || b.anzahl - a.anzahl);

  const ohne = heute.map((g) => ({ ...g, fehlend: g.personen.filter((p) => !p.da) })).filter((g) => g.fehlend.length);
  if (ohne.length) {
    const leute = ohne.flatMap((g) => g.fehlend.map((p) => ({ name: p.name, baustelle: g.baustelle })));
    const beginn = ohne.map((g) => g.beginn).filter(Boolean).sort()[0];
    faelle.unshift({ id: "heute_ohne_anwesenheit", gruppe: "jetzt", anzahl: leute.length, einheit: leute.length === 1 ? "Person" : "Personen", minuten: 0, eintraege: [], posten: leute.map((p, i) => ({ id: `${p.name}|${i}`, text: `${p.name || "ohne Namen"} · ${p.baustelle}` })), bis: "zum Ende der Schicht",
      ziel: { bi: ohne[0].bi, tag: ohne[0].tag }, was: `${leute.length} ${leute.length === 1 ? "Person" : "Personen"} gerade im Einsatz ohne Anwesenheit`,
      wen: `${namenText(leute)} · ${ortText(leute)}`, seit: beginn ? `seit heute, ${beginn} Uhr` : "",
      warum: "Weder Sakra noch Einsatzleitung hat sie eingetragen", folge: "Fehlt jemand, fällt es erst nach Schichtende auf",
      tun: { art: "praesenz", text: "Anwesenheit eintragen", dran: "Sakra oder Einsatzleitung" }, woher: "aus der Präsenz-Kontrolle" });
  }
  const fertig = liste.length - offen.length;
  const satz = !liste.length ? "Diese Woche ist noch keine Schicht beendet."
    : !offen.length ? `Alle ${einsaetze(liste.length)} dieser Woche, die beendet sind, sind festgestellt.`
      : `${fertig} von ${liste.length} beendeten Einsätzen dieser Woche ${fertig === 1 ? "ist" : "sind"} festgestellt, ${offen.length} ${offen.length === 1 ? "fehlt" : "fehlen"} noch.`;
  return { satz, faelle, offen: offen.length, gesamt: liste.length };
}

/** Les groupes d'aujourd'hui commencés et pas finis, avec qui est constaté (`praesenzVergleich`). */
export function heuteLaufend(gruppen, datumVon, jetzt = new Date()) {
  const heuteIso = isoDay(jetzt);
  return (gruppen || []).flatMap((g) => {
    const d = datumVon(g.tag);
    if (!d || ![heuteIso, isoDay(plusTage(jetzt, -1))].includes(isoDay(d))) return [];
    const da = (g.personen || []).filter((p) => {
      const a = uhr(p.geplant && p.geplant.von), e = endeVon({ datum: d, von: p.geplant && p.geplant.von, bis: p.geplant && p.geplant.bis });
      if (!a || !e) return false;
      const von = new Date(d.getTime()); von.setHours(a.h, a.m, 0, 0);
      return von <= jetzt && jetzt < e;
    });
    return da.length ? [{ bi: g.bi, tag: g.tag, baustelle: g.baustelle, beginn: uhr(da[0].geplant.von).text,
      personen: da.map((p) => ({ name: p.name, da: !!p.anwesend || !!p.nichtDurchgefuehrt })) }] : [];
  });
}
