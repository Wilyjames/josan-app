// ============================================================
//  PLANSPIEL · KONZEPT P3 (clé planspiel:konzept_lernen_1221, AUS par défaut) — concept V2 ch. 15 : l'apprentissage et
//  Josan-Assistent, dans la ville. Ordre du Chef : le Planspiel est LA fenêtre de tout le concept ; on doit pouvoir le FAIRE.
//   · 15.1 MÉMOIRE DE RÉSULTAT : les six niveaux de preuve (« Vorschlag angesehen » … « Wirtschaftliches Ergebnis ») et, pour
//     chaque Bahnhof de la Kette, les semaines ALIGNÉES (lundi ISO + année + périmètre) de l'historique réel déjà lu par la
//     ville : « n gemeinsame Wochen von m », lien statistique jamais présenté comme un effet ; l'ancienne méthode (alignée par la
//     fin) côte à côte, et les suggestions à réexaminer. Le calcul est celui de la V2 (Gedächtnis V2, wochen.js), INJECTÉ.
//   · 15.2 LA FICHE D'UNE LEÇON : par condition ouverte des Einsatzzusagen (P1) : question, type, conditions comparables,
//     action, cas exclus, cas évaluables, résultats défavorables, effet observé, révision, responsable. Un cas non clos ou sans
//     donnée ne devient JAMAIS un succès.
//   · 15.3 JOSAN-ASSISTENT COMME ACCÈS AU MODÈLE : « Warum? » sur une Einsatzzusage et sur un Bahnhof ; chaque réponse dit la
//     date, le périmètre, la source, le calcul, les données manquantes et l'action proposée. Question · exercice · demande
//     d'application = trois intentions distinctes ; un geste réel passe par l'écran métier.
//  MODULE PUR : aucun réseau, aucune horloge, aucune écriture ; seul import : le lecteur pur voisin (dates, nombres).
//  Aucun nom de personne, aucun montant.
// ============================================================
import { datumDe, zahlDe } from "./engagement1221.js";

export const LERNEN_SCHALTER = "planspiel:konzept_lernen_1221";
/** Les lieux EXISTANTS de la ville que les boutons ouvrent (PL_SEITE.innen) : le Gedächtnis (L6) et la Stimme (L10). */
export const LERNEN_ORTE = Object.freeze({ gedaechtnis: "org.gedaechtnis", assistent: "org.stimme" });
export const NICHT_GELESEN = "nicht gelesen";

const istObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
const liste = (x) => (Array.isArray(x) ? x.filter(istObj) : []);
const txt = (v) => (v == null ? "" : String(v).trim());
const zahl = (v) => (typeof v === "number" && Number.isFinite(v) ? v : null);
const std = (n) => `${zahlDe(n)} Std.`;
const prozent = (v) => (zahl(v) == null ? "—" : `${zahlDe(v * 100)} %`);

// ------------------------------------------------------------
//  1 · LES SIX NIVEAUX DE PREUVE (15.1)
// ------------------------------------------------------------
export const BEWEIS_STUFEN = Object.freeze([
  { code: "vorschlag_offen", wort: "Vorschlag angesehen", weiss: "Jemand hat eine Spur angesehen.", satz: "„Vorschlag angesehen“" },
  { code: "ausfuehrung_belegt", wort: "Ausführung belegt", weiss: "Das Modul hat den Schritt gespeichert.", satz: "„12 Bestätigungsanfragen gesendet“" },
  { code: "antwort_beobachtet", wort: "Antwort beobachtet", weiss: "Die angefragten Schichten haben geantwortet.", satz: "„39 Std. bestätigt nach diesen Anfragen“" },
  { code: "nebenbei_veraendert", wort: "Gleichzeitige Veränderung", weiss: "Auch nicht angefragte Schichten haben sich geändert.", satz: "„8 Std. zusätzlich bestätigt, ohne Eingriff“" },
  { code: "effekt_geschaetzt", wort: "Wirkung geschätzt", weiss: "Eine vergleichbare, beschriebene Methode schätzt die zusätzliche Wirkung.", satz: "„Geschätzter Gewinn in vergleichbaren Lagen“, mit Methode, Zeitraum und Grenzen" },
  { code: "wirtschaftlich", wort: "Wirtschaftliches Ergebnis", weiss: "Bezugswerte, Kosten und Erlöse sind nach Fach eingetragen.", satz: "„Festgestellte Abweichung bei den abgeglichenen Posten“, mit den offenen Unbekannten" },
]);
/** Les codes de la V2 (gedaechtnis/beweis.js STUFEN), injectés : on vérifie qu'ils sont les mêmes, dans le même ordre. */
export function beweisStufen(v2 = null) {
  const codes = liste(v2).map((s) => txt(s.code));
  const gleich = codes.length === BEWEIS_STUFEN.length && codes.every((c, i) => c === BEWEIS_STUFEN[i].code);
  return { stufen: BEWEIS_STUFEN.map((s) => ({ ...s })), v2Gleich: codes.length ? gleich : null,
    beispiel: "Beispiel (erfunden): von 75 Std. zu bestätigen werden nach einem Eingriff 39 Std. der angefragten und 8 Std. anderer Schichten bestätigt. 28 Std. bleiben offen, 47 Std. besser gemessen. Die Reihenfolge ist belegt; dass die 39 Std. nur vom Nachfassen kommen, ist es nicht.",
    regel: "Ein Klick ohne Ausführung bekommt keinen Gewinn. Was nach einer belegten Ausführung geschieht, ist eine Zeitfolge, keine Ursache." };
}

