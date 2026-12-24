// ============================================================
//  S6-PLANEN (V5 §7.4.4, §7.4.6) — LES PHRASES DU PLANUNGSASSISTENT. PUR : lire, jamais écrire.
//  `satzLesen` rend ce qui a été compris ({ art, … }) ; ce qui manque ou ce qui est ambigu est NOMMÉ ({ art: "rueckfrage", … }),
//  jamais deviné. L'exécution (SatzAntwort.jsx) passe par les calculs et les portes déjà en place, après un oui.
// ============================================================
import { norm, wort, personenIm } from "../gemeinsam/namen.js";
import { planSatz, istPlanSatz, wochentagAus } from "../../../lib/planung/planSatz.js";
import { emptyBlock } from "../../../lib/woche.js";
import { vorschlagLauf, vorschlagGruende, uebergangenText, OFFEN_GRUND } from "../../../lib/planung/wochenVorschlag.js";
import { clean, namensSchluessel } from "../../../lib/format.js"; import { dayDate, isoWeek } from "../../../lib/dates.js";
import { STRATEGIE, planungsDistanz, MATRIX_ART, sperrText } from "../../einsatzsteuerung/logic.js";

export const ART = Object.freeze({ PLANEN: "planen", FUELLEN: "fuellen", ERSATZ: "ersatz", TAUSCH: "tausch", DUPLIZIEREN: "duplizieren", WOCHE_KOPIEREN: "woche_kopieren",
  ENTFERNUNG: "entfernung", NAECHSTE: "naechste", STRECKEN: "strecken", STRATEGIE: "strategie", WARUM: "warum", WENN: "wenn", VERGLEICH: "vergleich", MERKEN: "merken", GEMERKT: "gemerkt", IST: "ist", BEWERTBAR: "bewertbar", LEHRE: "lehre", UNTERKUNFT: "unterkunft", RUECKFRAGE: "rueckfrage" });
export const FRAGE = Object.freeze({
  PERSON: "Welche Person meinst du? Schreib bitte den ganzen Namen.", BAUSTELLE: "Welche Baustelle dieser Woche meinst du?", TAG: "An welchem Tag?", ZWEI_TAGE: "Von welchem Tag auf welchen Tag?",
  ZWEI_PERSONEN: "Welche zwei Personen? Schreib bitte beide Namen.", ANDERE_WOCHE: "Zeig bitte zuerst diese Woche an, dann wiederhole den Satz.", NUR_FOLGEWOCHE: "Kopiert wird immer die angezeigte Woche auf die nächste.",
  STRATEGIE: "Welche Reihenfolge? Zum Beispiel: Ausgewogen, günstigste, kurze Wege, wenigste Änderungen.",
});
/** Des exemples, montrés quand rien n'est compris (et par « ? » à côté du champ). */
export const BEISPIELE = Object.freeze(["Plane Hanau Montag bis Freitag, 22 bis 6, eine SA und zwei SI", "Fülle die offenen Posten am Freitag", "Such einen Ersatz für Adel am Freitag", "Tausche Adel und Stefan am Freitag",
  "Dupliziere Hanau Dienstag auf Mittwoch", "Kopiere die Woche auf die nächste", "Wie weit ist Adel von Hanau?", "Wer wohnt am nächsten an Hanau?", "Welche Strecken sind nicht berechnet?", "Warum Adel und nicht Stefan?", "Was wäre, wenn Adel ausfällt?", "Bevorzuge kurze Wege", "Zurück auf Ausgewogen",
  "Vergleiche günstigste mit wenigste Änderungen", "Speichere die Variante", "Zeig die gemerkten Varianten", "Fordere die Ist-Zeiten an", "Was fehlt, damit die Woche bewertbar ist?", "Merke dir für Hanau: Treffpunkt vorher klären", "Welche Lehren gelten für Hanau?", "Prüfe die Unterkunft für Hanau neu"]);

const effektiv = (z) => clean(z && z.abgerechnet) || clean(z && z.gemeldet);

