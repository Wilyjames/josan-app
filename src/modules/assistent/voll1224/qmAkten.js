// WILY UND DIE FREIGABE, DER BEFUND, DAS DOSSIER (Z3, 25.12.2026 ; ordre du Chef : tout bouton de l'app peut être dit). Clé `josan:zwilling_eins_1223`, appelé par projekt.js (QM_VOR).
// QM-Freigabe der Kontrolle (erteilen, zurückziehen), Befund der Wirtschaft (Aufgabe anlegen, abschließen), Dossier (Lösung bestätigen, weitergeben, aufschieben). La porte est celle de l'écran, qui juge le droit.
import { txt, klein, nein, RUECKNAHME, abteilungIm, tagLesen, TAGWORT } from "../handelnBueroHilfe.js"; import { DROLE_LABEL } from "../../../lib/roles.js"; import { euro } from "../../../lib/format.js";
import { anzeigeTag, berlinTag } from "../../../lib/dates.js"; import { teilen, ohneEnde, enthaelt, lies } from "./projektHilfe.js";

export const QA_TUER = Object.freeze({ FREIGABE: "qmFreigabeErteilen", FREIGABE_WEG: "qmFreigabeZurueck", B_AUFGABE: "befundAufgabe", B_ZU: "befundAbschliessen", D_LOESUNG: "dossierLoesung", D_WEITER: "dossierWeitergeben", D_SPAETER: "dossierAufschieben" });
const L = (x) => (Array.isArray(x) ? x : []), ungelesen = (was) => ({ halt: `${was} nicht gelesen. Es wird nichts geändert.` }), schritt = (porte, args, text) => ({ porte, args, text });
const freigabe = () => import("../../projekte/qmFreigabe.js"), befunde = () => import("../../statistik/befunde.js"), dossiers = () => import("../../smart/dossierRepository.js"), bestand = () => import("../../../lib/smart/dossierBestand.js");
export const AKTEN_LESEN = Object.freeze({ qaFreigaben: () => lies("state:qm_freigaben", {}), qaBefunde: async () => { const s = await lies("state:statistik_befunde", {}); return s && L(s.befunde); }, qaDossiers: async () => { const l = await lies("state:dossiers", []); return l && L(l); } });
const NUMMER = /\b(?:nummer|nr\.?)\s*(\d{1,2})\b/iu, LEER = /^(?:die|der|das|den|dem|ein|eine|einen|für|zum|zur|von|mit|bei|auf|und|ist|bitte|befund|befunds|dossier|dossiers|aufgabe|lösung|nummer|schließ\p{L}*|bestätig\p{L}*|gib|geb|weiter|schieb\p{L}*|verschieb\p{L}*|leg|lege|mach|ergebnis|nachher|jetzt|an)$/u;
const worte = (s) => klein(s).split(/[^\p{L}\p{N}]+/u).filter((w) => w.length >= 3 && !LEER.test(w));
/** Une seule chose de la liste, par les mots dits ou par « Nummer 2 ». */
export function eins(kopf, l, wort, bsp, leer) {
  if (!l.length) return { halt: leer }; const w = worte(kopf), z = l.map((x) => ({ x, n: w.filter((y) => enthaelt(wort(x), y)).length })), max = Math.max(...z.map((y) => y.n)), t = z.filter((y) => y.n === max).map((y) => y.x), nr = NUMMER.exec(kopf);
  if (nr && t[Number(nr[1]) - 1]) return { x: t[Number(nr[1]) - 1] }; if (t.length === 1 && (max > 0 || !w.length)) return { x: t[0] };
  return { halt: `${max > 0 ? "Mehrere passen. Nenn die Nummer." : "Welche Sache meinst du?"} ${bsp}`, zeilen: (max > 0 ? t : l).slice(0, 5).map((x, i) => [`Nummer ${i + 1}`, wort(x)]) };
}
// ---- 1. la libération du modèle de contrôle --------------------------------------------------------------------------------
async function freigabeStand(o) { const roh = await o.lesen.qaFreigaben(); if (!roh) return ungelesen("Die QM-Freigabe ist"); const m = await freigabe(), [id, def] = Object.entries(m.QM_VORLAGEN)[0]; return { id, def, da: m.freigabeVon(roh, id), text: m.freigabeAlsText }; }
async function freigebenLesen(o) {
  const s = await freigabeStand(o); if (s.halt) return s; const zeilen = [["Vorlage", s.def.titel], ["Version", s.def.version]]; if (s.da && s.da.version === s.def.version) return { halt: `Diese Version ist schon freigegeben: ${s.text(s.da)}.`, zeilen };
  return { zeilen, offen: ["Danach ist eine interne Kontrolle mit dieser Vorlage gültig. Geschäftsführung, Teamleitung und Qualität bekommen Bescheid."], schritt: schritt(QA_TUER.FREIGABE, { vorlage: s.id, version: s.def.version, drole: o.kontext.drole }, "Die Vorlage freigeben") };
}
async function freigabeWegLesen(o) {
  const bsp = "Zum Beispiel: Zieh die QM-Freigabe zurück: neue Fassung kommt", s = await freigabeStand(o); if (s.halt) return s; if (!s.da) return { halt: "Diese Vorlage ist nicht freigegeben." }; const grund = ohneEnde(teilen(o.satz).text), zeilen = [["Vorlage", s.def.titel], ["Freigabe", s.text(s.da)], ["Grund", grund || "fehlt"]];
  return grund ? { zeilen, offen: ["Bis zur neuen Freigabe zählt eine Kontrolle mit dieser Vorlage nicht als freigegeben."], schritt: schritt(QA_TUER.FREIGABE_WEG, { vorlage: s.id, version: s.da.version, grund, drole: o.kontext.drole }, "Die Freigabe zurückziehen") } : { halt: `Warum wird die Freigabe zurückgezogen? ${bsp}`, zeilen };
}
// ---- 2. le Befund de la rentabilité ----------------------------------------------------------------------------------------
const befundWort = (b) => [txt(b.baustelle), txt(b.titel)].filter(Boolean).join(": "), OFFEN = (b) => b && !["abgeschlossen", "zurueckgenommen"].includes(b.status);
async function befundAufgabeLesen(o) {
  const l = await o.lesen.qaBefunde(); if (!l) return ungelesen("Die Befunde sind"); const r = eins(teilen(o.satz).kopf, l.filter((b) => OFFEN(b) && !b.aufgabeId), befundWort, "Zum Beispiel: Leg eine Aufgabe zum Befund in Hanau an", "Jeder offene Befund hat schon eine Aufgabe."); if (r.halt) return r; const b = r.x;
  return { zeilen: [["Befund", befundWort(b)], ["Bekommt", DROLE_LABEL[b.besitzerRolle] || txt(b.besitzerRolle)], ["Bis", anzeigeTag(b.frist)], ["Nachweis", txt(b.nachweis)]], schritt: schritt(QA_TUER.B_AUFGABE, { id: b.id }, "Die Aufgabe anlegen") };
}
const BETRAG = /(-|minus\s*)?(\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?|\d+(?:,\d{1,2})?)\s*(?:€|euro\b|eur\b)/iu;
async function befundZuLesen(o) {
  const bsp = "Zum Beispiel: Schließ den Befund in Hanau ab: Ergebnis nachher 1.150,50 €", l = await o.lesen.qaBefunde(); if (!l) return ungelesen("Die Befunde sind"); const { kopf, text } = teilen(o.satz), r = eins(kopf, l.filter(OFFEN), befundWort, bsp, "Es gibt keinen offenen Befund."); if (r.halt) return r;
  const b = r.x, m = BETRAG.exec(text), wert = m ? Number(m[2].replace(/\./gu, "").replace(",", ".")) * (m[1] ? -1 : 1) : null, zeilen = [["Befund", befundWort(b)], ["Vorher", b.vorherWert == null ? "nicht gemessen" : euro(b.vorherWert)], ["Nachher", wert == null ? "fehlt" : euro(wert)], ["Nachweis", txt(b.nachweis)]];
  if (b.vorherWert == null) return { halt: "Zu diesem Befund steht kein Ergebnis von vorher. Ohne diese Zahl lässt sich die Wirkung nicht messen.", zeilen }; if (wert == null) return { halt: `Wily braucht das Ergebnis nachher in Euro. ${bsp}`, zeilen };
  return { zeilen, schritt: schritt(QA_TUER.B_ZU, { id: b.id, nachherWert: wert, grund: `Korrektur nachgewiesen: ${txt(b.nachweis)}` }, "Den Befund abschließen") };
}
// ---- 3. le Dossier -------------------------------------------------------------------------------------------------------------
const dossierWort = (d) => [txt((d.fakt || {}).baustelle), txt((d.fakt || {}).text) || `Dossier ${d.nr || ""}`].filter(Boolean).join(": ");
async function dossier(o, kopf, bsp, leer, passt = () => true) { const l = await o.lesen.qaDossiers(); if (!l) return ungelesen("Die Dossiers sind"); const { dossierSichtbar, DOSSIER_STAND } = await bestand(); return eins(kopf, l.filter((d) => d && d.stand !== DOSSIER_STAND.ERLEDIGT && dossierSichtbar(d, o.kontext.drole) && passt(d)), dossierWort, bsp, leer); }
async function loesungLesen(o) {
  const { kopf, text } = teilen(o.satz), r = await dossier(o, kopf, "Zum Beispiel: Bestätige die Lösung im Dossier Hanau", "In keinem offenen Dossier wartet eine Lösung auf die Bestätigung.", (d) => !!d.loesung); if (r.halt) return r; const d = r.x;
  return { zeilen: [["Dossier", dossierWort(d)], ["Gelöst seit", anzeigeTag(berlinTag((d.loesung || {}).festgestelltAm) || "") || "nicht eingetragen"], ...(ohneEnde(text) ? [["Dazu", ohneEnde(text)]] : [])], offen: ["Das Dossier ist danach erledigt."], schritt: schritt(QA_TUER.D_LOESUNG, { id: d.id, version: d.version, text: ohneEnde(text) || null, rolle: o.kontext.drole }, "Die Lösung bestätigen") };
}
async function weiterLesen(o) {
  const bsp = "Zum Beispiel: Gib das Dossier Hanau an die Verwaltung weiter: bitte Beleg nachreichen", { kopf, text } = teilen(o.satz), nach = /\s+an\s+(?:die|den|das)\s+(.+)$/iu.exec(kopf), an = nach && abteilungIm(nach[1]), r = await dossier(o, nach ? kopf.slice(0, nach.index) : kopf, bsp, "Du hast kein offenes Dossier."); if (r.halt) return r; const zeilen = [["Dossier", dossierWort(r.x)], ["An", an ? DROLE_LABEL[an] || an : "fehlt"], ...(ohneEnde(text) ? [["Dazu", ohneEnde(text)]] : [])];
  if (!an) return { halt: `An welche Abteilung? ${bsp}`, zeilen }; return { zeilen, offen: ["Die Abteilung bekommt eine Meldung und sieht das Dossier. Das lässt sich nicht zurückholen."], schritt: schritt(QA_TUER.D_WEITER, { id: r.x.id, version: r.x.version, an, anLabel: DROLE_LABEL[an] || an, notiz: ohneEnde(text) || null, rolle: o.kontext.drole }, "Das Dossier weitergeben") };
}
const AUF = new RegExp(`\\b(?:auf|bis)\\s+(?:zum\\s+|den\\s+)?(${TAGWORT})(?=[\\s,;.:]|$)`, "iu");
async function spaeterLesen(o) {
  const bsp = "Zum Beispiel: Verschieb das Dossier Hanau auf Montag: Kunde meldet sich", { kopf, text } = teilen(o.satz), t = AUF.exec(kopf), bis = t && tagLesen(t[1], o.jetzt), r = await dossier(o, t ? kopf.replace(t[0], " ") : kopf, bsp, "Du hast kein offenes Dossier."); if (r.halt) return r;
  const grund = ohneEnde(text), zeilen = [["Dossier", dossierWort(r.x)], ["Kommt wieder", bis ? anzeigeTag(bis) : "fehlt"], ["Grund", grund || "fehlt"]]; if (!bis || !grund) return { halt: `Wily braucht den Tag und den Grund. ${bsp}`, zeilen }; if (bis <= berlinTag(o.jetzt)) return { halt: "Der Tag muss nach heute liegen.", zeilen };
  return { zeilen, schritt: schritt(QA_TUER.D_SPAETER, { id: r.x.id, version: r.x.version, bis, grund, rolle: o.kontext.drole }, "Das Dossier verschieben") };
}
const FRAGE = /\?$|^(?:wer|was|wie|wo|wann|welche\w*|warum|wieso|weshalb|gibt|ist|sind|hat|haben|zeig\w*)\b/iu, G = (id, titel, ansichten, recht, re, lesen) => ({ id, titel, auftrag: "aufgabe-zuweisen", ansichten, recht, re: { test: (s) => !FRAGE.test(txt(s)) && re.test(s) }, lesen });
const VORLAGE = "(?:qm-?\\s?freigabe|freigabe\\s+(?:der\\s+)?(?:vorlage|kontrolle|kontrollvorlage))";
export const AKTEN_GESTEN = Object.freeze([
  G("qa-freigabe-weg", "QM-Freigabe zurückziehen", null, ["qm_freigabe"], new RegExp(`^(?:bitte\\s+)?(?:zieh|nimm|widerruf)\\p{L}*\\s+(?:die\\s+)?${VORLAGE}\\b`, "iu"), freigabeWegLesen),
  G("qa-freigabe", "QM-Freigabe erteilen", null, ["qm_freigabe"], new RegExp(`^(?:bitte\\s+)?(?:erteil|gib|mach|setz)\\p{L}*\\s+(?:die\\s+)?${VORLAGE}\\b|^(?:bitte\\s+)?gib\\s+(?:die\\s+)?(?:kontrollvorlage|vorlage\\s+(?:der|für\\s+die)\\s+(?:interne[nr]?\\s+)?(?:baustellen)?kontrolle)\\s+frei\\b`, "iu"), freigebenLesen),
  G("qa-befund-aufgabe", "Aufgabe zum Befund", ["defizit"], ["kosten"], /^(?:bitte\s+)?(?:leg|erstell|mach)\p{L}*\s+(?:eine\s+)?aufgabe\s+.*\bbefund\b|^(?:bitte\s+)?mach\s+aus\s+dem\s+befund\b.*\baufgabe\b/iu, befundAufgabeLesen),
  G("qa-befund-zu", "Befund abschließen", ["defizit"], ["kosten"], /^(?:bitte\s+)?(?:schließ|schliess|beend)\p{L}*\s+(?:den\s+)?befund\b/iu, befundZuLesen),
  G("qa-dossier-loesung", "Lösung im Dossier bestätigen", null, ["dossier"], /^(?:bitte\s+)?bestätig\p{L}*\s+(?:die\s+)?lösung\b.*\bdossier\b|^(?:bitte\s+)?bestätig\p{L}*\s+(?:das\s+)?dossier\b/iu, loesungLesen),
  G("qa-dossier-weiter", "Dossier weitergeben", null, ["dossier"], /^(?:bitte\s+)?(?:gib|geb\p{L}*|reich\p{L}*|schick\p{L}*|leit\p{L}*)\s+(?:das\s+)?dossier\b.*\ban\s+(?:die|den|das)\s/iu, weiterLesen),
  G("qa-dossier-spaeter", "Dossier verschieben", null, ["dossier"], /^(?:bitte\s+)?(?:verschieb|schieb|vertag)\p{L}*\s+(?:das\s+)?dossier\b/iu, spaeterLesen),
]);

