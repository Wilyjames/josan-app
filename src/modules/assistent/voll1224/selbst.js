// WILY ÜBER SICH SELBST (S2, 24.12.2026 ; ordre du Chef : « Josan doit faire TOUS les Aufträge et gestes »). Clé `josan:zwilling_eins_1223`.
// Ce que l'écran de Wily sait faire d'un bouton se dit maintenant d'une phrase : vider le Verlauf, retenir une question, finir un Dauerauftrag,
// allumer ou éteindre la KI, proposer un mot au Wörterbuch. Les mêmes fonctions et les mêmes droits que les boutons ; rien sans le « Ja ».
import { txt, klein, nein, orteIm } from "../handelnBueroHilfe.js";
import { personenImSatz, leuteVon } from "../handelnEmpfaenger.js";

export const SELBST_TUER = Object.freeze({ VERLAUF: "selbstVerlaufLeeren", MERKEN: "selbstFrageMerken", DAUER: "selbstDauerBeenden", KI: "selbstKiSchalten", WORT: "selbstWortVorschlagen" });
const speicher = async () => (await import("../../smart/speicher.js")).geraeteSpeicher();
const gedaechtnis = () => import("../../../lib/assistent/gedaechtnis.js");
const zitat = (s) => (/[„“"»«]\s*([^„“”"»«]{2,}?)\s*[“”"«»]/u.exec(s) || [])[1] || "";

// ---- 1. Verlauf leeren --------------------------------------------------------
const VERLAUF = /^(?:bitte\s+)?(?:vergiss\s+(?:bitte\s+)?alles|(?:lösch|leer)\S*\s+(?:bitte\s+)?(?:den|meinen)\s+verlauf)[.!]*$/iu;
async function verlaufLesen() {
  const G = await gedaechtnis(), l = G.verlaufLesen(await speicher()); if (l === null) return { halt: "Der Verlauf ist gerade nicht gelesen. Es wird nichts gelöscht." };
  if (!l.length) return { halt: "Der Verlauf auf diesem Gerät ist schon leer." };
  return { zeilen: [["Was", "Der Verlauf auf diesem Gerät"], ["Einträge", String(l.length)]], offen: ["Deine Favoriten und Daueraufträge bleiben. Der Verlauf lässt sich danach nicht zurückholen."], schritt: { porte: SELBST_TUER.VERLAUF, args: {}, text: "Den Verlauf auf diesem Gerät löschen" } };
}

// ---- 2. Frage merken ----------------------------------------------------------
const EIGENE = /^(?:bitte\s+)?(?:merk|speicher)\p{L}*\s+dir\s+(?:bitte\s+)?(?:diese|die)\s+frage:\s+(.{4,200})$/iu;
const MERKEN = /^(?:bitte\s+)?(?:merk|speicher)\p{L}*\s+dir\s+(?:bitte\s+)?(?:diese|die)\s+frage:\s+.{4,200}$|^(?:bitte\s+)?(?:(?:merk|speicher)\S*\s+dir\s+(?:bitte\s+)?(?:diese|die|meine\s+letzte)\s+frage|merk\S*\s+dir\s+das)[.!]*$/iu;
async function merkenLesen(o) {
  const G = await gedaechtnis(), sp = await speicher(), l = G.verlaufLesen(sp), fav = G.favoritenLesen(sp); if (l === null || fav === null) return { halt: "Der Verlauf ist gerade nicht gelesen. Es wird nichts gemerkt." };
  const gesagt = txt((EIGENE.exec(txt(o && o.satz)) || [])[1]), e = gesagt ? { text: gesagt } : l.find((x) => x && txt(x.text) && !MERKEN.test(txt(x.text))); if (!e) return { halt: "Im Verlauf steht noch keine Frage. Stell sie mir zuerst, dann merke ich sie mir." };
  if (G.istFavorit(fav, e.text)) return { halt: "Diese Frage steht schon bei deinen Favoriten.", zeilen: [["Frage", txt(e.text)]] };
  return { zeilen: [["Frage", txt(e.text)]], schritt: { porte: SELBST_TUER.MERKEN, args: { text: txt(e.text) }, text: "Die Frage bei deinen Favoriten merken" } };
}

// ---- 3. Dauerauftrag beenden --------------------------------------------------
const DAUER = /^(?:bitte\s+)?(?:lösch|beend|stopp|streich)\S*\s+(?:bitte\s+)?(?:den|meinen|einen|alle|meine|die)\s+dauerauftr(?:ag|äge)\b/iu;
async function dauerListe() {
  const [K, D] = await Promise.all([import("../handelnKonto.js"), import("../../../lib/assistent/dauerauftraege.js")]);
  if (K.dauerKontoAn()) { try { const r = await K.dauerKonto().lage(); return { konto: true, liste: r.auftraege.filter((a) => a && a.stand !== D.DAUER_STAND.BEENDET) }; } catch { return null; } }
  const l = D.dauerauftraegeLesen(await speicher()); return l === null ? null : { konto: false, liste: l.filter((a) => a && a.stand !== D.DAUER_STAND.BEENDET) };
}
async function dauerLesen(o) {
  const L = await dauerListe(); if (!L) return { halt: "Die Daueraufträge sind gerade nicht gelesen. Es wird nichts beendet." }; if (!L.liste.length) return { halt: "Es läuft kein Dauerauftrag." };
  const alle = /\b(?:alle|meine)\s+daueraufträge\b/iu.test(o.satz), wort = klein(zitat(o.satz) || (/dauerauftr(?:ag|äge)\s+(?:zu|für|über|mit)?\s*(.+?)[.!]*$/iu.exec(o.satz) || [])[1] || "");
  const l = alle ? L.liste : wort ? L.liste.filter((a) => klein(a.satz).includes(wort)) : L.liste.length === 1 ? L.liste : [];
  if (!l.length) return { halt: `Welchen Dauerauftrag? Es laufen: ${L.liste.map((a) => `„${txt(a.satz)}“`).join(", ")}. Sag zum Beispiel: Beende den Dauerauftrag „${txt(L.liste[0].satz).slice(0, 30)}“.` };
  return { zeilen: [[l.length === 1 ? "Dauerauftrag" : `Daueraufträge (${l.length})`, l.map((a) => txt(a.satz)).join(" · ")]], schritt: { porte: SELBST_TUER.DAUER, args: { konto: L.konto, auftraege: l.map((a) => ({ id: a.id, satz: a.satz, rhythmus: a.rhythmus, stand: a.stand })) }, text: l.length === 1 ? "Den Dauerauftrag beenden" : `${l.length} Daueraufträge beenden` } };
}

// ---- 4. KI an / aus -----------------------------------------------------------
const KI = /^(?:bitte\s+)?(?:(?:schalt|mach|stell)\S*\s+(?:bitte\s+)?die\s+ki\s+(aus|an|ein|ab)|ki\s+(aus|an|ein)(?:schalten)?)[.!]*$/iu;
async function kiLesen(o) {
  const m = KI.exec(o.satz), an = /^(?:an|ein)$/iu.test(m[1] || m[2]), K = await import("../../smart/kiSchalter.js");
  if (!K.kiSchalterSichtbar(o.kontext && o.kontext.drole)) return { halt: "Den Schalter der KI bedienen nur die Profile, denen die Administration das Recht gegeben hat." };
  if (K.kiIstAn() === an) return { halt: an ? "Die KI ist schon an." : "Die KI ist schon aus." };
  return { zeilen: [["KI", an ? "einschalten" : "ausschalten"]], offen: [an ? "Mit KI formuliert Wily einen Satz um, den er nicht kennt. Die Antwort kommt immer aus den Daten der App." : "Ohne KI versteht Wily nur die Sätze, die er selbst erkennt. Das gilt für die ganze Firma."], schritt: { porte: SELBST_TUER.KI, args: { an }, text: an ? "Die KI für die Firma einschalten" : "Die KI für die Firma ausschalten" } };
}

// ---- 5. Wort ins Wörterbuch ---------------------------------------------------
const WORT = /^(?:bitte\s+)?(?:merk\S*\s+dir\s+(?:bitte\s+)?(?:das\s+wort|den\s+namen|die\s+abkürzung|den\s+begriff|den\s+spitznamen)\s+(.+?)\s+(?:für|als|=)\s+(.+?)|(?:nimm|trag|schreib)\S*\s+(.+?)\s+(?:ins|in\s+das)\s+wörterbuch(?:\s+auf|\s+ein)?\s*(?::|für|als)\s+(.+?))[.!]*$/iu;
const ART_WORT = [["baustelle", /^(?:die\s+)?baustelle\s+/iu], ["kunde", /^(?:den\s+|der\s+)?kunden?\s+/iu], ["funktion", /^(?:die\s+)?funktion\s+/iu], ["ort", /^(?:den\s+)?ort\s+/iu], ["person", /^(?:die\s+)?person\s+/iu]];
async function wortLesen(o) {
  const m = WORT.exec(o.satz); const sauber = (s) => txt(s).replace(/^[„“"»«]+|[“”"»«]+$/gu, ""); const wort = sauber(m[1] || m[3]); let name = sauber(m[2] || m[4]), art = "";
  for (const [a, re] of ART_WORT) if (re.test(name)) { art = a; name = sauber(name.replace(re, "")); break; }
  if (!art) { const ort = orteIm(o.welt).find((x) => klein(x) === klein(name)); const p = personenImSatz(name, leuteVon(o.welt)); if (ort) { art = "baustelle"; name = ort; } else if (p.personen.length === 1) { art = "person"; name = p.personen[0].name; } }
  const zeilen = [["Wort", wort || "fehlt"], ["Bedeutung", name || "fehlt"]];
  if (wort && name && !art) return { halt: `„${name}“ kenne ich nicht als Baustelle, Person, Kunde, Funktion oder Ort. Nur dafür lerne ich Spitznamen.`, zeilen };
  if (!wort || !name || !art) return { halt: "Wily braucht das Wort und was es bedeutet. Zum Beispiel: Merk dir das Wort „Musti“ für die Baustelle Musterstadt Gbf.", zeilen };
  const { rechtOderStandard } = await import("../../../lib/rechteSpeicher.js"); if (!rechtOderStandard("woerterbuch.write", o.kontext && o.kontext.drole, ["master"])) return { halt: "Das Wörterbuch pflegt der Administrator. Sag: Weise dem Administrator eine Aufgabe zu.", zeilen };   // dasselbe Recht wie in der Datenbank : sonst kam die Absage erst nach dem « Ja »
  const W = await import("../../../lib/smart/woerterbuch.js");
  return { zeilen: [...zeilen, ["Art", W.BEDEUTUNG_ART_TEXT[art] || art]], schritt: { porte: SELBST_TUER.WORT, args: { wort, bedeutung: { art, name }, rolle: o.kontext.drole, von: txt(o.kontext.person && o.kontext.person.name) || o.kontext.drole }, text: "Das Wort im Wörterbuch der Firma vorschlagen und annehmen" } };
}

export const SELBST_GESTEN = Object.freeze([
  { id: "verlauf-leeren", titel: "Verlauf leeren", auftrag: "aufgabe-zuweisen", ansichten: null, re: VERLAUF, lesen: verlaufLesen },
  { id: "frage-merken", titel: "Frage merken", auftrag: "aufgabe-zuweisen", ansichten: null, re: MERKEN, lesen: merkenLesen },
  { id: "dauer-beenden", titel: "Dauerauftrag beenden", auftrag: "aufgabe-zuweisen", ansichten: null, re: DAUER, lesen: dauerLesen },
  { id: "ki-schalten", titel: "KI schalten", auftrag: "aufgabe-zuweisen", ansichten: null, re: KI, lesen: kiLesen },
  { id: "wort-merken", titel: "Wort ins Wörterbuch", auftrag: "aufgabe-zuweisen", ansichten: null, re: WORT, lesen: wortLesen },
]);

export const selbstTueren = () => ({
  [SELBST_TUER.VERLAUF]: async () => { const G = await gedaechtnis(); return G.verlaufLeeren(await speicher()) ? { ok: true } : nein("nicht_geschrieben", "Der Verlauf ließ sich nicht löschen."); },
  [SELBST_TUER.MERKEN]: async ({ text } = {}) => { const G = await gedaechtnis(), sp = await speicher(), fav = G.favoritenLesen(sp); if (fav === null) return nein("nicht_gelesen", "Die Favoriten sind nicht gelesen."); if (G.istFavorit(fav, text)) return { ok: true, neu: false, hinweis: "Die Frage stand schon bei den Favoriten." }; return G.favoritUmschalten(sp, text) ? { ok: true, neu: true } : nein("nicht_geschrieben", "Die Frage ließ sich nicht merken."); },
  selbstFrageVergessen: async ({ text, ergebnis } = {}) => { if (!ergebnis || !ergebnis.neu) return nein("nichts", "Hier ist nichts zurückzunehmen: die Frage stand schon bei den Favoriten."); const G = await gedaechtnis(), sp = await speicher(), fav = G.favoritenLesen(sp); if (!G.istFavorit(fav, text)) return { ok: true }; return G.favoritUmschalten(sp, text) ? { ok: true } : nein("nicht_geschrieben", "Die Frage ließ sich nicht aus den Favoriten nehmen."); },
  [SELBST_TUER.DAUER]: async ({ konto, auftraege = [] } = {}) => dauerSetzen(konto, auftraege, "beendet"),
  selbstDauerWieder: async ({ konto, auftraege = [] } = {}) => dauerSetzen(konto, auftraege, "aktiv"),
  [SELBST_TUER.KI]: async ({ an } = {}) => kiTun(an),
  selbstKiZurueck: async ({ an } = {}) => kiTun(!an),
  [SELBST_TUER.WORT]: async ({ wort, bedeutung, rolle, von } = {}) => {
    const { woerterbuchRepository: R } = await import("../../smart/woerterbuchRepository.js"); let r = null; try { r = await R.vorschlagen({ wort, bedeutung, von, rolle }); } catch (e) { const { fehlerKlartext } = await import("../../../lib/fehlerKlartext.js"); return nein("wort", txt(fehlerKlartext(e)) || "Das Wort ließ sich nicht eintragen."); }   /* nie der englische Text der Datenbank auf der Karte */ if (!r || r.refus) return nein("wort", txt(r && r.refus && (r.refus.text || r.refus)) || "Das Wort ließ sich nicht eintragen.");
    const a = r.eintrag && r.eintrag.stand !== "angenommen" ? await R.annehmen({ id: r.eintrag.id, wer: von, rolle }) : null; if (a && a.refus) return { ok: true, id: r.eintrag.id, hinweis: "Das Wort ist vorgeschlagen. Angenommen wird es im Wörterbuch." };
    return { ok: true, id: r.eintrag && r.eintrag.id, ...(r.unveraendert ? { hinweis: "Dieses Wort stand schon im Wörterbuch." } : {}) };
  },
});
async function dauerSetzen(konto, auftraege, stand) {
  const [K, D] = await Promise.all([import("../handelnKonto.js"), import("../../../lib/assistent/dauerauftraege.js")]); let n = 0, grund = "";
  for (const a of auftraege) { if (konto) { const r = await K.dauerKonto().stand(a, stand); if (r) grund = txt(r.text) || "Der Server hat Nein gesagt."; else n += 1; } else { const r = D.dauerauftragSetzen(await speicher(), a.id, stand); if (r.refus) grund = txt(r.refus.text || r.refus); else n += 1; } }
  return n === auftraege.length ? { ok: true } : nein("dauer", `${n} von ${auftraege.length} geändert. ${grund}`);
}
async function kiTun(an) { const K = await import("../../smart/kiSchalter.js"); const r = await K.kiSetzen(an); return r ? { ok: true } : nein("ki", "Der Server hat den Schalter nicht umgelegt. Es hat sich nichts geändert."); }
