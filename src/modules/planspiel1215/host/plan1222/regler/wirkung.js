// ============================================================
//  PLAN 1222 · REGLER — L'EFFET D'UN RÉGLAGE AVANT DE VALIDER (contrat : ./_vertrag.js, Wirkung). N'ÉCRIT RIEN.
//  Une Frist se rejoue sur les cas réels des quatre dernières semaines (zwilling_frist_wirkung : cas ET heures ; à défaut
//  zwilling_hebel_rejeu : cas seuls ; une étape : zwilling_regler_ziel). Un Ziel se calcule sur l'état commun (stand).
//  Le reste rend ce que l'app sait compter ; ce qu'elle ne sait pas compter est dit, jamais chiffré.
//  Une Frist plus courte ne « gagne » pas d'heures : elle fait remarquer PLUS TÔT des heures en retard. `stunden.sinn` le dit :
//    "frueher_bemerkt" : heures de cas en retard, remarquées avec cette Frist (differenz + = davantage remarquées)
//    "ziel"            : le Ziel en heures (differenz = ce que le Ziel demande de plus ; aucune heure gagnée par le Ziel seul)
// ============================================================
import { TEXT } from "./_vertrag.js";
import { dauerText, fristName, GLIED } from "./namen.js";
import { profilName } from "./katalog.js";
import { wertPruefen } from "./schreiben.js";
import { messung } from "../stunde/_vertrag.js";
import { probenBauen, KEINE_ANTWORT } from "./proben.js";
import { kundenListe } from "./kundenListe.js";
import { schichtRejeu, SCHICHT_FRISTEN } from "./schichtRejeu.js";
import * as netz from "../../../gesten/netzSteuerung.js";
import { sollQuellen } from "../../gestenBruecke.js";
import { sollJeGliederVoll, anteileAusHistorie } from "../../../../zwillingRegler/leitstand/kette.js";
import { tor, leitstandPorten } from "../../../../zwillingRegler/leitstand/laden.js";
import { EINSTELLUNG_ELEMENTE } from "../../../../zwillingRegler/leitstand/simulator.js";
import { reglerPorten } from "../../../../zwillingRegler/etape7/stand.js";
import { wirkungGemessen } from "../../../../zwillingRegler/q6/wirkung.js";
import { globalSetzen, leererEntwurf } from "../../../../tagesbericht/netzSteuerung.js";
import { werteVon } from "../../../../../lib/zwilling/reglerSimulation.js";

export const TAGE = 28;
const BERLIN = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin" });
/** Les lectures de calcul ; les bancs en remplacent autant qu'ils veulent (`porten`). */
export const WIRKUNG_PORTEN = Object.freeze({
  fristWirkung: ({ element, wert, baustelle = null, tage = TAGE }) => tor("zwilling_frist_wirkung", { p_element: element, p_wert: wert, p_tage: tage, p_baustelle: baustelle }),
  rejeu: (element, wert) => leitstandPorten().hebelRejeu(element, wert, TAGE),
  ziel: (modell) => reglerPorten().ziel(modell),
  faelle: () => tor("zwilling_faelle_vier_wochen", {}),
  antworten: async () => { const { sGet } = await import("../../../../../lib/storage.js"); return sGet("state:conf2", null); },   // la lecture du tableau des confirmations
});

const R1 = (x) => Math.round(x * 10) / 10;
const zahl = (x) => (typeof x === "number" && Number.isFinite(x) ? x : null);
const liste = (x) => (Array.isArray(x) ? x : []);
const std = (h) => `${String(R1(Math.abs(h))).replace(".", ",")} Std.`;
const faelle = (n) => `${n} ${n === 1 ? "Fall" : "Fälle"}`;
const ERST = "Ein Ziel allein bringt keine Stunden. Es zeigt nur früher, wo etwas fehlt.";
const nichts = (grund) => ({ berechenbar: false, satz: TEXT.nichtBerechenbar, grund, saetze: [], faelle: null, stunden: null, andere: [] });
const punkt = (t) => t.replace(/([^.])\.\.$/, "$1.").replace(/Std(?!\.)/g, "Std.");   // « … Std. » en fin de phrase : un seul point
const gut = ({ satz, saetze = [], ...o }) => ({ berechenbar: true, faelle: null, stunden: null, andere: [], ...o, satz: punkt(satz), saetze: saetze.filter(Boolean).map(punkt) });

