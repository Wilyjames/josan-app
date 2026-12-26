// ============================================================
//  K7 · 26.12.2026 (COORD : « Wily sagt nie Nein zu dem, was der Schirm der Person schon zeigt ») — DIE PRÄSENZ-KONTROLLE.
//  Dieselbe Rechnung wie der Schirm « Durchführung » (praesenzVergleich, kontrollStatus, istAbweichung, arbeitsliste) : ein Stand je Schicht-Tag, Soll und Ist je Person.
//  Nicht gelesen ist keine Null ; eine Schicht, die noch kommt, fehlt nie ; warum jemand abwesend war, steht nur am Schirm. Kein Lohn. PUR.
// ============================================================
import { satz, zahlWort, zeitraum, inZeit, datum, tagWort, txt, liste, einmal, wochenIn, istOrt, istPerson, ohnePlan, montagVon, zeitpunkt } from "../werkzeug.js";
import { weekEinsaetze } from "../../../../woche.js"; import { dayDate, isoDay } from "../../../../dates.js";
import { praesenzVergleich } from "../../../../../modules/ln/klaerung.js"; import { kontrollKey } from "../../../../../modules/durchfuehrung/kontrolle.js";
import { checkinKarte, maIdKarte, checkinFuer, checkinWiderspruch, kontrollStatusMitCheckin } from "../../../../../modules/durchfuehrung/checkinAbgleich.js";
import { arbeitsliste, statusVon, dsKey } from "../../../../../modules/durchfuehrung/logic.js"; import { istAbweichung } from "../../../../../modules/durchfuehrung/differenz.js"; import { schichtBeendet } from "../../../../../modules/abschluss/offen.js";

const ORT = { view: "durchfuehrung" }, FERTIG = ["vom Einsatzleiter bestätigt", "bestätigt", "abgeschlossen"], marke = (x, m) => txt(x.f.text).includes(m);
const JE = "Ein Schicht-Tag ist eine Baustelle an einem Tag.", hier = (x) => (x.f.baustelle ? ` auf ${x.f.baustelle}` : "");

/** Jeder Schicht-Tag der Zeit mit dem Stand, den die Präsenz-Kontrolle zeigt. */
function schichtTage(x, z) {
  const Q = x.q.praesenz, karte = checkinKarte(Q.checkins), ms = x.jetzt.getTime(), tage = [];
  for (const w of wochenIn(x, z)) {
    const maIds = karte.size ? maIdKarte(weekEinsaetze(w)) : null;
    for (const g of praesenzVergleich(w, { ist: Q.ist, anwesen: Q.anwesen })) {
      const d = dayDate(w.monday, g.tag), iso = d ? isoDay(d) : ""; if (!inZeit(iso, z) || !istOrt(x, g.baustelle)) continue;
      const elk = Q.elkontrolle[kontrollKey(w.tag, g.bi, g.tag)] || null, klaerungen = Q.klaerungen.filter((k) => k.ref && k.ref.weekTag === w.tag && +k.ref.bi === +g.bi && +k.ref.tag === +g.tag);
      const widersprueche = maIds ? g.personen.filter((p) => checkinWiderspruch(p, checkinFuer({ weekTag: w.tag, g, p, maIds, karte }))).length : 0;
      const personen = g.personen.filter((p) => istPerson(x, p.name)).map((p) => ({ ...p, befund: statusVon(Q.durchfuehrung, w.tag, p.name, dsKey({ block: g.bi, tag: g.tag, pi: p.pi })), beendet: schichtBeendet(iso, p.geplant.von, p.geplant.bis, ms) }));
      if (x.f.person && !personen.length) continue;
      tage.push({ iso, ort: txt(g.baustelle) || "ohne Namen", st: kontrollStatusMitCheckin(g, { klaerungen, elk }, { widersprueche }), offeneKlaerung: klaerungen.some((k) => k.status !== "abgeschlossen"), elk, personen, beendet: g.personen.every((p) => schichtBeendet(iso, p.geplant.von, p.geplant.bis, ms)) });
    }
  }
  return tage.sort((a, b) => a.iso.localeCompare(b.iso) || a.ort.localeCompare(b.ort));
}
const zeile = (t, dazu = t.st) => ({ text: `${tagWort(t.iso)}, ${t.ort}: ${dazu}`, ziel: ORT });
const wer = (t) => (t.elk && FERTIG.includes(t.st) ? `${t.st}${txt(t.elk.wer) ? ` von ${txt(t.elk.wer)}` : ""}${t.elk.ts ? `, ${zeitpunkt(t.elk.ts)}` : ""}` : t.st);
const war = (n) => (n === 1 ? "ist" : "sind");

