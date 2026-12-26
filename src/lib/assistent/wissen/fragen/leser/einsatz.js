// JOSAN · Fragen des Katalogs, wie die Einsatzleitung sie am Telefon stellt (S1-FRAGEN, 24.12.2026) : ohne Sakra, zwei Schichten am Tag, vor Ort gemeldet, wer mit dieser Funktion frei ist, ob der Plan verschickt ist.
// Jede Regel ist die ihres Bildschirms (isSakraEinsatz, geplanteSchicht, checkinRef, planKopie). Was nicht gelesen ist, heißt « nicht gelesen », nie eine 0.
import { verfMit } from "../../../werDaFrei1226.js"; import { isSakraEinsatz } from "../../../../lohn.js";
import { kopieVon, personInhalt, inhaltGleich } from "../../../../planKopie.js";
import { namensSchluessel, gleicherName } from "../../../../format.js";
import { funktionsLabel, funktionsCode } from "../../../../funktionen.js";
import { bestaetigteFunktionen } from "../../../../funktionsliste.js";
import { istBuero } from "../../../../einsatzbereich.js";
import { darfSchreiben, schreibRechteAktuell } from "../../../../roles.js";
import { checkinRef } from "../../../../../modules/antraege/logic.js";
import { abwesenheitsListe } from "../../../../../modules/abwesenheit/logic.js";
import { teile } from "../erkennen.js"; import { leuteDer } from "./abfrage1224.js";
import { satz, datum, zahlWort, zeitraum, wochenIn, schichtenIn, beruehrt, istOrt, istPerson, tagWort, uhr, txt, liste, lebt, einmal, aktive, rueckfrage, nichtGelesen, einTag, plusTage } from "../werkzeug.js"; import { istNachtEinsatz } from "./planung.js";

