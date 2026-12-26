// JOSAN · Zwanzig weitere Fragen für LOHN (S1-FRAGEN, 24.12.2026). Beträge : die des Lohn-Monats (lohnGeld), nie ein Satz je Stunde. Krankheit : eine Zahl ohne Namen, nur mit dem Recht darauf ; der Server gibt den anderen ohnehin nur « abwesend ».
import { abwesenheitsListe, kalendertage } from "../../../../../modules/abwesenheit/logic.js";
import { urlaubUnbezahlt } from "../../../../../modules/abwesenheit/regeln.js";
import { deutscheFeiertage } from "../../../../lohn.js";
import { vertragVon, istMinijob } from "../../../../vertrag.js";
import { austritte } from "../../../../stammdaten.js";
import { hatRecht } from "../../../../rechte.js";
import { darfLohnGeld } from "./lohnGeld.js";
import { satz, zahlWort, zeitraum, wochenIn, schichtenIn, istOrt, istPerson, beruehrt, inZeit, datum, tagWort, monatWort, plusTage, spanne, txt, lebt, liste, einmal, euro, aktive, leerImFeld, sehenKann } from "../werkzeug.js";
import { ansichtenVon } from "../../../../roles.js"; import { BUERO_PROFILE } from "../../szenario.js";

const MONAT = { view: "lohnmonat" }, STAMM = { view: "stamm" }, PLAN = { view: "plan" };
export const darfKrankZahl = (drole) => !!drole && (hatRecht("personal.gesundheit_lesen", drole, ["master", "chefin", "verwaltung"]) || hatRecht("lohn.betraege_lesen", drole, ["master", "chefin", "lohn"]));
const vertragsZiel = (x) => (x.menu.includes("stamm") ? STAMM : MONAT);

/** Die Arbeitsverträge, die in der Verwaltung als Dokument liegen (Art « Vertrag »), je Person der jüngste. */
function vertragsPapiere(x, ids) {
  const v = x.q.verwaltung, typen = new Set(liste(v.dokumentTypen).filter((t) => t.kategorie === "vertrag").map((t) => t.id)), je = new Map();
  for (const d of liste(v.maDokumente)) { const id = txt(d.mitarbeiterId); if (!lebt(d) || !typen.has(d.typId) || !ids.has(id)) continue; const e = { maId: id, ab: txt(d.ausgestelltAm).slice(0, 10), bis: txt(d.ablaufAm).slice(0, 10) }, alt = je.get(id); if (!alt || (alt.bis && (!e.bis || e.bis > alt.bis))) je.set(id, e); }
  return [...je.values()];
}
function vertragsEnde(x, da, V) {
  const ziel = { view: "dokumente" }, name = (id) => txt((da.find((m) => txt(m.id) === id) || {}).name);
  if (!V) return x.menu.includes("dokumente") ? { gemessen: false, kopf: "Arbeitsverträge: nicht gelesen.", zeilen: [], ziel } : { gemessen: false, recht: true, nur: BUERO_PROFILE.filter((p) => ansichtenVon(p).includes("dokumente")), kopf: "Das Ende der Arbeitsverträge siehst du mit deinem Profil nicht.", zeilen: [], grenze: sehenKann(BUERO_PROFILE.filter((p) => ansichtenVon(p).includes("dokumente")), x.drole, "pers-f18") };
  const ohne = da.length - V.length, rest = ohne ? `Bei ${zahlWort(ohne, "Person", "Personen")} liegt kein Arbeitsvertrag in der Verwaltung.` : "";
  if (x.f.person) { const e = V[0], n = txt(da[0].name); return !e ? leerImFeld(`Von ${n} liegt kein Arbeitsvertrag in der Verwaltung, deshalb kenne ich kein Ende.`, ziel) : satz(e.bis ? `Der Vertrag von ${n} ${e.bis < x.heute ? "ist am" : "läuft bis"} ${datum(e.bis)}${e.bis < x.heute ? " abgelaufen" : ""}.` : `Der Vertrag von ${n} hat kein Enddatum, er ist unbefristet eingetragen.`, [], { ziel }); }
  if (!V.length) return leerImFeld("In der Verwaltung liegt noch kein Arbeitsvertrag, deshalb kenne ich kein Vertragsende.", ziel);
  const z = x.f.zeit.genannt ? zeitraum(x.f) : null, l = V.filter((e) => e.bis && (!z || inZeit(e.bis, z))).sort((a, b) => a.bis.localeCompare(b.bis));
  return satz(`${z ? `${z.wort}: ` : ""}${l.length ? `${zahlWort(l.length, "Vertrag hat", "Verträge haben")} ein Ende.` : z ? "Kein Arbeitsvertrag läuft aus." : "Kein eingetragener Arbeitsvertrag hat ein Enddatum."}`, l.map((e) => ({ text: `${name(e.maId)}: ${e.bis < x.heute ? "abgelaufen am" : "bis"} ${datum(e.bis)}`, ziel })), { ziel, max: 30, ...(rest ? { grenze: rest } : {}) });
}

