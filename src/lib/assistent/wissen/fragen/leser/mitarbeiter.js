// JOSAN · Fragen des Katalogs : ICH ALS MITARBEITER (ma-f1 … ma-f15). Seulement SES données : par son maId sous la clé ma:sicht_nur_ich_1219, sinon par la règle des écrans d'hier.
// Les calculs sont ceux de ses écrans (Heute, Stunden, Mein Urlaub, Meine Unterkunft, Meine Fahrgemeinschaft, Zur Unterschrift). Heures : des heures, jamais un montant.
import { nextShifts, allEinsaetze, weekEinsaetze, bestaetigungsStand } from "../../../../woche.js";
import { schichtModell, kontaktText } from "../../../../planNachricht.js";
import { treffpunktTeile as teileRoh, treffpunktOhneWort } from "../../../../treffpunkt.js";
import { isoDay, dayDate, berlinTageDiff } from "../../../../dates.js";
import { gleicherName } from "../../../../format.js";
import { psaFuer } from "../../../../psa.js";
import { FUNKTIONS_KATALOG, funktionsCode, funktionsLabel } from "../../../../funktionen.js";
import { ZU_ART } from "../../../../sakra-mappe.js";
import { nurIchAn, eigeneEinsaetze } from "../../../../../modules/maHeute/nurIch1219.js";
import { maKette, STAND_WORT, NICHT_BEKANNT } from "../../../../../modules/maHeute/maKette.js";
import { fgDerSchicht } from "../../../../../modules/maHeute/logic.js";
import { fuehrerscheinStatus } from "../../../../../modules/fuhrpark/logic.js";
import { maUnterkunftAm, kommendeAufenthalte } from "../../../../../modules/unterkunft/logic.js";
import { fgPlanGeaendert, planEintraegeAm } from "../../../../../modules/fahrgemeinschaft/logic.js";
import { wagenDerFahrt } from "../../../../../modules/fahrgemeinschaft/wagenDerFahrt1223.js";
import { belegteTageAusFakten, urlaubRestAnzeige } from "../../../../../modules/verwaltung/logic.js";
import { urlaubAnspruchStandardFest } from "../../../../../modules/verwaltung/urlaubSaisieFest.js";
import { urlaubMaKonto } from "../../../../../modules/verwaltung/urlaubMaAnzeige.js";
import { handbuchSuche } from "../../../handbuch.js";
import { kapitelFuer } from "../../../../tutorial/kapitel/index.js";
import { HEUTE_UND_MORGEN } from "../erkennen.js";
import { funktionIm } from "./einsatz.js";
import { istNachtEinsatz } from "./planung.js";
import { satz, zahlWort, datum, tagWort, monatWort, txt, liste, einmal, plusTage, stunden, zahl, uhr, zeitraum, wochenIn, schichtenIn, rueckfrage, nichtGelesen, ohnePlan, einTag } from "../werkzeug.js";

/** « Treffpunkt: Treffpunkt Bahnhof » : das Wort steht schon davor. */
const treffpunktTeile = (tp) => { const t = teileRoh(tp); return t.text ? { ...t, text: treffpunktOhneWort(t.text) } : t; };
const HEUTE = { tab: "heute" }, PLAN = { tab: "plan" }, STUNDEN = { tab: "stunden" }, PROFIL = { tab: "profil" }, TANK = { tab: "tank" }, ANTRAEGE = { tab: "chat" };
const maId = (x) => txt(x.person.maId), name = (x) => txt(x.person.name);
export const ohneAkte = (x, titel, ziel) => (nurIchAn() && !maId(x) ? { gemessen: false, recht: true, kopf: "Dein Konto ist mit keiner Akte verbunden. Sag es der Verwaltung.", zeilen: [], ziel: ziel } : null);
const meine = (x, l) => eigeneEinsaetze(l, maId(x)) || [];
export const amTag = (x, z, wie = undefined) => meine(x, schichtenIn(x, z, wie).filter((e) => gleicherName(e.name, name(x)))).sort((a, b) => a.iso.localeCompare(b.iso) || txt(a.von).localeCompare(txt(b.von)));
const kommende = (x) => meine(x, nextShifts({ weeks: x.weeks }, name(x), x.jetzt)).map((e) => ({ ...e, iso: isoDay(e.start) }));
/** L'heure du mur à Berlin, « AAAA-MM-JJTHH:MM » : elle se compare lettre à lettre, sans décalage ; ni le fuseau du téléphone ni le changement d'heure ne la dérangent. */
const wand = (d) => { const t = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(d).map((y) => [y.type, y.value])); return `${t.year}-${t.month}-${t.day}T${t.hour}:${t.minute}`; };
const beginn = (e) => `${e.iso}T${txt(e.von) || "00:00"}`;
/** La fin : le lendemain pour une nuit ; sans heure écrite, la Schicht compte jusqu'à la fin du jour. */
const ende = (e) => (!txt(e.bis) ? `${e.iso}T24:00` : txt(e.von) && e.bis <= e.von ? `${plusTage(e.iso, 1)}T${e.bis}` : `${e.iso}T${e.bis}`);
/** Ses Schichten qui ne sont pas finies : celle qui court, celle de tout à l'heure, puis les suivantes. */
export const nochNicht = (x) => { const j = wand(x.jetzt); return amTag(x, { von: plusTage(x.heute, -1), bis: "9999-12-31" }).filter((e) => ende(e) > j); };
/** « Heute », « Morgen » ou la date dite : la réponse commence par le jour. */
const wann = (x, iso) => (iso === x.heute ? "Heute" : iso === plusTage(x.heute, 1) ? "Morgen" : `Am ${tagWort(iso)}`);
const alsWas = (f) => { const c = funktionsCode(f), k = FUNKTIONS_KATALOG.find((y) => y.code === c); return k ? k.name : funktionsLabel(f); };
export const schicht = (e) => `${uhr(e) || "ohne Uhrzeit"}, ${txt(e.baustelle) || "ohne Baustelle"}${txt(e.funktion) ? `, ${alsWas(e.funktion)}` : ""}`;
export const bestaetigt = (e) => bestaetigungsStand(e);
export const zielTag = (e) => ({ tab: "plan", weekTag: (e.week || {}).tag || e.weekTag, block: e.block, tag: e.tag });
const ort = (x, l) => (x.f.baustelle ? l.filter((e) => txt(e.baustelle).toLowerCase() === x.f.baustelle.toLowerCase()) : l);
/** La Schicht dont parle la question : le jour dit, sinon la prochaine. */
function dieSchicht(x) {
  const z = x.f.zeit.genannt === "tag" ? zeitraum(x.f) : null, l = ort(x, z ? amTag(x, z) : nochNicht(x));
  return { z, e: l[0] || null, l, geladen: !z || !!wochenIn(x, z).length };
}

const glatt = (s) => txt(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ß/g, "ss").replace(/ı/g, "i").replace(/ł/g, "l");
const LEER = new Set(("was bedeutet bedeuten heisst heissen ist sind ein eine einen der die das den dem des und oder aus meiner meine mein meinen unterweisung fachbegriff begriff wort wie mache macht man ich kann geht das hier fur mit von zu zum zur im in auf erklare erklar mir bitte wo finde stelle melde "
  + "que veut dire signifie le la les un une mon ma mes comment faire je fais pour est ce "
  + "what does mean the my how do can to is of nasil yaparim ne demek nedir bir jak co oznacza zrobic moge cum fac ce inseamna pot sa").split(" "));