// ---------- les effets croisés d'un maillon sur la suite de la chaîne : mesurés sur l'historique, sinon dits « angenommen » ----------
function kreuz(glieder, wirkt, quellen) {
  if (!glieder.length) return [];
  const anteile = anteileAusHistorie(sollQuellen(quellen).historie), nr = glieder[0], w = wirkungGemessen(anteile, nr, { wirkt });
  return liste(w.wirkt).filter((x) => x.nr !== nr && GLIED[x.nr] && x.nr !== 6).map((x) => ({ ort: `g${x.nr}`, art: w.gemessen ? "gemessen" : "angenommen", stunden: null,
    text: w.gemessen ? `Das ging in den letzten Wochen mit: ${GLIED[x.nr].ziel}.` : `Das hängt meist daran: ${GLIED[x.nr].ziel}. Noch nicht gemessen.` }));
}

// ---------- ZIELE ----------
function zielZeile(nr, anteilVorher, anteilNachher, stand) {
  const g = liste(stand && stand.glieder), basis = zahl(g[0] && g[0].messung && g[0].messung.ist), m = g.find((x) => x.nr === nr);
  if (basis == null || anteilVorher == null || !m || !m.messung || zahl(m.messung.ist) == null) return null;
  const je = (a) => messung({ soll: R1(basis * a), ist: m.messung.ist, offen: m.offenStunden || 0 });
  const v = je(anteilVorher), n = je(anteilNachher);
  return { vorher: v.soll, nachher: n.soll, differenz: R1(n.soll - v.soll), fehltVorher: Math.max(0, v.abstandStunden), fehltNachher: Math.max(0, n.abstandStunden) };
}
function bedingung(r, wert, stand) {
  const m = (liste(stand && stand.bedingungen).find((x) => x.key === r.id.split(".")[2]) || {}).messung, h = m && m.einheit === "h", t = (n) => (h ? std(n) : faelle(n));
  if (!m || zahl(m.ist) == null) return nichts("Diese Bedingung ist gerade nicht gemessen.");
  if (h !== (r.grenzen.einheit === "stunden")) return nichts("Diese Bedingung zählt gerade in einer anderen Einheit.");
  const zuviel = R1(Math.max(0, m.ist - wert)), vorher = R1(Math.max(0, m.ist - (zahl(r.heute.wert) || 0)));
  return gut({ satz: zuviel > 0 ? `Diese Woche ${h ? "sind" : "gibt es"} ${t(m.ist)}${h ? " blockiert" : ""}: ${t(zuviel)} mehr als erlaubt.` : `Diese Woche ${h ? `sind ${t(m.ist)} blockiert` : `gibt es ${t(m.ist)}`}: Das wäre in Ordnung.`,
    saetze: [`Mit dem heutigen Wert ${vorher > 0 ? `sind es ${t(vorher)} zu viel` : "ist es in Ordnung"}.`, ERST] });
}
function soll(r, wert, { quellen, stand }) {
  if (r.id.startsWith("soll.bedingung.")) return bedingung(r, wert, stand);
  if (!stand) return nichts("Die Stunden dieser Woche sind noch nicht gelesen.");
  const s = sollQuellen(quellen), zeilen = liste(quellen.soll && quellen.soll.soll), anteile = anteileAusHistorie(s.historie);
  const ziel = r.id.slice(5).replace(".", ":"), neu = [...zeilen.filter((z) => z.ziel !== ziel), { ziel, wert: wert / 100, einheit: "anteil", art: "ersetzt" }];
  const opt = s.optionen || {}, alt = sollJeGliederVoll(zeilen, anteile, opt), dann = sollJeGliederVoll(neu, anteile, opt);
  const nrn = ziel === "gesamt" ? [2, 3, 4, 5, 7] : [Number(ziel.split(":")[1])], je = [];
  for (const nr of nrn) { const a = alt[nr], n = dann[nr], z = a && n ? zielZeile(nr, Number(a.wert), Number(n.wert), stand) : null; if (z) je.push({ nr, ...z }); }
  const haupt = je.find((x) => x.nr === (ziel === "gesamt" ? 7 : nrn[0]));
  if (!haupt) return nichts("Diese Stufe ist diese Woche nicht gemessen.");
  const d = haupt.differenz;
  return gut({ satz: d === 0 ? "Diese Woche ändert sich am Ziel nichts." : `Das Ziel ${d > 0 ? "steigt" : "sinkt"} um ${std(d)}: von ${std(haupt.vorher)} auf ${std(haupt.nachher)}.`,
    saetze: [haupt.fehltNachher > 0 ? `Dann fehlen diese Woche ${std(haupt.fehltNachher)} bis zum Ziel. Heute fehlen ${std(haupt.fehltVorher)}.` : "Diese Woche ist das Ziel dann schon erreicht.", ERST],
    stunden: { vorher: haupt.vorher, nachher: haupt.nachher, differenz: d, einheit: "h", art: "gerechnet", sinn: "ziel", quelle: "Ziel und Wochenplan dieser Woche" },
    andere: je.filter((x) => x !== haupt && x.differenz !== 0).map((x) => ({ ort: `g${x.nr}`, art: "gerechnet", stunden: x.differenz, text: `${GLIED[x.nr].name}: ${x.differenz > 0 ? "+" : "−"}${std(x.differenz)}` })) });
}
function profilziel(r, wert, { stand }) {
  const [, , profil, ziel] = r.id.split("."), p = liste(stand && stand.profile).find((x) => x.key === profil), z = liste(p && p.ziele).find((x) => x.id === ziel);
  if (!z || zahl(z.faelle) == null) return nichts("Die offenen Fälle dieses Profils sind hier nicht gelesen.");
  const vorher = zahl(r.heute.wert), ok = z.faelle <= wert;
  return gut({ satz: `Heute offen: ${faelle(z.faelle)}. Mit diesem Wert ist das Ziel ${ok ? "erreicht" : "nicht erreicht"}.`,
    saetze: [vorher != null && (z.faelle <= vorher) !== ok ? `Mit dem heutigen Wert ist es ${ok ? "nicht erreicht" : "erreicht"}.` : "Am Ergebnis ändert sich heute nichts.", "Wirkung in Stunden: nicht berechenbar."] });
}

