// JOSAN HANDELN 12 (24.12.2026) — Plan : une Schicht de plus sur la ligne d'un chantier (plan-a3), et le retour de la dernière chose que Josan a posée dans le plan (plan-a11). Clé `josan:zwilling_eins_1223`.
// plan-a3 : le calcul de l'écran (`spurenAnlegen`), écrit par la porte qui relit la semaine au serveur (`writeWeekZusammengefuehrt`, `ausServer`). plan-a11 : les portes de retour qui existent déjà.
import { urteil, ANTWORT_FEHLT } from "../../../lib/assistent/antwortFehlt.js"; import { spurJetzt } from "../../../lib/antwortSpur.js";
import { spurenAnlegen, spurVon, zeileVon, zeilenBilden, SPUREN } from "../../../lib/schichtSpuren.js"; import { tagGeplant } from "../../../lib/tagMarken.js";
import { anzeigeTag, berlinTag, dayDate, isoDay, monthKey, monthLabel } from "../../../lib/dates.js"; import { uhrzeitAus } from "../../../lib/assistent/lesehilfe.js";
import { planRueckgabeVorbereiten } from "../../../lib/assistent/planZurueck.js"; import { personenImSatz, teamAmTag, wocheFinden } from "../handelnEmpfaenger.js"; import { istGruppe, jeder } from "./alleJe1226.js";
import { txt, klein, nein, maVon, kwIm, kwVon, TAGWORT, orteIm, orteImSatz, tagLesen, ohneOrte } from "../handelnBueroHilfe.js"; import { kurz, leuteIm, fremdesWort } from "./haus-hilfe.js";

export const PL_TUER = Object.freeze({ SCHICHT: "planSchichtAnlegen", LETZTES: "planLetztesZurueck" });
const NICHT = "Der Plan ist nicht gelesen. Es wird nichts geändert."; const GEAENDERT = "Im Plan wurde inzwischen etwas geändert. Es wird nichts überschrieben. Frag bitte noch einmal.";
const BSP = "Zum Beispiel: Lege für Hanau in KW 3 eine Nachtschicht auf dieselbe Zeile, 22 bis 6 Uhr";
const TAGE = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];

// ---- plan-a3 --------------------------------------------------------------------------
const ART = { nacht: "N", "früh": "F", "spät": "S", tag: "T" }; const SCHICHT = /(nacht|früh|spät|tag)schicht/giu;
const arten = (s) => [...txt(s).matchAll(SCHICHT)].map((m) => ART[klein(m[1])]);
const tageVon = (b) => [0, 1, 2, 3, 4, 5, 6].filter((d) => tagGeplant(b && b.days && b.days[d]));
/** Ce que la carte a montré d'un Kasten : chantier, jours, heures, ligne. Autre chose au moment du oui : rien ne s'écrit. */
const bild = (b) => JSON.stringify([((b && b.titles) || []).map(txt), tageVon(b), tageVon(b).map((d) => txt(b.days[d].uhrzeit)), zeileVon(b && b.zeile), spurVon(b && b.spur)]);
/** Tout ce qu'une personne peut avoir ajouté dans la nouvelle Schicht. */
const inhalt = (b) => JSON.stringify([bild(b), txt(b && b.addr), ((b && b.pers) || []).flatMap((p) => ((p && p.perDay) || []).map((z) => [txt(z && z.gemeldet), txt(z && z.abgerechnet), txt(z && z.funktion)].join("|"))).filter((x) => x !== "||"),
  tageVon(b).map((d) => ["kunde", "anr", "ap", "tp", "status", "ln", "bemerkung"].map((f) => txt(b.days[d][f])))]);
const linie = (w, bi) => (zeilenBilden(w).find((z) => z.kaesten.some((k) => k.bi === bi)) || { kaesten: [] }).kaesten;

