// ============================================================
//  MA-3 (24.12.2026) — LE CARBURANT ET LE MATÉRIEL, DITS : « Ich brauche Tankgeld für morgen », « Zieh meine Tankanfrage zurück », « Ich habe den
//  Tankbeleg verloren », « Ich nehme das Material an », « Ich bringe die Warnleuchte zurück », « Ich habe die Warnleuchte verloren ».
//  Mêmes juges et mêmes chiffres que les feuilles Tank (KraftstoffAnfrage, TankNachtraeglich) et Material (MaterialBlattUebergabe, VerlustMaMelden).
//  `lesen` n'écrit rien ; portes : ma5Tueren.js. Une photo se choisit après le « Ja ».
// ============================================================
import { euro } from "../../../lib/format.js"; import { txt, klein, periodeLesen, rufNeu } from "../handelnBueroHilfe.js"; import { anzeigeTag, berlinTag, dayDate, dateLabel, DAYS } from "../../../lib/dates.js"; import { kahl, nenn, grundAus } from "./ma4.js"; import { vergangenerTag } from "./ma6.js";

export const MA5_TUER = Object.freeze({ TANKGELD: "maTankAnfrage", TANK_ZURUECK: "maTankAnfrageZurueckziehen", BELEG_WEG: "maBelegVerloren", NOTFALL: "maNotfallTankung", ANNAHME: "maUebergabeAntwort", RUECKGABE: "maMaterialZurueck", VERLUST: "maMaterialVerlust" });
const PROFIL_FEHLT = { halt: "Dein Profil lädt gerade nicht. Es wird nichts gesendet." };
const zahlDe = (s) => Number(String(s).replace(/\.(?=\d{3}\b)/gu, "").replace(",", ".")); const tagVon = (a) => { const i = (a && a.schichtInfo) || {}; return [i.datum, i.baustelle].filter(Boolean).join(", ") || (a && a.createdAt ? anzeigeTag(berlinTag(new Date(a.createdAt))) : ""); };

/** Une lecture manque (pas de réseau) : la phrase part telle quelle à la Disposition, qui la traite. Ce message-là sait attendre sur le téléphone. */
export async function alsNachricht(o, was) { const r = await (await import("./ma2.js")).nachrichtLesen(o); return { ...r, offen: [`${was} gerade nicht gelesen. Darum geht es als Nachricht an die Disposition.`, ...(r.offen || [])] }; }

