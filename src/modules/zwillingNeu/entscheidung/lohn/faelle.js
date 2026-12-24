// ============================================================
//  ZWILLING NACH PLANSPIEL 1223 · Z3 — LES DÉCISIONS DU LOHN (ordre du 23.12. : la paie entre dans le Zwilling, « mêmes droits que l'écran Lohn d'aujourd'hui »). PUR.
//  Aucun calcul de paie ici : chaque fait vient tout fait des moteurs de l'écran Lohn (abschlussPruefung, pruefPunkte, vorschussRest, abzugVerfuegbar,
//  abweichungZumSchnappschuss, vertragVerlauf, Konditionen). Ici on dit ce qui s'est passé, la proposition, l'effet et l'endroit où la personne agit.
//   · une source absente (`null` ou `undefined`) est nommée dans `nichtGelesen` : jamais un 0, jamais « bereit » ;
//   · rien ne s'écrit ici : ni Freigabe, ni Abzug, ni Abschluss. Le bouton ouvre l'écran, la personne y décide ;
//   · sans le droit à l'écran Lohn, rien ne sort, pas même un nombre (lohnSicht).
// ============================================================
import { euro } from "../../../../lib/format.js";
import { vertragsart } from "../../../../lib/vertrag.js";
import { darfLohnKette } from "../../../lohn/kette1223/lesen.js";
import { konditionenNorm, konditionSchluessel } from "../../../lohn/konditionen.js";
import { pruefGruppen } from "../../../lohn/pruefassistent.js";
import { abschliessbarAb, monatLaeuftNoch } from "../../../abschluss/logic.js";

