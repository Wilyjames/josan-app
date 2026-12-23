// ============================================================
//  PLANSPIEL 1222 · VILLE-PROGNOSE (compte 4) — LES FAITS DATÉS de chaque Schicht, et ce qu'on en savait à un instant donné. PUR.
//  Entrées : les lectures que la ville a déjà faites (plan, state:conf2, state:wa, Durchführung, LN, Anträge). Toutes les dates en
//  minutes epoch (v2/kern/zeit.js, Europe/Berlin). `lageAm(s, T)` ne regarde QUE les faits reçus au plus tard à T : c'est la même
//  fonction qui sert à prévoir aujourd'hui et à rejouer le passé. Un fait sans heure n'entre jamais dans une relecture.
//  Ce que l'app ne garde pas et qui est dit à l'écran : les anciens états du plan. Un poste vide autrefois et rempli depuis ne se voit
//  plus ; pour lui, aucune comparaison. Les réponses de TOUTES les personnes demandées pour un poste restent, elles, lisibles (conf2).
//  Aucun nom ne sort d'ici : fonction, Baustelle, heures.
// ============================================================
import { weekEinsaetze, zeileUnvollstaendig } from "../../../../../lib/woche.js";
import { dayDate, isoDay } from "../../../../../lib/dates.js";
import { namensSchluessel, clean } from "../../../../../lib/format.js";
import { istKeinName } from "../../../../../lib/dispo/wocheErsetzenPlan.js";
import { praesenzBrancheVon } from "../../../../zeitbefund/adapter.js";
import { berlinMinuten, istIsoTag, plusTage, schichtSegment } from "../../../../v2/kern/zeit.js";

const obj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
const txt = (v) => clean(v == null ? "" : String(v));
export const minuteVon = (ts) => { const n = ts ? Date.parse(ts) : NaN; return Number.isFinite(n) ? Math.floor(n / 60000) : null; };
/** Les états d'un LN qui prouvent (state:ln brut : « geprueft » ; la lecture de la chaîne : « akzeptiert »). */
const LN_GUT = new Set(["geprueft", "akzeptiert", "unterschrieben", "abgeleitet"]);
/** Le LN est attendu dans ce délai après la fin de la Schicht : une hypothèse écrite à l'écran, pas une règle de l'app. */
export const LN_TAGE = 7;
const ABWESEND = new Set(["krank", "urlaub", "frei", "abwesend", "sonderurlaub", "unfall"]);
const WEG = new Set(["abgelehnt", "storniert", "zurueckgezogen", "geloescht"]);

function antraegeJePerson(antraege) {
  const m = new Map();
  for (const a of Array.isArray(antraege) ? antraege : []) {
    if (!obj(a) || !ABWESEND.has(txt(a.typ).toLowerCase()) || WEG.has(txt(a.status).toLowerCase())) continue;
    const ab = minuteVon(a.erstellt), von = txt(a.von).slice(0, 10), bis = txt(a.bis).slice(0, 10) || von;
    if (ab == null || !istIsoTag(von) || !istIsoTag(bis)) continue;
    for (const k of new Set([txt(a.maId), namensSchluessel(a.name)].filter(Boolean))) { if (!m.has(k)) m.set(k, []); m.get(k).push({ ab, von, bis }); }
  }
  return m;
}
/** conf2 par semaine et par poste : les réponses de toutes les personnes demandées pour ce poste. */
function antwortenJePosten(conf2) {
  const m = new Map();
  if (!obj(conf2)) return m;
  for (const [k, w] of Object.entries(conf2)) {
    const i = k.indexOf("_"); if (i < 1 || !obj(w) || !obj(w.schichten)) continue;
    const woche = k.slice(0, i), wer = k.slice(i + 1);
    for (const [s, r] of Object.entries(w.schichten)) {
      const ts = obj(r) ? minuteVon(r.ts) : null, st = obj(r) ? txt(r.st) : ""; if (ts == null || (st !== "bestaetigt" && st !== "abgelehnt")) continue;
      const p = `${woche}|${s}`; if (!m.has(p)) m.set(p, []); m.get(p).push({ ts, st, wer });
    }
  }
  return m;
}