/** Eine Person an ihren Tagen : was eingetragen ist, und was geplant war. */
function einePerson(x, z, tage) {
  const l = tage.flatMap((t) => t.personen.map((p) => ({ t, p }))), wer = x.f.person; if (!l.length) return satz(`${wer}, ${z.wort}${hier(x)}: nicht eingeteilt.`, [], { ziel: ORT });
  const stand = ({ t, p }) => { const a = p.real ? istAbweichung({ plan: p.geplant, ist: p.real, datum: t.iso }) : null, plan = p.geplant.von && p.geplant.bis ? `, geplant ${p.geplant.von}–${p.geplant.bis}` : "";
    return `${p.nichtDurchgefuehrt || p.anwesend === "abwesend" || p.befund === "nicht_durchgefuehrt" ? "als nicht da eingetragen" : p.real ? `von ${p.real.von} bis ${p.real.bis} da${a && a.minuten ? ` (${a.text})` : ""}` : p.anwesend === "anwesend" || p.befund === "durchgefuehrt" ? "war da, die Ist-Zeit fehlt noch" : "noch nichts eingetragen"}${plan}, ${t.ort}`; };
  return satz(l.length === 1 ? `${wer}, ${tagWort(l[0].t.iso)}: ${stand(l[0])}.` : `${wer}, ${z.wort}: ${zahlWort(l.length, "Einsatz", "Einsätze")}.`, l.length === 1 ? [] : l.map((e) => ({ text: `${tagWort(e.t.iso)}: ${stand(e)}`, ziel: ORT })), { ziel: ORT });
}
/** Wer für jemand anderen da war : gemeldet und abgerechnet sind zwei Namen, wie am Schirm. */
function ersatz(x, z, tage) {
  const l = tage.flatMap((t) => t.personen.filter((p) => p.ersatz).map((p) => ({ t, p })));
  return satz(l.length ? `${z.wort}${hier(x)}: ${zahlWort(l.length, "Ersatz ist", "Ersatz-Einsätze sind")} eingetragen.` : `${z.wort}${hier(x)}: Es ist kein Ersatz eingetragen.`, l.map(({ t, p }) => ({ text: `${tagWort(t.iso)}, ${t.ort}: ${p.gemeldet} → ${p.abgerechnet}`, ziel: ORT })), { ziel: ORT, grenze: l.length ? "Links steht, wer gemeldet ist, rechts, wer abgerechnet wird." : "Ein Ersatz steht nur da, wenn die gemeldete und die abgerechnete Person verschieden sind." });
}