const L = (x) => (Array.isArray(x) ? x : []), s = (x) => String(x ?? "").trim(), R2 = (n) => Math.round(n * 100) / 100;
const MONATE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
export const deTag = (iso) => (/^\d{4}-\d\d-\d\d/.test(s(iso)) ? s(iso).slice(0, 10).split("-").reverse().join(".") : "");
export const monatName = (m) => (/^\d{4}-(0[1-9]|1[0-2])$/.test(s(m)) ? `${MONATE[Number(m.slice(5)) - 1]} ${m.slice(0, 4)}` : "");
const tagPlus = (iso, n) => new Date(Date.parse(`${iso}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);

/** Qui lit la paie dans le Zwilling : la porte de la chaîne (Z4), celle de l'écran Lohn d'aujourd'hui. Un profil inconnu : non. */
export const lohnSicht = (profil) => { try { return !!profil && darfLohnKette(profil) === true; } catch { return false; } };

/** Les points de la clôture : [ce qui s'est passé (un / plusieurs), la proposition, l'effet, le bouton, l'écran]. `sonst` est la phrase du moteur (`hinweis`). */
const PUNKT = Object.freeze({
  bestaetigt: ["Schicht ist noch nicht bestätigt", "Schichten sind noch nicht bestätigt", "Mitarbeiter erinnern oder die Schichten selbst klären.", "Die Stunden gelten dann als bestätigt.", "Bestätigungen öffnen", "unbest"],
  ist: ["Ist-Zeit weicht ab und ist nicht entschieden", "Ist-Zeiten weichen ab und sind nicht entschieden", "Jede Abweichung annehmen oder ablehnen.", "Der Lohn rechnet mit der entschiedenen Zeit.", "Ist-Zeiten entscheiden", "cockpit"],
  belege: ["Tankbeleg fehlt", "Tankbelege fehlen", "Die Belege anfordern.", "Das vorgestreckte Geld ist belegt.", "Kraftstoff öffnen", "fuel"],
  ln: ["Leistungsnachweis fehlt oder ist nicht angenommen", "Leistungsnachweise fehlen oder sind nicht angenommen", "Die Nachweise anfordern oder prüfen.", "Die Stunden sind belegt, die Baustelle kann abgerechnet werden.", "Leistungsnachweise öffnen", "ln"],
  kosten: ["Kosten-Vorschlag ist nicht entschieden", "Kosten-Vorschläge sind nicht entschieden", "Jede Zuordnung annehmen oder ändern.", "Die Kosten stehen auf der richtigen Baustelle.", "Kosten zuordnen", "statzuord"],
  klaerung: ["Lohn-Klärung ist offen", "Lohn-Klärungen sind offen", "Den Fall klären und für den Lohn freigeben.", "Die geklärten Stunden zählen für den Lohn.", "Klärung öffnen", "lohnauto", "klaerung"],
  konstat: ["Schicht ist ohne Feststellung der Durchführung", "Schichten sind ohne Feststellung der Durchführung", "Feststellen, ob die Schicht stattgefunden hat.", "Die Schicht ist für den Lohn entschieden.", "Durchführung öffnen", "durchfuehrung"],
});
/** Les constats du Prüfassistent : [la proposition, l'effet, le bouton]. L'endroit est celui que la règle a elle-même donné. */
const URSACHE = Object.freeze({
  ohne_stundensatz: ["Den Stundensatz eintragen.", "Die Schichten werden bezahlt. Heute zählen sie 0 €.", "Stundenlöhne öffnen"],
  doppelte_stunden: ["Im Plan nachsehen und die doppelte Zeile entfernen.", "Dieselben Stunden werden nur einmal bezahlt.", "Wochenplan öffnen"],
  stunden_tag_hoch: ["Beginn, Ende und Pause prüfen.", "Der Tag zählt mit den richtigen Stunden.", "Wochenplan öffnen"],
  schicht_beginn_gleich_ende: ["Beginn und Ende berichtigen.", "Die Schicht zählt. Heute zählt sie 0 Stunden.", "Wochenplan öffnen"],
  schichten_ueberschneiden: ["Die Uhrzeiten berichtigen.", "Dieselbe Stunde wird nur einmal bezahlt.", "Wochenplan öffnen"],
  stunden_ohne_durchfuehrung: ["Feststellen, ob die Schicht stattgefunden hat.", "Nur geleistete Stunden werden bezahlt.", "Durchführung öffnen"],
  krank_rest_offen: ["Krankmeldung genehmigen oder die Antwort bei „Durchführung“ ändern.", "Der Rest der Schicht wird bezahlt.", "Durchführung öffnen"],
  abwesend_mit_stunden: ["Abwesenheit oder Schicht berichtigen.", "Der Tag wird nicht doppelt bezahlt.", "Abwesenheiten öffnen"],
  zukunft_gezaehlt: ["Bis nach der Schicht warten.", "Der Monat zählt dann nur geleistete Schichten.", "Wochenplan öffnen"],
  zulage_falsch: ["Zulage und Funktion vergleichen und berichtigen.", "Die Zulage passt zur Funktion.", "Stundenlöhne öffnen"],
  zuschlag_ungewoehnlich: ["Die Zuschläge im Nachweis ansehen.", "Die Zuschläge sind geprüft.", "Nachweis öffnen"],
  azk_abweichung: ["Das Arbeitszeitkonto im Nachweis ansehen.", "Das Arbeitszeitkonto stimmt.", "Nachweis öffnen"],
  vertrag_ueberschritten: ["Stunden und Vertrag vergleichen.", "Stunden und Vertrag passen zusammen.", "Stundenlöhne öffnen"],
  vertrag_fehlt: ["Die Vertragsart eintragen.", "Die Abwesenheit wird nach dem Vertrag gerechnet.", "Stundenlöhne öffnen"],
  kraftstoff_abzug_offen: ["Den Kraftstoff-Abzug bestätigen oder ablehnen.", "Der Abzug ist für diesen Monat entschieden.", "Kraftstoff öffnen"],
  abgelehnt_mit_istzeit: ["Klären, ob die Schicht geleistet wurde.", "Schicht und Ist-Zeit sagen dasselbe.", "Durchführung öffnen"],
});
/** Déjà comptés par un point de la clôture ou par la liste des Vorschüsse : une chose, une ligne. */
const DOPPELT = new Set(["nicht_bestaetigt", "vorschuss_offen"]);
const und = (l) => (l.length > 1 ? `${l.slice(0, -1).join(", ")} und ${l[l.length - 1]}` : l[0] || "");
const leute = (l) => (l.length > 3 ? `${l.slice(0, 3).join(", ")} und ${l.length - 3} weitere` : und(l));
/** L'endroit : { view, tab, name, monat … }, la forme que l'app ouvre (oeffneZiel) ; `lohnSeg` est un onglet de l'écran Lohn. */
const zielAus = (z) => (!z ? { view: "lohnauto", tab: "monat" } : z.lohnSeg ? { view: "lohnauto", tab: z.lohnSeg, ...(z.name ? { name: z.name } : {}) } : { ...z });

/** Contrat ou taux changé un autre jour que le 1er. `ma.vertragVerlauf` : les contrats passés jusqu'à leur dernier jour ; `konditionen` : les taux datés. */
export function wechselImMonat({ mitarbeiter = null, konditionen = null, monat }) {
  const aus = [], mitte = (ab) => ab.slice(0, 7) === monat && ab.slice(8, 10) !== "01", namen = new Map(L(mitarbeiter).map((m) => [s(m && m.id), s(m && m.name)]));
  for (const m of L(mitarbeiter)) {
    const v = L(m && m.vertragVerlauf).filter((e) => e && /^\d{4}-\d\d-\d\d$/.test(s(e.bis))).sort((a, b) => a.bis.localeCompare(b.bis));
    v.forEach((e, i) => { const ab = tagPlus(e.bis, 1), neu = i + 1 < v.length ? v[i + 1].vertrag : m.vertrag, wort = (id) => { const x = vertragsart(id); return x ? s(x.label) : ""; }; if (mitte(ab)) aus.push({ art: "vertrag", id: s(m.id), name: s(m.name), ab, vorher: wort(e.vertrag), neu: wort(neu) }); });
  }
  const reihen = new Map(); for (const k of konditionenNorm(L(konditionen))) { const q = konditionSchluessel(k); if (q) reihen.set(q, [...(reihen.get(q) || []), k]); }
  for (const [q, l] of reihen) for (const k of l) if (mitte(k.gueltigAb) && l.some((x) => x.gueltigAb < k.gueltigAb)) aus.push({ art: "satz", id: q, name: namen.get(s(k.mitarbeiterId)) || "", ab: k.gueltigAb });
  return aus.sort((a, b) => a.ab.localeCompare(b.ab) || a.name.localeCompare(b.name, "de"));
}

/**
 * Les décisions d'UN mois.
 * @param o { monat, heute (jour de Berlin), sperre: texte si les sources du mois ne sont pas complètes,
 *   satz: l'Abschluss du mois ({} = aucun ; null = pas lu), pruefung: abschlussPruefung(…), punkte: pruefPunkte(…),
 *   vorschuesse: [{ id, name, rest, verfuegbar, ohneLohn }] (verfuegbar null = pas lu ; ohneLohn = pas de ligne de paie ce mois), wechsel: wechselImMonat(…),
 *   jePerson: false = aucun montant (siehtLohnJePerson),
 *   abweichung: abweichungZumSchnappschuss(…), exporte: { anzahl, letzterAm } }
 * @returns { monat, name, stand: "offen"|"bereit"|"blockiert"|"geschlossen"|null, faelle: [{ id, art, titel, geschehen, vorschlag, wirkung, sonst, wer, anzahl, blockiert, geste: { name, ziel } }], nichtGelesen: [] }
 */
export function lohnFaelle({ monat, heute, sperre = "", satz = null, pruefung = null, punkte = null, vorschuesse = null, wechsel = null, abweichung = null, exporte = null, jePerson = true }) {
  const name = monatName(monat), faelle = [], nicht = [], laeuft = monatLaeuftNoch(monat, heute), zu = !!satz && satz.status === "geschlossen", monatZiel = { view: "lohnauto", tab: "monat", monat };
  const F = (id, x) => faelle.push({ id: `lohn:${monat}:${id}`, monat, wer: "", dran: "lohn", anzahl: 1, blockiert: false, sonst: "", ...x });
  if (!name) return { monat, name: "", stand: null, faelle, nichtGelesen: ["Monat"] };
  if (!satz) nicht.push("Stand des Abschlusses");
  if (sperre) return { monat, name, stand: null, faelle, nichtGelesen: [s(sperre)] };

  if (zu) {
    const am = deTag(satz.geschlossenAm), anders = !!abweichung && abweichung.auffaellig === true;
    if (!exporte) nicht.push("Lohn-Dateien");
    if (anders) {
      const teil = (wort, a, b) => (jePerson && a != null && b != null && Math.abs(R2(b - a)) >= 1 ? `${wort} beim Abschluss ${euro(a)}, jetzt ${euro(b)}.` : ""), was = [teil("Brutto", abweichung.damals, abweichung.jetzt), teil("Auszahlung", abweichung.auszahlungDamals, abweichung.auszahlungJetzt)].filter(Boolean).join(" ");
      const schon = !!exporte && exporte.anzahl > 0, letzte = schon ? deTag(exporte.letzterAm) : "";
      F("export", { art: "export", titel: schon ? `${name}: Export neu erstellen` : `${name}: seit dem Abschluss verändert`, blockiert: true,
        geschehen: `${name} ist${am ? ` seit ${am}` : ""} abgeschlossen und hat sich danach verändert. ${was}`.trim(),
        vorschlag: schon ? "Die Änderung ansehen, dann die Datei neu erstellen." : "Die Änderung ansehen, bevor eine Datei erstellt wird.",
        wirkung: "Die neue Datei zeigt den Stand von jetzt und nennt den Stand beim Abschluss.", sonst: schon ? `Die letzte Datei${letzte ? ` vom ${letzte}` : ""} kann den alten Stand zeigen.` : "", geste: { name: "Lohn-Monat öffnen", ziel: monatZiel } });
    } else if (exporte && exporte.anzahl === 0) F("export", { art: "export", titel: `${name}: Export steht aus`, geschehen: `${name} ist${am ? ` seit ${am}` : ""} abgeschlossen. Es gibt noch keine Datei.`, vorschlag: "Die Datei für die Lohnabrechnung erstellen.", wirkung: "Die Zahlen des Abschlusses gehen an die Lohnabrechnung.", geste: { name: "Lohn-Monat öffnen", ziel: monatZiel } });
    return { monat, name, stand: "geschlossen", faelle, nichtGelesen: nicht };
  }

  if (!pruefung) nicht.push("Prüfung des Monats");
  for (const p of L(pruefung && pruefung.punkte)) {
    const w = PUNKT[p.id], n = Number(p.offen) || 0; if (!w || n <= 0) continue;
    F(p.id, { art: p.id, titel: `${n} ${n === 1 ? w[0] : w[1]}`, geschehen: `${name}: ${n} ${n === 1 ? w[0] : w[1]}.`, vorschlag: w[2], wirkung: w[3], sonst: s(p.hinweis), anzahl: n, blockiert: true, geste: { name: w[4], ziel: { view: w[5], ...(w[6] ? { tab: w[6] } : {}) } } });
  }
  if (!punkte) nicht.push("Prüfung der Personen");
  for (const g of pruefGruppen(L(punkte).filter((p) => p && !DOPPELT.has(p.typ)))) {
    const w = URSACHE[g.key]; if (!w || !g.satz) continue;   // une règle inconnue reste au Prüfassistent : aucune phrase inventée
    const eins = g.punkte.length === 1 ? g.punkte[0] : null;
    F(`pruefung:${g.key}`, { art: "pruefung", titel: g.satz, dran: g.verantwortlich[0] || "lohn", wer: leute(g.personen), geschehen: jePerson && eins && s(eins.text) ? `${s(eins.name)}: ${s(eins.text)}.` : `Das betrifft ${leute(g.personen)}.`, vorschlag: w[0], wirkung: w[1], sonst: g.blockiert ? "Der Monat kann so nicht sauber abgeschlossen werden." : "", anzahl: g.anzahl, blockiert: g.blockiert, geste: { name: w[2], ziel: zielAus(g.ziel) } });
  }
  if (!vorschuesse) nicht.push("Vorschüsse");
  for (const v of jePerson ? L(vorschuesse) : []) {
    const rest = R2(Number(v.rest) || 0), frei = v.ohneLohn === true ? 0 : v.verfuegbar == null ? null : R2(Math.max(0, Number(v.verfuegbar) || 0)); if (rest <= 0) continue;
    const hoch = frei != null && rest > frei, ziel = { view: "lohnauto", tab: "abzuege", name: s(v.name) };
    F(`vorschuss:${s(v.id)}`, { art: "vorschuss", wer: s(v.name), titel: hoch ? "Vorschuss höher als der Lohn des Monats" : "Vorschuss noch nicht abgezogen", blockiert: true,
      geschehen: `${s(v.name)}: Offen sind ${euro(rest)}. ${frei == null ? `Was in ${name} abgezogen werden kann, ist nicht gelesen.` : v.ohneLohn === true ? `In ${name} hat die Person keinen Lohn.` : `In ${name} ${hoch ? "können höchstens" : "sind"} ${euro(frei)} ${hoch ? "abgezogen werden" : "Lohn verfügbar"}.`}`,
      vorschlag: frei == null ? "Im Lohn ansehen, was möglich ist." : !hoch ? `${euro(rest)} abziehen.` : frei > 0 ? `Jetzt ${euro(frei)} abziehen, den Rest später.` : "In diesem Monat nichts abziehen.",
      wirkung: frei == null ? "nicht gelesen" : !hoch ? "Der Vorschuss ist damit ausgeglichen." : `${euro(R2(rest - frei))} bleiben offen und kommen in einem späteren Monat.`, sonst: "Der Vorschuss bleibt offen.", geste: { name: "Abzüge öffnen", ziel } });
  }
  if (!wechsel) nicht.push("Verträge und Stundenlöhne");
  for (const w of L(wechsel)) {
    const vertrag = w.art === "vertrag", ab = deTag(w.ab), bis = deTag(tagPlus(w.ab, -1));
    F(`wechsel:${w.art}:${w.id}:${w.ab}`, { art: "wechsel", wer: s(w.name), titel: vertrag ? "Vertrag mitten im Monat geändert" : "Stundenlohn mitten im Monat geändert",
      geschehen: `${w.name ? `${s(w.name)}: ` : ""}Ab ${ab} gilt ${vertrag ? `ein anderer Vertrag${w.vorher && w.neu ? ` (vorher ${w.vorher}, jetzt ${w.neu})` : ""}` : "ein anderer Satz"}.`, vorschlag: "Prüfen, ob der Tag stimmt.",
      wirkung: vertrag ? "Die Sollstunden des ganzen Monats richten sich nach dem Vertrag am Monatsende." : `Schichten bis ${bis} zählen mit dem alten Satz, ab ${ab} mit dem neuen.`, geste: { name: "Stundenlöhne öffnen", ziel: { view: "loehne", ...(w.name ? { name: s(w.name) } : {}) } } });
  }

  const offen = faelle.filter((f) => f.blockiert).length, voll = !!satz && !!pruefung && !!punkte && !!vorschuesse;
  // « bereit » seulement si le moteur le dit lui-même et que tout est lu ; un mois qui court encore ne se ferme pas
  const stand = laeuft ? "offen" : (pruefung && pruefung.bereit === false) || offen ? "blockiert" : voll && pruefung.bereit === true ? "bereit" : null;
  if (stand === "bereit") F("abschluss", { art: "abschluss", titel: `${name} kann abgeschlossen werden`, geschehen: `Alle Punkte der Prüfung für ${name} sind erledigt.`, vorschlag: "Den Monat ansehen und abschließen.", wirkung: "Der Stand wird festgehalten. Danach ist jede Änderung sichtbar.", sonst: "Der Monat bleibt offen und kann sich weiter ändern.", geste: { name: "Lohn-Monat öffnen", ziel: monatZiel } });
  if (stand === "blockiert") faelle.unshift({ id: `lohn:${monat}:abschluss`, monat, wer: "", art: "abschluss", titel: `${name} kann noch nicht abgeschlossen werden`, anzahl: offen, blockiert: true, geschehen: offen ? `${offen} ${offen === 1 ? "Punkt ist" : "Punkte sind"} noch offen.` : "Die Prüfung meldet noch offene Punkte.", vorschlag: "Zuerst die offenen Punkte erledigen.", wirkung: "Danach kann der Monat abgeschlossen werden.", sonst: "", geste: { name: "Lohn-Monat öffnen", ziel: monatZiel } });
  return { monat, name, stand, ab: laeuft ? deTag(abschliessbarAb(monat)) : "", faelle, nichtGelesen: nicht };
}
