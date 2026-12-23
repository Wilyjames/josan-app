// JOSAN · Fragen des Katalogs : ICH ALS MITARBEITER (ma-f1 … ma-f10). Seulement SES données : par son maId sous la clé ma:sicht_nur_ich_1219, sinon par la règle des écrans d'hier.
// Les calculs sont ceux de ses écrans (Heute, Stunden, Mein Urlaub, Meine Unterkunft, Meine Fahrgemeinschaft, Zur Unterschrift). Heures : des heures, jamais un montant.
import { nextShifts, allEinsaetze, weekEinsaetze, bestaetigungsStand } from "../../../../woche.js";
import { schichtModell } from "../../../../planNachricht.js";
import { treffpunktTeile } from "../../../../treffpunkt.js";
import { isoDay, dayDate } from "../../../../dates.js";
import { gleicherName } from "../../../../format.js";
import { FUNKTIONS_KATALOG, funktionsCode, funktionsLabel } from "../../../../funktionen.js";
import { ZU_ART } from "../../../../sakra-mappe.js";
import { nurIchAn, eigeneEinsaetze } from "../../../../../modules/maHeute/nurIch1219.js";
import { maKette, STAND_WORT, NICHT_BEKANNT } from "../../../../../modules/maHeute/maKette.js";
import { fgDerSchicht } from "../../../../../modules/maHeute/logic.js";
import { fuehrerscheinStatus } from "../../../../../modules/fuhrpark/logic.js";
import { maUnterkunftAm, kommendeAufenthalte } from "../../../../../modules/unterkunft/logic.js";
import { fgPlanGeaendert, planEintraegeAm } from "../../../../../modules/fahrgemeinschaft/logic.js";
import { belegteTageAusFakten, urlaubRestAnzeige } from "../../../../../modules/verwaltung/logic.js";
import { urlaubAnspruchStandardFest } from "../../../../../modules/verwaltung/urlaubSaisieFest.js";
import { urlaubMaKonto } from "../../../../../modules/verwaltung/urlaubMaAnzeige.js";
import { handbuchSuche } from "../../../handbuch.js";
import { kapitelFuer } from "../../../../tutorial/kapitel/index.js";
import { satz, zahlWort, datum, tagWort, txt, liste, einmal, plusTage, stunden, zahl, uhr, zeitraum, wochenIn, schichtenIn, rueckfrage, nichtGelesen } from "../werkzeug.js";

const HEUTE = { tab: "heute" }, PLAN = { tab: "plan" }, STUNDEN = { tab: "stunden" }, PROFIL = { tab: "profil" };
const maId = (x) => txt(x.person.maId), name = (x) => txt(x.person.name);
const ohneAkte = (x, titel, ziel) => (nurIchAn() && !maId(x) ? nichtGelesen(titel, "Dein Konto ist mit keiner Akte verbunden. Sag es der Verwaltung.", ziel) : null);
const meine = (x, l) => eigeneEinsaetze(l, maId(x)) || [];
const amTag = (x, z) => meine(x, schichtenIn(x, z).filter((e) => gleicherName(e.name, name(x)))).sort((a, b) => a.iso.localeCompare(b.iso) || txt(a.von).localeCompare(txt(b.von)));
const kommende = (x) => meine(x, nextShifts({ weeks: x.weeks }, name(x), x.jetzt)).map((e) => ({ ...e, iso: isoDay(e.start) }));
/** « Heute », « Morgen » ou la date dite : la réponse commence par le jour. */
const wann = (x, iso) => (iso === x.heute ? "Heute" : iso === plusTage(x.heute, 1) ? "Morgen" : `Am ${tagWort(iso)}`);
const alsWas = (f) => { const c = funktionsCode(f), k = FUNKTIONS_KATALOG.find((y) => y.code === c); return k ? k.name : funktionsLabel(f); };
const schicht = (e) => `${uhr(e) || "ohne Uhrzeit"}, ${txt(e.baustelle) || "ohne Baustelle"}${txt(e.funktion) ? `, ${alsWas(e.funktion)}` : ""}`;
const zielTag = (e) => ({ tab: "plan", weekTag: (e.week || {}).tag || e.weekTag, block: e.block, tag: e.tag });
const ort = (x, l) => (x.f.baustelle ? l.filter((e) => txt(e.baustelle).toLowerCase() === x.f.baustelle.toLowerCase()) : l);
/** La Schicht dont parle la question : le jour dit, sinon la prochaine. */
function dieSchicht(x) {
  const z = x.f.zeit.genannt === "tag" ? zeitraum(x.f) : null, l = ort(x, z ? amTag(x, z) : kommende(x));
  return { z, e: l[0] || null, l, geladen: !z || !!wochenIn(x, z).length };
}
const FEHLT_WOCHE = "Für diesen Tag ist noch kein Plan geladen.";