// ---- 1. l'argent du carburant ----------------------------------------------------------------
async function tankgeldLesen(o) {
  const M = o.welt && o.welt.ma; if (!M || !txt(M.maId)) return PROFIL_FEHLT; const { meine } = await import("./ma.js"), alle = meine(M), me = (M.stamm || []).find((m) => m && txt(m.id) === txt(M.maId)); if (!alle || !me) return PROFIL_FEHLT;
  const Q = await o.lesen.maTankWelt(M.maId); if (!Q) return alsNachricht(o, "Deine Tankdaten sind"); const heute = berlinTag(o.jetzt), wann = periodeLesen(kahl(o.satz), o.jetzt); const l = alle.filter((x) => (wann ? x.tag >= wann.von && x.tag <= wann.bis : x.tag >= heute));
  if (!l.length) return { halt: wann ? `Am ${anzeigeTag(wann.von)} steht keine Schicht von dir im Plan. Eine Fahrt ohne Schicht fragst du unter Tank an.` : "In deinem Plan steht keine kommende Schicht." }; const ort = l.filter((x) => txt(x.e.baustelle) && klein(o.satz).includes(klein(x.e.baustelle))), x = (ort.length ? ort : l)[0];
  const stand = await o.lesen.maBestaetigung([x.week]); if (!stand) return { halt: "Deine Bestätigungen laden gerade nicht. Es wird nichts gesendet." }; const st = ((stand.get(x.week.tag) && stand.get(x.week.tag).get(x.e.id)) || { st: "offen" }).st;
  const zeilen = [["Schicht", nenn(x)]]; if (st !== "bestaetigt") return { halt: "Bestätige zuerst diese Schicht. Sag dafür: Ich bestätige meine Schicht", zeilen }; const schon = Q.L.anfrageFuerSchicht ? (Q.anfragen || []).find((a) => a && a.schichtId === x.e.id && a.status !== "abgelehnt") : null; if (schon) return { halt: "Für diese Schicht hast du schon Tankgeld angefragt.", fertig: true, zeilen };
  const sd = M.stammdaten || Q.sd || {}, start = Q.startVorschlag(me); const ziel = Q.zielVorschlag({ tp: x.e.tp || "", zielAdresse: Q.zielAdresseVon(x.week, x.e, sd) }); const gesagt = txt((/\bnach\s+(\p{L}.*\d.*)$/iu.exec(kahl(o.satz)) || [])[1]).replace(/[\s.!]+$/u, ""), zielAdresse = gesagt && Q.L.adresseGenau(gesagt) ? gesagt : txt(ziel && ziel.zielAdresse);
  if (!start) return { halt: "Deine Startadresse fehlt oder ist nicht vollständig. Trag sie im Profil unter Meine Daten ein, mit Straße, Nummer und Ort.", zeilen }; if (!zielAdresse || !Q.L.adresseGenau(zielAdresse)) return { halt: `Für diese Baustelle steht keine genaue Adresse im Plan. Sag sie mir dazu. Zum Beispiel: Ich brauche Tankgeld für ${anzeigeTag(x.tag)} nach Bahnhofstraße 1, 12345 Musterstadt`, zeilen: [...zeilen, ["Start", start]] };
  const typ = /\b(?:bus|transporter|sprinter)\b/iu.test(o.satz) ? "bus" : "auto", hinRueck = !/\bnur\s+hin\b|\beinfach\b/iu.test(o.satz); const route = await Q.schaetzeRoute({ startAdresse: start, zielAdresse, umwege: [], hinRueck }).catch(() => null); const cfg = Q.einst || {};
  const verbrauch = Q.L.verbrauchFuer(typ, null, { auto: cfg.verbrauchAuto != null ? cfg.verbrauchAuto : sd.verbrauch, bus: cfg.verbrauchBus != null ? cfg.verbrauchBus : sd.verbrauchBus }); const km = route ? route.kmGesamt : null, betrag = Q.vorschlagMitRegel({ kmGesamt: km, verbrauchL100: verbrauch, preisEurL: +sd.preis || 2, regeln: Q.regeln });
  return { zeilen: [...zeilen, ["Fahrt", `${start} → ${zielAdresse}${hinRueck ? ", hin und zurück" : ""}`], ["Fahrzeug", typ === "bus" ? "Bus" : "Auto"], ["Vorschlag", betrag != null ? `${euro(betrag)} für ${String(km).replace(".", ",")} km` : "rechnet das Büro, die Strecke ist gerade nicht bekannt"]], offen: ["Das Büro prüft den Betrag. Umwege oder ein anderes Fahrzeug gibst du unter Tank ein."],
    schritt: { porte: MA5_TUER.TANKGELD, args: { anfrage: { clientRequestId: rufNeu(), schichtId: x.e.id, schichtInfo: { baustelle: x.e.baustelle, uhrzeit: x.e.uhrzeit, tagLabel: DAYS[x.e.tag], datum: dateLabel(dayDate(x.week.monday, x.e.tag)) }, besonderheit: false, besonderheitGrund: null, motiv: null, fahrzeugId: null, fahrzeugTyp: typ, privatFahrzeug: null, startAdresse: start, zielAdresse, hinRueck, umwege: [],
      baustellen: [{ schichtId: x.e.id, baustelle: x.e.baustelle || "", primaer: true }], kmEinfach: route ? route.kmEinfach : null, kmBerechnet: km, betragVorschlag: betrag, dateiId: null, dateiIds: [], dateiName: null, dateiNamen: [] } }, text: `Tankgeld anfragen${betrag != null ? `: ${euro(betrag)}` : ""}` } };
}
const NACHTRAG_AUS = "Das ist in der App noch nicht freigeschaltet. Bitte ruf das Büro an.";
async function tankZurueckLesen(o) {
  const M = o.welt && o.welt.ma; if (!M || !txt(M.maId)) return PROFIL_FEHLT; const Q = await o.lesen.maTankWelt(M.maId); if (!Q) return alsNachricht(o, "Deine Tankanfragen sind"); if (!Q.N.nachtraeglichAn()) return { halt: NACHTRAG_AUS };
  const l = Q.anfragen.filter((a) => Q.N.offenFuerMa(a)); if (!l.length) return { halt: "Bei dir wartet keine Tankanfrage, die du zurückziehen kannst." }; const s = klein(o.satz), ort = l.filter((a) => a.schichtInfo && txt(a.schichtInfo.baustelle) && s.includes(klein(a.schichtInfo.baustelle))), a = (ort.length ? ort : l)[0]; const grund = grundAus(o.satz);
  return { zeilen: [["Tankanfrage", tagVon(a)], ["Betrag", a.betragVorschlag != null ? euro(a.betragVorschlag) : "offen"], ...(grund ? [["Grund", grund]] : [])], offen: l.length > 1 ? [`Es warten ${l.length} Anfragen. Das ist die neueste.`] : [], schritt: { porte: MA5_TUER.TANK_ZURUECK, args: { anfrageId: a.id, grund }, text: "Die Tankanfrage zurückziehen" } };
}
async function belegWegLesen(o) {
  const M = o.welt && o.welt.ma; if (!M || !txt(M.maId)) return PROFIL_FEHLT; const Q = await o.lesen.maTankWelt(M.maId); if (!Q) return alsNachricht(o, "Deine Tankanfragen sind"); if (!Q.N.nachtraeglichAn()) return { halt: NACHTRAG_AUS };
  const l = Q.anfragen.filter((a) => Q.N.belegVerlustMeldbar(a, o.jetzt)); if (!l.length) return { halt: "Zu keiner deiner Tankanfragen fehlt gerade ein Beleg." }; const s = klein(o.satz), vorbei = vergangenerTag(o.satz, o.jetzt), wann = vorbei ? { von: vorbei, bis: vorbei } : null, isoVon = (a) => { const m = /(\d{2})\.(\d{2})\.(\d{4})?/u.exec(tagVon(a)); return m ? `${m[3] || txt(a.createdAt).slice(0, 4)}-${m[2]}-${m[1]}` : ""; }, amTag = wann ? l.filter((a) => isoVon(a) && isoVon(a) >= wann.von && isoVon(a) <= wann.bis) : [], ort = (amTag.length ? amTag : l).filter((a) => a.schichtInfo && txt(a.schichtInfo.baustelle) && s.includes(klein(a.schichtInfo.baustelle))), n = ort.length ? ort : amTag.length ? amTag : l;
  if (n.length > 1) return { halt: "Zu welcher Fahrt gehört der Beleg? Nenn bitte den Tag oder die Baustelle dazu.", zeilen: [["Offene Belege", n.slice(0, 5).map(tagVon).join(" · ")]] }; const grund = grundAus(o.satz) || "Der Beleg ist verloren";
  return { zeilen: [["Fahrt", tagVon(n[0])], ["Meldung", "Beleg verloren"], ["Grund", grund]], offen: ["Das Büro entscheidet, wie es weitergeht."], schritt: { porte: MA5_TUER.BELEG_WEG, args: { anfrageId: n[0].id, grund }, text: "Den Beleg als verloren melden" } };
}
async function notfallLesen(o) {
  const M = o.welt && o.welt.ma; if (!M || !txt(M.maId)) return PROFIL_FEHLT; const { nachtraeglichAn } = await import("../../kraftstoff/maNachtraeglich.js"); if (!nachtraeglichAn()) return { halt: NACHTRAG_AUS };
  const b = /(\d{1,4}(?:[.,]\d{1,2})?)\s*(?:€|euro|eur)(?![a-zäöü])/iu.exec(o.satz), l = /(\d{1,3}(?:[.,]\d{1,2})?)\s*(?:liter|l)(?![a-zäöü])/iu.exec(o.satz), betrag = b ? zahlDe(b[1]) : null, liter = l ? zahlDe(l[1]) : null; const grund = txt(kahl(o.satz).replace(b ? b[0] : "", " ").replace(l ? l[0] : "", " ").replace(/^.*?:\s*/u, "").replace(/^(?:[\s,.;]|für\b|und\b)+|[\s,.;]+$/giu, "").replace(/\s*,(?:\s*,)+/gu, ",").replace(/\s+/gu, " "));
  const zeilen = [["Meldung", "Notfall-Tankung"], ["Betrag", betrag ? euro(betrag) : "fehlt"], ["Liter", liter ? String(liter).replace(".", ",") : "fehlt"], ["Grund", grund || "fehlt"]]; if (!betrag || !liter || !grund) return { halt: "Sag mir Betrag, Liter und Grund. Zum Beispiel: Notfall-Tankung: 60 Euro, 35 Liter, der Tank war auf der Fahrt leer", zeilen };
  return { zeilen, offen: ["Nach dem Ja wählst du das Foto vom Beleg aus."], schritt: { porte: MA5_TUER.NOTFALL, args: { betrag, liter, grund, ruf: rufNeu() }, text: "Das Foto auswählen und die Notfall-Tankung senden" } };
}

