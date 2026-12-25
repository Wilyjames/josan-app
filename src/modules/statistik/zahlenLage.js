// ============================================================
//  A6 · 23.12.2026 — INFO-STANDARD § 3 : jede Zahl mit dem, was sie misst, und ihrem Ganzen ; was fehlt, mit seiner Liste.
//  « Monat & Statistik », « Eingegangen je Baustelle », « Kosten-Zuordnung ». Reine Lesart der Listen, die der Schirm
//  schon hat : nichts wird neu gerechnet, kein Betrag, kein Lohn. Selber Schlüssel wie ../wirtschaftLage.js.
// ============================================================
import { clean, euro, fmtH } from "../../lib/format.js";
import { anzeigeTag, isoDay } from "../../lib/dates.js";

const R2 = (n) => Math.round((+n || 0) * 100) / 100;
const zahl = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;
const tag = (d) => (d ? (typeof d === "string" ? d.slice(0, 10) : isoDay(d)) : "");
const erster = (l) => l.map((x) => x.tag).filter(Boolean).sort()[0] || "";
const h = (min) => `${fmtH(min)} Std.`;
const nachTag = (a, b) => a.tag.localeCompare(b.tag) || a.name.localeCompare(b.name);
const eintrag = (e) => ({ name: clean(e.name) || "Name fehlt", tag: tag(e.date), text: `${anzeigeTag(tag(e.date))} · ${clean(e.baustelle) || "ohne Baustelle"}`, wert: h(e.net), min: +e.net || 0 });
const seit = (l) => (erster(l) ? `ältester vom ${anzeigeTag(erster(l))}` : "Datum nicht eingetragen");