/** Le chantier de la semaine nommé dans la phrase : titre entier d'abord, sinon un mot (4 lettres ou plus) qu'un seul titre porte. */
export function baustelleIm(text, week) {
  const n = norm(text), je = new Map();
  ((week && week.blocks) || []).forEach((b, bi) => { for (const t of new Set(((b && b.titles) || []).map(clean).filter(Boolean))) { if (!je.has(t)) je.set(t, { titel: t, kaesten: [], addr: clean(b.addr) }); const x = je.get(t); x.kaesten.push(bi); x.addr = x.addr || clean(b.addr); } });
  const alle = [...je.values()], voll = alle.filter((x) => wort(n, norm(x.titel))).sort((a, b) => b.titel.length - a.titel.length)[0];
  if (voll) return { ...voll };
  const teile = alle.filter((x) => norm(x.titel).split(/[^a-z0-9]+/).some((t) => t.length >= 4 && wort(n, t) && alle.filter((y) => norm(y.titel).split(/[^a-z0-9]+/).includes(t)).length === 1));
  return teile.length === 1 ? { ...teile[0] } : teile.length ? { mehrdeutig: teile.map((x) => x.titel) } : null;
}
const TAGE = ["montag", "dienstag", "mittwoch", "donnerstag", "freitag", "samstag", "sonntag"], TAG_RE = "(montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonnabend|sonntag)";
const tagNr = (w) => (w === "sonnabend" ? 5 : TAGE.indexOf(w));
/** Les jours nommés : « Montag bis Freitag », « Montag, Mittwoch und Freitag », « am Freitag ». */
export function tageIm(text, week = null) {
  const dat = week ? datumIm(text, week) : null; if (dat) return dat.d == null ? [] : [dat.d];   // « am 24.12.2026 » : la date décide
  const n = norm(text), r = new RegExp(`${TAG_RE}\\s*(?:bis|-)\\s*(?:zum\\s+)?${TAG_RE}`).exec(n);
  if (r) { const a = tagNr(r[1]), b = tagNr(r[2]); return a <= b ? Array.from({ length: b - a + 1 }, (_, i) => a + i) : []; }
  const l = [...n.matchAll(new RegExp(TAG_RE, "g"))].map((m) => tagNr(m[1]));
  return l.length ? [...new Set(l)] : wochentagAus(text) != null ? [wochentagAus(text)] : [];
}
/** Une date écrite TT.MM. ou TT.MM.JJJJ → { d } dans la semaine affichée, { d: null } dans une autre ; aucune date : null. */
export function datumIm(text, week) {
  const l = [...String(text || "").matchAll(/(?:^|[^\d.])(\d{1,2})\.(\d{1,2})\.(\d{4})?(?!\d)/g)]; if (l.length !== 1 || !week || !week.monday) return null;   // deux dates : une période, qu'on ne devine pas
  const [, t, m, j] = l[0].map((x) => (x == null ? null : Number(x) || x));
  for (let d = 0; d < 7; d += 1) { const x = dayDate(week.monday, d); if (x.getDate() === t && x.getMonth() + 1 === m && (j == null || x.getFullYear() === j)) return { d }; }
  return { d: null };
}
const kwIm = (n) => { const m = /\b(?:kw|woche|kalenderwoche)\s*(\d{1,2})\b/.exec(n); return m ? Number(m[1]) : null; };
/** Le numéro de semaine : du lundi (le nom d'une semaine peut commencer par une date, « 21.12. – 27.12. ») ; sans lundi, « KW 52 » dans le nom. */
export const kwVon = (week) => { const mo = week && week.monday ? isoWeek(dayDate(week.monday, 0)) : null; if (Number.isFinite(mo)) return mo; const m = /(\d{1,2})/.exec(String((week && week.tag) || "")); return m ? Number(m[1]) : null; };

const STRATEGIE_WORT = [[/ausgewogen|standard/, STRATEGIE.AUSGEWOGEN], [/gunstig|guenstig|billig/, STRATEGIE.GUENSTIG], [/wenig\w*\s+(?:wie\s+moglich\s+)?ander|wenigste|stabil/, STRATEGIE.WENIGSTE_AENDERUNGEN],
  [/gemeldet|freiwillig/, STRATEGIE.FREIWILLIGE], [/erfahren|erfahrung/, STRATEGIE.ERFAHRUNG], [/gleichmassig|gerecht|verteil/, STRATEGIE.LAST_TEILEN], [/\bkurz\w*\s+(?:anfahrt|weg)|\bnah(?:e|en|er)?\b|\bnahesten\b/, STRATEGIE.KURZE_WEGE]];