// ---- 2. le matériel ---------------------------------------------------------------------------------
const MENGE = /\b(\d{1,4}(?:[.,]\d{1,2})?)\b(?!\s*(?:uhr|\.|%))/u;
const wortStamm = (n) => klein(n).split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 3);
/** Les lignes que la phrase nomme : le nom entier d'abord, sinon un mot du nom (« Leuchte » pour « Warnleuchte » : non ; « Warnleuchten » pour « Warnleuchte » : oui). */
const genannt = (l, satz) => { const s = klein(satz), ganz = l.filter((x) => txt(x.name).length > 2 && s.includes(klein(x.name))); return ganz.length ? ganz : l.filter((x) => wortStamm(x.name).some((w) => s.split(/[^\p{L}\p{N}]+/u).some((y) => y.length > 3 && (y.startsWith(w.slice(0, Math.max(4, w.length - 2))) && Math.abs(y.length - w.length) < 4)))); };
const stk = (n, e) => `${String(n).replace(".", ",")} ${txt(e) || "Stück"}`;
const uebergabeLesen = (annahme) => async (o) => {
  const M = o.welt && o.welt.ma; if (!M || !txt(M.maId)) return PROFIL_FEHLT; const Q = await o.lesen.maMaterialWelt({ maId: M.maId, name: M.name }); if (!Q) return alsNachricht(o, "Dein Material ist"); if (!Q.offen.length) return { halt: "Für dich liegt keine Übergabe bereit, die auf deine Antwort wartet." };
  const nach = genannt(Q.offen, o.satz), l = nach.length ? nach : Q.offen; const zeilen = l.map((u) => ["Übergabe", `${stk(u.menge, u.einheit)} ${u.name}${u.baustelle ? ` · ${u.baustelle}` : ""}`]); const grund = grundAus(o.satz);
  if (annahme === "abgelehnt") { if (l.length > 1) return { halt: "Welche Übergabe lehnst du ab? Nenn bitte das Material.", zeilen }; if (!grund) return { halt: `Warum lehnst du ab? Zum Beispiel: Ich lehne ${l[0].name} ab, weil es kaputt ist`, zeilen: [...zeilen, ["Grund", "fehlt"]] }; }
  let menge = null; if (annahme === "teilweise") { if (l.length > 1) return { halt: "Bei welchem Material fehlt etwas? Nenn bitte das Material.", zeilen }; const m = MENGE.exec(kahl(o.satz)); menge = m ? zahlDe(m[1]) : null; if (!(menge > 0 && menge < l[0].menge)) return { halt: `Wie viel hast du bekommen? Zum Beispiel: Ich habe nur ${Math.max(1, Math.floor(l[0].menge / 2))} ${l[0].name} bekommen`, zeilen }; }
  return { zeilen: [...zeilen, ...(menge ? [["Bekommen", stk(menge, l[0].einheit)]] : []), ["Deine Antwort", annahme === "voll" ? "Angenommen, einsatzbereit" : annahme === "teilweise" ? "Nur teilweise bekommen" : "Abgelehnt"], ...(grund && annahme !== "voll" ? [["Grund", grund]] : [])], offen: [annahme === "voll" ? "Ist etwas beschädigt, sag vorher Nein und lehne es mit Grund ab. Danach steht das Material auf deinem Namen." : "Diese Antwort lässt sich hier nicht zurückholen."],
    schritte: l.map((u) => ({ porte: MA5_TUER.ANNAHME, args: { id: u.id, details: { zustand: "einsatzbereit", notiz: annahme === "voll" ? "" : grund || `Nur ${stk(menge, u.einheit)} bekommen`, maengel: "", fotoId: null, fotoName: null, annahme, ...(menge ? { mengeErhalten: menge } : {}) } }, text: `${annahme === "voll" ? "Annehmen" : annahme === "teilweise" ? "Teilweise annehmen" : "Ablehnen"}: ${u.name}` })) };
};
const meinsLesen = (art) => async (o) => {
  const M = o.welt && o.welt.ma; if (!M || !txt(M.maId)) return PROFIL_FEHLT; const Q = await o.lesen.maMaterialWelt({ maId: M.maId, name: M.name }); if (!Q) return alsNachricht(o, "Dein Material ist"); if (!Q.mein.length) return { halt: "Auf deinem Namen steht gerade kein Material." };
  const nach = genannt(Q.mein, o.satz), n = nach.length ? nach : Q.mein.length === 1 && /\b(?:das\s+(?:zeug|material|ding|teil|ganze)|mein\s+material|alles)\b/iu.test(o.satz) ? Q.mein : []; const liste = [["Bei dir", Q.mein.slice(0, 6).map((m) => `${stk(m.menge, m.einheit)} ${m.name}`).join(", ")]];
  if (n.length !== 1) return { halt: art === "zurueck" ? "Was bringst du zurück? Nenn bitte ein Material." : "Was ist verloren? Nenn bitte ein Material.", zeilen: liste }; const x = n[0], m = MENGE.exec(kahl(o.satz)), menge = m ? zahlDe(m[1]) : art === "zurueck" ? x.menge : 1; const zeilen = [["Material", x.name], ["Menge", stk(menge, x.einheit)], ["Baustelle", x.baustelle]];
  if (x.unterwegs && !(x.menge > 0)) return { halt: "Deine Rückgabe liegt schon beim Lager. Es wird nichts doppelt gesendet.", fertig: true, zeilen: zeilen.slice(0, 1) };
  if (!(menge > 0) || menge > x.menge) return { halt: `Bei dir ${x.menge === 1 ? "steht" : "stehen"} nur ${stk(x.menge, x.einheit)}.`, zeilen };
  if (art === "zurueck") { const kaputt = /\b(?:kaputt|defekt|beschädigt)\b/iu.test(o.satz); return { zeilen: [...zeilen, ["Zustand", kaputt ? "defekt" : "einsatzbereit"]], offen: ["Nach dem Ja machst du ein Foto vom Material. Das Lager bestätigt die Rückgabe."], schritt: { porte: MA5_TUER.RUECKGABE, args: { artikelId: x.artikelId, baustelle: x.baustelle, menge, zustand: kaputt ? "defekt" : "einsatzbereit", notiz: grundAus(o.satz), ruf: rufNeu() }, text: "Das Foto auswählen und die Rückgabe senden" } }; }
  const grund = grundAus(o.satz); if (!grund) return { halt: `Wie ist es passiert? Zum Beispiel: Ich habe ${x.name} verloren, weil es vom Wagen gefallen ist`, zeilen: [...zeilen, ["Grund", "fehlt"]] };
  return { zeilen: [...zeilen, ["Grund", grund]], offen: ["Die Materialwirtschaft prüft die Meldung und entscheidet."], schritt: { porte: MA5_TUER.VERLUST, args: { artikelId: x.artikelId, baustelle: x.baustelle, menge, grund, ruf: rufNeu() }, text: "Den Verlust melden" } };
};