/**
 * @param q { weeks, conf2, wa, durch, anwesen, ist, ln, antraege } ; une source absente (null) = pas lue. `ist` : seul le fait qu'une heure est relevée.
 * @returns { schichten: [{ id, tag, baustelle, funktion, beginn, ende, minuten, leer, fragen[], antworten[], ausfall[], durch, ln, undatiert }],
 *            gelesen: { plan, antworten, versand, durch, ln, antraege }, wochen: { von, bis, anzahl }, undatiert }
 */
export function schichtenLesen({ weeks = null, conf2 = null, wa = null, durch = null, anwesen = null, ist = null, ln = null, antraege = null } = {}) {
  const aus = [], jePosten = antwortenJePosten(conf2), jePerson = antraegeJePerson(antraege), montage = [];
  for (const week of Array.isArray(weeks) ? weeks : []) {
    if (!week || !Array.isArray(week.blocks)) continue;
    const m0 = dayDate(week.monday, 0); if (!m0) continue; montage.push(isoDay(m0));
    const dauer = new Map();
    const setze = ({ block, tag, pi, minuten, von, bis, baustelle, funktion, name = "", maId = "", eid = "", leer = false, undatiert = false }) => {
      const d = dayDate(week.monday, tag), iso = d ? isoDay(d) : ""; if (!istIsoTag(iso)) return;
      let seg; try { seg = schichtSegment(iso, von, bis); } catch { seg = null; } if (!seg || !(minuten > 0)) return;
      const post = `b${block}:t${tag}:p${pi}`, A = (jePosten.get(`${week.tag}|${post}`) || []).slice().sort((x, y) => x.ts - y.ts);
      const leute = new Set([namensSchluessel(name), txt(maId), ...A.map((x) => x.wer)].filter(Boolean));
      const ausfall = [...leute].flatMap((k) => (jePerson.get(k) || []).filter((x) => x.von <= iso && x.bis >= iso).map((x) => ({ ts: x.ab, wer: k })));
      const fragen = obj(wa) ? [...[...leute].map((k) => `${week.tag}_${k}`), ...(txt(maId) ? [`${week.tag}#${txt(maId)}`] : [])].map((k) => minuteVon(wa[k])).filter((x) => x != null) : [];
      const dw = obj(durch) ? [...leute].map((k) => durch[`${week.tag}_${k}`]).map((x) => (obj(x) && obj(x.schichten) ? x.schichten[post] : null)).find(obj) : null;
      const p0 = obj(anwesen) && anwesen[eid] ? praesenzBrancheVon(anwesen[eid]) : null, pr = p0 ? { st: p0.status, ts: minuteVon(p0.ts) } : null, ir = obj(ist) ? ist[eid] : null;
      const D = dw && minuteVon(dw.ts) != null ? { ts: minuteVon(dw.ts), ja: txt(dw.st) === "durchgefuehrt", nein: txt(dw.st) === "nicht_durchgefuehrt" }   // le constat d'abord, sinon la présence (même ordre que schichtWeg)
        : pr && pr.ts != null && (pr.st === "anwesend" || pr.st === "abwesend") ? { ts: pr.ts, ja: pr.st === "anwesend", nein: pr.st === "abwesend" } : null;
      const rec = obj(ln) ? ln[`${week.tag}|${block}|${tag}`] : null, st = obj(rec) ? txt(rec.st) : "";
      const lnTs = obj(rec) ? minuteVon(rec.ts) : null, urteil = obj(rec) ? minuteVon(rec.pruefTs || rec.geprueftAm || rec.abgelehntAm) : null;
      aus.push({ id: `${week.tag}|${block}|${tag}|${pi}`, montag: isoDay(m0), tag: iso, baustelle: txt(baustelle) || "ohne Baustelle", funktion: txt(funktion), beginn: seg.von, ende: seg.bis, minuten: Math.round(minuten), leer, undatiert,
        fragen: fragen.sort((x, y) => x - y), antworten: A.map(({ ts, st: s }) => ({ ts, st: s })), ausfall: ausfall.map((x) => x.ts).sort((x, y) => x - y),
        durch: D, ohneZeit: !D && (!!(dw && txt(dw.st) === "durchgefuehrt") || (obj(ir) && !!txt(ir.von) && !!txt(ir.bis))),   // travail prouvé sans heure : jamais dans une relecture
        ln: st ? { da: lnTs, gut: LN_GUT.has(st) ? urteil ?? lnTs : null, abgelehnt: st === "abgelehnt" ? urteil ?? lnTs : null } : null });
    };
    for (const e of weekEinsaetze(week)) {
      if (!e || istKeinName(e.name)) continue;
      const weg = !!(e.wirk && e.wirk.zaehlt === false) && !e.unbestaetigt && txt(e.wirk.label) !== "Nicht durchgeführt";
      if (Number(e.net) > 0) dauer.set(`${e.block}|${e.tag}`, Number(e.net));
      setze({ block: e.block, tag: e.tag, pi: e.pi, minuten: Number(e.net), von: e.von, bis: e.bis, baustelle: e.baustelle, funktion: e.funktion, name: e.name, maId: e.maId, eid: e.id, undatiert: weg });
    }
    // les postes sans personne : lib/woche.js ne les compte nulle part ; ici ils sont le premier des risques
    week.blocks.forEach((b, block) => (Array.isArray(b && b.pers) ? b.pers : []).forEach((p, pi) => (Array.isArray(p && p.perDay) ? p.perDay : []).forEach((z, tag) => {
      const D = b.days && b.days[tag], [von, bis] = txt(D && D.uhrzeit).split(/\s*[-–]\s*/);
      if (!zeileUnvollstaendig(z) || !von || !bis || /^storniert/i.test(txt(D.status))) return;
      let min = dauer.get(`${block}|${tag}`); if (!min) { try { const s = schichtSegment(isoDay(dayDate(week.monday, tag)), von, bis); min = s ? s.bis - s.von : 0; } catch { min = 0; } }
      setze({ block, tag, pi, minuten: min, von, bis, baustelle: (b.titles && (b.titles[tag] || b.titles.find(Boolean))) || "", funktion: z.funktion, leer: true });
    })));
  }
  montage.sort();
  return { schichten: aus.sort((a, b) => a.beginn - b.beginn || a.id.localeCompare(b.id)), undatiert: aus.filter((s) => s.undatiert).length,
    gelesen: { plan: Array.isArray(weeks), antworten: obj(conf2), versand: obj(wa), durch: obj(durch) || obj(anwesen), ln: obj(ln), antraege: Array.isArray(antraege) },
    wochen: montage.length ? { von: montage[0], bis: plusTage(montage[montage.length - 1], 6), anzahl: new Set(montage).size } : null };
}