// ---------- FRISTEN ----------
/** Le rejeu d'une Frist de client : la somme de ses Baustellen connues ; une seule pas lue : rien n'est dit. */
async function kundenRejeu(P, f, w, quellen, o) {
  const k = (kundenListe(quellen) || []).find((x) => x.kunde === f.ref), alle = k ? await Promise.all(k.baustellen.map((baustelle) => P.fristWirkung({ element: f.element, wert: w, baustelle, ...o }))) : [];
  if (!alle.length || alle.some((a) => !a || a.fehler || a.gemessen === false)) return null;
  const summe = (s) => { const l = alle.map((a) => a[s]), n = (feld) => l.reduce((x, y) => x + (y[feld] || 0), 0), h = l.map((y) => (y.spaet === 0 ? 0 : zahl(y.stunden))); return { anzahl: n("anzahl"), spaet: n("spaet"), stunden: h.some((x) => x == null) ? null : R1(h.reduce((x, y) => x + y, 0)), ohne_stunden: n("ohne_stunden"), geschaetzt: n("geschaetzt") }; };
  return { heute: summe("heute"), simuliert: summe("simuliert") };
}
/** Les Schichten réelles d'abord (AU-9.5) : l'app n'écrit qu'un fait groupé par sujet, sans Frist ni heures. null : pas lisible ou rien là. */
async function echteSchichten(P, f, w, hier, quellen, heute, tage) {
  if (!SCHICHT_FRISTEN.includes(f.element) || !quellen.leitstand) return null;
  const k = f.portee === "kunde" ? (kundenListe(quellen) || []).find((x) => x.kunde === f.ref) : null; if (f.portee === "kunde" && !k) return null;
  const conf2 = f.element === "plan_bestaetigt" ? await Promise.resolve().then(() => P.antworten()).catch(() => null) : null;
  const a = schichtRejeu({ element: f.element, hier: Number(hier), wert: w, tage: tage || TAGE, orte: k ? k.baustellen : f.portee === "projekt" ? [f.ref] : null, leitstand: quellen.leitstand, conf2, heute });
  return a && a.heute.anzahl > 0 ? a : null;
}
async function frist(r, wert, { quellen, P, heute = "", tage = null }) {
  const f = r.frist, w = wert && typeof wert === "object" ? wert.wert : Number(wert), n = fristName(f.art, f.element), modell = /^([a-z0-9_]{2,40})#([1-8])$/.exec(f.element);
  const andere = n ? kreuz(n.glieder, n.wirkt, quellen) : [];
  if (f.portee === "profil") return nichts("Für ein einzelnes Profil lässt sich das nicht nachrechnen.");
  if (f.art === "schritt" && modell) {
    if (tage) return nichts("Für einen einzelnen Schritt gibt es nur die Nachrechnung über vier Wochen.");
    if (f.portee !== "firma") return nichts("Für eine einzelne Baustelle lässt sich dieser Schritt nicht nachrechnen.");
    const z = await P.ziel(modell[1]), p = z && !z.fehler ? liste(z.parameter).find((x) => x && String(x.nr) === modell[2]) : null, v = p && liste(p.varianten).find((x) => Number(x.wert) === w);
    if (!z || z.fehler) return nichts("Die letzten vier Wochen sind gerade nicht lesbar.");
    if (!v || !v.rejeu || !z.ist) return nichts("Für diesen Wert gibt es keine Nachrechnung.");
    if (!(z.ist.anzahl > 0)) return nichts("In den letzten vier Wochen lief dieser Ablauf nicht.");
    return ausRejeu({ heute: z.ist, simuliert: v.rejeu }, w, "werktage", andere, "Schritte dieses Ablaufs, letzte vier Wochen");
  }
  if (f.art !== "objektiv" || !EINSTELLUNG_ELEMENTE.includes(f.element)) return nichts(n && (n.glieder.length || n.bed.length) ? "Der Zwilling hat dafür noch keine Messung aus den letzten vier Wochen." : "Diese Frist hängt an keiner Stunde der Kette.");
  const ort = f.portee === "projekt" ? f.ref : null;
  const o = tage ? { tage } : {};
  const echt = await echteSchichten(P, f, w, r.heute.wert, quellen, heute, tage);
  if (echt) return ausRejeu(echt, w, f.einheit, andere, f.element === "ln_3t" ? "Nachweise der letzten vier Wochen" : "Antworten auf die Schichten der letzten vier Wochen");
  let a = f.portee === "kunde" ? await kundenRejeu(P, f, w, quellen, o) : await P.fristWirkung({ element: f.element, wert: w, baustelle: ort, ...o });
  if ((!a || a.fehler) && !ort && !tage && f.portee !== "kunde") a = await P.rejeu(f.element, w);   // sans la lecture des heures : les cas seuls
  if (!a || a.fehler || a.gemessen === false) return nichts("Die letzten vier Wochen sind gerade nicht lesbar.");
  if (!(a.heute && a.heute.anzahl > 0)) return nichts(tage ? "In den letzten sieben Tagen gab es keinen solchen Fall." : ort ? "Auf dieser Baustelle gab es in den letzten vier Wochen keinen solchen Fall." : "In den letzten vier Wochen gab es keinen solchen Fall.");
  return ausRejeu(a, w, f.einheit, andere, "Fälle der letzten vier Wochen");
}
const mitDauer = (n, e) => dauerText(n, e).replace(/(Werktag|Tag)e$/, "$1en");   // « mit 2 Werktagen »
const WORT = { fall: ["Fall", "Fälle", "Fällen"], schicht: ["Schicht", "Schichten", "Schichten", "zu spät beantwortet"], nachweis: ["Nachweis", "Nachweise", "Nachweisen", "zu spät da"] };
function ausRejeu(a, w, einheit, andere, quelle) {
  const v = a.heute, n = a.simuliert, d = n.spaet - v.spaet, hv = v.spaet === 0 ? 0 : zahl(v.stunden), hn = n.spaet === 0 ? 0 : zahl(n.stunden), mitH = "stunden" in v && hv != null && hn != null;
  const dh = mitH ? R1(hn - hv) : null, ohne = Math.max(v.ohne_stunden || 0, n.ohne_stunden || 0), gesch = (v.geschaetzt || 0) + (n.geschaetzt || 0) > 0;
  const wort = WORT[a.wort] || WORT.fall, faelle = (z) => `${z} ${z === 1 ? wort[0] : wort[1]}`;
  const saetze = [`Mit ${mitDauer(w, einheit)} wären in den letzten vier Wochen ${n.spaet} von ${n.anzahl} ${n.anzahl === 1 ? wort[0] : wort[2]} zu spät gewesen. Heute zählen ${v.spaet}.`];
  if (a.ohne_zeit) saetze.push(`${faelle(a.ohne_zeit)} ohne gespeicherte Uhrzeit ${a.ohne_zeit === 1 ? "ist" : "sind"} nicht mitgerechnet.`);
  if (mitH && dh !== 0) saetze.push(dh > 0 ? "Diese Stunden sind damit nicht gerettet. Du erfährst nur früher davon." : "Diese Stunden fallen dann später auf.");
  if (mitH && ohne) saetze.push(`${faelle(ohne)} ohne Stundenangabe ${ohne === 1 ? "ist" : "sind"} nicht mitgerechnet.`);
  if (!mitH) saetze.push("Wirkung in Stunden: nicht berechenbar.");
  if (d !== 0 || dh) saetze.push(KEINE_ANTWORT);
  const satz = d === 0 && !dh ? "In den letzten vier Wochen hätte das nichts geändert."
    : dh ? `${gesch ? "Etwa " : ""}${std(dh)} wären ${dh > 0 ? "früher" : "später"} aufgefallen.` : `${faelle(Math.abs(d))} ${Math.abs(d) === 1 ? "wäre" : "wären"} ${d > 0 ? "früher" : "später"} aufgefallen.`;
  return gut({ satz, saetze, andere, faelle: { vorher: { anzahl: v.anzahl, spaet: v.spaet }, nachher: { anzahl: n.anzahl, spaet: n.spaet }, tage: TAGE, quelle, ...(a.wort ? { wort: WORT[a.wort] } : {}) },
    stunden: mitH ? { vorher: hv, nachher: hn, differenz: dh, einheit: "h", art: gesch ? "geschaetzt" : "gemessen", sinn: "frueher_bemerkt", quelle } : null });
}