const FRAGE = /\?|^(?:wann|wo|wer|wie|was|warum|welche\S*|kann\s+ich|darf\s+ich|muss\s+ich|soll\s+ich|habe\s+ich)\b/iu;
const TANKGELD = /^(?:(?:ich|wir)\s+(?:brauche?n?|benötige?n?|bräuchten?|möchten?|wollen?|will|hätte)\b.*\b(?:tankgeld|spritgeld|benzingeld|geld\s+(?:für|zum)\s+(?:das\s+|den\s+)?(?:tanken|sprit|benzin|tank))(?![\p{L}])|(?:beantrag|frag|stell|schick)\S*\b.*\b(?:tankgeld|spritgeld|benzingeld|tankanfrage|kraftstoff-?anfrage)\b|(?:tankgeld|spritgeld|tankanfrage)\b.*\b(?:anfragen|beantragen|stellen|für)\b|ich\s+(?:muss|will|möchte)\b.*\btanken$)/iu;
const TANK_ZURUECK = /^(?:(?:ich\s+)?(?:zieh|nimm|nehm|storn|lösch|brich)\S*\b.*\b(?:tankanfrage|tankgeld|kraftstoff-?anfrage)\b|(?:tankanfrage|tankgeld)\b.*\b(?:zurückziehen|stornieren|löschen))/iu;
const BELEG_WEG = /^(?:(?:ich\s+)?(?:hab\S*|finde?)\b.*\b(?:tank)?(?:beleg|quittung)\b.*\b(?:verloren|nicht\s+mehr|weggeworfen)|(?:der|mein|die|meine)\s+(?:tank)?(?:beleg|quittung)\s+ist\s+(?:weg|verloren|zerrissen|kaputt|nass)|(?:tank)?beleg\s+verloren)/iu;
const NOTFALL = /^(?:(?:ich\s+)?(?:melde?\S*\s+)?(?:eine?\s+)?notfall-?\s?tankung\b|notfall\b.*\b(?:tank\S*|getankt|sprit|benzin)\b|ich\s+(?:musste|hab\S*)\b.*\b(?:ohne\s+anfrage|im\s+notfall|selbst|notfall)\b.*\b(?:tanken|getankt))/iu;
const DAS = "(?:das\\s+|mein\\s+|alles\\s+)?(?:material|die\\s+übergabe|übergabe|ware|werkzeug)";
const ANNEHMEN = new RegExp(`^(?:(?:ich\\s+)?(?:nehme?|bestätige?)\\b.*(?:\\s|^)(?:material|übergabe|werkzeug|ware)\\b(?:\\s+(?:jetzt\\s+)?an)?$|(?:ich\\s+)?hab\\S*\\s+(?:${DAS}|alles)\\s+(?:erhalten|bekommen|übernommen)$|(?:das\\s+)?material\\s+(?:ist\\s+)?(?:da|angekommen|angenommen|vollständig|komplett)$)`, "iu");
const TEILWEISE = /^ich\s+hab\S*\s+nur\s+(?:\d+\b|(?:einen\s+|zum\s+)?teil\b|die\s+hälfte\b).*\b(?:bekommen|erhalten)\b/iu;
const LEHNE_AB = /^(?:ich\s+)?(?:lehne?)\b.*(?:\s|^)(?:übergabe|material|werkzeug)\b.*\bab\b|^(?:ich\s+)?(?:nehme)\b.*(?:\s|^)(?:übergabe|material|werkzeug)\b.*\bnicht\s+an\b/iu;
const ZURUECK = /^(?:ich\s+(?:bringe?|gebe?|habe?|möchte|will)\b.*\b(?:zurück|zurückgeben|zurückbringen|zurückgebracht|zurückgegeben)|(?:material|werkzeug)\s+(?:zurückgeben|zurückbringen))$/iu;
const VERLUST = /^(?:(?:ich|wir)\s+(?:hab\S*)\b.*\bverloren|(?:mir|uns)\s+(?:fehlt|wurde)\b.*(?:\bgestohlen)?|(?:das|der|die|mein\S*)\s+\S.*\b(?:ist|sind|wurden?)\s+(?:weg|verloren(?:\s+gegangen)?|gestohlen(?:\s+worden)?|geklaut))$/iu;
const KEIN_MATERIAL = /\b(?:beleg|quittung|geld|handy|telefon|ausweis|führerschein|schlüssel|stunden|schicht|urlaub|karte|kollege\S*|leute|mann|auto|bus|wagen|antrag\S*|anfrage\S*|zusage|passwort|weg\s+verloren)\b/iu;