async function schichtLesen(o) {
  const weeks = ((o.welt || {}).data || {}).weeks; if (!Array.isArray(weeks)) return { halt: NICHT }; const heute = berlinTag(o.jetzt);
  const orte = orteImSatz(o.satz, o.welt); const [neu, alt] = arten(o.satz); const { rest } = leuteIm(o.satz, o, orte);
  const fremd = fremdesWort(rest.replace(/\b(?:dieselbe|gleiche|selbe|derselben|gleichen)\b/giu, "").replace(/\bZeile\b|\p{L}*schicht\b/giu, ""), [], { bekannt: orte }); if (fremd) return { halt: `Wily findet „${fremd}“ im Plan nicht. Schreib die Baustelle bitte so wie im Plan.` };
  const kommend = weeks.filter((w) => w && dayDate(w.monday, 6) && isoDay(dayDate(w.monday, 6)) >= heute); const mitOrt = (w, ort) => ((w && w.blocks) || []).some((b) => ((b && b.titles) || []).some((t) => klein(t) === klein(ort)));
  if (orte.length !== 1) return { halt: orte.length ? "Bitte nur eine Baustelle auf einmal nennen." : `Für welche Baustelle? ${BSP}`, zeilen: orte.length ? [] : [["Baustellen", kurz([...new Set(kommend.flatMap((w) => (w.blocks || []).flatMap((b) => (b && b.titles) || [])).map(txt).filter(Boolean))]) || "keine geplant"]] };
  const [ort] = orte; const zeilen = [["Baustelle", ort]];
  if (new RegExp(`(?:^|[^\\p{L}\\d.])${TAGWORT}(?=[\\s,;.!]|$)`, "iu").test(o.satz)) return { halt: `Die neue Schicht gilt für alle geplanten Tage der Woche. Nenn bitte die Woche statt des Tages. ${BSP}`, zeilen };
  const kw = kwIm(o.satz); const naechste = /\bnächste[nr]?\s+woche\b/iu.test(o.satz); const diese = /\bdiese[nr]?\s+woche\b/iu.test(o.satz); let week;
  if (kw != null || naechste || diese) { week = wocheFinden(o.welt, kw != null ? { kw } : { naechsteWoche: naechste }, o.jetzt); if (!week) return { halt: "Diese Woche ist im Plan nicht geladen.", zeilen }; }
  else { const l = kommend.filter((w) => mitOrt(w, ort)); if (l.length !== 1) return { halt: l.length ? `In welcher Woche? ${BSP}` : "Diese Baustelle steht in keiner kommenden Woche im Plan.", zeilen: l.length ? [...zeilen, ["Möglich", l.map((w) => `KW ${kwVon(w)}`).join(", ")]] : zeilen }; [week] = l; }
  zeilen.push(["Woche", `KW ${kwVon(week)}`]);
  const treffer = (week.blocks || []).map((b, bi) => ({ b, bi })).filter(({ b }) => ((b && b.titles) || []).some((t) => klein(t) === klein(ort))); if (!treffer.length) return { halt: `${ort} steht in dieser Woche nicht im Plan.`, zeilen };
  const zl = new Set(treffer.map(({ b, bi }) => zeileVon(b.zeile) || `k${bi}`)); if (zl.size > 1) return { halt: `${ort} steht in dieser Woche in ${zl.size} Zeilen. Leg die Schicht bitte im Plan an der richtigen Zeile an.`, zeilen };
  const { bi } = treffer[0]; const b = week.blocks[bi]; const da = linie(week, bi).map((k) => k.spur).filter(Boolean); const name = SPUREN[neu].name;
  if (da.includes(neu)) return { halt: `Auf dieser Zeile gibt es die ${name} schon.`, zeilen };
  const tage = tageVon(b); if (!tage.length) return { halt: `${ort} hat in dieser Woche noch keinen geplanten Tag.`, zeilen };
  let basis = spurVon(b.spur); const zeiten = [...new Set(tage.map((d) => txt(b.days[d].uhrzeit)).filter(Boolean))];
  if (!basis) {
    const { spurAusUhrzeit } = await import("../../../lib/dispoImport.js"); const l = [...new Set(zeiten.map((z) => spurAusUhrzeit(z)))]; basis = alt || (l.length === 1 ? spurVon(l[0]) : "");
    if (!basis) return { halt: `Welche Schicht steht dort schon? Zum Beispiel: Lege für ${ort} in KW ${kwVon(week)} eine ${name} zur ${neu === "F" ? "Spätschicht" : "Frühschicht"} auf dieselbe Zeile`, zeilen: [...zeilen, ["Dort steht", zeiten.join(", ") || "ohne Uhrzeit"]] };
    if (basis === neu) return { halt: `Die Schicht, die dort steht, ist schon die ${name}${zeiten.length ? ` (${zeiten.join(", ")})` : ""}.`, zeilen };
  }
  const z = uhrzeitAus(txt(o.satz).replace(/\bkw\s*\d{1,2}/iu, " ")); const uhrzeit = z ? `${z.von}-${z.bis}` : "";
  zeilen.push(["Neu", name], ["Tage", tage.map((d) => `${TAGE[d]} ${anzeigeTag(isoDay(dayDate(week.monday, d)))}`).join(", ")], ["Uhrzeit", uhrzeit || "leer, trägst du danach im Plan ein"], ["Dort steht schon", (da.length ? da : [basis]).map((x) => SPUREN[x].name).join(", ") + (zeiten.length ? ` (${zeiten.join(", ")})` : "")]);
  return { zeilen, offen: ["Personen werden nicht eingeplant. Die neue Schicht beginnt ohne Team."], schritt: { porte: PL_TUER.SCHICHT, args: { weekTag: week.tag, bi, baustelle: ort, spur: neu, basis, uhrzeit, stand: bild(b) }, text: `Eine ${name} für ${ort} in KW ${kwVon(week)} anlegen, auf derselben Zeile` } };
}