/** @param liste die Einsätze, die zählen ; @param plan alle geplanten des Zeitraums ; @param ohneIst (e) → true, wenn die Ist-Zeit fehlt, oder null, wenn die Ist-Zeiten nicht gelesen sind. */
export function monatLage({ liste = [], plan = [], heute, zeitraum = "", ohneIst = null, gemeldet = null, doppel = [] }) {
  const min = (l) => l.reduce((s, e) => s + (+e.net || 0), 0), bis = liste.filter((e) => tag(e.date) <= heute), geplant = liste.length - bis.length;
  const ok = bis.filter((e) => e.status === "Erfolgreich").length, ausfall = bis.filter((e) => /^Ausfall/.test(e.status || "")).length;
  const faelle = [], fall = (f) => { if (f.liste.length) faelle.push({ betrag: 0, ...f }); };
  const nicht = plan.filter((e) => !(e.wirk && e.wirk.zaehlt)), unbest = nicht.filter((e) => tag(e.date) <= heute).map(eintrag).sort(nachTag), vorbei = plan.filter((e) => tag(e.date) <= heute).length;
  fall({ typ: "unbestaetigt", gruppe: "jetzt", liste: unbest, was: `${unbest.length} von ${zahl(vorbei, "Einsatz", "Einsätzen")} bis heute nicht bestätigt`, seit: seit(unbest),
    warum: "Nach der Schicht hat niemand bestätigt, dass sie stattgefunden hat.", folge: `${h(unbest.reduce((s, x) => s + x.min, 0))} zählen nicht, weder hier noch im Lohn`,
    tun: { wort: "Einsätze bestätigen", view: "unbest" }, dran: "Einsatzleitung", woher: "aus den Bestätigungen, Stand heute" });
  const wartet = ohneIst && gemeldet ? bis.filter((e) => ohneIst(e) && gemeldet(e)).reduce((s, e) => s + (+e.net || 0), 0) : 0;   // N6 24.12 : gemeldet, aber noch nicht bestätigt
  const ist = ohneIst ? bis.filter((e) => ohneIst(e)).map(eintrag).sort(nachTag) : [];
  fall({ typ: "ist", gruppe: "jetzt", liste: ist, was: `${ist.length} von ${zahl(bis.length, "Einsatz", "Einsätzen")} ohne bestätigte Ist-Zeit`, seit: seit(ist), warum: "Beginn und Ende sind nicht bestätigt, es gilt der Plan.",
    folge: `${h(ist.reduce((s, x) => s + x.min, 0))} zählen nach Plan${wartet ? `, für ${h(wartet)} davon ist die Ist-Zeit gemeldet und wartet auf Bestätigung` : ", eine Ist-Zeit hat noch niemand gemeldet"}`, tun: { wort: "Zeiten bestätigen", view: "unbest" }, dran: "Einsatzleitung", woher: "aus den bestätigten Zeiten der Mitarbeiter" });
  const krit = liste.filter((e) => e.kritisch).map(eintrag).sort(nachTag);
  fall({ typ: "kritisch", gruppe: "jetzt", liste: krit, was: `${zahl(krit.length, "Einsatz", "Einsätze")} als kritisch gemeldet`, seit: seit(krit), warum: "Im Wochenplan als kritisch markiert.", folge: "Der Einsatz kann ausfallen oder einen Nachweis verlieren",
    tun: { wort: "Zum Wochenplan", view: "plan" }, dran: "Einsatzleitung", woher: "aus dem Wochenplan" });
  const dop = doppel.map(eintrag).sort(nachTag);
  fall({ typ: "doppelt", gruppe: "jetzt", liste: dop, was: `${zahl(dop.length, "Einsatz", "Einsätze")} am selben Tag doppelt gemeldet`, seit: seit(dop), warum: "Dieselbe Meldung steht für denselben Tag mehr als einmal.", folge: "Stunden können doppelt zählen",
    tun: { wort: "Zum Wochenplan", view: "plan" }, dran: "Einsatzleitung", woher: "aus den gemeldeten Schichten" });
  return { faelle, luecke: ohneIst ? "" : "Die bestätigten Ist-Zeiten sind hier nicht gelesen: die Stunden kommen aus dem Plan.",
    satz: !plan.length ? `${zeitraum}: kein Einsatz geplant.` : `${zeitraum}: ${h(min(liste))} aus ${zahl(liste.length, "Einsatz", "Einsätzen")} zählen${nicht.length ? `, ${h(min(nicht))} aus ${zahl(nicht.length, "Einsatz", "Einsätzen")} noch nicht` : ""}.`,
    stand: !liste.length ? "" : `Bis heute ${ok} von ${bis.length} erfolgreich${ausfall ? `, ${ausfall} ausgefallen` : ""}${bis.length - ok - ausfall ? `, ${bis.length - ok - ausfall} ohne eingetragenes Ergebnis oder mit anderem Status` : ""}${geplant ? `; ${zahl(geplant, "ist", "sind")} erst geplant` : ""}.`,
    ruhig: plan.length ? "Alles bestätigt, nichts doppelt, nichts kritisch." : "Im Wochenplan steht für diesen Zeitraum noch nichts." };
}

