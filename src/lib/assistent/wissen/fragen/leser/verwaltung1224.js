// JOSAN · Was die Verwaltung im Schirm schon sieht und Wily bisher nicht sagte (A6, 24.12.2026) : Anschrift, Notfallkontakt, Sprache, Vorsorge, Stand eines Urlaubs,
//  Bestand der Schutzausrüstung. Jede Antwort fragt dasselbe Recht wie ihr Schirm ; wer es nicht hat, bekommt den Satz ohne die Angabe. PUR.
import { liestGesundheit } from "../../../../../modules/verwaltung/medizinSicht.js";
import { darfNotfallkontaktLesen, NOTFALL_SICHT_TEXT } from "../../../../../modules/verwaltung/notfallkontakt.js";
import { stammGruppeDarf } from "../../../../roles.js";
import { gleicherName } from "../../../../format.js";
import { satz, zahlWort, istPerson, datum, txt, liste, lebt, zahl, aktive, leerImFeld } from "../werkzeug.js";

const STAMM = { view: "stamm" }, DOK = { view: "dokumente" }, ANTR = { view: "antr" }, PSA = { view: "psakleidung" };
const SPRACHE = { de: "Deutsch", fr: "Französisch", en: "Englisch", tr: "Türkisch", pl: "Polnisch", ro: "Rumänisch" };
const zu = (kopf, grenze) => ({ gemessen: false, recht: true, kopf, zeilen: [], grenze });

/** Anschrift, Notfallkontakt, Sprache der App ; `null` : die Frage meint etwas anderes. */
export function angabeMehr(x) {
  const t = txt(x.f.text), art = (/\b(anschrift|notfallkontakt|appsprache)\b/.exec(t) || [])[1]; if (!art || !x.f.person) return null;
  const m = aktive(x).find((p) => gleicherName(p.name, x.f.person)); if (!m) return satz(`${x.f.person} steht nicht bei den aktiven Mitarbeitern.`, [], { ziel: STAMM }); const n = txt(m.name);
  if (art === "notfallkontakt") {
    if (!darfNotfallkontaktLesen(x.drole)) return zu("Den Notfallkontakt siehst du mit deinem Profil nicht.", NOTFALL_SICHT_TEXT); const wer = txt(m.notfallName), tel = txt(m.notfallTel);
    return satz(wer || tel ? `Notfallkontakt von ${n}: ${[wer, tel].filter(Boolean).join(", ")}.` : `Bei ${n} ist kein Notfallkontakt eingetragen.`, [], { ziel: STAMM, grenze: wer || tel ? "Nur für den Ernstfall." : "Die Person trägt ihn in ihrer App selbst ein." });
  }
  if (art === "anschrift") {
    if (!["verwaltung", "chefin", "master"].includes(x.drole) || !stammGruppeDarf("mitarbeiter", x.drole, (x.sd && x.sd.schreibrechte) || undefined)) return zu("Die private Adresse einer Person nenne ich hier nicht.", "Sie steht in den Stammdaten.");
    return satz(txt(m.start) ? `${n}: ${txt(m.start)}.` : `Bei ${n} ist keine Adresse eingetragen.`, [], { ziel: STAMM, grenze: `So steht sie in den Stammdaten als Startpunkt. Ist sie neu, sag zum Beispiel: „Ändere die Adresse von ${n}: Beispielweg 7 in Musterstadt“.` });
  }
  const s = txt(m.sprache).toLowerCase(); return satz(SPRACHE[s] ? `${n} liest die App auf ${SPRACHE[s]}.` : `Bei ${n} ist keine Sprache eingestellt, die App ist dann auf Deutsch.`, [], { ziel: STAMM, grenze: "Das ist die Sprache der App. Welche Sprachen jemand spricht, führt die App nicht." });
}

