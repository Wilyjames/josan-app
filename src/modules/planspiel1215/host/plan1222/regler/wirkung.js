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
import * as netz from "../../../gesten/netzSteuerung.js";
import { sollQuellen } from "../../gestenBruecke.js";
import { sollJeGliederVoll, anteileAusHistorie } from "../../../../zwillingRegler/leitstand/kette.js";
import { tor, leitstandPorten } from "../../../../zwillingRegler/leitstand/laden.js";
import { EINSTELLUNG_ELEMENTE, REJEU_MAX } from "../../../../zwillingRegler/leitstand/simulator.js";
import { reglerPorten } from "../../../../zwillingRegler/etape7/stand.js";
import { wirkungGemessen } from "../../../../zwillingRegler/q6/wirkung.js";
import { globalSetzen, leererEntwurf } from "../../../../tagesbericht/netzSteuerung.js";
import { werteVon } from "../../../../../lib/zwilling/reglerSimulation.js";
import { schalterAn } from "../../../../../lib/schalterKarte.js";
import { profilzielWirktAn } from "../../../../zwillingRegler/eineSeite/sollZieleRein.js";
import { querAn, querRechnen, querAusZielen } from "./quer1226.js";
import { vorabRpc, REGEL } from "../../../../../lib/refusVorab1218.js";

export const FRIST_WIRKUNG_SCHALTER = "planspiel:plan_konzept_1222";   // la même que dans 20261222170000

export const TAGE = 28;
/** zwilling_darf_regeln (Leitung) : un autre profil n'est pas demandé, la réponse est le même refus (fix:refus_vorab_1218 ; AUS : l'appel d'hier). */
const nurLeitungRpc = async (name, args) => {
  const { supabase } = await import("../../../../../supabase.js"), { data, error } = await vorabRpc(name, REGEL.LEITUNG, () => supabase.rpc(name, args));
  if (error) throw error;
  return data;
};
/** Les lectures de calcul ; les bancs en remplacent autant qu'ils veulent (`porten`). */
export const WIRKUNG_PORTEN = Object.freeze({
  //  23.12.2026 : la fonction du serveur refuse (55000) tant que sa clé est AUS ; en production 91 refus en une demi-heure. Clé AUS : la même réponse, sans appel.
  fristWirkung: ({ element, wert, baustelle = null }) => !schalterAn(FRIST_WIRKUNG_SCHALTER) ? Promise.resolve({ fehler: true, code: "55000" }) : tor("zwilling_frist_wirkung", { p_element: element, p_wert: wert, p_tage: TAGE, p_baustelle: baustelle }, nurLeitungRpc),
  rejeu: (element, wert) => leitstandPorten().hebelRejeu(element, wert, TAGE),
  ziel: (modell) => reglerPorten().ziel(modell),
});

/**
 *  26.12.2026 : ce que zwilling_frist_wirkung (20261222170000) accepte, Frist par Frist ; tout le reste y répond 400 (« Ungültige Angabe »).
 *  « vorschuss_2t » n'y est pas : elle ne se rejoue que par zwilling_hebel_rejeu (20261213640600). On borne AVANT de demander.
 */
