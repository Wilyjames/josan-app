// ============================================================
//  INFO-STANDARD · PROJEKTE (K11, 23.12.2026) — la situation en une phrase, puis ce qu'il y a à faire, riche : was, wen, seit wann, warum,
//  was passiert sonst, was tun und wer, woher. Clé projekte:info_standard_1223 (AUS par défaut). Fiche : docs/schalter/projekte-info-standard-1223.md
//
//  Rien n'est jugé ici : les heures viennent de projektIst (logic.js), la prévision de stundenStand, le Soll de sollStundenVon, « au LV » de
//  lvCodesFuer. Une cause = une ligne par projet. Chaque nombre porte sa liste (`liste`), et la liste fait ce nombre.
//  Ce que l'app ne sait pas se dit. Heures et nombres de Schichten seulement : aucun montant. PUR : `heute` est donné.
// ============================================================
import { gehoertZuProjekt, fnCode, projektIstGemerkt } from "./logic.js";
import { stundenStand, sollStundenVon } from "./projektPremium.js";
import { lvCodesFuer, lvSchichtZaehlt } from "../zwillingRegler/verhalten/projekteLvZuordnung.js";
import { weekEinsaetze } from "../../lib/woche.js";
import { dayDate, isoDay, berlinDatum, berlinTag, berlinTagPlus } from "../../lib/dates.js";
import { abrufVorschlaegeFuerProjekt } from "../../lib/lv/lnAbrufTabelle.js";
import { letzteFreigabe } from "../../lib/dokument/objekt.js";
import { schalterAn } from "../../data/backendFlag.js";

export const INFO_PROJEKTE_SCHALTER = "projekte:info_standard_1223";
export const infoProjekteAn = () => { try { return schalterAn(INFO_PROJEKTE_SCHALTER) === true; } catch { return false; } };
/** Comme la carte du Zwilling : les Schichten à venir se regardent quatre semaines en avant. */
export const VORLAUF_TAGE = 28;
const OFFEN = ["erfasst", "pruefung", "eingereicht"];
const R2 = (x) => Math.round((+x || 0) * 100) / 100;
const z1 = (n) => (Math.round((+n || 0) * 10) / 10).toLocaleString("de-DE");
export const std = (n) => `${z1(n)} Std.`;
const viele = (n, eins, mehr) => `${z1(n)} ${n === 1 ? eins : mehr}`;
const schicht = (n) => viele(n, "Schicht", "Schichten");
const reihe = (l, max = 4) => (l.length > max ? `${l.slice(0, max).join(", ")} und ${l.length - max} weitere` : l.length > 1 ? `${l.slice(0, -1).join(", ")} und ${l[l.length - 1]}` : l[0] || "");

/** Toutes les Schichten qui comptent, une fois : la règle de projektIst (ni Ausfall, ni stornierte). */
function schichtenLesen(weeks) {
  const aus = [];
  for (const w of Array.isArray(weeks) ? weeks : []) {
    if (!w || !w.blocks) continue;
    for (const e of weekEinsaetze(w) || []) {
      if (/Ausfall/.test((e.wirk && e.wirk.label) || "") || !e.wirk || !(e.wirk.zaehlt || e.unbestaetigt)) continue;
      const d = dayDate(w.monday, e.tag);
      aus.push({ e, tag: d ? isoDay(d) : "", h: R2((e.net || 0) / 60), code: fnCode(e.funktion) });
    }
  }
  return aus.sort((a, b) => a.tag.localeCompare(b.tag));
}
const merker = new WeakMap();
const schichtenGemerkt = (weeks) => { if (!weeks || typeof weeks !== "object") return []; let l = merker.get(weeks); if (!l) { l = schichtenLesen(weeks); merker.set(weeks, l); } return l; };
const summe = (l) => R2(l.reduce((s, x) => s + x.h, 0));
const zeileSchicht = (x) => [berlinDatum(x.tag), x.e.name || "noch niemand eingeteilt", x.e.funktion || "ohne Funktion", x.e.baustelle || "", std(x.h)];
const listeSchichten = (l) => ({ zeilen: l.map(zeileSchicht), summe: `${schicht(l.length)}, zusammen ${std(summe(l))}` });