/** Un titre médical (Tauglichkeit, Sehtest, G25 …) garde son nom pour son Profil : Josan dit la date, pas la sorte. */
const GESUND = /tauglich|sehtest|hortest|gesund|arzt|medizin|untersuchung|impf|drogen|\bg ?\d{2}\b/;
const beide = (x) => (HEUTE_UND_MORGEN.test(glatt(x.f.text)) ? { art: "tage", von: x.heute, bis: plusTage(x.heute, 1), wort: "Heute und morgen" } : null);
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

/** « Nachtschicht », in den sechs Sprachen ; was eine Nacht ist, sagt die Regel des Büros (istNachtEinsatz). */
const NACHTWORT = /\b(nachtschicht\w*|nachtstunden?|nachts|nachte|nachtdienst|in der nacht|nuits?|night\w*|gece\w*|noc[ey]?|nocn\w*|nopti|noapte\w*)\b/;
const FUNKTIONSFRAGE = /\b(bin|mache|arbeite) ich\b.*\b(sakra|sipo|sicherungsposten|sicherungsaufsicht|sas|bup|helfer)\b/;
/** « meine nächste Schicht », « wann arbeite ich » sans jour dit : ce qui vient à partir de maintenant, aujourd'hui compris. */
const NAECHSTE = /\b(naechste|nachste|kommende|prochaine?|next|siradaki|gelecek|sonraki|nastepn[a-z]*|najblizsz[a-z]*|urmatoare[a]?|viitoare[a]?|wann|quand|when|ne zaman|kiedy|cand)\b/;
function naechsteSchicht(x, titel) {
  if (!wochenIn(x, { von: x.heute, bis: x.heute }).length) return ohnePlan(x, titel, null, PLAN);
  const j = wand(x.jetzt), alle = ort(x, nochNicht(x)), jetzt = alle.filter((e) => txt(e.von) && beginn(e) <= j), l = alle.filter((e) => !jetzt.includes(e)), n = l[0], sag = (e) => `${wann(x, e.iso).toLowerCase().replace(/^am (.)/, (_, c) => `am ${c.toUpperCase()}`)}, ${schicht(e)}`;
  const zeile = (e) => ({ text: `${tagWort(e.iso)}: ${schicht(e)}`, ziel: zielTag(e) }), tp = (e) => (treffpunktTeile(e.tp).text ? [{ text: `Treffpunkt: ${treffpunktTeile(e.tp).text}`, ziel: zielTag(e) }] : []);
  if (jetzt.length) { const e = jetzt[0]; return satz(`Deine Schicht läuft gerade, ${e.bis ? `noch bis ${ende(e).slice(0, 10) > x.heute ? "morgen " : ""}${e.bis} Uhr` : "das Ende ist nicht eingetragen"}: ${txt(e.baustelle) || "ohne Baustelle"}. ${n ? `Die nächste ist ${sag(n)}.` : "Danach steht keine Schicht im Plan."}`, l.slice(0, 3).map(zeile), { ziel: zielTag(e) }); }
  return n ? satz(`Deine nächste Schicht ist ${sag(n)}.`, [...tp(n), ...l.slice(1, 4).map(zeile)], { ziel: zielTag(n) }) : satz("In den geladenen Wochen steht keine Schicht mehr für dich.", [], { ziel: PLAN });
}

/** Ce que SA carte du plan montre, ni plus ni moins : l'équipe pour tous, l'adresse et le contact seulement où l'écran les montre (schichtModell). */
const karte = (x, e) => { try { return schichtModell(e, { week: e.week, eins: weekEinsaetze(e.week), name: name(x), sd: x.sd, wochen: x.weeks }); } catch { return null; } };

/** Les numéros que SES écrans montrent déjà : le Sakra et le contact de sa prochaine Schicht (sa carte), la Geschäftsführung (Notfall). Aucune autre personne. */
export function meineNummern(x) {
  const zu = ohneAkte(x, "Meine Nummern", PLAN); if (zu) return zu;
  const { e } = dieSchicht(x), m = e && karte(x, e), q = x.q.maNummern, chef = txt(q.chef), sakra = m && m.sakra && !m.sakra.du ? txt(q.sakraTel(m.sakra.name)) : "", ziel = e ? zielTag(e) : PLAN, ap = m && [txt(m.ap), ...liste(m.kontakte).map((k) => kontaktText(k))].filter((t) => /\d{5}/.test(t.replace(/[\s/()-]/g, "")))[0];
  const l = [...(sakra ? [{ text: `Sakra ${txt(m.sakra.name)}, ${wann(x, e.iso)}: ${sakra}`, ziel }] : []), ...(ap ? [{ text: `Ansprechpartner, ${txt(e.baustelle)}: ${ap}`, ziel }] : []), ...(chef ? [{ text: `Geschäftsführung: ${chef}`, ziel: PLAN }] : [])];
  const apName = m ? [txt(m.ap), ...liste(m.kontakte).map((k) => kontaktText(k))].filter(Boolean)[0] || "" : "";
  const leitung = /einsatzleit|disposition|\bdispo\b/i.test(txt(x.f.roh)) ? "Eine eigene Nummer der Einsatzleitung steht nicht in deiner App." : "";
  return satz(l.length ? `${leitung ? `${leitung} ` : ""}${l.length === 1 ? "Diese Nummer hast du" : `Diese ${l.length} Nummern hast du`}:` : `${leitung || apName ? `${wann(x, e.iso)}, ${txt(e.baustelle)}: Dein Ansprechpartner ist ${apName}, eine Nummer ist nicht eingetragen.` : "In deiner App steht gerade keine Nummer."}`, l, { ziel, grenze: "Du kannst auch im Chat deiner Schicht schreiben. Im Notfall zuerst 112." });
}