const MIT_STUNDEN = Object.freeze(["plan_bestaetigt", "ln_3t", "abwesenheit_tag", "ruecklauf_2t", "blockiert_2t", "beleg_48h", "nk_5t"]);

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
    je: ziel === "gesamt" ? je.filter((x) => x !== haupt) : null,
    andere: je.filter((x) => x !== haupt && x.differenz !== 0).map((x) => ({ ort: `g${x.nr}`, art: "gerechnet", stunden: x.differenz, text: `${GLIED[x.nr].name}: ${x.differenz > 0 ? "+" : "−"}${std(x.differenz)}` })) });
}
function profilziel(r, wert, { stand }) {
  const [, , profil, ziel] = r.id.split("."), p = liste(stand && stand.profile).find((x) => x.key === profil), z = liste(p && p.ziele).find((x) => x.id === ziel);
  if (!z || zahl(z.faelle) == null) return nichts("Die offenen Fälle dieses Profils sind hier nicht gelesen.");
  // fix:profilziel_wirkt_1223 : ce qui compte contre le Soll, ce sont les cas en retard (ziele.js), comme sur « Meine Ziele » ; AUS : tous les cas ouverts, d'hier
  const an = profilzielWirktAn() && zahl(z.spaet) != null, n = an ? z.spaet : z.faelle, vorher = zahl(r.heute.wert), ok = n <= wert;
  return gut({ satz: `Heute ${an ? "zu spät" : "offen"}: ${faelle(n)}. Mit diesem Wert ist das Ziel ${ok ? "erreicht" : "nicht erreicht"}.`,
    saetze: [vorher != null && (n <= vorher) !== ok ? `Mit dem heutigen Wert ist es ${ok ? "nicht erreicht" : "erreicht"}.` : "Am Ergebnis ändert sich heute nichts.", "Wirkung in Stunden: nicht berechenbar."] });
}