/** Le texte d'une leçon : ce qui est entre guillemets, sinon ce qui suit le premier « : ». Rien d'autre n'est deviné. */
export function lehrText(text) {
  const s = String(text || ""), q = /[„“"«»]\s*([^„“”"«»]{3,}?)\s*[“”"«»]/.exec(s);
  return clean(q ? q[1] : s.includes(":") ? s.slice(s.indexOf(":") + 1) : "");
}
/** Les deux ordres nommés, dans l'ordre de la phrase ; un seul ou aucun : complété par la paire du concept (« günstigste » contre « wenigste Änderungen »). */
export function zweiOrdnungen(n) {
  const l = STRATEGIE_WORT.map(([re, s]) => ({ s, i: n.search(re) })).filter((x) => x.i >= 0).sort((a, b) => a.i - b.i).map((x) => x.s);
  for (const s of [STRATEGIE.GUENSTIG, STRATEGIE.WENIGSTE_AENDERUNGEN]) if (l.length < 2 && !l.includes(s)) l.push(s);
  return l.slice(0, 2);
}

/** La phrase → l'ordre compris, ou `null` (ni ordre ni question d'ici). */
export function satzLesen(text, { week = null, stammdaten = null } = {}) {
  const n = norm(text);
  if (!n.trim()) return null;
  const frage = (f, extra = {}) => ({ art: ART.RUECKFRAGE, frage: f, ...extra });
  const P = personenIm(text, stammdaten), B = baustelleIm(text, week), tage = tageIm(text, week), kw = kwIm(n), dat = datumIm(text, week), fremd = (kw != null && kwVon(week) != null && kw !== kwVon(week)) || (!!dat && dat.d == null);
  const eine = () => (P.personen.length === 1 ? null : P.mehrdeutig.length ? frage(FRAGE.PERSON, { auswahl: P.mehrdeutig[0] }) : frage(FRAGE.PERSON));
  const bau = () => (!B ? frage(FRAGE.BAUSTELLE) : B.mehrdeutig ? frage(FRAGE.BAUSTELLE, { auswahl: B.mehrdeutig }) : null);

  // A1 SMART (24.12.2026, V5 §7.4.3 et §7.4.8) — comparer, garder, demander les Ist, ce qui manque.
  if (/^\s*(?:bitte\s+)?merk\w*\s+dir\b|\blehren?\b|\blektion(?:en)?\b/.test(n)) { const f = bau(); return f || { art: ART.LEHRE, baustelle: B.titel, text: lehrText(text) }; }   // avant tout le reste : la leçon peut parler d'Ersatz ou de Tausch
  if (/\bvergleich/.test(n)) { if (fremd) return frage(FRAGE.ANDERE_WOCHE); return { art: ART.VERGLEICH, strategien: zweiOrdnungen(n) }; }
  if (/\b(?:gemerkte|gespeicherte)\w*\s+variante|\bwelche varianten\b/.test(n)) return { art: ART.GEMERKT };
  if (/\b(?:speicher|merk|behalt|sicher)\w*\b.*\b(?:variante|entwurf|vorschlag)/.test(n)) return { art: ART.MERKEN };
  if (/\bpruf\w*\b.*\b(?:unterkunft|unterkunfte|bett|betten)\b|\bwer\b.*\bbrauch\w*\b.*\bbett\b/.test(n)) return fremd ? frage(FRAGE.ANDERE_WOCHE) : bau() || { art: ART.UNTERKUNFT, baustelle: B.titel };
  if (/\bist.?zeit(?:en)?\b/.test(n)) return fremd ? frage(FRAGE.ANDERE_WOCHE) : { art: ART.IST };
  if (/\bfehlt\b.*\b(?:optimier|bewert)|\bohne stundensatz\b/.test(n)) return fremd ? frage(FRAGE.ANDERE_WOCHE) : { art: ART.BEWERTBAR };
  if (/^\s*(?:bitte\s+)?(?:kopier\w*|ubernimm)\b.*\bwoche|^\s*(?:bitte\s+)?kopier\w*\b.*\bkw\b/.test(n)) {
    const z = [...n.matchAll(/\b(\d{1,2})\b/g)].map((m) => Number(m[1])), hier = kwVon(week);
    if (z.length && z[0] !== hier) return frage(FRAGE.ANDERE_WOCHE);
    if (z.length > 1 && z[1] !== hier + 1 && !(hier >= 52 && z[1] === 1)) return frage(FRAGE.NUR_FOLGEWOCHE);
    return { art: ART.WOCHE_KOPIEREN };
  }
  if (/\bduplizier|\bkopier/.test(n)) { const f = bau(); if (f) return f; if (tage.length < 2) return frage(FRAGE.ZWEI_TAGE);
    const l = [...n.matchAll(new RegExp(TAG_RE, "g"))].map((m) => tagNr(m[1])), nach = /\bauf\b.*\bbis\b/.test(n) ? tageIm(n.slice(n.indexOf(" auf "))) : l.slice(1); const von = l[0];
    const bi = B.kaesten.find((x) => clean(((week.blocks[x] || {}).titles || [])[von])); return { art: ART.DUPLIZIEREN, bi: bi ?? B.kaesten[0], baustelle: B.titel, von, nach: [...new Set(nach)].filter((d) => d !== von) }; }
  if (dat && dat.d == null && /\btausch|\bersatz\b|\bersetz/.test(n)) return frage(FRAGE.ANDERE_WOCHE);
  if (/\btausch/.test(n)) return P.personen.length !== 2 ? frage(FRAGE.ZWEI_PERSONEN, P.mehrdeutig.length ? { auswahl: P.mehrdeutig[0] } : {}) : tage.length !== 1 ? frage(FRAGE.TAG) : { art: ART.TAUSCH, a: P.personen[0], b: P.personen[1], d: tage[0] };
  if (/\bersatz\b|\bersetz/.test(n)) return eine() || { art: ART.ERSATZ, person: P.personen[0], tage: tage.length ? tage : null };
  if (/\bwas (?:ware|passiert)\b.*\bwenn\b|\bfallt\b.*\baus\b|\bkrank\b/.test(n)) return eine() || { art: ART.WENN, person: P.personen[0] };
  if (/\bwarum\b/.test(n)) return P.personen.length ? { art: ART.WARUM, a: P.personen[0], b: P.personen[1] || null, d: tage.length === 1 ? tage[0] : null } : eine();
  if (/\bwie weit\b|\bentfernung\b/.test(n)) return eine() || bau() || { art: ART.ENTFERNUNG, person: P.personen[0], baustelle: B };
  if (/\bnachsten\b|\bam nahesten\b|\bin der nahe\b/.test(n) && /\bwer\b/.test(n)) return bau() || { art: ART.NAECHSTE, baustelle: B };
  if (/\bstrecken?\b|\bentfernungen\b/.test(n)) return { art: ART.STRECKEN };
  if (/\bzuruck auf\b|\bbevorzug|\breihenfolge\b|\bzuerst\b/.test(n)) { const s = STRATEGIE_WORT.find(([re]) => re.test(n)); return s ? { art: ART.STRATEGIE, strategie: s[1] } : frage(FRAGE.STRATEGIE); }
  if (/^\s*(?:bitte\s+)?(?:full\w*|besetz\w*|vorschlag\w*|schlag\w*)\b/.test(n)) { if (fremd) return frage(FRAGE.ANDERE_WOCHE); if (B && B.mehrdeutig) return bau();
    return { art: ART.FUELLEN, tage: tage.length ? tage : null, kaesten: B ? B.kaesten : null, baustelle: B ? B.titel : null }; }
  if (istPlanSatz(text)) {
    if (fremd) return frage(FRAGE.ANDERE_WOCHE);
    if (tage.length < 2) return null;                                       // un seul jour : le lecteur d'hier (planSatz)
    const roh = norm(text), erster = roh.search(new RegExp(TAG_RE)), alle = [...roh.matchAll(new RegExp(TAG_RE, "g"))], letzter = alle[alle.length - 1], ende = letzter.index + letzter[1].length;
    const vor = String(text).slice(0, erster).replace(/\s*,?\s*(?:am|von|vom|ab)?\s*$/i, ""), eins = `${vor} am ${TAGE[tage[0]]}${String(text).slice(ende)}`;
    return { art: ART.PLANEN, tage, satz: planSatz(eins, { week }) };
  }
  return null;
}

