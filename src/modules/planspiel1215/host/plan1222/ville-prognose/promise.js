// ============================================================
//  PLANSPIEL 1222 · VILLE-PROGNOSE — VERSPRECHEN UND ERGEBNIS (AU-1.6) : une décision prise avec « Übernehmen » promettait des heures ; après la
//  Schicht, ce qui a été travaillé dans CES Schichten. Source : le Verlauf (hand/tagebuch.js) et les faits datés (fakten.js). PUR.
//  LA RÈGLE : promis P ; perdu dans les Schichten touchées V (toute l'équipe de la Schicht : c'est elle que la décision devait sauver).
//  V = 0 → tenu ; V < P → en partie (P − V) ; sinon pas tenu. Une Schicht à venir, une issue inconnue, une vieille ligne sans sa case, une
//  décision sans heures promises : jamais jugées. Ce n'est pas une preuve de cause : autre chose peut avoir aidé ou gêné.
//  LA LEÇON : par sorte de geste, à partir de MIN_LEHRE cas jugés, la part des heures promises qui est arrivée. Rien ne se règle tout seul.
// ============================================================
import { ausgangAm } from "./fakten.js";
import { STATIONEN, minutenText, zeitText } from "./modell.js";
import { TAGEBUCH_AKTIONEN } from "../hand/tagebuch.js";
import { HANDGRIFFE } from "../hand/katalog.js";

export const MIN_LEHRE = 5;
const GEMACHT = new Set(["erledigt", "zum_teil", "wartet", "nicht_bestaetigt"]), TITEL = Object.fromEntries(HANDGRIFFE.map((h) => [h.art, h.titel]));
const SCHICHT = /^(.+\|\d+\|\d+)\|\d+$/, liste = (x) => (Array.isArray(x) ? x : []), wort = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;