// ------------------------------------------------------------
//  2 · LES SEMAINES ALIGNÉES PAR BAHNHOF (15.1 « Réparer l'alignement »)
// ------------------------------------------------------------
const GLIED_NAME = Object.freeze({ 1: "Beauftragt", 2: "Geplant", 3: "Bestätigt", 4: "Durchgeführt", 5: "Nachgewiesen", 6: "Freigegeben", 7: "Bilanz" });

/**
 * reihen : { [nr 2..7]: [{ montag, wert|null }] } (Gedächtnis V2 wochen.js#reihenAusHistorie : part du maillon 1, null = nicht gemessen)
 * zusammenhang(a, b) : Gedächtnis V2 wochen.js#zusammenhangAusgerichtet ; vergleich(reihen, nr) : #methodenVergleich (injectés).
 * → { [nr]: { nr, name, wochen: [{ montag, datum, wert, vorher }], paarMit, zusammenhang: { messbar, text, n, gesamt }, zuPruefen } }
 */
export function gliederLernen(reihen, { zusammenhang = null, vergleich = null, wochen = 6 } = {}) {
  const R = istObj(reihen) ? reihen : null;
  const out = {};
  for (let nr = 2; nr <= 7; nr += 1) {
    const eigen = R && Array.isArray(R[nr]) ? R[nr] : null;
    const paarMit = nr >= 3 ? nr - 1 : null;
    const vorher = paarMit && R && Array.isArray(R[paarMit]) ? R[paarMit] : null;
    const e = { nr, name: GLIED_NAME[nr], wochen: [], paarMit, paarName: paarMit ? GLIED_NAME[paarMit] : null, zusammenhang: null, zuPruefen: [] };
    if (!eigen) { e.zusammenhang = { messbar: false, text: `Verlauf: ${NICHT_GELESEN}.`, n: 0, gesamt: 0 }; out[nr] = e; continue; }
    const vorMap = new Map(liste(vorher).map((p) => [txt(p.montag), zahl(p.wert)]));
    e.wochen = liste(eigen).slice(-wochen).map((p) => ({ montag: txt(p.montag), datum: datumDe(txt(p.montag)), wert: zahl(p.wert), vorher: vorMap.has(txt(p.montag)) ? vorMap.get(txt(p.montag)) : null,
      wertText: prozent(zahl(p.wert)), vorherText: vorMap.has(txt(p.montag)) ? prozent(vorMap.get(txt(p.montag))) : "—" }));
    if (!paarMit) e.zusammenhang = { messbar: false, text: "Basis: Geplant wird am Auftrag (Bahnhof 1) gemessen, kein Paar davor.", n: 0, gesamt: e.wochen.length };
    else if (typeof zusammenhang !== "function" || !vorher) e.zusammenhang = { messbar: false, text: `Zusammenhang mit ${GLIED_NAME[paarMit]}: ${NICHT_GELESEN}.`, n: 0, gesamt: 0 };
    else {
      let z = null; try { z = zusammenhang(vorher, eigen); } catch { z = null; }
      e.zusammenhang = z ? { messbar: z.messbar === true, text: `${GLIED_NAME[paarMit]} → ${GLIED_NAME[nr]}: ${txt(z.text)}`, n: zahl(z.n) || 0, gesamt: zahl(z.gesamtWochen) || 0, r: zahl(z.r),
        ausgeschlossen: Array.isArray(z.ausschlussText) ? z.ausschlussText.map((s) => { const m = /^(\d{4}-\d{2}-\d{2}): (.*)$/.exec(txt(s)); return m ? `${datumDe(m[1])}: ${m[2]}` : txt(s); }) : [] }
        : { messbar: false, text: `Zusammenhang mit ${GLIED_NAME[paarMit]}: ${NICHT_GELESEN}.`, n: 0, gesamt: 0 };
    }
    if (typeof vergleich === "function" && R) {
      let v = null; try { v = vergleich(R, nr, {}); } catch { v = null; }
      e.zuPruefen = v && Array.isArray(v.zuPruefen) ? v.zuPruefen.map((x) => ({ nr: x.nr, grund: x.grund, text: txt(x.text).replace(/^Glied (\d)/, (m, n) => `${GLIED_NAME[n] || `Bahnhof ${n}`} (Bahnhof ${n})`) })) : [];
    }
    out[nr] = e;
  }
  return out;
}