/** Le Kasten d'un ordre à plusieurs jours : une ligne de Baustelle, une Schicht par jour (clause 374), les postes ouverts. */
export function kastenMehrereTage({ tage, satz }) {
  if (!satz || !satz.erkannt || satz.fehlend.length || !tage.length) return null;
  const w = satz.werte, b = emptyBlock();
  for (const d of tage) { b.titles[d] = w.baustelle; b.days[d] = { ...b.days[d], uhrzeit: `${w.von}-${w.bis}` }; }
  for (const p of w.posten) for (let i = 0; i < p.anzahl; i += 1) b.pers.push({ perDay: Array.from({ length: 7 }, (_, d) => (tage.includes(d) ? { gemeldet: "", funktion: p.funktion, abgerechnet: "", maId: "" } : {})) });
  return b;
}

/** Les cases d'une personne : [{ bi, pi, d, funktion, baustelle }]. */
export function stellenVon(week, name, tage = null) {
  const k = namensSchluessel(name), out = [];
  ((week && week.blocks) || []).forEach((b, bi) => ((b && b.pers) || []).forEach((p, pi) => ((p && p.perDay) || []).forEach((z, d) => {
    if (tage && !tage.includes(d)) return;
    if (namensSchluessel(effektiv(z)) !== k || !clean(z.funktion) || /storniert/i.test(clean((b.days && b.days[d] && b.days[d].status)))) return;
    out.push({ bi, pi, d, funktion: clean(z.funktion), baustelle: clean((b.titles || [])[d]) });
  })));
  return out.sort((a, b) => a.d - b.d || a.bi - b.bi);
}

