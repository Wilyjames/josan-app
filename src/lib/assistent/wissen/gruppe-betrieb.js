// JOSAN VOLL (Z1, 13.12.2026) — groupe « betrieb » : les domaines de l'app que Josan lit.
// Contrat : ./vertrag.js. Chaque entrée : { id, titel, ansicht, objekte, beispiel, quelle, leser(p, welt) }.
//
// LE BETRIEB : le Wochenplan et ses Schichten (qui travaille, postes non pourvus, Schichten en
// Problem, Spuren F/S/N), la Schicht de la personne elle-même, les absences et les Anträge, les
// heures (Bestätigung, Zeitbefund, Zeitmeldung), la Durchführung, le Bautagebuch, le Tagesbericht,
// la Disposition (Einsatzsteuerung, Entscheidungsliste), les Aufgaben et Berichte, les messages
// et la cloche (en nombre seulement).
//
// Les lecteurs sont PURS : ils lisent `welt` (data, file, antraege, wissen) et appellent les
// fonctions de calcul des modules (woche.js, durchfuehrung, zeitbefund, koordination, todo…).
// Aucune donnée de santé : une Krankmeldung se dit en nombre, jamais avec un nom ni un motif.
// Aucun montant : un Vorschuss se dit par son type et son statut.
import { antwort, nichtGemessen, quelleVon, zahlWort, ABSICHT } from "./vertrag.js";
import { schalterAn } from "../../schalterKarte.js";   // I150e (19.12) : fix:assistent_ma_abwesend_1219, AUS = les réponses d'avant
import { ansichtenVon, DROLE_LABEL } from "../../roles.js";
import { weekEinsaetze, weekIndexForDate, problemSchichten, blockDays, nextShifts, geplanteSchicht } from "../../woche.js";
import { dayDate, isoDay, isoWeek } from "../../dates.js";
import { SPUREN, spurVon } from "../../schichtSpuren.js";
import { quelleLesen, entscheidungenFuer } from "../../entscheidungen.js";
import { offenePosten } from "../../../modules/einsatzsteuerung/wochePruefen.js";
import { sollLueckenDerWoche } from "../../../modules/einsatzsteuerung/sollZuTun.js";
import { arbeitsliste, bilanz as durchBilanz, istAbgesagt } from "../../../modules/durchfuehrung/logic.js";
import { wasFehlt } from "../../../modules/zeitbefund/logic.js";
import { abwesenheitUnentschieden } from "../../../modules/abwesenheit/logic.js";
import { antraegeFuer, antragOffen, antragWartetAufEntscheidung, typInfo, statusInfo } from "../../../modules/antraege/logic.js";
import { istZeitMeldung, ZEIT_MELDUNG_META, zeitMeldungStatus } from "../../../modules/zeitMeldung/logic.js";
import { istUeberfaellig, todosSortiert, massgeblicheFrist, berichtStatus, BERICHT_STATUS_META } from "../../../modules/koordination/logic.js";
import { meineTodos, istOffeneAufgabe } from "../../../modules/todo/logic.js";
import { monatsKennzahlen } from "../../../modules/tagesbericht/logic.js";
import { funktionsLabel } from "../../funktionen.js";
import { nurIchAn, meineId } from "../../../modules/maHeute/nurIch1219.js";   // I157c (19.12) : ma:sicht_nur_ich_1219, AUS = rien

// ------------------------------------------------------------
//  Petits outils communs (purs).
// ------------------------------------------------------------
const WT = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"];
const MONATE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
const z2 = (n) => String(n).padStart(2, "0");
const txt = (s) => String(s == null ? "" : s).trim();
const tagLabel = (d) => (d instanceof Date && !isNaN(d) ? `${WT[(d.getDay() + 6) % 7]}, ${z2(d.getDate())}.${z2(d.getMonth() + 1)}.` : "");
const ausIso = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(txt(iso)); return m ? new Date(+m[1], +m[2] - 1, +m[3], 12) : null; };
const isoLabel = (iso) => tagLabel(ausIso(iso)) || txt(iso);
const kurzDatum = (iso) => { const d = ausIso(iso); return d ? `${z2(d.getDate())}.${z2(d.getMonth() + 1)}.` : ""; };
const spanne = (von, bis) => { const a = kurzDatum(von), b = kurzDatum(bis || von); return a && b && a !== b ? `${a}–${b}` : a; };

function jetztVon(welt) {
  const j = welt && welt.jetzt;
  const d = j ? new Date(j) : new Date();
  return isNaN(d) ? new Date() : d;
}
const heuteIso = (welt) => isoDay(jetztVon(welt));
function menuVon(drole) { try { return ansichtenVon(drole) || []; } catch { return []; } }
/** La première vue de la liste que le profil a vraiment dans son menu (sinon la première). */
function zielIn(drole, views) { const m = menuVon(drole); return { view: views.find((v) => m.includes(v)) || views[0] }; }
const hat = (p, a) => Array.isArray(p.absichten) && p.absichten.includes(a);
const personName = (p) => (typeof p.person === "string" ? txt(p.person) : txt(p.person && p.person.name));
const personMaId = (p) => (p.person && typeof p.person === "object" ? txt(p.person.maId) : "");
const fuerMich = (a, name, maId) => (maId && txt(a.maId || a.mitarbeiterId)
  ? txt(a.maId || a.mitarbeiterId) === maId
  : !!name && txt(a.name).toLowerCase() === name.toLowerCase());

/** Les semaines du plan que l'hôte a passées (bureau : welt.data ; Mitarbeiter : welt.maWochen). */
function planWeeks(welt) {
  const d = welt && welt.data;
  if (d && Array.isArray(d.weeks)) return d.weeks;
  if (welt && Array.isArray(welt.maWochen)) return welt.maWochen;
  return null;
}
const tagIndex = (week, iso) => { for (let d = 0; d < 7; d++) { const x = dayDate(week.monday, d); if (x && isoDay(x) === iso) return d; } return null; };
/** La semaine et le jour que la phrase demande ; sans jour nommé, la semaine courante entière. */
function wocheWahl(p, welt) {
  const weeks = planWeeks(welt);
  if (!weeks) return null;
  const z = p.zeit || {};
  let basis = jetztVon(welt); let iso = null; let tag = null;
  if (z.iso) { basis = ausIso(z.iso) || basis; iso = z.iso; }
  else if (z.naechsteWoche) basis = new Date(basis.getTime() + 7 * 864e5);
  else if (z.kw != null && Number.isInteger(Number(z.kw))) {   // A5 25.12 : « wochenplan kw 53 » zeigte die laufende Woche ; es gilt die genannte, die nächstliegende, sonst « noch kein Wochenplan »
    const heute = basis.getTime(), l = weeks.map((w, i) => ({ i, d: w && w.monday ? dayDate(w.monday, 3) : null })).filter((x) => x.d && isoWeek(x.d) === Number(z.kw)).sort((a, b) => Math.abs(a.d.getTime() - heute) - Math.abs(b.d.getTime() - heute));
    return { weeks, week: l.length ? weeks[l[0].i] : null, tag: l.length && Number.isInteger(z.wochentag) ? z.wochentag : null, spur: spurVon(z.spur) };
  }
  const wi = weekIndexForDate({ weeks }, basis);
  const week = wi >= 0 ? weeks[wi] : null;
  if (week && iso) tag = tagIndex(week, iso);
  else if (week && Number.isInteger(z.wochentag)) tag = z.wochentag;
  return { weeks, week, tag, spur: spurVon(z.spur) };
}
const wochenName = (week) => (week && txt(week.tag) ? `Woche ${txt(week.tag)}` : "diese Woche");
const tagVonWeek = (week, d) => dayDate(week.monday, d);
const spurDesKastens = (week, bi) => spurVon(week && week.blocks && week.blocks[bi] && week.blocks[bi].spur);

const PLAN = { view: "plan" };

