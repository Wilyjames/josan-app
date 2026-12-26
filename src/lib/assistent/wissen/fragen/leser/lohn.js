// JOSAN · Fragen des Katalogs : LOHN (lohn-f1 … lohn-f12 ; les montants : lohnGeld.js). Les points ouverts sont ceux de la clôture (abschlussPruefung), les heures celles des Zeitbefunde (zeitbefundAus, wasFehlt, istAbweichungFuerLohn).
// AUCUNE PAIE ICI : ni montant, ni taux, ni salaire, ni décompte d'une personne. Ce qui demande la paie (montants suspects) se renvoie à l'écran Lohn, et la réponse le dit.
import { abschlussPruefung, monatLaeuftNoch, abschliessbarAb } from "../../../../../modules/abschluss/logic.js";
import { lohnEinsaetzeAus, lohnMonatKonfig, lohnZaehltMarkiert } from "../../../../../modules/lohn/lohnMonatQuelle.js";
import { statusMapAlle, konstatOffenImMonat } from "../../../../../modules/lohn/logic.js";
import { statusMapMitIst, statusMapMitAbrechnung, abrechnungGiltAn } from "../../../../../modules/lohn/istGilt.js"; import { statusMapOhneAbwesende } from "../../../../../modules/lohn/abwesendSofort1224.js";
import { punktText, schichtBeendet } from "../../../../../modules/abschluss/offen.js";
import { offeneFaelleImMonat, LOHN_KLAERUNG_STATUS } from "../../../../../modules/lohn/klaerung.js";
import { lohnSperrenBaustelle } from "../../../../../modules/lohn/lohnSperrenBaustelle.js";
import { istUnentschieden, istStand } from "../../../../../modules/zeitbefund/logic.js";
import { zeitbefundAus } from "../../../../../modules/zeitbefund/adapter.js";
import { befundKarte } from "../../../../../modules/zeitbefund/leser.js";
import { istAbweichungFuerLohn } from "../../../../../modules/zeitbefund/abrechnung.js";
import { istMedizinisch } from "../../../../../modules/verwaltung/logic.js";
import { krankOhneAU } from "../../../../../modules/abwesenheit/logic.js";
import { belegFehlt } from "../../../../../modules/kraftstoff/logic.js";
import { blockDays, niemandVorOrt } from "../../../../woche.js";
import { UEZ_REFERENZ_STANDARD } from "../../../../lohn.js";
import { dayDate, isoDay } from "../../../../dates.js";
import { gleicherName } from "../../../../format.js"; import { datevPnrPruefliste } from "../../../../datevPersonalnr.js"; import { istBuero } from "../../../../einsatzbereich.js";
import { darfLohnGeld, kontoWort, sollIst, standWort } from "./lohnGeld.js"; import { LOHN_PRUEF_REGELN_STANDARD } from "../../../../../modules/lohn/pruefassistent.js";
import { satz, zahlWort, zeitraum, wochenIn, wochenUm, plusTage, schichtenIn, inZeit, istOrt, istPerson, datum, tagWort, monatWort, txt, liste, einmal, aktive, stunden, rueckfrage, zeitpunkt, ding, tagDing } from "../werkzeug.js";