// ------------------------------------------------------------
//  3 · LA FICHE D'UNE LEÇON (15.2), une par condition ouverte des Einsatzzusagen
// ------------------------------------------------------------
const LEKTION = Object.freeze({
  Funktionen: { frage: "Wird eine freie Funktion rechtzeitig besetzt, wenn sie früher im Wochenplan auffällt?", art: "Funktion nicht besetzt", handlung: "Freie Funktion im Wochenplan besetzen oder Tausch vorschlagen", wer: "Einsatzleitung" },
  "Bestätigungen": { frage: "Ist das ganze Team öfter bereit, wenn fehlende Bestätigungen früher nachgefasst werden?", art: "Bestätigung fehlt", handlung: "Fehlende Bestätigungen nachfassen", wer: "Einsatzleitung" },
  "Fahrer und Fahrzeug": { frage: "Gibt es bei Nachtdiensten weniger Umplanung in letzter Minute, wenn der Transport früher bestätigt wird?", art: "Fahrer oder Fahrzeug offen", handlung: "Fahrzeug und Plätze früher prüfen", wer: "Fuhrpark" },
  Material: { frage: "Fällt weniger Material am Einsatztag aus, wenn es vorher geprüft wird?", art: "Material nicht erfasst", handlung: "Material für den Dienst prüfen", wer: "Material" },
  Unterkunft: { frage: "Gibt es weniger Ausfälle, wenn die Unterkunft vor dem Dienst geprüft wird?", art: "Unterkunft nicht erfasst", handlung: "Unterkunft für die Nacht prüfen", wer: "Unterkunft" },
  "Durchführung": { frage: "Wird ein nicht durchgeführter Dienst schneller geklärt, wenn die Durchführung am Folgetag festgestellt wird?", art: "Dienst nicht durchgeführt", handlung: "Durchführung feststellen", wer: "Einsatzleitung" },
  "Nachweis (LN)": { frage: "Kommt der Leistungsnachweis vollständiger, wenn er am Tag nach dem Dienst eingeholt wird?", art: "Nachweis fehlt", handlung: "Leistungsnachweis einholen", wer: "LN-Büro" },
});
const tageszeit = (plage) => { const m = /^(\d{2}):/.exec(txt(plage)); if (!m) return "Uhrzeit nicht im Plan"; const h = Number(m[1]); return h >= 18 || h < 5 ? "Nacht" : "Tag"; };
const durchBekannt = (e) => liste(e.warum).some((k) => k.knoten === "Durchführung" && k.zustand !== "unbekannt");

/**
 * engagements : la liste de P1 (lesen/engagement1221.js#engagementsAus) → [{ knoten, frage, art, bedingungen, handlung,
 *   ausgeschlossen, faelle, auswertbar, nichtAbgeschlossen, unguenstig, wirkung, streuung, revision, wer, regel }]
 * Un cas n'est « évaluable » que passé ET avec une Durchführung connue ; un cas non clos ne compte jamais comme succès.
 */