// ------------------------------------------------------------
//  WOCHENPLAN, SCHICHTEN.
// ------------------------------------------------------------
const schichtenOffen = {
  id: "schichten_unbesetzt", titel: "Unbesetzte Schichten", ansicht: "plan", quelle: "Wochenplan (offene Posten, Sollbesetzung)",
  beispiel: "Welche Schichten sind diese Woche unbesetzt?",
  objekte: {
    de: ["unbesetzt", "nicht besetzt", "offene schicht", "offene schichten", "offene posten", "offener posten", "freie schicht", "freie schichten", "unbesetzte", "sollbesetzung", "besetzung fehlt", "personal fehlt", "wer fehlt", "lucke im plan", "unbestzt", "unbesetz"],
    fr: ["non pourvu", "non pourvue", "non pourvues", "poste vacant", "postes vacants", "schicht vacante", "poste ouvert", "postes ouverts", "manque de personnel", "trou dans le plan"],
    en: ["unfilled", "unstaffed", "open shift", "open shifts", "vacant shift", "open position", "understaffed"],
    tr: ["bos vardiya", "bos vardiyalar", "eksik personel", "atanmamis"],
    pl: ["nieobsadzone", "nieobsadzona", "wolna zmiana", "wolne zmiany", "brak obsady"],
    ro: ["neocupat", "neocupate", "tura libera", "ture libere", "post liber"],
  },
  leser(p, welt) {
    const w = wocheWahl(p, welt);
    if (!w) return nichtGemessen(this.titel, PLAN);
    if (!w.week) return antwort("Für diese Woche gibt es noch keinen Wochenplan.", [], { ziel: PLAN });
    const heute = heuteIso(welt);
    const posten = (offenePosten(w.week) || []).filter((x) => (w.tag != null ? x.tag === w.tag : x.iso >= heute));
    const soll = sollLueckenDerWoche(w.week).filter((x) => (w.tag != null ? x.d === w.tag : !x.datum || x.datum >= heute));
    const n = posten.reduce((s, x) => s + x.offen.reduce((t, o) => t + o.anzahl, 0), 0);
    const nSoll = soll.reduce((s, x) => s + (Number(x.fehlt) || 0), 0);
    const zeilen = [
      ...posten.flatMap((x) => x.offen.map((o) => ({ text: `${isoLabel(x.iso)} · ${x.baustelle || "—"}${x.uhrzeit ? ` · ${x.uhrzeit}` : ""}: ${o.anzahl}× ${funktionsLabel(o.code)} ohne Person`, ziel: PLAN }))),
      ...soll.map((x) => ({ text: `${isoLabel(x.datum)} · ${x.baustelle || "—"}: ${x.fehlt}× ${x.funktion} fehlt (Sollbesetzung)`, ziel: PLAN })),
    ];
    if (p.ueberblick) return antwort(`Wochenplan: ${zahlWort(n + nSoll, "Posten", "Posten")} unbesetzt`, zeilen, { ziel: PLAN });
    const wann = w.tag != null ? (tagLabel(tagVonWeek(w.week, w.tag)) || "an diesem Tag") : `${wochenName(w.week)} ab heute`;
    if (!zeilen.length) return antwort(`${wann}: alle geplanten Posten sind besetzt.`, [], { ziel: PLAN });
    return antwort(`${wann}: ${zahlWort(n, "Posten", "Posten")} ohne Person${nSoll ? `, ${nSoll} unter der Sollbesetzung` : ""}.`, zeilen, { ziel: PLAN });
  },
};

const schichtenProblem = {
  id: "schichten_problem", titel: "Schichten mit Problem", ansicht: "plan", quelle: "Wochenplan (Status Problem)",
  beispiel: "Welche Schichten haben ein Problem?",
  objekte: {
    de: ["problem", "probleme", "haben ein problem", "hat ein problem", "problemschicht", "problemschichten", "problem status", "schicht problem", "storung", "probelm", "probleem"],
    fr: ["probleme", "problemes", "schicht en probleme", "souci", "soucis"],
    en: ["problem", "problems", "issue", "issues", "problem shift"],
    tr: ["sorun", "sorunlar", "problemli vardiya"],
    pl: ["problem", "problemy", "zmiana z problemem"],
    ro: ["problema", "probleme", "tura cu problema"],
  },
  leser(p, welt) {
    const w = wocheWahl(p, welt);
    if (!w) return nichtGemessen(this.titel, PLAN);
    if (!w.week) return antwort("Für diese Woche gibt es noch keinen Wochenplan.", [], { ziel: PLAN });
    const l = problemSchichten(w.week).filter((b) => w.tag == null || b.tag === w.tag);
    const zeilen = l.map((b) => ({ text: `${tagLabel(tagVonWeek(w.week, b.tag))} · ${b.name}${txt(b.uhrzeit) ? ` · ${txt(b.uhrzeit)}` : ""}: Ursache noch nicht geklärt`, ziel: PLAN }));
    if (p.ueberblick) return antwort(`Wochenplan: ${zahlWort(l.length, "Schicht", "Schichten")} auf Problem`, zeilen, { ziel: PLAN });
    if (!l.length) return antwort(`${wochenName(w.week)}: keine Schicht steht auf Problem.`, [], { ziel: PLAN });
    return antwort(`${wochenName(w.week)}: ${zahlWort(l.length, "Schicht steht", "Schichten stehen")} auf Problem.`, zeilen, { ziel: PLAN });
  },
};

const meineSchicht = {
  id: "meine_schicht", titel: "Meine Schicht", ansicht: null, quelle: "Wochenplan (eigene Schichten)", ueberblick: false,
  beispiel: "Wann ist meine nächste Schicht?",
  objekte: {
    de: ["meine schicht", "meine schichten", "meine nachste schicht", "nachste schicht", "arbeite ich", "muss ich arbeiten", "hab ich schicht", "habe ich schicht", "mein einsatz", "meine einsatze", "mein dienst", "bin ich eingeplant", "suis je planifie", "meine nachste schciht", "meine schict"],
    fr: ["ma schicht", "mon service", "mon prochain service", "ma prochaine", "prochaine schicht", "je travaille", "est ce que je travaille", "mon poste", "mes services"],
    en: ["my shift", "my next shift", "my shifts", "do i work", "am i working", "where do i work", "when do i work"],
    tr: ["vardiyam", "benim vardiyam", "siradaki vardiyam", "ne zaman calisiyorum", "nerede calisiyorum"],
    pl: ["moja zmiana", "moja nastepna zmiana", "moje zmiany", "kiedy pracuje", "gdzie pracuje"],
    ro: ["tura mea", "urmatoarea mea tura", "turele mele", "cand lucrez", "unde lucrez"],
  },
  leser(p, welt) {
    const ziel = p.drole ? PLAN : null;
    const name = personName(p);
    const weeks = planWeeks(welt);
    if (!weeks) return nichtGemessen(this.titel, ziel);
    if (!name) return antwort("Ich weiß nicht, unter welchem Namen du im Plan stehst.", [], { grenze: "Deine Schichten lese ich nur, wenn du angemeldet bist und im Plan stehst." });
    const maId = personMaId(p);
    // I157c (19.12.2026, clé ma:sicht_nur_ich_1219, AUS = la réponse d'hier) : pour le Mitarbeiter (drole null), une case SANS maId
    // n'est jamais à lui — l'homonyme ne lui prête plus sa Schicht ; sans maId de session, rien ne lui est attribué. Bureau : inchangé.
    const nurId = !p.drole && nurIchAn();
    if (nurId && !maId) return antwort("Ich weiß nicht, welche Mitarbeiter-Akte zu dir gehört.", [], { grenze: "Deine Schichten lese ich nur über deine Mitarbeiter-ID." });
    const jetzt = jetztVon(welt);
    let l = nextShifts({ weeks }, name, jetzt).filter((e) => (nurId ? meineId(e.maId, maId) : !maId || !txt(e.maId) || txt(e.maId) === maId));
    const z = p.zeit || {};
    let tagText = "";
    if (z.iso) { l = l.filter((e) => isoDay(e.start) === z.iso); tagText = isoLabel(z.iso); }
    else if (Number.isInteger(z.wochentag)) {
      const basis = z.naechsteWoche ? new Date(jetzt.getTime() + 7 * 864e5) : jetzt;
      const wi = weekIndexForDate({ weeks }, basis); const wk = wi >= 0 ? weeks[wi] : null;
      let d = wk ? tagVonWeek(wk, z.wochentag) : null; if (d && !z.naechsteWoche && isoDay(d) < isoDay(jetzt)) d = new Date(d.getTime() + 7 * 864e5);   // S1 25.12 : am Donnerstag nach « Montag » gefragt : der nächste, nicht der vergangene
      const iso = d ? isoDay(d) : null;
      l = iso ? l.filter((e) => isoDay(e.start) === iso) : [];
      tagText = d ? tagLabel(d) : WT[z.wochentag];
    }
    const zeile = (e, mitTag = true) => {
      const spur = spurVon(e.spur) || spurDesKastens(weeks[e.wi], e.block);
      const zeit = e.von && e.bis ? `${e.von}–${e.bis}` : txt(e.uhrzeit);
      return `${mitTag ? `${tagLabel(e.start)}, ` : ""}${zeit ? `${zeit}, ` : ""}${e.baustelle}${spur ? ` (${SPUREN[spur].name})` : ""}${e.funktion ? ` als ${e.funktion}` : ""}${hat(p, ABSICHT.WO) && txt(e.tp) ? ` · Treffpunkt: ${txt(e.tp)}` : ""}${e.unbestaetigt ? " · noch nicht bestätigt" : ""}`;
    };
    if (!l.length) return nurId && nextShifts({ weeks }, name, jetzt).some((e) => e && !txt(e.maId)) ? antwort("Deine Schichten: nicht gelesen.", [], { ziel, grenze: "Im Plan steht dein Name ohne Mitarbeiter-ID — Schichten ordne ich dir nur über deine ID zu." }) : antwort(tagText ? `${tagText}: Für dich ist keine Schicht eingeplant.` : "Für dich ist gerade keine weitere Schicht eingeplant.", [], { ziel });   // R-MA1 (ma:sicht_nur_ich_1219) : case à son nom sans maId → « nicht gelesen », jamais « keine Schicht »
    const erste = l[0];
    const kopf = tagText ? `${tagText}: ${zeile(erste, false)}.` : `Deine nächste Schicht: ${zeile(erste)}.`;
    return antwort(kopf, l.slice(1, 6).map((e) => ({ text: zeile(e) })), { ziel });
  },
};

