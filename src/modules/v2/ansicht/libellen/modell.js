// ============================================================
//  V2 · LIBELLÉS §10.2 · modell.js (plan 1217, V2-TERRAIN LOT 3b) — « une phrase, une valeur, un périmètre, une action »
//  pour chaque écran V1 du tableau « Libellés proposés pour l'interface allemande » (concept 10.2), adaptés à la prod :
//   Deckung · Machbarkeit · Digitaler Zwilling · Kraftstoff · Selbstständigkeit · Mein digitaler Zwilling.
//  Chaque fonction rend { satz, zahl, umfang, aktion, ton } ; une donnée absente → « nicht gemessen » / « nicht gelesen »,
//  jamais 0. PUR (l0 messung seulement). Recette : R53 (43/176 → 24 %, 133 offen ; file commune à part), R54 (sept
//  justificatifs sans montant → total inconnu, sous-total et zéros identifiables).
// ============================================================
import { nichtAllesGeladen } from "../../../../lib/planUngelesen.js"; import { messwert, anteil, summe } from "../../l0/messung.js"; import { euroSatz } from "../../../../lib/format.js"; import { nichtLesbar } from "../../../../lib/nichtLesbar1223.js";

const ganz = (n) => Number.isInteger(n) && n >= 0;
const de = (x, st = 1) => Number(x).toLocaleString("de-DE", { minimumFractionDigits: st === 2 ? 2 : 0, maximumFractionDigits: st });
const kwText = (kw) => (ganz(kw) && kw > 0 ? `KW ${String(kw).padStart(2, "0")}` : "");

/** Deckung : « 53 Personentage fehlen rechnerisch · KW 51 · nach Funktion » ; geste « Nach Tag aufteilen ». */
export function deckungLibell({ personentageFehlen = null, kw = null, unsicher = null } = {}) {
  const k = kwText(kw);
  if (!ganz(personentageFehlen)) return { satz: "Deckung nicht gemessen", zahl: "nicht gemessen", umfang: k, aktion: null, ton: "ungemessen" };
  if (personentageFehlen === 0) return { satz: `${k ? `${k} ` : ""}rechnerisch gedeckt`.trim(), zahl: ganz(unsicher) && unsicher ? `${unsicher} Personentage unsicher` : "", umfang: "nach Funktion", aktion: null, ton: ganz(unsicher) && unsicher ? "warnung" : "gut" };
  return { satz: `${personentageFehlen} Personentage fehlen rechnerisch`, zahl: [k, "nach Funktion"].filter(Boolean).join(" · "), umfang: k, aktion: "Nach Tag aufteilen", ton: "warnung" };
}

/**
 * Machbarkeit : en prod, le contrôle COMMUN est déjà fait (hotfix:machbarkeit_paar_1215 AN) — la phrase du concept
 * « gemeinsame Besetzung noch offen » serait fausse : elle n'est dite QUE si le commun n'a pas tourné (paar = false).
 */
export function machbarkeitLibell({ offen = null, gemeinsam = null, paar = true } = {}) {
  if (!ganz(offen)) return { satz: "Machbarkeit nicht gemessen", zahl: "nicht gemessen", umfang: "", aktion: null, ton: "ungemessen" };
  const g = gemeinsam && ganz(gemeinsam.posten) && ganz(gemeinsam.gedeckt) ? gemeinsam : null;
  if (g) return { satz: `${offen} offene Stellen gemeinsam geprüft`, zahl: `${g.gedeckt} von ${g.posten} Posten gemeinsam besetzbar${g.posten - g.gedeckt ? ` · ${g.posten - g.gedeckt} fehlen` : ""}`, umfang: "eine Person, ein Posten je Zeitfenster", aktion: "Gemeinsam prüfen", ton: g.posten > g.gedeckt ? "warnung" : "gut" };
  return paar
    ? { satz: `${offen} offene Stellen gemeinsam geprüft`, zahl: "Ergebnis der gemeinsamen Prüfung nicht gelesen", umfang: "", aktion: "Gemeinsam prüfen", ton: "ungemessen" }
    : { satz: `${offen} offene Stellen einzeln geprüft`, zahl: "gemeinsame Besetzung noch offen", umfang: "", aktion: "Gemeinsam prüfen", ton: "warnung" };
}

