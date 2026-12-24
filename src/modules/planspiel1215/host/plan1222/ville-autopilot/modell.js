// ============================================================
//  PLANSPIEL 1222 · K7 — LE BÂTIMENT DE L'AUTOPILOTE, au contrat des intérieurs (lesen/innen/modell1222/_vertrag.js). PUR.
//  Six pièces, dans l'ordre du travail : Vorschlag → Einspruch → Ausführung → Ergebnis → Korrektur → Nächste Stufe.
//  Une proposition ouverte = un objet (AU-4.2l : le même nombre que la pièce « Vorschläge » du Zwilling). Ailleurs,
//  un objet = un Ablauf dans la pièce où il en est, avec le nombre de fois ; sa fiche dit quoi, pourquoi, avec quel résultat,
//  et le chemin de la dernière fois. Dans la dernière pièce : les actions dont l'historique mesuré permet un autre niveau.
//  `tag` = un jour choisi (les 28 jours) : seules les exécutions de ce jour-là restent ; ce qui attend reste visible.
// ============================================================
import { zeitDe, datumDe, mehrzahl, dauerDe } from "../motor/_form.js";
import { laufModell } from "../motor/lauf.js";
import { linkAdresse } from "../../../../../lib/navigation/adresse.js";
import { spurenVon, jeTag, amTag, TAGE } from "./spuren.js";
import { aufstiegModell, seitAenderung, stufenVerlauf, verlaufText, STUFE_WORT } from "./aufstieg.js";
import { wacheModell } from "./wache.js";
import { geradeVon } from "./gerade.js";
import { zahlenVon } from "./zahlen.js";
import { bereichLesen } from "../../../../v2/ansicht/selbst/faelle.js";

export const RAEUME = Object.freeze([
  { id: "vorschlag", name: "Vorschlag", moebel: "schalter", text: "Er hat etwas gesehen und braucht ein Ja.", leer: "Kein Vorschlag offen" },
  { id: "einspruch", name: "Einspruch", moebel: "bank", text: "Er macht es selbst, sobald die Frist ohne Einspruch vorbei ist.", leer: "Keine Frist läuft" },
  { id: "ausfuehrung", name: "Ausführung", moebel: "pult", text: "Er hat es getan, das Ergebnis steht noch aus. Rot: Es ging nicht.", leer: "Nichts steht aus" },
  { id: "ergebnis", name: "Ergebnis", moebel: "akten", text: "Getan und fertig: mit Nachweis in der App oder von der App ausgeführt.", leer: "Noch kein Ergebnis" },
  { id: "korrektur", name: "Korrektur", moebel: "runde", text: "Hier hat ein Mensch anders entschieden als er.", leer: "Nichts korrigiert" },
  { id: "stufe", name: "Nächste Stufe", moebel: "tafel", text: "Der gemessene Verlauf sagt, was er künftig selbst machen darf.", leer: "Keine Stufe vorgeschlagen" },
]);
const RAUM = { offen: "vorschlag", wartet: "einspruch", steckt: "ausfuehrung", fehler: "ausfuehrung", korrigiert: "korrektur", abgelehnt: "korrektur" };
const MENSCH = new Set(["korrigiert", "abgelehnt"]);
const raumVon = (s) => (s.art === "getan" ? (s.ergebnis.offen ? "ausfuehrung" : "ergebnis") : RAUM[s.art] || null);
const mal = (n) => `${n}-mal`;
export const LETZTE = 6;   // les dernières fois, dites dans la fiche

