// ============================================================
//  PLANSPIEL 1222 · MOTOR ④ + ⑦ — les 7 organes avec leurs vraies briques et ce que chacun fait EN CE MOMENT ; les
//  assistants (konzept §8) comme organes visibles. PUR.
//   · les briques : le relevé du code (lesen/fiche.gen.json, éléments « as.* » par organe), leur clé dans la carte lue ;
//   · « en ce moment » : seulement ce que les lectures disent (moteur, file, historique) ; sans lecture : « nicht gelesen ».
//  La simulation ne laisse aucune trace au serveur : on dit qu'elle attend, jamais qu'elle calcule.
// ============================================================
import { txt, obj, arr, zeitMs, zeitDe, mehrzahl, platz } from "./_form.js";
import { stundenEinmal } from "./stoerungen.js";

export const ORGANE = Object.freeze([
  { id: "sinne", element: "org.sinne", name: "Sinne", macht: "Messen, was wirklich passiert, und melden Abweichungen.", ein: "Plan, Bestätigungen, Durchführung, Nachweise, Lager und Fahrzeuge", aus: "Messwerte und Abweichungen, für Vorausschau und Vorschläge" },
  { id: "vorausschau", element: "org.voraus", name: "Vorausschau", macht: "Zeigt, was in den nächsten Tagen kippt.", ein: "Messwerte, Fristen und der Plan der nächsten Tage", aus: "Warnungen, bevor etwas kippt, für Vorschläge und Stimme" },
  { id: "vorschlaege", element: "org.vorschlag", name: "Vorschläge", macht: "Rechnen Möglichkeiten aus und ordnen sie nach Wirkung.", ein: "Abweichungen, Warnungen und eure Regeln", aus: "Mögliche Schritte mit Wirkung, für Probe und den Menschen" },
  { id: "simulation", element: "org.sim", name: "Probe", macht: "Spielt eine Möglichkeit auf einer Kopie durch, bevor jemand handelt.", ein: "Ein Vorschlag und eine Kopie der Woche", aus: "Die erwarteten Folgen, für die Entscheidung" },
  { id: "haende", element: "org.haende", name: "Hände", macht: "Führen aus, mit Spur und Rückweg.", ein: "Ein freigegebener Schritt", aus: "Der ausgeführte Schritt mit Spur, für Gedächtnis und Stimme" },
  { id: "gedaechtnis", element: "org.gedaechtnis", name: "Gedächtnis", macht: "Bewahrt, was entschieden und gelernt wurde.", ein: "Entscheidungen, Ausführungen und Korrekturen", aus: "Erfahrung, für Vorschläge und die Selbstständigkeit" },
  { id: "stimme", element: "org.stimme", name: "Stimme", macht: "Zeigt den Stand und spricht mit jedem Profil.", ein: "Warnungen, Vorschläge und Ergebnisse", aus: "Meldungen an die zuständigen Profile" },
]);

/** La clé d'une brique dans la carte lue : true (toutes « an »), false (une est écrite « aus »), null (aucune clé nommée, absente ou
 *  illisible : certaines clés anciennes valent « an » sans être écrites, on n'affirme donc rien). */
export function schluesselAn(text, karte) {
  if (!obj(karte)) return null;
  const k = [...new Set(txt(text).match(/[a-z][a-z0-9_]*[:.][a-z][a-z0-9_]*/g) || [])].filter((x) => !/\.jsx?$/.test(x));
  if (!k.length) return null;
  const w = k.map((x) => karte[x]);
  if (w.some((x) => x === "aus")) return false;
  return w.every((x) => x === "an") ? true : null;
}
const faktWert = (el, name) => { const f = (arr(el.fakten) || []).find((x) => Array.isArray(x) && x[0] === name); return f ? txt(f[1]) : ""; };
export const VERBINDUNG = Object.freeze({ "verbunden": "verbunden", "teilweise verbunden": "teilweise", "allein im Modul": "allein", "bewusst außerhalb": "ausserhalb" });
export const VERBINDUNG_WORT = Object.freeze({ verbunden: "verbunden", teilweise: "teilweise verbunden", allein: "noch allein im Modul", ausserhalb: "bewusst außerhalb" });