/** @param zeilen je Woche und Kasten : { title, wtag, von, bis, n, net, ein, rechnr } */
export function eingangLage({ zeilen = [], zeitraum = "", eingegangen = 0, heute, registerDa = true }) {
  const offen = zeilen.filter((r) => !(r.ein > 0.005)), alt = offen.filter((r) => tag(r.von) <= heute);
  const z = (r) => ({ name: r.title, tag: tag(r.von), text: `${anzeigeTag(tag(r.von))} bis ${anzeigeTag(tag(r.bis))} · ${zahl(r.n, "Schicht", "Schichten")}${r.rechnr ? ` · Rechnung ${r.rechnr}` : ""}`, wert: h(r.net), min: +r.net || 0 });
  const faelle = [], fall = (f) => { if (f.liste.length) faelle.push({ betrag: 0, ...f }); };
  const ohne = alt.filter((r) => !r.rechnr).map(z).sort(nachTag), mit = alt.filter((r) => r.rechnr).map(z).sort(nachTag), st = (l) => l.reduce((s, x) => s + x.min, 0), bst = (l) => new Set(l.map((x) => x.name)).size;
  fall({ typ: "ohne_nummer", gruppe: "geld", liste: ohne, was: `${ohne.length} von ${zeilen.length} Wocheneinsätzen ohne Rechnungs-Nummer`, seit: seit(ohne), warum: "Am Kasten im Wochenplan steht keine Rechnungs-Nummer.", folge: `${h(st(ohne))} auf ${zahl(bst(ohne), "Baustelle", "Baustellen")} haben keinen Erlös`,
    tun: { wort: "Rechnung zuordnen", view: "defizit" }, dran: "Statistik, Geschäftsführung", woher: "aus dem Wochenplan; die Nummer lässt sich auch unten an der Baustelle eintragen" });
  fall({ typ: "ohne_geld", gruppe: "geld", liste: mit, was: `${zahl(mit.length, "Wocheneinsatz", "Wocheneinsätze")} fakturiert, noch kein Geld da`, seit: seit(mit), warum: "Die Rechnung ist zugeordnet, ein Zahlungseingang fehlt.", folge: `${h(st(mit))} sind geleistet und nicht bezahlt`,
    tun: { wort: "Erlöse ansehen", view: "defizit" }, dran: "Geschäftsführung", woher: "aus dem Rechnungsausgang" });
  return { faelle, luecke: registerDa ? "" : "Der Rechnungsausgang ist nicht geladen: ob Geld eingegangen ist, steht hier nur für von Hand erfasste Rechnungen.",
    satz: !zeilen.length ? `${zeitraum}: kein Wocheneinsatz geplant.` : `${zeitraum}: ${euro(R2(eingegangen))} eingegangen (netto), ${zeilen.length - offen.length} von ${zahl(zeilen.length, "Wocheneinsatz", "Wocheneinsätzen")} bezahlt.`,
    stand: !zeilen.length ? "" : `${zahl(new Set(zeilen.map((r) => clean(r.title).toLowerCase())).size, "Baustelle", "Baustellen")} im Zeitraum; ein Wocheneinsatz ist eine Baustelle in einer Woche.${offen.length > alt.length ? ` ${zahl(offen.length - alt.length, "beginnt", "beginnen")} erst noch.` : ""}`,
    ruhig: zeilen.length ? "Jeder begonnene Wocheneinsatz ist bezahlt." : "" };
}

/** 25.12.2026 (Z2, ein Euro, eine Zahl) : warum das Inventar weniger nennt als « Kosten » in der Rentabilität. `summe` : res.summe derselben Zeit. */
export const inventarDazu = (summe, gesamt, geld, t = (s) => s) => { if (!summe) return ""; const rest = Math.round((+summe.kosten || 0) * 100) - Math.round((+summe.lohn || 0) * 100) - Math.round((+gesamt || 0) * 100);
  return rest > 0 ? `${t("Der Lohn und der geschätzte Kraftstoff stehen in der Rentabilität")} (${geld(rest / 100)} ${t("geschätzt")}).` : t("Der Lohn steht in der Rentabilität."); };
/** Zwei Sätze für die Kosten-Zuordnung ; die Listen stehen schon darunter und werden nicht ein zweites Mal gezeigt. */
export const inventarSatz = (inventar, zeitraum) => { const pos = inventar.reduce((x, z) => x + (+z.anzahl || 0), 0);
  return `${zeitraum ? zeitraum + ": " : ""}${zahl(pos, "Kostenposten", "Kostenposten")} in ${inventar.filter((z) => z.anzahl > 0).length} von ${inventar.length} Kostenarten, zusammen ${euro(R2(inventar.reduce((x, z) => x + (+z.summe || 0), 0)))}.`; };
export const vorschlagSatz = (offen, gesamt) => { if (!offen.length) return `Alle ${gesamt} Kostenposten sind entschieden.`; const t = offen.map((v) => tag(v.datum)).filter(Boolean).sort()[0], satz = offen.filter((v) => v.betrag == null).length;
  return `${offen.length} von ${zahl(gesamt, "Kostenposten wartet", "Kostenposten warten")} auf deine Entscheidung: ${euro(R2(offen.reduce((x, v) => x + (+v.betrag || 0), 0)))}${satz ? ` und ${zahl(satz, "Posten", "Posten")} mit Satz` : ""}${t ? `, ältester vom ${anzeigeTag(t)}` : ""}.`; };