const mit = (f) => async (a = {}) => { try { const r = await f(a); return r && r.refus ? nein(txt(r.refus.code) || "nein", txt(r.refus.text) || "Die App hat das nicht angenommen.") : { ok: true, id: a.id || a.vorlage }; } catch (e) { return nein("nein", txt(e && e.message) || "Die App hat das nicht angenommen."); } };
const F = async () => (await freigabe()).qmFreigabeRepository, B = async () => (await befunde()).befundRepository, D = async () => (await dossiers()).dossierRepository;
export const aktenTueren = () => ({
  [QA_TUER.FREIGABE]: mit(async (a) => (await F()).freigabeErteilen({ vorlage: a.vorlage, version: a.version, von: a.von, drole: a.drole })), qmFreigabeErteilenWeg: mit(async (a) => (await F()).freigabeZurueckziehen({ vorlage: a.vorlage, grund: RUECKNAHME, von: a.von, drole: a.drole })),
  [QA_TUER.FREIGABE_WEG]: mit(async (a) => (await F()).freigabeZurueckziehen({ vorlage: a.vorlage, grund: a.grund, von: a.von, drole: a.drole })), qmFreigabeWieder: mit(async (a) => (await F()).freigabeErteilen({ vorlage: a.vorlage, version: a.version, von: a.von, drole: a.drole })),
  [QA_TUER.B_AUFGABE]: mit(async (a) => (await B()).aufgabeVerknuepfen({ id: a.id, akteur: a.von })), befundAufgabeWeg: mit(async (a) => (await B()).aufgabeTrennen({ id: a.id, grund: RUECKNAHME, akteur: a.von })),
  [QA_TUER.B_ZU]: mit(async (a) => (await B()).befundAbschliessen({ id: a.id, nachherWert: a.nachherWert, grund: a.grund, akteur: a.von })), befundWiederAuf: mit(async (a) => (await B()).befundWiedereroeffnen({ id: a.id, grund: RUECKNAHME, akteur: a.von })),
  [QA_TUER.D_LOESUNG]: mit(async (a) => (await D()).loesungBestaetigen({ id: a.id, version: a.version, text: a.text, wer: a.von, rolle: a.rolle })), [QA_TUER.D_WEITER]: mit(async (a) => (await D()).weitergeben({ id: a.id, version: a.version, an: a.an, anLabel: a.anLabel, notiz: a.notiz, wer: a.von, rolle: a.rolle })),
  [QA_TUER.D_SPAETER]: mit(async (a) => (await D()).aufschieben({ id: a.id, version: a.version, bis: a.bis, grund: a.grund, wer: a.von, rolle: a.rolle })), dossierWiederOffen: mit(async (a) => (await D()).wiederOeffnen({ id: a.id, grund: RUECKNAHME, wer: a.von, rolle: a.rolle })),
});