const vor = (s) => kahl(s).replace(/(?::\s|,\s|\b(?:weil|wegen|denn)\b).*$/iu, "").trim();
const g = (id, titel, auftrag, test, lesen) => ({ id, titel, auftrag, re: { test: (s) => !FRAGE.test(kahl(s)) && test(vor(s), kahl(s)) }, lesen });
export const MA5_GESTEN = Object.freeze([
  g("ma_beleg_verloren", "Tankbeleg verloren", "tankbeleg-verloren", (s) => BELEG_WEG.test(s), belegWegLesen),
  g("ma_tank_zurueck", "Tankanfrage zurückziehen", "tankanfrage-zurueck", (s) => TANK_ZURUECK.test(s), tankZurueckLesen),
  g("ma_tank_notfall", "Notfall-Tankung melden", "tank-notfall", (s, ganz) => NOTFALL.test(ganz), notfallLesen),
  g("ma_tankgeld", "Tankgeld anfragen", "tankanfrage-stellen", (s) => TANKGELD.test(s) && !/\b(?:nicht|kein\S*|beleg)\b/iu.test(s), tankgeldLesen),
  g("ma_uebergabe_nein", "Übergabe ablehnen", "uebergabe-antworten", (s) => LEHNE_AB.test(s), uebergabeLesen("abgelehnt")),
  g("ma_uebergabe_teil", "Übergabe teilweise annehmen", "uebergabe-antworten", (s) => TEILWEISE.test(s) && !/\b(?:euro|stunden|geld|lohn|gehalt)\b/iu.test(s), uebergabeLesen("teilweise")),
  g("ma_uebergabe_ja", "Material annehmen", "uebergabe-antworten", (s) => ANNEHMEN.test(s) && !/\b(?:nicht|kein\S*|nur)\b/iu.test(s), uebergabeLesen("voll")),
  g("ma_material_zurueck", "Material zurückgeben", "material-zurueck", (s) => ZURUECK.test(s) && !KEIN_MATERIAL.test(s) && !/\bnicht\b/iu.test(s), meinsLesen("zurueck")),
  g("ma_material_verlust", "Material verloren", "material-verlust", (s) => VERLUST.test(s) && !KEIN_MATERIAL.test(s) && !/\b(?:nicht|fehlt|krank)\b/iu.test(s), meinsLesen("verlust")),
]);