const wochenplan = {
  id: "wochenplan", titel: "Wochenplan", ansicht: "plan", quelle: "Wochenplan", ueberblick: false,
  beispiel: "Wie sieht der Wochenplan aus?",
  objekte: {
    de: ["wochenplan", "dienstplan", "einsatzplan", "schichtplan", "plan der woche", "schicht", "einsatz", "einsatze", "wer arbeitet", "wer ist im einsatz", "wer ist eingeplant", "eingeplant", "fruhschicht", "spatschicht", "nachtschicht", "tagschicht", "wochenplann", "wochnplan", "dienstpaln"],
    fr: ["planning", "plan de la semaine", "planning hebdo", "qui travaille", "qui est planifie", "planifie", "planifies", "service de nuit", "equipe du matin", "equipe de nuit", "equipe du soir", "poste du matin", "les services", "les schichten"],
    en: ["weekly plan", "schedule", "roster", "rota", "who is working", "who works", "early shift", "late shift", "night shift", "shifts"],
    tr: ["haftalik plan", "vardiya plani", "kim calisiyor", "gece vardiyasi", "sabah vardiyasi", "vardiyalar"],
    pl: ["plan tygodnia", "grafik", "harmonogram", "kto pracuje", "zmiana nocna", "zmiana poranna", "zmiany"],
    ro: ["plan saptamanal", "program", "cine lucreaza", "tura de noapte", "tura de dimineata", "ture"],
  },
  leser(p, welt) {
    const w = wocheWahl(p, welt);
    if (!w) return nichtGemessen(this.titel, PLAN);
    if (!w.week) return antwort("Für diese Woche gibt es noch keinen Wochenplan.", [], { ziel: PLAN });
    const week = w.week;
    let E = weekEinsaetze(week).filter(geplanteSchicht);
    if (w.spur) E = E.filter((e) => spurDesKastens(week, e.block) === w.spur);
    const spurText = w.spur ? ` (${SPUREN[w.spur].name})` : "";
    if (w.tag != null) {
      E = E.filter((e) => e.tag === w.tag);
      const kaesten = new Map();
      for (const e of E) {
        if (!kaesten.has(e.block)) kaesten.set(e.block, { baustelle: e.baustelle, uhrzeit: txt(e.uhrzeit), spur: spurDesKastens(week, e.block), namen: [] });
        kaesten.get(e.block).namen.push(e.name);
      }
      const tag = tagLabel(tagVonWeek(week, w.tag));
      const personen = new Set(E.map((e) => txt(e.maId) || txt(e.name).toLowerCase())).size;
      if (!E.length) return antwort(`${tag}${spurText}: niemand ist eingeplant.`, [], { ziel: PLAN });
      return antwort(`${tag}${spurText}: ${zahlWort(personen, "Person", "Personen")} im Einsatz.`,
        [...kaesten.values()].map((k) => ({ text: `${k.baustelle}${k.spur ? ` · ${SPUREN[k.spur].kurz}` : ""}${k.uhrzeit ? ` · ${k.uhrzeit}` : ""}: ${k.namen.join(", ")}`, ziel: PLAN })), { ziel: PLAN });
    }
    const personen = new Set(E.map((e) => txt(e.maId) || txt(e.name).toLowerCase())).size;
    const baustellen = new Set(E.map((e) => e.baustelle)).size;
    const zeilen = [];
    for (let d = 0; d < 7; d++) {
      const n = new Set(E.filter((e) => e.tag === d).map((e) => txt(e.maId) || txt(e.name).toLowerCase())).size;
      if (n) zeilen.push({ text: `${tagLabel(tagVonWeek(week, d))}: ${zahlWort(n, "Person", "Personen")}`, ziel: PLAN });
    }
    if (!w.spur) {
      for (const c of ["F", "T", "S", "N"]) {
        const n = E.filter((e) => spurDesKastens(week, e.block) === c).length;
        if (n) zeilen.push({ text: `${SPUREN[c].name}: ${zahlWort(n, "Einsatz", "Einsätze")}`, ziel: PLAN });
      }
    }
    const offen = (offenePosten(week) || []).reduce((s, x) => s + x.offen.reduce((t, o) => t + o.anzahl, 0), 0);
    const problem = problemSchichten(week).length;
    if (offen) zeilen.push({ text: `Posten ohne Person: ${offen}`, ziel: PLAN });
    if (problem) zeilen.push({ text: `Schichten auf Problem: ${problem}`, ziel: PLAN });
    return antwort(`${wochenName(week)}${spurText}: ${zahlWort(E.length, "Einsatz", "Einsätze")}, ${zahlWort(personen, "Person", "Personen")} auf ${zahlWort(baustellen, "Baustelle", "Baustellen")}.`, zeilen, { ziel: PLAN, max: 14 });
  },
};

// ------------------------------------------------------------
//  ABWESENHEIT, ANTRÄGE.
// ------------------------------------------------------------
const ABW_STATUS = { eingereicht: "eingereicht", beantragt: "eingereicht", in_pruefung: "in Prüfung", pruefung: "in Prüfung", rueckfrage: "Rückfrage", kollege: "wartet auf Kollegen", genehmigt: "genehmigt", abgelehnt: "abgelehnt" };
const abwStatus = (s) => ABW_STATUS[txt(s)] || txt(s) || "eingereicht";
const lebend = (a) => a && !a.deletedAt && !a.geloescht;

const abwesenheit = {
  id: "abwesenheit", titel: "Abwesenheiten", ansicht: ["abwesenheiten", "urlaubverw"],
  // I150e (clé fix:assistent_ma_abwesend_1219, AUS = les deux textes d'avant) : AN, ni « Urlaub » ni « Krankmeldung » à l'écran.
  get quelle() { return nurAbwesendAn() ? "Anträge (Abwesenheiten)" : "Anträge (Urlaub, Krankmeldung)"; },
  get beispiel() { return nurAbwesendAn() ? "Welche Abwesenheiten sind offen?" : "Welche Urlaubsanträge sind offen?"; },
  objekte: {
    de: ["abwesenheit", "abwesenheiten", "abwesend", "urlaub", "urlaubsantrag", "urlaubsantrage", "krankmeldung", "krankmeldungen", "krank", "frei", "wer ist abwesend", "wer hat urlaub", "wer ist krank", "fehlzeit", "fehlzeiten", "urlab", "urluab", "abwesenhiet"],
    fr: ["absence", "absences", "absent", "absents", "conge", "conges", "vacances", "demande de conge", "arret maladie", "malade", "qui est absent"],
    en: ["absence", "absences", "absent", "vacation", "holiday", "leave request", "sick leave", "sick note", "who is off"],
    tr: ["izin", "izinler", "devamsizlik", "hastalik raporu", "kim izinli"],
    pl: ["nieobecnosc", "nieobecnosci", "urlop", "wniosek urlopowy", "zwolnienie lekarskie", "kto ma urlop"],
    ro: ["absenta", "absente", "concediu", "cerere de concediu", "concediu medical", "cine e absent"],
  },
  leser(p, welt) {
    const ziel = zielIn(p.drole, ["abwesenheiten", "urlaubverw"]);
    const A = welt && welt.antraege;
    if (!Array.isArray(A)) return nichtGemessen(this.titel, ziel);
    const heute = heuteIso(welt);
    const abw = A.filter((a) => lebend(a) && (a.typ === "urlaub" || a.typ === "krank"));
    if (nurAbwesendAn()) return abwesenheitOhneGrund(p, welt, abw, ziel, heute);   // I150e : AN, « abwesend » seulement, aucun compteur par motif
    const offen = abw.filter((a) => abwesenheitUnentschieden(a.status));
    const offenUrlaub = offen.filter((a) => a.typ === "urlaub");
    const offenKrank = offen.filter((a) => a.typ === "krank").length;
    const urlaubZeile = (a) => ({ text: `Urlaub: ${txt(a.name) || "—"}, ${spanne(a.von, a.bis)} (${abwStatus(a.status)})`, ziel });
    const offenZeilen = [...offenUrlaub.map(urlaubZeile), ...(offenKrank ? [{ text: `Krankmeldungen in Prüfung: ${offenKrank}`, ziel }] : [])];
    if (p.ueberblick) return antwort(`Abwesenheiten: ${zahlWort(offen.length, "Antrag", "Anträge")} offen`, offenZeilen, { ziel });
    const imZeitraum = (a, iso) => txt(a.von).slice(0, 10) <= iso && txt(a.bis || a.von).slice(0, 10) >= iso;
    const tag = (p.zeit && p.zeit.iso) || heute;
    const urlaubHeute = abw.filter((a) => a.typ === "urlaub" && txt(a.status) === "genehmigt" && imZeitraum(a, tag));
    const krankHeute = abw.filter((a) => a.typ === "krank" && !["abgelehnt", "zurueckgezogen", "storniert"].includes(txt(a.status)) && imZeitraum(a, tag)).length;
    const grenze = "Krankmeldungen nenne ich nur als Zahl, ohne Namen und ohne Grund.";
    if (hat(p, ABSICHT.WER) || /abwesend|absent|off\b|izinli|nieobecn/.test(String(p.text || "").toLowerCase())) {
      return antwort(`${isoLabel(tag)}: ${zahlWort(urlaubHeute.length, "Person", "Personen")} im Urlaub${krankHeute ? `, ${krankHeute} krank gemeldet` : ""}.`,
        urlaubHeute.map((a) => ({ text: `${txt(a.name)}: Urlaub ${spanne(a.von, a.bis)}`, ziel })), { ziel, grenze });
    }
    if (hat(p, ABSICHT.WANN)) {
      const kommend = abw.filter((a) => a.typ === "urlaub" && txt(a.status) === "genehmigt" && txt(a.bis || a.von).slice(0, 10) >= heute)
        .sort((a, b) => txt(a.von).localeCompare(txt(b.von)));
      return antwort(`Genehmigte Urlaube ab heute: ${kommend.length}.`, kommend.map((a) => ({ text: `${txt(a.name)}: ${spanne(a.von, a.bis)}`, ziel })), { ziel, grenze });
    }
    const entschieden = abw.filter((a) => a.typ === "urlaub" && ["genehmigt", "abgelehnt"].includes(txt(a.status)) && txt(a.bis || a.von).slice(0, 10) >= heute);
    const zeilen = [...offenZeilen, ...entschieden.slice(0, 6).map(urlaubZeile)];
    if (!offen.length) return antwort(`Abwesenheiten: kein Antrag offen. ${zahlWort(urlaubHeute.length, "Person ist", "Personen sind")} heute im Urlaub.`, entschieden.slice(0, 8).map(urlaubZeile), { ziel, grenze });
    return antwort(`Abwesenheiten: ${zahlWort(offen.length, "Antrag", "Anträge")} offen (${offenUrlaub.length} Urlaub, ${offenKrank} Krankmeldung${offenKrank === 1 ? "" : "en"}).`, zeilen, { ziel, grenze });
  },
};