// ---------- LEUTE ET KONTROLLE : ce que l'app sait compter, sans heures ----------
const OHNE_STD = "Wirkung in Stunden: nicht berechenbar.";
function vertretung(r, wert, { quellen }) {
  const p = r.id.slice(11), z = liste(quellen.regler && quellen.regler.matrix).find((x) => x && x.profil === p);
  if (!z || zahl(z.zeilen) == null) return nichts("Die Aufgaben dieses Profils sind nicht gelesen.");
  const wer = wert === "keine" ? null : profilName(wert);
  return gut({ satz: wer ? `Fehlt ${profilName(p)}, übernimmt ${wer} ${z.zeilen} Arten von Aufgaben.` : `Fehlt ${profilName(p)}, übernimmt niemand diese ${z.zeilen} Arten von Aufgaben.`,
    saetze: [z.abwesend ? "Das gilt sofort: Hier fehlt heute jemand." : "Heute fehlt hier niemand. Es ändert sich erst bei einem Ausfall etwas.", OHNE_STD] });
}
function selbst(r, wert, { quellen }) {
  if (r.id !== "selbst.global") return nichts("Für einen einzelnen Bereich gibt es noch keine Nachrechnung.");
  const l = quellen.selbst, von = (n) => liste(l && l.vorschau).find((v) => v && v.stufe === Number(n)), n = von(wert), v = von(r.heute.wert) || (l && l.jetzt) || null;
  if (!n || zahl(n.allein) == null) return nichts("Die Nachrechnung dafür ist nicht gelesen.");
  const d = v && zahl(v.allein) != null ? n.allein - v.allein : null;
  return gut({ satz: `${n.allein} von ${n.aktionen ?? "allen"} Aufgaben darf der Zwilling dann allein machen.`,
    saetze: [d == null ? "" : d === 0 ? "Das sind genauso viele wie heute." : `Das sind ${Math.abs(d)} ${d > 0 ? "mehr" : "weniger"} als heute.`, n.nach_ja ? `${n.nach_ja} macht er nach deinem Ja.` : "", n.bleiben ? `${n.bleiben} bleiben bei dir.` : "", OHNE_STD].filter(Boolean) });
}
function autonomie(r, wert, { quellen }) {
  const z = liste(quellen.autonomie && quellen.autonomie.zeilen).find((x) => x && x.id === r.id.split(".").slice(1).join(".")), v = z && z.verlauf;
  const summe = v ? ["ausgefuehrt", "korrigiert", "fehler"].reduce((s, k) => s + (zahl(v[k]) || 0), 0) : 0;
  if (!summe) return nichts("Der Zwilling hat diese Aufgabe noch nicht gemacht. Es gibt nichts zum Nachrechnen.");
  return gut({ satz: `Bisher hat er das ${v.ausgefuehrt}-mal gemacht, ${v.korrigiert || 0}-mal wurde er korrigiert.`, saetze: [v.fehler ? `Dabei gab es ${v.fehler} Fehler.` : "", OHNE_STD].filter(Boolean) });
}
function netzWirkung(r, wert, { quellen }) {
  const v = quellen.netzVerlauf, feld = r.id.split(".")[1];
  if (!v) return nichts("Die letzten vier Wochen sind gerade nicht lesbar.");
  const p = netz.probe({ entwurf: globalSetzen(leererEntwurf(), werteVon(v.einstellungen && v.einstellungen.werte), feld, wert), grund: "Nachrechnung im Planspiel" }, { verlauf: v });
  if (!p.ok) return nichts("Dieser Wert ändert nichts.");
  const a = p.kurz.alt, n = p.kurz.neu, d = n.ausgefuehrt - a.ausgefuehrt, m = [a.mittel_stunden, n.mittel_stunden].map(zahl);
  return gut({ satz: d === 0 ? "In den letzten vier Wochen hätte der Zwilling gleich viel erledigt." : `In den letzten vier Wochen hätte er ${Math.abs(d)} ${Math.abs(d) === 1 ? "Aufgabe" : "Aufgaben"} ${d > 0 ? "mehr" : "weniger"} erledigt.`,
    saetze: [m[0] != null && m[1] != null && m[0] !== m[1] ? `Eine Aufgabe dauert dann im Schnitt ${std(m[1])} statt ${std(m[0])}.` : "", OHNE_STD].filter(Boolean) });
}