const zeitZeile = (e) => ({ text: `${e.p.name}: ${e.a.text} Stunden, ${datum(e.t.iso)}, ${e.t.ort} (geplant ${e.p.geplant.von}–${e.p.geplant.bis}, Ist ${e.p.real.von}–${e.p.real.bis})`, ziel: ORT });
/** Mehr oder weniger Zeit als geplant, nur wo beide Zeiten dastehen. */
function zeiten(x, z, tage) {
  const anders = marke(x, "#anders"), kuerzer = marke(x, "#kuerzer"), alle = tage.flatMap((t) => t.personen.filter((p) => p.beendet).map((p) => ({ t, p, a: p.real ? istAbweichung({ plan: p.geplant, ist: p.real, datum: t.iso }) : null })));
  if (!alle.length) return satz(`${z.wort}${hier(x)}: Es gibt noch keine beendete Schicht.`, [], { ziel: ORT });
  const mit = alle.filter((e) => e.a), l = mit.filter((e) => (anders ? e.a.minuten !== 0 : kuerzer ? e.a.minuten < 0 : e.a.minuten > 0)).sort((a, b) => Math.abs(b.a.minuten) - Math.abs(a.a.minuten)), ohne = alle.length - mit.length, leute = einmal(l.map((e) => e.p.name)).length;
  const grenze = ohne ? `Bei ${zahlWort(ohne, "Einsatz", "Einsätzen")} fehlt noch die Ist-Zeit oder die geplante Zeit. Dort weiß ich es nicht.` : "";
  if (!mit.length) return satz(`${z.wort}${hier(x)}: Das kann ich noch nicht sagen. Bei keinem beendeten Einsatz steht eine Ist-Zeit.`, [], { ziel: ORT, grenze });
  if (anders) return satz(l.length ? `${z.wort}${hier(x)}: Bei ${zahlWort(l.length, "Einsatz weicht", "Einsätzen weicht")} die Ist-Zeit vom Plan ab.` : `${z.wort}${hier(x)}: Alle eingetragenen Ist-Zeiten passen zum Plan.`, l.map(zeitZeile), { ziel: ORT, grenze });
  return satz(l.length ? `${z.wort}${hier(x)}: ${zahlWort(leute, "Person hat", "Personen haben")} ${kuerzer ? "kürzer" : "länger"} gearbeitet als geplant.` : `${z.wort}${hier(x)}: Bei den eingetragenen Ist-Zeiten hat niemand ${kuerzer ? "kürzer" : "länger"} gearbeitet als geplant.`,
    l.map(zeitZeile), { ziel: ORT, grenze });
}

/** Wer da war, wer nicht : das Eingetragene, und wo noch nichts steht. */
function anwesenheit(x, z, tage) {
  const fehlt = (p) => p.nichtDurchgefuehrt || p.anwesend === "abwesend" || p.befund === "nicht_durchgefuehrt", kam = (p) => !fehlt(p) && (p.anwesend === "anwesend" || !!p.real || p.befund === "durchgefuehrt");
  const uhrJetzt = x.jetzt.toLocaleTimeString("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" }), begann = (t, p) => t.iso < x.heute || (t.iso === x.heute && (p.beendet || txt(p.geplant.von).padStart(5, "0") <= uhrJetzt));
  const alle = tage.flatMap((t) => t.personen.map((p) => ({ t, p }))), da = alle.filter((e) => kam(e.p)), weg = alle.filter((e) => fehlt(e.p)), offen = alle.filter((e) => !kam(e.p) && !fehlt(e.p) && begann(e.t, e.p)), kommt = alle.length - da.length - weg.length - offen.length;
  if (!alle.length) return satz(`${z.wort}${hier(x)}: Es ist niemand eingeteilt.`, [], { ziel: ORT });
  const text = (e, w) => ({ text: `${e.p.name}: ${w}, ${z.von === z.bis ? "" : `${datum(e.t.iso)}, `}${e.t.ort}`, ziel: ORT }), n = (l) => einmal(l.map((e) => e.p.name)).length, nicht = marke(x, "#nichtda");
  const rest = [offen.length ? `Bei ${zahlWort(n(offen), "Person", "Personen")} ist noch nichts eingetragen.` : "", kommt ? `Bei ${zahlWort(kommt, "Einsatz", "Einsätzen")} hat die Schicht noch nicht begonnen.` : ""].filter(Boolean).join(" ");
  const W = weg.map((e) => text(e, "abwesend")), D = da.map((e) => text(e, "war da")), O = offen.map((e) => text(e, "noch nichts eingetragen"));
  return nicht ? satz(`${z.wort}${hier(x)}: ${weg.length ? `${zahlWort(n(weg), "eingeteilte Person ist", "eingeteilte Personen sind")} als abwesend eingetragen.` : "Niemand ist als abwesend eingetragen."}${rest ? ` ${rest}` : ""}`, [...W, ...O], { ziel: ORT, grenze: weg.length ? "Den eingetragenen Grund siehst du in der Präsenz-Kontrolle." : "" })
    : satz(`${z.wort}${hier(x)}: ${zahlWort(n(da), "Person war", "Personen waren")} da${weg.length ? `, ${zahlWort(n(weg), "Person", "Personen")} nicht` : ""}.${rest ? ` ${rest}` : ""}`, [...D, ...W, ...O], { ziel: ORT });
}