const antraege = {
  id: "antraege_sonstige", titel: "Anträge (Tausch, Vorschuss)", ansicht: "antr", quelle: "Anträge (Schicht-Tausch, Vorschuss)",
  beispiel: "Welche Schicht-Tausch-Anträge sind offen?",
  objekte: {
    de: ["antrag", "antrage", "antraege", "schichttausch", "schicht tausch", "tausch", "tauschantrag", "vorschuss", "vorschussantrag", "offene antrage", "antarg", "antrage offen"],
    fr: ["demande", "demandes", "echange de schicht", "echange de service", "echange", "avance", "avance sur salaire"],
    en: ["request", "requests", "shift swap", "swap", "advance", "advance request"],
    tr: ["talep", "talepler", "vardiya degisimi", "avans"],
    pl: ["wniosek", "wnioski", "zamiana zmiany", "zaliczka"],
    ro: ["cerere", "cereri", "schimb de tura", "avans"],
  },
  leser(p, welt) {
    const ziel = { view: "antr" };
    const L = quelleVon(welt, "betriebSonstigeAntraege");
    if (!Array.isArray(L)) return nichtGemessen(this.titel, ziel);
    const sicht = antraegeFuer(L.filter(lebend), p.drole);
    const warten = sicht.filter((a) => antragWartetAufEntscheidung(a.status));
    const geste = sicht.filter((a) => antragOffen(a.status) && txt(a.status) === "genehmigt");
    const zeile = (a) => ({ text: `${typInfo(a.typ).label}: ${txt(a.name) || "—"} — ${statusInfo(a.status).label}`, ziel });
    const zeilen = [...warten.map(zeile), ...geste.map((a) => ({ text: `${typInfo(a.typ).label}: ${txt(a.name) || "—"} — genehmigt, ${a.typ === "tausch" ? "noch nicht im Plan umgesetzt" : "noch nicht abgeschlossen"}`, ziel }))];
    if (p.ueberblick) return antwort(`Anträge: ${zahlWort(warten.length + geste.length, "Antrag wartet", "Anträge warten")}`, zeilen, { ziel });
    const tausch = warten.filter((a) => a.typ === "tausch").length;
    return antwort(`Anträge: ${zahlWort(warten.length, "Antrag wartet", "Anträge warten")} auf Entscheidung (${tausch} Schicht-Tausch, ${warten.length - tausch} Vorschuss)${geste.length ? `, ${geste.length} genehmigt und noch umzusetzen` : ""}.`,
      zeilen, { ziel, grenze: "Beträge nenne ich nicht; sie stehen im Antrag selbst." });
  },
};

const zeitmeldung = {
  id: "zeitmeldung", titel: "Zeitmeldungen", ansicht: "antr", quelle: "Anträge (Nachmeldung, Reklamation)",
  beispiel: "Welche Stunden-Reklamationen sind offen?",
  objekte: {
    de: ["zeitmeldung", "zeitmeldungen", "nachmeldung", "nachmeldungen", "tag nachgemeldet", "reklamation", "reklamationen", "stundenreklamation", "stunden reklamation", "zeiten bestreiten", "nachmeldng", "reklamtion"],
    fr: ["declaration de jour", "jour non planifie", "reclamation", "reclamations", "reclamation d heures", "contestation des heures"],
    en: ["late report", "unplanned day", "hours complaint", "time complaint", "time claim"],
    tr: ["saat itirazi", "sonradan bildirim", "gun bildirimi"],
    pl: ["reklamacja godzin", "zgloszenie dnia", "reklamacja"],
    ro: ["reclamatie ore", "reclamatie", "zi nedeclarata"],
  },
  leser(p, welt) {
    const ziel = { view: "antr" };
    const A = welt && welt.antraege;
    if (!Array.isArray(A)) return nichtGemessen(this.titel, ziel);
    const ZU = ["genehmigt", "angenommen", "erledigt", "abgelehnt", "storniert", "zurueckgezogen"];
    const l = A.filter((a) => lebend(a) && istZeitMeldung(a.typ));
    const offen = l.filter((a) => !ZU.includes(txt(a.status)));
    const zeilen = offen.map((a) => ({ text: `${(ZEIT_MELDUNG_META[a.typ] || {}).label || a.typ}: ${txt(a.name) || "—"}${kurzDatum(a.datum || a.von) ? `, ${kurzDatum(a.datum || a.von)}` : ""} — ${zeitMeldungStatus(a).text}`, ziel }));
    if (p.ueberblick) return antwort(`Zeitmeldungen: ${zahlWort(offen.length, "Meldung", "Meldungen")} offen`, zeilen, { ziel });
    const n = offen.filter((a) => a.typ === "nachmeldung").length;
    return antwort(`Zeitmeldungen: ${zahlWort(offen.length, "Meldung wartet", "Meldungen warten")} auf Prüfung (${n} Nachmeldung${n === 1 ? "" : "en"}, ${offen.length - n} Reklamation${offen.length - n === 1 ? "" : "en"}).`, zeilen, { ziel });
  },
};

export const MA_ABWESEND_SCHALTER = "fix:assistent_ma_abwesend_1219";
// I150e (19.12.2026) : la clé vaut pour TOUS les profils (règle du Chef : jamais de motif d'absence à l'écran, seulement
// « abwesend », aucun compteur par motif). AUS (absente, "aus", "AUS", "", false) : les réponses d'avant, à l'octet.
export function nurAbwesendAn() { try { return schalterAn(MA_ABWESEND_SCHALTER) === true; } catch { return false; } }
const AUS_ZU = ["abgelehnt", "zurueckgezogen", "storniert"];
/** Le domaine « Abwesenheiten » sous la clé : chaque absence (Urlaub comme Krankmeldung) se dit « abwesend », avec son nom
 *  (le bureau planifie avec), sa période et son statut ; jamais le motif ; un seul compteur, toutes absences confondues. */