/** @param L schichtenLesen(…) ; T maintenant (minutes). null = journal pas lu. → { faelle: [FALL], zurueck, lehren: [{ name, faelle, versprochen, geliefert, anteil, satz, vorschlag }] } */
export function versprechenAus(eintraege, L, T) {
  if (!Array.isArray(eintraege)) return null;
  const E = eintraege.filter((e) => e && TAGEBUCH_AKTIONEN.includes(e.aktion)), weg = new Set(E.filter((e) => /zurueck/.test(e.aktion) && e.nachher === "zurueck").map((e) => e.ref));
  const je = new Map(); for (const s of L.schichten) { const k = SCHICHT.exec(s.id)[1]; if (!je.has(k)) je.set(k, []); je.get(k).push(s); }
  const faelle = [];
  for (const e of E) {
    if (/zurueck/.test(e.aktion) || (e.nachher !== "ganz" && e.nachher !== "teilweise") || weg.has(e.ref)) continue;
    const d = e.details || {}, schritte = liste(d.schritte).filter((s) => GEMACHT.has(s.stand)), ts = Math.floor(Date.parse(e.ts) / 60000), erw = typeof d.erwartetStunden === "number" && d.erwartetStunden > 0 ? Math.round(d.erwartetStunden * 60) : null;
    const plan = schritte.filter((s) => /^(plan\.(ersatz|besetzen)|schicht\.bestaetigen)$/.test(s.art)), orte = [...new Set(plan.map((s) => (SCHICHT.exec(s.posten || "") || [])[1]).filter(Boolean))];
    if (!plan.length && erw == null) continue;   // un geste sans Schicht ni heures promises : rien à comparer, il reste dans le journal
    const S = orte.flatMap((k) => je.get(k) || []), aus = S.map((s) => ({ s, a: ausgangAm(s, T, L.gelesen, true) })), verloren = aus.filter((x) => [2, 3, 4].includes(x.a)), kommt = aus.filter((x) => x.a == null && x.s.ende > T), unklar = aus.filter((x) => x.a == null && x.s.ende <= T);
    const V = verloren.reduce((a, x) => a + x.s.minuten, 0), ohneOrt = plan.length > 0 && plan.some((s) => !s.posten), art = [...new Set(schritte.map((s) => TITEL[s.art] || "Unbekannter Schritt"))].join(" und ");
    const grund = !plan.length || ohneOrt ? "Die Entscheidung nennt ihre Schicht nicht." : !S.length ? "Die Schicht steht nicht mehr im gelesenen Plan." : unklar.length && !kommt.length ? `Bei ${wort(unklar.length, "Schicht", "Schichten")} ist nicht bekannt, ob gearbeitet wurde.` : erw == null ? "Es wurden keine Stunden versprochen." : null;
    const urteil = !ohneOrt && kommt.length ? "offen" : grund ? "ohne" : !V ? "gehalten" : V < erw ? "teilweise" : "nicht";
    faelle.push({ id: String(e.id), titel: String(d.titel || art || "Entscheidung"), art, ts: Number.isFinite(ts) ? ts : null, versprochen: erw, verloren: S.length ? V : null, geliefert: ["gehalten", "teilweise", "nicht"].includes(urteil) ? Math.max(0, erw - V) : null, minuten: S.reduce((a, s) => a + s.minuten, 0), schichten: S.length,
      wo: [...new Set(S.map((s) => `${s.baustelle}, ${zeitText(s.beginn)}`))], woran: [...new Set(verloren.map((x) => STATIONEN[x.a - 1].verlust))], ohneLn: aus.filter((x) => x.a === 5).length, bis: kommt.length ? Math.max(...kommt.map((x) => x.s.ende)) : null, teilweise: e.nachher === "teilweise", grund: urteil === "ohne" ? grund : null, urteil });
  }
  faelle.sort((a, b) => (b.ts || 0) - (a.ts || 0));   // garde:null-ok tri seulement
  const m = new Map(); for (const f of faelle) if (f.geliefert != null) { if (!m.has(f.art)) m.set(f.art, []); m.get(f.art).push(f); }
  const lehren = [...m].map(([name, l]) => {
    const versprochen = l.reduce((a, f) => a + f.versprochen, 0), geliefert = l.reduce((a, f) => a + f.geliefert, 0), anteil = Math.round((100 * geliefert) / versprochen), genug = l.length >= MIN_LEHRE;
    return { name, faelle: l.length, versprochen, geliefert, anteil, satz: `${name}: ${minutenText(geliefert)} von ${minutenText(versprochen)} kamen an, aus ${wort(l.length, "Fall", "Fällen")}.`,
      vorschlag: !genug ? `Für eine Regel zu wenig: nötig sind ${MIN_LEHRE} Fälle.` : anteil >= 90 ? "Das Versprechen hält. Es gibt keinen Grund, etwas zu ändern." : `Vorschlag: Bei „${name}“ künftig nur mit ${anteil} von 100 versprochenen Stunden rechnen. Ändern muss das ein Mensch.` };
  }).sort((a, b) => b.faelle - a.faelle || a.name.localeCompare(b.name, "de"));
  return { faelle, zurueck: weg.size, lehren, unvollstaendig: !!eintraege.unvollstaendig };
}

