// JOSAN HANDELN 12c (24.12.2026) — LES ORDRES QUI CALCULENT : « Prüfe die Machbarkeit », « Vergleiche Fahrt gegen Unterkunft », « Simuliere … mit Unterkunft statt Fahrt », « Simuliere den Abschluss ».
// Le résultat est une réponse, pas une carte : rien ne s'écrit, rien n'attend un « Ja ». Les calculs sont ceux des écrans ; ce qui manque se demande ou se dit.
import { txt } from "../handelnBueroHilfe.js"; import { euro, monatText } from "./geldHilfe.js"; import { zeitDit, projektName } from "./projektHilfe.js"; import { varianteLesen } from "./projektVariante.js"; import { monatDesSatzes, lesenMonat, HILFE } from "./geldMonat.js"; import { berlinTag, anzeigeTag } from "../../../lib/dates.js";

const punkt = (s) => { const t = txt(s); return /[.!?]$/u.test(t) ? t : `${t}.`; };
/** La forme des réponses courtes de Josan (unterwegs.js). */
/** SMART-1 26.12 (MA-TELEFON) : ein Schreiben steht als ein Blatt da, das Datum oben ; was fehlt und dass nichts hinausging, steht darunter, getrennt. */
export const blattBauen = (kopf, zeilen, hinweise = []) => ({ sprache: "de", art: "antwort", kurz: true, saetze: [{ text: `${String(kopf).replace(/[.]+$/u, "")}.`, kopf: true }, { text: zeilen.filter(Boolean).join("\n\n"), block: "schreiben" }, ...hinweise.filter(Boolean).map((t) => ({ text: `${String(t).replace(/[.]+$/u, "")}.`, grenze: true }))], gesten: [] });
export const antwortBauen = (kopf, { mehr = [], chips = [], gesten = [] } = {}) => ({ sprache: "de", art: "antwort", kurz: true, saetze: [{ text: punkt(kopf), kopf: true }, ...mehr.filter(Boolean).map((t) => ({ text: punkt(t) }))], gesten, ...(chips.length ? { vorschlaege: chips } : {}) });

async function machbarLesen(o) {
  const r = await varianteLesen(o, true); if (r.halt) return r; const Z = (r.urteil.zeilen || []).map((z) => txt(z.text)).filter(Boolean); const name = projektName(r.projekt);
  return { zeilen: r.zeilen, antwort: antwortBauen(r.luecken ? `${name}: So fehlen noch Leute` : r.fehlt.length ? `${name}: Nicht alles ist gelesen, das Urteil ist vorläufig` : `${name}: Mit den gelesenen Daten fehlt niemand`, { mehr: [...Z, r.fehlt.length ? `Nicht gelesen: ${r.fehlt.join(", ")}` : "", "Der Wochenplan ändert sich nicht"],
    chips: [{ text: "Als Variante speichern", frage: `${o.satz.replace(/^.*?machbarkeit\S*\s+(?:(?:für|von|vom|des|der)\s+)?(?:(?:auftrag\S*|projekt\S*)\s+)?/iu, "Speichere die Variante für ").replace(/[\s.!]+$/u, "")}, weil Machbarkeit geprüft` }] }) };
}

const zahl = (s) => { const m = /(\d+(?:\.\d{3})*)(?:,(\d{1,2}))?/u.exec(s || ""); return m ? Number(`${m[1].replace(/\./g, "")}.${m[2] || 0}`) : null; };
async function fahrtLesen(o) {
  const s = o.satz, L = await import("../../unterkunft/entscheidung.js"); const leute = zahl((/\b\d{1,3}\s*(?:leute|personen|mitarbeiter|köpfe|mann)\b/iu.exec(s) || [])[0]), km = zahl((/\d+(?:[.,]\d+)?\s*(?:km|kilometer)\b/iu.exec(s) || [])[0]), preis = zahl((/\d+(?:,\d{1,2})?\s*(?:€|euro)/iu.exec(s) || [])[0]);
  const zeit = zeitDit(s, o.jetzt), u = /\b(\d{1,2}:\d{2})\s*(?:-|–|bis)\s*(\d{1,2}:\d{2})\b/iu.exec(s), nacht = u ? L.istNachtschicht(`${u[1]}-${u[2]}`) : /\bnachtschicht/iu.test(s); const tage = zeit && !zeit.falsch ? L.tageAnzahl(zeit.ab, zeit.bis) : zahl((/\b\d{1,2}\s*tage?\b/iu.exec(s) || [])[0]);
  const zeilen = [["Leute", leute ? String(leute) : "fehlt"], ["Entfernung, einfach", km ? `${km} km` : "fehlt"], ["Tage", tage ? `${tage}${nacht ? ", Nachtschicht" : ""}` : "fehlt"], ["Preis je Nacht und Person", preis ? euro(preis) : "fehlt"]]; const bsp = "Zum Beispiel: Vergleiche Fahrt gegen Unterkunft: 4 Leute, 180 km, 5 Tage, 55 Euro pro Nacht";
  if (!leute || !km || !tage || !preis) return { halt: `Wie viele Leute, wie weit, wie lange, und was kostet die Nacht? ${bsp}`, zeilen }; const regeln = await o.lesen.fahrtRegeln(); if (!regeln) return { halt: "Die Regeln der Unterkunft sind gerade nicht gelesen. Es wird nichts gerechnet.", zeilen };
  const N = L.naechteRechnen({ tage, nachtSchicht: !!nacht }), F = L.fahrtKosten({ distanzKm: km, fahrten: leute * tage, regeln }), A = L.fahrtKosten({ distanzKm: km, fahrten: leute, regeln }); if (F.betrag == null) return { halt: `Die Fahrtkosten lassen sich nicht rechnen: ${F.grund === "regel_fehlt" ? "die Regel für die Fahrtkosten steht noch nicht in den Parametern der Unterkunft" : txt(F.formel)}.`, zeilen };
  if (!N.naechte) return { zeilen, antwort: antwortBauen("Für einen Tag braucht es keine Unterkunft", { mehr: [`Fahrten: ${euro(F.betrag)}`] }) }; const U = L.unterkunftKosten({ naechte: N.naechte * leute, preisProNachtEuro: preis, regeln }), V = L.ersparnisRechnen({ fahrtEuro: F.betrag, unterkunftEuro: U.betrag, anAbreiseEuro: A.betrag, regeln }), d = V.ersparnisEuro;
  return { zeilen, antwort: antwortBauen(d > 0 ? `Mit Unterkunft sind es ${euro(d)} weniger` : d < 0 ? `Mit Fahrt sind es ${euro(-d)} weniger` : "Beides kostet gleich viel", { mehr: [`Fahrt: ${euro(F.betrag)} für ${leute * tage} Hin- und Rückfahrten`, `Unterkunft: ${euro(U.betrag)} für ${N.naechte * leute} Übernachtungen, dazu ${euro(A.betrag)} An- und Abreise`,
    U.ueberDeckel ? "Der Preis je Nacht liegt über der Grenze aus den Parametern" : "", d > 0 && V.empfehlung === "fahrt" ? `Nach der Regel der Unterkunft reicht das noch nicht: sie verlangt ${String(V.schwelleProzent).replace(".", ",")} Prozent, hier sind es ${String(V.ersparnisProzent).replace(".", ",")}` : "", zeit && !zeit.falsch ? `Zeitraum ${anzeigeTag(zeit.ab)} bis ${anzeigeTag(zeit.bis)}` : "", "Es ist nichts gebucht"] }) };
}