function abwesenheitOhneGrund(p, welt, abw, ziel, heute) {
  const offen = abw.filter((a) => abwesenheitUnentschieden(a.status));
  const zeile = (a) => ({ text: `Abwesend: ${txt(a.name) || "—"}, ${spanne(a.von, a.bis)} (${abwStatus(a.status)})`, ziel });
  const grenze = "Abwesenheiten nenne ich ohne Grund.";
  if (p.ueberblick) return antwort(`Abwesenheiten: ${zahlWort(offen.length, "Antrag", "Anträge")} offen`, offen.map(zeile), { ziel });
  const imZeitraum = (a, iso) => txt(a.von).slice(0, 10) <= iso && txt(a.bis || a.von).slice(0, 10) >= iso;
  const gilt = (a) => (a.typ === "urlaub" ? txt(a.status) === "genehmigt" : !AUS_ZU.includes(txt(a.status)));
  const tag = (p.zeit && p.zeit.iso) || heute;
  const heuteWeg = abw.filter((a) => gilt(a) && imZeitraum(a, tag));
  if (hat(p, ABSICHT.WER) || /abwesend|absent|off\b|izinli|nieobecn/.test(String(p.text || "").toLowerCase())) {
    return antwort(`${isoLabel(tag)}: ${zahlWort(heuteWeg.length, "Person", "Personen")} abwesend.`,
      heuteWeg.map((a) => ({ text: `${txt(a.name)}: abwesend ${spanne(a.von, a.bis)}`, ziel })), { ziel, grenze });
  }
  if (hat(p, ABSICHT.WANN)) {
    const kommend = abw.filter((a) => gilt(a) && txt(a.bis || a.von).slice(0, 10) >= heute).sort((a, b) => txt(a.von).localeCompare(txt(b.von)));
    return antwort(`Abwesenheiten ab heute: ${kommend.length}.`, kommend.map((a) => ({ text: `${txt(a.name)}: abwesend ${spanne(a.von, a.bis)}`, ziel })), { ziel, grenze });
  }
  const entschieden = abw.filter((a) => ["genehmigt", "abgelehnt"].includes(txt(a.status)) && txt(a.bis || a.von).slice(0, 10) >= heute);
  if (!offen.length) return antwort(`Abwesenheiten: kein Antrag offen. ${zahlWort(heuteWeg.length, "Person ist", "Personen sind")} heute abwesend.`, entschieden.slice(0, 8).map(zeile), { ziel, grenze });
  return antwort(`Abwesenheiten: ${zahlWort(offen.length, "Antrag", "Anträge")} offen.`, [...offen.map(zeile), ...entschieden.slice(0, 6).map(zeile)], { ziel, grenze });
}
const meineAntraege = {
  id: "meine_antraege", titel: "Meine Anträge", ansicht: null, quelle: "Anträge (eigene)", ueberblick: false,
  get beispiel() { return nurAbwesendAn() ? "Ist meine Abwesenheit genehmigt?" : "Ist mein Urlaub genehmigt?"; },   // I150e
  objekte: {
    de: ["mein urlaub", "meinen urlaub", "mein antrag", "meine antrage", "mein urlaubsantrag", "meine nachmeldung", "meine reklamation", "ist mein urlaub"],
    fr: ["mon conge", "mes conges", "ma demande", "mes demandes", "ma reclamation"],
    en: ["my vacation", "my leave", "my request", "my requests"],
    tr: ["iznim", "benim iznim", "talebim", "taleplerim"],
    pl: ["moj urlop", "moj wniosek", "moje wnioski"],
    ro: ["concediul meu", "cererea mea", "cererile mele"],
  },
  leser(p, welt) {
    const A = welt && welt.antraege;
    if (!Array.isArray(A)) return nichtGemessen(this.titel, null);
    const name = personName(p), maId = personMaId(p);
    if (!name && !maId) return antwort("Ich weiß nicht, unter welchem Namen deine Anträge stehen.", []);
    // I157c (clé ma:sicht_nur_ich_1219, AUS = hier) : pour le Mitarbeiter, un Antrag sans maId n'est jamais le sien (pas de nom seul).
    const nurId = !p.drole && nurIchAn();
    if (nurId && !maId) return antwort("Ich weiß nicht, welche Mitarbeiter-Akte zu dir gehört.", [], { grenze: "Deine Anträge lese ich nur über deine Mitarbeiter-ID." });
    const S = quelleVon(welt, "betriebSonstigeAntraege");
    const meine = [...A, ...(Array.isArray(S) ? S : [])].filter((a) => lebend(a) && (nurId ? meineId(a.maId || a.mitarbeiterId, maId) : fuerMich(a, name, maId)))
      .sort((a, b) => txt(b.createdAt || b.erstellt).localeCompare(txt(a.createdAt || a.erstellt)));
    const krank = meine.filter((a) => a.typ === "krank").length;
    // I150e (clé fix:assistent_ma_abwesend_1219, AUS = la réponse d'hier) : pour tous les profils, jamais le motif d'une absence,
    // même la sienne — « Abwesend » seulement, aucun compteur par motif (règle du Chef).
    const nurAbwesend = nurAbwesendAn();
    const zeilen = meine.filter((a) => nurAbwesend || a.typ !== "krank").slice(0, 10).map((a) => {
      if (nurAbwesend && (a.typ === "urlaub" || a.typ === "krank")) return { text: `Abwesend ${spanne(a.von, a.bis)}: ${abwStatus(a.status)}` };
      if (a.typ === "urlaub") return { text: `Urlaub ${spanne(a.von, a.bis)}: ${abwStatus(a.status)}` };
      if (istZeitMeldung(a.typ)) return { text: `${ZEIT_MELDUNG_META[a.typ].label}: ${zeitMeldungStatus(a).text}` };
      return { text: `${typInfo(a.typ).label}: ${statusInfo(a.status).label}` };
    });
    if (krank && !nurAbwesend) zeilen.push({ text: `Krankmeldungen: ${krank}` });
    if (!zeilen.length) return antwort("Von dir liegt kein Antrag vor.", []);
    const offen = meine.filter((a) => (a.typ === "urlaub" || a.typ === "krank") ? abwesenheitUnentschieden(a.status) : antragWartetAufEntscheidung(a.status)).length;
    return antwort(`Deine Anträge: ${zahlWort(offen, "wartet", "warten")} noch auf eine Antwort.`, zeilen);
  },
};

// ------------------------------------------------------------
//  ZEIT : BESTÄTIGUNG, ZEITBEFUND.
// ------------------------------------------------------------
const objText = (o) => [txt(o && (o.name || o.person)), txt(o && o.baustelle), kurzDatum(o && o.tag)].filter(Boolean).join(" · ");

const bestaetigung = {
  id: "bestaetigung", titel: "Schicht-Bestätigungen", ansicht: ["unbest", "bestaetigungen"], quelle: "Bestätigungen (Liste der Koordination)",
  beispiel: "Welche Schichten sind noch nicht bestätigt?",
  objekte: {
    de: ["bestatigung", "bestatigungen", "unbestatigt", "nicht bestatigt", "noch nicht bestatigt", "schicht bestatigt", "zusage", "zusagen", "ruckmeldung", "bestaetigung", "bestatigt", "bestatgung"],
    fr: ["confirmation", "confirmations", "non confirme", "non confirmee", "non confirmees", "non confirmes", "pas confirme", "heures non confirmees"],
    en: ["confirmation", "confirmations", "unconfirmed", "not confirmed"],
    tr: ["onay", "onaylanmamis", "teyit"],
    pl: ["potwierdzenie", "niepotwierdzone", "niepotwierdzona"],
    ro: ["confirmare", "neconfirmat", "neconfirmate"],
  },
  leser(p, welt) {
    const ziel = zielIn(p.drole, ["unbest", "bestaetigungen"]);
    const file = welt && welt.file;
    if (!file) return nichtGemessen(this.titel, ziel);
    let l = quelleLesen(file.schichtUnbestaetigt);
    if (l.art === "stumm") l = quelleLesen(file.bestaetigungOffen);
    if (l.art === "stumm") return nichtGemessen(this.titel, ziel);
    const n = l.art === "zahl" ? l.zahl : l.liste.length;
    const zeilen = l.art === "liste" ? l.liste.map((o) => ({ text: objText(o) || "Schicht ohne Namen", ziel })) : [];
    if (p.ueberblick) return antwort(`Bestätigungen: ${zahlWort(n, "Schicht", "Schichten")} nicht bestätigt`, n ? (zeilen.length ? zeilen : [{ text: `${n} offen`, ziel }]) : [], { ziel });
    if (!n) return antwort("Alle geplanten Schichten sind bestätigt.", [], { ziel });
    return antwort(`${zahlWort(n, "Schicht ist", "Schichten sind")} vom Mitarbeiter noch nicht bestätigt.`, zeilen, { ziel });
  },
};

const ZB_ART = { ist: "Ist-Zeit fehlt (Stundenzettel)", ist_entscheidung: "Ist-Zeit nicht entschieden", praesenz: "Anwesenheit offen", abwesenheitsgrund: "Abwesenheitsgrund fehlt" };