const JE = { soll, profilziel, frist, vertretung, selbst, autonomie, netz: netzWirkung };
const OHNE = { traeger: "Wer eine Aufgabe bekommt, ändert keine gemessene Stunde.", verteilung: "Wer eine Aufgabe bekommt, ändert keine gemessene Stunde.", ablauf: "Für einen einzelnen Ablauf gibt es noch keine Nachrechnung.", schwelle: "Diese Schwelle passt der Zwilling erst nach neuen Fällen an." };

/** L'effet de `wert` sur ce réglage. Ne lève jamais ; ce qui ne se calcule pas : berechenbar false, sans aucun chiffre. */
export async function reglerWirkung(regler, wert, { quellen = {}, stand = null, porten = {}, jetzt = () => new Date(), heute = "" } = {}) {
  const am = jetzt().toISOString();
  if (!regler) return { ...nichts("Diese Einstellung gibt es nicht."), gerechnetAm: am };
  if (regler.fest) return { ...nichts(regler.fest.satz), gerechnetAm: am };
  const falsch = wertPruefen(regler, wert);
  if (falsch) return { ...nichts(falsch), gerechnetAm: am };
  const ctx = { quellen, stand, heute: heute || BERLIN.format(jetzt()), P: { ...WIRKUNG_PORTEN, ...porten }, profilName }, gilt = `Nur ausprobiert. Es gilt weiter: ${regler.heute.text}.`;
  // `proben` : maintenant et sur quatre semaines, à la demande de l'écran seulement (reglerProben) ; le chemin inverse n'en a pas besoin
  try { return { ...(JE[regler.art] ? await JE[regler.art](regler, wert, ctx) : nichts(OHNE[regler.art] || "Dafür gibt es noch keine Nachrechnung.")), gilt, gerechnetAm: am }; }
  catch (e) { console.error(e); return { ...nichts("Die Nachrechnung hat nicht geklappt."), gerechnetAm: am }; }
}
/** L'essai complet pour l'écran : la Wirkung, plus `proben` (maintenant, puis quatre semaines). N'écrit rien, ne lève jamais. */
export async function reglerProben(regler, wert, o = {}) {
  const w = await reglerWirkung(regler, wert, o);
  if (!regler || regler.fest || wertPruefen(regler, wert)) return w;
  const ctx = { quellen: o.quellen || {}, stand: o.stand || null, heute: o.heute || BERLIN.format((o.jetzt || (() => new Date()))()), P: { ...WIRKUNG_PORTEN, ...(o.porten || {}) }, profilName };
  if (regler.art === "frist") ctx.kurz = () => frist(regler, wert, { ...ctx, tage: 7 });
  // les proben disent déjà les cas en retard : la phrase longue du rejeu ne se répète pas
  const saetze = regler.art === "frist" ? w.saetze.filter((t) => !t.startsWith("Mit ")) : w.saetze;
  try { return { ...w, saetze, proben: await probenBauen(regler, wert, w, ctx) }; } catch (e) { console.error(e); return w; }
}