export function lektionenAus(engagements) {
  const E = liste(engagements);
  const out = [];
  for (const [knoten, L] of Object.entries(LEKTION)) {
    const betroffen = E.filter((e) => liste(e.warum).some((k) => k.knoten === knoten && k.zustand === "offen"));
    if (!betroffen.length) continue;
    const vorbei = betroffen.filter((e) => e.vorbei), auswertbar = vorbei.filter(durchBekannt);
    const unguenstig = auswertbar.filter((e) => e.team && e.team.art === "verhindert");
    const zeiten = [...new Set(betroffen.map((e) => tageszeit(e.plage)))];
    out.push({ knoten, frage: L.frage, art: L.art, wer: L.wer, handlung: L.handlung,
      bedingungen: `Vergleichbar nur bei gleicher Woche und gleicher Tageszeit (${zeiten.join(", ")}). Prüfen, ob ein scheinbarer Gewinn nur aus einer ruhigeren Zeit kommt.`,
      ausgeschlossen: `${betroffen.length - vorbei.length} noch nicht stattgefunden · ${vorbei.length - auswertbar.length} ohne festgestellte Durchführung`,
      faelle: betroffen.length, auswertbar: auswertbar.length, nichtAbgeschlossen: betroffen.length - auswertbar.length, unguenstig: unguenstig.length,
      wirkung: auswertbar.length ? `${auswertbar.length} auswertbar, davon ${unguenstig.length} ungünstig. Keine Wirkung geschätzt: es gibt keine beschriebene Vergleichsmethode.` : "Noch keine: kein Fall ist abgeschlossen. Offene Fälle zählen nie als Erfolg.",
      streuung: "nicht verfügbar", revision: "nicht festgelegt",
      regel: "Nie einen nötigen Einsatz verzögern, um eine Vergleichsgruppe zu schaffen. Eine Schwelle wird erst an der Historie nachgespielt, dann an neuen Fällen beobachtet; der alte Wert bleibt erhalten." });
  }
  return out;
}

// ------------------------------------------------------------
//  4 · « WARUM? » — JOSAN-ASSISTENT COMME ACCÈS AU MODÈLE (15.3)
// ------------------------------------------------------------
export const ABSICHTEN = Object.freeze([
  { id: "frage", wort: "Frage", satz: "Josan liest und erklärt. Nichts ändert sich." },
  { id: "uebung", wort: "Übung", satz: "Probe auf Kopie: Annahmen ändern, nichts wird gesendet oder gebucht." },
  { id: "anwendung", wort: "Anwendung", satz: "Ein echter Schritt: er geht durch die Ansicht der App, mit denselben Rechten und Prüfungen." },
]);
const rahmen = ({ frage, datum, umfang, quelle, rechnung, fehlend, saetze, aktion }) => ({ frage, datum: datum || NICHT_GELESEN, umfang, quelle: quelle || NICHT_GELESEN, rechnung,
  fehlend: fehlend.length ? fehlend : ["keine"], saetze, aktion });

/** « Warum? » sur une Einsatzzusage (P1) : réponse = son arbre warumBaum, avec le cadre du 15.3. */
export function warumEinsatz(e, { heute = "" } = {}) {
  if (!istObj(e)) return null;
  const W = liste(e.warum);
  const offen = W.filter((k) => k.zustand === "offen"), unbekannt = W.filter((k) => k.zustand === "unbekannt");
  const saetze = [e.satz, ...offen.map((k) => `Offen: ${k.knoten} — ${k.text}${k.wer ? ` (zuständig: ${k.wer})` : ""}.`)].filter(Boolean);
  if (!offen.length) saetze.push("Keine Bedingung ist offen.");
  return rahmen({ frage: `Warum ist diese Einsatzzusage „${e.team ? e.team.wort : NICHT_GELESEN}“?`, datum: datumDe(heute) || null,
    umfang: `${e.baustelle} · ${e.datum} · ${e.plage} · ${e.anzahl} ${e.anzahl === 1 ? "Funktion" : "Funktionen"}`, quelle: "Wochenplan der App",
    rechnung: `Es zählt das ganze Team: ${e.besetzt} von ${e.anzahl} besetzt, ${e.bestaetigt} bestätigt. ${e.bedrohtSatz || ""}`.trim(),
    fehlend: unbekannt.map((k) => `${k.knoten}: ${k.text}`), saetze,
    aktion: offen.length ? { wort: "Josan-Assistent fragen", ort: LERNEN_ORTE.assistent } : { wort: "Im Gedächtnis ansehen", ort: LERNEN_ORTE.gedaechtnis } });
}

