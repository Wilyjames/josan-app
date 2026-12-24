// ============================================================
//  K3/fn-assistent — LES PHRASES DES QUATRE MODULES (comparer, simuler,
//  anomalie, procédure). Les modules rendent des CLÉS et des nombres ; la
//  phrase s'écrit ici, en allemand (la langue de l'app), et `formulieren`
//  les range comme toutes les autres réponses (tête, blocs, réserves).
//
//  Une moitié non lue se dit NON LUE, avec son motif : jamais « 0 », jamais
//  « pas de différence ». Aucun texte ne laisse croire qu'une écriture a eu
//  lieu : tout ce qui est rendu ici est de la lecture.
// ============================================================
import { satzSchluessel as vergleichSchluessel } from "./vergleichen.js";
import { satzSchluessel as simulationSchluessel } from "./simulieren.js";
import { satzSchluessel as anomalieSchluessel } from "./anomalien.js";
import { prozedurSaetze } from "./prozeduren.js";
import { fragenAn as einsAn } from "./wissen/fragen/schalter.js";

export const FACH_FRAGEN = Object.freeze(["vergleich", "simulation", "anomalie", "prozedur"]);

const GRUND_TEXT = Object.freeze({
  plan_ungelesen: "der Plan ist für diesen Zeitraum nicht vollständig geladen",
  abweichungen_ungelesen: "das Register der Abweichungen wurde nicht gelesen",
  ln_ungelesen: "die Leistungsnachweise wurden nicht gelesen",
  seite_fehlt: "die Seite fehlt in der Frage",
  mass_unbekannt: "das Maß ist unbekannt",
});

const zahlText = (n) => String(Math.round(Number(n) * 10) / 10).replace(".", ",");
const stdText = (min) => `${zahlText(Number(min) / 60)} Std`;
function wertText(seite, mass) {
  if (!seite) return "";
  return mass === "stunden" ? stdText(seite.wert) : String(seite.wert);
}
const einheitText = (mass) => (mass === "stunden" ? "Stunden" : mass === "abweichungen" ? "Abweichungen" : "Leistungsnachweise");

/** Pose les phrases d'une réponse de ces quatre familles. Rend les gestes. */
export function fachSaetze(a, satz, t) {
  if (a.frage === "vergleich") return vergleich(a, satz, t);
  if (a.frage === "simulation") return simulation(a, satz);
  if (a.frage === "anomalie") return anomalie(a, satz);
  return prozedur(a, satz, t);
}

function vergleich(a, satz) {
  const k = vergleichSchluessel(a);
  if (!a.vergleichbar) {
    satz("Der Vergleich ist nicht möglich: nicht jede Seite wurde gelesen.", null, "plan", false, { kopf: true });
    for (const f of a.fehlendeSeiten) {
      satz("{titel} wurde nicht gelesen: {grund}.", { titel: f.titel || "–", grund: GRUND_TEXT[f.grund] || f.grund || "unbekannt" }, "plan", true);
    }
    satz("Ich nenne keinen Unterschied, solange eine Seite fehlt; ein fehlender Wert ist nicht null.", null, "rechte", true);
    return [];
  }
  const mass = a.mass;
  const e = einheitText(mass);
  if (k === "vergleich.beide_leer") {
    satz("{a} und {b}: beide Seiten sind gelesen und enthalten nichts.", { a: a.a.titel, b: a.b.titel }, "plan", false, { kopf: true });
  } else {
    const d = a.richtung === "gleich" ? "kein Unterschied"
      : `${a.richtung === "mehr" ? "+" : "−"}${mass === "stunden" ? stdText(Math.abs(a.differenz)) : Math.abs(a.differenz)}`;
    if (einsAn()) {   // josan:zwilling_eins_1223 : « Unterschied: −165 Std » ne disait pas de quel côté ; ici, le deuxième se mesure au premier
      const z = (n) => (Math.round(Number(n) * 10) / 10).toLocaleString("de-DE"), w = (n) => (mass === "stunden" ? `${z(Number(n) / 60)} Std.` : `${z(n)} ${e}`);
      satz(a.richtung === "gleich" ? "{a}: {wa}, {b}: {wb}. Das ist gleich viel." : a.richtung === "mehr" ? "{a}: {wa}, {b}: {wb}. {b} hat {d} weniger." : "{a}: {wa}, {b}: {wb}. {b} hat {d} mehr.",
        { a: a.a.titel, wa: w(a.a.wert).replace(/\.$/, ""), b: a.b.titel, wb: w(a.b.wert).replace(/\.$/, ""), d: w(Math.abs(a.differenz)) }, "plan", false, { kopf: true });
    } else satz("{a}: {wa}, {b}: {wb} ({einheit}). Unterschied: {d}.",
      { a: a.a.titel, wa: wertText(a.a, mass), b: a.b.titel, wb: wertText(a.b, mass), einheit: e, d }, "plan", false, { kopf: true });
  }
  for (const v of a.vorbehalt || []) {
    satz("Bei {titel} haben {zahl} Einträge keine lesbare Dauer; die Summe ist unvollständig.", { titel: v.titel, zahl: v.ungemessen }, "plan", true);
  }
  return (a.gesten || []).map((g) => g);
}