/** « Mit welchem Auto fahre ich? », « Wann muss ich losfahren? » : genau das im ersten Satz, für die nächste Fahrt, die noch nicht weg ist. */
function fahrtFrage(x, F, z, art, ich) {
  const jetzt = wand(x.jetzt).slice(11), ab = (f) => txt(f.abfahrtZeit || f.uhrzeit), l = F.filter((f) => z || f.datum > x.heute || !ab(f) || ab(f) > jetzt), f = l[0], { e } = dieSchicht(x);
  const V = x.q.maFahrzeug && x.q.maFahrzeug.fahrzeug, eigen = V ? `${txt(V.kennzeichen) || "ein Auto ohne Kennzeichen"}` : "", gesperrt = (w) => (w && w.kurz ? ` Es darf an diesem Tag aber nicht fahren: ${w.kurz}. Sag es der Einsatzleitung.` : "");
  if (!f) {
    const tag = z ? z.von : e ? e.iso : null; if (!e) return satz(tag ? `${wann(x, tag)} hast du keine Schicht im Plan.` : "Du hast keine kommende Schicht im Plan.", [], { ziel: PLAN });
    const m = karte(x, e), K = m && m.fahrzeug, mit = K ? einmal(liste(K.mit).map((p) => p.name)) : [], w = V ? wagenDerFahrt({ bestand: { fahrzeuge: [V] }, fahrer: { id: maId(x), name: name(x) }, datum: e.iso }) : null, wer = K && K.du ? "Du fährst selbst" : mit.length ? `Mit Auto ${mit.length === 1 ? "ist" : "sind"} ${mit.join(", ")} eingetragen` : "";
    const zeile = [{ text: `${tagWort(e.iso)}: ${schicht(e)}`, ziel: zielTag(e) }], von = txt(e.von) ? `Die Schicht beginnt um ${e.von} Uhr in ${txt(e.baustelle)}.` : "Auch der Beginn der Schicht ist noch nicht eingetragen.";
    if (art === "abfahrt") return satz(`${wann(x, e.iso)}: Eine Abfahrt ist noch nicht eingetragen. ${von}`, [...zeile, ...(wer ? [{ text: wer, ziel: zielTag(e) }] : [])], { ziel: zielTag(e) });
    return satz(eigen ? `${wann(x, e.iso)}: Dir ist das Auto ${eigen} zugeordnet.${gesperrt(w)}` : `${wann(x, e.iso)}: Für dich ist noch kein Auto eingetragen.${wer ? ` ${wer}.` : ""}`, [...zeile, ...(eigen && wer ? [{ text: wer, ziel: zielTag(e) }] : [])], { ziel: eigen ? PROFIL : zielTag(e) });
  }
  const du = f.art === "hand" ? !!f.binFahrer : ich(f.fahrer), tp = treffpunktTeile(f.treffpunkt).text, kz = txt(f.kennzeichen) || txt(f.wagen && f.wagen.kennzeichen) || (du ? eigen : ""), privat = !!(f.wagen && f.wagen.privat), wer = du ? "du fährst selbst" : txt((f.fahrer || {}).name) ? `${txt(f.fahrer.name)} fährt` : "", tag = wann(x, f.datum);
  const zeilen = l.slice(0, 5).map((y) => ({ text: `${tagWort(y.datum)}: ${ab(y) ? `Abfahrt ${ab(y)}` : "Abfahrt nicht eingetragen"}${txt(y.baustelle) ? `, ${txt(y.baustelle)}` : ""}${txt(y.kennzeichen) ? `, ${txt(y.kennzeichen)}` : ""}`, ziel: PROFIL }));
  if (art === "abfahrt") return satz(ab(f) ? `${tag} ist Abfahrt um ${ab(f)} Uhr${tp ? `, Einstieg: ${tp}` : ""}${wer ? `, ${wer}` : ""}.` : `${tag}: Die Abfahrt ist noch nicht eingetragen.${e && e.iso === f.datum && txt(e.von) ? ` Die Schicht beginnt um ${e.von} Uhr.` : ""}`, zeilen, { ziel: PROFIL });
  return satz(kz || privat ? `${tag} fährst du mit ${kz ? `dem Auto ${kz}` : "einem privaten Auto"}${wer ? `, ${wer}` : ""}.${gesperrt(f.wagen)}` : `${tag}: Das Auto ist noch nicht eingetragen.${wer ? ` ${wer.charAt(0).toUpperCase()}${wer.slice(1)}.` : ""}`, zeilen, { ziel: PROFIL });
}