/** Les états possibles, en mots. `problem` : quelque chose manque et c'est un fait, pas une prévision. */
export const LAGEN = Object.freeze({
  leer: { text: "Posten ohne Person", problem: true }, ausfall: { text: "Ausfall gemeldet", problem: true }, abgesagt: { text: "Einsatz abgesagt", problem: true },
  still: { text: "Antwort steht aus", problem: true }, ungefragt: { text: "noch nicht angefragt", problem: false }, zugesagt: { text: "zugesagt", problem: false },
  ohne_meldung: { text: "Durchführung nicht gemeldet", problem: true }, nicht_gemacht: { text: "nicht durchgeführt", problem: true }, gemacht: { text: "LN fehlt noch", problem: true },
  ln_abgelehnt: { text: "LN abgelehnt", problem: true }, ln_da: { text: "LN wartet auf Prüfung", problem: false }, belegt: { text: "nachgewiesen", problem: false },
});

/** Le LN est celui du chantier et du jour, pas d'une personne : il ne prouve ce poste que si la personne avait zugesagt ou si son travail est
 *  constaté, et jamais contre le constat « nicht durchgeführt » (même règle que kettePremium/wahrheit.js#schichtWeg). */
export function lnZaehlt(s, T, alles = false) {
  if (s.durch && s.durch.nein && s.durch.ts <= T) return false;
  return (s.durch && s.durch.ja && s.durch.ts <= T) || (alles && s.ohneZeit) || (T >= s.beginn && lageAm(s, s.beginn - 1) === "zugesagt");
}
/** L'état de la Schicht tel qu'il était connu à T. `alles` : l'état d'aujourd'hui, preuves sans heure comprises. */
export function lageAm(s, T, alles = false) {
  if (T >= s.ende) {
    if (s.durch && s.durch.nein && s.durch.ts <= T) return "nicht_gemacht";
    if (!lnZaehlt(s, T, alles)) return "ohne_meldung";
    if (s.ln && s.ln.gut != null && s.ln.gut <= T) return "belegt";
    if (s.ln && s.ln.abgelehnt != null && s.ln.abgelehnt <= T) return "ln_abgelehnt";
    if (s.ln && s.ln.da != null && s.ln.da <= T) return "ln_da";
    return (s.durch && s.durch.ja && s.durch.ts <= T) || (alles && s.ohneZeit) ? "gemacht" : "ohne_meldung";
  }
  if (s.leer) return "leer";
  let a = null; for (const x of s.antworten) if (x.ts <= T) a = x;
  let f = null; for (const x of s.ausfall) if (x <= T) f = x;
  if (f != null && !(a && a.st === "bestaetigt" && a.ts > f)) return "ausfall";
  if (a) return a.st === "bestaetigt" ? "zugesagt" : "abgesagt";
  return s.fragen.some((x) => x <= T) ? "still" : "ungefragt";
}