const SIM_GRUND = Object.freeze({
  kontext_ungelesen: "Nicht gemessen: der Planungskontext (Anträge, Verfügbarkeit, Nachweise, Verwaltung, Unterkünfte) ist noch nicht vollständig gelesen; die Simulation steht im Wochenplan zur Verfügung.",
  plan_ungelesen: "Der Plan wurde nicht gelesen; es wird nichts simuliert.",
  person_fehlt: "Welche Person soll entfallen? Zum Beispiel: Was wäre wenn Adel Muster ausfällt?",
  nur_eine_variante: "Es liegt nur eine Variante vor; ein Vergleich ist nicht möglich.",
  kein_recht: "Diese Frage ist für dein Profil nicht freigegeben.",
});

function simulation(a, satz) {
  const k = simulationSchluessel(a);
  if (a.grund === "nichts_zu_vertreten") {
    satz("{ohne} hat in dieser Woche keinen Posten; es gibt nichts zu übernehmen.", { ohne: a.ohne || "–" }, "plan", false, { kopf: true });
    return [];
  }
  if (!a.gemessen) {
    satz(SIM_GRUND[a.grund] || `Die Simulation wurde nicht gelesen (${a.grund || "unbekannt"}).`, null, "planung", true, { kopf: true });
    return [];
  }
  if (a.art === "ohne_person") {
    satz("Ohne {ohne}: {posten} Posten betroffen, {uebernommen} werden übernommen, {offen} bleiben offen.",
      { ohne: a.ohne || "–", posten: a.posten, uebernommen: a.uebernommen, offen: a.offen }, "plan", false, { kopf: true });
    if (a.ohneFunktion) satz("{zahl} Posten haben keine eingetragene Funktion und werden nicht zugeordnet.", { zahl: a.ohneFunktion }, "plan", true);
  } else if (a.unterschiede && a.unterschiede.length) {
    satz("Zwei Reihenfolgen im Vergleich: an {zahl} Posten schlagen sie nicht dieselbe Person vor.", { zahl: a.unterschiede.length }, "plan", false, { kopf: true });
  } else {
    satz("Zwei Reihenfolgen im Vergleich: die Reihenfolge ändert diese Woche nichts.", null, "plan", false, { kopf: true });
  }
  if (k && /mit_vorbehalt$/.test(k)) {
    satz("Nicht alles ist berechnet (Kosten, Kilometer, Übernachtungen); die Zahlen gelten mit Vorbehalt.", null, "planung", true);
  }
  satz("Das ist eine Simulation: im Plan wird nichts geändert.", null, "rechte", true);
  return (a.gesten || []).map((g) => g);
}