/** Le verdict d'un échange, le MÊME ici et chez Josan (assistent/handelnTausch.js) : `geht` seulement si les deux côtés tiennent ET que tout a été jugé. */
export const TAUSCH_UNGEPRUEFT = "Nicht geprüft: Fahrzeug, Fahrt und Bett sind nicht gelesen. Darum gibt es hier kein Ja.";
export const tauschGeht = (r) => !!(r && r.seiten && !r.ungeprueft && r.seiten.every((s) => s.ok));
/** « Tausche A und B am Freitag » : chaque côté est jugé dans la semaine D'APRÈS (l'autre a déjà changé de place), par la porte et la règle du Planspiel.
 *  → { seiten: [{ stelle, kommt, geht, ok, text, fakten }] } | { fehlt: name } | { mehrere: name } */
export function* tauschLauf({ week, a, b, d, ctxFuer, gewichte = null, stammdaten = null, richter = null }) {
  const sa = stellenVon(week, a, [d]), sb = stellenVon(week, b, [d]);
  if (!sa.length) return { fehlt: a };
  if (!sb.length) return { fehlt: b };
  if (sa.length > 1 || sb.length > 1) return { mehrere: sa.length > 1 ? a : b };
  const alle = ((stammdaten && stammdaten.mitarbeiter) || []).map((m) => clean(m && m.name)).filter(Boolean), idVon = (n) => ((stammdaten && stammdaten.mitarbeiter) || []).find((m) => namensSchluessel(m.name) === namensSchluessel(n))?.id || "";
  const seiten = []; let ungeprueft = false;
  for (const [hier, dort, kommt, geht] of [[sa[0], sb[0], b, a], [sb[0], sa[0], a, b]]) {
    const sim = structuredClone(week), zelle = (s) => sim.blocks[s.bi].pers[s.pi].perDay[s.d];
    Object.assign(zelle(hier), { gemeldet: "", abgerechnet: "", maId: "" }); Object.assign(zelle(dort), { gemeldet: geht, abgerechnet: "", maId: idVon(geht) });
    const v = yield* vorschlagLauf({ week: sim, ctxFuer, gewichte, tage: [d], kaesten: [hier.bi], ausgeschlossen: alle.filter((x) => namensSchluessel(x) !== namensSchluessel(kommt)), richter });
    if (!v.gemessen || v.machbarGelesen === false) ungeprueft = true;   // pas lu n'est ni un oui ni un non
    const z = v.gemessen ? v.zeilen.find((x) => x.bi === hier.bi && x.pi === hier.pi && x.d === d) : null, u = z && z.uebergangen.find((x) => namensSchluessel(x.name) === namensSchluessel(kommt));
    const zu = z && (z.gesperrtePersonen || []).find((x) => namensSchluessel(x.name) === namensSchluessel(kommt)), zuText = zu ? sperrText(zu.gruende) : "";
    const ok = !!(z && z.vorschlag && namensSchluessel(z.vorschlag) === namensSchluessel(kommt));
    seiten.push({ stelle: hier, kommt, geht, ok, fakten: ok ? z.fakten : null, grund: ok ? null : u || (zuText ? { text: zuText, grund: "machbar" } : null) || (z && z.hindernis ? { text: z.hindernis.text, grund: "machbar" } : null) });
  }
  return { seiten, ...(ungeprueft ? { ungeprueft: true } : {}) };
}
export const tauschGrundText = (s, t = (x) => x) => (s.grund ? uebergangenText(s.grund, t) : t("die Planungsregel lässt es nicht zu"));