/** Toutes les briques du relevé : [{ id, organ, name, verbindung, anschluss, fenster, link, an, lohn }] ; relevé absent → null. */
// Noms du relevé restés en français ou en jargon : dits en allemand simple (le relevé généré n'est pas touché).
const NAME_DE = Object.freeze({ "Autopilot (lecteur commun)": "Autopilot, gemeinsame Auswertung", Veille: "Beobachtung", "Relais / Staffelstab": "Staffelstab", "Wörterbuch der Maison": "Wörterbuch des Betriebs", Sentinelle: "Stiller Wächter",
  "Cockpit Metier": "Fach-Cockpit", ZwillingAccueil: "Zwilling auf der Startseite", StimmeGesamt: "Gesamte Stimme", MaZwilling: "Zwilling des Mitarbeiters", "Lageplan automatique / Prüfungen / heute zu tun / Bedarf": "Automatischer Lageplan / Prüfungen / heute zu tun / Bedarf",
  "QM Nachfassen / Parcours / QM-Lage": "QM Nachfassen / Ablauf / QM-Lage", "Startseite / startTag": "Startseite", "Datencenter « Zu klären »": "Datencenter „Zu klären“" });
export function bausteine(elemente, karte = null) {
  if (!obj(elemente)) return null;
  const organVon = new Map(ORGANE.map((o) => [o.element, o.id]));
  return Object.keys(elemente).filter((k) => k.startsWith("as.")).map((k) => {
    const e = elemente[k], lohn = e.lohn === true, a = (arr(e.bezug) || []).map((b) => /^anschl\.([1-7])$/.exec(b)).find(Boolean), r = obj(e.motor) ? txt(e.motor.route) : "";
    return { id: k, organ: organVon.get(e.heim) || null, name: NAME_DE[txt(e.name)] || txt(e.name) || k, verbindung: VERBINDUNG[faktWert(e, "heute")] || null, anschluss: a ? Number(a[1]) : null,
      fenster: faktWert(e, "Fenster") || null, link: !lohn && r.startsWith("/") ? r : null, an: schluesselAn(e.schluessel, karte), lohn };
  }).sort((x, y) => x.name.localeCompare(y.name, "de"));
}

/** La légende des organes : trait plein = tout est relié et allumé ; pointillé = il manque une pièce. */
export const WEG_WORT = Object.freeze({ aktiv: "aktiv", unvollstaendig: "Anschluss unvollständig", ungelesen: "nicht gelesen" });
const NG = Object.freeze({ text: "Gerade: nicht gelesen.", aktiv: null });
function geradeVon(id, { lauf, autonomie, stoerungen, fakten }) {
  if (id === "sinne") {
    if (!fakten) return NG;
    const b = fakten.filter((f) => f.quelle === "kompass" || f.quelle === "assistent"), t = Math.max(0, ...b.map((f) => zeitMs(f.erste_am) || 0));   // garde:null-ok 0 = aucune heure lue, jamais affiché
    return { text: b.length ? `${mehrzahl(b.length, "offener Befund", "offene Befunde")}${t ? `, der letzte vom ${zeitDe(t)}` : ""}.` : "Kein offener Befund für dein Profil.", aktiv: b.length > 0 };
  }
  if (id === "vorausschau") return !stoerungen.gelesen ? NG : { text: stoerungen.voraus.length ? `${mehrzahl(stoerungen.voraus.length, "Befund kommt", "Befunde kommen")} auf euch zu, der nächste ${stoerungen.voraus[0].wann}.` : "Nichts in Sicht, was kippt.", aktiv: stoerungen.voraus.length > 0 };
  if (id === "vorschlaege") return !lauf.schlaegtVor ? NG : { text: lauf.schlaegtVor.length ? `${mehrzahl(lauf.schlaegtVor.length, "Vorschlag wartet", "Vorschläge warten")} auf eine Entscheidung.` : "Kein Vorschlag offen.", aktiv: lauf.schlaegtVor.length > 0 };
  if (id === "simulation") return { text: "Wartet. Sie rechnet nur, wenn jemand „Und wenn?“ fragt.", aktiv: false };
  if (id === "haende") return !lauf.getan ? NG : { text: `${mehrzahl(lauf.getan.length, "Aktion", "Aktionen")} in 24 Stunden selbst ausgeführt${lauf.einspruch && lauf.einspruch.length ? `, ${lauf.einspruch.length} in der Einspruchsfrist` : ""}.`, aktiv: lauf.getan.length > 0 || !!(lauf.einspruch && lauf.einspruch.length) };
  if (id === "gedaechtnis") return !autonomie.summe ? NG : { text: `Hat in 28 Tagen ${mehrzahl(autonomie.summe.ausgefuehrt + autonomie.summe.korrigiert + autonomie.summe.fehler, "Ausführung", "Ausführungen")} gemessen, ${autonomie.summe.korrigiert} davon von Menschen korrigiert.`, aktiv: autonomie.summe.ausgefuehrt + autonomie.summe.korrigiert + autonomie.summe.fehler > 0 };
  if (lauf.nie) return { text: "Hat noch nichts verschickt.", aktiv: false };
  return lauf.glockenImLauf == null ? NG : { text: `${mehrzahl(lauf.glockenImLauf, "Glocke", "Glocken")} im letzten Durchgang.`, aktiv: lauf.glockenImLauf > 0 };
}