const glatt = (s) => txt(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ß/g, "ss").replace(/ı/g, "i").replace(/ł/g, "l");
const LEER = new Set(("was bedeutet bedeuten heisst heissen ist sind ein eine einen der die das den dem des und oder aus meiner meine mein meinen unterweisung fachbegriff begriff wort wie mache macht man ich kann geht das hier fur mit von zu zum zur im in auf erklare erklar mir bitte wo finde stelle melde "
  + "que veut dire signifie le la les un une mon ma mes comment faire je fais pour est ce "
  + "what does mean the my how do can to is of nasil yaparim ne demek nedir bir jak co oznacza zrobic moge cum fac ce inseamna pot sa").split(" "));
const worte = (t) => glatt(t).split(/[^a-z0-9-]+/).filter((w) => w.length > 1 && !LEER.has(w));

/** Le glossaire du Handbuch Mitarbeiter (docs/handbuch/mitarbeiter-de.html, Abschnitt 16), mot pour mot ; le banc compare. */
export const GLOSSAR_MA = Object.freeze({
  Bereitlegen: "Liste der Ausrüstung und Papiere, die vor der Abfahrt bereitzulegen sind.",
  Treffpunkt: "der vereinbarte Treffpunkt auf der Baustelle.",
  Ansprechpartner: "der Kundenkontakt auf der Baustelle: Name, Telefon, E-Mail.",
  pendeln: "aufgeschobene Antwort auf ein Schicht-Angebot.",
  "Ist-Zeiten": "die tatsächlich geleisteten Zeiten, im Gegensatz zur geplanten Uhrzeit.",
  Ausfallschicht: "nicht durchgeführte Schicht, bezahlt oder unbezahlt je nach Entscheidung.",
  "Schwarzes Brett": "Aushänge für alle, mit Lesebestätigung.",
  Schicht: "ein Tag, eine Zeitspanne, eine Baustelle, eine Funktion.",
  Baustelle: "der Einsatzort. Im Wochenplan belegt er einen « Kasten » über sieben Tage.",
  Wochenplan: "die Planungstabelle der Woche.",
  Bestätigung: "die Antwort eines Mitarbeiters auf eine Schicht: bestätigen, ablehnen oder pendeln.",
  "Leistungsnachweis (LN)": "der vom Kunden unterschriebene Nachweis. Ohne akzeptierten LN ist die Baustelle nicht abrechenbar.",
  Sakra: "der auf einer Schicht benannte Mitarbeiter, der den Leistungsnachweis liefert (Funktion 150 SA).",
  "A-Nummer": "die Auftragsnummer des Kunden. Sie verbindet Leistungsnachweise und Rechnungen mit der Baustelle.",
  Tankbeleg: "der vom Mitarbeiter hochgeladene Kraftstoff-Nachweis.",
  Datencenter: "alle Dateien der Anwendung, nach Bereich geordnet.",
  Verlauf: "das Protokoll der Entscheidungen: wer hat was getan, und wann.",
  Stammdaten: "die Referenzdaten: Funktionen, Sätze, Zuschläge, Pausen, Verbräuche.",
});
const MA_HEFTE = [["mitarbeiter-de", "Handbuch Mitarbeiter"], ["unterweisung-mitarbeiter", "Unterweisung Mitarbeiter"], ["unterweisung-sakra", "Unterweisung Sakra"]];
/** Les passages de SES manuels qui portent les mots cherchés (jamais un manuel du bureau ; le Handbuch Sakra est en français, il reste dehors). */
const imHandbuch = (t) => MA_HEFTE.flatMap(([h, wort]) => handbuchSuche(t, { max: 2, handbuch: h }).filter((y) => liste(y.woerter).some((w) => txt(w).length >= 5)).map((y) => ({ text: `${wort}, Abschnitt « ${y.titel} »`, ziel: PROFIL })));
/** Les mots d'une autre langue ou du quotidien → le chapitre du tutoriel. */
const WEGE = [
  ["ma-antraege", "urlaub|frei nehmen|krank|antrag|antrage|tank|beleg|conge|malade|vacation|leave|sick|izin|hasta|urlop|chory|concediu|bolnav|carburant|fuel"],
  ["ma-verfuegbarkeit", "verfugbar|wunschtag|disponib|availab|musait|dostepn"],
  ["ma-benachrichtigungen", "benachrichtig|push|glocke|notificat|bildirim|powiadom|notificar"],
  ["ma-einweisung-nachweis", "einweisung|leistungsnachweis|unterschreib|unterschrift|signer|signature|\\bsign\\b|imzala|podpis|semnez"],
  ["ma-material-vor-der-schicht", "fehlt material|material fehlt|material vor"],
  ["ma-material", "material|scann|qr|malzeme|zuruckgeb"],
  ["ma-stunden", "stunden|heures|hours|saat|godzin|\\bore\\b"],
  ["ma-plan", "bestatig|absag|ablehn|zusag|confirm|refus|onayla|potwierdz|\\bplan"],
  ["ma-heute", "vor ort|route|heute|einchecken|chat"],
];