const PLAN = { view: "plan" };
const nachTag = (a, b) => a.iso.localeCompare(b.iso) || txt(a.von).localeCompare(txt(b.von)), ortWort = (x) => (x.f.baustelle ? ` auf ${x.f.baustelle}` : "");
const ohneWoche = (x, z) => (wochenIn(x, z).length ? null : satz(`${z.wort}: Dafür gibt es noch keinen Wochenplan.`, [], { ziel: PLAN }));
/** Ohne Zeit gesagt : von heute bis zum Ende der Woche. Was vorbei ist, lässt sich nicht mehr besetzen. */
const abHeute = (x, z) => (x.f.zeit.genannt || z.von >= x.heute ? z : { ...z, von: x.heute, wort: `${z.wort}, ab heute` });
const FUNKTIONSWORT = [["100", /^(si|sipos?|sicherungsposten)$/], ["150", /^(sa|sakras?|sicherungsaufsicht(en)?|aufsicht(en)?)$/], ["300", /^sas$/], ["325", /^(bups?|bahnubergangsposten)$/], ["200", /^helfer$/]];
export const funktionIm = (text) => { const w = teile(text); return (FUNKTIONSWORT.find(([, re]) => w.some((y) => re.test(y))) || [])[0] || null; };
/** « 07:12 » in Berlin, oder leer. */
const berlinUhr = (am) => { const d = new Date(am); return !am || isNaN(d) ? "" : d.toLocaleTimeString("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" }); };
const berlinTagVon = (am) => { const d = new Date(am); return !am || isNaN(d) ? "" : d.toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" }); };
const minuten = (hm) => { const m = /^(\d{1,2}):(\d{2})/.exec(txt(hm)); return m ? +m[1] * 60 + +m[2] : null; };

/** Die Meldung zu einer Schicht : zuerst das Handy der Person, sonst die Anwesenheit auf dem Plan (Teamleiter, Einsatzleitung). `hand` = von jemandem eingetragen, ohne Uhrzeit der Ankunft. → (Schicht) => Meldung oder null. */
export function meldungen(checkin) {
  const l = liste(checkin), ref = new Map(l.filter((c) => c.ref).map((c) => [c.ref, c])), platz = new Map(l.filter((c) => c.platz).map((c) => [c.platz, c]));
  return (e) => {
    const c = txt(e.maId) ? ref.get(checkinRef(e.week, e, e.maId)) : null, p = platz.get(e.id); if (c && (c.vorOrt || c.feierabend)) return c; if (!p || (p.name && !gleicherName(p.name, e.name))) return c || null;
    return p.st === "vorort" ? { vorOrt: p.am || "", da: true } : p.st === "feierabend" ? { feierabend: p.am || "", da: true } : p.st === "anwesend" ? { da: true, hand: true } : p.st === "abwesend" ? { weg: true } : p.st === "unterwegs" ? { unterwegs: p.am || "ja" } : c || null;
  };
}

export const EINSATZ = {
  "plan-f20": {
    titel: "Schichten ohne Sakra", quelle: "Wochenplan (Funktionen je Schicht)", ansicht: "plan", braucht: ["plan"],
    leser(x) {
      const z = abHeute(x, zeitraum(x.f)), leer = ohneWoche(x, z); if (leer) return leer;
      const je = new Map(); for (const e of schichtenIn(x, z).filter((k) => istOrt(x, k.baustelle)).sort(nachTag)) { const k = `${e.iso}|${e.week.tag}|${e.block}`; if (!je.has(k)) je.set(k, []); je.get(k).push(e); }
      const alle = [...je.values()], ohne = alle.filter((l) => !l.some(isSakraEinsatz));
      if (!alle.length) return satz(`${z.wort}${ortWort(x)}: Es ist keine Schicht geplant.`, [], { ziel: PLAN });
      return satz(`${z.wort}${ortWort(x)}: ${ohne.length ? `${zahlWort(ohne.length, "Schicht hat", "Schichten haben")} keinen Sakra` : `Alle ${alle.length} Schichten haben einen Sakra`}.`,
        ohne.map((l) => ({ text: `${tagWort(l[0].iso)}, ${txt(l[0].baustelle) || "ohne Baustelle"}${uhr(l[0]) ? `, ${uhr(l[0])}` : ""}: ${einmal(l.map((e) => `${e.name}${txt(e.funktion) ? ` (${funktionsLabel(e.funktion)})` : ""}`)).join(", ")}`, ziel: PLAN })), { ziel: PLAN, max: 20, ...(ohne.length ? { grenze: "Ein BÜP zählt hier nicht als Sakra. Ob dort einer nötig ist, sagt der Auftrag." } : {}) });
    },
  },
  "plan-f21": {
    titel: "Zwei Schichten am selben Tag", quelle: "Wochenplan", ansicht: "plan", braucht: ["plan"],
    leser(x) {
      const z = /gab es|hatte|waren|\bwar\b/i.test(txt(x.f.roh)) ? zeitraum(x.f, "monat") : abHeute(x, zeitraum(x.f)), leer = ohneWoche(x, z); if (leer) return leer;
      const je = new Map(); for (const e of schichtenIn(x, z).filter((k) => istPerson(x, k.name, k.maId)).sort(nachTag)) { const k = `${e.iso}|${txt(e.maId) || namensSchluessel(e.name)}`; if (!je.has(k)) je.set(k, []); je.get(k).push(e); }
      const l = [...je.values()].filter((g) => new Set(g.map((e) => `${e.block}|${uhr(e)}`)).size > 1), wer = einmal(l.map((g) => g[0].name));
      return satz(l.length ? `${z.wort}: ${zahlWort(wer.length, "Person hat", "Personen haben")} mehr als eine Schicht am selben Tag.` : x.f.person ? `${z.wort}: ${x.f.person} hat an keinem Tag zwei Schichten.` : `${z.wort}: Niemand hat zwei Schichten am selben Tag.`,
        l.map((g) => ({ text: `${g[0].name}, ${tagWort(g[0].iso)}: ${g.map((e) => [txt(e.baustelle), uhr(e)].filter(Boolean).join(" ")).join(" und ")}`, ziel: PLAN })), { ziel: PLAN });
    },
  },
  "plan-f22": {   // « Vor Ort » vom Telefon der Person ; der Server gibt es nur, wer den Plan schreiben darf (ma_status_lesen)
    titel: "Vor Ort gemeldet", quelle: "Wochenplan, die Meldung „Vor Ort“ aus der App der Mitarbeiter und die eingetragene Anwesenheit", ansicht: "plan", zuZweit: /\bund\b/i, darf: (drole) => !!drole && darfSchreiben("plan", drole, schreibRechteAktuell()) === true, braucht: ["plan", "checkin"],
    leser(x) {
      const zwei = /\bund\b/i.test(x.f.roh || x.f.text || "") ? leuteDer(x) : [], dabei = (e) => (zwei.length > 1 ? zwei.some((m) => istPerson({ ...x, f: { ...x.f, person: m.name } }, e.name, e.maId)) : istPerson(x, e.name, e.maId));   // « Enno und Elif schon angekommen? »
      const nacht = /nacht/i.test(`${x.f.roh || ""} ${x.f.text || ""}`), tag = einTag(x) && !(nacht && einTag(x) === x.heute) ? einTag(x) : nacht && minuten(berlinUhr(x.jetzt)) < 360 ? plusTage(x.heute, -1) : x.heute, lang = /spät|pünktlich|nicht vor Ort/i.test(x.f.text || "") && ["woche", "monat", "spanne"].includes(x.f.zeit.genannt) ? zeitraum(x.f, "woche") : null, z = lang && lang.von <= x.heute ? { ...lang, bis: lang.bis > x.heute ? x.heute : lang.bis } : { von: tag, bis: tag, wort: nacht ? `Nacht ab ${tagWort(tag)}` : tagWort(tag) }, leer = ohneWoche(x, z); if (leer) return leer;   // A1 25.12 : « sind die Nachtschichtler schon alle da » : nur die Nachtschichten ; vor 6 Uhr ist die Nacht von gestern gemeint
      if (z.von > x.heute) return satz(`${z.wort}: Dieser Tag kommt erst noch. Vorher kann sich niemand vor Ort melden.`, [], { ziel: PLAN });
      const jetzt = tag < x.heute ? 9999 : minuten(berlinUhr(x.jetzt)), meldung = meldungen(x.q.checkin), alle = schichtenIn(x, z).filter((e) => istOrt(x, e.baustelle) && dabei(e) && (!nacht || istNachtEinsatz(e))).sort(nachTag);
      if (!alle.length && nacht && !x.f.person && zwei.length < 2) return satz(`${z.wort}${ortWort(x)}: Es ist keine Nachtschicht geplant.`, [], { ziel: PLAN });
      if (!alle.length && zwei.length > 1) return satz(`${z.wort}${ortWort(x)}: ${zwei.map((m) => m.name).join(" und ")} haben keine Schicht.`, [], { ziel: PLAN });
      if (!alle.length) return satz(`${z.wort}${ortWort(x)}: ${x.f.person ? `${x.f.person} hat` : "Es ist"} keine Schicht${x.f.person ? "" : " geplant"}.`, [], { ziel: PLAN });
      const g = alle.map((e) => { const c = meldung(e), da = c && (c.vorOrt || c.feierabend || c.da), soll = minuten(e.von), am = c && c.vorOrt && berlinTagVon(c.vorOrt) === e.iso ? minuten(berlinUhr(c.vorOrt)) : null; return { e, da: !!da, hand: !!(c && c.hand), weg: !!(c && c.weg), unterwegs: !!(c && c.unterwegs), um: c && c.vorOrt ? berlinUhr(c.vorOrt) : "", spaet: am != null && soll != null && am > soll ? am - soll : 0, dran: e.iso < x.heute || soll == null || soll <= jetzt }; });
      const zeile = (y, dazu) => ({ text: `${y.e.name}: ${[txt(y.e.baustelle), uhr(y.e)].filter(Boolean).join(", ")}${dazu}`, ziel: PLAN }), grenze = "Es zählt, was die Person in ihrer App gedrückt hat oder was auf dem Plan als anwesend eingetragen ist. Wer ohne Meldung ist, kann trotzdem da sein.";
      const keiner = !g.some((y) => y.da || y.unterwegs);
      if (/spät|pünktlich/i.test(x.f.text)) {
        const l = g.filter((y) => y.spaet > 0), ohne = g.filter((y) => !y.um && y.dran).length;
        if (keiner) return satz(`${z.wort}: Es gibt keine Meldung « Vor Ort ». Ob jemand zu spät war, kann ich nicht sagen.`, [], { ziel: PLAN, grenze });
        return satz(`${z.wort}${ortWort(x)}: ${l.length ? `${zahlWort(einmal(l.map((y) => y.e.name)).length, "Person hat", "Personen haben")} sich nach dem Beginn vor Ort gemeldet${l.length > einmal(l.map((y) => y.e.name)).length ? `, zusammen ${l.length}-mal` : ""}` : "Niemand hat sich nach dem Beginn vor Ort gemeldet"}${ohne ? `, ${z.von === z.bis ? `von ${ohne}` : `für ${zahlWort(ohne, "Schicht", "Schichten")}`} fehlt die Meldung` : ""}.`, l.map((y) => zeile(y, `${z.von === z.bis ? "" : `, ${tagWort(y.e.iso)}`}, gemeldet um ${y.um}, ${zahlWort(y.spaet, "Minute", "Minuten")} nach Beginn`)), { ziel: PLAN, grenze });
      }
      const da = g.filter((y) => y.da), fehlt = g.filter((y) => !y.da && (y.dran || y.weg)), ab = fehlt.filter((y) => y.weg).length, kommt = g.filter((y) => !y.da && !y.dran && !y.weg); 
      if (/\bnicht vor Ort\b/i.test(x.f.roh || x.f.text) && (!keiner || z.von !== z.bis) && !x.f.person) {   // A1 26.12 (Z0) : « wer ist nicht gekommen, obwohl er im Plan stand » : zuerst, wer fehlt
        const n = einmal(fehlt.map((y) => y.e.name)); return satz(`${z.wort}${ortWort(x)}: ${n.length ? `${n.length <= 3 ? n.join(", ").replace(/, ([^,]*)$/u, " und $1") : zahlWort(n.length, "Person", "Personen")} ${n.length === 1 ? "war" : "waren"} eingeteilt und ${n.length === 1 ? "hat" : "haben"} sich nicht vor Ort gemeldet` : "Alle, deren Schicht begonnen hat, haben sich vor Ort gemeldet"}${kommt.length ? `. ${zahlWort(kommt.length, "Schicht fängt", "Schichten fangen")} erst noch an` : ""}.`, fehlt.map((y) => zeile(y, `${z.von === z.bis ? "" : `, ${tagWort(y.e.iso)}`}${y.weg ? ", als abwesend eingetragen" : y.unterwegs ? ", unterwegs gemeldet" : ", keine Meldung"}`)), { ziel: PLAN, max: 30, grenze }); }
      const rest = `${ab ? `, ${ab} als abwesend eingetragen` : ""}${fehlt.length > ab ? `, ${fehlt.length - ab} ohne Meldung` : ""}${kommt.length ? `, ${kommt.length} ${kommt.length === 1 ? "fängt" : "fangen"} erst noch an` : ""}`;
      return satz(`${z.wort}${ortWort(x)}: ${da.length} von ${zahlWort(g.length, "Schicht", "Schichten")} vor Ort gemeldet${rest}.`, [...fehlt.map((y) => zeile(y, y.weg ? ", als abwesend eingetragen" : y.unterwegs ? ", unterwegs gemeldet" : ", keine Meldung")), ...da.map((y) => zeile(y, y.um ? `, vor Ort seit ${y.um}` : y.hand ? ", als anwesend eingetragen" : ", Feierabend gemeldet"))], { ziel: PLAN, max: 30, grenze });
    },
  },
  "plan-f23": {
    titel: "Eine Funktion an einem Tag", quelle: "Wochenplan, Funktionen, Abwesenheiten", ansicht: "plan", braucht: ["plan", "stammdaten"], gern: ["antraege", "verwaltung", "maVerfuegbar"],
    leser(x) {
      const code = funktionIm(x.f.text); if (!code) return rueckfrage("Welche Funktion?", ["100", "150", "325"].map((c) => funktionsLabel(c)));
      if (x.f.person && /\bkann\b/i.test(x.f.text)) {   // « Kann Cleo auch BüP machen? » : eine Person, eine Funktion
        const m = x.leute.find((y) => gleicherName(y.name, x.f.person)), zuP = x.q.verwaltung && x.q.verwaltung.maFunktionen; if (!m) return null;
        const hatP = einmal((zuP ? bestaetigteFunktionen(m, zuP).codes : liste(m.funktionen)).map((f) => txt(funktionsCode(f)))), ja = hatP.includes(txt(code));
        return satz(`${ja ? "Ja" : "Nein"}, bei ${x.f.person} ist ${funktionsLabel(code)} ${ja ? "" : "nicht "}als Funktion eingetragen.`, hatP.filter((c) => c !== txt(code)).map((c) => ({ text: `Eingetragen ist: ${funktionsLabel(c)}`, ziel: PLAN })), { ziel: PLAN, grenze: "Ob die Nachweise noch gültig sind, prüfst du beim Einplanen." });
      }
      const z = zeitraum(x.f, "tag"), leer = ohneWoche(x, z); if (leer) return leer;
      const wort = funktionsLabel(code), im = schichtenIn(x, z).filter((e) => istOrt(x, e.baustelle)), als = im.filter((e) => [e.funktion, e.zweitfunktion].some((f) => txt(f) && funktionsCode(f) === code)).sort(nachTag);
      if (!/frei(?!tag)|verfügbar/i.test(x.f.text)) return satz(`${z.wort}${ortWort(x)}: ${als.length ? zahlWort(einmal(als.map((e) => e.name)).length, "Person ist", "Personen sind") : "Niemand ist"} als ${wort} eingeplant.`, als.map((e) => ({ text: `${e.name}: ${[z.von === z.bis ? "" : tagWort(e.iso), txt(e.baustelle), uhr(e)].filter(Boolean).join(", ")}`, ziel: PLAN })), { ziel: PLAN, max: 30 });
      if (!Array.isArray(x.q.antraege)) return nichtGelesen("Freie Personen", "Die Abwesenheiten konnten gerade nicht gelesen werden. Ohne sie sage ich nicht, wer frei ist.", PLAN);
      const alleIm = schichtenIn(x, z), A = abwesenheitsListe({ antraege: x.q.antraege.filter(lebt), verf: verfMit(x.q.maVerfuegbar, x.leute, z.von, z.bis), mitarbeiter: x.leute, heute: `${z.von}T12:00:00` }), weg = [...A.urlaub, ...A.krank, ...A.abwesend, ...A.nichtVerfuegbar].filter((a) => beruehrt(a.von, a.bis, z));
      const zu = x.q.verwaltung && x.q.verwaltung.maFunktionen, hat = (m) => (zu ? bestaetigteFunktionen(m, zu).codes : liste(m.funktionen)).some((f) => funktionsCode(f) === code), kann = aktive(x).filter((m) => !istBuero(m) && hat(m));
      if (!kann.length) return satz(`Bei niemandem ist ${wort} als Funktion eingetragen.`, [], { ziel: PLAN });
      const frei = kann.filter((m) => !alleIm.some((e) => (txt(e.maId) ? txt(e.maId) === txt(m.id) : gleicherName(e.name, m.name))) && !weg.some((a) => (txt(a.maId) && txt(a.maId) === txt(m.id)) || gleicherName(a.name, m.name))).map((m) => txt(m.name)).sort((a, b) => a.localeCompare(b));
      return satz(`${z.wort}: ${frei.length ? `${frei.length} von ${kann.length}` : `Von ${kann.length} ist niemand`} mit ${wort}${frei.length ? (frei.length === 1 ? " ist frei" : " sind frei") : " frei"}.`, frei.map((n) => ({ text: n, ziel: PLAN })), { ziel: PLAN, max: 20, grenze: `Frei heißt: keine Schicht und keine Abwesenheit. Ruhezeit und Nachweise prüfst du beim Einplanen.${x.q.maVerfuegbar ? "" : " Selbst gemeldete freie Tage: nicht gelesen."}` });
    },
  },
  "plan-f24": {   // « Plan senden » garde pour chaque personne la copie de ce qu'elle a reçu (planKopie.js)
    titel: "Plan verschickt", quelle: "Wochenplan (was mit „Plan senden“ verschickt wurde)", ansicht: "plan", braucht: ["plan"], gern: ["planWa"],
    leser(x) {
      const z = abHeute(x, zeitraum(x.f)), leer = ohneWoche(x, z); if (leer) return leer;
      const l = schichtenIn(x, z).filter((e) => istOrt(x, e.baustelle) && istPerson(x, e.name, e.maId)).sort(nachTag).map((e) => { const b = e.week.blocks[e.block], k = namensSchluessel(e.name), c = kopieVon((b.days || [])[e.tag], k), wa = x.q.planWa ? txt(x.q.planWa[`${txt(e.week.tag)}_${k}`]) : ""; return { e, wa, da: !!c || !!wa, alt: !!c && !inhaltGleich(c.i, personInhalt(b, e.tag, k)) }; });
      if (!l.length) return satz(`${z.wort}${ortWort(x)}: Es ist keine Schicht geplant.`, [], { ziel: PLAN });
      /* Z0 k9 : der Versand per WhatsApp steht je Woche und Name (« state:wa »), nicht am Tag */ const waWer = einmal(l.filter((y) => y.wa).map((y) => y.e.name)), waTage = einmal(l.map((y) => y.wa.slice(0, 10)).filter((d) => /^\d{4}-\d\d-\d\d$/.test(d))).sort(), waWort = waWer.length ? `Per WhatsApp ging er an ${zahlWort(waWer.length, "Person", "Personen")}${waTage.length === 1 ? ` am ${datum(waTage[0])}` : waTage.length ? `, zuletzt am ${datum(waTage[waTage.length - 1])}` : ""}.` : "";
      const fehlt = l.filter((y) => !y.da), alt = l.filter((y) => y.alt), zeile = (y, w) => ({ text: `${y.e.name}: ${tagWort(y.e.iso)}, ${txt(y.e.baustelle)}, ${w}`, ziel: PLAN });
      if (fehlt.length === l.length) return satz(`${z.wort}${ortWort(x)}: Für keine der ${zahlWort(l.length, "Schicht", "Schichten")} ist ein Versand eingetragen.`, [], { ziel: PLAN, grenze: "Verschickt wird im Wochenplan mit « Plan senden »." });
      return satz(`${z.wort}${ortWort(x)}: ${!fehlt.length && !alt.length ? `Der Plan ist verschickt, alle ${l.length} Schichten` : `${l.length - fehlt.length} von ${zahlWort(l.length, "Schicht", "Schichten")} verschickt${alt.length ? `, ${alt.length} seitdem geändert` : ""}`}.`, [...fehlt.map((y) => zeile(y, "noch nicht verschickt")), ...alt.map((y) => zeile(y, "nach dem Versand geändert"))], { ziel: PLAN, max: 20, ...(waWort ? { grenze: waWort } : {}) });
    },
  },
};
/** Die Grenze in « Wer hat mehr als 48 Stunden? » : die Woche. */
export const mehrAls = (text) => { const m = /(?:mehr als|über|uber)\s+(\d{1,3})\s*(?:stunden|std|h)\b/i.exec(txt(text)); return m ? +m[1] : null; };