export const MITARBEITER = {
  "ma-f17": {
    titel: "Mein Team", quelle: "Mein Wochenplan", braucht: ["plan"],
    leser(x) {
      const zu = ohneAkte(x, this.titel, PLAN); if (zu) return zu;
      const { z, e: e0, l: l0, geladen } = dieSchicht(x); if (!geladen) return ohnePlan(x, this.titel, z, PLAN);
      const nurNacht = !!z && NACHTWORT.test(glatt(x.f.roh || x.f.text)), l = nurNacht ? l0.filter((s) => istNachtEinsatz(s)) : l0, e = nurNacht ? l[0] : e0;   // Z0 25.12 : « mit wem bin ich heute Nachtschicht » : ohne Nachtschicht keine Namen der Tagschicht
      if (nurNacht && !e) return satz(`${wann(x, z.von)} hast du keine Nachtschicht.`, l0.map((s) => ({ text: schicht(s), ziel: zielTag(s) })), { ziel: PLAN });
      if (!e) return satz(z ? `${wann(x, z.von)} hast du keine Schicht.` : "Du hast keine kommende Schicht im Plan.", [], { ziel: PLAN });
      const je = (z ? l : [e]).map((s) => ({ s, m: karte(x, s) })); if (je.some((g) => !g.m)) return nichtGelesen(this.titel, "Dein Team konnte gerade nicht gelesen werden.", PLAN);
      const T = je.map(({ s, m }) => ({ s, team: liste(m.team).filter((p) => txt(p.name) && !gleicherName(p.name, name(x))) })), alle = einmal(T.flatMap((g) => g.team.map((p) => p.name)));
      return satz(alle.length ? `${wann(x, e.iso)} arbeitest du mit ${alle.join(", ")}.` : `${wann(x, e.iso)} bist du allein eingeplant.`, T.flatMap(({ s, team }) => [{ text: schicht(s), ziel: zielTag(s) }, ...team.filter((p) => txt(p.funktion)).map((p) => ({ text: `${p.name}: ${alsWas(p.funktion)}`, ziel: zielTag(s) }))]), { ziel: zielTag(e) });
    },
  },
  "ma-f29": {   // « Welche PSA brauche ich? » (MA-3, 24.12.) : dieselbe Liste wie auf der Karte der Schicht (psaFuer), nie eine eigene
    titel: "Meine PSA zur Schicht", quelle: "Mein Wochenplan und die PSA-Liste deiner Funktion", braucht: ["plan", "maPsaSoll"],
    leser(x) {
      const zu = ohneAkte(x, this.titel, PLAN); if (zu) return zu;
      const { z, e, geladen } = dieSchicht(x); if (!geladen) return ohnePlan(x, this.titel, z, PLAN);
      if (!e) return satz(z ? `${wann(x, z.von)} hast du keine Schicht.` : "Du hast keine kommende Schicht im Plan.", [], { ziel: PLAN });
      const l = psaFuer(x.q.maPsaSoll, e.funktion, e.zweitfunktion), ziel = zielTag(e);
      return satz(`${wann(x, e.iso)} brauchst du ${zahlWort(l.length, "Sache", "Sachen")} (${schicht(e)}).`, l.map((text) => ({ text, ziel })), { ziel, max: 30 });
    },
  },
  "ma-f18": {
    titel: "Mein Auto", quelle: "Mein Fahrzeug (Fuhrpark) und mein Wochenplan", braucht: ["plan", "maFahrzeug"],
    leser(x) {
      const zu = ohneAkte(x, this.titel, PROFIL); if (zu) return zu;
      const f = x.q.maFahrzeug.fahrzeug, { e } = dieSchicht(x), m = e && karte(x, e), F = m && m.fahrzeug, mit = F ? einmal(liste(F.mit).map((p) => p.name)) : [];
      const fahrt = F ? [{ text: `${wann(x, e.iso)}: ${F.du ? "Du fährst" : mit.length ? `Du fährst mit ${mit.join(", ")}` : "kein Auto im Plan"}`, ziel: zielTag(e) }] : [];
      return satz(f ? `Du hast das Auto ${txt(f.kennzeichen) || "ohne Kennzeichen"}.` : "Dir ist gerade kein Auto zugeordnet.", [...(f && Number.isFinite(f.km) ? [{ text: `Kilometerstand: ${zahl(f.km)} km, aus deinem letzten Übergabe-Protokoll`, ziel: PROFIL }] : /kilometer|\bkm\b/i.test(txt(x.f.roh)) && f ? [{ text: "Kilometerstand: steht nicht in deinem letzten Übergabe-Protokoll", ziel: PROFIL }] : []), ...(f && datum(f.tuevBis) ? [{ text: `TÜV bis ${datum(f.tuevBis)}`, ziel: PROFIL }] : []), ...fahrt], { ziel: PROFIL });
    },
  },
  "ma-f19": {   // le premier jour sans Schicht à lui, dans les semaines chargées ; une nuit qui finit le matin occupe aussi ce matin
    titel: "Mein nächster freier Tag", quelle: "Mein Wochenplan", braucht: ["plan"],
    leser(x) {
      const zu = ohneAkte(x, this.titel, PLAN); if (zu) return zu;
      if (!wochenIn(x, { von: x.heute, bis: x.heute }).length) return ohnePlan(x, this.titel, null, PLAN);
      const l = amTag(x, { von: plusTage(x.heute, -1), bis: "9999-12-31" }), belegt = new Set(l.map((e) => e.iso)), frei = [];
      for (let i = 0; i < 60 && frei.length < 5; i += 1) { const t = plusTage(x.heute, i); if (!wochenIn(x, { von: t, bis: t }).length) break; if (!belegt.has(t)) frei.push(t); }
      if (!frei.length) return satz("In den geladenen Wochen hast du an jedem Tag eine Schicht.", [], { ziel: PLAN });
      const nacht = l.find((e) => e.iso === plusTage(frei[0], -1) && e.von && e.bis && e.bis <= e.von), n = l.find((e) => e.iso > frei[0]);
      return satz(`${wann(x, frei[0]).replace(/^Am /, "Dein nächster freier Tag ist ").replace(/^(Heute|Morgen)$/, "$1 hast du frei")}.`, [...(nacht ? [{ text: `Davor geht deine Nachtschicht noch bis ${nacht.bis} Uhr`, ziel: zielTag(nacht) }] : []), ...frei.slice(1).map((t) => ({ text: `Auch frei: ${tagWort(t)}`, ziel: PLAN })), ...(n ? [{ text: `Danach die nächste Schicht: ${tagWort(n.iso)}, ${schicht(n)}`, ziel: zielTag(n) }] : [])], { ziel: PLAN, grenze: "Frei heißt hier: keine Schicht im Plan." });
    },
  },
  "ma-f20": {
    titel: "Meine Baustelle", quelle: "Mein Wochenplan", braucht: ["plan"],
    leser(x) {
      const zu = ohneAkte(x, this.titel, PLAN); if (zu) return zu;
      const { z, e, geladen } = dieSchicht(x); if (!geladen) return ohnePlan(x, this.titel, z, PLAN);
      if (!e) return satz(z ? `${wann(x, z.von)} hast du keine Schicht.` : "Du hast keine kommende Schicht im Plan.", [], { ziel: PLAN });
      const m = karte(x, e); if (!m) return nichtGelesen(this.titel, "Deine Schicht konnte gerade nicht gelesen werden.", PLAN);
      const tp = treffpunktTeile(e.tp).text, ziel = zielTag(e), K = liste(m.kontakte).map((k) => kontaktText(k)).filter(Boolean), kein = "In deinem Plan steht kein Ansprechpartner.";
      const wer = [txt(m.ap), ...K].filter(Boolean), ort = txt(m.addr);
      if (/ansprechpartner|wen rufe/i.test(x.f.text) && !/wo ist/i.test(x.f.text)) return satz(wer.length ? `${wann(x, e.iso)}, ${txt(e.baustelle)}: Dein Ansprechpartner ist ${wer[0]}.` : `${wann(x, e.iso)}, ${txt(e.baustelle)}: ${kein}`, [...wer.slice(1).map((text) => ({ text, ziel })), ...(m.sakra ? [{ text: m.sakra.du ? "Sakra auf dieser Schicht bist du" : `Sakra auf dieser Schicht: ${txt(m.sakra.name)}`, ziel }] : [])], { ziel, ...(wer.length ? {} : { grenze: "Frag im Chat deiner Schicht nach." }) });
      return satz(`${wann(x, e.iso)} ist deine Baustelle ${txt(e.baustelle)}${ort ? `, ${ort}` : ""}.`, [...(ort ? [] : [{ text: "Adresse: steht nicht in deinem Plan", ziel }]), ...(tp ? [{ text: `Treffpunkt: ${tp}`, ziel }] : []), { text: wer.length ? `Ansprechpartner: ${wer.join(", ")}` : kein, ziel }], { ziel });
    },
  },
  "ma-f1": {
    titel: "Meine Schicht", quelle: "Mein Wochenplan", braucht: ["plan"],
    leser(x) {
      const zu = ohneAkte(x, this.titel, PLAN); if (zu) return zu;
      if (!x.f.zeit.genannt && NAECHSTE.test(glatt(x.f.text)) && !NACHTWORT.test(glatt(x.f.roh || x.f.text))) return naechsteSchicht(x, this.titel);
      const frage = glatt(x.f.roh || x.f.text), nurNacht = NACHTWORT.test(frage), noch = /\bnoch\b/.test(frage) && !/\bnoch (nicht|kein)/.test(frage), offen = noch ? nochNicht(x) : null;
      const z = beide(x) || zeitraum(x.f, nurNacht ? "woche" : "tag"), l = ort(x, offen && z.art !== "tag" ? offen.filter((e) => e.iso >= z.von && e.iso <= z.bis) : amTag(x, z)).filter((e) => !nurNacht || istNachtEinsatz(e)), n = nochNicht(x).find((e) => e.iso > z.bis && (!nurNacht || istNachtEinsatz(e))), wort = z.art === "tag" ? wann(x, z.von) : `${z.wort}:`;
      if (!wochenIn(x, z).length) return ohnePlan(x, this.titel, z, PLAN);
      if (nurNacht) return satz(l.length ? `${z.art === "tag" ? tagWort(z.von) : z.wort}: Du hast ${zahlWort(l.length, "Nachtschicht", "Nachtschichten")}${offen && z.art !== "tag" ? " vor dir" : ""}.` : `${z.art === "tag" ? tagWort(z.von) : z.wort}: Du hast keine Nachtschicht${offen && z.art !== "tag" ? " mehr" : ""} im Plan.`, [...l.map((e) => ({ text: `${tagWort(e.iso)}: ${schicht(e)}`, ziel: zielTag(e) })), ...(!l.length && n ? [{ text: `Die nächste Nachtschicht: ${tagWort(n.iso)}, ${schicht(n)}`, ziel: zielTag(n) }] : [])], { ziel: PLAN, max: 31, grenze: "Nachtschicht heißt hier: mehr als zwei Stunden zwischen 23 und 6 Uhr." });
      const alsWort = (FUNKTIONSFRAGE.exec(frage) || [])[2], gemeint = alsWort && funktionIm(alsWort);
      if (gemeint && z.art === "tag" && l.length) { const ja = l.filter((e) => [e.funktion, e.zweitfunktion].some((f) => txt(f) && funktionsCode(f) === gemeint)); return satz(ja.length ? `Ja, ${`${wort.charAt(0).toLowerCase()}${wort.slice(1)}`} bist du ${alsWas(gemeint)}: ${txt(ja[0].baustelle)}, ${uhr(ja[0]) || "ohne Uhrzeit"}.` : `Nein, ${wort.toLowerCase()} bist du ${einmal(l.map((e) => (txt(e.funktion) ? alsWas(e.funktion) : "ohne Funktion eingeplant"))).join(" und ")}.`, l.map((e) => ({ text: schicht(e), ziel: zielTag(e) })), { ziel: zielTag(l[0]) }); }
      const nacht = z.von === x.heute && z.art === "tag" ? amTag(x, { von: plusTage(x.heute, -1), bis: plusTage(x.heute, -1) }).find((e) => e.von && e.bis && e.bis <= e.von && ende(e) > wand(x.jetzt)) : null;
      const danach = n ? [{ text: `Danach: ${tagWort(n.iso)}, ${schicht(n)}`, ziel: zielTag(n) }] : [];
      if (nacht) return satz(`Deine Nachtschicht läuft noch bis ${nacht.bis} Uhr: ${txt(nacht.baustelle)}.`, [...l.map((e) => ({ text: `Heute: ${schicht(e)}`, ziel: zielTag(e) })), ...danach], { ziel: PLAN });
      if (!l.length) return satz(`${wort} hast du keine Schicht im Plan${n ? `. Die nächste ist am ${tagWort(n.iso)}` : ""}.`.replace(": hast", ": Du hast").replace("Du hast du", "Du hast"), n ? [{ text: schicht(n), ziel: zielTag(n) }] : [], { ziel: PLAN });
      if (z.art === "tag" && l.length === 1) return satz(`${wort} ${z.von < x.heute ? "standest du im Plan:" : "arbeitest du"} ${schicht(l[0])}.`, [...(treffpunktTeile(l[0].tp).text ? [{ text: `Treffpunkt: ${treffpunktTeile(l[0].tp).text}`, ziel: zielTag(l[0]) }] : []), ...danach], { ziel: zielTag(l[0]) });
      if (z.art !== "tag" && !offen && /\bfrei\b/.test(frage)) {   // 26.12 (ZWILLING-SMART-4) : « Wann habe ich nächste Woche frei? » : die freien Tage, nicht die Schichten ; der Morgen nach einer Nacht ist nicht frei
        const belegt = new Set(amTag(x, { von: plusTage(z.von, -1), bis: z.bis }).flatMap((e) => (e.von && e.bis && e.bis <= e.von ? [e.iso, plusTage(e.iso, 1)] : [e.iso]))), frei = [];
        for (let t = z.von < x.heute ? x.heute : z.von; t <= z.bis && frei.length < 31; t = plusTage(t, 1)) { if (!wochenIn(x, { von: t, bis: t }).length) break; if (!belegt.has(t)) frei.push(t); }
        return satz(frei.length ? `${wort} Frei hast du an ${zahlWort(frei.length, "Tag", "Tagen")}.` : `${wort} Du hast an jedem Tag eine Schicht.`, frei.map((t) => ({ text: `Frei: ${tagWort(t)}`, ziel: PLAN })), { ziel: PLAN, max: 31, grenze: "Frei heißt hier: keine Schicht im Plan." });
      }
      return satz(z.art === "tag" ? `${wort} hast du ${l.length} Schichten.` : `${wort} Du hast ${offen ? "noch " : ""}${zahlWort(l.length, "Schicht", "Schichten")}.`, l.map((e) => ({ text: `${tagWort(e.iso)}: ${schicht(e)}`, ziel: zielTag(e) })), { ziel: PLAN });
    },
  },
  "ma-f2": {
    titel: "Mein Treffpunkt", quelle: "Mein Wochenplan und meine Fahrgemeinschaft", braucht: ["plan"], gern: ["maFahrten"],
    leser(x) {
      const zu = ohneAkte(x, this.titel, PLAN); if (zu) return zu;
      const { z, e, l, geladen } = dieSchicht(x); if (!geladen) return ohnePlan(x, this.titel, z, PLAN);
      if (!e) return satz(z ? `${wann(x, z.von)} hast du keine Schicht, also auch keinen Treffpunkt.` : "Du hast keine kommende Schicht im Plan, also auch keinen Treffpunkt.", [], { ziel: PLAN });
      const tp = treffpunktTeile(e.tp), F = x.q.maFahrten, fg = F && fgDerSchicht(F.fahrten, { maId: maId(x), name: name(x), datum: e.iso, baustelle: e.baustelle }), fp = fg && !fg.abgesagt ? treffpunktTeile(fg.fg.treffpunkt).text : "";
      const zeilen = [{ text: schicht(e), ziel: zielTag(e) }, ...(fp ? [{ text: `Einstieg in die Fahrgemeinschaft: ${fp}${txt(fg.fg.abfahrtZeit || fg.fg.uhrzeit) ? `, ${txt(fg.fg.abfahrtZeit || fg.fg.uhrzeit)} Uhr` : ""}`, ziel: PROFIL }] : []), ...(z ? l.slice(1).map((y) => ({ text: `${schicht(y)}: Treffpunkt ${treffpunktTeile(y.tp).text || "nicht eingetragen"}`, ziel: zielTag(y) })) : [])];
      const tag = wann(x, e.iso);
      if (!tp.text && tp.url) return satz(`${tag} steht der Treffpunkt als Karte in deiner Schicht.`, zeilen, { ziel: zielTag(e) });
      return satz(tp.text ? `${tag} ist der Treffpunkt auf der Baustelle: ${tp.text}.` : `${tag} ist für ${txt(e.baustelle) || "deine Schicht"} noch kein Treffpunkt eingetragen.`, zeilen, { ziel: zielTag(e), ...(tp.text ? {} : { grenze: "Frag im Chat deiner Schicht nach." }) });
    },
  },
  "ma-f3": {
    titel: "Was mir noch fehlt", quelle: "Mein Plan, meine Fahrt, mein Fahrzeug, meine Unterkunft, meine Dokumente", braucht: ["plan"], gern: ["maFahrten", "maFahrzeug", "maUnterkunft"],
    leser(x) {
      const zu = ohneAkte(x, this.titel, HEUTE); if (zu) return zu;
      const tag = einTag(x) || plusTage(x.heute, 1), z = { von: tag, bis: tag };
      if (!wochenIn(x, z).length) return ohnePlan(x, this.titel, z, PLAN);
      const alle = amTag(x, z), e = alle[0]; if (!e) return satz(`${wann(x, tag)} hast du keine Schicht. Dafür fehlt nichts.`, [], { ziel: PLAN });
      let sm; try { sm = schichtModell(e, { week: e.week, eins: weekEinsaetze(e.week), name: name(x), sd: x.sd, wochen: x.weeks }); } catch { sm = null; }
      const F = x.q.maFahrten, V = x.q.maFahrzeug, U = x.q.maUnterkunft, fgS = F ? fgDerSchicht(F.fahrten, { maId: maId(x), name: name(x), datum: tag, baustelle: e.baustelle }) : null, uh = U ? ukAm(x, U, tag) : null;
      const zuU = x.welt.mappe && x.welt.mappe.zurUnterschrift, sig = zuU && zuU.gemessen ? liste(zuU.liste).filter((y) => y.art === ZU_ART.UNTERSCHREIBEN).length : undefined;
      const faehrt = sm && sm.fahrzeug ? !!sm.fahrzeug.du : !!e.auto;
      const K = maKette({
        wagen: fgS ? fgS.fg.wagen : faehrt && V && V.fahrzeug ? wagenDerFahrt({ bestand: { fahrzeuge: [V.fahrzeug] }, fahrer: { id: maId(x), name: name(x) }, datum: tag }) : null,
        schicht: { datum: tag, von: txt(e.von), ort: txt(e.baustelle).split(" · ")[0], duFaehrst: faehrt, mit: sm && sm.fahrzeug ? liste(sm.fahrzeug.mit).map((m) => m.name).filter(Boolean).join(", ") : "" },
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
    titel: "Meine Tankbelege", quelle: "Meine Tankanfragen", braucht: ["maBelege"],
    leser(x) {
      const l = liste(x.q.maBelege), tag = (a) => (datum(a.datum) ? `${tagWort(a.datum)}: ` : a.datum ? `${a.datum}: ` : ""), was = (a) => `${tag(a)}${a.ort || (a.besonderheit ? "Besonderheit" : "Schicht ohne Baustelle")}`;
      const fehlt = l.filter((a) => a.fehlt), kann = l.filter((a) => a.moeglich && !a.fehlt), zeilen = [...fehlt.map((a) => ({ text: `${was(a)}, Beleg fehlt`, ziel: TANK })), ...kann.map((a) => ({ text: `${was(a)}, du kannst den Beleg schon schicken`, ziel: TANK }))];
      if (!l.length) return satz("Du hast keine Tankanfrage, also fehlt auch kein Beleg.", [], { ziel: TANK });
      return satz(fehlt.length ? `Von dir ${fehlt.length === 1 ? "fehlt" : "fehlen"} noch ${zahlWort(fehlt.length, "Tankbeleg", "Tankbelege")}.` : "Von dir fehlt kein Tankbeleg.", zeilen, { ziel: TANK, ...(fehlt.length ? { grenze: "Beim Tanken öffnest du die Anfrage und schickst ein Foto vom Beleg." } : {}) });
    },
  },
  "ma-f13": {
    titel: "Meine Lohnabrechnungen", quelle: "Meine Lohnabrechnungen (Profil)", braucht: ["maAbrechnungen"],
    leser(x) {
      const l = [...liste(x.q.maAbrechnungen)].sort((a, b) => txt(b.monat).localeCompare(txt(a.monat))), wort = (m) => (/^\d{4}-\d{2}/.test(txt(m)) ? monatWort(txt(m).slice(0, 7)) : txt(m) || "ohne Monat");
      const geld = /\b(geld|verdien\w*|zahltag|gehalt)\b|\blohn\b/.test(glatt(x.f.roh || x.f.text)) ? " Wann das Geld kommt und wie viel es ist, steht nicht in deiner App. Das sagt dir die Lohnbuchhaltung." : "";
      const zeile = (a) => ({ text: `${wort(a.monat)}${datum(a.ts) ? `, bereitgestellt am ${datum(a.ts)}` : ""}${a.datei ? "" : ", Datei nicht mehr vorhanden"}`, ziel: PROFIL }), opt = { ziel: PROFIL, grenze: geld ? `Der Betrag steht in der Datei.${geld}` : "Den Betrag kann ich nicht lesen. Er steht in der Datei." };
      if (!l.length) return satz("Deine Lohnabrechnung ist noch nicht da.", [], { ziel: PROFIL, grenze: `Sobald sie da ist, steht sie in deinem Profil. Fragen dazu beantwortet die Lohnbuchhaltung.${geld}` });
      const m = x.f.zeit.genannt === "monat" ? x.f.zeit.monat : null; if (!m) return satz(`Deine neueste Lohnabrechnung ist ${wort(l[0].monat)}.`, l.map(zeile), opt);
      const da = l.filter((a) => txt(a.monat).slice(0, 7) === m);
      return satz(da.length ? `Ja, deine Lohnabrechnung ${wort(m)} ist da.` : `Nein, deine Lohnabrechnung ${wort(m)} ist noch nicht da.`, (da.length ? da : l).map(zeile), opt);
    },
  },
  "ma-f14": {
    titel: "Meine Nachweise", quelle: "Meine Nachweise (Profil)", braucht: ["maNachweise"],
    leser(x) {
      const { liste: roh, fuehrerschein: fs } = x.q.maNachweise, hatFs = roh.some((n) => /fuhrerschein/.test(glatt(n.name)));
      const wort = (n) => (GESUND.test(glatt(n.name)) ? "Ein Nachweis (der Name steht in deinem Profil)" : n.name || "Nachweis ohne Namen");
      const alle = [...roh, ...(fs && fs.nummer && !hatFs ? [{ name: "Führerschein", ablauf: fs.gueltigBis, pruefung: null }] : [])].map((n) => ({ ...n, tage: /^\d{4}-\d{2}-\d{2}$/.test(n.ablauf) ? berlinTageDiff(x.heute, n.ablauf) : null })).sort((a, b) => txt(a.ablauf || "9999").localeCompare(txt(b.ablauf || "9999")));
      const stand = (n) => (n.tage === null ? "ohne Ablaufdatum" : n.tage < 0 ? `abgelaufen am ${datum(n.ablauf)}` : n.tage === 0 ? "läuft heute ab" : `gültig bis ${datum(n.ablauf)}${n.tage <= 30 ? `, noch ${zahlWort(n.tage, "Tag", "Tage")}` : ""}`);
      const zeile = (n) => ({ text: `${wort(n)}: ${stand(n)}${n.pruefung === "ungueltig" ? ", von der Verwaltung als ungültig geprüft" : n.pruefung === "unklar" ? ", bei der Verwaltung noch unklar" : ""}`, ziel: PROFIL });
      const grenze = fs === undefined ? "Dein Führerschein im Fuhrpark: nicht gelesen." : "", t = glatt(x.f.text), genannt = alle.filter((n) => glatt(n.name).length > 3 && t.includes(glatt(n.name).split(/[ (]/)[0]) && glatt(n.name).split(/[ (]/)[0].length > 3 && !/^nachweis/.test(glatt(n.name)));
      if (/fuhrerschein|permis|driving licen|ehliyet|prawo jazdy|prawa jazdy|permis/.test(t) && !alle.some((n) => /fuhrerschein/.test(glatt(n.name)))) return fs === undefined ? nichtGelesen("Mein Führerschein", "Das heißt nicht, dass er fehlt.", PROFIL) : satz("Für dich ist kein Führerschein hinterlegt.", [], { ziel: PROFIL });
      const einer = genannt.length === 1 ? genannt[0] : /fuhrerschein|permis|driving licen|ehliyet|jazdy/.test(t) ? alle.find((n) => /fuhrerschein/.test(glatt(n.name))) : null;
      if (einer) return satz(`${wort(einer)}: ${stand(einer)}.`, alle.filter((n) => n !== einer && n.tage !== null && n.tage <= 30).map(zeile), { ziel: PROFIL });
      const sucht = (/\b(g ?\d{2}|sipo|sakra|sas|bup|ersthelfer)\b/.exec(t.replace(/^\u21e2\S+ /, "")) || [])[1];   // MA-3 25.12 : « Läuft meine G25 ab? » nannte andere Nachweise, als wäre alles gut
      if (sucht && liste(roh)) { const k = sucht.replace(" ", ""), da = alle.filter((n) => glatt(n.name).replace(/\bg (?=\d)/g, "g").includes(k)), W = k.toUpperCase().replace("SIPO", "SiPo").replace("SAKRA", "Sakra").replace("ERSTHELFER", "Ersthelfer"); return da.length ? satz(`Dein Nachweis ${W}: ${stand(da[0])}.`, da.slice(1).map((n) => ({ text: stand(n), ziel: PROFIL })), { ziel: PROFIL }) : satz(`Ein Nachweis ${W} steht nicht in deinem Profil. Bis wann er gilt, sagt dir die Verwaltung.`, alle.map(zeile), { ziel: PROFIL }); }
      if (!alle.length) return fs === undefined ? nichtGelesen("Mein Führerschein", "Andere Nachweise stehen nicht in deinem Profil.", PROFIL) : satz("In deinem Profil ist kein Nachweis hinterlegt.", [], { ziel: PROFIL });
      const weg = alle.filter((n) => n.tage !== null && n.tage < 0), bald = alle.filter((n) => n.tage !== null && n.tage >= 0 && n.tage <= 30), naechster = alle.find((n) => n.tage !== null && n.tage > 30), satzWeg = `${zahlWort(weg.length, "Nachweis ist", "Nachweise sind")} abgelaufen`;
      const kopf = weg.length && bald.length ? `${satzWeg}, ${bald.length} ${bald.length === 1 ? "läuft" : "laufen"} in den nächsten 30 Tagen ab.` : weg.length ? `${satzWeg}.` : bald.length ? `${zahlWort(bald.length, "Nachweis läuft", "Nachweise laufen")} in den nächsten 30 Tagen ab.` : `In den nächsten 30 Tagen läuft kein Nachweis ab.${naechster ? ` Der nächste am ${datum(naechster.ablauf)}.` : ""}`;
      return satz(kopf, alle.map(zeile), { ziel: PROFIL, grenze });
    },
  },
  "ma-f15": {
    titel: "Krank melden", quelle: "Anträge & Belege", braucht: [],
    leser: () => satz("So meldest du dich krank: im Bereich Team auf « Anträge & Belege », dann « Krankmeldung ».", ["1. Trag den ersten Tag ein, und den letzten, wenn du ihn schon weißt.", "2. Häng ein Foto der Bescheinigung an, wenn du sie schon hast.", "3. Schick die Krankmeldung selbst ab. Die Antwort kommt im Chat."].map((text) => ({ text, ziel: ANTRAEGE })), { ziel: ANTRAEGE, grenze: "Wily schickt nichts für dich ab. Den Grund musst du mir nicht sagen." }),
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
      const z = zeitraum(x.f, "monat"); if (!wochenIn(x, z).length) return ohnePlan(x, this.titel, z, STUNDEN);
      const r = x.q.maZeiten.rechner({ weeks: x.weeks, name: name(x), maId: maId(x), jetzt: x.jetzt, von: z.von, bis: z.bis }), zeilen = [];
      zeilen.push({ text: `${zahlWort(r.schichten, "geleistete Schicht", "geleistete Schichten")}`, ziel: STUNDEN });
      if (r.wartet) zeilen.push({ text: `${stunden(r.wartet)} zählen erst nach der Prüfung`, ziel: STUNDEN });
      if (r.geplant) zeilen.push({ text: `${stunden(r.geplant)} sind noch geplant`, ziel: STUNDEN });
      if (r.ohneIst) zeilen.push({ text: `Bei ${zahlWort(r.ohneIst, "Schicht", "Schichten")} fehlt deine echte Zeit, dort zählt die geplante`, ziel: STUNDEN });
      if (/uberstunden|plusstunden|minusstunden|stundenkonto|zeitkonto|heures supp|overtime|fazla mesai|nadgodzin|ore suplimentare/.test(glatt(`${x.f.roh || ""} ${x.f.text || ""}`))) return satz(`Deine Überstunden rechne ich nicht selbst aus: Der Stand steht auf deinem Blatt « Stunden » bei « Stundenkonto ». ${z.wort}: Du hast ${stunden(r.netto)} geleistet.`, zeilen, { ziel: STUNDEN });
      return satz(`${z.wort}: Du hast ${stunden(r.netto)}.`, zeilen, { ziel: STUNDEN, grenze: "Netto-Stunden wie auf deinem Blatt « Stunden ». Einen Betrag nenne ich nicht." });
    },
  },
  "ma-f6": {
    titel: "Mein Urlaub", quelle: "Mein Urlaubskonto (Verwaltung)", braucht: ["plan", "maUrlaub", "maZeiten"],
    leser(x) {
      const { ma, konto: roh, antraege, buero, schulungen, feiertage } = x.q.maUrlaub, tage = (n) => `${zahl(n, Number.isInteger(n) ? 0 : 1)} ${n === 1 ? "Tag" : "Tage"}`;
      if (!ma) return { gemessen: false, recht: true, kopf: "Dein Konto ist mit keiner Akte verbunden. Sag es der Verwaltung.", zeilen: [], ziel: STUNDEN };
      const stdKonto = urlaubAnspruchStandardFest(ma, roh.jahr), belegt = belegteTageAusFakten({ ma, konto: roh, antraege, buero, schulungen, feiertage, einsaetze: meine(x, allEinsaetze({ weeks: x.weeks }).filter((e) => gleicherName(e.name, name(x)))).map((e) => ({ ...e, date: dayDate(e.monday, e.tag) })), befund: x.q.maZeiten.karte });
      const { konto, yr, std } = urlaubMaKonto(roh, x.jetzt, { standard: stdKonto, belegt, ma }), r = urlaubRestAnzeige(konto, x.jetzt, std, belegt);
      const kommt = Object.entries(belegt).filter(([d, k]) => k === "Urlaub" && d > x.heute && d.startsWith(String(yr))).map(([d]) => d).sort(), offen = antraege.filter((a) => a.typ === "urlaub" && ["eingereicht", "beantragt", "offen"].includes(txt(a.status)));
      const zeilen = [...(kommt.length ? [{ text: `Schon genehmigt und noch vor dir: ${tage(kommt.length)}, ab ${datum(kommt[0])}`, ziel: STUNDEN }] : []), ...offen.map((a) => ({ text: `Wartet auf Antwort: ${datum(a.von)}${a.bis && a.bis !== a.von ? ` bis ${datum(a.bis)}` : ""}`, ziel: STUNDEN }))];
      if (/\bnachste[rn]? urlaub\b/.test(glatt(x.f.roh || x.f.text))) {   // MA-3 25.12 (Z0) : « Wann ist mein nächster Urlaub? », auch wenn er erst im neuen Jahr liegt
        const sp = (a) => `${datum(a.von)}${a.bis && a.bis !== a.von ? ` bis ${datum(a.bis)}` : ""}`, ok = antraege.filter((a) => a.typ === "urlaub" && txt(a.status) === "genehmigt" && datum(a.von) && txt(a.bis || a.von).slice(0, 10) >= x.heute).sort((a, b) => txt(a.von).localeCompare(txt(b.von))), T = Object.entries(belegt).filter(([d, k]) => k === "Urlaub" && d >= x.heute).map(([d]) => d).sort();
        const wartet = offen.map((a) => ({ text: `Wartet auf Antwort: ${sp(a)}`, ziel: STUNDEN })), da = ok[0] && (!T[0] || txt(ok[0].von).slice(0, 10) <= T[0]) ? sp(ok[0]) : T[0] ? `ab ${datum(T[0])}` : "";
        return satz(da ? `Dein nächster Urlaub: ${da}.` : `Vor dir liegt kein genehmigter Urlaub.`, [...ok.slice(1).map((a) => ({ text: `Danach: ${sp(a)}`, ziel: STUNDEN })), ...wartet], { ziel: STUNDEN });
      }
      if (/genehmig|bewillig|accept|approuv|approved|onaylan|zatwierdz|aprobat/.test(glatt(x.f.text))) {
        if (x.f.zeit.genannt === "monat") {   // MA-3 25.12 : « Ist mein Urlaub im Februar genehmigt? » antwortet zu diesem Monat
          const z = zeitraum(x.f), im = antraege.filter((a) => a.typ === "urlaub" && datum(a.von) && txt(a.von).slice(0, 10) <= z.bis && txt(a.bis || a.von).slice(0, 10) >= z.von && !/zurueckgezogen|zurückgezogen|storniert|geloescht/.test(txt(a.status))), hier = Object.entries(belegt).filter(([d, k]) => k === "Urlaub" && d >= z.von && d <= z.bis).map(([d]) => d).sort();
          const sagt = (a) => (offen.includes(a) ? "wartet noch auf Antwort" : txt(a.status) === "abgelehnt" ? "ist abgelehnt" : txt(a.status) === "genehmigt" ? "ist genehmigt" : "wird geprüft"), spanne = (a) => `${datum(a.von)}${a.bis && a.bis !== a.von ? ` bis ${datum(a.bis)}` : ""}`;
          if (im.length) return satz(`Dein Urlaub ${spanne(im[0])} ${sagt(im[0])}.`, im.slice(1).map((a) => ({ text: `${spanne(a)}: ${sagt(a)}`, ziel: STUNDEN })), { ziel: STUNDEN });
          return satz(hier.length ? `Ja, im ${z.wort} ${hier.length === 1 ? "ist" : "sind"} ${tage(hier.length)} Urlaub eingetragen, ab ${datum(hier[0])}.` : `Für ${z.wort} liegt kein Urlaubsantrag von dir vor.`, [], { ziel: STUNDEN });
        }
        const nein = antraege.filter((a) => a.typ === "urlaub" && txt(a.status) === "abgelehnt" && txt(a.bis || a.von).slice(0, 10) >= x.heute).map((a) => ({ text: `Abgelehnt: ${datum(a.von)}${a.bis && a.bis !== a.von ? ` bis ${datum(a.bis)}` : ""}`, ziel: STUNDEN }));
        return satz(offen.length ? `${zahlWort(offen.length, "Urlaubsantrag wartet", "Urlaubsanträge warten")} noch auf Antwort.` : kommt.length ? `Ja, ${tage(kommt.length)} Urlaub ${kommt.length === 1 ? "ist" : "sind"} genehmigt, ab ${datum(kommt[0])}.` : "Vor dir liegt gerade kein genehmigter Urlaub.", [...zeilen, ...nein], { ziel: STUNDEN });
      }
      if (r.unbekannt) return satz("Dein Urlaubsanspruch ist noch nicht eingetragen, deshalb gibt es keinen Rest.", zeilen, { ziel: STUNDEN, grenze: "Frag bei der Verwaltung nach." });
      return satz(`Du hast ${yr} noch ${tage(r.wert)} Urlaub.`, zeilen, { ziel: STUNDEN });
    },
  },
  "ma-f7": {
    titel: "Meine Unterkunft", quelle: "Meine Unterkunft", braucht: ["maUnterkunft"],
    leser(x) {
      const zu = ohneAkte(x, this.titel, PROFIL); if (zu) return zu;
      const U = x.q.maUnterkunft, zw = x.f.zeit.genannt === "woche" ? zeitraum(x.f) : null, erster = zw ? (zw.von < x.heute && zw.bis >= x.heute ? x.heute : zw.von) : null, tag = einTag(x) || (zw ? [0, 1, 2, 3, 4, 5, 6].map((n) => plusTage(erster, n)).filter((d) => d <= zw.bis).find((d) => ukAm(x, U, d)) || erster : x.heute), passt = (h) => !x.f.baustelle || !txt(h.unterkunft.baustelle) || txt(h.unterkunft.baustelle).toLowerCase() === x.f.baustelle.toLowerCase();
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
    titel: "Meine Fahrgemeinschaft", quelle: "Meine Fahrgemeinschaft", braucht: ["maFahrten"], gern: ["plan", "maFahrzeug"],
    leser(x) {
      const zu = ohneAkte(x, this.titel, PROFIL); if (zu) return zu;
      const ich = (p) => !!p && ((maId(x) && txt(p.maId) === maId(x)) || (!nurIchAn() && gleicherName(p.name, name(x)))), z = beide(x) || (x.f.zeit.genannt ? zeitraum(x.f) : null), { fahrten, hand } = x.q.maFahrten;
      const F = ort(x, [...liste(fahrten).map((f) => ({ ...f, art: "fg" })), ...liste(hand).map((f) => ({ ...f, art: "hand" }))].filter((f) => f.datum >= x.heute && (!z || (f.datum >= z.von && f.datum <= z.bis)))).sort((a, b) => a.datum.localeCompare(b.datum) || a.art.localeCompare(b.art));
      const art = (/^(auto|abfahrt)\b/.exec(txt(x.f.text).toLowerCase()) || [])[1]; if (art) return fahrtFrage(x, F, z, art, ich);
      if (!F.length) {   // keine bestätigte Fahrt : ce que sa carte du plan dit de la voiture (planNachricht.js)
        const tag = z ? z : kommende(x)[0] ? { von: kommende(x)[0].iso, bis: kommende(x)[0].iso } : null;
        const auto = (tag ? ort(x, amTag(x, tag)) : []).map((e) => { try { const v = schichtModell(e, { week: e.week, eins: weekEinsaetze(e.week), name: name(x), sd: x.sd, wochen: x.weeks }).fahrzeug, n = liste(v && v.mit).map((m) => m.name).filter(Boolean); return v && v.du ? { e, w: "du fährst selbst" } : n.length ? { e, w: `mit Auto ${n.length === 1 ? "ist" : "sind"} ${n.join(", ")} eingetragen` } : null; } catch { return null; } }).filter(Boolean);
        if (auto.length) return satz(`${wann(x, auto[0].e.iso)} laut Plan: ${auto[0].w}.`, auto.map(({ e, w }) => ({ text: `${tagWort(e.iso)}: ${schicht(e)}, ${w}`, ziel: zielTag(e) })), { ziel: zielTag(auto[0].e), grenze: "Eine bestätigte Fahrgemeinschaft ist dafür nicht eingetragen." });
      }
      if (!F.length) return satz(z ? `${z.art === "tag" ? wann(x, z.von) : z.wort} bist du in keiner bestätigten Fahrgemeinschaft.` : "Du bist gerade in keiner bestätigten Fahrgemeinschaft.", [], { ziel: PROFIL });
      const abgesagt = (f) => Object.values(f.absagen || {}).some((a) => a && (ich(a) || txt(a.maId) === maId(x))) || (maId(x) && Object.keys(f.absagen || {}).includes(maId(x)));
      const weg = (f) => einmal([...Object.values(f.absagen || {}), ...Object.values(f.empfangZurueckgezogen || {})].filter((a) => a && !ich(a)).map((a) => a.name));
      const mit = (f) => (f.art === "hand" ? (f.binFahrer ? "du fährst" : "du fährst mit") : abgesagt(f) ? "du hast abgesagt" : ich(f.fahrer) ? `du fährst, mit dir ${einmal(liste(f.mitfahrer).map((m) => m.name)).filter((n) => !weg(f).includes(n)).join(", ") || "noch niemand"}` : `du fährst mit ${txt((f.fahrer || {}).name) || "einem Fahrer ohne Namen"}`);
      const dazu = (f) => [txt(f.baustelle), txt(f.abfahrtZeit || f.uhrzeit) && `Abfahrt ${txt(f.abfahrtZeit || f.uhrzeit)}`, treffpunktTeile(f.treffpunkt).text && `Einstieg ${treffpunktTeile(f.treffpunkt).text}`, txt(f.kennzeichen)].filter(Boolean).join(", ");
      const neu = (f) => f.art === "fg" && x.weeks.length && fgPlanGeaendert(f, { eintraege: planEintraegeAm(x.weeks, f.datum), nur: { maId: maId(x), name: name(x) } }).length > 0;
      const zeile = (f) => ({ text: `${tagWort(f.datum)}: ${mit(f)}${dazu(f) ? `. ${dazu(f)}` : ""}${f.status === "Problem" ? " (Problem gemeldet)" : neu(f) ? " (Plan geändert, Fahrt wird geprüft)" : ""}${weg(f).length ? `. Abgesagt hat: ${weg(f).join(", ")}` : ""}`, ziel: PROFIL });
      const eins = F.filter((f, i) => !F.slice(0, i).some((g) => g.datum === f.datum && mit(g) === mit(f) && txt(g.abfahrtZeit || g.uhrzeit) === txt(f.abfahrtZeit || f.uhrzeit) && !weg(f).length));   // S2 25.12 : dieselbe Fahrt stand zweimal da
      return satz(`${wann(x, F[0].datum)}: ${mit(F[0]).replace(/^du/, "Du")}.`, eins.map(zeile), { ziel: PROFIL, grenze: F.some((f) => f.art === "hand") ? "Wer sonst im Auto sitzt, steht bei einer von Hand eingetragenen Fahrt nicht hier. Frag die Einsatzleitung." : "" });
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
      if (/tausch|abgeben|wechsel/.test(t) && /schicht|dienst/.test(t)) return satz("Tauschen geht nur mit einem Antrag: im Bereich Team auf « Anträge & Belege », dann « Schicht tauschen ».", ["1. Wähl die Schicht und den Kollegen, mit dem du tauschen willst.", "2. Der Kollege muss zustimmen.", "3. Danach entscheidet das Büro. Bis dahin bleibt es deine Schicht."].map((text) => ({ text, ziel: ANTRAEGE })), { ziel: ANTRAEGE, grenze: "Wily schickt nichts für dich ab." });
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