export function organeModell({ elemente, karte, stand, lauf, autonomie, stoerungen }) {
  const b = bausteine(elemente, karte), fakten = obj(stand) ? arr(stand.fakten) : null;
  const kontext = { lauf, autonomie, stoerungen, fakten: fakten ? fakten.filter((f) => obj(f) && f.offen !== false) : null };
  return { gelesen: !!b, nichtGelesen: b ? [] : [{ id: "bausteine", text: "Bausteine der Organe" }],
    organe: ORGANE.map((o) => {
      const mein = b ? b.filter((x) => x.organ === o.id) : null;
      const n = (v) => (mein ? mein.filter((x) => x.verbindung === v).length : null);
      const pflicht = mein ? mein.filter((x) => x.verbindung !== "ausserhalb") : null, aktiv = pflicht && pflicht.length ? pflicht.every((x) => x.verbindung === "verbunden" && x.an !== false) : null;   // « bewusst außerhalb » ne manque pas
      return { id: o.id, element: o.element, name: o.name, macht: o.macht, ein: o.ein, aus: o.aus, weg: aktiv == null ? "ungelesen" : aktiv ? "aktiv" : "unvollstaendig", wegText: WEG_WORT[aktiv == null ? "ungelesen" : aktiv ? "aktiv" : "unvollstaendig"], gerade: geradeVon(o.id, kontext), bausteine: mein, zahl: mein ? mein.length : null, verbunden: n("verbunden"), teilweise: n("teilweise"), allein: n("allein"), ausserhalb: n("ausserhalb") };
    }) };
}