const MONAT = { view: "lohnmonat" }, LOHNZ = { view: "lohn" }, AUTO = { view: "lohnauto" }, LOHN_AUTO = { view: "lohnauto" };
const vormonat = (mk) => { const [j, m] = mk.split("-").map(Number); return m === 1 ? `${j - 1}-12` : `${j}-${String(m - 1).padStart(2, "0")}`; };
const imMonat = (iso, mk) => txt(iso).slice(0, 7) === mk;
const zu = (P, mk) => txt((P.abschluss[mk] || {}).status) === "geschlossen";
const ende = (mk) => plusTage(`${plusTage(`${mk}-01`, 31).slice(0, 7)}-01`, -1);
/** « Entwicklung der Überstunden », « je Monat » : die genannten Monate ; ohne Angabe die letzten sechs. */
const VERLAUF = /entwick|verlauf|(?:je|pro|jeden|nach)\s+monat|monat\s+(?:für|fur|fuer)\s+monat|monatlich/iu;
const monateVon = (x) => { const s = x.f.zeit.spanne || x.f.zeit.jahrSpanne, m = x.f.zeit.monate || [], h = x.heute.slice(0, 7), bis = s ? txt(s.bis).slice(0, 7) : m.length ? [...m].sort()[m.length - 1] : h, von = s ? txt(s.von).slice(0, 7) : m.length ? [...m].sort()[0] : null, l = []; for (let k = bis; l.length < (von ? 24 : 6) && (!von || k >= von); k = vormonat(k)) l.unshift(k); return l; };
/** Les semaines d'un mois, une de plus de chaque côté ; sans mois dit : du mois passé à celui qui court. */
const wochenDes = (x, von, bis = von) => wochenUm(x, `${von}-01`, ende(bis));
const einsaetzeRoh = (x) => lohnEinsaetzeAus({ weeks: x.f.zeit.genannt ? wochenDes(x, x.f.zeit.monat) : wochenDes(x, vormonat(x.heute.slice(0, 7)), x.heute.slice(0, 7)), stammdaten: x.sd });
/** Le mois dit ; sinon celui qu'on ferme : le précédent s'il est encore ouvert et chargé, sinon celui qui court. */
function monatVon(x, alle) {
  if (x.f.zeit.genannt) return x.f.zeit.monat;
  const v = vormonat(x.heute.slice(0, 7));
  return !zu(x.q.lohnPruefung, v) && alle.some((e) => imMonat(isoDay(e.date), v)) ? v : x.heute.slice(0, 7);
}
/** Les points ouverts d'un mois, avec les mêmes entrées que l'écran Lohn-Monat. Trois points demandent la paie ou d'autres magasins : ils ne sont pas mesurés ici, donc pas dits. */
const NICHT_HIER = ["belege", "kosten", "lohnpruefung"];
function lage(x) {
  const P = x.q.lohnPruefung, roh = einsaetzeRoh(x), mk = monatVon(x, roh), weeks = wochenDes(x, mk), data = { weeks, stammdaten: x.sd }, konfig = lohnMonatKonfig(P.konfig, x.heute, x.jetzt.getTime());
  const statusMap = konfig.nurBestaetigt ? statusMapMitAbrechnung(statusMapMitIst(statusMapOhneAbwesende(statusMapAlle(data, P.conf, P.conf2), data, { antraege: x.q.antraege, freigaben: P.freigaben, abschluesse: P.abschluss, durchfuehrung: P.durchfuehrung, ist: P.ist }), P.ist), abrechnungGiltAn() ? P.zeitbefunde : null, data) : null;
  const einsaetze = lohnZaehltMarkiert(roh, konfig, statusMap), im = einsaetze.filter((e) => imMonat(isoDay(e.date), mk)), je = new Map(im.map((e) => [e.id, e]));
  const istOffen = Object.entries(P.ist).filter(([id, r]) => r && je.has(id) && istUnentschieden({ ist: r, plan: { von: je.get(id).von, bis: je.get(id).bis } })).map(([id]) => je.get(id));
  const nachweisTage = weeks.flatMap((w) => blockDays(w).filter((t) => txt(t.status) !== "Storniert").map((t) => ({ key: `${w.tag}|${t.block}|${t.tag}`, date: dayDate(w.monday, t.tag) })).filter((t) => t.date));
  const befund = befundKarte({ anwesen: P.anwesen, ist: P.ist, durchfuehrung: P.durchfuehrung, antraege: x.q.antraege, conf: P.conf2, zusatz: P.zeitbefunde }), klaerungen = offeneFaelleImMonat(P.klaerungen, mk);
  const pr = abschlussPruefung({ einsaetze, statusMap, monat: mk, lnState: P.lnState, offeneIstZeiten: istOffen.length, offeneKlaerungen: klaerungen.length, nachweisTage, nurBestaetigt: konfig.nurBestaetigt, wochen: P.lnNachBox ? weeks : null,
    offeneKonstate: P.konstatPflicht ? konstatOffenImMonat({ einsaetze, konfig, ist: P.ist, befund, monat: mk, statusMap }) : 0, konstatPflicht: P.konstatPflicht });
  const unbestaetigt = statusMap ? im.filter((e) => e.wirk && (e.wirk.zaehlt || e.unbestaetigt) && e.zusagePflicht !== false && (statusMap.get(e.id) || {}).st !== "bestaetigt") : [];
  return { mk, wort: monatWort(mk), im, istOffen, klaerungen, unbestaetigt, punkte: pr.punkte.filter((p) => !NICHT_HIER.includes(p.id)), laeuft: monatLaeuftNoch(mk, x.heute), zu: zu(P, mk), am: txt((P.abschluss[mk] || {}).geschlossenAm), von: ((v) => (typeof v === "string" ? txt(v) : txt(v && v.name)))((P.abschluss[mk] || {}).geschlossenVon) };
}
const PUNKT_ZIEL = { bestaetigt: MONAT, ist: AUTO, ln: { view: "ln" }, klaerung: LOHNZ, konstat: AUTO };
const OHNE_GELD = "Beträge prüft nur der Prüfassistent im Lohn-Monat. Tankbelege und Kosten-Vorschläge zähle ich hier nicht mit.";
/** Der Prüfpunkt « Stundensatz » des Bildschirms, für wen die Beträge gelesen werden dürfen (Quelle lohnGeld ; sonst null). Nur derselbe Monat zählt. Ungelesen : die Antwort sagt es. */
const satzPunkt = (x, L, wer = () => true) => { const g = x.q.lohnGeld; return g && g.mk === L.mk && g.jetzt ? g.jetzt.zeilen.filter(wer).reduce((n, z) => n + z.ohneSatz, 0) : null; };
const satzText = (n) => `${zahlWort(n, "Schicht hat", "Schichten haben")} keinen Stundensatz`;
const grenzeGeld = (n) => (n == null ? `Ob Stundensätze fehlen, ist hier nicht geprüft. ${OHNE_GELD}` : OHNE_GELD);
const leer = (L) => satz(`${L.wort}: Im geladenen Plan steht keine Schicht. Ob der Monat fertig ist, kann ich so nicht sagen.`, [], { ziel: MONAT });
/** Les Zeitbefunde des Schichten d'une période, comme l'écran : une journée passée, avec du monde sur place. */
export const befunde = (x, z, beendet = (zb) => zb.tag < x.heute) => { const P = x.q.lohnPruefung || x.q.istPruefung; return wochenIn(x, z).flatMap((week) => zeitbefundAus({ anwesen: P.anwesen, ist: P.ist, durchfuehrung: P.durchfuehrung, antraege: x.q.antraege, conf: P.conf2, week, zusatz: P.zeitbefunde }))
  .filter((zb) => zb.plan && inZeit(zb.tag, z) && beendet(zb) && !niemandVorOrt(zb.plan.status) && istOrt(x, zb.plan.baustelle) && istPerson(x, zb.person && zb.person.name, zb.person && zb.person.maId)); };
const name = (zb) => txt(zb.person && zb.person.name);
/** Pendant le mois, la chaîne compte « bis gestern » ; Josan compte le mois entier, et le dit. */
const punktWort = (p, L) => (p.id === "bestaetigt" && L.laeuft ? `${punktText(p).replace("nicht bestätigt", "im ganzen Monat nicht bestätigt")}` : punktText(p));
const PRUEF = ["lohnPruefung", "antraege"];

/** « vergessen sich auszustempeln », « nicht abgemeldet » ; « früher Feierabend gemacht als geplant ». */
const OHNE_ENDE = /aus(?:zu)?\s?(?:ge)?stempel|aus(?:zu)?\s?(?:ge)?checken|ausgecheckt|abzumelden|(?:nicht|nich|ned|net|vergessen)\s(?:\p{L}+\s){0,2}ab\s?(?:ge|zu)?melde/iu, FRUEHER = /(?:früher|eher|zu früh|vor der zeit|vorzeitig)\s(?:\p{L}+\s){0,3}(?:feierabend|schluss|gegangen|weg|heim|nach hause|abgehauen|aufgehört|abgemeldet|fertig)|(?:feierabend|schluss)\s(?:\p{L}+\s){0,2}(?:früher|eher|zu früh)/iu;

