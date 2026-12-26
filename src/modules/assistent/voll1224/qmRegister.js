// WILY UND DAS REGISTER DER QUALITÄT (Z3, 24.12.2026 ; ordre du Chef : tout bouton de l'app peut être dit). Clé `josan:zwilling_eins_1223`, appelé par handelnBuero.js.
// Chaque bouton du dossier d'une Abweichung a sa phrase : bewerten, Sofortmaßnahme, Ursachen, erledigt melden, Ergebnis, Maßnahme zurückziehen, Erklärung
// anfordern et la retirer, Wirksamkeit, schließen, wieder öffnen. « Erfassen » et « Maßnahme anlegen » restent où ils sont (handelnBueroMehr.js, handelnBueroDritte.js).
// Ici se prépare la carte ; la porte est celle de l'écran (lib/audit/nichtkonformitaeten.js), qui juge le droit et l'état. Ce qui manque avant la clôture est dit, avec la phrase à dire.
import { txt, klein, nein, rufNeu, RUECKNAHME, maVon, homonym, tagLesen, TAGWORT } from "../handelnBueroHilfe.js"; import { personenImSatz } from "../handelnEmpfaenger.js";
import { anzeigeTag, berlinTag, berlinTagPlus } from "../../../lib/dates.js";
import { kurz, teilen, ohneEnde, enthaelt } from "./projektHilfe.js";

export const NK_TUER = Object.freeze({ BEWERTEN: "abweichungBewerten", SOFORT: "sofortmassnahmeFesthalten", URSACHE: "ursacheFesthalten", ERLEDIGT: "massnahmeErledigtMelden", ERGEBNIS: "massnahmeErgebnis", M_ZURUECK: "massnahmeZurueckziehen",
  FRAGEN: "erklaerungAnfordern", F_ZURUECK: "erklaerungZurueckziehen", WIRKSAM: "wirksamkeitPruefen", FRIST: "massnahmeFrist", SCHLIESSEN: "abweichungSchliessen", OEFFNEN: "abweichungWiederOeffnen" });
/** porte → le geste du registre. Rien d'autre ne passe. */
const GESTE = Object.freeze({ [NK_TUER.BEWERTEN]: "bewerten", [NK_TUER.SOFORT]: "sofortmassnahme", [NK_TUER.URSACHE]: "ursacheFesthalten", [NK_TUER.ERLEDIGT]: "korrekturMelden", [NK_TUER.ERGEBNIS]: "ergebnisFesthalten", [NK_TUER.M_ZURUECK]: "massnahmeZurueckziehen",
  [NK_TUER.FRAGEN]: "erklaerungAnfordern", [NK_TUER.F_ZURUECK]: "erklaerungZurueckziehen", [NK_TUER.WIRKSAM]: "wirksamkeitPruefen", [NK_TUER.FRIST]: "fristSetzen", [NK_TUER.SCHLIESSEN]: "schliessen", [NK_TUER.OEFFNEN]: "wiedereroeffnen" });

const L = (x) => (Array.isArray(x) ? x : []);
const register = async () => import("../../../lib/audit/nichtkonformitaeten.js");
const ortVon = (n) => txt((n.ziel || {}).bezeichnung || (n.ziel || {}).id); const nenn = (n) => [ortVon(n), txt(n.titel)].filter(Boolean).join(": ");
const BLEIBT = "Das bleibt im Vorgang stehen und lässt sich nicht zurücknehmen.";
const LEER = /^(?:der|die|das|den|dem|des|ein|eine|einen|einer|zu|zum|zur|für|über|von|vom|mit|bei|beim|auf|in|im|am|an|und|oder|bitte|als|ist|sind|war|wurde|nicht|abweichung|abweichungen|mangel|mängel|mangels|vorgang|dossier|maßnahme|maßnahmen|massnahme|massnahmen|sofortmaßnahme|sofortmassnahme|wirksamkeit|ursache|ursachen|ergebnis|erklärung|frage|baustelle|nummer|nr|wieder|erledigt|wirksam|unwirksam|gering|leicht|mittel|hoch|schwer|wesentlich|unwesentlich|warum|gemeldet|geprüft|zieh|ziehe|nimm|zurück|halte|halt|trag|trage|erfass|erfasse|schreib|schreibe|notier|notiere|meld|melde|prüf|prüfe|bewerte|bewert|schließ|schließe|schliess|öffne|mach|mache|beende|fest|ein|auf|fordere|forder|hol|hole|verlang|stellungnahme|setz|setze|markiere|gibt|jetzt|fertig|offen|offene|offenen)$/u;
const worte = (s) => klein(s).split(/[^\p{L}\p{N}]+/u).filter((w) => w.length >= 3 && !LEER.test(w));
const NUMMER = /\b(?:nummer|nr\.?)\s*(\d{1,2})\b/iu;