/** Digitaler Zwilling (R53) : « 43 von 176 Berichtstagen erfasst · 24 % · 133 offen » ; geste « Fällige Berichte ». */
export function berichteLibell({ erfasst = null, gesamt = null, faellig = null } = {}) {
  if (!ganz(erfasst) || !ganz(gesamt) || (!erfasst && nichtAllesGeladen())) return { satz: "Berichtstage nicht gemessen", zahl: "nicht gemessen", umfang: "", aktion: null, ton: "ungemessen" };
  const q = anteil(messwert({ wert: erfasst, einheit: "Tage" }), messwert({ wert: gesamt, einheit: "Tage" }), { bedarfFestgestellt: true });
  const proz = q.zustand === "gemessen" ? `${Math.round((erfasst / gesamt) * 100)} %` : "ohne Bezug";
  const rest = Math.max(0, gesamt - erfasst);
  return { satz: `${erfasst} von ${gesamt} Berichtstagen erfasst`, zahl: `${proz} · ${rest} offen`, umfang: ganz(faellig) ? `${faellig} schon fällig` : "", aktion: "Fällige Berichte", ton: rest ? "warnung" : "gut" };
}

/**
 * Kraftstoff (R54) : `betraege` = [number | null] ; un montant absent n'est pas 0 → « Gesamtkosten offen · 7 Beträge fehlen »,
 * le sous-total connu et les zéros réels comptés à part. Geste « Belege prüfen ».
 */
export function kraftstoffLibell(betraege = []) {
  if (!Array.isArray(betraege)) return { satz: "Kraftstoffkosten nicht gelesen", zahl: "nicht gelesen", umfang: "", aktion: null, ton: "ungemessen" };
  const s = summe(betraege.map((w) => messwert({ wert: Number.isFinite(w) ? w : null, einheit: "€" })));
  const nullen = s.nullen ? ` · ${s.nullen} × 0 € (erfasst)` : "";
  if (s.zustand === "vollstaendig") return { satz: `Gesamtkosten ${euroSatz(s.summe, de(s.summe, 2))}`, zahl: `${betraege.length} ${betraege.length === 1 ? "Beleg" : "Belege"}${nullen}`, umfang: "", aktion: "Belege prüfen", ton: "gut" };
  if (s.zustand === "teilweise") return { satz: "Gesamtkosten offen", zahl: `${s.fehlen} ${s.fehlen === 1 ? "Betrag fehlt" : "Beträge fehlen"} · bekannt: ${euroSatz(s.summe, de(s.summe, 2))}${nullen}`, umfang: `${betraege.length} Belege`, aktion: "Belege prüfen", ton: "warnung" };
  return { satz: "Gesamtkosten offen", zahl: betraege.length ? `${s.fehlen} ${s.fehlen === 1 ? "Betrag fehlt" : "Beträge fehlen"} · kein Betrag bekannt` : "keine Belege", umfang: "", aktion: betraege.length ? "Belege prüfen" : null, ton: betraege.length ? "warnung" : "ungemessen" };
}

/** Selbstständigkeit : « 661 Aktionen laut Einstellung automatisch · 104 bleiben bei dir » ; geste « Ausführung ansehen ». */
export function selbstLibell({ automatisch = null, beiDir = null } = {}) {
  if (!ganz(automatisch) || !ganz(beiDir)) return { satz: "Einstellung nicht gelesen", zahl: "nicht gelesen", umfang: "", aktion: null, ton: "ungemessen" };
  return { satz: `${automatisch} Aktionen laut Einstellung automatisch`, zahl: `${beiDir} bleiben bei dir`, umfang: "Einstellung, nicht Ergebnis", aktion: "Ausführung ansehen", ton: "neutral" };
}

/**
 * Mein digitaler Zwilling : « Heute keine eigenen Schritte oder Aufträge offen · 356 Punkte in der gemeinsamen Liste » ;
 * lecture incomplète → « Eigene Aufgaben noch nicht vollständig geprüft » ; geste « Wo werde ich gebraucht? ».
 * La file commune est un compte INDÉPENDANT (R53) : jamais additionné aux tâches propres.
 */