// ---------- FRISTEN ----------
async function frist(r, wert, { quellen, P }) {
  const f = r.frist, w = wert && typeof wert === "object" ? wert.wert : Number(wert), n = fristName(f.art, f.element), modell = /^([a-z0-9_]{2,40})#([1-8])$/.exec(f.element);
  const andere = n ? kreuz(n.glieder, n.wirkt, quellen) : [];
  if (f.portee === "profil") return nichts("Für ein einzelnes Profil lässt sich das nicht nachrechnen.");
  if (f.art === "schritt" && modell) {
    if (f.portee !== "firma") return nichts("Für eine einzelne Baustelle lässt sich dieser Schritt nicht nachrechnen.");
    const z = await P.ziel(modell[1]), p = z && !z.fehler ? liste(z.parameter).find((x) => x && String(x.nr) === modell[2]) : null, v = p && liste(p.varianten).find((x) => Number(x.wert) === w);
    if (!z || z.fehler) return nichts("Die letzten vier Wochen sind gerade nicht lesbar.");
    if (!v || !v.rejeu || !z.ist) return nichts("Für diesen Wert gibt es keine Nachrechnung.");
    if (!(z.ist.anzahl > 0)) return nichts("In den letzten vier Wochen lief dieser Ablauf nicht.");
    return ausRejeu({ heute: z.ist, simuliert: v.rejeu }, w, "werktage", andere, "Schritte dieses Ablaufs, letzte vier Wochen");
  }
  if (f.art !== "objektiv" || !EINSTELLUNG_ELEMENTE.includes(f.element)) return nichts(n && (n.glieder.length || n.bed.length) ? "Der Zwilling hat dafür noch keine Messung aus den letzten vier Wochen." : "Diese Frist hängt an keiner Stunde der Kette.");
  const ort = f.portee === "projekt" ? f.ref : null;
  const max = REJEU_MAX[f.element], mitStunden = MIT_STUNDEN.includes(f.element);
  if (!Number.isFinite(w) || w < 0) return nichts("Dieser Wert ist keine Frist.");
  if (max != null && w > max) return nichts(`Nachrechnen geht hier nur bis ${dauerText(max, f.einheit)}.`);
  if (!mitStunden && ort) return nichts("Für eine einzelne Baustelle lässt sich diese Frist nicht nachrechnen.");
  let a = mitStunden ? await P.fristWirkung({ element: f.element, wert: w, baustelle: ort }) : null;
  if ((!a || a.fehler) && !ort) a = await P.rejeu(f.element, w);   // sans la lecture des heures : les cas seuls
  if (!a || a.fehler || a.gemessen === false) return nichts("Die letzten vier Wochen sind gerade nicht lesbar.");
  if (!(a.heute && a.heute.anzahl > 0)) return nichts(ort ? "Auf dieser Baustelle gab es in den letzten vier Wochen keinen solchen Fall." : "In den letzten vier Wochen gab es keinen solchen Fall.");
  return ausRejeu(a, w, f.einheit, andere, "Fälle der letzten vier Wochen", f.element);
}
/** zwilling:quer_wirkung_1226 : ce que la liste compte vraiment (des cas signalés), pour ne pas contredire « Gemessen an … », qui compte ce qui est arrivé. */
const GEMELDET = Object.freeze({
  ln_3t: ["gemeldeter fehlender Leistungsnachweis", "gemeldeten fehlenden Leistungsnachweisen", "Gezählt sind nur Leistungsnachweise, die der Zwilling als fehlend gemeldet hat. Nachweise, die von selbst kamen, sind hier nicht dabei."],
  plan_bestaetigt: ["gemeldete unbestätigte Schicht", "gemeldeten unbestätigten Schichten", "Gezählt sind nur Schichten, die der Zwilling als unbestätigt gemeldet hat."],
});
function ausRejeu(a, w, einheit, andere, quelle, element = "") {
  const v = a.heute, n = a.simuliert, d = n.spaet - v.spaet, hv = v.spaet === 0 ? 0 : zahl(v.stunden), hn = n.spaet === 0 ? 0 : zahl(n.stunden), mitH = "stunden" in v && hv != null && hn != null;
  const dh = mitH ? R1(hn - hv) : null, ohne = Math.max(v.ohne_stunden || 0, n.ohne_stunden || 0), gesch = (v.geschaetzt || 0) + (n.geschaetzt || 0) > 0;
  const was = querAn() ? GEMELDET[element] : null, mit = `Mit ${dauerText(w, einheit).replace(/(tage|Tage)$/, "$1n")}`;
  const saetze = was ? [`${mit} wären in den letzten vier Wochen ${n.spaet} von ${n.anzahl} ${was[n.anzahl === 1 ? 0 : 1]} zu spät gewesen, mit der Frist von heute ${v.spaet}.`]
    : [`${mit} wären in den letzten vier Wochen ${n.spaet} von ${n.anzahl} ${n.anzahl === 1 ? "Fall" : "Fällen"} zu spät gewesen. Heute zählen ${v.spaet}.`];
  if (mitH && dh !== 0) saetze.push(dh > 0 ? "Diese Stunden sind damit nicht gerettet. Du erfährst nur früher davon." : "Diese Stunden fallen dann später auf.");
  if (mitH && ohne) saetze.push(`${faelle(ohne)} ohne Stundenangabe ${ohne === 1 ? "ist" : "sind"} nicht mitgerechnet.`);
  if (!mitH) saetze.push("Wirkung in Stunden: nicht berechenbar.");
  if (was) saetze.push(was[2]);
  const satz = d === 0 && !dh ? "In den letzten vier Wochen hätte das nichts geändert."
    : dh ? `${gesch ? "Etwa " : ""}${std(dh)} wären ${dh > 0 ? "früher" : "später"} aufgefallen.` : `${faelle(Math.abs(d))} ${Math.abs(d) === 1 ? "wäre" : "wären"} ${d > 0 ? "früher" : "später"} aufgefallen.`;
  return gut({ satz, saetze, andere, faelle: { vorher: { anzahl: v.anzahl, spaet: v.spaet }, nachher: { anzahl: n.anzahl, spaet: n.spaet }, tage: TAGE, quelle },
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
  const p = netz.probe({ entwurf: globalSetzen(leererEntwurf(), werteVon(v.einstellungen && v.einstellungen.werte), feld, wert), grund: "Nachrechnung im Digitalen Zwilling" }, { verlauf: v });
  if (!p.ok) return nichts("Dieser Wert ändert nichts.");
  const a = p.kurz.alt, n = p.kurz.neu, d = n.ausgefuehrt - a.ausgefuehrt, m = [a.mittel_stunden, n.mittel_stunden].map(zahl);
  return gut({ satz: d === 0 ? "In den letzten vier Wochen hätte der Zwilling gleich viel erledigt." : `In den letzten vier Wochen hätte er ${Math.abs(d)} ${Math.abs(d) === 1 ? "Aufgabe" : "Aufgaben"} ${d > 0 ? "mehr" : "weniger"} erledigt.`,
    saetze: [m[0] != null && m[1] != null && m[0] !== m[1] ? `Eine Aufgabe dauert dann im Schnitt ${std(m[1])} statt ${std(m[0])}.` : "", OHNE_STD].filter(Boolean) });
}

const JE = { soll, profilziel, frist, vertretung, selbst, autonomie, netz: netzWirkung };
const OHNE = { traeger: "Wer eine Aufgabe bekommt, ändert keine gemessene Stunde.", verteilung: "Wer eine Aufgabe bekommt, ändert keine gemessene Stunde.", ablauf: "Für einen einzelnen Ablauf gibt es noch keine Nachrechnung.", schwelle: "Diese Schwelle passt der Zwilling erst nach neuen Fällen an." };

/** zwilling:quer_wirkung_1226 : { quer } = les autres Bahnhöfe, en heures ; AUS ou effet déjà « nicht berechenbar » : rien (l'aperçu d'hier). */
function quer(r, w, je, quellen) {
  if (!w.berechenbar || !querAn()) return {};
  if (je) return { quer: querAusZielen(je) };
  const s = sollQuellen(quellen), n = r.art === "frist" ? fristName(r.frist.art, r.frist.element) : null, m = /^soll\.glied\.([2-7])$/.exec(r.id), nr = m ? Number(m[1]) : n && n.glieder.length ? n.glieder[0] : null;
  return { quer: querRechnen({ nr, differenz: w.stunden ? w.stunden.differenz : null, sinn: w.stunden ? w.stunden.sinn : null, historie: s.historie, montagHeute: s.montagHeute, nurOrt: !!(r.frist && r.frist.portee === "projekt") }) };
}

/** L'effet de `wert` sur ce réglage. Ne lève jamais ; ce qui ne se calcule pas : berechenbar false, sans aucun chiffre. */
export async function reglerWirkung(regler, wert, { quellen = {}, stand = null, porten = {}, jetzt = () => new Date() } = {}) {
  const am = jetzt().toISOString();
  if (!regler) return { ...nichts("Diese Einstellung gibt es nicht."), gerechnetAm: am };
  if (regler.fest) return { ...nichts(regler.fest.satz), gerechnetAm: am };
  const falsch = wertPruefen(regler, wert);
  if (falsch) return { ...nichts(falsch), gerechnetAm: am };
  if (regler.art === "betriebswert") return { ...nichts(""), berechenbar: true, grund: "", satz: `Gilt ab dem Speichern: ${wert} ${regler.grenzen.einheitText} statt ${regler.heute.text}.`, saetze: ["Andere geöffnete Geräte übernehmen es in höchstens fünf Minuten."], gerechnetAm: am };   // dieselben Sätze wie in « Einstellungen » der App
  if (!JE[regler.art]) return { ...nichts(regler.id.startsWith("schwelle.zahl.") ? "Wie viele Aufgaben danach mehr allein laufen, rechnet die App noch nicht." : OHNE[regler.art] || "Dafür gibt es noch keine Nachrechnung."), gerechnetAm: am };
  try { const { je, ...w } = await JE[regler.art](regler, wert, { quellen, stand, P: { ...WIRKUNG_PORTEN, ...porten } }); return { ...w, ...quer(regler, w, je, quellen), gerechnetAm: am }; }
  catch (e) { console.error(e); return { ...nichts("Die Nachrechnung hat nicht geklappt."), gerechnetAm: am }; }
}