/** Depuis quand un Nachtrag est dans son état : le dernier pas daté, sinon sa saisie. */
const seitNachtrag = (n) => { const v = (Array.isArray(n.verlauf) ? n.verlauf : []).filter((x) => x && x.ts); return berlinTag((v.length ? v[v.length - 1].ts : n.ts) || "") || null; };
const NT_WORT = { erfasst: "erfasst, aber noch nicht zur Prüfung gegeben", pruefung: "in der Prüfung, noch nicht beim Kunden", eingereicht: "beim Kunden, noch ohne Entscheidung" };

function mehrGearbeitet({ p, name, st, ist, meine, soll, nt, fertig, heute }) {
  const bisHeute = meine.filter((x) => x.tag && x.tag <= heute), kommt = meine.filter((x) => x.tag > heute);
  // Le jour où le Soll a été dépassé : seulement si la liste des Schichten fait bien le nombre affiché (pas de correction à la main).
  const gleich = Math.abs(summe(bisHeute) - st.ist) < 0.11;
  let s = 0, seit = null; if (gleich) for (const x of bisHeute) { s += x.h; if (s > soll + 0.05) { seit = x.tag; break; } }
  const heuteDa = bisHeute.filter((x) => x.tag === heute), leute = new Set(heuteDa.map((x) => x.e.name).filter(Boolean));
  const je = Object.entries((p && p.sollStunden) || {}).filter(([, v]) => v !== "" && v != null).map(([c, v]) => [fnCode(c), R2(((ist.stunden || {})[fnCode(c)] || 0) - (+v || 0))]).filter(([, m]) => m > 0).sort((a, b) => b[1] - a[1]);
  const offen = nt[0] || null, spaet = kommt.length ? kommt[kommt.length - 1].tag : null;
  return {
    key: `${p.id}|mehr`, projekt: p.id, ton: "rot", gruppe: heuteDa.length ? "jetzt" : kommt.length ? "woche" : "spaeter", gewicht: st.mehr,
    was: `${name}: ${std(st.mehr)} mehr gearbeitet als bestellt`,
    zeit: seit ? `seit ${berlinDatum(seit)}` : gleich ? "" : "Tag nicht bestimmbar, weil Stunden von Hand korrigiert sind",
    folge: kommt.length ? `Bis ${berlinDatum(spaet)} kommen ${std(summe(kommt))} in ${schicht(kommt.length)} dazu.` : "Keine weitere Schicht geplant.",
    fragen: [
      ["Wen trifft es?", [p.kunde ? `Kunde ${String(p.kunde).replace(/^Kunde\s+/i, "")}` : "Kunde nicht eingetragen", leute.size ? `heute ${viele(leute.size, "Person", "Personen")} im Einsatz` : "heute niemand im Einsatz"].join(", ")],
      ["Warum?", [je.length ? `Am meisten über dem Soll: ${reihe(je.map(([c, m]) => `Funktion ${c} mit ${std(m)}`), 2)}.` : "", offen ? `Nachtrag ${offen.nr || ""} ist ${NT_WORT[offen.status]}.` : fertig ? `Kein Nachtrag ist offen, ${viele(fertig, "ist", "sind")} schon genehmigt.` : "Kein Nachtrag ist erfasst."].filter(Boolean).join(" ")],
      ["Was passiert sonst?", "Die Mehrstunden bleiben ohne genehmigten Nachtrag außerhalb des Auftrags."],
      ["Was tun, und wer?", offen ? `Nachtrag ${offen.nr || ""} weiterführen. Dran: Projektmanagement.` : "Nachtrag aus den Vorschlägen des Projekts erfassen. Dran: Projektmanagement."],
      ["Woher weiß die App das?", "Stunden aus dem Wochenplan bis heute, auch noch nicht bestätigte. Bestellte Stunden aus dem Projekt."],
    ],
    zahl: `${std(st.ist)} von ${std(soll)}`,
    liste: gleich ? jeWoche(bisHeute) : null, listeFehlt: gleich ? null : "Von Hand korrigierte Stunden stehen nur im Projekt.",
    knopf: offen ? `Nachtrag ${offen.nr || ""} öffnen`.replace("  ", " ") : "Nachtrag vorbereiten", ziel: offen ? "projekte.nachtraege" : "projekte.nachtrag-kandidaten",
  };
}
/** Les heures par semaine : la somme des lignes est le nombre affiché. */
function jeWoche(l) {
  const m = new Map(); for (const x of l) { const k = montag(x.tag); const w = m.get(k) || { n: 0, h: 0 }; w.n += 1; w.h = R2(w.h + x.h); m.set(k, w); }
  return { zeilen: [...m.entries()].sort((a, b) => b[0].localeCompare(a[0])).map(([k, w]) => [`Woche ab ${berlinDatum(k)}`, schicht(w.n), std(w.h)]), summe: `${schicht(l.length)}, zusammen ${std(summe(l))}` };
}
const montag = (tag) => { const d = new Date(`${tag}T12:00:00Z`); return berlinTagPlus(tag, -((d.getUTCDay() + 6) % 7)); };