export function mzLibell({ eigene = null, gemeinsam = null, vollstaendig = true } = {}) {
  const liste = ganz(gemeinsam) ? `${gemeinsam} ${gemeinsam === 1 ? "Punkt" : "Punkte"} in der gemeinsamen Liste` : "gemeinsame Liste nicht gelesen";   // 19.12 (MZ) : « 1 Punkt », jamais « 1 Punkte » (rendu seulement clé concept:v2_libellen_1218 AN)
  if (!vollstaendig || !ganz(eigene)) return { satz: "Eigene Aufgaben noch nicht vollständig geprüft", zahl: liste, umfang: "", aktion: "Erneut prüfen", ton: "ungemessen" };
  if (eigene === 0) return { satz: "Heute keine eigenen Schritte oder Aufträge offen", zahl: liste, umfang: "", aktion: "Wo werde ich gebraucht?", ton: "gut" };
  return { satz: `${eigene} ${eigene === 1 ? "eigener Schritt" : "eigene Schritte"} heute offen`, zahl: liste, umfang: "", aktion: "Meine Aufgaben öffnen", ton: "warnung" };
}

/**
 * Deckung depuis la prévision DÉJÀ calculée par l'hôte (abdeckung4Wochen : { stand, wochen:[{kw, isoJahr, defizit, unsicher}] }) :
 * la première semaine en déficit, sinon la première semaine. `null` (en calcul) → pas de ligne ; non mesuré → « nicht gemessen ».
 */
export function deckungAusAbdeckung(abdeckung) {
  if (!abdeckung || abdeckung.rechnet === true) return null;
  const wochen = (Array.isArray(abdeckung.wochen) ? abdeckung.wochen.filter((w) => w && Number.isFinite(Number(w.defizit))) : []).map((w) => (w.mangel && w.mangel.gesagt ? { ...w, defizit: w.mangel.fehlen, unsicher: 0 } : w));   // plan:verfuegbarkeit_woche_1226 : la même réponse que la carte
  if (!wochen.length) return { libell: nichtLesbar(abdeckung) ? { ...deckungLibell({}), zahl: nichtLesbar(abdeckung).kurz } : deckungLibell({}), woche: null };
  const w = wochen.find((x) => Number(x.defizit) > 0) || wochen[0];
  const unsicher = Number.isFinite(Number(w.unsicher)) ? Math.round(Number(w.unsicher)) : null;
  return { libell: deckungLibell({ personentageFehlen: Math.max(0, Math.round(Number(w.defizit))), kw: Number(w.kw) || null, unsicher }), woche: w };
}

/** Machbarkeit depuis le résultat DÉJÀ calculé de « Diese Woche prüfen » ({ gelesen, posten, fehlen? }) ; `fehlen` présent = le contrôle commun a tourné. */
export function machbarkeitAusErgebnis(e) {
  if (!e || !e.gelesen) return machbarkeitLibell({});
  const paar = Object.prototype.hasOwnProperty.call(e, "fehlen");
  const gemeinsam = paar && ganz(e.fehlen) && ganz(e.posten) ? { posten: e.posten, gedeckt: Math.max(0, e.posten - e.fehlen) } : null;
  return machbarkeitLibell({ offen: e.posten, gemeinsam, paar });
}

/** Digitaler Zwilling depuis les chiffres DÉJÀ calculés du Cockpit (cockpitDaten().gesamt : erfasst, soll, offen). */
export function berichteAusGesamt(g) {
  if (!g) return berichteLibell({});
  return berichteLibell({ erfasst: g.erfasst, gesamt: g.soll, faellig: g.offen });
}

/** Kraftstoff depuis les Anfragen DÉJÀ lues du Leitstand : un Beleg déposé (statut ≠ « fehlt ») compte ; son `belegBetrag` absent reste absent. */
export function kraftstoffAusAnfragen(anfragen) {
  if (!Array.isArray(anfragen)) return kraftstoffLibell(null);
  return kraftstoffLibell(anfragen.filter((a) => a && a.beleg && a.beleg.status !== "fehlt").map((a) => (a.beleg.belegBetrag == null || a.beleg.belegBetrag === "" ? null : Number(a.beleg.belegBetrag))));
}
