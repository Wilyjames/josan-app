// ============================================================
//  PLAN 1222 · REGLER — CE QUI A DÉJÀ ÉTÉ RÉGLÉ (« Hat es gewirkt »). PUR : relit les journaux que l'app rend déjà
//  (zwilling_dossier_lesen : Ziele, Fristen, Selbstständigkeit ; zwilling_katalog_lesen : distribution, Vertretung).
//  Jamais un nom : le profil seulement. Un reçu (« Rückgängig ») seulement pour la DERNIÈRE décision d'un réglage, si elle vaut
//  encore et si ce compte peut régler ; reglerZurueck relit et juge de toute façon.
//  wirkung : la part mesurée la semaine d'avant et la dernière semaine close. Deux mesures côte à côte, sans dire « grâce à ».
// ============================================================
import { STUFEN_TEXT } from "./_vertrag.js";
import { dauerText, prozentText, fristName, GLIED } from "./namen.js";
import { profilName, reglerNach } from "./katalog.js";
import { sollQuellen } from "../../gestenBruecke.js";
import { anteileAusHistorie, sollBewertung } from "../../../../zwillingRegler/leitstand/kette.js";

const liste = (x) => (Array.isArray(x) ? x : []);
const R1 = (x) => Math.round(x * 10) / 10;
const hat = (x) => x && x.wert != null && Number.isFinite(Number(x.wert));
const FRIST = /^([a-z]+):(.+)@(firma|projekt|profil|kunde)(?::(.*))?$/;
const ZURUECK = "wieder der abgeleitete Wert";

/** Une ligne de journal → { id, vorher, nachher (valeurs du catalogue ; null = plus rien de réglé là), vorherText, nachherText } | null. */
function lesen(e, katalog) {
  const v = e.vorher, n = e.nachher, z = String(e.ziel || ""); let m;
  if (e.art === "frist" && (m = FRIST.exec(z))) {
    const ort = m[3] === "firma" ? "" : `@${m[3]}:${m[4] || ""}`, t = (x) => (hat(x) ? dauerText(x.wert, x.einheit) : ort ? "wie im ganzen Betrieb" : "Standard der App");
    return { id: `frist.${m[1]}.${m[2]}${ort}`, vorher: hat(v) ? { wert: Number(v.wert), einheit: v.einheit } : null, nachher: hat(n) ? Number(n.wert) : null, vorherText: t(v), nachherText: t(n) };
  }
  if (e.art === "soll" && (m = /^profilziel:([a-z_]+):(.+)$/.exec(z))) {
    const t = (x) => { const w = hat(x) ? Number(x.wert) : 0; return w === 0 ? "kein offener Fall" : w === 1 ? "höchstens 1 offener Fall" : `höchstens ${w} offene Fälle`; };
    return { id: `soll.profil.${m[1]}.${m[2]}`, vorher: hat(v) ? Number(v.wert) : null, nachher: hat(n) ? Number(n.wert) : null, vorherText: t(v), nachherText: t(n) };
  }
  if (e.art === "soll" && /^(gesamt|glied:[2-7]|bedingung:[a-z_]+)$/.test(z)) {
    const bed = z.startsWith("bedingung:"), galt = hat(v) && v.aktiv !== false, gilt = hat(n) && n.geste !== "zuruecksetzen", w = (x) => (bed ? Number(x.wert) : R1(Number(x.wert) * 100));
    const faelle = z === "bedingung:kraftstoff";
    const t = (x, ja) => (!ja ? (bed ? "Startwert" : ZURUECK) : !bed ? prozentText(Number(x.wert)) : Number(x.wert) === 0 ? (faelle ? "kein offener Fall" : "keine blockierte Stunde")
      : faelle ? `höchstens ${Number(x.wert)} ${Number(x.wert) === 1 ? "offener Fall" : "offene Fälle"}` : `höchstens ${String(Number(x.wert)).replace(".", ",")} blockierte Std.`);
    return { id: `soll.${z.replace(":", ".")}`, vorher: galt ? w(v) : null, nachher: gilt ? w(n) : null, vorherText: t(v, galt).replace(ZURUECK, "abgeleiteter Wert"), nachherText: t(n, gilt) };
  }
  if (e.art === "autonomie" && n && "stufe" in n) {
    const b = /^bereich:(.+)$/.exec(z), a = /^ablauf:(.+)$/.exec(z), t = (s) => (s == null ? "Wie überall" : STUFEN_TEXT[s] || "unbekannt");
    const id = b ? (b[1] === "global" ? "selbst.global" : `selbst.bereich.${b[1]}`) : a ? `ablauf.${a[1]}` : `autonomie.${z}`, w = (s) => (s == null ? (b ? "wie_ueberall" : null) : Number(s));
    const vs = v && v.stufe != null ? v.stufe : null;
    return { id, vorher: w(vs), nachher: w(n.stufe), vorherText: a && vs == null ? "Wie im ganzen Bereich" : t(vs), nachherText: t(n.stufe), ...(a && vs == null ? { ohneVorher: true } : {}) };
  }
  if (e.art === "vertretung") { const w = (x) => (x && x.vertretung) || "keine", t = (x) => (w(x) === "keine" ? "niemand" : profilName(w(x))); return { id: `vertretung.${z}`, vorher: w(v), nachher: w(n), vorherText: t(v), nachherText: t(n) }; }
  if (e.art === "zeile" && n && Array.isArray(n.v) && v && Array.isArray(v.v) && reglerNach(katalog, `verteilung.${z}`)) {
    const t = (x) => x.v.map(profilName).join(", ") || "niemand";
    return { id: `verteilung.${z}`, vorher: v.v, nachher: n.v, vorherText: t(v), nachherText: t(n) };
  }
  return null;   // arrêt d'un domaine, scénario… : pas un réglage du catalogue
}