function reichtNicht({ p, name, st, soll, nt, bisHeute }) {
  const bis = p.zeitraum && p.zeitraum.bis ? berlinDatum(p.zeitraum.bis) : "";
  return {
    key: `${p.id}|mehr`, projekt: p.id, ton: "orange", gruppe: "spaeter", gewicht: st.prognose - soll,
    was: `${name}: die bestellten Stunden reichen voraussichtlich nicht`, zeit: bis ? `Ende ${bis}` : "", folge: `Geschätzt ${std(st.prognose)} bis zum Ende, bestellt sind ${std(soll)}.`,
    fragen: [
      ["Wen trifft es?", p.kunde ? `Kunde ${String(p.kunde).replace(/^Kunde\s+/i, "")}` : "Kunde nicht eingetragen"],
      ["Warum?", `Schon ${std(st.ist)} gearbeitet, mehr als der Anteil der vergangenen Zeit.${nt[0] ? ` Nachtrag ${nt[0].nr || ""} ist ${NT_WORT[nt[0].status]}.` : " Kein Nachtrag ist offen."}`],
      ["Was passiert sonst?", `Etwa ${std(st.prognose - soll)} liegen am Ende außerhalb des Auftrags.`],
      ["Was tun, und wer?", "Nachtrag früh vorbereiten oder die Besetzung kürzen. Dran: Projektmanagement."],
      ["Woher weiß die App das?", "Geschätzt: Stunden bis heute, gleichmäßig auf den ganzen Zeitraum hochgerechnet."],
    ],
    zahl: `${std(st.ist)} von ${std(soll)}`, liste: jeWoche(bisHeute), knopf: "Projekt öffnen", ziel: "projekte.soll",
  };
}

function nichtImLv({ p, name, lv, meine, heute }) {
  const bis = berlinTagPlus(heute, VORLAUF_TAGE);
  const l = meine.filter((x) => x.tag >= heute && x.tag <= bis && x.code && !lv.has(x.code) && lvSchichtZaehlt(x.e)); if (!l.length) return null;
  const je = new Map(); for (const x of l) je.set(x.code, (je.get(x.code) || 0) + 1);
  const leute = new Set(l.map((x) => x.e.name).filter(Boolean)), erste = l[0].tag, letzte = l[l.length - 1].tag;
  return {
    key: `${p.id}|lv`, anzahl: l.length, projekt: p.id, ton: "orange", gruppe: erste === heute ? "heute" : erste <= berlinTagPlus(heute, 7) ? "woche" : "spaeter", gewicht: summe(l),
    was: `${name}: ${schicht(l.length)} mit Funktionen geplant, die nicht bestellt sind`, zeit: erste === letzte ? berlinDatum(erste) : `${berlinDatum(erste)} bis ${berlinDatum(letzte)}`,
    folge: `${std(summe(l))} ohne Grundlage im Leistungsverzeichnis.`,
    fragen: [
      ["Wen trifft es?", `${viele(leute.size, "eingeteilte Person", "eingeteilte Personen")}${l.some((x) => !x.e.name) ? ", ein Teil ist noch nicht besetzt" : ""}`],
      ["Warum?", `Geplant: ${reihe([...je.entries()].sort((a, b) => b[1] - a[1]).map(([c, n]) => `Funktion ${c} (${schicht(n)})`))}. Bestellt sind nur ${reihe([...lv].sort())}.`],
      ["Was passiert sonst?", "Die Arbeit wird gemacht, steht aber in keiner bestellten Position."],
      ["Was tun, und wer?", "Vor der Schicht klären: Nachtrag stellen (Projektmanagement) oder umbesetzen (Einsatzleitung)."],
      ["Woher weiß die App das?", "Wochenplan der nächsten vier Wochen, verglichen mit den bestellten Funktionen des Projekts."],
    ],
    zahl: schicht(l.length), liste: listeSchichten(l), knopf: "Bestellte Stunden öffnen", ziel: "projekte.soll",
  };
}