export const MITARBEITER = {
  "ma-f1": {
    titel: "Meine Schicht", quelle: "Mein Wochenplan", braucht: ["plan"],
    leser(x) {
      const zu = ohneAkte(x, this.titel, PLAN); if (zu) return zu;
      const z = zeitraum(x.f, "tag"), l = ort(x, amTag(x, z)), n = kommende(x).find((e) => e.iso > z.bis), wort = z.art === "tag" ? wann(x, z.von) : `${z.wort}:`;
      if (!wochenIn(x, z).length) return nichtGelesen(this.titel, FEHLT_WOCHE, PLAN);
      const nacht = z.von === x.heute && z.art === "tag" ? amTag(x, { von: plusTage(x.heute, -1), bis: plusTage(x.heute, -1) }).find((e) => e.von && e.bis && e.bis <= e.von && x.jetzt < new Date(`${x.heute}T${e.bis}:00`)) : null;
      const danach = n ? [{ text: `Danach: ${tagWort(n.iso)}, ${schicht(n)}`, ziel: zielTag(n) }] : [];
      if (nacht) return satz(`Deine Nachtschicht läuft noch bis ${nacht.bis} Uhr: ${txt(nacht.baustelle)}.`, [...l.map((e) => ({ text: `Heute: ${schicht(e)}`, ziel: zielTag(e) })), ...danach], { ziel: PLAN });
      if (!l.length) return satz(`${wort} hast du keine Schicht im Plan${n ? `. Die nächste ist am ${tagWort(n.iso)}` : ""}.`.replace(": hast", ": Du hast").replace("Du hast du", "Du hast"), n ? [{ text: schicht(n), ziel: zielTag(n) }] : [], { ziel: PLAN });
      if (z.art === "tag" && l.length === 1) return satz(`${wort} ${z.von < x.heute ? "standest du im Plan:" : "arbeitest du"} ${schicht(l[0])}.`, [...(treffpunktTeile(l[0].tp).text ? [{ text: `Treffpunkt: ${treffpunktTeile(l[0].tp).text}`, ziel: zielTag(l[0]) }] : []), ...danach], { ziel: zielTag(l[0]) });
      return satz(z.art === "tag" ? `${wort} hast du ${l.length} Schichten.` : `${wort} Du hast ${zahlWort(l.length, "Schicht", "Schichten")}.`, l.map((e) => ({ text: `${tagWort(e.iso)}: ${schicht(e)}`, ziel: zielTag(e) })), { ziel: PLAN });
    },
  },
  "ma-f2": {
    titel: "Mein Treffpunkt", quelle: "Mein Wochenplan und meine Fahrgemeinschaft", braucht: ["plan"], gern: ["maFahrten"],
    leser(x) {
      const zu = ohneAkte(x, this.titel, PLAN); if (zu) return zu;
      const { z, e, l, geladen } = dieSchicht(x); if (!geladen) return nichtGelesen(this.titel, FEHLT_WOCHE, PLAN);
      if (!e) return satz(z ? `${wann(x, z.von)} hast du keine Schicht, also auch keinen Treffpunkt.` : "Du hast keine kommende Schicht im Plan, also auch keinen Treffpunkt.", [], { ziel: PLAN });
      const tp = treffpunktTeile(e.tp), F = x.q.maFahrten, fg = F && fgDerSchicht(F.fahrten, { maId: maId(x), name: name(x), datum: e.iso, baustelle: e.baustelle }), fp = fg && !fg.abgesagt ? treffpunktTeile(fg.fg.treffpunkt).text : "";
      const zeilen = [{ text: schicht(e), ziel: zielTag(e) }, ...(fp ? [{ text: `Abfahrt mit der Fahrgemeinschaft: ${fp}${txt(fg.fg.abfahrtZeit || fg.fg.uhrzeit) ? `, ${txt(fg.fg.abfahrtZeit || fg.fg.uhrzeit)} Uhr` : ""}`, ziel: PROFIL }] : []), ...(z ? l.slice(1).map((y) => ({ text: `${schicht(y)}: Treffpunkt ${treffpunktTeile(y.tp).text || "nicht eingetragen"}`, ziel: zielTag(y) })) : [])];
      const tag = wann(x, e.iso);
      if (!tp.text && tp.url) return satz(`${tag} steht der Treffpunkt als Karte in deiner Schicht.`, zeilen, { ziel: zielTag(e) });
      return satz(tp.text ? `${tag} ist der Treffpunkt: ${tp.text}.` : `${tag} ist für ${txt(e.baustelle) || "deine Schicht"} noch kein Treffpunkt eingetragen.`, zeilen, { ziel: zielTag(e), ...(tp.text ? {} : { grenze: "Frag im Chat deiner Schicht nach." }) });
    },
  },
  "ma-f3": {
    titel: "Was mir noch fehlt", quelle: "Mein Plan, meine Fahrt, mein Fahrzeug, meine Unterkunft, meine Dokumente", braucht: ["plan"], gern: ["maFahrten", "maFahrzeug", "maUnterkunft"],
    leser(x) {
      const zu = ohneAkte(x, this.titel, HEUTE); if (zu) return zu;
      const tag = x.f.zeit.genannt === "tag" ? x.f.zeit.tag : plusTage(x.heute, 1), z = { von: tag, bis: tag };
      if (!wochenIn(x, z).length) return nichtGelesen(this.titel, FEHLT_WOCHE, PLAN);
      const alle = amTag(x, z), e = alle[0]; if (!e) return satz(`${wann(x, tag)} hast du keine Schicht. Dafür fehlt nichts.`, [], { ziel: PLAN });
      let sm; try { sm = schichtModell(e, { week: e.week, eins: weekEinsaetze(e.week), name: name(x), sd: x.sd, wochen: x.weeks }); } catch { sm = null; }
      const F = x.q.maFahrten, V = x.q.maFahrzeug, U = x.q.maUnterkunft, fgS = F ? fgDerSchicht(F.fahrten, { maId: maId(x), name: name(x), datum: tag, baustelle: e.baustelle }) : null, uh = U ? ukAm(x, U, tag) : null;
      const zuU = x.welt.mappe && x.welt.mappe.zurUnterschrift, sig = zuU && zuU.gemessen ? liste(zuU.liste).filter((y) => y.art === ZU_ART.UNTERSCHREIBEN).length : undefined;
      const K = maKette({
        schicht: { datum: tag, von: txt(e.von), ort: txt(e.baustelle).split(" · ")[0], duFaehrst: sm && sm.fahrzeug ? !!sm.fahrzeug.du : !!e.auto, mit: sm && sm.fahrzeug ? liste(sm.fahrzeug.mit).map((m) => m.name).filter(Boolean).join(", ") : "" },
        fahrt: !F ? undefined : fgS ? { binFahrer: !!fgS.binFahrer, abgesagt: !!fgS.abgesagt, fahrer: txt((fgS.fg.fahrer || {}).name) } : null,
        fahrzeug: !V ? undefined : V.fahrzeug, fuehrerschein: V ? fuehrerscheinStatus(V.fuehrerschein, new Date(`${tag}T12:00:00`)) : undefined,
        unterkunft: !U ? undefined : uh ? { name: txt(uh.unterkunft.name), bis: uh.belegung.bis } : null,
        material: sm ? liste(sm.material).map((m) => ({ name: m.name, menge: Number(m.menge) || null })) : undefined, dokumente: { ablauf: undefined, unterschreiben: sig, aushaenge: undefined }, heute: x.heute,
      });
      const tp = treffpunktTeile(e.tp), G = K.glieder.filter((g) => g.id !== "schicht" && !(g.id === "dokumente" && g.stand === "ungemessen")), offen = G.filter((g) => ["offen", "warn", "gefahr"].includes(g.stand));
      const eigen = [!tp.text && !tp.url ? "Treffpunkt: noch nicht eingetragen" : "", !uhr(e) ? "Uhrzeit: noch nicht eingetragen" : ""].filter(Boolean), sauber = (s) => txt(s).replace(/\s*—\s*/g, ", ");
      const n = offen.length + eigen.length, un = G.filter((g) => g.stand === "ungemessen").map((g) => g.wort);
      const zeilen = [...offen.map((g) => ({ text: `${g.wort}: ${sauber(g.wert)}${STAND_WORT[g.stand] ? ` (${STAND_WORT[g.stand]})` : ""}`, ziel: g.id === "dokumente" ? HEUTE : zielTag(e) })), ...eigen.map((text) => ({ text, ziel: zielTag(e) })), ...G.filter((g) => ["ok", "info"].includes(g.stand)).map((g) => ({ text: `${g.wort}: ${sauber(g.wert)}`, ziel: g.id === "dokumente" ? HEUTE : zielTag(e) })), ...alle.slice(1).map((y) => ({ text: `Danach noch eine Schicht: ${schicht(y)}`, ziel: zielTag(y) }))];
      const grenze = [un.length ? `${un.join(", ")}: ${NICHT_BEKANNT}.` : "", "Ablaufende Nachweise und Aushänge stehen auf « Heute »."].filter(Boolean).join(" ");
      return satz(n ? `${wann(x, tag)} (${schicht(e)}) ${n === 1 ? "ist" : "sind"} noch ${zahlWort(n, "Punkt", "Punkte")} offen.` : `${wann(x, tag)} (${schicht(e)}) fehlt dir nichts, soweit eingetragen.`, zeilen, { ziel: HEUTE, grenze });
    },
  },
  "ma-f11": {
    titel: "Meine Bestätigungen", quelle: "Mein Wochenplan und meine Antworten", braucht: ["plan"],
    leser(x) {
      const l = ort(x, kommende(x)).map((e) => ({ e, st: bestaetigungsStand(e) }));
      if (!l.length) return satz("Es ist keine kommende Schicht für dich geplant.", [], { ziel: PLAN });
      if (l.every((y) => y.st === null)) return nichtGelesen("Meine Bestätigungen", "Für deine kommenden Schichten ist keine Antwort lesbar. Das heißt nicht, dass nichts offen ist.", PLAN);
      const offen = l.filter((y) => y.st === false).map((y) => y.e);
      return satz(offen.length ? `Du musst noch ${zahlWort(offen.length, "Schicht", "Schichten")} bestätigen.` : "Alle deine kommenden Schichten sind bestätigt.", offen.map((e) => ({ text: `${tagWort(e.iso)}: ${schicht(e)}`, ziel: zielTag(e) })), { ziel: PLAN });
    },
  },
  "ma-f12": {
    titel: "Meine Tankbelege", quelle: "Kraftstoff", braucht: [],
    leser: () => nichtGelesen("Meine Tankbelege", "Das liest Josan hier noch nicht. Das heißt nicht, dass kein Beleg fehlt: sieh bei deinen Tankanfragen nach.", HEUTE),
  },
  "ma-f4": {
    titel: "Zum Unterschreiben", quelle: "Meine Mappe (Zur Unterschrift)", braucht: ["plan"],
    leser(x) {
      const Z = x.welt.mappe && x.welt.mappe.zurUnterschrift; if (!Z || !Z.gemessen) return nichtGelesen(this.titel, "Deine Dokumente sind noch nicht geladen. Das heißt nicht, dass nichts wartet.", HEUTE);
      const von = (art) => liste(Z.liste).filter((d) => d.art === art), jetzt = von(ZU_ART.UNTERSCHREIBEN), wartet = von(ZU_ART.WARTET);
      const zeit = (d) => (datum(d.von) ? `, ${datum(d.von)}${datum(d.bis) && d.bis !== d.von ? ` bis ${datum(d.bis)}` : ""}` : ""), ziel = (d) => ({ tab: "heute", dokument: d.id });
      const zeilen = [...jetzt.map((d) => ({ text: `${txt(d.wort)}: ${txt(d.baustelle)}${zeit(d)}`, ziel: ziel(d) })), ...wartet.map((d) => ({ text: `${txt(d.wort)}: ${txt(d.baustelle)}${zeit(d)}, noch nicht bereit${liste(d.fehlt).length ? ` (es fehlt: ${d.fehlt.map(txt).join(", ")})` : ""}`, ziel: ziel(d) }))];
      return satz(jetzt.length ? `Du musst ${zahlWort(jetzt.length, "Dokument", "Dokumente")} unterschreiben.` : `Gerade musst du nichts unterschreiben${wartet.length ? `, ${zahlWort(wartet.length, "Dokument ist", "Dokumente sind")} noch in Arbeit` : ""}.`, zeilen, { ziel: HEUTE });
    },
  },
  "ma-f5": {
    titel: "Meine Stunden", quelle: "Meine Stunden (Netto, ohne Pausen)", braucht: ["plan", "maZeiten"],
    leser(x) {
      const zu = ohneAkte(x, this.titel, STUNDEN); if (zu) return zu;
      const z = zeitraum(x.f, "monat"); if (!wochenIn(x, z).length) return nichtGelesen(this.titel, `Für ${z.wort} ist kein Plan geladen.`, STUNDEN);
      const r = x.q.maZeiten.rechner({ weeks: x.weeks, name: name(x), maId: maId(x), jetzt: x.jetzt, von: z.von, bis: z.bis }), zeilen = [];
      zeilen.push({ text: `${zahlWort(r.schichten, "geleistete Schicht", "geleistete Schichten")}`, ziel: STUNDEN });
      if (r.wartet) zeilen.push({ text: `${stunden(r.wartet)} zählen erst nach der Prüfung`, ziel: STUNDEN });
      if (r.geplant) zeilen.push({ text: `${stunden(r.geplant)} sind noch geplant`, ziel: STUNDEN });
      if (r.ohneIst) zeilen.push({ text: `Bei ${zahlWort(r.ohneIst, "Schicht", "Schichten")} fehlt deine echte Zeit, dort zählt die geplante`, ziel: STUNDEN });
      return satz(`${z.wort}: Du hast ${stunden(r.netto)}.`, zeilen, { ziel: STUNDEN, grenze: "Netto-Stunden wie auf deinem Blatt « Stunden ». Einen Betrag nenne ich nicht." });
    },
  },
  "ma-f6": {
    titel: "Mein Urlaub", quelle: "Mein Urlaubskonto (Verwaltung)", braucht: ["plan", "maUrlaub", "maZeiten"],
    leser(x) {
      const { ma, konto: roh, antraege, buero, schulungen, feiertage } = x.q.maUrlaub, tage = (n) => `${zahl(n, Number.isInteger(n) ? 0 : 1)} ${n === 1 ? "Tag" : "Tage"}`;
      if (!ma) return nichtGelesen(this.titel, "Dein Konto ist mit keiner Akte verbunden. Sag es der Verwaltung.", STUNDEN);
      const std = urlaubAnspruchStandardFest(ma, roh.jahr), belegt = belegteTageAusFakten({ ma, antraege, buero, schulungen, feiertage, einsaetze: meine(x, allEinsaetze({ weeks: x.weeks }).filter((e) => gleicherName(e.name, name(x)))).map((e) => ({ ...e, date: dayDate(e.monday, e.tag) })), befund: x.q.maZeiten.karte });
      const { konto, yr } = urlaubMaKonto(roh, x.jetzt, { standard: std, belegt }), r = urlaubRestAnzeige(konto, x.jetzt, std, belegt);
      const kommt = Object.entries(belegt).filter(([d, k]) => k === "Urlaub" && d > x.heute && d.startsWith(String(yr))).map(([d]) => d).sort(), offen = antraege.filter((a) => a.typ === "urlaub" && ["eingereicht", "beantragt", "offen"].includes(txt(a.status)));
      const zeilen = [...(kommt.length ? [{ text: `Schon genehmigt und noch vor dir: ${tage(kommt.length)}, ab ${datum(kommt[0])}`, ziel: STUNDEN }] : []), ...offen.map((a) => ({ text: `Wartet auf Antwort: ${datum(a.von)}${a.bis && a.bis !== a.von ? ` bis ${datum(a.bis)}` : ""}`, ziel: STUNDEN }))];
      if (r.unbekannt) return satz("Dein Urlaubsanspruch ist noch nicht eingetragen, deshalb gibt es keinen Rest.", zeilen, { ziel: STUNDEN, grenze: "Frag bei der Verwaltung nach." });
      return satz(`Du hast ${yr} noch ${tage(r.wert)} Urlaub.`, zeilen, { ziel: STUNDEN });
    },
  },
  "ma-f7": {
    titel: "Meine Unterkunft", quelle: "Meine Unterkunft", braucht: ["maUnterkunft"],
    leser(x) {
      const zu = ohneAkte(x, this.titel, PROFIL); if (zu) return zu;
      const U = x.q.maUnterkunft, tag = x.f.zeit.genannt === "tag" ? x.f.zeit.tag : x.heute, passt = (h) => !x.f.baustelle || !txt(h.unterkunft.baustelle) || txt(h.unterkunft.baustelle).toLowerCase() === x.f.baustelle.toLowerCase();
      const da = ukAm(x, U, tag), kommt = kommendeAufenthalte(U, { maId: maId(x), name: nurIchAn() ? "" : name(x) }, x.jetzt).filter(passt), h = da && passt(da) ? da : null;
      const bis = (b) => `${datum(b.von)} bis ${b.bis ? datum(b.bis) : "offen"}`, zeilen = (y) => [txt(y.unterkunft.adresse) && `Adresse: ${txt(y.unterkunft.adresse)}`, `Zeitraum: ${bis(y.belegung)}`, txt(y.unterkunft.baustelle) && `Baustelle: ${txt(y.unterkunft.baustelle)}`, txt(y.unterkunft.kontakt) && `Kontakt: ${txt(y.unterkunft.kontakt)}`].filter(Boolean).map((text) => ({ text, ziel: PROFIL }));
      const danach = kommt.filter((y) => y !== h).map((y) => ({ text: `Später: ${txt(y.unterkunft.name)}, ${bis(y.belegung)}`, ziel: PROFIL }));
      if (h) return satz(`${wann(x, tag)} wohnst du in ${txt(h.unterkunft.name) || "einer Unterkunft ohne Namen"}.`, [...zeilen(h), ...danach], { ziel: PROFIL });
      const wo = x.f.baustelle ? ` für ${x.f.baustelle}` : "";
      if (kommt.length && tag === x.heute) return satz(`Heute hast du keine Unterkunft${wo}, ab ${datum(kommt[0].belegung.von)} wohnst du in ${txt(kommt[0].unterkunft.name)}.`, zeilen(kommt[0]), { ziel: PROFIL });
      return satz(`${wann(x, tag)} ist dir${wo} keine Unterkunft zugeordnet.`, danach, { ziel: PROFIL, grenze: "Fragen zur Unterkunft beantwortet die Verwaltung." });
    },
  },
  "ma-f8": {
    titel: "Meine Fahrgemeinschaft", quelle: "Meine Fahrgemeinschaft", braucht: ["maFahrten"], gern: ["plan"],
    leser(x) {
      const zu = ohneAkte(x, this.titel, PROFIL); if (zu) return zu;
      const ich = (p) => !!p && ((maId(x) && txt(p.maId) === maId(x)) || (!nurIchAn() && gleicherName(p.name, name(x)))), z = x.f.zeit.genannt ? zeitraum(x.f) : null, { fahrten, hand } = x.q.maFahrten;
      const F = ort(x, [...liste(fahrten).map((f) => ({ ...f, art: "fg" })), ...liste(hand).map((f) => ({ ...f, art: "hand" }))].filter((f) => f.datum >= x.heute && (!z || (f.datum >= z.von && f.datum <= z.bis)))).sort((a, b) => a.datum.localeCompare(b.datum) || a.art.localeCompare(b.art));
      if (!F.length) return satz(z ? `${z.art === "tag" ? wann(x, z.von) : z.wort} bist du in keiner bestätigten Fahrgemeinschaft.` : "Du bist gerade in keiner bestätigten Fahrgemeinschaft.", [], { ziel: PROFIL });
      const abgesagt = (f) => Object.values(f.absagen || {}).some((a) => a && (ich(a) || txt(a.maId) === maId(x))) || (maId(x) && Object.keys(f.absagen || {}).includes(maId(x)));
      const weg = (f) => einmal([...Object.values(f.absagen || {}), ...Object.values(f.empfangZurueckgezogen || {})].filter((a) => a && !ich(a)).map((a) => a.name));
      const mit = (f) => (f.art === "hand" ? (f.binFahrer ? "du fährst" : "du fährst mit") : abgesagt(f) ? "du hast abgesagt" : ich(f.fahrer) ? `du fährst, mit dir ${einmal(liste(f.mitfahrer).map((m) => m.name)).filter((n) => !weg(f).includes(n)).join(", ") || "noch niemand"}` : `du fährst mit ${txt((f.fahrer || {}).name) || "einem Fahrer ohne Namen"}`);
      const dazu = (f) => [txt(f.baustelle), txt(f.abfahrtZeit || f.uhrzeit) && `Abfahrt ${txt(f.abfahrtZeit || f.uhrzeit)}`, treffpunktTeile(f.treffpunkt).text && `Treffpunkt ${treffpunktTeile(f.treffpunkt).text}`, txt(f.kennzeichen)].filter(Boolean).join(", ");
      const neu = (f) => f.art === "fg" && x.weeks.length && fgPlanGeaendert(f, { eintraege: planEintraegeAm(x.weeks, f.datum), nur: { maId: maId(x), name: name(x) } }).length > 0;
      const zeile = (f) => ({ text: `${tagWort(f.datum)}: ${mit(f)}${dazu(f) ? `. ${dazu(f)}` : ""}${f.status === "Problem" ? " (Problem gemeldet)" : neu(f) ? " (Plan geändert, Fahrt wird geprüft)" : ""}${weg(f).length ? `. Abgesagt hat: ${weg(f).join(", ")}` : ""}`, ziel: PROFIL });
      return satz(`${wann(x, F[0].datum)}: ${mit(F[0]).replace(/^du/, "Du")}.`, F.map(zeile), { ziel: PROFIL, grenze: F.some((f) => f.art === "hand") ? "Wer sonst im Auto sitzt, steht bei einer von Hand eingetragenen Fahrt nicht hier. Frag die Einsatzleitung." : "" });
    },
  },
  "ma-f9": {
    titel: "Fachbegriff", quelle: "Handbuch Mitarbeiter (Glossar) und Funktionen", braucht: [],
    leser(x) {
      const w = worte(x.f.text), t = w.join(" "), PR = { ziel: PROFIL }, namen = Object.keys(GLOSSAR_MA);
      if (!w.length) return rueckfrage("Welches Wort meinst du? Zum Beispiel:", ["Sakra", "Bestätigung", "Ist-Zeiten", "Ausfallschicht", "Leistungsnachweis (LN)", "A-Nummer", "pendeln", "Tankbeleg"]);
      const fall = (k) => glatt(k).replace(/[()]/g, "").split(" "), g = namen.find((k) => glatt(k) === t) || namen.find((k) => fall(k).every((y) => w.includes(y))) || namen.filter((k) => fall(k).some((y) => w.some((v) => v === y || (y.length > 5 && v.startsWith(y))))).sort((a, b) => b.length - a.length)[0];
      const fn = FUNKTIONS_KATALOG.find((f) => [f.kuerzel, f.name, f.code].some((y) => { const s = glatt(y); return s === t || (s.length > 1 && ` ${t} `.includes(` ${s} `)); }));
      const mehr = imHandbuch(t).slice(0, 4), zeilen = [...(fn && g ? [{ text: `Funktion ${fn.code}, Kürzel ${fn.kuerzel}: ${fn.name}`, ...PR }] : []), ...mehr];
      if (g) return satz(`${g}: ${GLOSSAR_MA[g]}`, zeilen, { ...PR, grenze: "Stand des Handbuchs: August 2026." });
      if (fn) return satz(`${fn.kuerzel} heißt ${fn.name} (Funktion ${fn.code}).`, zeilen, PR);
      if (mehr.length) return satz(`Eine kurze Erklärung zu « ${t} » habe ich nicht, aber dein Handbuch schreibt dazu.`, zeilen, PR);
      return satz(`Zu « ${t} » steht nichts in deinem Handbuch.`, [], { ...PR, grenze: "Ich rate nicht. Frag deinen Sakra oder die Einsatzleitung." });
    },
  },
  "ma-f10": {
    titel: "Wie mache ich das", quelle: "Tutorial und Handbuch für Mitarbeiter", braucht: [],
    leser(x) {
      const K = kapitelFuer("mitarbeiter"), t = glatt(x.f.text), w = worte(x.f.text);
      if (!w.length) return rueckfrage("Was möchtest du machen? Das kann ich dir zeigen:", K.map((k) => k.titel));
      const weg = WEGE.find(([, m]) => new RegExp(m).test(t)), punkte = (k) => w.reduce((n, y) => n + (y.length > 3 && glatt(`${k.titel} ${k.modul} ${k.wozu}`).includes(y) ? 2 : 0) + (y.length > 4 && glatt(k.schritte.map((s) => s.satz).join(" ")).includes(y) ? 1 : 0), 0);
      const k = (weg && K.find((y) => y.id === weg[0])) || K.map((y) => ({ y, n: punkte(y) })).filter((y) => y.n > 1).sort((a, b) => b.n - a.n).map((y) => y.y)[0] || null, mehr = imHandbuch(w.join(" ")).slice(0, 2);
      if (k) { const ziel = { tab: k.sicht }; return satz(`So geht es: ${k.schritte[0] ? k.wozu : k.titel}`, [...k.schritte.map((s, i) => ({ text: `${i + 1}. ${s.satz}`, ziel })), ...liste(k.merke).map((m) => ({ text: `Merke: ${m}`, ziel }))], { ziel, grenze: `Aus dem Tutorial « ${k.titel} ».` }); }
      if (mehr.length) return satz("Dazu steht etwas in deinem Handbuch.", mehr, { ziel: PROFIL });
      return { ...rueckfrage("Dazu habe ich keine Anleitung. Das kann ich dir zeigen:", K.map((y) => y.titel)) };
    },
  },
};
/** Sa maison à cette date : d'abord par sa fiche, ensuite par son nom (la règle de l'écran). La source ne porte déjà que SES séjours. */
function ukAm(x, U, tag) { return maUnterkunftAm(U, maId(x) || name(x), tag) || (nurIchAn() ? null : maUnterkunftAm(U, name(x), tag)); }