export const LOHN = {
  "lohn-f1": {
    titel: "Lohn-Monat prüfen", quelle: "Lohn-Monat (Prüfpunkte vor dem Abschluss)", braucht: ["plan", "stammdaten", ...PRUEF], gern: ["lohnGeld"],
    leser(x) {
      const L = lage(x); if (!L.im.length) return leer(L);
      const ohne = satzPunkt(x, L), auf = [...(ohne ? [{ id: "satz", ohne }] : []), ...L.punkte.filter((p) => p.offen)], gut = L.punkte.filter((p) => !p.offen), leute = einmal(L.im.map((e) => e.name)).length;
      return satz(`${L.wort}: ${auf.length ? `${zahlWort(auf.length, "Punkt fällt", "Punkte fallen")} auf` : "Mir fällt nichts auf"} (${zahlWort(L.im.length, "Schicht", "Schichten")}, ${zahlWort(leute, "Person", "Personen")})${L.zu ? ". Der Monat ist schon geschlossen" : L.laeuft ? ". Der Monat läuft noch" : ""}.`,
        [...auf.map((p) => ({ text: p.ohne ? satzText(p.ohne) : punktWort(p, L), ziel: PUNKT_ZIEL[p.id] || MONAT })), ...gut.map((p) => ({ text: `In Ordnung: ${txt(p.label)}`, ziel: MONAT }))], { ziel: MONAT, grenze: grenzeGeld(ohne) });
    },
  },
  "lohn-f2": {
    titel: "Monatsabschluss", quelle: "Lohn-Monat (Prüfpunkte vor dem Abschluss)", braucht: ["plan", "stammdaten", ...PRUEF], gern: ["lohnGeld"],
    leser(x) {
      const L = lage(x);
      const offenGefragt = /^geschlossen (?:wer|wann)\b/.test(x.f.text), gefragt = /^geschlossen\b/.test(x.f.text) && !offenGefragt;   // « Wer hat … geschlossen? », « Wann wurde … geschlossen? » : pas de « Ja » devant   // « Ist der November geschlossen? » : d'abord oui ou non
      if (L.zu) return satz(`${gefragt ? "Ja, " : ""}${L.wort} ist ${gefragt || offenGefragt ? "" : "schon "}geschlossen${datum(L.am) ? `, seit ${datum(L.am)}` : ""}${L.von ? `, von ${L.von}` : ""}.`, [], { ziel: MONAT, ...(/^geschlossen wer\b/.test(x.f.text) && !L.von ? { grenze: "Wer ihn geschlossen hat, ist nicht eingetragen." } : {}) });
      if (!L.im.length) return leer(L);
      const ohne = satzPunkt(x, L), auf = [...(ohne ? [{ id: "satz", ohne }] : []), ...L.punkte.filter((p) => p.offen)], frueh = L.laeuft ? `Der Monat läuft noch, der Abschluss geht ab ${datum(abschliessbarAb(L.mk))}.` : "";
      return satz(`${gefragt ? `Nein, ${L.wort} ist noch offen. ` : offenGefragt ? `${L.wort} ist noch nicht geschlossen. ` : `${L.wort}: `}${auf.length ? `${zahlWort(auf.length, "Punkt hält", "Punkte halten")} den Abschluss auf.` : L.laeuft ? frueh : `${gefragt ? "" : "Der Monat ist noch offen. "}Kein geprüfter Punkt hält den Abschluss auf.`}`,
        [...auf.map((p) => ({ text: p.ohne ? satzText(p.ohne) : punktWort(p, L), ziel: PUNKT_ZIEL[p.id] || MONAT })), ...(auf.length && frueh ? [{ text: frueh, ziel: MONAT }] : [])], { ziel: MONAT, grenze: grenzeGeld(ohne) });
    },
  },
  "lohn-f3": {
    titel: "Abrechnung einer Person", quelle: "Lohn (Klärungen, Bestätigungen, Ist-Zeiten), Verwaltung (Nachweise)", braucht: ["plan", "stammdaten", ...PRUEF], gern: ["verwaltung", "lohnGeld"],
    leser(x) {
      const L = lage(x), v = x.q.verwaltung, mein = (l, n = (e) => e.name, id = (e) => e.maId) => l.filter((e) => istPerson(x, n(e), id(e)));
      if (!x.f.person) {
        const namen = einmal([...L.klaerungen, ...L.unbestaetigt, ...L.istOffen].map((e) => e.name)).sort((a, b) => a.localeCompare(b));
        return namen.length ? rueckfrage(`${L.wort}: Für welche Person? Bei diesen ist noch etwas offen:`, namen) : satz(`${L.wort}: Bei keiner Person ist etwas offen.`, [], { ziel: LOHNZ, grenze: OHNE_GELD });
      }
      const im = mein(L.im), kl = mein(L.klaerungen, (e) => e.name, () => ""), un = mein(L.unbestaetigt), ist = mein(L.istOffen);
      // Une pièce médicale manquante se dit « ein weiterer Nachweis », jamais laquelle.
      const typen = v ? liste(v.dokumentTypen).map((t) => (istMedizinisch(t.kategorie) ? { ...t, name: "ein weiterer Nachweis" } : t)) : [];
      const alleSperren = v ? einmal(mein(lohnSperrenBaustelle({ einsaetze: im.map((e) => ({ ...e, datum: isoDay(e.date) })), sd: x.sd, maDokumente: v.maDokumente, dokumentTypen: typen, jetzt: x.jetzt }), (e) => e.name, () => "").flatMap((e) => e.gruende).map((g) => (g.includes("ein weiterer Nachweis") ? "ein weiterer Nachweis" : g))) : [];
      // Z0 24.12 : « wird geprüft » heißt, die Antwort des Servers steht noch aus ; das ist kein fehlender Nachweis (die Basis sagte : nichts fehlt). Es steht als Grenze da, nicht als « Es fehlt ».
      const wartet = alleSperren.some((g) => /wird geprüft/i.test(g)), sperren = alleSperren.filter((g) => !/wird geprüft/i.test(g));
      if (!im.length && !kl.length) return satz(`${x.f.person} hat im ${L.wort} keine Schicht im geladenen Plan.`, [], { ziel: LOHNZ });
      const ohne = satzPunkt(x, L, (z) => istPerson(x, z.name, z.maId));
      const zeilen = [...(ohne ? [{ text: satzText(ohne), ziel: MONAT }] : []), ...kl.map((f) => ({ text: `Lohn-Klärung${f.nummer ? ` ${f.nummer}` : ""} ist offen`, ziel: LOHNZ })), ...un.map((e) => ({ text: `Schicht nicht bestätigt: ${tagWort(isoDay(e.date))}, ${e.baustelle}`, ziel: MONAT })),
        ...ist.map((e) => ({ text: `Ist-Zeit nicht entschieden: ${tagWort(isoDay(e.date))}, ${e.baustelle}`, ziel: AUTO })), ...sperren.map((g) => ({ text: `Es fehlt: ${g}`, ziel: { view: "dokumente" } }))];
      return satz(zeilen.length ? `${x.f.person}, ${L.wort}: ${zahlWort(zeilen.length, "Punkt ist", "Punkte sind")} noch offen.` : `${x.f.person}, ${L.wort}: Es ist nichts offen.`, zeilen, { ziel: LOHNZ, grenze: `${v ? "" : "Die Nachweise der Person konnte ich nicht lesen. "}${wartet ? "Ein Pflichtnachweis wird noch vom Server geprüft; als fehlend zähle ich ihn nicht. " : ""}Beträge prüft nur der Prüfassistent im Lohn-Monat.` });
    },
  },
  "lohn-f4": {
    titel: "Fehlende Ist-Zeiten", quelle: "Zeiterfassung (Ist-Zeiten der Schichten)", braucht: ["plan", "stammdaten", ...PRUEF], ansichtFrei: ["einsatzleiter"], brauchtFuer: { einsatzleiter: ["plan", "stammdaten", "istPruefung", "antraege"] }, quelleFuer: { einsatzleiter: "Durchführung (Ist-Zeiten der Schichten)" },   // Z0 26.12 (COORD) : die Einsatzleitung sieht die Ist-Zeiten ihrer Schichten unter « Durchführung » ; kein Lohn, keine Klärung
    leser(x) {
      const AUTO = x.drole === "einsatzleiter" ? { view: "durchfuehrung" } : LOHN_AUTO;
      const z = zeitraum(x.f, "monat"), l = befunde(x, z, (zb) => schichtBeendet(zb.tag, zb.plan.von, zb.plan.bis, x.jetzt.getTime())).map((zb) => ({ zb, s: istStand(zb) })).sort((a, b) => a.zb.tag.localeCompare(b.zb.tag)), fehlt = l.filter((e) => e.s === "fehlt"), offen = l.filter((e) => e.s === "entscheiden");
      if (!l.length) return satz(`${z.wort}: Es gibt noch keine beendete Schicht im geladenen Plan.`, [], { ziel: AUTO });
      const roh = `${txt(x.f.roh)} ${txt(x.f.text)}`, offenEnde = OHNE_ENDE.test(roh), frueher = !offenEnde && FRUEHER.test(roh);   // Z0 26.12 (l3, o5) : gemeldet gegen geplant, aus denselben Zeiten
      if (offenEnde || frueher) {
        const I = (e) => e.zb.ist || {}, da = l.filter((e) => txt(I(e).von)), minuten = (e) => { const [a, b] = [txt(I(e).bis), txt(e.zb.plan.bis)].map((s) => { const m = /^(\d{1,2}):(\d{2})/u.exec(s); return m ? +m[1] * 60 + +m[2] : null; }); return a == null || b == null ? 0 : ((b - a + 2160) % 1440) - 720; };
        const F = da.filter((e) => (offenEnde ? !txt(I(e).bis) : minuten(e) > 0)), n = einmal(F.map((e) => name(e.zb))), grenze = `Gezählt sind beendete Schichten mit gemeldeter Zeit: ${da.length} von ${l.length}.`, zeile = (e) => ({ text: `${name(e.zb)}: ${tagWort(e.zb.tag)}, ${txt(e.zb.plan.baustelle) || "ohne Baustelle"}, ${offenEnde ? `Beginn ${I(e).von}, Ende fehlt` : `Ende ${I(e).bis} statt ${e.zb.plan.bis}, ${minuten(e)} Minuten früher`}`, ziel: AUTO });
        if (!da.length) return satz(`${z.wort}: Zu keiner beendeten Schicht ist eine Zeit gemeldet. Ob ${offenEnde ? "sich jemand nicht abgemeldet hat" : "jemand früher gegangen ist"}, kann ich deshalb nicht sagen.`, [], { ziel: AUTO });
        return satz(F.length ? `${z.wort}: ${n.slice(0, 5).join(", ")}${n.length > 5 ? ` und ${n.length - 5} weitere` : ""} ${n.length === 1 ? "hat" : "haben"} ${offenEnde ? "einen Beginn gemeldet, aber kein Ende" : "früher aufgehört als geplant"}.` : `${z.wort}: ${offenEnde ? "Bei jeder gemeldeten Zeit steht auch das Ende." : "Niemand hat nach den gemeldeten Zeiten früher aufgehört."}`, F.map(zeile), { ziel: AUTO, grenze });
      }
      const wer = einmal(fehlt.map((e) => name(e.zb)));
      return satz(fehlt.length || offen.length ? `${z.wort}: ${/freigegeben/i.test(x.f.text) && !offen.length && l.length > fehlt.length ? `Alle ${l.length - fehlt.length} eingetragenen Ist-Zeiten sind freigegeben. ` : ""}${fehlt.length ? `${zahlWort(fehlt.length, "Ist-Zeit fehlt", "Ist-Zeiten fehlen")} von ${zahlWort(wer.length, "Person", "Personen")}` : "Es fehlt keine Ist-Zeit"}${offen.length ? `, ${offen.length} ${offen.length === 1 ? "ist" : "sind"} noch nicht entschieden` : ""}.` : `${z.wort}: Alle ${l.length} Ist-Zeiten sind da.`,
        [...fehlt, ...offen].map((e) => ({ text: `${name(e.zb)}: ${tagWort(e.zb.tag)}, ${txt(e.zb.plan.baustelle) || "ohne Baustelle"}${e.s === "fehlt" ? "" : `, gemeldet ${e.zb.ist.von}–${e.zb.ist.bis}, Entscheidung offen`}`, ziel: AUTO, ...(e.s === "fehlt" && !x.f.person && e.zb.ort ? ding(tagDing("schicht", e.zb.tag, e.zb.ort.bi), `${txt(e.zb.plan.baustelle) || "ohne Baustelle"}, ${tagWort(e.zb.tag)}`) : {}) })), { ziel: AUTO, grenze: "Gezählt sind beendete Schichten. Wer abwesend war, zählt nicht mit." });
    },
  },
  "lohn-f5": {
    titel: "Zuschläge", quelle: "Regeln der Lohnabrechnung, Wochenplan (geplante Zeiten)", braucht: ["plan"],
    leser(x) {
      const z = zeitraum(x.f, "monat"), l = x.f.person ? schichtenIn(x, z).filter((e) => istPerson(x, e.name, e.maId)) : [], nacht = l.filter((e) => txt(e.von) && txt(e.bis) && txt(e.bis) < txt(e.von)).length, tagDer = (n) => l.filter((e) => new Date(`${e.iso}T12:00:00`).getDay() === n).length, lang = l.filter((e) => e.net > UEZ_REFERENZ_STANDARD * 60).length;
      const regeln = ["Nacht: für die Stunden im Nachtfenster der Regel", "Sonntag und Feiertag: für Stunden an diesen Tagen", `Überstunden: für Stunden über der Tagesgrenze der Regel, üblich sind ${UEZ_REFERENZ_STANDARD} Stunden ohne Pause`, "Gibt es für einen Fall keine Regel, gibt es dafür keinen Zuschlag"].map((t) => ({ text: t, ziel: LOHNZ }));
      const kopf = x.f.person ? l.length ? `${x.f.person}, ${z.wort}: Von ${zahlWort(l.length, "geplanten Schicht", "geplanten Schichten")} ${nacht === 1 ? "geht" : "gehen"} ${nacht} über Nacht, ${tagDer(0)} ${tagDer(0) === 1 ? "beginnt" : "beginnen"} am Sonntag, ${lang} ${lang === 1 ? "ist" : "sind"} länger als ${UEZ_REFERENZ_STANDARD} Stunden.` : `${x.f.person} hat im Zeitraum ${z.wort} keine Schicht im geladenen Plan.` : "Zuschläge kommen aus den Regeln im Modul Lohn: Nacht, Sonntag, Feiertag und Überstunden.";
      return satz(kopf, regeln, { ziel: LOHNZ, grenze: "Sätze und Beträge einer Person zeige ich nicht. Sie stehen im Modul Lohn." });
    },
  },
  "lohn-f6": {
    titel: "Ist unter Plan", quelle: "Zeiterfassung (bestätigte Ist-Zeiten gegen den Plan)", braucht: ["plan", "stammdaten", ...PRUEF],
    leser(x) {
      const t = x.sd.istToleranz, toleranz = t === "" || t == null || Number.isNaN(+t) ? 15 : +t, z = zeitraum(x.f, "monat"), B = befunde(x, z), beide = /weich/i.test(x.f.text || ""), ueber = /über plan/.test(x.f.text || ""), hier = ueber ? "über" : "unter";
      const l = (istAbweichungFuerLohn(B, { toleranz }) || []).filter((e) => beide || (ueber ? e.minuten > 0 : e.stand === "weniger")).sort((a, b) => (beide || ueber ? Math.abs(b.minuten) - Math.abs(a.minuten) : a.minuten - b.minuten)), wer = einmal(l.map((e) => e.person)), offen = B.filter((zb) => istStand(zb) === "entscheiden").length;
      return satz(l.length ? `${z.wort}: Bei ${zahlWort(wer.length, "Person", "Personen")} ${beide ? "weicht die Ist-Zeit ohne Entscheidung vom Plan ab" : `liegt die Ist-Zeit ohne Entscheidung ${hier} dem Plan`} (${zahlWort(l.length, "Schicht", "Schichten")}).` : `${z.wort}: Keine bestätigte Ist-Zeit ${beide ? "weicht ohne Entscheidung vom Plan ab" : `liegt ohne Entscheidung ${hier} dem Plan`}.`,
        l.map((e) => ({ text: `${e.person}: ${tagWort(e.tag)}, ${e.baustelle || "ohne Baustelle"}, ${Math.abs(e.minuten)} Minuten ${e.minuten < 0 ? "weniger" : "mehr"}`, ziel: AUTO })), { ziel: AUTO, grenze: `Bis ${toleranz} Minuten Unterschied zählt nicht.${offen ? ` ${zahlWort(offen, "Ist-Zeit ist", "Ist-Zeiten sind")} noch nicht bestätigt und nicht mitgezählt.` : ""}` });
    },
  },
  "lohn-f7": {
    titel: "Belege für die Abrechnung", quelle: "Kraftstoff, LN-Management, Anträge", braucht: ["plan", "stammdaten", ...PRUEF], gern: ["kraftstoff"],
    leser(x) {
      const L = lage(x), K = x.q.kraftstoff, ln = L.punkte.find((p) => p.id === "ln").offen;
      const tank = K ? K.anfragen.filter((a) => belegFehlt(a, x.jetzt) && imMonat(a.schichtInfo && a.schichtInfo.datum, L.mk) && istPerson(x, a.name, a.maId)) : null;
      // SANTÉ : un nombre seul, et rien du tout quand la question nomme une personne.
      const au = x.f.person ? 0 : krankOhneAU(x.q.antraege, x.jetzt).filter((a) => !a.abgeschlossen && (imMonat(a.von, L.mk) || imMonat(a.bis, L.mk))).length, lnZahl = x.f.person ? 0 : ln, n = lnZahl + (tank ? tank.length : 0) + au;
      return satz(`${x.f.person ? `${x.f.person}, ` : ""}${L.wort}: ${n ? zahlWort(n, "Beleg fehlt", "Belege fehlen") : "Es fehlt kein Beleg"} für die Abrechnung.`, [
        ...(lnZahl ? [{ text: `${zahlWort(lnZahl, "Leistungsnachweis", "Leistungsnachweise")}, fehlend oder noch nicht angenommen`, ziel: { view: "ln" } }] : []),
        ...(tank || []).map((a) => ({ text: `Tankbeleg: ${txt(a.name)}, ${datum(a.schichtInfo.datum)}`, ziel: { view: "fuel" } })),
        ...(au ? [{ text: `${zahlWort(au, "Bescheinigung", "Bescheinigungen")} zu einer Abwesenheit`, ziel: { view: "antr" } }] : []),
      ], { ziel: LOHNZ, grenze: `${tank ? "" : "Die Tankbelege konnte ich nicht lesen. "}${x.f.person ? "Leistungsnachweise gehören zur Schicht, nicht zu einer Person. Papiere zu Abwesenheiten sind hier nicht mitgezählt. " : ""}Gezählt ist der Monat im geladenen Plan.` });
    },
  },
  "lohn-f8": {
    titel: "Überstunden im Plan", quelle: "Wochenplan (geplante Stunden ohne Pause), Lohn-Monat (Arbeitszeitkonto)", braucht: ["plan"], gern: ["lohnAzk"],
    leser(x) {
      const K = (x.menu || []).includes("lohnmonat") && darfLohnGeld(x.drole) ? x.q.lohnAzk : null, hh = (v) => `${(Math.round((+v || 0) * 100) / 100).toLocaleString("de-DE")} Std.`;   // A5 24.12 : das Arbeitszeitkonto, wie es der Lohn-Monat rechnet ; nur wer den Lohn-Monat hat, bekommt diese Quelle
      if (/schichten nach heute/i.test(x.f.text)) { if (!K) return null; const Q = { quelle: "Lohn-Monat (Prüfassistent)" }, l = K.zukunft;   // A5 24.12 : « Nimm die Zukunft aus dem Monat » : der Lohn-Monat rechnet bis heute (lohnMonatKonfig#bisTag)
        if (!Array.isArray(l)) return { ...Q, ...satz(`${monatWort(K.mk)}: Der Lohn-Monat rechnet nur bis heute, Schichten nach heute zählen noch nicht. Ob trotzdem eine drinsteht, konnte ich gerade nicht prüfen.`, [], { ziel: MONAT }) };
        return { ...Q, ...satz(l.length ? `${monatWort(K.mk)}: Bei ${zahlWort(l.length, "Person", "Personen")} zählt schon eine Schicht nach heute.` : `${monatWort(K.mk)}: Die Zukunft ist schon draußen. Der Lohn-Monat rechnet nur bis heute, keine Schicht nach heute zählt mit.`, l.map((e) => ({ text: `${e.name}: ${e.text}`, ziel: MONAT })), { ziel: MONAT, max: 20, ...(l.length ? { grenze: "Die Schichten zählen erst, wenn sie vorbei sind. Prüf sie im Wochenplan." } : {}) }) }; }
      if (/azk abweichung/i.test(x.f.text)) { const S = K && K.stand, Q = { quelle: "Lohn-Monat (Nachweis, Stundenkonto)" }, G = LOHN_PRUEF_REGELN_STANDARD.azkAbweichung;   // Z0 : nie eine falsche Null ; A5 24.12 : der eingetragene Stand gegen den gerechneten (azkStandVergleich1224.js)
        if (!S || !S.je.length) return { ...Q, ...satz(`Das Stundenkonto jeder Person steht im Lohn-Monat, im Nachweis: Vormonat, Aufbau, Abbau, neuer Stand. ${!S ? "Den Vergleich mit dem eingetragenen Stand konnte ich gerade nicht lesen." : S.eingetragen ? "Der eingetragene Stand ist der erste in der App, es gibt noch keinen gerechneten Stand zum Vergleichen." : `Einen Abstand von mehr als ${G} Stunden kann die App nicht prüfen, weil für ${monatWort(K.mk)} niemand einen Stand von Hand eingetragen hat.`}`, [], { ziel: MONAT, grenze: "Ich nenne deshalb keine Zahl. Mit dem Register der Abweichungen hat das Stundenkonto nichts zu tun." }) };
        const l = S.je.map((e) => ({ ...e, d: Math.abs(e.eingetragen - e.gerechnet) })).filter((e) => e.d > G).sort((a, b) => b.d - a.d || a.name.localeCompare(b.name));
        return { ...Q, ...satz(l.length ? `${monatWort(K.mk)}: Bei ${zahlWort(l.length, "Person", "Personen")} weicht das Arbeitszeitkonto mehr als ${G} Stunden ab.` : `${monatWort(K.mk)}: Kein Arbeitszeitkonto weicht mehr als ${G} Stunden ab.`, l.map((e) => ({ text: `${e.name}: eingetragen ${hh(e.eingetragen)}, gerechnet ${hh(e.gerechnet)}`, ziel: MONAT })), { ziel: MONAT, max: 20, grenze: `Verglichen ist der von Hand eingetragene Stand mit dem gerechneten, bei ${zahlWort(S.je.length, "Person", "Personen")}.` }) }; }
      if (K && Array.isArray(K.zeilen) && (x.f.person || /minus|konto/i.test(x.f.text))) { const wort = standWort(x, K.mk), jetzt = K.mk >= x.heute.slice(0, 7), opt = { ziel: MONAT, grenze: "Stunden aus dem Monatsentscheid des Lohn-Monats. Der Monat kann sich noch ändern, solange er nicht abgeschlossen ist." };
        if (x.f.person) { const z = K.zeilen.find((e) => istPerson(x, e.name, e.maId)); if (!z) return satz(`${wort}: ${x.f.person} hat keine Bewegung auf dem Arbeitszeitkonto.`, [], opt);
          return satz(`${wort}: Auf dem Arbeitszeitkonto von ${z.name} stehen ${hh(z.nach)}${z.vor !== z.nach ? `, vorher ${hh(z.vor)}` : kontoWort(x, K.mk, z)}.`, [{ text: `${sollIst(x, K.mk, z, hh)}${!jetzt && z.defizit > 0 ? `, das sind ${hh(z.defizit)} unter dem Soll` : ""}`, ziel: MONAT }, ...(z.aufbau > 0 ? [{ text: `Aufbau in diesem Monat: ${hh(z.aufbau)}`, ziel: MONAT }] : []), ...(z.abbau > 0 ? [{ text: `Aus dem Konto bezahlt: ${hh(z.abbau)}`, ziel: MONAT }] : []), ...(z.ausgezahlt > 0 ? [{ text: `Ausgezahlt aus dem Vormonat: ${hh(z.ausgezahlt)}`, ziel: MONAT }] : [])], opt); }
        if (/minus/i.test(x.f.text)) { const l = K.zeilen.filter((e) => e.defizit > 0).sort((a, b) => b.defizit - a.defizit || a.name.localeCompare(b.name)); return satz(l.length ? `${wort}: ${zahlWort(l.length, "Person liegt", "Personen liegen")} unter dem Soll${jetzt ? " des ganzen Monats" : ""}.` : `${wort}: Niemand liegt unter dem Soll.`, l.map((e) => ({ text: `${e.name}: ${hh(e.defizit)} unter dem Soll, Konto ${hh(e.nach)}`, ziel: MONAT })), { ...opt, max: 20 }); }
        const l = K.zeilen.filter((e) => e.nach !== 0 || e.vor !== 0).sort((a, b) => b.nach - a.nach || a.name.localeCompare(b.name)), ab = /(?:über|ueber|uber|mehr\s+als)\s+(\d+|hundert|fünfzig|fuenfzig|funfzig)/i.exec(x.f.text);
        if (ab) { const n = /^\d/.test(ab[1]) ? +ab[1] : /^h/i.test(ab[1]) ? 100 : 50, drueber = l.filter((e) => e.nach > n); return satz(drueber.length ? `${wort}: ${zahlWort(drueber.length, "Person hat", "Personen haben")} mehr als ${n} Stunden auf dem Arbeitszeitkonto.` : `${wort}: Niemand hat mehr als ${n} Stunden auf dem Arbeitszeitkonto.`, drueber.map((e) => ({ text: `${e.name}: ${hh(e.nach)}`, ziel: MONAT })), { ...opt, max: 20 }); }
        return satz(l.length ? `${wort}: ${zahlWort(l.length, "Person hat", "Personen haben")} Stunden auf dem Arbeitszeitkonto.` : `${wort}: Auf keinem Arbeitszeitkonto stehen Stunden.`, l.map((e) => ({ text: `${e.name}: ${hh(e.nach)}`, ziel: MONAT })), { ...opt, max: 20 }); }
      if (/minus/i.test(x.f.text)) return satz("Minusstunden stehen auf dem Stundenkonto jeder Person, im Lohn-Monat. Ich rechne sie hier nicht zusammen.", [], { ziel: MONAT });
      if (!x.f.person && VERLAUF.test(x.f.text)) { const M = monateVon(x), je = M.map((mk) => ({ mk, l: schichtenIn(x, { von: `${mk}-01`, bis: ende(mk) }).filter((e) => istOrt(x, e.baustelle)) })), da = je.filter((e) => e.l.length).map((e) => ({ ...e, min: e.l.reduce((s, y) => s + Math.max(0, (y.net || 0) - UEZ_REFERENZ_STANDARD * 60), 0) })), leer1 = je.filter((e) => !e.l.length).map((e) => monatWort(e.mk));   // S1 26.12 : « Entwicklung der Überstunden je Monat »
        if (!da.length) return satz("In dieser Zeit steht keine Schicht im geladenen Plan.", [], { ziel: MONAT });
        const a = da[0], b = da[da.length - 1], d = b.min - a.min, keine = da.every((e) => !e.min), wo = x.f.baustelle ? `Team ${x.f.baustelle}` : "Alle Teams";
        return satz(keine ? `${wo}: Von ${monatWort(M[0])} bis ${monatWort(M[M.length - 1])} ist keine Schicht länger als ${UEZ_REFERENZ_STANDARD} Stunden geplant.` : da.length === 1 ? `${wo}: Nur im ${monatWort(a.mk)} stehen Schichten im Plan, mit ${stunden(a.min)} über ${UEZ_REFERENZ_STANDARD} Stunden je Schicht.` : `${wo}: Die Überstunden sind von ${monatWort(a.mk)} bis ${monatWort(b.mk)} ${d ? `um ${stunden(Math.abs(d))} ${d > 0 ? "gestiegen" : "gesunken"}` : "gleich geblieben"}.`,
          keine ? [] : da.map((e) => ({ text: `${monatWort(e.mk)}: ${stunden(e.min)}${e.mk === x.heute.slice(0, 7) ? ", der Monat läuft noch" : ""}`, ziel: MONAT })), { ziel: MONAT, max: 24, grenze: `Gerechnet aus dem Plan: Stunden über ${UEZ_REFERENZ_STANDARD} je Schicht, ohne Pause. Die abgerechneten Überstunden stehen im Lohn-Monat.${leer1.length ? ` Ohne Schicht im geladenen Plan: ${liste(leer1)}.` : ""}` }); }
      const z = zeitraum(x.f, "monat"), grenze = `Gerechnet aus dem Plan: Stunden über ${UEZ_REFERENZ_STANDARD} je Schicht, ohne Pause. Die abgerechneten Überstunden stehen im Lohn-Monat.`;
      if (x.f.person) return satz(`Überstunden und Stundenkonto einer Person zeige ich hier nicht. Für ${x.f.person} stehen sie im Lohn-Monat.`, [], { ziel: MONAT, grenze: "Ich rechne nur ein ganzes Team, also eine Baustelle." });
      const l = schichtenIn(x, z).filter((e) => istOrt(x, e.baustelle)), je = new Map(), ohne = l.filter((e) => !(e.net > 0)).length;
      if (!l.length) return satz(`${x.f.baustelle ? `${x.f.baustelle}, ` : ""}${z.wort}: Im geladenen Plan steht keine Schicht.`, [], { ziel: MONAT });
      for (const e of l) { const a = je.get(e.baustelle) || { min: 0, n: 0, wer: new Set() }, m = Math.max(0, (e.net || 0) - UEZ_REFERENZ_STANDARD * 60); a.min += m; a.n += m ? 1 : 0; a.wer.add(e.name); je.set(e.baustelle, a); }
      const teams = [...je].sort((a, b) => b[1].min - a[1].min), summe = teams.reduce((s, [, a]) => s + a.min, 0), g = `${grenze}${ohne ? ` ${zahlWort(ohne, "Schicht hat", "Schichten haben")} keine Uhrzeit.` : ""}`;
      return satz(`${x.f.baustelle ? `Team ${x.f.baustelle}` : "Alle Teams"}, ${z.wort}: ${summe ? `${stunden(summe)} über ${UEZ_REFERENZ_STANDARD} Stunden je Schicht geplant` : `Keine Schicht ist länger als ${UEZ_REFERENZ_STANDARD} Stunden geplant`}.`,
        teams.filter(([, a]) => a.min).map(([ort, a]) => ({ text: `${ort || "Ohne Baustelle"}: ${stunden(a.min)} in ${zahlWort(a.n, "Schicht", "Schichten")}, Team mit ${zahlWort(a.wer.size, "Person", "Personen")}`, ziel: MONAT })), { ziel: MONAT, grenze: g });
    },
  },
  "lohn-f9": {
    titel: "Büro und Baustelle", quelle: "Regeln der Lohnabrechnung (Lohn-Monat und Lohn-Büro)", braucht: [],
    leser() {
      return satz("Die Baustelle rechnet nach Schichten, das Büro nach dem Vertrag.", [
        { text: "Baustelle: Grundlage sind Plan, Bestätigung und Ist-Zeit jeder Schicht", ziel: MONAT }, { text: "Baustelle: dazu kommen Funktion, Zuschläge und Fahrt nach den Regeln", ziel: MONAT },
        { text: "Büro: Grundlage sind die vereinbarten Stunden, Abweichungen trägt das Büro einzeln ein", ziel: MONAT }, { text: "Beide Teile werden getrennt geprüft und getrennt abgeschlossen", ziel: MONAT },
      ], { ziel: MONAT, grenze: "Das ist die allgemeine Regel, keine Abrechnung einer Person." });
    },
  },
  "lohn-f10": {   // le dépôt dit quand le fichier est parti ; ce qui a bougé depuis se lit sur l'heure des Ist-Zeiten et de la clôture. Aucun montant.
    titel: "DATEV-Datei des Monats", quelle: "Abgelegte Lohn-Dateien, Lohn-Monat und Ist-Zeiten", ansicht: "lohnmonat", braucht: ["plan", "stammdaten", ...PRUEF, "lohnExporte"],
    leser(x) {
      if (x.f.zuletzt && !x.f.zeit.genannt) {   // « Wann wurde sie zuletzt erstellt? » : tous les mois, la plus récente d'abord
        const l = x.q.lohnExporte.filter((e) => e.typ === "DATEV" && txt(e.ts)).sort((a, b) => txt(b.ts).localeCompare(txt(a.ts))), was = (e) => `${monatWort(e.monat)}, ${e.kanal === "buero" ? "Büro" : "Baustelle"}`;
        return satz(l.length ? `Die letzte DATEV-Datei ist vom ${zeitpunkt(l[0].ts)} (${was(l[0])}).` : "Es ist keine DATEV-Datei abgelegt.", l.slice(1, 6).map((e) => ({ text: `Davor: ${zeitpunkt(e.ts)} (${was(e)})`, ziel: MONAT })), { ziel: MONAT, grenze: "Eine Datei, die ohne Ablage heruntergeladen wurde, sehe ich hier nicht." });
      }
      if (/^nummer\b/.test(x.f.text)) {   // dieselbe Prüfliste wie vor dem Export : fehlt, ungültig, doppelt
        const alle = aktive(x).filter((m) => !istBuero(m)), l = datevPnrPruefliste(alle.map((m) => ({ maId: m.id, name: m.name })), x.sd).sort((a, b) => a.name.localeCompare(b.name));
        return satz(l.length ? `${zahlWort(l.length, "Person hat", "Personen haben")} keine gültige DATEV-Personalnummer.` : "Jede Person der Baustellen hat eine DATEV-Personalnummer.", l.map((p) => ({ text: `${p.name}: ${p.grund === "fehlt" ? "fehlt" : p.grund === "doppelt" ? `doppelt mit ${p.mit}` : "ungültig"}`, ziel: { view: "loehne", name: p.name } })), { ziel: { view: "loehne" }, max: 30, grenze: "Ohne gültige Nummer entsteht keine DATEV-Datei. Eingetragen wird sie bei den Stundenlöhnen." });
      }
      const L = lage(x), da = x.q.lohnExporte.filter((e) => e.typ === "DATEV" && e.monat === L.mk), je = new Set(L.im.map((e) => e.id));
      const grenze = "Geprüft sind Ist-Zeiten und Abschluss der Baustelle. Ob sich ein Satz, ein Abzug oder ein Betrag geändert hat, prüfe ich nicht.";
      if (!da.length) return satz(`${L.wort}: Es ist keine DATEV-Datei abgelegt.`, L.zu ? [{ text: "Der Monat ist schon geschlossen", ziel: MONAT }] : [], { ziel: MONAT, grenze: "Eine Datei, die ohne Ablage heruntergeladen wurde, sehe ich hier nicht." });
      const zeilen = da.flatMap((e) => {
        const wo = e.kanal === "buero" ? "Büro" : "Baustelle", spaeter = e.kanal === "buero" ? 0 : Object.entries(x.q.lohnPruefung.ist).filter(([id, r]) => r && je.has(id) && txt(r.ts) > e.ts).length;
        const gruende = [spaeter ? `${zahlWort(spaeter, "Ist-Zeit hat", "Ist-Zeiten haben")} sich danach geändert` : "", e.kanal !== "buero" && L.zu && L.am > e.ts ? "danach wurde der Monat geschlossen" : "", e.ohneFreigabe > 0 ? `${zahlWort(e.ohneFreigabe, "Person war", "Personen waren")} noch ohne Freigabe` : ""].filter(Boolean);
        return [{ alt: gruende.length > 0, text: `${wo}: abgelegt am ${zeitpunkt(e.ts)}${gruende.length ? `, ${gruende.join(", ")}` : ", danach keine Änderung gefunden"}`, ziel: MONAT }];
      });
      const alt = zeilen.some((z) => z.alt);
      return satz(`${L.wort}: ${alt ? "Die DATEV-Datei ist nicht mehr aktuell." : "Seit der DATEV-Datei habe ich keine Änderung gefunden."}`, zeilen.map(({ text, ziel }) => ({ text, ziel })), { ziel: MONAT, grenze });
    },
  },
  "lohn-f11": {
    titel: "Stundennachweise der Personen", quelle: "Abgelegte Lohn-Dateien und Wochenplan", ansicht: "lohnmonat", braucht: ["plan", "stammdaten", ...PRUEF, "lohnExporte"],
    leser(x) {
      const L = lage(x), da = x.q.lohnExporte.filter((e) => e.typ === "Nachweis" && e.monat === L.mk), alle = einmal(L.im.map((e) => e.name)).filter((n) => istPerson(x, n)).sort((a, b) => a.localeCompare(b));
      const hat = (n) => da.some((e) => gleicherName(e.mitarbeiter, n)), fehlt = alle.filter((n) => !hat(n)), viele = da.filter((e) => !txt(e.mitarbeiter));
      if (!alle.length) return x.f.person ? satz(`${x.f.person} hat im ${L.wort} keine Schicht im geladenen Plan.`, [], { ziel: MONAT }) : leer(L);
      const grenze = `Gezählt sind Nachweise, die als Datei abgelegt sind.${viele.length ? " Es gibt auch eine Sammeldatei. Wer darin steht, sehe ich nicht." : ""}`;
      return satz(x.f.person ? `${L.wort}: Für ${x.f.person} ist ${fehlt.length ? "kein" : "ein"} Stundennachweis abgelegt.` : `${L.wort}: ${fehlt.length ? `Für ${fehlt.length} von ${zahlWort(alle.length, "Person", "Personen")} ist kein eigener Stundennachweis abgelegt.` : `Für alle ${zahlWort(alle.length, "Person", "Personen")} ist ein Stundennachweis abgelegt.`}`,
        x.f.person ? [] : fehlt.map((n) => ({ text: n, ziel: MONAT })), { ziel: MONAT, grenze });
    },
  },
  "lohn-f12": {
    titel: "Offene Lohn-Klärungen", quelle: "Lohn (Klärungen)", ansicht: "lohn", braucht: ["lohnPruefung"],
    leser(x) {
      const mk = x.f.zeit.genannt ? x.f.zeit.monat : null, l = offeneFaelleImMonat(x.q.lohnPruefung.klaerungen, mk).filter((f) => istPerson(x, f.name)).sort((a, b) => txt(a.monat).localeCompare(txt(b.monat))), wo = `${mk ? `${monatWort(mk)}: ` : ""}${x.f.person ? `${x.f.person}: ` : ""}`;
      return satz(l.length ? `${wo}${zahlWort(l.length, "Lohn-Klärung ist", "Lohn-Klärungen sind")} offen.` : `${wo}Keine Lohn-Klärung ist offen.`, l.map((f) => ({ text: `${[txt(f.name) || "ohne Namen", f.nummer, monatWort(f.monat)].filter(Boolean).join(", ")}${LOHN_KLAERUNG_STATUS.includes(f.status) ? `: ${f.status}` : ""}`, ziel: LOHNZ, ...(f.status === LOHN_KLAERUNG_STATUS[0] ? ding(txt(f.id) && `klaerung:${txt(f.id)}`, txt(f.nummer) || "Klärung") : {}) })), { ziel: LOHNZ, grenze: "Worum es geht, steht nur im Modul Lohn." });
    },
  },
};