function objektVon(k, raum, l, jetzt, vielen) {
  const s = l[0], n = l.length, rot = s.art === "steckt" || s.art === "fehler" || s.gebremst;
  const faelle = new Set(l.map((x) => x.fall)).size, geprueft = l.filter((x) => x.ergebnis && x.ergebnis.geprueft).length, nachJa = l.filter((x) => x.nachJa).length;
  const kurz = s.art === "wartet" ? (!s.vorbei && s.bis != null ? `noch ${dauerDe(s.bis - jetzt)}` : s.vorbei ? "Frist vorbei" : "Frist nicht gelesen") : s.art === "getan" ? (s.ergebnis.offen ? "Ergebnis steht aus" : geprueft === n ? "nachgewiesen" : "ausgeführt") : s.grund.replace(/\.$/, "");
  const was = `${s.was}${s.schritt ? `, ${s.schritt}` : ""}`;
  return { id: k, art: "ablauf", name: `${s.name}, ${RAEUME.find((r) => r.id === raum).name}: ${s.was}`, schild: s.name, titel: s.name, stufe: raum, zustand: rot ? "blockiert" : s.art === "getan" && !s.ergebnis.offen ? "ok" : MENSCH.has(s.art) ? "ohne" : "offen",
    grund: s.art === "getan" ? null : s.grund || (s.art === "wartet" ? s.bis == null ? "Ende der Frist nicht gelesen" : `Einspruch bis ${zeitDe(s.bis)}` : null), kurz: `${n > 1 ? `${mal(n)} · ` : ""}${kurz}`,
    unter: `${was}${n > 1 ? `, ${mal(n)}${faelle < n ? ` in ${mehrzahl(faelle, "Fall", "Fällen")}` : ""}` : ""}`, verantwortlich: null, frist: s.bis == null ? null : zeitDe(s.bis), stunden: null, links: vielen.filter((x) => x !== k), bedingungen: [],
    punkte: rot || s.art === "offen" ? [{ id: "grund", titel: s.grund.replace(/\.$/, ""), schwere: rot ? "blockiert" : "offen" }] : [], weg: s.weg,
    fragen: [
      { frage: "Was hat er getan?", antwort: [s.art === "getan" ? `${was}: ${mal(n)} ausgeführt${nachJa ? `, davon ${nachJa} nach einem Ja` : ""}.` : s.art === "offen" ? `Nur vorgeschlagen: ${was}.` : s.art === "wartet" ? `Vorbereitet: ${was}. Noch nichts ausgeführt.${s.vorbei ? " Widersprechen geht nicht mehr." : ""}` : s.art === "abgelehnt" ? `Nur vorgeschlagen: ${was}. ${s.grund}. Nichts wurde ausgeführt.` : s.art === "korrigiert" ? `${was}. ${s.grund}.` : `Versucht: ${was}. Nicht ausgeführt.`] },
      { frage: "Warum?", antwort: s.warum },
      { frage: "Mit welchem Ergebnis?", antwort: s.ergebnis ? [`${s.ergebnis.wort}.`, ...(n > 1 ? [`${geprueft} von ${n} mit Nachweis.`] : [])] : s.art === "getan" ? ["nicht gelesen"] : s.art === "steckt" || s.art === "fehler" ? [s.grund.replace(/\.?$/, ".")] : ["Noch keines."] },
      { frage: n > LETZTE ? `Die letzten ${LETZTE} von ${n} Malen` : "Wann?", antwort: l.slice(0, LETZTE).map((x) => `${x.zeit == null ? "Zeit nicht gelesen" : zeitDe(x.zeit)}: ${x.ergebnis ? x.ergebnis.wort : x.grund ? x.grund.replace(/\.$/, "") : "wartet"}`) },
    ],
    gesten: [s.art === "offen" || (s.art === "wartet" && !s.vorbei) ? { id: "entscheiden", name: "In „Mein Überblick“ entscheiden", ziel: linkAdresse("/mein_zwilling") } : s.art !== "getan" || s.ergebnis.offen ? { id: "ansehen", name: "In „Mein Überblick“ ansehen", ziel: linkAdresse("/mein_zwilling") } : null].filter(Boolean) };
}

const wort = (n) => STUFE_WORT[n] || "nicht gelesen";
function stufeObjekt(x, regler) {
  const hoch = x.art === "hoch", runter = x.art === "runter", v = x.verlauf, alt = stufenVerlauf(regler, { id: x.id });
  const fehlt = x.bedingungen.filter((b) => b.zustand !== "ok"), noch = x.art === "unterwegs" ? Math.max(0, (x.ziel === 4 ? 30 : 10) - v.ausgefuehrt) : 0;
  return { id: `stufe:${x.id}`, art: "pruefung", name: x.titel, schild: x.titel, titel: x.titel, stufe: "stufe", zustand: hoch ? "offen" : runter ? "blockiert" : "ohne", grund: runter ? verlaufText(v) : null, aufstieg: x,
    kurz: hoch ? `Stufe ${x.stufe} → ${x.ziel} möglich` : runter ? `Stufe ${x.stufe} → ${x.ziel} ratsam` : noch ? `noch ${noch} bis Stufe ${x.ziel}` : `Stufe ${x.stufe}, zu oft korrigiert`,
    unter: `Heute Stufe ${x.stufe}: ${wort(x.stufe)}`, verantwortlich: "Geschäftsführung", frist: null, stunden: null, links: [], weg: null, punkte: [],
    bedingungen: x.bedingungen.map((b) => (runter && b.id === "menge" ? null : b)).filter(Boolean),
    fragen: [
      { frage: hoch ? "Was ändert sich?" : runter ? "Warum eine Stufe tiefer?" : "Was fehlt noch?", antwort: hoch ? [`Bisher: ${wort(x.stufe)}.`, `Künftig: ${wort(x.ziel)}.`] : runter ? [`Der Verlauf trägt Stufe ${x.stufe} nicht: ${verlaufText(v)}.`, `Künftig: ${wort(x.ziel)}.`] : fehlt.map((b) => `${b.name}: ${b.text}.`) },
      { frage: "Was zeigt der Verlauf?", antwort: [`${verlaufText(v)}.`] },
      { frage: "Wer hat die Stufe zuletzt geändert?", antwort: alt == null ? ["nicht gelesen"] : alt.length ? alt.slice(0, 3).map((a) => `${datumDe(a.am)}: Stufe ${a.von ?? "?"} → ${a.nach ?? "wie der Bereich"}${a.wieBereich ? ", wie der Bereich" : a.ausgesetzt ? ", ausgesetzt" : ""}${a.grund ? ` (${a.grund})` : ""}`) : [x.gesetzt ? "Einzeln eingestellt. Der Tag steht nicht unter den letzten 40 Änderungen." : "Niemand einzeln: Sie folgt dem Bereich."] },
      ...(x.ort ? [{ frage: "Wo in der App?", antwort: [x.ort] }] : []),
    ],
    gesten: [{ id: "regler", name: "Alle Stufen ansehen", ziel: linkAdresse("/zwilling_regler") }] };
}