const plus = (iso, n) => new Date(Date.parse(`${iso}T12:00:00Z`) + n * 86400000).toISOString().slice(0, 10);
/** La part du maillon la semaine d'avant la décision et la dernière semaine close (au moins une semaine pleine après elle). */
function gemessen(r, am, quellen, x = {}, gilt = false) {
  const nr = r && r.art !== "schwelle" ? Number((r.art === "frist" && (fristName(r.frist.art, r.frist.element) || {}).misst) || (/^g([2-57])$/.exec(r.wirktAuf[0] || "") || [])[1]) : NaN, tag = Date.parse(am);
  if (!nr || !Number.isFinite(tag)) return null;
  const berlin = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin" }).format(new Date(tag)), wt = (new Date(`${berlin}T12:00:00Z`).getUTCDay() + 6) % 7, montag = plus(berlin, -wt);
  const alleZeilen = sollQuellen(quellen), s = alleZeilen.historie, h = (m, g) => { const z = s.find((x) => x && x.montag === m && Number(x.glied) === g); return z && z.stunden != null ? Number(z.stunden) : null; };
  const teil = (m) => { const b = h(m, 1), x = h(m, nr); return b > 0 && x != null ? Math.min(1, x / b) : null; };
  const vorher = teil(plus(montag, -7)), letzte = [...new Set(s.map((x) => x && x.montag).filter((m) => m && m > montag && teil(m) != null))].sort().at(-1);
  if (vorher == null || !letzte) return null;
  const deutsch = letzte.split("-").reverse().join(".");
  return { satz: `${GLIED[nr].name.replace(/^Ziel: /, "")}: ${prozentText(vorher)} in der Woche davor, ${prozentText(teil(letzte))} in der Woche ab ${deutsch}.`,
    ...vergleich({ r, x, gilt, vorher, nach: [...new Set(s.map((z) => z && z.montag).filter((m) => m && m > montag && (!alleZeilen.montagHeute || m < alleZeilen.montagHeute) && teil(m) != null))].sort().map(teil), alle: anteileAusHistorie(s)[nr] || [] }) };
}
/** AU-1.6 — la promesse face au résultat, et la règle corrigée seulement si quatre semaines pleines le justifient.
 *  Ziel : la promesse est le Ziel posé. Frist plus courte : la promesse est « il arrive davantage au bout ». Le geste reste humain. */