/** Les assistants (konzept §8 et ch. 7) : ce que chacun nourrit, et ce qu'il signale en ce moment dans la file. */
export const ASSISTENTEN = Object.freeze([
  { id: "planung", name: "Planungsassistent", organ: "vorschlaege", wirkt: ["glied", 2], macht: "Schlägt für eine Schicht Personen und Ersatz vor.", regel: /^(planung_|abwesenheit_)/, wo: "/plan" },
  { id: "ln_pruefscore", name: "LN-Prüfscore", organ: "sinne", wirkt: ["glied", 5], macht: "Prüft jeden Leistungsnachweis gegen den Plan.", herkunft: ["ln_pruefscore"], wo: "/ln" },
  { id: "ln_postfach", name: "LN Postfach-Radar", organ: "sinne", wirkt: ["glied", 5], macht: "Findet Leistungen, zu denen noch kein Nachweis da ist.", herkunft: ["ln_postfach_radar"], wo: "/ln" },
  { id: "lohn", name: "Lohn-Prüfassistent", organ: "sinne", wirkt: ["glied", 6], macht: "Meldet nur die Art der Auffälligkeit und das zuständige Profil. Nie einen Betrag.", herkunft: ["lohn_pruefung"], lohn: true, wo: null },
  { id: "lv", name: "LV-Wächter", organ: "sinne", wirkt: ["glied", 1], macht: "Warnt, bevor eine LV-Menge aufgebraucht ist.", regel: /^lv_/, wo: "/projekte" },
  { id: "besetzung", name: "Besetzungsvorschlag", organ: "vorschlaege", wirkt: ["glied", 2], macht: "Vergleicht den Bedarf der Projektierung mit der Besetzung.", herkunft: ["projektierung_besetzung"], wo: "/projektierung" },
  { id: "fahrt", name: "Fahrgemeinschaft", organ: "sinne", wirkt: ["bedingung", "fahrt"], macht: "Meldet Fahrten ohne Fahrer, Fahrzeug oder Lösung.", herkunft: ["fahrgemeinschaft_probleme"], wo: "/fahrgemeinschaft" },
  { id: "unterkunft", name: "Unterkunft", organ: "sinne", wirkt: ["bedingung", "unterkunft"], macht: "Meldet fehlende Betten und leere Häuser.", herkunft: ["unterkunft_bedarf", "unterkunft_leerstand"], wo: "/unterkunft" },
  { id: "material", name: "Nachbestell-Radar", organ: "sinne", wirkt: ["bedingung", "material"], macht: "Meldet Material unter dem Mindestbestand.", herkunft: ["material_nachbestell_radar"], wo: "/material" },
  { id: "kraftstoff", name: "Plausibilität Kraftstoff", organ: "sinne", wirkt: ["bedingung", "kraftstoff"], macht: "Meldet ungewöhnliche Tankanfragen.", herkunft: ["kraftstoff_plausibilitaet"], wo: "/fuel" },
  { id: "statistik", name: "Entscheidungscenter", organ: "gedaechtnis", wirkt: ["glied", 7], macht: "Hält beschlossene Maßnahmen und ihre Fristen fest.", herkunft: ["statistik_entscheidungen"], wo: "/finanzen" },
  { id: "josan", name: "Josan", organ: "stimme", wirkt: null, macht: "Beantwortet Fragen und führt Aufträge nach deinem Ja aus.", stumm: "Josan antwortet, wenn du fragst. Dazu liest das Planspiel nichts mit.", wo: "/assistent" },
]);
export function assistentenModell(stand, { profilNamen = null, ansichten = null } = {}) {
  const darf = (wo) => wo && (!Array.isArray(ansichten) || ansichten.includes(wo.slice(1)));   // un écran que le profil n'ouvre pas : aucun lien
  const fakten = obj(stand) ? arr(stand.fakten) : null;
  return ASSISTENTEN.map((a) => {
    const kopf = { id: a.id, name: a.name, organ: a.organ, organName: ORGANE.find((o) => o.id === a.organ).name, platz: a.wirkt ? platz(...a.wirkt) : null, macht: a.macht, link: darf(a.wo) ? a.wo : null };
    if (a.stumm) return { ...kopf, meldet: null, stunden: null, geschaetzt: false, gerade: a.stumm, arten: null };
    if (!fakten) return { ...kopf, meldet: null, stunden: null, geschaetzt: false, gerade: "Gerade: nicht gelesen.", arten: null };
    const f = fakten.filter((x) => obj(x) && x.offen !== false && (a.herkunft ? a.herkunft.includes(txt(x.herkunft)) : a.regel.test(txt(x.regel))));
    const h = f.map((x) => { const s = obj(x.daten) ? x.daten.stunden : null; return { id: x.id, objekt: txt(x.objekt_ref) || null, stunden: typeof s === "number" && s > 0 ? s : null }; });
    // Lohn : le type d'anomalie et le rôle, rien d'autre
    const arten = a.lohn ? f.map((x) => ({ art: txt(x.titel).replace(/^Lohn-Prüfung · /, "") || "Auffälligkeit", rollen: (arr(x.inhaber) || []).map((p) => (obj(profilNamen) && txt(profilNamen[p])) || null).filter(Boolean) })) : null;
    return { ...kopf, meldet: f.length, stunden: a.lohn ? null : stundenEinmal(h), geschaetzt: f.some((x) => obj(x.daten) && x.daten.geschaetzt === true), arten,
      gerade: f.length ? `Meldet gerade ${mehrzahl(f.length, "Befund", "Befunde")}.` : "Meldet gerade nichts für dein Profil." };
  });
}