/** Was in der Durchführung noch festzustellen ist, dieselbe Liste wie dort. */
function feststellung(x, z) {
  const l = wochenIn(x, z).flatMap((w) => arbeitsliste(w, x.q.praesenz.durchfuehrung, x.jetzt, weekEinsaetze(w))).filter((e) => e.datum && inZeit(isoDay(e.datum), z) && istOrt(x, e.baustelle) && istPerson(x, e.name, e.maId)), offen = l.filter((e) => !["durchgefuehrt", "nicht_durchgefuehrt"].includes(e.status)), weg = l.filter((e) => e.status === "nicht_durchgefuehrt"), nicht = weg.length;
  if (!l.length) return satz(`${z.wort}${hier(x)}: Es gibt noch keinen beendeten Einsatz.`, [], { ziel: ORT });
  if (marke(x, "#nichtdurch")) return satz(nicht ? `${z.wort}${hier(x)}: ${zahlWort(nicht, "Einsatz ist", "Einsätze sind")} als nicht durchgeführt eingetragen.` : `${z.wort}${hier(x)}: Kein Einsatz ist als nicht durchgeführt eingetragen.`, weg.map((e) => ({ text: `${e.name}: ${tagWort(isoDay(e.datum))}, ${txt(e.baustelle) || "ohne Namen"}`, ziel: ORT })), { ziel: ORT, grenze: offen.length ? `Bei ${zahlWort(offen.length, "Einsatz", "Einsätzen")} ist noch nichts festgestellt.` : "" });
  return satz(`${z.wort}${hier(x)}: ${offen.length ? `Bei ${offen.length} von ${zahlWort(l.length, "beendeten Einsatz", "beendeten Einsätzen")} ist die Durchführung noch nicht festgestellt.` : `Die Durchführung ist bei ${l.length === 1 ? "dem beendeten Einsatz" : `allen ${l.length} beendeten Einsätzen`} festgestellt.`}`,
    offen.map((e) => ({ text: `${e.name}: ${tagWort(isoDay(e.datum))}, ${txt(e.baustelle) || "ohne Namen"}`, ziel: ORT })), { ziel: ORT, grenze: `Schon festgestellt: ${l.length - offen.length - nicht} durchgeführt und ${nicht} nicht durchgeführt.` });
}

/** Kontrolliert heißt hier : in der Präsenz-Kontrolle bestätigt oder abgeschlossen. */
function kontrollen(x, z, tage) {
  const um = tage.filter((t) => t.beendet), fertig = um.filter((t) => FERTIG.includes(t.st)), offen = um.filter((t) => !FERTIG.includes(t.st)), grenze = `Gezählt ist die Präsenz-Kontrolle. ${JE} Die Kontrollbogen der Qualität sind nicht dabei.${/durch ?gefallen|bestanden/u.test(txt(x.f.text)) ? " Ein Ergebnis wie „bestanden“ oder „durchgefallen“ führt die App nicht." : ""}`;
  if (marke(x, "#letzte")) { const l = [...fertig].reverse(); return satz(l.length ? `Die letzte bestätigte Präsenz-Kontrolle${hier(x)}: ${tagWort(l[0].iso)}${x.f.baustelle ? "" : `, ${l[0].ort}`}.` : `${z.wort}${hier(x)}: Es ist noch keine Präsenz-Kontrolle bestätigt.`, l.slice(0, 10).map((t) => zeile(t, wer(t))), { ziel: ORT, grenze }); }
  if (!um.length) return satz(`${z.wort}${hier(x)}: Es gibt noch keinen beendeten Schicht-Tag.`, [], { ziel: ORT, grenze });
  if (marke(x, "#gemacht")) return satz(`${z.wort}${hier(x)}: ${fertig.length} von ${zahlWort(um.length, "beendeten Schicht-Tag", "beendeten Schicht-Tagen")} ${war(fertig.length)} kontrolliert (bestätigt oder abgeschlossen).`, fertig.map((t) => zeile(t, wer(t))), { ziel: ORT, grenze });
  return satz(offen.length ? `${z.wort}${hier(x)}: ${offen.length} von ${zahlWort(um.length, "beendeten Schicht-Tag", "beendeten Schicht-Tagen")} ${war(offen.length)} noch nicht kontrolliert.` : `${z.wort}${hier(x)}: Alle beendeten Schicht-Tage sind kontrolliert (${um.length}).`, offen.map((t) => zeile(t)), { ziel: ORT, grenze });
}