export const MA5_LESEN = Object.freeze({
  /** Tout ce que l'assistant Tank lit et calcule ; `null` : pas lu. */
  maTankWelt: async (maId) => {
    const [{ kraftstoffRepository: R }, { fuhrparkRepository: F }, L, N, { startVorschlag }, { zielVorschlagDerSchicht }, { zielAdresseVon }, { schaetzeRoute }, { vorschlagMitRegel }, { leseFehlerFuer }] = await Promise.all([import("../../kraftstoff/repository.js"), import("../../fuhrpark/repository.js"), import("../../kraftstoff/logic.js"), import("../../kraftstoff/maNachtraeglich.js"), import("../../kraftstoff/startVorschlag.js"), import("../../kraftstoff/treffpunkt.js"), import("../../kraftstoff/hooks.js"), import("../../kraftstoff/km.js"), import("../../kraftstoff/vorschlagRegel.js"), import("../../../lib/leseFehler.js")]);
    const [u, regeln, einst] = await Promise.all([R.uebersicht(maId), R.verbrauchRegeln().catch(() => null), F.einstellungen().catch(() => ({}))]); if (!u || !Array.isArray(u.anfragen) || leseFehlerFuer(["state:fuelreq"])) return null;
    return { anfragen: u.anfragen, regeln, einst: einst || {}, L, N, startVorschlag, zielVorschlag: zielVorschlagDerSchicht, zielAdresseVon, schaetzeRoute, vorschlagMitRegel };
  },
  /** Mes remises sans réponse et ce qui est chez moi, avec les règles de l'écran Material ; `null` : pas lu. */
  maMaterialWelt: async ({ maId, name }) => {
    const [{ materialRepository, MATERIAL_KEY }, L, { leseFehlerFuer }] = await Promise.all([import("../../material/repository.js"), import("../../material/logic.js"), import("../../../lib/leseFehler.js")]); const S = await materialRepository.uebersicht(); if (!S || !Array.isArray(S.bewegungen) || !Array.isArray(S.inventar) || leseFehlerFuer(MATERIAL_KEY)) return null;
    const art = new Map(S.inventar.map((a) => [a.id, a])), mir = (b) => (txt(b.empfaengerId) && txt(b.empfaengerId) === txt(maId)) || klein(b.empfaenger) === klein(name);
    const prueft = (m) => (S.rueckgaben || []).filter((r) => r && r.status === "pruefung" && r.artikelId === m.artikelId && klein(r.baustelle) === klein(m.baustelle) && (txt(r.maId) ? txt(r.maId) === txt(maId) : klein(r.maName) === klein(name))).reduce((s, r) => s + (Number(r.menge) || 0), 0);   // déjà rendu, le Lager ne l'a pas encore compté
    return { offen: S.bewegungen.filter((b) => b && mir(b) && L.uebergabeNochUnterwegs(b, S.bewegungen)).map((b) => { const a = art.get(b.artikelId) || {}; return { id: b.id, artikelId: b.artikelId, name: txt(a.name) || "Material", menge: L.uebergabeUnterwegsMenge(b, S.bewegungen), einheit: a.einheit, baustelle: txt(b.baustelle) }; }),
      mein: L.meinMaterialOhneUnterwegs(S.inventar, S.bewegungen, name, maId).map((m) => ({ artikelId: m.artikelId, name: txt(m.name), einheit: m.einheit, baustelle: m.baustelle, unterwegs: prueft(m), menge: Math.max(0, m.menge - prueft(m)) })) };
  },
});