const satzZahl = (z) => (!z ? null : [mehrzahl(z.getan, "Aktion", "Aktionen"), z.faelle < z.getan ? ` in ${mehrzahl(z.faelle, "Fall", "Fällen")}` : ""].join(""));
/** @returns { lauf, tage, zahl, aufstieg, faelle, haus } ; `haus` = le modèle à dessiner (Ansicht1222). */
export function autopilotModell(q = {}, { jetzt, ort, tag = null, gelesenAm = null } = {}) {
  const { bereich, titel } = ort, S = spurenVon(q, { jetzt, bereich }), lauf = laufModell(q, { jetzt }), seit = seitAenderung(q, { jetzt }), A = aufstiegModell(q.autonomie, { bereich, seit });
  const alle = S.spuren || [], LAEUFT = new Set(["offen", "wartet"]), hier = tag ? alle.filter((s) => LAEUFT.has(s.art) || amTag(s, tag)) : alle;
  const gruppen = new Map();
  for (const s of hier) { const r = raumVon(s); if (!r) continue; const k = `${r}|${s.von}|${s.ablauf}|${s.was}|${s.schritt || ""}|${s.art}|${s.art === "getan" ? "" : s.grund || ""}${s.art === "offen" ? `|${s.id}` : ""}`; const g = gruppen.get(k); if (g) g.l.push(s); else gruppen.set(k, { raum: r, l: [s] }); }
  const jeAblauf = new Map(); for (const [k, g] of gruppen) { const a = g.l[0].ablauf; if (!jeAblauf.has(a)) jeAblauf.set(a, []); jeAblauf.get(a).push(k); }
  const objekte = [...[...gruppen].map(([k, g]) => objektVon(k, g.raum, g.l, jetzt, jeAblauf.get(g.l[0].ablauf))), ...A.zeilen.map((x) => stufeObjekt(x, q.regler))];
  const getan = hier.filter((s) => s.art === "getan"), zahl = S.spuren ? { getan: getan.length, faelle: new Set(getan.map((s) => s.fall)).size, geprueft: getan.filter((s) => s.ergebnis.geprueft).length, aussteht: getan.filter((s) => s.ergebnis.offen).length,
    korrigiert: hier.filter((s) => s.art === "korrigiert").length, abgelehnt: hier.filter((s) => s.art === "abgelehnt").length, fehler: hier.filter((s) => s.art === "fehler" || s.art === "steckt").length, wartet: hier.filter((s) => LAEUFT.has(s.art)).length, hinfaellig: hier.filter((s) => s.art === "hinfaellig").length } : null;
  const nichtGelesen = [...S.nichtGelesen, ...(A.gelesen ? [] : [{ name: "Stufen der Aktionen (liest nur die Leitung)" }])];
  const zeitraum = tag ? `am ${datumDe(tag)}` : `in ${TAGE} Tagen`;
  // une source manque (droit ou panne) : jamais « 0 » ni « nichts », seulement ce qui a été lu
  const teil = !!zahl && S.nichtGelesen.length > 0;
  const antwort = !zahl ? "Noch nichts gelesen." : teil && !(zahl.getan + zahl.korrigiert + zahl.abgelehnt + zahl.fehler + zahl.wartet) ? "Nicht gelesen, was er getan hat. Ein Teil konnte nicht gelesen werden." : teil ? `Nur zum Teil gelesen${zahl.getan ? `: mindestens ${mehrzahl(zahl.getan, "Aktion", "Aktionen")} ${zeitraum} ausgeführt` : ""}. ${[zahl.korrigiert ? `${zahl.korrigiert} von Menschen korrigiert` : null, zahl.abgelehnt ? `${mehrzahl(zahl.abgelehnt, "Vorschlag", "Vorschläge")} abgelehnt` : null, zahl.fehler ? `${zahl.fehler} nicht gelungen` : null, zahl.wartet ? `${zahl.wartet} ${zahl.wartet === 1 ? "wartet" : "warten"}` : null].filter(Boolean).join(", ") || "Mehr ist nicht gelesen"}.` : `${zahl.getan ? `${satzZahl(zahl)} ${zeitraum} ausgeführt.` : `Er hat ${zeitraum} nichts ausgeführt.`} ${[zahl.getan ? `${zahl.geprueft} mit Nachweis` : null, zahl.aussteht ? `${zahl.aussteht} ohne Ergebnis` : null, `${zahl.korrigiert} von Menschen korrigiert`, zahl.abgelehnt ? `${mehrzahl(zahl.abgelehnt, "Vorschlag", "Vorschläge")} abgelehnt` : null, `${zahl.fehler} nicht gelungen`, zahl.wartet ? `${zahl.wartet} ${zahl.wartet === 1 ? "wartet" : "warten"}` : null].filter(Boolean).join(", ").replace(/^./, (c) => c.toUpperCase())}.`;
  const f = bereich && q.faelle && !q.faelle.fehler && q.faelle.bereiche ? bereichLesen(q.faelle.bereiche[bereich]) : null;
  const hinweise = [
    f && f.losgeschickt != null ? `Nach Fällen gezählt, ${TAGE} Tage: ${f.losgeschickt} losgeschickt, ${f.beantwortet ?? "nicht gemessen"} beantwortet, ${f.geschlossen ?? "nicht gemessen"} mit Nachweis geschlossen.` : null,
    bereich === "geld" ? "Geld: Die Stufen bleiben, wie sie sind. Belege gehen nur nach deiner Prüfung an Lexoffice." : null,
    S.lohn ? `${mehrzahl(S.lohn, "Schritt betrifft", "Schritte betreffen")} den Lohn. Sie werden hier nur gezählt.` : null,
    A.zahl && A.zahl.ungemessen ? `${mehrzahl(A.zahl.ungemessen, "Aktion hat", "Aktionen haben")} in ${TAGE} Tagen keinen gemessenen Verlauf: Ihre Stufe bleibt.` : null,
    A.zahl && A.zahl.neu ? `${mehrzahl(A.zahl.neu, "Aktion wurde", "Aktionen wurden")} neu eingestellt: Ein anderer Vorschlag kommt erst nach neuen Messungen.` : null,
    S.gekuerzt ? "Von den Aufträgen sind nur die letzten 200 gelesen." : null,
  ].filter(Boolean);
  // un seul domaine montré et rien n'y attend : dire où les autres attendent, sinon « Kein Vorschlag offen » contredit la ville
  const anderswo = bereich && !hier.some((s) => s.art === "offen") ? (spurenVon(q, { jetzt }).spuren || []).filter((s) => s.art === "offen").length : 0;
  const raeume = anderswo ? RAEUME.map((r) => (r.id === "vorschlag" ? { ...r, leer: `Hier kein Vorschlag offen, in anderen Bereichen ${anderswo}` } : r)) : RAEUME;
  const stufen = raeume.map((r) => (r.id !== "stufe" ? (!S.spuren || teil ? { ...r, leer: S.spuren ? "nur zum Teil gelesen" : "nicht gelesen" } : r) : !A.gelesen ? { ...r, leer: "nicht gelesen" } : bereich === "geld" ? { ...r, leer: "Stufen bleiben fest" } : r));
  return { wache: wacheModell({ S, lauf, seite: q.seite, bereich, jetzt, gelesenAm, ausgesetzt: A.ausgesetzt, darfStufe: A.darf, seitUnklar: q.seit === null && A.darf }), gerade: geradeVon(S, q, { jetzt }), zahlen: zahlenVon(S, { bereich }), S,
    lauf, tage: jeTag(S.spuren, jetzt), teil, zahl, aufstieg: A, haus: { frage: "Was hat der Autopilot getan, und was kam dabei heraus?", antwort, achse: { art: "fluss", stufen }, objekte, nichtGelesen, hinweise,
    ort: { schluessel: `autopilot:${ort.ort}`, titel, von: { titel: "Vorschläge", ziel: "org.vorschlag" }, nach: { titel: "Gedächtnis", ziel: "org.gedaechtnis" } } } };
}