const RAEUME = [["offen", "Kommt noch", "gleis", "Die Schicht ist noch nicht vorbei."], ["gehalten", "Gehalten", "runde", "Hier wurde alles gearbeitet."], ["teilweise", "Zum Teil", "pult", "Hier ging weniger verloren als ohne die Entscheidung erwartet, aber nicht nichts."], ["nicht", "Nicht gehalten", "tafel", "Hier ging mindestens so viel verloren, wie gerettet werden sollte."], ["ohne", "Nicht vergleichbar", "akten", "Hier fehlt etwas für den Vergleich."]];
const ZUSTAND = { offen: "offen", gehalten: "ok", teilweise: "offen", nicht: "offen", ohne: "ohne" }, JE_RAUM = 10;
const WORTE = Object.freeze({ blockiert: "nicht vergleichbar", offen: "nicht oder noch nicht ganz gehalten", ohne: "nicht vergleichbar", ok: "gehalten" });
export function versprechenModell(v) {
  let mehr = 0; const da = RAEUME.flatMap(([k]) => { const l = v.faelle.filter((f) => f.urteil === k); mehr += Math.max(0, l.length - JE_RAUM); return l.slice(0, JE_RAUM); });
  const objekte = da.map((f) => ({ id: `versprechen:${f.id}`, art: "antrag", name: f.titel, schild: f.titel, titel: f.titel, stufe: f.urteil, zustand: ZUSTAND[f.urteil], grund: null, kurz: f.geliefert != null ? `${minutenText(f.geliefert)} von ${minutenText(f.versprochen)}` : f.urteil === "offen" ? `bis ${zeitText(f.bis).slice(0, 10)}` : "kein Vergleich",
    unter: f.ts == null ? "Zeitpunkt nicht gelesen" : `entschieden am ${zeitText(f.ts)}`, verantwortlich: null, frist: null, stunden: null, links: [], bedingungen: [], punkte: [], gesten: [],
    weg: [{ name: "Versprochen", text: f.versprochen == null ? "keine Stunden genannt" : minutenText(f.versprochen), zustand: f.versprochen == null ? "ng" : "ja" }, { name: "Schicht vorbei", text: f.bis ? `erst am ${zeitText(f.bis)}` : "", zustand: f.bis ? "offen" : f.schichten ? "ja" : "ng" }, { name: "Gehalten", text: "", zustand: { gehalten: "ja", teilweise: "offen", nicht: "nein" }[f.urteil] || "ng" }],
    fragen: [
      { frage: "Was wurde entschieden?", antwort: [`${f.art}.`, ...(f.teilweise ? ["Es wurden nicht alle Schritte gemacht."] : [])] }, { frage: "Um welche Schicht ging es?", antwort: f.wo.length ? f.wo : ["Nicht gespeichert."] },
      { frage: "Was war versprochen?", antwort: [f.versprochen == null ? "Keine Stunden." : `${minutenText(f.versprochen)} weniger verloren.`] },
      { frage: "Was ist passiert?", antwort: f.urteil === "offen" ? [`Noch offen bis ${zeitText(f.bis)}.`] : f.verloren == null ? ["Nicht gelesen."] : [f.verloren ? `${minutenText(f.verloren)} von ${minutenText(f.minuten)} gingen verloren: ${f.woran.join(", ")}.` : f.grund ? f.grund : `Alle ${minutenText(f.minuten)} wurden gearbeitet.`, ...(f.ohneLn ? [`Bei ${wort(f.ohneLn, "Schicht", "Schichten")} fehlt noch der geprüfte LN.`] : [])] },
      { frage: "Wurde es gehalten?", antwort: [{ gehalten: "Ja.", teilweise: `Zum Teil: ${minutenText(f.geliefert)} von ${minutenText(f.versprochen)}.`, nicht: "Nein.", offen: "Das zeigt sich nach der Schicht.", ohne: f.grund }[f.urteil]] },
      { frage: "Was sagt das nicht?", antwort: ["Auch anderes kann gewirkt haben. Der Vergleich zeigt das Ergebnis, nicht die Ursache."] },
    ] }));
  return { frage: "Hat die Entscheidung gebracht, was sie versprach?", antwort: v.faelle.some((f) => f.geliefert != null) ? `${v.faelle.filter((f) => f.urteil === "gehalten").length} von ${v.faelle.filter((f) => f.geliefert != null).length} Versprechen gehalten` : "Noch kein Versprechen lässt sich prüfen", worte: WORTE,
    achse: { art: "raum", stufen: RAEUME.map(([id, name, moebel, text]) => ({ id, name, moebel, text, leer: "nichts hier" })) }, objekte, nichtGelesen: [], start: da.length ? da[0].urteil : null,
    hinweise: [...(mehr ? [`${mehr} weitere Entscheidungen sind mitgezählt, aber nicht gezeichnet.`] : []), ...(v.zurueck ? [`${wort(v.zurueck, "zurückgenommene Entscheidung zählt", "zurückgenommene Entscheidungen zählen")} nicht mit.`] : []), ...(v.unvollstaendig ? ["Der Verlauf ist nicht vollständig gelesen."] : [])] };
}