/** Une distance, avec son état : jamais devinée, jamais zéro pour une absence. */
export function entfernung(matrix, person, baustelle, stammdaten) {
  const m = ((stammdaten && stammdaten.mitarbeiter) || []).find((x) => x && x.id === person.id) || {}, von = clean(m.start || m.adresse), nach = clean(baustelle && baustelle.addr);
  if (!matrix) return { km: null, grund: "Die Entfernungs-Matrix wurde hier nicht gelesen." };
  if (!von) return { km: null, grund: "Startadresse der Person fehlt" };
  if (!nach) return { km: null, grund: "Adresse der Baustelle fehlt" };
  const d = planungsDistanz(matrix, { art: MATRIX_ART.MA_BAU, von, nach });
  return d.km == null ? { km: null, grund: "Diese Strecke ist noch nicht berechnet." } : { km: Math.round(Number(d.km)), quelle: d.quelle || "", geschaetzt: !d.rankfaehig };
}
export function naechstePersonen(matrix, baustelle, stammdaten, max = 5) {
  const l = ((stammdaten && stammdaten.mitarbeiter) || []).filter((m) => m && clean(m.name)).map((m) => ({ name: clean(m.name), ...entfernung(matrix, m, baustelle, stammdaten) }));
  return { liste: l.filter((x) => x.km != null).sort((a, b) => a.km - b.km || a.name.localeCompare(b.name)).slice(0, max), ohne: l.filter((x) => x.km == null).length };
}

/** « Warum Adel und nicht Stefan ? » : ce que le brouillon affiché a lu, ligne par ligne. → [{ zeile, a: [raisons], b: { art, text } }] */
export function warumZeilen(vorschlag, { a, b = null, d = null }, t = (x) => x) {
  const k = (x) => namensSchluessel(x);
  return ((vorschlag && vorschlag.zeilen) || []).filter((z) => z.vorschlag && k(z.vorschlag) === k(a.name) && (d == null || z.d === d)).map((z) => {
    const alt = b && z.alternativen.findIndex((x) => k(x.name) === k(b.name)), weg = b && z.uebergangen.find((x) => k(x.name) === k(b.name));
    return { zeile: z, a: vorschlagGruende(z.fakten, t).map((g) => g.text), b: !b ? null : alt >= 0 ? { art: "danach", platz: alt + 2, gruende: vorschlagGruende(z.alternativen[alt].fakten, t).map((g) => g.text) } : weg ? { art: "passt_nicht", text: uebergangenText(weg, t) } : { art: "nicht_dabei" } };
  });
}
export { OFFEN_GRUND, personenIm };