const zeitbefund = {
  id: "zeitbefund", titel: "Ist-Zeiten und Stundenzettel", ansicht: "durchfuehrung", quelle: "Zeitbefunde",
  beispiel: "Welche Ist-Zeiten sind offen?",
  objekte: {
    de: ["zeitbefund", "zeitbefunde", "ist zeit", "ist zeiten", "istzeit", "istzeiten", "stundenzettel", "stunden", "arbeitszeit", "arbeitszeiten", "anwesenheit", "prasenz", "stundenzetel", "studenzettel", "isttzeit"],
    fr: ["heures reelles", "heure reelle", "feuille d heures", "feuilles d heures", "releve d heures", "temps de travail", "presence", "heures"],
    en: ["actual time", "actual hours", "timesheet", "timesheets", "working hours", "attendance", "hours"],
    tr: ["gercek saat", "puantaj", "calisma saatleri", "yoklama", "saatler"],
    pl: ["czas rzeczywisty", "karta czasu pracy", "godziny pracy", "obecnosc", "godziny"],
    ro: ["ore reale", "foaie de pontaj", "pontaj", "ore lucrate", "prezenta", "ore"],
  },
  leser(p, welt) {
    const ziel = { view: "durchfuehrung" };
    const Z = quelleVon(welt, "betriebZeitbefunde");
    if (!Z || typeof Z !== "object") return nichtGemessen(this.titel, ziel);
    const heute = heuteIso(welt);
    const von = `${heute.slice(0, 8)}01`;
    const liste = (Array.isArray(Z) ? Z : Object.values(Z)).filter((zb) => zb && txt(zb.tag) >= von && txt(zb.tag) <= heute);
    const faelle = [];
    for (const zb of liste) {
      for (const f of wasFehlt(zb)) if (ZB_ART[f]) faelle.push({ art: f, name: txt(zb.person && zb.person.name) || "—", tag: txt(zb.tag) });
    }
    faelle.sort((a, b) => a.tag.localeCompare(b.tag) || a.name.localeCompare(b.name));
    const zeilen = faelle.map((f) => ({ text: `${f.name}, ${isoLabel(f.tag)}: ${ZB_ART[f.art]}`, ziel }));
    const ist = faelle.filter((f) => f.art === "ist").length;
    const ent = faelle.filter((f) => f.art === "ist_entscheidung").length;
    if (p.ueberblick) return antwort(`Ist-Zeiten: ${zahlWort(faelle.length, "Punkt", "Punkte")} offen im ${MONATE[+heute.slice(5, 7) - 1]}`, zeilen, { ziel });
    if (!faelle.length) return antwort(`Ob im ${MONATE[+heute.slice(5, 7) - 1]} noch Ist-Zeiten offen sind, sehe ich hier nicht. Frag bitte: Welche Ist-Zeiten fehlen noch?`, [], { ziel });   // diese Quelle trägt nur Herkunft und Korrekturen : leer heißt nicht « alles da » (A5, 24.12)
    return antwort(`Ist-Zeiten im ${MONATE[+heute.slice(5, 7) - 1]}: ${ist} ohne Ist-Zeit auf dem Stundenzettel, ${ent} nicht entschieden, ${faelle.length - ist - ent} weitere offen.`, zeilen, { ziel });
  },
};

// ------------------------------------------------------------
//  DURCHFÜHRUNG, BAUTAGEBUCH, TAGESBERICHT, BERICHTE.
// ------------------------------------------------------------
const durchfuehrung = {
  id: "durchfuehrung", titel: "Durchführung", ansicht: "durchfuehrung", quelle: "Durchführung (Konstat) und Wochenplan",
  beispiel: "Welche Schichten sind noch nicht als durchgeführt bestätigt?",
  objekte: {
    de: ["durchfuhrung", "durchgefuhrt", "nicht durchgefuhrt", "konstat", "konstatiert", "ohne konstat", "durchfuehrung", "durchfurung", "duchfuhrung"],
    fr: ["realisation", "realise", "realisee", "constat", "constats", "service effectue", "non effectue"],
    en: ["completion", "completed shifts", "carried out", "not carried out"],
    tr: ["gerceklesme", "yapildi mi", "tamamlanan vardiya"],
    pl: ["wykonanie", "wykonane", "niewykonane"],
    ro: ["executare", "executat", "neexecutat", "realizare"],
  },
  leser(p, welt) {
    const ziel = { view: "durchfuehrung" };
    const state = quelleVon(welt, "betriebDurchfuehrung");
    const w = wocheWahl({ ...p, zeit: p.zeit && p.zeit.naechsteWoche ? p.zeit : null }, welt);
    if (!state || !w) return nichtGemessen(this.titel, ziel);
    if (!w.week) return antwort("Für diese Woche gibt es noch keinen Wochenplan.", [], { ziel });
    const liste = arbeitsliste(w.week, state, jetztVon(welt), weekEinsaetze(w.week));
    const b = durchBilanz(liste);
    const offen = liste.filter((z) => z.status !== "durchgefuehrt" && z.status !== "nicht_durchgefuehrt");
    const zeilen = offen.map((z) => ({ text: `${tagLabel(z.datum)} · ${z.baustelle}: ${z.name}`, ziel }));
    if (p.ueberblick) return antwort(`Durchführung: ${zahlWort(b.offen, "Schicht", "Schichten")} ohne Konstat`, zeilen, { ziel });
    if (!b.faellig) return antwort(`${wochenName(w.week)}: noch keine Schicht ist beendet.`, [], { ziel });
    return antwort(`${wochenName(w.week)}: ${b.offen} von ${zahlWort(b.faellig, "beendeten Schicht", "beendeten Schichten")} ohne Konstat (${b.durchgefuehrt} durchgeführt, ${b.nichtDurchgefuehrt} nicht durchgeführt).`, zeilen, { ziel });
  },
};

const bautagebuch = {
  id: "bautagebuch", titel: "Bautagebuch", ansicht: ["dokumentation", "durchfuehrung"], quelle: "Bautagebuch und Wochenplan",
  beispiel: "Wie steht das Bautagebuch diese Woche?",
  objekte: {
    de: ["bautagebuch", "bautagebucher", "bautagebuch fehlt", "behinderung", "behinderungen", "baubuch", "bautagebuh", "bautagbuch"],
    fr: ["journal de chantier", "journaux de chantier", "cahier de chantier", "entrave", "entraves"],
    en: ["site diary", "construction diary", "site log", "obstruction"],
    tr: ["santiye gunlugu", "insaat gunlugu", "engel"],
    pl: ["dziennik budowy", "utrudnienie"],
    ro: ["jurnal de santier", "impiedicare"],
  },
  leser(p, welt) {
    const ziel = zielIn(p.drole, ["dokumentation", "durchfuehrung"]);
    const B = quelleVon(welt, "betriebBautagebuch");
    if (B && B.aus) return antwort("Das Bautagebuch ist in dieser App nicht eingeschaltet.", [], { ziel });
    const w = wocheWahl({ ...p, zeit: null }, welt);
    if (!Array.isArray(B) || !w) return nichtGemessen(this.titel, ziel);
    if (!w.week) return antwort("Für diese Woche gibt es noch keinen Wochenplan.", [], { ziel });
    const heute = heuteIso(welt);
    const hatEintrag = new Set(B.map((e) => `${txt(e.week_tag)}|${e.block}|${e.tag_index}`));
    const fehlt = blockDays(w.week).filter((b) => {
      const d = tagVonWeek(w.week, b.tag);
      return d && isoDay(d) < heute && !istAbgesagt(b) && !hatEintrag.has(`${txt(w.week.tag)}|${b.block}|${b.tag}`);
    });
    const behinderungen = B.reduce((s, e) => s + (Array.isArray(e.behinderungen) ? e.behinderungen.length : 0), 0);
    const zeilen = fehlt.map((b) => ({ text: `${tagLabel(tagVonWeek(w.week, b.tag))} · ${b.name}: kein Bautagebuch`, ziel }));
    if (p.ueberblick) return antwort(`Bautagebuch: ${zahlWort(fehlt.length, "Tag", "Tage")} ohne Eintrag`, zeilen, { ziel });
    return antwort(`${wochenName(w.week)}: ${zahlWort(fehlt.length, "Baustellentag", "Baustellentage")} ohne Bautagebuch.${behinderungen ? ` In den letzten 14 Tagen ${zahlWort(behinderungen, "Behinderung", "Behinderungen")} gemeldet.` : ""}`, zeilen, { ziel });
  },
};

const tagesbericht = {
  id: "mein_tagesbericht", titel: "Mein Tagesbericht", ansicht: null, quelle: "Tagesbericht (eigener Monat)",
  beispiel: "Wie vollständig ist mein Tagesbericht?",
  objekte: {
    de: ["tagesbericht", "tagesberichte", "mein tagesbericht", "tagesbericht fehlt", "tagesbricht", "tagesberciht"],
    fr: ["rapport journalier", "rapport du jour", "mon rapport journalier", "compte rendu journalier"],
    en: ["daily report", "my daily report", "day report"],
    tr: ["gunluk rapor", "gunluk raporum"],
    pl: ["raport dzienny", "moj raport dzienny"],
    ro: ["raport zilnic", "raportul meu zilnic"],
  },
  leser(p, welt) {
    const T = quelleVon(welt, "betriebTagesbericht");
    if (T && T.aus) return antwort("Der Tagesbericht ist in dieser App nicht eingeschaltet.", []);
    if (!T || typeof T !== "object") return nichtGemessen(this.titel, null);
    const heute = heuteIso(welt);
    const k = monatsKennzahlen(T, +heute.slice(0, 4), +heute.slice(5, 7), heute);
    const zeilen = (k.offeneTage || []).map((d) => ({ text: `${isoLabel(d)}: noch nicht erfasst` }));
    const monat = MONATE[+heute.slice(5, 7) - 1];
    if (p.ueberblick) return antwort(`Tagesbericht: ${zahlWort(k.offen, "Tag", "Tage")} nicht erfasst`, zeilen);
    return antwort(`Dein Tagesbericht im ${monat}: ${k.erfasst} von ${zahlWort(k.soll, "Arbeitstag", "Arbeitstagen")} erfasst, ${k.offen} offen.`, zeilen);
  },
};