async function abschlussLesen(o) {
  const m = monatDesSatzes(o.satz, o.jetzt), D = await (o.lesen.lohnMonat || lesenMonat)(m, o.kontext.drole); if (!D || D.darf === false) return { halt: "Das gehört nicht zu deinem Bereich." }; if (D.planFehlt || D.planFrueher || !D.res || !D.pruefung) return { halt: "Der Lohn dieses Monats ist nicht ganz gelesen. Es wird nichts gerechnet." };
  const { punktText } = await import("../../abschluss/offen.js"), P = (D.pruefung.punkte || []).filter((p) => p && p.offen > 0), n = (D.res.rows || []).length, S = D.res.summe || {}, M = monatText(D.monat), ab = D.abschluss && D.abschluss[D.monat];
  if (ab && ab.status === "geschlossen") return { antwort: antwortBauen(`${M} ist schon abgeschlossen`) }; const laeuft = D.monat >= berlinTag(o.jetzt).slice(0, 7);
  return { antwort: antwortBauen(`${M}, jetzt abgeschlossen: ${n === 1 ? "1 Person" : `${n} Personen`}${D.jePerson ? `, ${euro(S.brutto || 0)} brutto` : ""}`, { mehr: [laeuft ? "Der Monat läuft noch, die Zahlen sind der Stand von heute" : "", P.length ? `Ungeklärt blieben: ${P.map(punktText).map((t) => txt(t).replace(/\.$/u, "")).join("; ")}` : "Offene Punkte gibt es keine", P.length ? "Was diese Punkte in Euro ausmachen, steht erst fest, wenn sie geklärt sind" : "", "Es ist nichts abgeschlossen"],
    chips: [...new Set(P.map((p) => HILFE[p.id]).filter(Boolean))].slice(0, 3).map((t) => ({ text: t, frage: t })) }) };
}

const V = "^(?:bitte\\s+)?";
export const RECHNEN_GESTEN = Object.freeze([
  { id: "machbar", titel: "Machbarkeit prüfen", auftrag: "aufgabe-zuweisen", ansichten: ["projekte"], re: new RegExp(`${V}(?:(?:prüf|berechn|rechn|check)\\S*\\s.*\\bmachbarkeit\\b|(?:die\\s+)?machbarkeit\\s.*\\bprüfen\\b)`, "iu"), lesen: machbarLesen },
  { id: "fahrtunterkunft", titel: "Fahrt oder Unterkunft", auftrag: "aufgabe-zuweisen", ansichten: ["unterkunft", "rentab"], re: new RegExp(`${V}(?=.*\\bfahrt(?:en)?\\b)(?=.*(?:\\b|\\B(?=[äöüÄÖÜ]))(?:unterkunft|hotel|übernachtung)\\b)(?:(?:vergleich|simulier|berechn|rechn)\\S*\\s|.*\\b(?:vergleichen|simulieren|rechnen)\\b|(?:der\\s+)?vergleich\\b)`, "iu"), lesen: fahrtLesen },
  { id: "abschlusssim", titel: "Abschluss simulieren", auftrag: "aufgabe-zuweisen", ansichten: ["lohnmonat", "lohnauto"], re: new RegExp(`${V}(?:(?:simulier|berechn|rechn)\\S*\\s.*\\babschluss\\b|(?:den\\s+)?abschluss\\b.*\\bsimulieren\\b)`, "iu"), lesen: abschlussLesen },
]);
export const RECHNEN_LESEN = Object.freeze({ fahrtRegeln: async () => { const [{ unterkunftEntscheidungRegelnRepository: R, UNTERKUNFT_ENTSCHEIDUNG_REGELN_KEY: K }, { leseFehlerFuer }] = await Promise.all([import("../../unterkunft/repository.js"), import("../../../lib/leseFehler.js")]); const r = await R.lesen(); return leseFehlerFuer([K]) ? null : r; } });