const planRepo = async () => (await import("../../../data/repositories/planung.js")).planungRepository;
/** L'écran relit la semaine après la fenêtre anti-écho, comme après « Plan senden » : sinon son prochain enregistrement déferait la nouvelle Schicht. */
const nachlesen = (tag) => { setTimeout(async () => { try { await (await import("../../../lib/leseFehler.js")).zustandNeuLesen([`plan:week:${tag}`]); } catch { /* l'écran relira au prochain signal */ } }, 1800); };
async function verlauf(e) { try { await (await import("../../../lib/verlauf.js")).logEreignis({ domaene: "plan", ...e }); } catch { /* la trace de l'ordre reste */ } }
async function monatZu(week, tage) {
  const [{ ersterGesperrterMonat }, { abschlussRepository }] = await Promise.all([import("../../../lib/bugs947/monatsgarde.js"), import("../../abschluss/repository.js")]);
  const m = await ersterGesperrterMonat([...new Set(tage.map((d) => monthKey(dayDate(week.monday, d))))], (k) => abschlussRepository.istGeschlossen(k)); return m ? nein("monat_geschlossen", `${monthLabel(m)}: Monat abgeschlossen, keine Änderung mehr möglich.`) : null;
}
/** Écrit sur la semaine relue DANS la file. `bauen(semaine)` rend la semaine changée, ou `{ refus }`. */
async function schreiben(weekTag, bauen) {
  const repo = await planRepo(); const ab = spurJetzt(); let grund = null;
  try {
    const r = await repo.writeWeekZusammengefuehrt(weekTag, null, { ausServer: (w) => { grund = null; if (!w || !Array.isArray(w.blocks)) { grund = nein("nicht_gelesen", NICHT); return null; } const x = bauen(JSON.parse(JSON.stringify(w))); if (x.refus) { grund = x; return null; } return x; } });
    if (grund) return grund; if (!r || r.gespeichert !== true || !r.woche) return nein("nicht_gespeichert", "Der Plan wurde nicht gespeichert."); nachlesen(weekTag); return { ok: true, woche: r.woche };
  } catch (e) { if (grund) return grund; return urteil(e, ab).art === "nein" ? nein("abgelehnt", txt(e && e.message) || "Der Plan wurde nicht gespeichert.") : nein(ANTWORT_FEHLT.code, ANTWORT_FEHLT.text); }
}
async function schichtAnlegen({ weekTag, bi, baustelle, spur, basis, uhrzeit, stand: gesehen, von: wer } = {}) {
  const w = await (await planRepo()).readWeek(weekTag, { basis: false }); const b = w && w.blocks && w.blocks[bi]; if (!b) return nein("nicht_gelesen", NICHT);
  const dort = (b.titles || []).some((t) => klein(t) === klein(baustelle)); if (dort && linie(w, bi).some((k) => k.spur === spur)) return { ok: true, neu: null, hinweis: `Die ${SPUREN[spur].name} war schon da.` };
  if (!dort || bild(b) !== gesehen) return nein("geaendert", GEAENDERT); const zu = await monatZu(w, tageVon(b)); if (zu) return zu;
  let neu = null; let zeile = "";
  const r = await schreiben(weekTag, (s) => {
    const k = s.blocks[bi]; if (!k || bild(k) !== gesehen || linie(s, bi).some((x) => x.spur === spur)) return nein("geaendert", GEAENDERT);
    const x = spurenAnlegen(s, bi, spurVon(k.spur) ? [spur] : [basis, spur]); if (x.refus || x.neu.length !== 1) return nein("nicht_angelegt", "Keine neue Schicht angelegt.");
    [neu] = x.neu; zeile = x.zeile; if (uhrzeit) for (const d of tageVon(x.woche.blocks[neu])) x.woche.blocks[neu].days[d].uhrzeit = uhrzeit; return x.woche;
  });
  if (!r.ok) return r; const n = r.woche.blocks[neu]; if (!n || spurVon(n.spur) !== spur || zeileVon(n.zeile) !== zeile) return nein(ANTWORT_FEHLT.code, ANTWORT_FEHLT.text);
  await verlauf({ aktion: "schichten_angelegt", ref: weekTag, nachher: baustelle, details: { woche: weekTag, block: bi, zeile, spuren: [spur], neu: [neu], ueber: "assistent", freigegebenVon: txt(wer) || null } });
  return { ok: true, neu, zeile, inhalt: inhalt(n), basisVorher: { zeile: JSON.parse(gesehen)[3], spur: JSON.parse(gesehen)[4] }, hinweis: uhrzeit ? null : "Ohne Uhrzeit angelegt. Trag bitte Uhrzeit und Team im Plan ein." };
}
async function schichtWeg({ weekTag, bi, baustelle, ergebnis, von: wer } = {}) {
  const e = ergebnis || {}; if (!Number.isInteger(e.neu)) return nein("nichts", "Hier ist nichts zurückzunehmen: die Schicht war schon vorher da.");
  const w = await (await planRepo()).readWeek(weekTag, { basis: false }); if (!w || !Array.isArray(w.blocks)) return nein("nicht_gelesen", NICHT); if (w.blocks[e.neu]) { const zu = await monatZu(w, tageVon(w.blocks[e.neu])); if (zu) return zu; }
  const r = await schreiben(weekTag, (s) => {
    const n = s.blocks[e.neu]; if (!n || inhalt(n) !== e.inhalt) return nein("geaendert", "In der neuen Schicht wurde schon etwas eingetragen. Wily löscht sie nicht. Sieh bitte im Plan nach.");
    if (s.blocks.length - 1 !== e.neu) return nein("geaendert", "Danach kam noch eine Baustelle in den Plan. Lösch die Schicht bitte dort von Hand.");
    s.blocks.pop(); const b = s.blocks[bi]; const mit = b && s.blocks.some((x, i) => i !== bi && x && zeileVon(x.zeile) === e.zeile);
    if (b && !mit && zeileVon(b.zeile) === e.zeile) { if (!e.basisVorher.zeile) delete b.zeile; if (!e.basisVorher.spur) delete b.spur; } return s;
  });
  if (!r.ok) return r; await verlauf({ aktion: "schicht_geloescht", ref: weekTag, vorher: baustelle, details: { woche: weekTag, block: e.neu, ueber: "assistent", rueckgaengig: true, freigegebenVon: txt(wer) || null } }); return { ok: true };
}