const berichte = {
  id: "abteilungsberichte", titel: "Abteilungsberichte", ansicht: ["berichte", "koord"], quelle: "Koordination (Berichte)",
  beispiel: "Welche Berichte sind noch nicht bearbeitet?",
  objekte: {
    de: ["bericht", "berichte", "abteilungsbericht", "abteilungsberichte", "wochenbericht", "kritischer bericht", "berichte offen", "berrichte", "berihct"],
    fr: ["rapport", "rapports", "rapport de service", "rapports des services", "rapport critique"],
    en: ["report", "reports", "department report", "critical report"],
    tr: ["rapor", "raporlar", "departman raporu"],
    pl: ["raport", "raporty", "raport dzialu"],
    ro: ["raport departament", "rapoarte", "raport critic"],
  },
  leser(p, welt) {
    const ziel = zielIn(p.drole, ["berichte", "koord"]);
    const K = quelleVon(welt, "betriebKoordination");
    if (!K || !Array.isArray(K.berichte)) return nichtGemessen(this.titel, ziel);
    const roh = String(p.text || "").toLowerCase();
    if (/keinen? bericht|bericht fehlt|berichte fehlen/.test(roh) && /abteilung/.test(roh)) {   // SMART-1 26.12 : wer hat keinen abgegeben. Nur was da ist und was nicht ; eine Pflicht führt die App nicht.
      const wann = /letzte|vorige|vergangene/.test(roh) ? -7 : 0, d = new Date(`${heuteIso(welt)}T12:00:00Z`); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7) + wann);
      const von = d.toISOString().slice(0, 10); d.setUTCDate(d.getUTCDate() + 6); const bis = d.toISOString().slice(0, 10);
      const da = new Set(K.berichte.filter((b) => b && String(b.datum || "").slice(0, 10) >= von && String(b.datum || "").slice(0, 10) <= bis).map((b) => b.abteilung));
      const alle = Object.keys(DROLE_LABEL).filter((k) => !["master", "chefin", "teamleiter", "mitarbeiter"].includes(k)), ohne = alle.filter((k) => !da.has(k));
      return antwort(`${wann ? "Letzte" : "Diese"} Woche: ${zahlWort(ohne.length, "Abteilung", "Abteilungen")} ohne Bericht, ${alle.length - ohne.length} mit Bericht.`, [...ohne.map((k) => ({ text: `${DROLE_LABEL[k]}: kein Bericht`, ziel })), ...alle.filter((k) => da.has(k)).map((k) => ({ text: `${DROLE_LABEL[k]}: Bericht da`, ziel }))], { ziel });
    }
    const offen = K.berichte.filter((b) => b && ["neu", "in_bearbeitung"].includes(berichtStatus(b)));
    const zeilen = offen.map((b) => ({ text: `${DROLE_LABEL[b.abteilung] || txt(b.abteilung) || "—"}: ${txt(b.titel) || "ohne Titel"} (${BERICHT_STATUS_META[berichtStatus(b)].label})`, ziel }));
    if (p.ueberblick) return antwort(`Berichte: ${zahlWort(offen.length, "Bericht", "Berichte")} offen`, zeilen, { ziel });
    const neu = offen.filter((b) => berichtStatus(b) === "neu").length;
    return antwort(`Berichte: ${neu} neu, ${offen.length - neu} in Bearbeitung.`, zeilen, { ziel });
  },
};

// ------------------------------------------------------------
//  DISPOSITION : EINSATZSTEUERUNG, ENTSCHEIDUNGSLISTE, AUFGABEN.
// ------------------------------------------------------------
const STEUER_QUELLEN = [
  ["einweisungFehlt", "Einweisung fehlt vor Schicht"],
  ["abwesenheitOffen", "Abwesenheit trifft auf geplante Schicht"],
  ["maNichtPlanbar", "Mitarbeiter nicht planbar"],
  ["unterkunftFehlt", "Unterkunft fehlt"],
  ["fahrtNachPlanaenderung", "Fahrgemeinschaft nach Planänderung prüfen"],
];

const einsatzsteuerung = {
  id: "einsatzsteuerung", titel: "Einsatzsteuerung", ansicht: ["cockpit", "koord"], quelle: "Wochenplan und Liste der Koordination", ueberblick: false,
  beispiel: "Was ist in der Einsatzsteuerung zu tun?",
  objekte: {
    de: ["einsatzsteuerung", "disposition", "dispo", "zu tun", "planungsassistent", "einsatzleitung", "steuerung", "einsatzsteurung", "dispositon"],
    fr: ["pilotage des interventions", "pilotage", "disposition", "a faire dans le plan", "dispatch"],
    en: ["dispatch", "deployment control", "planning to do", "dispatching"],
    tr: ["sevk", "planlama yapilacaklar", "gorevlendirme"],
    pl: ["dyspozycja", "sterowanie", "do zrobienia w planie"],
    ro: ["dispecerat", "dispozitie", "de facut in plan"],
  },
  leser(p, welt) {
    const w = wocheWahl({ ...p, zeit: p.zeit && p.zeit.naechsteWoche ? p.zeit : null }, welt);
    if (!w) return nichtGemessen(this.titel, PLAN);
    if (!w.week) return antwort("Für diese Woche gibt es noch keinen Wochenplan.", [], { ziel: PLAN });
    const zeilen = [];
    const offen = (offenePosten(w.week) || []).reduce((s, x) => s + x.offen.reduce((t, o) => t + o.anzahl, 0), 0);
    const soll = sollLueckenDerWoche(w.week).reduce((s, x) => s + (Number(x.fehlt) || 0), 0);
    const problem = problemSchichten(w.week).length;
    if (offen) zeilen.push({ text: `Posten ohne Person: ${offen}`, ziel: PLAN });
    if (soll) zeilen.push({ text: `Unter der Sollbesetzung: ${soll}`, ziel: PLAN });
    if (problem) zeilen.push({ text: `Schichten auf Problem: ${problem}`, ziel: PLAN });
    const file = welt && welt.file; let stumm = 0;
    const zahl = (v) => { const l = quelleLesen(v); return l.art === "stumm" ? null : (l.art === "zahl" ? l.zahl : l.liste.length); };
    if (file) {
      const u = zahl(file.schichtUnbestaetigt) ?? zahl(file.bestaetigungOffen);
      if (u == null) stumm += 1; else if (u) zeilen.push({ text: `Schichten nicht bestätigt: ${u}`, ziel: zielIn(p.drole, ["unbest", "bestaetigungen"]) });
      for (const [k, t] of STEUER_QUELLEN) {
        const n = zahl(file[k]);
        if (n == null) { if (file[k] !== undefined) stumm += 1; } else if (n) zeilen.push({ text: `${t}: ${n}`, ziel: PLAN });
      }
    }
    const grenze = !file ? "Die Liste der Koordination ist noch nicht gelesen; ich zähle nur, was der Wochenplan selbst zeigt."
      : (stumm ? `${zahlWort(stumm, "Quelle ist", "Quellen sind")} nicht gemessen.` : null);
    return antwort(zeilen.length ? `${wochenName(w.week)}: ${zahlWort(zeilen.length, "Punkt", "Punkte")} in der Einsatzsteuerung.` : `${wochenName(w.week)}: in der Einsatzsteuerung ist nichts offen, soweit gelesen.`, zeilen, { ziel: PLAN, grenze });
  },
};

const entscheidungsliste = {
  id: "entscheidungsliste", titel: "Entscheidungsliste", ansicht: ["entscheidungen", "koord"], quelle: "Liste der Koordination", ueberblick: false,
  beispiel: "Was steht in der Entscheidungsliste?",
  objekte: {
    de: ["entscheidung", "entscheidungen", "entscheidungsliste", "koordination", "eskalation", "eskalationen", "radar", "koordinationscockpit", "entscheidugen", "kordination"],
    fr: ["decision", "decisions", "file des decisions", "liste des decisions", "coordination", "escalade", "escalades"],
    en: ["decision", "decisions", "decision list", "coordination", "escalation", "escalations"],
    tr: ["karar", "kararlar", "karar listesi", "koordinasyon", "eskalasyon"],
    pl: ["decyzja", "decyzje", "lista decyzji", "koordynacja", "eskalacja"],
    ro: ["decizie", "decizii", "lista de decizii", "coordonare", "escaladare"],
  },
  leser(p, welt) {
    const ziel = zielIn(p.drole, ["entscheidungen", "koord"]);
    const file = welt && welt.file;
    if (!file) return nichtGemessen(this.titel, ziel);
    const L = entscheidungenFuer(p.drole, file) || [];
    const fakten = L.filter((e) => !e.nichtGemessen);
    const stumm = L.length - fakten.length;
    const zeilen = fakten.map((e) => ({ text: `${e.text}${e.anzahl > 1 ? ` (${e.anzahl})` : ""}${e.baustelle ? ` · ${e.baustelle}` : ""}${e.tag ? ` · ${kurzDatum(e.tag)}` : ""}`, ziel: e.ziel ? { view: e.ziel, ...(e.anker ? { anker: e.anker } : {}) } : ziel }));
    return antwort(fakten.length ? `Entscheidungsliste: ${zahlWort(fakten.length, "offener Punkt", "offene Punkte")}, dringendste zuerst.` : "Entscheidungsliste: nichts offen, soweit gemessen.", zeilen,
      { ziel, grenze: stumm ? `${zahlWort(stumm, "Prüfung ist", "Prüfungen sind")} auf diesem Gerät nicht gemessen.` : null });
  },
};