/** Un seul dossier : le titre entier ou son début entre guillemets, sinon la Baustelle, sinon les mots dits, « Nummer 2 » dans la liste montrée ; un seul dossier possible et rien de nommé : celui-là. */
export function vorgangWahl(kopf, l) {
  const k = klein(kopf.replace(/["„“”»«]/gu, "")), gesagt = klein((/["„“»«]([^"„“”»«]{4,})["“”»«]/u.exec(kopf) || [])[1]);
  const stufen = [(n) => klein(n.titel).length > 3 && (k.includes(klein(n.titel)) || (gesagt && klein(n.titel).includes(gesagt))), (n) => ortVon(n) && k.includes(klein(ortVon(n))), (n) => { const w = worte(kopf); return w.some((x) => enthaelt(`${ortVon(n)} ${txt(n.titel)} ${L(n.massnahmen).map((m) => txt(m && (m.text || m.titel || m.beschreibung))).join(" ")}`, x)); }];
  let t = []; for (const f of stufen) { t = l.filter(f); if (t.length) break; }
  if (t.length > 1) { const w = worte(kopf), p = t.map((n) => ({ n, z: w.filter((x) => enthaelt(`${ortVon(n)} ${txt(n.titel)}`, x)).length })), z = Math.max(...p.map((x) => x.z)); t = p.filter((x) => x.z === z).map((x) => x.n); }
  const nr = NUMMER.exec(kopf), liste = t.length ? t : l; if (nr && liste.length > 1) { const n = liste[Number(nr[1]) - 1]; if (n) return { n }; }
  if (t.length === 1) return { n: t[0] };
  return !t.length && l.length === 1 && !worte(kopf).length ? { n: l[0] } : { mehrere: liste, genannt: t.length > 0 };
}
/** `passt` : les dossiers où ce geste a un sens ; `leer` : la phrase quand il n'y en a aucun. */
async function vorgang(o, kopf, bsp, { zu = false, passt = () => true, leer = "Es gibt keine offene Abweichung." } = {}) {
  const alle = await o.lesen.abweichungen(); if (!Array.isArray(alle)) return { halt: "Die Abweichungen sind nicht gelesen. Es wird nichts geändert." };
  const da = alle.filter((n) => n && !n.deletedAt && (zu ? n.abschluss : !n.abschluss)); if (!da.length) return { halt: zu ? "Es gibt keine geschlossene Abweichung." : "Es gibt keine offene Abweichung." };
  const ganz = vorgangWahl(kopf, da); if (ganz.n && !NUMMER.test(kopf)) return passt(ganz.n) ? { n: ganz.n } : { halt: leer, zeilen: [["Abweichung", nenn(ganz.n)]] };
  const l = da.filter(passt); if (!l.length) return { halt: leer }; const r = vorgangWahl(kopf, l); if (r.n) return { n: r.n };
  return { halt: `${r.genannt ? "Mehrere Abweichungen passen. Nenn den Titel oder die Nummer." : "Welche Abweichung meinst du?"} ${bsp}`, zeilen: r.mehrere.slice(0, 5).map((n, i) => [`Nummer ${i + 1}`, nenn(n)]).concat(r.mehrere.length > 5 ? [["Weitere", String(r.mehrere.length - 5)]] : []) };
}
const lebend = (n) => L(n && n.massnahmen).filter((m) => m && !m.zurueckgezogenAm);
/** Une seule mesure du dossier, choisie comme le dossier ; `f` : celles où le geste a un sens. */
function massnahmeWahl(kopf, n, f, bsp, leer) {
  const l = lebend(n).filter(f), zeilen = [["Abweichung", nenn(n)]]; if (!l.length) return { halt: leer, zeilen }; if (l.length === 1) return { m: l[0] };
  const k = klein(kopf), w = worte(kopf).filter((x) => !enthaelt(`${ortVon(n)} ${txt(n.titel)}`, x)); let t = l.filter((m) => k.includes(klein(m.text))); if (!t.length && w.length) { const p = l.map((m) => ({ m, z: w.filter((x) => enthaelt(`${txt(m.text)} ${txt(m.verantwortlich)}`, x)).length })), z = Math.max(...p.map((x) => x.z)); if (z) t = p.filter((x) => x.z === z).map((x) => x.m); }
  const nr = NUMMER.exec(kopf); if (t.length !== 1 && nr && l[Number(nr[1]) - 1]) return { m: l[Number(nr[1]) - 1] };
  return t.length === 1 ? { m: t[0] } : { halt: `Welche Maßnahme meinst du? ${bsp}`, zeilen: [...zeilen, ...l.slice(0, 5).map((m, i) => [`Nummer ${i + 1}`, `${txt(m.text)}, ${txt(m.verantwortlich)}`])] };
}
const schritt = (o, porte, args, text) => ({ porte, args: { ...args, profil: o.kontext.drole }, text });

// ---- 1. bewerten --------------------------------------------------------------------------------------------------
const SCHWERE = [["gering", /\b(?:gering\w*|leicht\w*|klein\w*|niedrig\w*)\b/iu], ["hoch", /\b(?:hoch|hohe\w*|schwer\w*|gravierend\w*|kritisch\w*)\b/iu], ["mittel", /\bmittel\w*\b/iu]];
async function bewertenLesen(o) {
  const bsp = "Zum Beispiel: Bewerte die Abweichung in Hanau als hoch und wesentlich"; const { kopf, text } = teilen(o.satz); const v = await vorgang(o, kopf, bsp, { passt: (n) => !n.bewertung, leer: "Diese Abweichung ist schon bewertet." }); if (v.halt) return v; const n = v.n;
  const rest = klein(o.satz).replace(klein(n.titel), " "), s = SCHWERE.filter(([, re]) => re.test(rest)).map(([x]) => x), w = /\b(?:nicht\s+wesentlich|unwesentlich)\b/u.test(rest) ? false : /\bwesentlich\b/u.test(rest) ? true : null; const { NK_SCHWERE_WORT } = await register();
  const zeilen = [["Abweichung", nenn(n)], ["Schwere", s.length === 1 ? NK_SCHWERE_WORT[s[0]] : "fehlt"], ["Für den Auftraggeber wesentlich", w == null ? "fehlt" : w ? "ja" : "nein"], ...(text ? [["Begründung", ohneEnde(text)]] : [])];
  if (s.length !== 1 || w == null) return { halt: `Wily braucht die Schwere (gering, mittel oder hoch) und ob sie für den Auftraggeber wesentlich ist. ${bsp}`, zeilen };
  return { zeilen, offen: [BLEIBT], schritt: schritt(o, NK_TUER.BEWERTEN, { id: n.id, schwere: s[0], wesentlich: w, begruendung: ohneEnde(text) }, "Die Bewertung in den Vorgang eintragen") };
}
// ---- 2. ce qui a été fait tout de suite ; 3. les causes -------------------------------------------------------------
async function sofortLesen(o) {
  const bsp = "Zum Beispiel: Halte die Sofortmaßnahme zu Hanau fest: Bereich gesperrt"; const { kopf, text } = teilen(o.satz); const v = await vorgang(o, kopf, bsp, { passt: (n) => !n.sofortmassnahme, leer: "Zu dieser Abweichung steht schon eine Sofortmaßnahme." }); if (v.halt) return v;
  const was = ohneEnde(text), zeilen = [["Abweichung", nenn(v.n)], ["Sofort getan", was || "fehlt"]]; if (!was) return { halt: `Was wurde sofort getan? ${bsp}`, zeilen };
  return { zeilen, offen: [BLEIBT], schritt: schritt(o, NK_TUER.SOFORT, { id: v.n.id, text: was }, "Die Sofortmaßnahme in den Vorgang eintragen") };
}
async function ursacheLesen(o) {
  const bsp = "Zum Beispiel: Halte die Ursache zu Hanau fest: Material kam zu spät; Bestellung ging erst Freitag raus"; const { kopf, text } = teilen(o.satz); const v = await vorgang(o, kopf, bsp); if (v.halt) return v;
  const da = L((v.n.ursache || {}).warum).map(txt).filter(Boolean), neu = text.split(/\s*;\s*|,?\s+weil\s+/iu).map(ohneEnde).filter((x) => x && !da.some((y) => klein(y) === klein(x))), alle = [...da, ...neu], zeilen = [["Abweichung", nenn(v.n)], ...alle.map((x, i) => [`Warum ${i + 1}`, x])];
  if (!neu.length) return { halt: `Warum ist es passiert? ${bsp}`, zeilen };
  return { zeilen, offen: [alle.length < 5 ? `${alle.length === 1 ? "Das ist 1" : `Das sind ${alle.length}`} von 5 Warum. Weitere kannst du genauso sagen, sie kommen dazu.` : "Die fünf Warum sind vollständig."], schritt: schritt(o, NK_TUER.URSACHE, { id: v.n.id, warum: alle, ergebnis: txt((v.n.ursache || {}).ergebnis) || alle.at(-1) }, "Die Ursachen in den Vorgang eintragen") };
}
// ---- 4. une mesure est faite ; 5. ce qu'on voit depuis ; 6. la retirer -----------------------------------------------
async function erledigtLesen(o) {
  const bsp = "Zum Beispiel: Melde die Maßnahme in Hanau erledigt"; const { kopf, text } = teilen(o.satz); const v = await vorgang(o, kopf, bsp, { passt: (n) => lebend(n).some((m) => !m.gemeldetAm), leer: "Hier wartet keine Maßnahme mehr auf „erledigt“." }); if (v.halt) return v;
  const w = massnahmeWahl(kopf, v.n, (m) => !m.gemeldetAm, bsp, "Hier wartet keine Maßnahme mehr auf „erledigt“."); if (w.halt) return w; const m = w.m;
  return { zeilen: [["Abweichung", nenn(v.n)], ["Maßnahme", txt(m.text)], ["Verantwortlich", txt(m.verantwortlich) || "nicht eingetragen"], ...(text ? [["Dazu", ohneEnde(text)]] : [])], offen: ["Die Abweichung bleibt offen, bis die Wirksamkeit geprüft ist.", BLEIBT], schritt: schritt(o, NK_TUER.ERLEDIGT, { id: v.n.id, massnahmeId: m.id, text: ohneEnde(text) }, "Die Maßnahme erledigt melden") };
}
const WERT = [["schlechter", /\b(?:schlechter|verschlechtert|schlimmer)\b/iu], ["gleich", /\b(?:unverändert|gleich|keine\s+(?:veränderung|besserung)|nicht\s+besser)\b/iu], ["besser", /\b(?:besser|verbessert|behoben|wirkt|geholfen)\b/iu]];
async function ergebnisLesen(o) {
  const bsp = "Zum Beispiel: Trag das Ergebnis der Maßnahme in Hanau ein: besser, Kontrolle vor Ort am 23.12."; const { kopf, text } = teilen(o.satz); const v = await vorgang(o, kopf, bsp, { passt: (n) => lebend(n).some((m) => m.gemeldetAm), leer: "Erst wenn eine Maßnahme erledigt gemeldet ist, gibt es ein Ergebnis." }); if (v.halt) return v;
  const w = massnahmeWahl(kopf, v.n, (m) => m.gemeldetAm, bsp, "Erst wenn eine Maßnahme erledigt gemeldet ist, gibt es ein Ergebnis."); if (w.halt) return w; const { NK_ERGEBNIS_WORT, nkErgebnis } = await register();
  const t = text || kopf, e = (WERT.find(([, re]) => re.test(t)) || [])[0], beleg = ohneEnde(text.replace(/^(?:es\s+ist\s+|jetzt\s+)?(?:deutlich\s+|viel\s+|nicht\s+)?(?:besser|schlechter|schlimmer|unverändert|gleich(?:\s+geblieben)?|behoben)\b[,;.:]?\s*/iu, "").replace(/^(?:nachweis|beleg)\s*:?\s*/iu, "")), alt = nkErgebnis(w.m);
  const zeilen = [["Abweichung", nenn(v.n)], ["Maßnahme", txt(w.m.text)], ["Ergebnis", e ? NK_ERGEBNIS_WORT[e] : "fehlt"], ["Gesehen am", anzeigeTag(berlinTag(o.jetzt))], ["Nachweis", beleg || "fehlt"], ...(alt ? [["Bisher", NK_ERGEBNIS_WORT[alt.wert]]] : [])];
  if (!e || !beleg) return { halt: `Wily braucht das Ergebnis (besser, unverändert oder schlechter) und womit es belegt ist. ${bsp}`, zeilen };
  return { zeilen, offen: [alt ? "Das ersetzt das bisherige Ergebnis. Der Verlauf behält beide." : "Ein neues Ergebnis ersetzt später dieses."], schritt: schritt(o, NK_TUER.ERGEBNIS, { id: v.n.id, massnahmeId: w.m.id, ergebnis: e, beobachtetAm: berlinTag(o.jetzt), nachweis: beleg }, "Das Ergebnis an der Maßnahme eintragen") };
}
async function mZurueckLesen(o) {
  const bsp = "Zum Beispiel: Zieh die Maßnahme in Hanau zurück: doppelt eingetragen"; const { kopf, text } = teilen(o.satz); const v = await vorgang(o, kopf, bsp, { passt: (n) => lebend(n).length > 0, leer: "Zu dieser Abweichung steht keine Maßnahme." }); if (v.halt) return v;
  const w = massnahmeWahl(kopf, v.n, () => true, bsp, "Zu dieser Abweichung steht keine Maßnahme."); if (w.halt) return w; const grund = ohneEnde(text), zeilen = [["Abweichung", nenn(v.n)], ["Maßnahme", txt(w.m.text)], ["Grund", grund || "fehlt"]]; if (!grund) return { halt: `Warum wird die Maßnahme zurückgezogen? ${bsp}`, zeilen };
  return { zeilen, offen: [BLEIBT], schritt: schritt(o, NK_TUER.M_ZURUECK, { id: v.n.id, massnahmeId: w.m.id, grund }, "Die Maßnahme zurückziehen") };
}
const BIS = new RegExp(`\\b(?:bis|auf)\\s+(?:zum\\s+|den\\s+)?(${TAGWORT})(?=[\\s,;.:]|$)`, "iu"), UM = /\bum\s+(\d{1,2}|eine|einen|zwei|drei|vier)\s+(tage?|wochen?)\b/iu, ZAHL = { eine: 1, einen: 1, zwei: 2, drei: 3, vier: 4 };
/** « verlängern bis Donnerstag », gesagt an einem Donnerstag : der nächste (Z0, 26.12.2026). */
export const fristTag = (wort, jetzt) => { const iso = tagLesen(wort, jetzt); return iso && iso === berlinTag(jetzt) && /^\p{L}+tag$|^mittwoch$/iu.test(txt(wort)) ? berlinTagPlus(iso, 7) : iso; };
async function fristLesen(o) {
  const bsp = "Zum Beispiel: Verlängere die Frist der Maßnahme in Hanau um eine Woche"; const { kopf, text } = teilen(o.satz), leer = "Hier wartet keine Maßnahme mehr auf „erledigt“.", ohne = kopf.replace(BIS, " ").replace(UM, " ").replace(/\b(?:frist|verlänger\S*|verschieb\S*|spanne|termin)\b/giu, " ");
  const v = await vorgang(o, ohne, bsp, { passt: (n) => lebend(n).some((m) => !m.gemeldetAm), leer }); if (v.halt) return v; const w = massnahmeWahl(ohne, v.n, (m) => !m.gemeldetAm, bsp, leer); if (w.halt) return w;
  const heute = berlinTag(o.jetzt), alt = txt(w.m.frist), b = BIS.exec(o.satz), u = UM.exec(o.satz), z = u ? (ZAHL[klein(u[1])] || Number(u[1])) * (/^w/iu.test(u[2]) ? 7 : 1) : 0, frist = b ? fristTag(b[1], o.jetzt) : z ? berlinTagPlus(alt > heute ? alt : heute, z) : null;
  const zeilen = [["Abweichung", nenn(v.n)], ["Maßnahme", txt(w.m.text)], ["Bisher bis", alt ? anzeigeTag(alt) : "nicht eingetragen"], ["Neu bis", frist ? anzeigeTag(frist) : "fehlt"], ...(text ? [["Grund", ohneEnde(text)]] : [])]; if (!frist) return { halt: b ? "Dieser Tag ist schon vorbei, oder es gibt ihn nicht." : `Bis wann? ${bsp}`, zeilen }; if (frist < heute) return { halt: "Dieser Tag ist schon vorbei.", zeilen }; if (frist === alt) return { halt: "Diese Frist steht schon da.", zeilen };
  return { zeilen, schritt: schritt(o, NK_TUER.FRIST, { id: v.n.id, massnahmeId: w.m.id, frist, vorher: alt, grund: ohneEnde(text) }, "Die neue Frist an der Maßnahme eintragen") };
}
// ---- 7. demander une explication à une personne ; 8. retirer la question ---------------------------------------------
async function fragenLesen(o) {
  const bsp = "Zum Beispiel: Fordere eine Erklärung von Max Muster zu Hanau an: Warum fehlte die Absperrung?"; const { kopf, text } = teilen(o.satz); const { personen, mehrdeutig } = personenImSatz(kopf, maVon(o.welt)); if (mehrdeutig.length) return { halt: homonym(mehrdeutig) };
  const p = personen.length === 1 ? personen[0] : null, ohne = p ? kopf.replace(new RegExp(p.name.split(/\s+/u).map((x) => x.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&")).join("|"), "giu"), " ") : kopf; const m = text ? await vorgang(o, `${ohne} ${text}`, bsp) : null, v = m && m.n ? m : await vorgang(o, ohne, bsp); if (v.halt) return v;   // la Baustelle est souvent dans la question : « warum der Zaun in … gefehlt hat »
  const frage = text || (p && /erklärung|stellungnahme/iu.test(o.satz) ? "Wie kam es dazu?" : ""), zeilen = [["Abweichung", nenn(v.n)], ["Person", p ? p.name : "fehlt"], ["Frage", frage || "fehlt"]]; if (!p || !frage) return { halt: `Wily braucht eine Person und die Frage. ${bsp}`, zeilen };
  if (L(v.n.erklaerungen).some((e) => e && !e.zurueckgezogenAm && !e.antwortAm && txt(e.frage) === frage && (e.maId === p.maId || klein(e.name) === klein(p.name)))) return { halt: "Diese Frage wartet schon auf die Antwort.", zeilen };
  return { zeilen, offen: [`${p.name} sieht nur diese Frage, nicht den Vorgang.`], schritt: schritt(o, NK_TUER.FRAGEN, { id: v.n.id, maId: p.maId, name: p.name, frage, ruf: rufNeu() }, `Die Frage an ${p.name} schicken`) };
}
async function fZurueckLesen(o) {
  const bsp = "Zum Beispiel: Zieh die Frage an Max Muster zurück: hat sich geklärt"; const { kopf, text } = teilen(o.satz); const wartet = (e) => e && !e.antwortAm && !e.zurueckgezogenAm; const { personen } = personenImSatz(kopf, maVon(o.welt)), p = personen.length === 1 ? personen[0] : null;
  const seine = (e) => wartet(e) && (!p || e.maId === p.maId || klein(e.name) === klein(p.name)); const v = await vorgang(o, p ? kopf.replace(p.name, " ") : kopf, bsp, { passt: (n) => L(n.erklaerungen).some(seine), leer: "Hier wartet keine Frage auf eine Antwort." }); if (v.halt) return v;
  const l = L(v.n.erklaerungen).filter(seine); if (l.length !== 1) return { halt: `An wen ging die Frage? ${bsp}`, zeilen: l.map((e) => [txt(e.name), txt(e.frage)]) }; const grund = ohneEnde(text), zeilen = [["Abweichung", nenn(v.n)], ["Person", txt(l[0].name)], ["Frage", txt(l[0].frage)], ["Grund", grund || "fehlt"]];
  if (!grund) return { halt: `Warum wird die Frage zurückgezogen? ${bsp}`, zeilen }; return { zeilen, offen: [BLEIBT], schritt: schritt(o, NK_TUER.F_ZURUECK, { id: v.n.id, erklaerungId: l[0].id, grund }, "Die Frage zurückziehen") };
}
// ---- 9. la Wirksamkeit ; 10. fermer ; 11. rouvrir ----------------------------------------------------------------------
async function wirksamLesen(o) {
  const bsp = "Zum Beispiel: Prüfe die Wirksamkeit in Hanau: wirksam, Kontrolle vor Ort"; const { kopf, text } = teilen(o.satz); const v = await vorgang(o, kopf, bsp); if (v.halt) return v; const { nkAlleMassnahmenGemeldet } = await register(); const l = lebend(v.n), offen = l.filter((m) => !m.gemeldetAm);
  const t = klein(`${text} ${text ? "" : kopf}`), nicht = /\b(?:nicht\s+wirksam|unwirksam|wirkt\s+nicht|nicht\s+geholfen)\b/u.test(t) || /\bnicht\s+wirksam\b/u.test(klein(kopf)), ja = !nicht && (/\b(?:wirksam|wirkt|geholfen|in\s+ordnung)\b/u.test(t) || /\b(?:ist|sind|waren?)\s+wirksam\b/u.test(klein(kopf)));
  const beleg = ohneEnde(text.replace(/^(?:nicht\s+)?(?:wirksam|unwirksam)\b[,;.:]?\s*/iu, "").replace(/^(?:nachweis|beleg)\s*:?\s*/iu, "")), zeilen = [["Abweichung", nenn(v.n)], ...(l.length ? [["Maßnahmen", kurz(l.map((m) => txt(m.text)), 4)]] : []), ["Wirksam", nicht ? "nein" : ja ? "ja" : "fehlt"], ["Nachweis", beleg || "fehlt"]];
  if (!l.length) return { halt: "Hier steht noch keine Maßnahme. Zum Beispiel: Lege eine Maßnahme zu Hanau an: Absperrung erneuern, Max Muster, bis 15.01.2027", zeilen }; if (!nkAlleMassnahmenGemeldet(v.n)) return { halt: `Noch nicht erledigt gemeldet: ${kurz(offen.map((m) => txt(m.text)), 3)}. Danach lässt sich die Wirksamkeit prüfen.`, zeilen };
  if (!(ja || nicht) || !beleg) return { halt: `Wily braucht „wirksam“ oder „nicht wirksam“ und den Nachweis. ${bsp}`, zeilen };
  return { zeilen, offen: [nicht ? "Die Abweichung bleibt offen, bis eine neue Maßnahme wirkt." : "Danach lässt sich die Abweichung schließen."], schritt: schritt(o, NK_TUER.WIRKSAM, { id: v.n.id, wirksam: ja, nachweis: beleg }, "Die Prüfung der Wirksamkeit eintragen") };
}
/** Le pas qui manque avant la clôture, et la phrase qui le fait. */
export function naechsterSchritt(n, { nkSchritteVorAbschluss, nkFehlendeSchritte, NK_FEHLT_WORT }) {
  const wo = ortVon(n) || `„${txt(n.titel)}“`, fehlt = nkFehlendeSchritte(n).filter((k) => k !== "abschluss"), SAG = { bewertung: `Bewerte die Abweichung in ${wo} als mittel und nicht wesentlich`, sofortmassnahme: `Halte die Sofortmaßnahme zu ${wo} fest: …`, ursache: `Halte die Ursache zu ${wo} fest: …`, ursache_unvollstaendig: `Halte die Ursache zu ${wo} fest: …`,
    massnahmen: `Lege eine Maßnahme zu ${wo} an: …, Name, bis Freitag`, korrektur: `Melde die Maßnahme in ${wo} erledigt`, wirksamkeit: `Prüfe die Wirksamkeit in ${wo}: wirksam, …` };
  const ausnahme = fehlt.length > 0 && fehlt.every((k) => nkSchritteVorAbschluss(n).includes(k)); return { fehlt: fehlt.map((k) => NK_FEHLT_WORT[k] || k), sag: fehlt.length ? SAG[fehlt[0]] || "" : "", ausnahme };
}
async function schliessenLesen(o) {
  const bsp = "Zum Beispiel: Schließ die Abweichung in Hanau"; const { kopf, text } = teilen(o.satz); const v = await vorgang(o, kopf, bsp); if (v.halt) return v; const n = v.n, nk = await register(); const a = /(?:^|[\s,;])ausnahme\s*:?\s*(.+)$/iu.exec(text), grund = a ? ohneEnde(a[1]) : "", satz = ohneEnde(a ? text.slice(0, a.index) : text);
  const zeilen = [["Abweichung", nenn(n)], ["Maßnahmen", kurz(lebend(n).map((m) => txt(m.text)), 4) || "keine"]]; const r = naechsterSchritt(n, nk);
  if (n.wirksamkeit && !nk.nkWirksamkeitVeraltet(n) && n.wirksamkeit.wirksam !== true) return { halt: "Die Maßnahme war nicht wirksam. Erst wenn eine neue Maßnahme wirkt, lässt sich die Abweichung schließen.", zeilen };
  if (r.fehlt.length && !(r.ausnahme && grund)) return { halt: `Das fehlt noch: ${r.fehlt.join(", ")}. Sag als Nächstes: ${r.sag}${r.ausnahme ? `. Oder mit Grund ohne diese Schritte: Schließ die Abweichung in ${ortVon(n)}: Ausnahme: …` : ""}`, zeilen };
  return { zeilen: [...zeilen, ["Nachweis", txt(n.wirksamkeit.nachweis)], ...(satz ? [["Dazu", satz]] : []), ...(r.fehlt.length ? [["Ausnahme", `${r.fehlt.join(", ")}: ${grund}`]] : [])], schritt: schritt(o, NK_TUER.SCHLIESSEN, { id: n.id, text: satz, ausnahme: r.fehlt.length ? grund : "" }, "Die Abweichung schließen") };
}
async function oeffnenLesen(o) {
  const bsp = "Zum Beispiel: Öffne die Abweichung in Hanau wieder: Der Zaun ist wieder umgefallen"; const { kopf, text } = teilen(o.satz); const v = await vorgang(o, kopf, bsp, { zu: true }); if (v.halt) return v; const grund = ohneEnde(text), zeilen = [["Abweichung", nenn(v.n)], ["Geschlossen am", anzeigeTag(berlinTag(new Date(v.n.abschluss.am)))], ["Grund", grund || "fehlt"]];
  if (!grund) return { halt: `Warum wird sie wieder geöffnet? ${bsp}`, zeilen }; return { zeilen, offen: ["Die Wirksamkeit ist danach neu zu prüfen."], schritt: schritt(o, NK_TUER.OEFFNEN, { id: v.n.id, grund }, "Die Abweichung wieder öffnen") };
}

const SACHE = "(?:abweichung|mangel|mängel)", VERB = "^(?:bitte\\s+)?", G = (id, titel, recht, re, lesen) => ({ id, titel, auftrag: "aufgabe-zuweisen", ansichten: ["abweichungen"], recht: [recht], re, lesen });
export const NK_GESTEN = Object.freeze([
  G("nk-bewerten", "Abweichung bewerten", "nichtkonformitaet", new RegExp(`${VERB}(?:bewerte?|stuf\\S*)\\s+.*${SACHE}`, "iu"), bewertenLesen),
  G("nk-sofort", "Sofortmaßnahme festhalten", "nichtkonformitaet_massnahme", /^(?:bitte\s+)?(?:halte?|trag|erfass|schreib|notier|leg|melde?)\S*\s+.*sofortma(?:ß|ss)nahme|^sofortma(?:ß|ss)nahme\b.*:\s/iu, sofortLesen),
  G("nk-ursache", "Ursachen festhalten", "nichtkonformitaet", /^(?:bitte\s+)?(?:halte?|trag|erfass|schreib|notier)\S*\s+(?:.*\s)?ursachen?(?=\s|:|$)|^ursachen?\s+(?:der|des|zu|für|in)\s.*:\s/iu, ursacheLesen),
  G("nk-ergebnis", "Ergebnis der Maßnahme", "nichtkonformitaet_massnahme", /^(?:bitte\s+)?(?:halte?|trag|erfass|schreib|notier)\S*\s+(?:.*\s)?ergebnis\s+(?:der|zur|von|für)\s+(?:.*\s)?ma(?:ß|ss)nahmen?(?=\s|:|$)/iu, ergebnisLesen),
  G("nk-m-zurueck", "Maßnahme zurückziehen", "nichtkonformitaet_massnahme", /^(?:bitte\s+)?(?:zieh|nimm)\S*\s+(?:.*\s)?ma(?:ß|ss)nahme\b.*\bzurück(?=[\s:.!]|$)/iu, mZurueckLesen),
  G("nk-f-zurueck", "Frage zurückziehen", "nichtkonformitaet", /^(?:bitte\s+)?(?:zieh|nimm)\S*\s+(?:die\s+)?(?:frage|bitte\s+um\s+erklärung|erklärung)\b.*\bzurück(?=[\s:.!]|$)/iu, fZurueckLesen),
  G("nk-frist", "Frist der Maßnahme ändern", "nichtkonformitaet_massnahme", /^(?:bitte\s+)?(?:verlänger|verschieb|setz|änder|gib)\S*\s+(?:.*\s)?(?:frist|termin)\b.*\b(?:ma(?:ß|ss)nahme|abweichung)|^(?:bitte\s+)?(?:verlänger|verschieb|setz|änder|gib)\S*\s+(?:.*\s)?(?:ma(?:ß|ss)nahme|abweichung)\b.*\bfrist\b|^(?:bitte\s+)?(?:verlänger|verschieb)\S*\s+(?:.*\s)?ma(?:ß|ss)nahme(?=\s|:|$)|^(?:bitte\s+)?gib\S*\s+der\s+ma(?:ß|ss)nahme\s.*\bmehr\s+zeit/iu, fristLesen),
  G("nk-fragen", "Erklärung anfordern", "nichtkonformitaet", /^(?:bitte\s+)?(?:forder|hol|verlang|erbitt)\S*\s+(?:.*\s)?(?:erklärung|stellungnahme)(?=\s|:|$)|^(?:bitte\s+)?frag\S*\s+(?!alle\b|jeden\b|wer\b|ob\b)[^:]*\b(?:abweichung|mangel)\b[^:]*:\s+\S/iu, fragenLesen),
  G("nk-wirksam", "Wirksamkeit prüfen", "nichtkonformitaet", /^(?:bitte\s+)?(?:prüf|trag|halte?|bestätig|erfass)\S*\s+(?:.*\s)?wirksamkeit(?=\s|:|$)|^(?:die\s+)?ma(?:ß|ss)nahmen?\s+.*\b(?:ist|sind|war|waren)\s+(?:nicht\s+)?(?:un)?wirksam(?=[\s:,.!]|$)/iu, wirksamLesen),
  G("nk-erledigt", "Maßnahme erledigt melden", "nichtkonformitaet_massnahme", /^(?:bitte\s+)?(?:meld|setz|hak|markier)\S*\s+(?:.*\s)?ma(?:ß|ss)nahme\b.*\b(?:erledigt|fertig|ab)(?=[\s:.!]|$)|^(?:die\s+)?ma(?:ß|ss)nahme\s+.*\bist\s+(?:erledigt|fertig|gemacht|durchgeführt)(?=[\s:.!]|$)/iu, erledigtLesen),
  G("nk-oeffnen", "Abweichung wieder öffnen", "nichtkonformitaet_abschluss", new RegExp(`${VERB}(?:öffne|oeffne|mach)\\S*\\s+(?:.*\\s)?${SACHE}\\b.*\\bwieder(?:\\s+auf)?(?=[\\s:.!]|$)`, "iu"), oeffnenLesen),
  G("nk-schliessen", "Abweichung schließen", "nichtkonformitaet_abschluss", new RegExp(`${VERB}(?:schlie(?:ß|ss)|mach|beend)\\S*\\s+(?:.*\\s)?${SACHE}(?=[\\s:.!]|$)(?!.*\\bwieder\\b)|${VERB}(?:erledig)\\S*\\s+(?:.*\\s)?${SACHE}`, "iu"), schliessenLesen),
]);

export function nkTueren() {
  const repo = async () => (await register()).nichtkonformitaetenRepository;
  const tun = (porte) => async ({ profil, ruf, von: wer, ergebnis: vorher, ...a } = {}) => {
    const r = await (await repo())[GESTE[porte]]({ ...a, ...(ruf ? { clientRequestId: ruf } : {}), von: wer, drole: profil }); if (!r || r.refus) return nein(txt(r && r.refus && r.refus.code) || "nein", txt(r && r.refus && r.refus.text) || "Das Register hat das nicht angenommen.");
    const e = r.erklaerung || (r.zusatz || {}).erklaerung || (porte === NK_TUER.FRAGEN ? L((r.nichtkonformitaet || {}).erklaerungen).filter((x) => x && x.name === a.name && x.frage === a.frage).at(-1) : null);
    return { ok: true, id: (e && e.id) || a.id };
  };
  return {
    ...Object.fromEntries(Object.keys(GESTE).map((p) => [p, p === NK_TUER.ERGEBNIS ? async ({ ergebnis, ...a } = {}) => { const r = await (await repo()).ergebnisFesthalten({ id: a.id, massnahmeId: a.massnahmeId, ergebnis, beobachtetAm: a.beobachtetAm, nachweis: a.nachweis, von: a.von, drole: a.profil }); return !r || r.refus ? nein(txt(r && r.refus && r.refus.code) || "nein", txt(r && r.refus && r.refus.text)) : { ok: true, id: a.id }; } : tun(p)])),
    massnahmeFristWeg: async ({ id, massnahmeId, vorher, profil, von: wer } = {}) => { const r = await (await repo()).fristSetzen({ id, massnahmeId, frist: vorher, grund: RUECKNAHME, von: wer, drole: profil }); return r.refus ? nein(r.refus.code, r.refus.text) : { ok: true }; },
    abweichungSchliessenWeg: async ({ id, profil, von: wer } = {}) => { const r = await (await repo()).wiedereroeffnen({ id, grund: RUECKNAHME, von: wer, drole: profil }); return r.refus ? nein(r.refus.code, r.refus.text) : { ok: true, hinweis: "Die Abweichung ist wieder offen. Die Wirksamkeit ist neu zu prüfen." }; },
    erklaerungAnfordernWeg: async ({ id, profil, von: wer, ergebnis } = {}) => { const r = await (await repo()).erklaerungZurueckziehen({ id, erklaerungId: (ergebnis || {}).id, grund: RUECKNAHME, von: wer, drole: profil }); return r.refus ? nein(r.refus.code, r.refus.text) : { ok: true }; },
  };
}