/**
 * À quelle station la Schicht s'est perdue, avec les seuls faits connus à T : 2 | 3 | 4 | 5, "ok" (nachgewiesen), "gemacht" (travail prouvé,
 * le LN n'est pas encore jugé), ou null (pas encore jugeable, ou inconnaissable). 2 = personne au début ; 3 = pas de Zusage au début et rien ne prouve le travail ; 4 = constat « nicht durchgeführt » ;
 * 5 = travail fait, aucun LN accepté dans les LN_TAGE jours.
 */
export function ausgangAm(s, T, gelesen, alles = false) {
  if (s.undatiert || s.beginn > T || !gelesen.antworten) return null;
  const belegt = s.ln && s.ln.gut != null && s.ln.gut <= T && lnZaehlt(s, T, alles), gemacht = belegt || (s.durch && s.durch.ja && s.durch.ts <= T) || (alles && s.ohneZeit);
  if (!gemacht) {
    const l = lageAm(s, s.beginn - 1);
    if (l === "leer" || l === "ausfall") return 2;
    if (l !== "zugesagt") return 3;
    if (s.durch && s.durch.nein && s.durch.ts <= T) return 4;
  }
  const frist = s.ende + LN_TAGE * 1440;
  if (belegt && s.ln.gut <= frist) return "ok";
  if (!gemacht) return null;
  if (T < frist || !gelesen.ln) return "gemacht";
  return 5;
}
/** L'heure à laquelle une station se décide : le début (2, 3), la fin (4), la fin et le délai du LN (5). */
export const faelligBei = (s, nr) => (nr <= 3 ? s.beginn : nr === 4 ? s.ende : s.ende + LN_TAGE * 1440);
export const tagesEnde = (iso) => berlinMinuten(plusTage(iso, 1), "00:00");