// ---- plan-a11 : ce que Josan a posé dans le plan, depuis que l'app est ouverte ----------
const LETZTE = []; let zaehler = 0; const MAX = 20;
/** Bancs seulement. */
export const letzteVergessen = () => { LETZTE.length = 0; };
const merken = (wer, porte, args, ergebnis) => { if (!txt(wer) || !ergebnis || ergebnis.ok === false) return; zaehler += 1; LETZTE.push({ id: zaehler, wer: klein(wer), porte, args, ergebnis, um: Date.now() }); if (LETZTE.length > MAX) LETZTE.shift(); };
/** Le même résultat, même relu d'une copie (la carte et le stockage de l'onglet rendent une copie, pas l'objet). */
const gleich = (a, b) => a === b || (!!a && !!b && typeof a === "object" && typeof b === "object" && Object.keys(a).length > 0 && Object.keys(a).every((k) => JSON.stringify(a[k]) === JSON.stringify(b[k])));
const vergessen = (ergebnis) => { let i = LETZTE.length - 1; while (i >= 0 && !gleich(LETZTE[i].ergebnis, ergebnis)) i -= 1; if (i >= 0) LETZTE.splice(i, 1); };
const letzter = (wer) => LETZTE.filter((x) => x.wer === klein(wer)).at(-1) || null;
function zeigen(x, weeks) {
  const e = x.ergebnis; const uhr = ["Eingetragen um", new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" }).format(new Date(x.um))];
  if (x.porte === PL_TUER.SCHICHT) return { text: `Die ${SPUREN[x.args.spur].name} für ${x.args.baustelle} wieder entfernen`, zeilen: [["Was", `${SPUREN[x.args.spur].name} angelegt`], ["Baustelle", x.args.baustelle], uhr] };
  if (e.art === "entfernt") { const x2 = e.entfernt || {}, t = (x2.plaetze || []).map((p) => anzeigeTag(p.iso)).join(", "); return { text: `${txt(e.person)} am ${t} wieder in den Plan eintragen`, zeilen: [["Was", "Aus dem Plan genommen"], ["Person", txt(e.person)], ["Tag", t], uhr] }; }
  if (e.art === "raus") { const q = e.raus; return { text: `${q.person} am ${anzeigeTag(q.iso)} wieder nach ${q.seiten[0].baustelle} einplanen`, zeilen: [["Was", q.seiten.length > 1 ? "Versetzt" : "Aus dem Plan genommen"], ["Person", q.person], ["Tag", anzeigeTag(q.iso)], uhr] }; }
  if (e.art === "ordre") { const t = (e.ordre || {}).text || "Letzte Änderung im Plan"; return { text: `Zurücknehmen: ${t}`, zeilen: [["Was", t], uhr] }; }
  if (e.art === "tausch") { const t = e.tausch || {}; const n = (t.seiten || []).map((s) => txt(s.name)).join(" und "); return { text: `Den Tausch von ${n} zurücknehmen`, zeilen: [["Was", "Tausch"], ["Personen", n], uhr] }; }
  const r = planRueckgabeVorbereiten({ weeks, ergebnis: e }); if (!r.ok) return { halt: r.refus.text, zeilen: [["Person", txt(e.person)], uhr] };
  const tag = anzeigeTag(isoDay(dayDate(weeks[r.wi].monday, r.tag))); return { text: `${r.person} am ${tag} wieder aus dem Plan nehmen`, zeilen: [["Was", "Einplanung"], ["Person", r.person], ["Tag", tag], ["Baustelle", r.baustelle || "offen"], uhr] };
}
async function letztesLesen(o) {
  const weeks = ((o.welt || {}).data || {}).weeks; if (!Array.isArray(weeks)) return { halt: NICHT }; const x = letzter(o.kontext.person && o.kontext.person.name);
  if (!x) return { halt: "Seit du die App geöffnet hast, hat Wily für dich nichts in den Plan eingetragen. Was du im Planungsassistenten übernommen hast, nimmst du dort mit „Zurücknehmen“ zurück." };
  const z = zeigen(x, weeks); if (z.halt) return z;
  return { zeilen: z.zeilen, offen: ["Das lässt sich danach nicht mit „Rückgängig“ wiederholen. Du kannst es neu eintragen."], schritt: { porte: PL_TUER.LETZTES, args: { nr: x.id }, text: z.text } };
}

// ---- S5 24.12 : « Nimm Max morgen aus dem Plan », « Verschiebe Max morgen nach Kandel » (lib/assistent/planRaus1224.js) ----------
const ANDERS = /\b(?:fahr\p{L}*|auto|bus|unterkunft|bett|zimmer|haus|wohnung|pension|gruppe|chat|verteiler|liste|aufgabe|antrag|urlaub|abwesenheit|krankmeldung|dokument|nachweis|termin|frist|nachricht)\b/iu;
const RAUS = /^(?!.*\b(?:zugriff|zugang|rechte?|berechtigung)\b)(?:bitte\s+)?(?:(?:nimm|hol\S*|trag\S*|plan\S*|setz\S*)\s.*\b(?:raus|heraus|aus|weg|aus\s+(?:dem|der)\s+(?:wochen)?(?:plan|schicht))|(?:streich|entfern|lösch)\S*\s.+)[.!\s]*$/iu;
const VERSETZE = /^(?:bitte\s+)?(?:verschieb|versetz|verleg|umsetz|setz|schieb|zieh|nimm|plan)\S*\s.*\b(?:nach|auf|zu[rm]?|in)\s+\S/iu, NACH = /\b(?:nach|auf|zu[rm]?|in)\s+(?!(?:heute|morgen|übermorgen|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|den|\d))(?=\S)/giu;
const nurEiner = (s, welt) => !/\?\s*$/u.test(s) && !ANDERS.test(s) && ((p) => p.personen.length === 1 || (!p.personen.length && p.mehrdeutig.length > 0))(personenImSatz(ohneOrte(s, welt), maVon(welt)));
const zielIn = (s, welt) => { const t = [...s.matchAll(NACH)].at(-1); return t ? orteImSatz(s.slice(t.index + t[0].length), welt) : []; };
const BSP_RAUS = "Zum Beispiel: Nimm Max Muster morgen aus dem Plan", BSP_NACH = "Zum Beispiel: Verschiebe Max Muster morgen nach Hanau";
const rausLesen = (was) => async (o) => {
  const data = (o.welt || {}).data || {}, weeks = data.weeks; if (!Array.isArray(weeks)) return { halt: NICHT }; const { personen, mehrdeutig } = o.nur ? { personen: [o.nur.person], mehrdeutig: [] } : personenImSatz(ohneOrte(o.satz, o.welt), maVon(o.welt)); if (!personen.length) return { halt: `Mehrere Personen heißen ${mehrdeutig[0]}. Bitte Vor- und Nachnamen nennen.` };
  const name = personen[0].name, zeilen = [["Person", name]], t = new RegExp(`(?:^|[^\\p{L}\\d.])(${TAGWORT})(?=[\\s,;:.!]|$)`, "iu").exec(o.satz), iso = t ? tagLesen(t[1], o.jetzt) : null; if (!iso) return { halt: `An welchem Tag? ${was === "raus" ? BSP_RAUS : BSP_NACH}`, zeilen };
  zeilen.push(["Wann", anzeigeTag(iso)]); const ziele = was === "versetze" ? zielIn(o.satz, o.welt) : [], hier = was === "raus" ? orteImSatz(o.satz, o.welt) : []; if (was === "versetze" && ziele.length !== 1) return { halt: `Auf welche Baustelle? Schreib den Namen bitte so wie im Plan. ${BSP_NACH}`, zeilen };
  const [{ rausVorbereiten }, { planSchichtVorbereiten, zeileNeuAn, wocheMitZeile }, { darfEingeplantWerden, personDerZelle }] = await Promise.all([import("../../../lib/assistent/planRaus1224.js"), import("../../../lib/assistent/planTuer.js"), import("../../einsatzsteuerung/logic.js")]);
  const args = { was, person: name, iso, ort: o.nur && o.nur.ort ? o.nur.ort : hier.length === 1 ? hier[0] : null, ziel: ziele[0] || null, zeit: { iso } }; let darf = null;
  if (was === "versetze") { const ctx = o.welt && typeof o.welt.ctxFuer === "function" ? o.welt.ctxFuer(new Date(`${iso}T12:00:00`)) : null, k = ctx && ctx.tuerKontext; if (!k) return { halt: "Die Unterlagen für die Prüfung sind noch nicht gelesen. Es wird nichts geändert. Frag gleich noch einmal.", zeilen };
    darf = (n, dd, funktion, zweitfunktion = "") => darfEingeplantWerden(personDerZelle(data.stammdaten, { gemeldet: n }).ma, { datum: dd, funktion, name: n, zweitfunktion }, k); }
  const r = rausVorbereiten({ weeks, args, stammdaten: data.stammdaten, darf, einplanen: planSchichtVorbereiten, jetzt: o.jetzt, zeileNeu: zeileNeuAn() }); if (!r.ok) return { halt: /[.!?]$/u.test(r.refus.text) ? r.refus.text : `Nicht möglich, wegen: ${r.refus.text}`, zeilen };
  const [weg, neu] = r.seiten, platz = (s) => `${s.baustelle || "ohne Baustelle"} (${s.funktion || "ohne Funktion"})`; zeilen.push([neu ? "Von" : "Baustelle", platz(weg)]); if (!neu) zeilen.push(["Was", "Aus dem Plan herausnehmen"]); if (neu) zeilen.push(["Nach", platz(neu)], ...(neu.neueZeile ? [["Platz", "eine neue Zeile in der Schicht"]] : []));
  if (neu) { const [{ arbzgZelle }, { wocheOhne }] = await Promise.all([import("../arbzgZelle.js"), import("../../../lib/assistent/planRaus1224.js")]), a = arbzgZelle({ week: wocheMitZeile(wocheOhne(weeks[r.wi], weg, r.tag), { ...neu, tag: r.tag }), bi: neu.bi, pi: neu.pi, d: r.tag, feld: "gemeldet", wert: name, drole: o.kontext && o.kontext.drole, wochen: weeks }); if (!a.erlaubt) return { halt: txt(a.grund), zeilen }; }
  return { zeilen, offen: [`${neu ? "Die alte Zeile" : "Die Zeile"} ist danach frei und braucht Ersatz.`, `${o.nur ? "Wer schon zugesagt hat, bekommt sofort eine Mitteilung." : `Hat ${name} schon zugesagt, geht sofort eine Mitteilung hin.`}${neu ? " Die neue Schicht geht mit „Plan senden“ raus." : ""}`],
    schritt: { porte: "planSchreiben", args: { ...args, ...(neu ? { funktion: neu.funktion } : {}) }, text: neu ? `${name} am ${anzeigeTag(iso)} von ${weg.baustelle} nach ${neu.baustelle} versetzen` : `${name} am ${anzeigeTag(iso)} aus dem Plan nehmen (${weg.baustelle})` } };
};

/** « Nimm alle am Freitag in Hanau aus dem Plan, außer Hanno » (S1 26.12, alleJe1226.js) : jede Schicht dieses Tages, eine nach der anderen. */
const rausWer = async (o, g, da) => { const t = new RegExp(`(?:^|[^\\p{L}\\d.])(${TAGWORT})(?=[\\s,;:.!]|$)`, "iu").exec(o.satz), iso = t ? tagLesen(t[1], o.jetzt) : null; if (!iso) return { halt: `An welchem Tag? ${BSP_RAUS}` }; const orte = orteImSatz(o.satz, o.welt), hier = orte.length ? orte : orteIm(o.welt);
  return da.flatMap((person) => { const l = hier.filter((ort) => (teamAmTag(o.welt, ort, iso) || []).some((p) => (p.maId ? p.maId === person.maId : klein(p.name) === klein(person.name)))); return l.length ? l.map((ort) => ({ person, ort })) : g.leute ? [{ person }] : []; }); };
const rausJe = jeder(rausLesen("raus"), { wer: rausWer, mitOrt: true, je: /^Baustelle$/u, keiner: "An diesem Tag ist niemand davon eingeplant." });
const MIT_SCHICHT = /^(?:bitte\s+)?(?:lege?|stelle?|füge?|trage?|mache?)\s(?:.*\s)?(?:eine|die|noch\s+eine|zusätzliche|weitere)\s+(?:\p{L}+\s+)?(?:nacht|früh|spät|tag)schicht(?=[\s,.!]|$)/iu;
export const PL_GESTEN = Object.freeze([
  { id: "pl_versetze", titel: "Person im Plan versetzen", auftrag: "plan-schreiben", ansichten: ["plan"], recht: ["plan"], re: VERSETZE, passt: (s, welt) => nurEiner(s, welt) && !/\s(?:raus|heraus|aus|ein|weg)\s*[.!]*$/iu.test(s) && zielIn(s, welt).length === 1, lesen: rausLesen("versetze") },
  { id: "pl_raus", titel: "Person aus dem Plan nehmen", auftrag: "plan-schreiben", ansichten: ["plan"], recht: ["plan"], re: RAUS, passt: (s, welt) => !/\b(?:vorschuss|vorschüsse|abzug|abzüge|auslagen?|spesen|zulagen?|stundens[aä]tz\w*|fahrgeld\w*|lohn|gehalt|bonus|prämie|konto|büro\S*|zugang|zugriff|account|login|rollen?|rechte?|schreibrecht\S*)(?![\p{L}])/iu.test(s) && (nurEiner(s.replace(/[.!\s]+$/u, ""), welt) || (!/\?\s*$/u.test(s) && !ANDERS.test(s) && new RegExp(TAGWORT, "iu").test(s) && istGruppe(s, welt))), lesen: rausJe },
  { id: "pl_schicht", titel: "Schicht auf derselben Zeile anlegen", auftrag: "plan-schreiben", ansichten: ["plan"], recht: ["plan"], re: MIT_SCHICHT, passt: (s, welt) => { const p = personenImSatz(s, maVon(welt)); return !/\?\s*$/u.test(s) && !p.personen.length && !p.mehrdeutig.length; }, lesen: schichtLesen },
  { id: "pl_letztes", titel: "Letzten Eintrag im Plan zurücknehmen", auftrag: "plan-schreiben", ansichten: ["plan"], recht: ["plan"], re: /^(?:bitte\s+)?(?:nimm|mache?|ziehe?)\s+(?:bitte\s+)?(?:den|die|das|deinen|deine)\s+letzten?\s+(?:plan-?\s?)?(?:vorschlag|einplanung|planung|eintrag|änderung|tausch|planvorschlag|planänderung)(?:\s+(?:im|aus\s+dem|vom)\s+(?:wochen)?plan)?\s+(?:wieder\s+)?(?:zurück|rückgängig)\s*[.!]*$/iu, lesen: letztesLesen },
]);
/** tueren : celles de l'hôte. Ses deux portes du plan gardent leur travail ; Josan retient seulement ce qu'elles ont rendu. */
export function plTueren(tueren = {}) {
  const t = tueren || {}; const eigen = {};
  if (typeof t.planSchreiben === "function") eigen.planSchreiben = async (args = {}) => { const r = await t.planSchreiben(args); merken(args.von, "planSchreiben", args, r); return r; };
  if (typeof t.planZuruecknehmen === "function") eigen.planZuruecknehmen = async (args = {}) => { const r = await t.planZuruecknehmen(args); if (!r || r.ok !== false) vergessen(args.ergebnis); return r; };
  const anlegen = async (args = {}) => { const r = await schichtAnlegen(args); if (Number.isInteger(r.neu)) merken(args.von, PL_TUER.SCHICHT, args, r); return r; };
  const weg = async (args = {}) => { const r = await schichtWeg(args); if (r.ok) vergessen(args.ergebnis); return r; };
  return {
    ...eigen, [PL_TUER.SCHICHT]: anlegen, planSchichtAnlegenZurueck: weg,
    [PL_TUER.LETZTES]: async ({ nr, von: wer } = {}) => {
      const x = letzter(wer); if (!x || x.id !== nr) return nein("geaendert", LETZTE.some((y) => y.id === nr) ? "Inzwischen hat Wily noch etwas in den Plan eingetragen. Frag bitte noch einmal." : "Das ist schon zurückgenommen.");
      if (x.porte === PL_TUER.SCHICHT) return weg({ ...x.args, ergebnis: x.ergebnis, von: wer });
      if (!eigen.planZuruecknehmen) return nein("ohne_tuer", "Der Plan ist hier nicht erreichbar. Es wird nichts zurückgenommen."); const r = await eigen.planZuruecknehmen({ ...x.args, ergebnis: x.ergebnis, von: wer }); return r && r.ok === false ? r : { ok: true };
    },
  };
}