const NOETIG = 4;
function vergleich({ r, x, gilt, vorher, nach, alle }) {
  if (!nach.length || x.nachher == null) return {};
  const letzte = nach.at(-1), l4 = nach.slice(-NOETIG), genug = nach.length >= NOETIG, warten = `Für eine Korrektur braucht es vier Wochen nach der Änderung. Bisher ${nach.length === 1 ? "ist es 1" : `sind es ${nach.length}`}.`;
  if (/^soll\.(glied\.[2-7]|gesamt)$/.test(x.id)) {
    const soll = x.nachher / 100, b = sollBewertung(alle, soll), aus = { versprechen: letzte >= soll ? `Versprochen waren ${prozentText(soll)}. Das ist erreicht.` : `Versprochen waren ${prozentText(soll)}, gekommen sind ${prozentText(letzte)}.` };
    if (!genug) return { ...aus, korrekturWarum: warten };
    const neu = l4.every((a) => a < soll) ? b.erreichbar : l4.every((a) => a >= soll) ? b.vorschlag : null;
    if (!gilt || neu == null || R1(neu * 100) === R1(x.nachher)) return aus;
    return { ...aus, korrektur: { id: r.id, wert: R1(neu * 100), text: prozentText(neu), warum: neu < soll ? "Vier Wochen lang nicht erreicht. Dieser Wert wurde schon gehalten." : "Vier Wochen in Folge gehalten. Das Ziel darf etwas steigen." } };
  }
  const v = x.vorher, davor = r.art === "frist" && (fristName(r.frist.art, r.frist.element) || {}).davor;   // « so viele Tage VOR … » : plus de jours = plus strict
  if (!(r.art === "frist" && v && v.einheit === r.frist.einheit && (davor ? x.nachher > v.wert : x.nachher < v.wert))) return {};
  const mittel = l4.reduce((a, c) => a + c, 0) / l4.length, besser = mittel > vorher + 0.005;
  const aus = { versprechen: besser ? `Die Frist ist ${davor ? "strenger" : "kürzer"}, und es kommt mehr an als vorher.` : `Die Frist ist ${davor ? "strenger" : "kürzer"}, aber es kommt nicht mehr an als vorher.` };
  if (besser) return aus;
  return !genug ? { ...aus, korrekturWarum: warten } : gilt ? { ...aus, korrektur: { id: r.id, wert: v.wert, text: dauerText(v.wert, v.einheit), warum: `Vier Wochen lang hat die ${davor ? "strengere" : "kürzere"} Frist nichts gebracht, nur mehr Meldungen.` } } : aus;
}

/** Les décisions déjà prises, la plus récente d'abord. Journaux pas lus : katalog.nichtGelesen le dit (« dossier »). */
export function reglerVerlauf({ quellen = {}, katalog = null, hoechstens = 40 } = {}) {
  if (!katalog || !katalog._) return [];
  const regler = quellen.dossier ? quellen.dossier.eintraege : quellen.regler && quellen.regler.verlauf;
  const alle = [...liste(regler), ...liste(quellen.katalog && quellen.katalog.verlauf)].filter((e) => e && Number.isFinite(Date.parse(e.am)))
    .map((e, i) => ({ e, i, t: Date.parse(e.am) })).sort((a, b) => b.t - a.t || a.i - b.i);
  const gesehen = new Set(), aus = [];
  for (const { e } of alle) {
    if (aus.length >= hoechstens) break;
    const x = lesen(e, katalog), r = x && reglerNach(katalog, x.id);
    if (!r) continue;
    const spaeter = gesehen.has(x.id); gesehen.add(x.id);
    const gilt = x.nachher != null && !r.heute.nichtGelesen && JSON.stringify([r.heute.wert].flat().map(String).sort()) === JSON.stringify([x.nachher].flat().map(String).sort());
    const warum = r.fest ? r.fest.satz : spaeter ? "Danach wurde es noch einmal geändert." : !r.darf.ja ? r.darf.warum : !gilt ? "Dieser Wert gilt nicht mehr." : x.ohneVorher ? "Davor galt der Wert des Bereichs. Stell ihn direkt neu ein." : x.id === "soll.gesamt" && x.vorher == null ? "Das erste Gesamtziel lässt sich ändern, aber nicht löschen." : "";
    aus.push({ am: e.am, wer: e.von_profil ? profilName(e.von_profil) : "nicht gelesen", id: x.id, name: r.name, vorherText: x.vorherText, nachherText: x.nachherText, wirkung: gemessen(r, e.am, quellen, x, gilt && !spaeter && r.darf.ja && !r.fest), zurueckWarum: warum,
      beleg: warum ? null : { id: x.id, art: r.art, name: r.name, vorher: x.vorher, nachher: x.nachher, vorherText: x.vorherText, nachherText: x.nachherText, am: e.am, grund: e.grund || "", moeglich: true } });
  }
  return aus;
}