function anomalie(a, satz) {
  const k = anomalieSchluessel(a);
  if (k === "anomalie.nichts_gelesen") { satz("Es wurde keine Woche gelesen; ich kann keine Auffälligkeit nennen.", null, "plan", true, { kopf: true }); return []; }
  if (k === "anomalie.reihe_zu_kurz") {
    satz("Zu wenige Werte gelesen ({gelesen}, nötig sind mindestens {mindestens}); ich nenne keine Auffälligkeit.", { gelesen: a.gelesene, mindestens: a.mindestens }, "plan", true, { kopf: true });
  } else if (k === "anomalie.reihe_flach" && a.gelesene === 1) {
    satz("Erst ein Wert gelesen: Es gibt noch nichts zum Vergleichen.", null, "plan", false, { kopf: true });
  } else if (k === "anomalie.reihe_flach") {
    satz("Alle {gelesen} gelesenen Werte sind gleich: nichts sticht heraus.", { gelesen: a.gelesene }, "plan", false, { kopf: true });
  } else if (!a.ausreisser.length) {
    satz("Keine Auffälligkeit in {gelesen} Wochen (Schwelle: {schwelle} Abstände vom Median).", { gelesen: a.gelesene, schwelle: a.schwelle }, "plan", false, { kopf: true });
  } else {
    satz(a.ausreisser.length === 1 ? "Eine Woche sticht heraus." : "{zahl} Wochen stechen heraus.", { zahl: a.ausreisser.length }, "plan", false, { kopf: true });
    const stunden = a.mass !== "abweichungen";
    for (const o of a.ausreisser) {
      const w = stunden ? stdText(o.wert) : String(o.wert);
      const d = stunden ? stdText(Math.abs(o.ueberMedian)) : String(Math.abs(o.ueberMedian));
      satz("{titel}: {wert} ({richtung} dem Median von {median}).", { titel: o.titel, wert: w,
        richtung: o.richtung === "hoch" ? `${d} über` : `${d} unter`, median: stunden ? stdText(a.median) : String(a.median) },
      "plan", false, { block: "auffaellig", karte: { name: o.titel, pastille: w, zeile: `${o.richtung === "hoch" ? "+" : "−"}${d} · ${o.abstand}× Streuung` } });
    }
  }
  if (a.ungelesen && a.ungelesen.length) {
    satz("{zahl} Wochen konnten nicht gelesen werden und fehlen in der Rechnung.", { zahl: a.ungelesen.length }, "plan", true);
  }
  return (a.gesten || []).map((g) => g);
}

const STAND_WORT = Object.freeze({ erledigt: "Erledigt", offen: "Offen", nicht_geprueft: "Nicht geprüft" });

function prozedur(a, satz, t) {
  if (!a.gemessen) { satz("Für dein Profil ist keine Schrittfolge hinterlegt.", null, "rechte", true, { kopf: true }); return []; }
  let erste = true;
  for (const s of prozedurSaetze(a.stand)) {
    satz(s.text, null, "plan", !!s.grenze, erste && !s.grenze ? { kopf: true } : null);
    if (!s.grenze) erste = false;
  }
  for (const s of a.stand.schritte) {
    satz("{titel}", { titel: s.titel }, "plan", false,
      { block: "schritte", karte: { name: s.titel, pastille: t(STAND_WORT[s.stand] || s.stand), zeile: s.quelle } });
  }
  if (a.leseStand === "wird_gelesen") satz("Zeitbefunde und Monatsabschlüsse werden gerade gelesen; bitte die Frage in ein paar Sekunden noch einmal stellen.", null, "plan", true);
  if (a.leseStand === "fehlt") satz("Zeitbefunde oder Monatsabschlüsse konnten nicht gelesen werden; die betroffenen Schritte bleiben ungeprüft.", null, "plan", true);
  if (a.monat) satz("Gelesen für den Monat {monat}.", { monat: a.monat }, "plan", true);
  satz("Ich zeige nur den Stand; ich führe keinen Schritt aus.", null, "rechte", true);
  return (a.gesten || []).map((g) => g);
}