/** Untersuchungen : Wily nennt weder Name noch Datum, in keinem Profil ; er sagt, wo es steht und wer es dort sieht. */
export const vorsorge = (x) => ({ ...zu("Untersuchungen nenne ich hier nicht.", `Gesundheits-Nachweise zeigt nur die Verwaltung, unter Dokumente & Scheine.${liestGesundheit(x.drole) && x.menu.includes("dokumente") ? " Dort siehst du auch das Datum." : ""} Wer nicht planbar ist, sage ich dir.`), ziel: DOK });

const STAND = { genehmigt: "ist genehmigt", abgelehnt: "ist abgelehnt", storniert: "ist storniert", in_pruefung: "ist in Prüfung", rueckfrage: "wartet auf eine Antwort der Person", eingereicht: "wartet auf eine Entscheidung" };
/** « Hat X den Urlaub genehmigt bekommen? » : chaque demande de congé à venir (sinon la dernière), avec son état. */
export function standUrlaub(x) {
  const l = x.q.antraege.filter((a) => lebt(a) && a.typ === "urlaub" && istPerson(x, a.name, a.maId || a.mitarbeiterId)).sort((a, b) => txt(b.von).localeCompare(txt(a.von))), kommt = l.filter((a) => txt(a.bis || a.von).slice(0, 10) >= x.heute), zeig = (kommt.length ? kommt : l.slice(0, 1)).reverse(), wer = x.f.person;
  if (!zeig.length) return satz(`Von ${wer} gibt es keinen Urlaubsantrag.`, [], { ziel: ANTR }); const wann = (a) => `${datum(a.von)}${a.bis && a.bis !== a.von ? ` bis ${datum(a.bis)}` : ""}`, stand = (a) => STAND[txt(a.status)] || "wartet auf eine Entscheidung";
  if (zeig.length === 1) return satz(`Der Urlaub von ${wer} vom ${wann(zeig[0])} ${stand(zeig[0])}.`, [], { ziel: ANTR, grenze: "Den Grund einer Entscheidung nenne ich hier nicht. Er steht im Antrag." });
  return satz(`${wer}: ${zahlWort(zeig.length, "Urlaubsantrag", "Urlaubsanträge")}.`, zeig.map((a) => ({ text: `${wann(a)}: ${stand(a).replace(/^ist /, "")}`, ziel: ANTR })), { ziel: ANTR });
}

/** Le stock de la Verwaltung (PSA-Artikel), par le mot dit et la taille dite. */
export function psaBestand(x) {
  const m = /bestand (\S+)(?: groesse (\S+))?/.exec(txt(x.f.text)); if (!m) return null; const stamm = m[1].toLowerCase().replace(/(?:e?n|e|s)$/, ""), gr = m[2] || "", A = liste(x.q.verwaltung.psaArtikel).filter(lebt);
  if (!A.length) return leerImFeld("Bei der Schutzausrüstung ist noch kein Artikel angelegt.", PSA);
  const l = A.filter((a) => txt(a.name).toLowerCase().includes(stamm)), genau = gr ? l.filter((a) => new RegExp(`(^|[^a-z0-9])${gr.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^a-z0-9]|$)`, "i").test(`${txt(a.groesse)} ${txt(a.name)}`)) : l, Was = `${m[1]}${gr ? ` in ${gr}` : ""}`;
  if (!l.length) return satz(`„${m[1]}“ ist bei der Schutzausrüstung nicht als Artikel angelegt.`, [], { ziel: PSA }); const da = genau.length ? genau : l, summe = da.reduce((n, a) => n + (+a.bestand || 0), 0);
  return satz(genau.length ? `${Was}: ${summe ? `${zahl(summe)} Stück sind da` : "nichts ist da"}.` : `Eine Größe ${gr} ist bei „${m[1]}“ nicht eingetragen.`, da.map((a) => ({ text: `${txt(a.name)}${txt(a.groesse) ? `, ${txt(a.groesse)}` : ""}: ${zahl(+a.bestand || 0)} Stück${a.mindest != null && a.mindest !== "" && (+a.bestand || 0) < +a.mindest ? `, unter dem Mindestbestand von ${zahl(+a.mindest)}` : ""}`, ziel: PSA })), { ziel: PSA, max: 12 });
}