const aufgaben = {
  id: "aufgaben", titel: "Aufgaben", ansicht: ["todos", "todosall"], quelle: "Koordination (Aufgaben)",
  beispiel: "Welche Aufgaben sind überfällig?",
  objekte: {
    de: ["aufgabe", "aufgaben", "todo", "todos", "meine aufgaben", "uberfallige aufgaben", "aufgabn", "aufgabenn", "aufagben"],   // Z1 train : « frist », « überfällig », « blockiert » seuls sont trop larges (Anforderungen, Monatsabschluss…)
    fr: ["tache", "taches", "mes taches", "taches en retard", "taches bloquees"],
    en: ["task", "tasks", "my tasks", "overdue", "blocked", "to do", "todo list"],
    tr: ["gorev", "gorevler", "gorevlerim", "geciken", "engellenen"],
    pl: ["zadanie", "zadania", "moje zadania", "zalegle", "zablokowane"],
    ro: ["sarcina", "sarcini", "sarcinile mele", "intarziate", "blocate"],
  },
  leser(p, welt) {
    const m = menuVon(p.drole);
    const K = quelleVon(welt, "betriebKoordination");
    const meinWort = /\b(meine|meinen|mes|my|benim|gorevlerim|moje|mele)\b/.test(String(p.text || "").toLowerCase());
    const alle = m.includes("todosall") && !meinWort;
    const ziel = { view: alle ? "todosall" : (m.includes("todos") ? "todos" : "todosall") };
    if (!K || !Array.isArray(K.todos)) return nichtGemessen(this.titel, ziel);
    const kontoId = p.kontext && p.kontext.kontoId;
    const basis = alle ? K.todos : meineTodos(K.todos, { rolle: p.drole, id: kontoId });
    const jetzt = jetztVon(welt);
    const offen = todosSortiert(basis.filter(istOffeneAufgabe));
    const ueber = offen.filter((t) => istUeberfaellig(t, jetzt));
    const block = offen.filter((t) => t.status === "blockiert");
    const zeile = (t) => {
      const f = massgeblicheFrist(t);
      return { text: `${txt(t.titel) || "Aufgabe"}${f ? ` — Frist ${kurzDatum(String(f).slice(0, 10)) || f}` : ""}${istUeberfaellig(t, jetzt) ? " (überfällig)" : ""}${t.status === "blockiert" ? " (blockiert)" : ""}${alle && t.besitzerRolle ? ` · ${DROLE_LABEL[t.besitzerRolle] || t.besitzerRolle}` : ""}`, ziel };
    };
    const wer = alle ? "Alle Aufgaben" : "Deine Aufgaben";
    if (p.ueberblick) return antwort(`${wer}: ${ueber.length} überfällig, ${block.length} blockiert`, [...ueber, ...block.filter((t) => !ueber.includes(t))].map(zeile), { ziel });
    const t = String(p.text || "").toLowerCase();
    let auswahl = offen;
    if (/uberf|überf|overdue|retard|gecik|zaleg|intarz/.test(t)) auswahl = ueber;
    else if (/blockiert|bloqu|blocked|engel|zablok|blocat/.test(t)) auswahl = block;
    else if (hat(p, ABSICHT.WANN)) auswahl = offen.filter((x) => massgeblicheFrist(x));
    return antwort(`${wer}: ${zahlWort(offen.length, "offen", "offen")}, davon ${ueber.length} überfällig und ${block.length} blockiert.`, auswahl.map(zeile), { ziel });
  },
};

// ------------------------------------------------------------
//  NACHRICHTEN, BENACHRICHTIGUNGEN (en nombre seulement).
// ------------------------------------------------------------
const nachrichten = {
  id: "nachrichten", titel: "Mitteilungen und Chat", ansicht: "msgs", quelle: "Mitteilungen und Chat-Postfach (nur Anzahl)",
  beispiel: "Habe ich ungelesene Nachrichten?",
  objekte: {
    de: ["nachricht", "nachrichten", "mitteilung", "mitteilungen", "chat", "ungelesen", "ungelesene", "dispoteam", "dispo team", "team chat", "nachichten", "nachrichtn", "mitteilugen"],
    fr: ["message", "messages", "messages non lus", "non lu", "non lus", "chat", "messagerie"],   // Z1 train : « Postfach / boîte de réception » = le domaine postfach (ressourcen)
    en: ["message", "messages", "unread", "chat", "inbox"],
    tr: ["mesaj", "mesajlar", "okunmamis", "sohbet", "gelen kutusu"],
    pl: ["wiadomosc", "wiadomosci", "nieprzeczytane", "czat", "skrzynka"],
    ro: ["mesaj", "mesaje", "necitite", "chat", "inbox"],
  },
  leser(p, welt) {
    const ziel = { view: "msgs" };
    const M = quelleVon(welt, "betriebMitteilungen");
    const P = quelleVon(welt, "betriebPostfach");
    if (!M && !P) return nichtGemessen(this.titel, ziel);
    const zeilen = [];
    if (M) zeilen.push({ text: `Mitteilungen von Mitarbeitern: ${M.ungelesen} ungelesen`, ziel });
    if (P) zeilen.push({ text: `Chat-Postfach der Abteilungen: ${zahlWort(P.ungelesen, "Gespräch", "Gespräche")} mit Ungelesenem`, ziel });
    const n = (M ? M.ungelesen : 0) + (P ? P.ungelesen : 0);
    const grenze = !M || !P ? `${!M ? "Die Mitteilungen" : "Das Chat-Postfach"} ist noch nicht gelesen.` : "Inhalte von Nachrichten lese ich hier nicht vor.";
    if (p.ueberblick) return antwort(`Nachrichten: ${n} ungelesen`, n ? zeilen.filter((z) => !/: 0 /.test(z.text)) : [], { ziel });
    return antwort(n ? `Du hast ${n} ungelesene Nachrichten.` : "Keine ungelesenen Nachrichten.", zeilen, { ziel, grenze });
  },
};

const benachrichtigungen = {
  id: "benachrichtigungen", titel: "Benachrichtigungen", ansicht: null, quelle: "Glocke des Profils (nur Anzahl)",
  beispiel: "Wie viele Benachrichtigungen habe ich?",
  objekte: {
    de: ["benachrichtigung", "benachrichtigungen", "glocke", "meldungen", "hinweise", "benachrichtung", "benachichtigung"],
    fr: ["notification", "notifications", "cloche", "alertes"],
    en: ["notification", "notifications", "bell", "alerts"],
    tr: ["bildirim", "bildirimler", "zil"],
    pl: ["powiadomienie", "powiadomienia", "dzwonek"],
    ro: ["notificare", "notificari", "clopotel"],
  },
  leser(p, welt) {
    const G = quelleVon(welt, "betriebGlocke");
    if (!G || typeof G !== "object") return nichtGemessen(this.titel, null);
    const zeilen = [];
    if (G.kritisch) zeilen.push({ text: `Kritisch: ${G.kritisch}` });
    if (G.wichtig) zeilen.push({ text: `Wichtig: ${G.wichtig}` });
    if (p.ueberblick) return antwort(`Benachrichtigungen: ${G.ungelesen} ungelesen`, G.ungelesen ? (zeilen.length ? zeilen : [{ text: `${G.ungelesen} ungelesen` }]) : []);
    return antwort(G.ungelesen ? `Du hast ${zahlWort(G.ungelesen, "ungelesene Benachrichtigung", "ungelesene Benachrichtigungen")}.` : "Keine ungelesenen Benachrichtigungen.", zeilen,
      { grenze: "Öffne die Glocke oben, um sie zu lesen." });
  },
};

// L'ORDRE COMPTE : à score égal, le premier domaine gagne. Les sujets précis passent donc
// avant le Wochenplan général (« Welche Schichten sind unbesetzt? » → unbesetzt, pas le plan).
export const DOMAENEN = [
  meineSchicht, meineAntraege, schichtenOffen, schichtenProblem, bestaetigung, zeitbefund, zeitmeldung,
  durchfuehrung, bautagebuch, tagesbericht, berichte, abwesenheit, antraege, aufgaben,
  entscheidungsliste, einsatzsteuerung, nachrichten, benachrichtigungen, wochenplan,
];
