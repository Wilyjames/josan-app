// JOSAN HANDELN 12 (24.12.2026) — PROJEKTE : anlegen, abschließen (archivieren), Nachtrag, Kundentermin. Les portes sont celles de l'écran « Projekte » (projekte/repository.js) et des Aufgaben.
import { txt, klein, orteImSatz, rufNeu, nein, RUECKNAHME, darf, sdVon, tagLesen, TAGWORT, datumZahlen } from "../handelnBueroHilfe.js";
import { anzeigeTag, berlinTag } from "../../../lib/dates.js";
import { euro, zahlAusDe } from "../../../lib/format.js";
import { schalterAn } from "../../../lib/schalterKarte.js"; import { kundeSperreText } from "../../../lib/kunden.js";
import { kurz, teilen, ohneEnde, enthaelt, planWochen, PLAN_FEHLT, projektName, nummern, projektFinden, projektZeile, einProjekt, mitOrt, Halt, mitHalt } from "./projektHilfe.js";

export const AKTE_TUER = Object.freeze({ ANLEGEN: "projektAnlegen", ABSCHLIESSEN: "projektAbschliessen", NACHTRAG: "nachtragErfassen", TERMIN: "kundenterminAnlegen" });
const NUR_MIT_NACHTRAG = "projekte:loeschen-nur-mit-nachtrag";
const kopfZeilen = (p) => [["Projekt", projektName(p)], ...(nummern(p) ? [["Nummer", nummern(p)]] : []), ...(txt(p.kunde) ? [["Kunde", txt(p.kunde)]] : [])];
// ---- 1. un projet depuis l'Auftrag du plan -------------------------------------------------------
const FELD = [["kunde", /^kunde:?\s+(.+)$/iu], ["pnr", /^(?:projekt-?\s?)?(?:nummer|nr\.?):?\s+(.+)$/iu], ["anr", /^a-?(?:nummer|nr\.?):?\s+(.+)$/iu], ["budget", /^budget:?\s+([\d.,]+)\s*(?:€|euro)?$/iu], ["von", /^(?:beginn|start)\S*:?\s+(?:am\s+)?(.+)$/iu], ["bis", /^ende:?\s+(?:am\s+)?(.+)$/iu]];
/** « Hanau Nord, Kunde Muster Bau, Nummer P-77, Budget 5.000 Euro ». */
function felderAus(text) {
  const f = { titel: "" }; for (const roh of text.split(/,\s+/u).map(ohneEnde).filter(Boolean)) { const t = FELD.find(([, re]) => re.test(roh)); if (t) f[t[0]] = ohneEnde(t[1].exec(roh)[1]); else if (!f.titel) f.titel = roh; else return { fremd: roh }; }
  return f;
}
/** « Leg das Projekt Hanau Nord für Muster Bau an, ab Februar » : Name, Kunde und Zeit ohne Doppelpunkt gesagt (S1 26.12). Der erste oder letzte Tag des Monats steht auf der Karte. */
const MON = ["januar", "februar", "märz", "april", "mai", "juni", "juli", "august", "september", "oktober", "november", "dezember"];
const monatsTag = (w, ende, jetzt) => { const m = /^(?:(anfang|mitte|ende)\s+)?(\p{L}+)(?:\s+(20\d{2}))?$/iu.exec(txt(w)), i = m ? MON.indexOf(klein(m[2])) : -1; if (i < 0) return txt(w); const h = berlinTag(jetzt), j = m[3] ? Number(m[3]) : Number(h.slice(0, 4)) + (i + 1 < Number(h.slice(5, 7)) || (i + 1 === Number(h.slice(5, 7)) && !ende) ? 1 : 0), t = /mitte/iu.test(m[1] || "") ? 15 : /ende/iu.test(m[1] || "") || (ende && !m[1]) ? new Date(Date.UTC(j, i + 1, 0)).getUTCDate() : 1; return `${String(t).padStart(2, "0")}.${String(i + 1).padStart(2, "0")}.${j}`; };
export function projektGesagt(kopf, jetzt = new Date()) {
  let s = ohneEnde(kopf).replace(/\s+anlegen(?=\s+(?:für|ab|von)\s)/iu, "").replace(/^(?:bitte\s+)?(?:leg|erstell|eröffne|mach)\S*\s+(?:mir\s+|uns\s+|bitte\s+)*/iu, ""), von = "", bis = ""; const ZT = "((?:(?:anfang|mitte|ende)\\s+)?(?:" + MON.join("|") + ")(?:\\s+20\\d{2})?|\\d{1,2}\\.\\s?(?:\\d{1,2}\\.(?:\\d{4})?|(?:" + MON.join("|") + ")(?:\\s+20\\d{2})?))";
  s = s.replace(new RegExp(`,?\\s*(?:bis)\\s+(?:zum\\s+)?${ZT}(?=$|[\\s,])`, "iu"), (_, t) => { bis = monatsTag(t, true, jetzt); return ""; }).replace(new RegExp(`,?\\s*(?:ab|von|vom|beginn|start|zum|beginnt(?:\\s+(?:am|im))?)\\s+(?:dem\\s+)?${ZT}(?=$|[\\s,])`, "iu"), (_, t) => { von = monatsTag(t, false, jetzt); return ""; });
  const m = /^(?:das\s+|ein\s+|eine\s+|die\s+)?(?:neue[sn]?\s+)?projekt\s+(?:namens\s+|mit\s+(?:dem\s+)?namen\s+)?["„]?(\p{L}[^,:"“]*?)["“]?(?:\s+(?:für|von|beim?)\s+(?:de[nmr]\s+|die\s+)?([^,:]+?))?\s*,?\s+an(?:legen)?\s*,?$/iu.exec(`${s.trim()}${/\san(?:legen)?\s*,?$/iu.test(s.trim()) ? "" : " an"}`);
  return m && !/^(?:aus|für|von|mit|an|in|auf|dem|der)(?=\s|$)/iu.test(m[1]) ? { titel: txt(m[1]), ...(m[2] ? { kunde: txt(m[2]).replace(/^kunden\s+/iu, "").replace(/^kunde\s+(?=\p{L}+\s+\p{L}|\p{L}+(?:bau|bahn)$)/iu, "") } : {}), ...(von ? { von } : {}), ...(bis ? { bis } : {}) } : null;
}
async function anlegenLesen(o) {
  const bsp = "Zum Beispiel: Lege die Baustelle Hanau aus dem Auftrag an. Oder: Lege ein Projekt an: Hanau Nord, Kunde Muster Bau, Nummer P-77";
  const projekte = await o.lesen.pjProjekte(); if (!projekte) return { halt: "Die Projekte sind nicht gelesen. Es wird nichts angelegt." }; const { kopf, text } = teilen(o.satz); let f;
  if (text) { f = felderAus(text); if (f.fremd) return { halt: `„${f.fremd}“ versteht Wily nicht. ${bsp}` }; if (!f.titel && !f.pnr) return { halt: `Es fehlt der Name des Projekts. ${bsp}` }; if (f.budget != null && zahlAusDe(f.budget) == null) return { halt: `Das Budget ist nicht lesbar. ${bsp}` }; }
  else {
    const nurKunde = /\bprojekt\s+(?:für|von)\s+(?:de[nm]\s+)?(kunden?\s+\p{Lu}\p{L}*)\s+(?:an|auf)$/iu.exec(ohneEnde(kopf)); if (nurKunde) return { halt: `Wie soll das Projekt heißen? Zum Beispiel: Lege ein Projekt an: Hanau Nord, ${nurKunde[1]}`, zeilen: [["Name", "fehlt"], ["Kunde", nurKunde[1]]] };   // S1 26.12 : ein Kunde ist kein Name
    const weeks = await planWochen(o); if (!weeks) return { halt: PLAN_FEHLT }; const { unbekannteNummern } = await import("../../projekte/logic.js"); const offen = unbekannteNummern({ weeks, projekte }); const nenn = (v) => [txt(v.baustelle) || "ohne Namen", txt(v.pnr) || txt(v.anr), txt(v.kunde)].filter(Boolean).join(", ");
    const dits = offen.filter((v) => [v.pnr, v.anr].some((x) => txt(x) && enthaelt(kopf, x))); const l = dits.length ? dits : offen.filter((v) => txt(v.baustelle) && enthaelt(kopf, v.baustelle));
    if (!l.length) { const da = projektFinden(kopf, projekte); if (da.projekt) return { halt: "Dieses Projekt gibt es schon.", zeilen: kopfZeilen(da.projekt) }; }
    const gesagt = l.length ? null : projektGesagt(kopf, o.jetzt); if (gesagt) f = gesagt; else {
    if (!offen.length) return { halt: `Im Plan steht kein Auftrag, der noch ohne Projekt ist. ${bsp}` };
    const nurEiner = !l.length && offen.length === 1 && !/\b(?:baustelle|projekt)\s+(?!aus\b|an\b)["„]?\p{L}/iu.test(kopf); const v = l.length === 1 ? l[0] : nurEiner ? offen[0] : null;
    if (!v) return { halt: `${l.length ? "Mehrere Aufträge passen. Nenn bitte die Nummer." : "Aus welchem Auftrag?"} ${bsp}`, zeilen: [["Im Plan noch ohne Projekt", kurz((l.length ? l : offen).map(nenn))]] };
    f = { titel: txt(v.baustelle), kunde: txt(v.kunde), pnr: txt(v.pnr), anr: txt(v.anr) }; }
  }
  const felder = { titel: f.titel || "", kunde: f.kunde || "", pnr: f.pnr || "", anrs: f.anr ? [f.anr] : [], ...(f.budget != null ? { budget: zahlAusDe(f.budget) } : {}) }; const zeilen = [["Name", felder.titel || "ohne Namen"], ["Kunde", felder.kunde || "nicht genannt"], ["Projekt-Nr.", felder.pnr || "nicht genannt"], ...(felder.anrs.length ? [["A-Nummer", felder.anrs[0]]] : []), ["Budget", felder.budget ? euro(felder.budget) : "noch keins"]];
  for (const [k, w] of [["von", "Beginn"], ["bis", "Ende"]]) if (f[k]) { const tag = tagLesen(datumZahlen(f[k]), o.jetzt); if (!tag) return { halt: `${w}: Dieser Tag ist nicht lesbar oder schon vorbei. ${bsp}`, zeilen }; felder.zeitraum = { ...(felder.zeitraum || {}), [k]: tag }; zeilen.push([w, anzeigeTag(tag)]); }
  { const zu = kundeSperreText(sdVon(o.welt), felder.kunde); if (zu) return { halt: zu, zeilen }; }   // S2 25.12 : der Kunde ist für neue Aufträge gesperrt
  const da = gibtEs(projekte, felder); if (da) return { halt: da.archiviert ? "Dieses Projekt gibt es schon, es liegt im Archiv." : "Dieses Projekt gibt es schon.", zeilen: kopfZeilen(da) };
  return { zeilen, offen: [`Am Wochenplan ändert sich nichts. ${felder.budget ? "Die Soll-Stunden" : "Budget und Soll"} trägst du im Projekt ein.`, ...(schalterAn(NUR_MIT_NACHTRAG) && !darf(["nachtrag"], o.kontext) ? ["Zurücknehmen kann das nur, wer auch Nachträge bearbeiten darf."] : [])],
    schritt: { porte: AKTE_TUER.ANLEGEN, args: { felder, profil: o.kontext.drole, schreibRechte: (sdVon(o.welt) || {}).schreibrechte || null }, text: "Das Projekt anlegen" } };
}
/** Le même numéro, ou le même nom chez le même Kunde : c'est lui. */
const gibtEs = (projekte, f) => projekte.find((p) => p && !p.geloescht && ((f.pnr && klein(p.pnr) === klein(f.pnr)) || (f.anrs.length && !f.pnr && (p.anrs || []).some((a) => klein(a) === klein(f.anrs[0]))) || (f.titel && klein(p.titel) === klein(f.titel) && (!f.pnr || !txt(p.pnr)) && (!f.kunde || !txt(p.kunde) || klein(p.kunde) === klein(f.kunde))))) || null;

// ---- 2. clore : l'écran « archiviert » le projet, et dit ce qui reste ouvert -----------------------
async function offenePunkte(o, projekt, weeks) {
  const [nachtraege, rechnungen] = await Promise.all([o.lesen.pjNachtraege(), o.lesen.pjRechnungen()]); if (!nachtraege || !rechnungen) return null;
  const { abschlussOffen } = await import("../../projekte/projektAbschlussOffen.js"); return { nachtraege, offen: abschlussOffen({ projekt, weeks, nachtraege, lvDaten: rechnungen, heute: berlinTag(o.jetzt) }) };
}
async function abschliessenLesen(o) {
  const bsp = "Zum Beispiel: Schließ die Baustelle Hanau ab"; const alle = await o.lesen.pjProjekte(); if (!alle) return { halt: "Die Projekte sind nicht gelesen. Es wird nichts abgeschlossen." };
  const aktiv = alle.filter((p) => p && !p.archiviert && !p.geloescht); const r = einProjekt(o.satz, aktiv, bsp);
  if (r.halt) { const alt = projektFinden(o.satz, alle.filter((p) => p && p.archiviert)); return alt.projekt && !(projektFinden(o.satz, aktiv).mehrere || []).length ? { halt: "Dieses Projekt ist schon abgeschlossen und liegt im Archiv.", zeilen: kopfZeilen(alt.projekt) } : r; }
  const p = r.projekt; const zeilen = mitOrt(kopfZeilen(p), o); const tag = new RegExp(`\\b(?:am|zum|ab)\\s+(${TAGWORT})`, "iu").exec(o.satz); if (tag && tagLesen(tag[1], o.jetzt) !== berlinTag(o.jetzt)) return { halt: `Wily schließt ein Projekt nur sofort ab, nicht für einen anderen Tag. ${bsp}`, zeilen };
  const weeks = await planWochen(o); if (!weeks) return { halt: PLAN_FEHLT, zeilen }; const x = await offenePunkte(o, p, weeks); if (!x) return { halt: "Die Nachträge oder die Rechnungen sind nicht gelesen. Es wird nichts abgeschlossen.", zeilen };
  const orte = (p.baustellen || []).map(txt).filter(Boolean);
  return { zeilen: [...zeilen, ...(orte.length > 1 ? [["Gehört dazu", kurz(orte)]] : []), ["Noch offen", x.offen.length ? kurz(x.offen, 8) : "nichts"]],
    offen: [...(orte.length > 1 ? ["Das ganze Projekt geht ins Archiv, nicht nur eine Baustelle."] : []), "Das Projekt verschwindet aus der Liste, sein Alarm schweigt. Nichts wird gelöscht, am Wochenplan ändert sich nichts."],
    schritt: { porte: AKTE_TUER.ABSCHLIESSEN, args: { id: p.id, stand: p.geaendert || null, name: projektName(p) }, text: x.offen.length ? "Das Projekt trotzdem ins Archiv legen" : "Das Projekt ins Archiv legen" } };
}

// ---- 3. un Nachtrag, saisi comme dans le formulaire libre ------------------------------------------------
const BETRAG = /(?:^|[\s,;(])(\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?|\d+(?:,\d{1,2})?)\s*(?:€|euro\b|eur\b)(?:\s*netto\b)?/iu;
const MENGE = /(?:^|[\s,;(])(\d+(?:,\d+)?)\s*(stunden?|std\.?|h|schichten|schicht|tage?|meter|m|stück|stk\.?)(?=[\s,;.)]|$)/iu; const EINHEIT = (w) => { const k = klein(w).replace(/\.$/u, ""); return /^(?:stunden?|std|h)$/u.test(k) ? "h" : /^(?:meter|m)$/u.test(k) ? "m" : /^(?:stück|stk)$/u.test(k) ? "Stück" : /^schicht/u.test(k) ? "Schichten" : "Tage"; };
const GRUND = /(?:[,;.]\s*|\s)(?:(?:begründung|grund):?\s+|weil\s+)(.+)$/iu;
async function nachtragLesen(o) {
  const bsp = "Zum Beispiel: Erstell einen Nachtrag für Hanau: Zusätzliche Nachtschicht, 8 Stunden, 1.200 Euro, weil der Kunde sie bestellt hat"; const { kopf, text } = teilen(o.satz);
  const projekte = await o.lesen.pjProjekte(); if (!projekte) return { halt: "Die Projekte sind nicht gelesen. Es wird nichts erfasst." }; const r = einProjekt(kopf, projekte.filter((p) => p && !p.archiviert && !p.geloescht), bsp); if (r.halt) return r; const p = r.projekt;
  const g = GRUND.exec(text); const begruendung = g ? ohneEnde(g[1]) : ""; let rest = g ? text.slice(0, g.index) : text; const b = BETRAG.exec(rest); const betrag = b ? zahlAusDe(b[1]) : null; if (b) rest = `${rest.slice(0, b.index)} ${rest.slice(b.index + b[0].length)}`;
  const m = MENGE.exec(rest); const menge = m ? zahlAusDe(m[1]) : 0; const einheit = m ? EINHEIT(m[2]) : ""; if (m) rest = `${rest.slice(0, m.index)} ${rest.slice(m.index + m[0].length)}`;
  const [{ NACHTRAG_TRACKER_SCHALTER }, { modellProjekt, NACHTRAG_MODELL_SCHALTER }, { losName }] = await Promise.all([import("../../projekte/einsatzProjekt.js"), import("../../projekte/nachtragModell.js"), import("../../projekte/trackerStatus.js")]);
  let los = null; const lose = (Array.isArray(p.lose) ? p.lose : []).filter(Boolean); if (schalterAn(NACHTRAG_TRACKER_SCHALTER)) { const l = lose.length === 1 ? lose : lose.filter((x) => enthaelt(rest, losName(x)) || enthaelt(kopf, losName(x))); if (l.length === 1) { los = l[0]; if (enthaelt(rest, losName(los))) rest = rest.replace(losName(los), " "); } }
  const betreff = ohneEnde(rest.split(/[,;]/u).map(txt).filter((x) => x && !/^(?:für|zu|von|netto|und)$/iu.test(x)).join(", ")).replace(/\s+(?:für|zu|über|von)$/iu, "");
  const zeilen = [...mitOrt(kopfZeilen(p), o), ...(los ? [["Los", losName(los)]] : []), ["Wofür", betreff || "fehlt"], ...(menge ? [["Menge", `${String(menge).replace(".", ",")} ${einheit}`]] : []), ["Betrag", betrag == null ? "fehlt" : `${euro(betrag)} netto`], ["Begründung", begruendung || "keine"]];
  if (schalterAn(NACHTRAG_MODELL_SCHALTER) && modellProjekt(p)) return { halt: "In diesem Projekt entsteht ein Nachtrag aus den Positionen im LV. Das machst du im Projekt selbst.", zeilen };
  if (schalterAn(NACHTRAG_TRACKER_SCHALTER) && !los) return { halt: lose.length ? `Zu welchem Los? Es gibt: ${kurz(lose.map(losName))}. ${bsp.replace(", weil", ", Los 1, weil")}` : "Dieses Projekt hat noch kein Los. Erst das LV importieren, dann den Nachtrag.", zeilen };
  if (!betreff || betrag == null || !(betrag > 0)) return { halt: `Wily braucht, wofür der Nachtrag ist, und den Betrag. ${bsp}`, zeilen };
  const nt = await o.lesen.pjNachtraege(); if (!nt) return { halt: "Die Nachträge sind nicht gelesen. Es wird nichts erfasst.", zeilen }; const gleich = nt.find((n) => n && n.projektId === p.id && !["abgelehnt", "storniert"].includes(n.status) && klein(n.betreff) === klein(betreff) && Number(n.betrag) === betrag);
  return { zeilen, offen: [...(gleich ? [`Es gibt schon den Nachtrag ${txt(gleich.nr)} mit demselben Betreff und Betrag. Dieser kommt dazu.`] : []), "Der Nachtrag wird nur erfasst. Zur Prüfung geben und beim Kunden einreichen machst du im Projekt."],
    schritt: { porte: AKTE_TUER.NACHTRAG, args: { projektId: p.id, ref: los ? `lv:${los.id}` : null, betreff, menge, einheit, betrag, begruendung, ruf: rufNeu() }, text: `Den Nachtrag über ${euro(betrag)} erfassen` } };
}

// ---- 4. le rendez-vous du Kunde : une tâche pour soi, avec le dossier en bref ----------------------------------
const UHR = /\bum\s+(\d{1,2})(?:[:.](\d{2}))?\s*(?:uhr)?(?=[\s,.:;]|$)/iu;
async function terminLesen(o) {
  const bsp = "Zum Beispiel: Bereite den Kundentermin für Hanau am 12.01.2027 um 10 Uhr vor"; const projekte = await o.lesen.pjProjekte(); if (!projekte) return { halt: "Die Projekte sind nicht gelesen. Es wird nichts angelegt." }; const { kopf, text } = teilen(o.satz);
  const r = einProjekt(kopf, projekte.filter((p) => p && !p.archiviert && !p.geloescht), bsp); if (r.halt) return r; const p = r.projekt; const t = new RegExp(`(?:^|\\s)(${TAGWORT})(?=[\\s,.:;]|$)`, "iu").exec(kopf); const tag = t ? tagLesen(t[1], o.jetzt) : null; const u = UHR.exec(kopf); const uhr = u && Number(u[1]) < 24 && Number(u[2] || 0) < 60 ? `${u[1].padStart(2, "0")}:${u[2] || "00"} Uhr` : "";
  const zeilen = mitOrt(kopfZeilen(p), o); if (!tag) return { halt: `${t ? "Dieser Tag ist schon vorbei." : "Es fehlt der Tag."} ${bsp}`, zeilen };
  const weeks = await planWochen(o); if (!weeks) return { halt: PLAN_FEHLT, zeilen }; const x = await offenePunkte(o, p, weeks); if (!x) return { halt: "Die Nachträge oder die Rechnungen sind nicht gelesen. Es wird nichts angelegt.", zeilen };
  const nt = x.nachtraege.filter((n) => n && n.projektId === p.id && ["erfasst", "pruefung", "eingereicht"].includes(n.status)).map((n) => `${txt(n.nr)} ${txt(n.betreff)}, ${euro(n.betrag || 0)}`);
  const punkte = [["Noch offen", x.offen.length ? kurz(x.offen, 8) : "nichts"], ...(nt.length ? [["Nachträge ohne Entscheidung", kurz(nt)]] : []), ...(text ? [["Notiz", text]] : [])];
  const titel = `Kundentermin ${projektName(p)}${uhr ? `, ${uhr}` : ""}`; const beschreibung = [...zeilen, ["Termin", [anzeigeTag(tag), uhr].filter(Boolean).join(", ")], ...punkte].map(([a, b]) => `${a}: ${b}`).join("\n");
  return { zeilen: [...zeilen, ["Termin", [anzeigeTag(tag), uhr].filter(Boolean).join(", ")], ...punkte], offen: ["Der Termin steht danach bei deinen Aufgaben, mit diesen Punkten. Der Kunde bekommt keine Nachricht."],
    schritt: { porte: AKTE_TUER.TERMIN, args: { titel, beschreibung, bis: tag, baustelle: projektName(p), ruf: rufNeu(), profil: o.kontext.drole }, text: "Den Termin mit den Punkten bei deinen Aufgaben eintragen" } };
}

const DING = "(?:baustellen?|projekte?s?)";
const IM_PLAN = /\b(?:wochen)?plan\b|\bkw\b|\bwoche\b|\bschicht/iu;
export const AKTE_GESTEN = Object.freeze([
  { id: "projektab", titel: "Projekt abschließen", auftrag: "aufgabe-zuweisen", ansichten: ["projekte"], recht: ["projekte"], re: new RegExp(`^(?!.*\\bplanungsf[aä]ll)(?:bitte\\s+)?(?:schlie(?:ß|ss)\\S*\\s.*\\bab\\b|(?:beende|archivier)\\S*\\s+(?:.*\\s)?${DING}\\b|(?:setz|stell|markier|mach)\\S*\\s+(?:.*\\s)?${DING}\\b.*\\b(?:abgeschlossen|fertig|beendet)\\b)`, "iu"),
    passt: (s, welt) => !/^\S+\s+(?:\S+\s+){0,2}?(?:monat\S*|tag\S*|woche|kw|aufgabe\S*|abweichung\S*|unterweisung\S*|bericht\S*|ma(?:ß|ss)nahme\S*|lohn\S*|inventur|schicht\S*|vertrag\S*)(?=\s)/iu.test(s.replace(/^bitte\s+/iu, "")) && (new RegExp(`\\b${DING}\\b`, "iu").test(s) || /auftrag\s+A-?\d{3,6}(?!\d)/iu.test(s) || projektNamen(welt).some((x) => enthaelt(s, x)) || orteImSatz(s, welt).length > 0), lesen: abschliessenLesen },
  { id: "projektneu", titel: "Projekt anlegen", auftrag: "aufgabe-zuweisen", ansichten: ["projekte"], recht: ["projekte"], re: new RegExp(`^(?:bitte\\s+)?(?:(?:leg|erstell|eröffne|mach)\\S*\\s+(?:mir\\s+)?(?:(?:die|das|ein|eine|einen|aus)\\s+)?(?:neue[sn]?\\s+)?${DING}\\b|(?:leg|erstell|mach|übernimm)\\S*\\s+.*\\bauftrag\\b.*\\bals\\s+(?:neues\\s+)?projekt\\b)`, "iu"), passt: (s) => !IM_PLAN.test(s.replace(/:\s.*$/u, "")) && !/\bab\s*[.!]*$/iu.test(s), lesen: anlegenLesen },
  { id: "nachtrag", titel: "Nachtrag erfassen", auftrag: "aufgabe-zuweisen", ansichten: ["projekte"], recht: ["nachtrag"], re: /^(?:bitte\s+)?(?:erstell|erfass|leg|schreib|mach|trag)\S*\s+(?:mir\s+)?(?:(?:ein|eine|einen|den|neuen)\s+)*nachtrag\b/iu, lesen: nachtragLesen },
  { id: "kundentermin", titel: "Kundentermin vorbereiten", auftrag: "aufgabe-zuweisen", ansichten: ["projekte"], recht: ["koordination"], re: /^(?:bitte\s+)?(?:bereite|plan|leg|trag|mach)\S*\s+.*\b(?:kundentermin|termin\s+(?:mit|beim?)\s+(?:dem\s+|der\s+)?kunden?)\b/iu, lesen: terminLesen },
]);
/** Les noms que la phrase peut porter sans dire « Baustelle » : ceux du plan chargé. */
const projektNamen = (welt) => [...new Set(((welt && welt.data && welt.data.weeks) || []).flatMap((w) => ((w && w.blocks) || []).flatMap((b) => (b && b.titles) || [])).map(txt).filter(Boolean))];

const repo = async () => (await import("../../projekte/repository.js")).projekteRepository; const koord = async () => (await import("../../koordination/repository.js")).koordinationRepository;
const projektBesitz = (alle, id) => (Array.isArray(alle) ? alle : []).find((x) => x && x.id === id) || null;
export function akteTueren() {
  return {
    [AKTE_TUER.ANLEGEN]: async ({ felder, von: wer } = {}) => {
      const r = await repo(); const da = gibtEs((await r.liste()) || [], felder); if (da) return nein("schon_da", "Dieses Projekt hat inzwischen jemand angelegt. Es wird kein zweites angelegt.");
      let p; try { p = await r.anlegen(felder, wer); } catch (e) { if (/für neue Aufträge gesperrt/u.test(txt(e && e.message))) return nein("kunde_gesperrt", txt(e.message)); throw e; } if (felder.zeitraum && !p.schonVorhanden) await r.aendern(p.id, { zeitraum: felder.zeitraum }, wer);
      // A4 25.12 : Beginn und Ende kommen in einem zweiten Schritt dazu. Dieser Stand ist unser eigener, « Rückgängig » hält ihn nicht für fremde Arbeit.
      const stand = felder.zeitraum && !p.schonVorhanden ? (projektBesitz(await r.liste(), p.id) || {}).geaendert || null : null; return { ok: true, id: p.id, neu: !p.schonVorhanden, stand };
    },
    projektAnlegenWeg: async ({ ergebnis, profil, schreibRechte, von: wer } = {}) => {
      const id = (ergebnis || {}).id; if (!id || !ergebnis.neu) return nein("nichts", "Hier ist nichts zurückzunehmen: das Projekt gab es schon vorher."); if (schalterAn(NUR_MIT_NACHTRAG) && !darf(["nachtrag"], { drole: profil, schreibRechte })) return nein("keine_berechtigung", "Löschen darf hier nur, wer auch Nachträge bearbeiten darf.");
      const r = await repo(); const p = projektBesitz(await r.liste(), id); if (!p) return nein("weg", "Dieses Projekt gibt es nicht mehr."); if ((p.geaendert || null) !== (ergebnis.stand || null) || p.archiviert || (p.varianten || []).length || ((await r.nachtraege()) || []).some((n) => n && n.projektId === id)) return nein("geaendert", "An diesem Projekt wurde inzwischen gearbeitet. Es wird nichts gelöscht.");
      await r.loeschen(id, wer, RUECKNAHME); return { ok: true };
    },
    [AKTE_TUER.ABSCHLIESSEN]: async ({ id, stand, von: wer } = {}) => mitHalt(async () => {
      const am = new Date().toISOString(); const r = await repo(); if (!projektBesitz(await r.liste(), id)) return nein("weg", "Dieses Projekt gibt es nicht mehr.");
      await r.aendern(id, (p) => { if (p.archiviert) throw new Halt("schon", "Dieses Projekt ist schon abgeschlossen."); if ((p.geaendert || null) !== (stand || null)) throw new Halt("geaendert", "Das Projekt wurde inzwischen geändert. Bitte noch einmal fragen."); return { archiviert: true, archiviertAm: am, archiviertVon: wer || null }; }, wer); return { ok: true, am };
    }),
    projektWiederOeffnen: async ({ id, ergebnis, von: wer } = {}) => mitHalt(async () => {
      const r = await repo(); if (!projektBesitz(await r.liste(), id)) return nein("weg", "Dieses Projekt gibt es nicht mehr.");
      await r.aendern(id, (p) => { if (!p.archiviert || p.archiviertAm !== (ergebnis || {}).am) throw new Halt("geaendert", "Das Projekt wurde inzwischen von jemand anderem geöffnet oder neu abgelegt. Es wird nichts geändert."); return { archiviert: false, archiviertAm: null, archiviertVon: null }; }, wer); return { ok: true };
    }),
    [AKTE_TUER.NACHTRAG]: async ({ projektId, ref, betreff, menge, einheit, betrag, begruendung, ruf, von: wer } = {}) => {
      const r = await repo(); const p = projektBesitz(await r.liste(), projektId); if (!p || p.archiviert) return nein("weg", "Dieses Projekt gibt es nicht mehr, oder es liegt im Archiv.");
      const n = await r.nachtragErfassen({ projektId, ...(ref ? { ref } : {}), typ: "frei", betreff, menge, einheit, betrag, begruendung, clientRequestId: ruf }, wer); const mein = n.clientRequestId === ruf;
      return { ok: true, id: n.id, nr: n.nr, neu: mein, hinweis: mein ? `Der Nachtrag hat die Nummer ${n.nr}.` : `Dieser Nachtrag ist schon erfasst (${n.nr}). Es kam kein zweiter dazu.` };
    },
    nachtragStornieren: async ({ betreff, betrag, ergebnis, von: wer } = {}) => {
      if (!ergebnis || !ergebnis.neu) return nein("nichts", "Hier ist nichts zurückzunehmen: diesen Nachtrag gab es schon vorher."); const r = await repo(); const n = projektBesitz(await r.nachtraege(), ergebnis.id); if (!n) return nein("weg", "Diesen Nachtrag gibt es nicht mehr."); if (n.status === "storniert") return nein("schon", "Dieser Nachtrag ist schon storniert.");
      if (n.status !== "erfasst" || txt(n.betreff) !== txt(betreff) || Number(n.betrag) !== Number(betrag)) return nein("geaendert", "An diesem Nachtrag wurde inzwischen gearbeitet. Es wird nichts storniert."); await r.nachtragStatus(n.id, "storniert", wer, RUECKNAHME); return { ok: true };
    },
    [AKTE_TUER.TERMIN]: async ({ titel, beschreibung, bis, baustelle, profil, ruf } = {}) => { const t = await (await koord()).todoSpeichern({ titel, beschreibung, baustelle, besitzerRolle: profil, deadline: bis, prioritaet: "wichtig", quelle: "selbst", clientRequestId: ruf }); return { ok: true, id: t.id }; },
    kundenterminWeg: async ({ titel, beschreibung, bis, profil, ergebnis } = {}) => {
      const r = await koord(); const s = await r.uebersicht({ drole: profil }); if (s.leseFehler) return nein("nicht_gelesen", "Die Aufgaben sind nicht gelesen. Es wird nichts geändert."); const t = projektBesitz(s.todos, (ergebnis || {}).id); if (!t) return nein("weg", "Diese Aufgabe gibt es nicht mehr.");
      if (t.status !== "offen" || t.titel !== titel || txt(t.beschreibung) !== txt(beschreibung) || t.deadline !== bis) return nein("geaendert", "Diese Aufgabe wurde inzwischen geändert. Es wird nichts gelöscht."); await r.todoLoeschen(t.id, RUECKNAHME, t.quelle === "selbst" && t.besitzerRolle === profil ? {} : { rolle: profil }); return { ok: true };
    },
  };
}
export { projektZeile };