/** Les sortes de Zuschlag, par le nom que la règle du Lohn leur donne. */
const ZUSCHLAG_ART = [["nacht", /nacht/i, "Nachtzuschlag"], ["sonntag", /sonn/i, "Sonntagszuschlag"], ["feiertag", /feier/i, "Feiertagszuschlag"]];
export const MEHR_LOHN = {
  "lohn-f21": {
    titel: "Zuschläge in Zahlen", quelle: "Lohn-Monat (Zuschläge je Person)", ansicht: "lohnmonat", darf: darfLohnGeld, braucht: ["lohnGeld"],
    leser(x) {
      const { mk, jetzt } = x.q.lohnGeld, wort = monatWort(mk), bisher = mk >= x.heute.slice(0, 7) ? " bisher" : ""; if (!jetzt) return { gemessen: false, kopf: `Zuschläge im ${wort}: nicht gelesen.`, zeilen: [], ziel: MONAT };
      const Z = jetzt.zeilen.filter((z) => istPerson(x, z.name, z.maId)), l = Z.filter((z) => z.zuschlagSum > 0).sort((a, b) => b.zuschlagSum - a.zuschlagSum || a.name.localeCompare(b.name)), ohne = Z.reduce((n, z) => n + z.ohneSatz, 0);
      const grenze = ohne ? `${zahlWort(ohne, "Schicht hat", "Schichten haben")} keinen Stundensatz, dort fehlt auch der Zuschlag.` : "Baustellen, ohne das Büro.";
      const art = ZUSCHLAG_ART.find(([k]) => new RegExp(`^(?:⇢\\S+\\s+)?art ${k}`, "i").test(txt(x.f.text))), std = (h) => `${Number(h).toLocaleString("de-DE", { maximumFractionDigits: 2 })} Std.`, mitArten = Z.some((z) => Array.isArray(z.zuschlaege));
      if (art && mitArten) {   // « Wie viele Nachtstunden hatte … ? », « Wer hat Feiertagszuschlag bekommen? » : die Stunden und der Betrag dieser einen Zuschlagsart, wie die Zeile des Lohn-Monats sie trägt
        const je = Z.map((z) => ({ z, t: (z.zuschlaege || []).filter((y) => art[1].test(y.name)) })).map(({ z, t }) => ({ name: z.name, h: t.reduce((n, y) => n + y.h, 0), eur: t.reduce((n, y) => n + y.eur, 0) })).filter((e) => e.h > 0 || e.eur > 0).sort((a, b) => b.h - a.h || a.name.localeCompare(b.name));
        if (x.f.person) return satz(je.length ? `${x.f.person}, ${wort}:${bisher} ${std(je[0].h)} mit ${art[2]}, ${euro(je[0].eur)}.` : ohne ? `${x.f.person}, ${wort}: Die Stunden mit ${art[2]} sind nicht gerechnet, es fehlt der Stundensatz.`: `${x.f.person}, ${wort}:${bisher} keine Stunden mit ${art[2]}.`, [], { ziel: MONAT, grenze });
        return satz(je.length ? `${wort}:${bisher} ${zahlWort(je.length, "Person hat", "Personen haben")} ${art[2]} bekommen, zusammen ${std(je.reduce((n, e) => n + e.h, 0))} und ${euro(je.reduce((n, e) => n + e.eur, 0))}.` : `${wort}: Niemand hat${bisher} ${art[2]} bekommen.`, je.map((e) => ({ text: `${e.name}: ${std(e.h)}, ${euro(e.eur)}`, ziel: MONAT })), { ziel: MONAT, max: 20, grenze });
      }
      if (!l.length) return satz(`${wort}: ${x.f.person || "Niemand"} hat${bisher}${x.f.person ? " keine" : ""} Zuschläge.`, [], { ziel: MONAT, grenze });
      if (x.f.person) return satz(`${x.f.person}, ${wort}:${bisher} ${euro(l[0].zuschlagSum)} Zuschläge.`, (l[0].zuschlaege || []).map((y) => ({ text: `${y.name}: ${std(y.h)}, ${euro(y.eur)}`, ziel: MONAT })), { ziel: MONAT, grenze });
      return satz(`${wort}:${bisher} ${euro(l.reduce((s, z) => s + z.zuschlagSum, 0))} Zuschläge für ${zahlWort(l.length, "Person", "Personen")}.`, l.map((z) => ({ text: `${z.name}: ${euro(z.zuschlagSum)}`, ziel: MONAT })), { ziel: MONAT, max: 20, grenze });
    },
  },
  "lohn-f22": {   // der Kalender des Lohns (deutscheFeiertage), damit Josan und die Abrechnung denselben Tag meinen
    titel: "Sonntags und an Feiertagen", quelle: "Wochenplan und Feiertage der Lohnabrechnung", ansicht: "plan", braucht: ["plan", "stammdaten"],
    leser(x) {
      const z = zeitraum(x.f, "monat"), frei = /feiertag/i.test(x.f.text), beide = frei && /ruhetag/i.test(x.f.text), F = new Set([z.von, z.bis].flatMap((d) => deutscheFeiertage(+d.slice(0, 4), x.sd)));
      const passt = (iso) => (frei && F.has(iso)) || ((!frei || beide) && new Date(`${iso}T12:00:00`).getDay() === 0), was = beide ? "Sonn- oder Feiertag" : frei ? "Feiertag" : "Sonntag";
      if (/^feiertage\b/i.test(x.f.text)) { const t = [...F].filter((d) => inZeit(d, z)).sort(); return satz(t.length ? `${z.wort}: ${zahlWort(t.length, "Feiertag", "Feiertage")}.` : `${z.wort}: In dieser Zeit liegt kein Feiertag.`, t.map((d) => ({ text: tagWort(d), ziel: PLAN })), { ziel: PLAN, grenze: "Das ist der Kalender, mit dem der Lohn die Feiertage rechnet." }); }   // « Wie viele Feiertage hat der November? »
      if (!wochenIn(x, z).length) return satz(`${z.wort}: Dafür gibt es keinen Wochenplan.`, [], { ziel: PLAN });
      const l = schichtenIn(x, z).filter((e) => passt(e.iso) && istPerson(x, e.name, e.maId) && istOrt(x, e.baustelle)), je = new Map(); for (const e of l) { const k = txt(e.name); if (!je.has(k)) je.set(k, new Set()); je.get(k).add(e.iso); }
      const r = [...je].map(([n, t]) => ({ n, t: [...t].sort() })).sort((a, b) => b.t.length - a.t.length || a.n.localeCompare(b.n)), tage = frei && !beide ? [...F].filter((d) => inZeit(d, z)).sort() : [];
      if (frei && !beide && !tage.length) return satz(`${z.wort}: In dieser Zeit liegt kein Feiertag.`, [], { ziel: PLAN });
      return satz(`${z.wort}: ${r.length ? zahlWort(r.length, "Person ist", "Personen sind") : x.f.person ? `${x.f.person} ist nicht` : "Niemand ist"} an einem ${was} eingeplant.`, r.map((e) => ({ text: `${e.n}: ${e.t.map(datum).join(", ")}`, ziel: PLAN })), { ziel: PLAN, max: 20, grenze: `${tage.length ? `Feiertage: ${tage.map(datum).join(", ")}. ` : ""}Gezählt ist der Tag, an dem die Schicht beginnt, nach dem Wochenplan.` });
    },
  },
  "pers-f18": {   // der Vertrag steht in den Stammdaten ; der Lohn-Monat zeigt selbst an, wo er fehlt
    titel: "Verträge", quelle: "Stammdaten (Art des Vertrags), Verwaltung (Arbeitsverträge mit Ablauf)", ansicht: ["stamm", "lohnmonat"], braucht: ["stammdaten"], gern: ["verwaltung"],
    leser(x) {
      const ziel = vertragsZiel(x), da = aktive(x).filter((m) => istPerson(x, m.name, m.id)), t = txt(x.f.text).toLowerCase();
      if (!da.length) return satz(x.f.person ? `${x.f.person} steht nicht bei den aktiven Mitarbeitern.` : "In den Stammdaten steht kein aktiver Mitarbeiter.", [], { ziel });
      const V = x.menu.includes("dokumente") && x.q.verwaltung ? vertragsPapiere(x, new Set(da.map((m) => txt(m.id)))) : null;
      if (/\bende[nt]?\b|\blaufen\b|\bläuft\b/.test(t)) return vertragsEnde(x, da, V);
      if (x.f.person && /unterschr|unterzeichn/i.test(txt(x.f.roh))) { const e = V && V[0]; return satz(`${txt(da[0].name)}: Ob der Arbeitsvertrag unterschrieben ist, führt die App nicht.${V ? (e ? ` Ein Arbeitsvertrag liegt in der Verwaltung${e.ab ? `, vom ${datum(e.ab)}` : ""}.` : " In der Verwaltung liegt kein Arbeitsvertrag.") : ""}`, [], { ziel }); }
      const zeile = (m) => ({ text: `${txt(m.name)}: ${(vertragVon(m) || {}).label || "keine Art eingetragen"}`, ziel }), nachName = (a, b) => txt(a.name).localeCompare(txt(b.name));
      if (/ohne/.test(t)) { const l = da.filter((m) => !vertragVon(m)).sort(nachName); return satz(l.length ? `Bei ${zahlWort(l.length, "Person", "Personen")} ist keine Vertragsart eingetragen.` : `Bei allen ${da.length} aktiven Mitarbeitern ist eine Vertragsart eingetragen.`, l.map((m) => ({ text: txt(m.name), ziel })), { ziel, max: 30, grenze: V && V.length ? `Einen Arbeitsvertrag als Dokument haben ${new Set(V.map((d) => d.maId)).size} von ${da.length}. Es fehlt bei: ${da.filter((m) => !V.some((d) => d.maId === txt(m.id))).map((m) => txt(m.name)).sort((a, b) => a.localeCompare(b)).slice(0, 20).join(", ") || "niemandem"}.` : "Ob ein Vertrag unterschrieben ist, führt die App nicht." }); }
      const art = /minijob|geringf/.test(t) ? ["einen Minijob", istMinijob] : /teilzeit/.test(t) ? ["Teilzeit", (m) => /^teilzeit/.test(txt(m.vertrag))] : /vollzeit/.test(t) ? ["Vollzeit", (m) => /^vollzeit/.test(txt(m.vertrag))] : /werkstudent/.test(t) ? ["einen Vertrag als Werkstudent", (m) => /^werkstudent/.test(txt(m.vertrag))] : null, ohne = da.filter((m) => !vertragVon(m)).length;
      if (art && ohne === da.length) return leerImFeld(x.f.person ? `Bei ${x.f.person} ist keine Vertragsart eingetragen.` : "Bei niemandem ist die Vertragsart eingetragen.", ziel);
      if (art) { const l = da.filter((m) => vertragVon(m) && art[1](m)).sort(nachName); return satz(`${l.length ? zahlWort(l.length, "Person hat", "Personen haben") : "Niemand hat"} ${art[0]}.`, l.map(zeile), { ziel, max: 30, ...(ohne ? { grenze: `Bei ${zahlWort(ohne, "Person", "Personen")} ist keine Vertragsart eingetragen.` } : {}) }); }
      const je = new Map(); for (const m of da) { const k = (vertragVon(m) || {}).label || "keine Art eingetragen"; je.set(k, (je.get(k) || 0) + 1); }
      return satz(`${zahlWort(da.length, "Mitarbeiter ist", "Mitarbeiter sind")} aktiv${ohne ? `, bei ${ohne} fehlt die Vertragsart` : ""}.`, [...je].sort((a, b) => b[1] - a[1]).map(([k, n]) => ({ text: `${k}: ${zahlWort(n, "Person", "Personen")}`, ziel })), { ziel });
    },
  },
  "pers-f19": {
    titel: "Krankheitstage", quelle: "Abwesenheiten (genehmigt), Stammdaten", ansicht: "abwesenheiten", darf: darfKrankZahl, braucht: ["antraege", "stammdaten"],
    leser(x) {
      const z = zeitraum(x.f, "monat"), ziel = { view: "abwesenheiten" }, bis = z.bis > x.heute ? x.heute : z.bis; if (z.von > x.heute) return satz(`${z.wort}: Dieser Zeitraum kommt erst noch.`, [], { ziel });
      const A = abwesenheitsListe({ antraege: x.q.antraege.filter(lebt), mitarbeiter: x.leute, heute: x.jetzt }), zz = { ...z, bis }, im = (l) => l.filter((a) => beruehrt(a.von, a.bis, zz)), tage = new Set();
      for (const a of im(A.krank)) for (let d = a.von < z.von ? z.von : a.von, n = 0; d <= (a.bis > bis ? bis : a.bis) && n < 400; d = plusTage(d, 1), n++) tage.add(`${txt(a.name)}|${d}`);
      const leute = aktive(x).length, wer = einmal(im(A.krank).map((a) => a.name)).length, ohneGrund = im(A.abwesend).length, ganz = kalendertage(z.von, bis);
      const quote = leute && ganz ? Math.round((tage.size / (leute * ganz)) * 1000) / 10 : null;
      return satz(`${z.wort}${bis < z.bis ? ", bis heute" : ""}: ${tage.size ? `${zahlWort(tage.size, "Krankheitstag", "Krankheitstage")} bei ${zahlWort(wer, "Person", "Personen")}` : "Kein Krankheitstag"}.`, tage.size && quote != null ? [{ text: `Das sind ${quote.toLocaleString("de-DE")} Prozent aller Kalendertage der ${leute} aktiven Mitarbeiter`, ziel }] : [],
        { ziel, grenze: `Gezählt sind Kalendertage aus genehmigten Krankmeldungen, ohne Namen.${ohneGrund ? ` Bei ${zahlWort(ohneGrund, "Abwesenheit", "Abwesenheiten")} ist kein Grund zu sehen, sie zählen nicht mit.` : ""}` });
    },
  },
  "pers-f20": {
    titel: "Unbezahlt frei", quelle: "Abwesenheiten (Art des Urlaubs)", ansicht: "urlaubverw", braucht: ["antraege"],
    leser(x) {
      const ziel = { view: "urlaubverw" }, z = zeitraum(x.f, "monat"), l = x.q.antraege.filter((a) => lebt(a) && urlaubUnbezahlt(a) && ["genehmigt", "eingereicht"].includes(txt(a.status)) && istPerson(x, a.name, a.maId) && beruehrt(a.von, a.bis, z)).sort((a, b) => txt(a.von).localeCompare(txt(b.von)));
      return satz(`${z.wort}: ${l.length ? zahlWort(einmal(l.map((a) => a.name)).length, "Person hat", "Personen haben") : x.f.person ? `${x.f.person} hat nicht` : "Niemand hat"} unbezahlt frei.`, l.map((a) => ({ text: `${txt(a.name)}: ${spanne(a.von, a.bis)}${a.status === "genehmigt" ? "" : ", noch nicht entschieden"}`, ziel })), { ziel });
    },
  },
  "pers-f21": {
    titel: "Ausgetretene Mitarbeiter", quelle: "Stammdaten (Austritte)", ansicht: "stamm", braucht: ["stammdaten"],
    leser(x) {
      const z = x.f.zeit.genannt ? zeitraum(x.f) : { von: `${+x.heute.slice(0, 4) - 1}-01-01`, bis: plusTage(x.heute, 180), wort: `Seit Januar ${+x.heute.slice(0, 4) - 1}` };
      const reg = Object.values(austritte(x.sd)).map((e) => ({ n: txt(e && e.name), d: txt(e && e.datum).slice(0, 10) })), am = x.leute.map((m) => ({ n: txt(m.name), d: txt(m.austritt || m.austrittDatum).slice(0, 10) }));
      const l = [...new Map([...am, ...reg].filter((e) => e.n && datum(e.d) && inZeit(e.d, z) && istPerson(x, e.n)).map((e) => [`${e.n}|${e.d}`, e])).values()].sort((a, b) => b.d.localeCompare(a.d)), kommt = l.filter((e) => e.d > x.heute).length;
      return satz(`${z.wort}: ${l.length ? `${zahlWort(l.length, "Austritt ist", "Austritte sind")} eingetragen${kommt ? `, ${kommt} davon ${kommt === 1 ? "steht" : "stehen"} noch bevor` : ""}` : "Es ist kein Austritt eingetragen"}.`, l.map((e) => ({ text: `${e.n}: ${e.d > x.heute ? "geht am" : "ausgetreten am"} ${tagWort(e.d)}`, ziel: STAMM })), { ziel: STAMM, max: 20, grenze: "Den Grund führt die App nicht. Eine Kündigung ohne eingetragenen Austritt sehe ich nicht." });
    },
  },
};