function nachtraegeWarten({ p, name, nt }) {
  const l = nt.map((n) => ({ n, seit: seitNachtrag(n) })).sort((a, b) => String(a.seit || "9").localeCompare(String(b.seit || "9"))), kunde = l.filter((x) => x.n.status === "eingereicht").length, hier = l.length - kunde;
  return {
    key: `${p.id}|nt`, anzahl: l.length, projekt: p.id, ton: "orange", gruppe: "woche", gewicht: 0, was: `${name}: ${viele(l.length, "Nachtrag wartet", "Nachträge warten")}`,
    zeit: l[0].seit ? `der älteste seit ${berlinDatum(l[0].seit)}` : "", folge: [hier ? `${z1(hier)} noch nicht beim Kunden` : "", kunde ? `${z1(kunde)} beim Kunden ohne Entscheidung` : ""].filter(Boolean).join(", ") + ".",
    fragen: [
      ["Wen trifft es?", p.kunde ? `Kunde ${String(p.kunde).replace(/^Kunde\s+/i, "")}` : "Kunde nicht eingetragen"],
      ["Warum?", reihe(l.map(({ n }) => `${n.nr || "Nachtrag"} ist ${NT_WORT[n.status]}`), 3) + "."],
      ["Was passiert sonst?", "Solange der Kunde nicht zugestimmt hat, zählt der Nachtrag nicht zum Auftrag."],
      ["Was tun, und wer?", hier ? "Nachtrag prüfen und einreichen. Dran: Projektmanagement." : "Beim Kunden nach der Entscheidung fragen. Dran: Projektmanagement."],
      ["Woher weiß die App das?", "Aus dem Stand der Nachträge dieses Projekts."],
    ],
    zahl: viele(l.length, "Nachtrag", "Nachträge"), liste: { zeilen: l.map(({ n, seit }) => [n.nr || "ohne Nummer", n.betreff || "ohne Betreff", NT_WORT[n.status], seit ? `seit ${berlinDatum(seit)}` : "Datum fehlt"]), summe: viele(l.length, "Nachtrag", "Nachträge") },
    knopf: "Nachträge öffnen", ziel: "projekte.nachtraege",
  };
}

/** Les LN freigegeben qu'aucun Abruf du LV ne compte (G 16) : la règle de la fiche du projet (lnAbrufTabelle.js). Sans LV, rien à dire. */
function lnOhneAbruf({ p, name, dokumente }) {
  if (!Array.isArray(p.lose) || !p.lose.some(Boolean)) return null;
  const l = abrufVorschlaegeFuerProjekt(p, dokumente); if (!l.length) return null;
  const je = new Map(dokumente.filter(Boolean).map((d) => [String(d.id), d])), frei = (v) => { const f = letzteFreigabe(je.get(v.dokId)); return f ? berlinTag(f.am) || "" : ""; };
  const mit = l.map((v) => ({ v, tag: frei(v) })).sort((a, b) => (a.tag || "9").localeCompare(b.tag || "9"));
  const leer = l.filter((v) => !v.zeilen.length).length;   // un LN sans ligne de personnel : rien à reprendre, à saisir à la main
  return {
    key: `${p.id}|ln`, anzahl: l.length, projekt: p.id, ton: "orange", gruppe: "woche", gewicht: 0, was: `${name}: ${viele(l.length, "freigegebener Leistungsnachweis fehlt", "freigegebene Leistungsnachweise fehlen")} im Leistungsverzeichnis`,
    zeit: mit[0].tag ? `${l.length > 1 ? "der älteste " : ""}seit ${berlinDatum(mit[0].tag)}` : "", folge: `Ohne Abruf gehen ${l.length === 1 ? "seine" : "ihre"} Mengen nie vom Rest ab, auch nicht nach bezahlter Rechnung.`,
    fragen: [
      ["Wen trifft es?", p.kunde ? `Kunde ${String(p.kunde).replace(/^Kunde\s+/i, "")}` : "Kunde nicht eingetragen"], ["Warum?", "Der Nachweis ist freigegeben, seine Mengen sind noch nicht als Abruf übernommen."],
      ["Was passiert sonst?", "Der Rest bleibt zu hoch, und die Warnung vor verbrauchten Mengen kommt zu spät."], ["Was tun, und wer?", `${leer < l.length ? "Den Vorschlag im Los übernehmen." : ""}${leer ? ` ${leer === l.length ? "" : `Bei ${viele(leer, "Nachweis", "Nachweisen")} `}${leer === l.length ? "Im Nachweis stehen" : "stehen"} keine Stunden: Mengen dort von Hand erfassen.` : ""} Dran: Projektmanagement.`.trim()], ["Woher weiß die App das?", "Freigegebene Leistungsnachweise, verglichen mit den Abrufen des Projekts."],
    ],
    zahl: viele(l.length, "Nachweis", "Nachweise"), liste: { zeilen: mit.map(({ v, tag }) => [v.ln, `Fassung ${v.version}`, tag ? `freigegeben am ${berlinDatum(tag)}` : "Tag der Freigabe fehlt", v.zeilen.length ? "" : "ohne Stunden"]), summe: viele(l.length, "Nachweis", "Nachweise") }, knopf: "Abruf übernehmen", ziel: "lv-abruf-vorschlaege-bereich",
  };
}