/** Eine Frage nach EINEM Stand. [Marke, welche Tage, ein Tag, mehrere Tage, keiner] */
const STAND = [
  ["#klaerung", (t) => t.offeneKlaerung, "Schicht-Tag ist in Klärung", "Schicht-Tage sind in Klärung", "Keine Schicht ist in Klärung."],
  ["#ungemeldet", (t) => t.beendet && t.st === "noch nicht gemeldet", "beendeter Schicht-Tag ist noch nicht gemeldet", "beendete Schicht-Tage sind noch nicht gemeldet", "Alle beendeten Schichten sind gemeldet."],
  ["#abweichung", (t) => t.st === "Abweichung gemeldet", "Schicht-Tag hat eine gemeldete Abweichung vom Plan", "Schicht-Tage haben eine gemeldete Abweichung vom Plan", "Keine Abweichung vom Plan ist gemeldet."],
  ["#abgeschlossen", (t) => t.st === "abgeschlossen", "Schicht-Tag ist abgeschlossen", "Schicht-Tage sind abgeschlossen", "Noch keine Schicht ist abgeschlossen."],
];
function abweichungWort(t) {
  const l = t.personen.flatMap((p) => { const a = p.real ? istAbweichung({ plan: p.geplant, ist: p.real, datum: t.iso }) : null; return p.nichtDurchgefuehrt || p.anwesend === "abwesend" ? [`${p.name} abwesend`] : [...(p.ersatz ? [`${p.name} als Ersatz`] : []), ...(a && a.minuten ? [`${p.name} ${a.text}`] : [])]; });
  return l.length ? l.join(", ") : t.st;
}

export const PRAESENZ = {
  "plan-f49": {
    titel: "Präsenz-Kontrolle", quelle: "Durchführung (Präsenz-Kontrolle)", ansicht: "durchfuehrung", braucht: ["plan", "stammdaten", "praesenz"],
    leser(x) {
      const letzte = marke(x, "#letzte") && !x.f.zeit.genannt, da = marke(x, "#da") || marke(x, "#nichtda") || marke(x, "#person"), tage0 = liste(x.weeks).filter((w) => w.monday).map(montagVon).sort();
      const z = letzte && tage0.length ? { von: tage0[0], bis: x.heute, wort: `Seit ${datum(tage0[0])}` } : zeitraum(x.f, da ? "tag" : "woche"); if (!wochenIn(x, z).length) return ohnePlan(x, "Präsenz-Kontrolle", z, ORT);
      if (marke(x, "#konstat") || marke(x, "#nichtdurch")) return feststellung(x, z);
      const tage = schichtTage(x, z);
      if (da && x.f.person) return einePerson(x, z, tage); if (marke(x, "#ersatz")) return ersatz(x, z, tage);
      if (da) return anwesenheit(x, z, tage); if (marke(x, "#laenger") || marke(x, "#kuerzer") || marke(x, "#anders")) return zeiten(x, z, tage); if (marke(x, "#kontrolle")) return kontrollen(x, z, tage);
      const S = STAND.find(([m]) => marke(x, m));
      if (S) { const l = tage.filter(S[1]); return satz(`${z.wort}${hier(x)}: ${l.length ? `${zahlWort(l.length, S[2], S[3])}.` : S[4]}`, l.map((t) => zeile(t, S[0] === "#abweichung" ? abweichungWort(t) : S[0] === "#klaerung" ? "in Klärung" : wer(t))), { ziel: ORT, grenze: l.length ? JE : "" }); }
      const um = tage.filter((t) => t.beendet || t.st !== "noch nicht gemeldet"), je = new Map(); for (const t of um) je.set(t.st, (je.get(t.st) || 0) + 1);
      return satz(um.length ? `${z.wort}${hier(x)}: ${[...je].sort((a, b) => b[1] - a[1]).map(([s, n]) => `${n} ${s}`).join(", ")}.` : `${z.wort}${hier(x)}: Es gibt noch keinen beendeten Schicht-Tag.`, um.filter((t) => !FERTIG.includes(t.st)).map((t) => zeile(t)), { ziel: ORT, grenze: um.length ? JE : "" });
    },
  },
};