/** « Warum? » sur un Bahnhof : réponse = son maillon gliederAus (P1) et ses semaines alignées. */
export function warumBahnhof(g, lern, { heute = "", kw = null } = {}) {
  if (!istObj(g)) return null;
  const saetze = [txt(g.satz)].filter(Boolean);
  if (lern && lern.zusammenhang) saetze.push(lern.zusammenhang.text);
  for (const p of liste(lern && lern.zuPruefen)) saetze.push(p.text);
  const fehlend = [];
  if (g.wert == null) fehlend.push(g.nichtErfasst ? `${g.name}: noch nicht erfasst` : `${g.name}: Quelle ${NICHT_GELESEN}`);
  if (lern && lern.zusammenhang && !lern.zusammenhang.messbar && lern.paarMit) fehlend.push(`Zu wenige gemeinsame Wochen für einen Zusammenhang`);
  const rechnung = g.wert == null ? "Kein Wert: nichts wird geschätzt." : g.nr > 1 && zahl(g.nenner) ? `${std(g.zaehler)} ÷ ${std(g.nenner)} (der Bahnhof davor, dieselben Schichten)` : `${std(g.wert)}: die Basis der Kette`;
  return rahmen({ frage: `Warum steht Bahnhof ${g.nr} · ${g.name} so?`, datum: datumDe(heute) || null, umfang: `Betrieb${kw ? ` · ${kw}` : ""}`, quelle: g.quelle, rechnung, fehlend, saetze,
    aktion: { wort: "Im Gedächtnis ansehen", ort: LERNEN_ORTE.gedaechtnis } });
}

// ------------------------------------------------------------
//  5 · LE LECTEUR
// ------------------------------------------------------------
/**
 * quellen : { engagement (P1, lesenEngagement1221), reihen (historie, v2 reihenAusHistorie), zusammenhang, vergleich, v2Stufen }
 * → { beweis, glieder, lektionen, einsatz: { [engId]: antwort }, bahnhof: { [nr]: antwort }, absichten, historie, einsatzzusagen } ; null sans quellen.
 */
export function lesenLernen1221(quellen, { heute = "" } = {}) {
  if (!istObj(quellen)) return null;
  const E = istObj(quellen.engagement) ? quellen.engagement : null;
  const reihen = istObj(quellen.reihen) && Object.keys(quellen.reihen).length ? quellen.reihen : null;
  const glieder = gliederLernen(reihen, { zusammenhang: quellen.zusammenhang, vergleich: quellen.vergleich });
  const einsatz = {}, bahnhof = {};
  for (const e of E ? liste(E.engagements) : []) einsatz[e.id] = warumEinsatz(e, { heute });
  for (const g of E ? liste(E.glieder) : []) bahnhof[g.nr] = warumBahnhof(g, glieder[g.nr] || null, { heute, kw: E.kw });
  const wochen = reihen ? new Set(Object.values(reihen).flatMap((r) => liste(r).map((p) => txt(p.montag)))).size : 0;
  return {
    beweis: beweisStufen(quellen.v2Stufen), glieder, lektionen: E ? lektionenAus(E.engagements) : [], einsatz, bahnhof,
    absichten: ABSICHTEN.map((a) => ({ ...a })),
    historie: reihen ? { gelesen: true, wochen, satz: `Verlauf der Kette: ${wochen} ${wochen === 1 ? "Woche" : "Wochen"} gelesen (Montag, ISO-Jahr, Umfang Betrieb).` } : { gelesen: false, wochen: 0, satz: `Verlauf der Kette: ${NICHT_GELESEN}.` },
    einsatzzusagen: E ? "gelesen" : "aus",
  };
}