const RANG = { jetzt: 0, heute: 1, woche: 2, spaeter: 3 };
/**
 * @param {object} o  projekte, nachtraege, weeks, kataloge, heute (JJJJ-MM-TT), unbekannt (les numéros du plan sans projet)
 * @returns {{satz:string, punkte:Array}}
 */
export function projekteLage({ projekte = [], nachtraege = [], weeks = [], kataloge = {}, heute = "", unbekannt = [], dokumente = null } = {}) {
  const alle = schichtenGemerkt(weeks), punkte = [], ohneSoll = [];
  let gemessen = 0, ueber = 0, mehr = 0, knapp = 0, ohneNt = 0; const da = (Array.isArray(projekte) ? projekte : []).filter((p) => p && !p.archiviert && !p.geloescht);
  for (const p of da) {
    const name = p.titel || p.pnr || "Projekt ohne Namen", soll = sollStundenVon(p), nt = (Array.isArray(nachtraege) ? nachtraege : []).filter((n) => n && n.projektId === p.id && OFFEN.includes(n.status));
    const ist = projektIstGemerkt({ weeks, projekt: p, katalogKunde: kataloge[p.kunde] || {}, heute }), meine = alle.filter((x) => gehoertZuProjekt(p, x.e)), st = stundenStand({ ist: ist.gesamtStunden, soll, zeitraum: p.zeitraum || null, heute });
    const fertig = (Array.isArray(nachtraege) ? nachtraege : []).filter((n) => n && n.projektId === p.id && (n.status === "genehmigt" || n.status === "abgerechnet")).length;
    let hat = false;
    if (soll == null) { if (meine.length) ohneSoll.push({ p, name, n: meine.filter((x) => x.tag <= heute).length, h: ist.gesamtStunden }); }
    else {
      gemessen += 1;
      if (st.ueber) { ueber += 1; mehr = R2(mehr + st.mehr); if (!nt.length && !fertig) ohneNt += 1; hat = true; punkte.push(mehrGearbeitet({ p, name, st, ist, meine, soll, nt, fertig, heute })); }
      else if (st.prognoseUeber) { knapp += 1; hat = true; punkte.push(reichtNicht({ p, name, st, soll, nt, bisHeute: meine.filter((x) => x.tag && x.tag <= heute) })); }
      const codes = new Set(Object.keys(p.sollStunden || {}).map((c) => String(c).trim()).filter(Boolean)), lv = lvCodesFuer(p, codes);
      const x = lv && lv.size ? nichtImLv({ p, name, lv: new Set([...lv].map(fnCode)), meine, heute }) : null; if (x) punkte.push(x);
    }
    const ln = Array.isArray(dokumente) ? lnOhneAbruf({ p, name, dokumente }) : null; if (ln) punkte.push(ln);
    if (nt.length && !hat) punkte.push(nachtraegeWarten({ p, name, nt }));   // sinon le Nachtrag est déjà nommé dans la ligne des heures : un fait, un endroit
  }
  if (ohneSoll.length) punkte.push({
    key: "ohne-soll", anzahl: ohneSoll.length, projekt: ohneSoll[0].p.id, ton: "orange", gruppe: "spaeter", gewicht: -1, was: `${viele(ohneSoll.length, "Projekt hat", "Projekte haben")} keine bestellten Stunden: ${reihe(ohneSoll.map((x) => x.name), 3)}`, zeit: "",
    folge: "Zu viel gearbeitete Stunden fallen dort nicht auf.",
    fragen: [["Warum?", "Im Projekt ist kein Soll eingetragen."], ["Was passiert sonst?", "Die App kann keinen Nachtrag vorschlagen."], ["Was tun, und wer?", "Bestellte Stunden je Funktion eintragen. Dran: Projektmanagement."], ["Woher weiß die App das?", "Aus den Projekten und dem Wochenplan bis heute."]],
    zahl: viele(ohneSoll.length, "Projekt", "Projekte"), liste: { zeilen: ohneSoll.map((x) => [x.name, schicht(x.n), std(x.h)]), summe: viele(ohneSoll.length, "Projekt", "Projekte") }, knopf: "Bestellte Stunden eintragen", ziel: "projekte.soll",
  });
  if (unbekannt.length) punkte.push({
    key: "ohne-projekt", anzahl: unbekannt.length, projekt: null, ton: "orange", gruppe: "spaeter", gewicht: -2, was: `${viele(unbekannt.length, "Nummer", "Nummern")} im Wochenplan ${unbekannt.length === 1 ? "gehört" : "gehören"} zu keinem Projekt`, zeit: "",
    folge: "Ihre Stunden zählen in keinem Projekt.",
    fragen: [["Warum?", "Für diese Projekt-Nr. oder A-Nummer gibt es noch kein Projekt."], ["Was passiert sonst?", "Budget, Soll und Nachträge fehlen für diese Baustellen."], ["Was tun, und wer?", "Projekt aus der Nummer anlegen oder die Nummer einem Projekt geben. Dran: Projektmanagement."], ["Woher weiß die App das?", "Aus den Nummern der Kästen im Wochenplan."]],
    zahl: viele(unbekannt.length, "Nummer", "Nummern"), liste: { zeilen: unbekannt.map((u) => [u.pnr ? `Projekt-Nr. ${u.pnr}` : `A-Nr. ${u.anr}`, u.baustelle || "Baustelle fehlt", u.kunde || "Kunde fehlt"]), summe: viele(unbekannt.length, "Nummer", "Nummern") }, knopf: "Im Register zuordnen", ziel: "register",
  });
  punkte.sort((a, b) => RANG[a.gruppe] - RANG[b.gruppe] || b.gewicht - a.gewicht);
  const s = [];
  if (!da.length) s.push("Noch kein Projekt angelegt.");
  else if (!gemessen) s.push(`${viele(da.length, "Projekt", "Projekte")}, keines mit bestellten Stunden: Ob zu viel gearbeitet wird, ist nicht messbar.`);
  else {
    if (ueber) s.push(`Bei ${z1(ueber)} von ${viele(gemessen, "Projekt", "Projekten")} wurde mehr gearbeitet als bestellt, zusammen ${std(mehr)}${ohneNt ? `; ${ohneNt === ueber ? (ueber === 1 ? "ein Nachtrag fehlt" : "bei allen fehlt der Nachtrag") : `bei ${z1(ohneNt)} fehlt der Nachtrag`}` : ""}.`);
    const gut = gemessen - ueber - knapp; if (knapp) s.push(`Bei ${z1(knapp)} reichen die Stunden voraussichtlich nicht.`); if (gut) s.push(ueber || knapp ? `${viele(gut, "Projekt bleibt", "Projekte bleiben")} im Rahmen.` : gut === 1 ? "Das Projekt bleibt bei den bestellten Stunden." : `Alle ${z1(gut)} Projekte bleiben bei den bestellten Stunden.`);
  }
  return { satz: s.join(" "), punkte };
}
