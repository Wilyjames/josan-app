// ============================================================
//  V2 · ÉCRANS · LOT D-2 · modell.js (fenêtre P, 18.12.2026) — le modèle PUR des trois écrans :
//   · l'accueil « Zwilling-Steuerung » à 4 choix (concept 10.6, E1-392) : chaque choix OUVRE des onglets existants,
//     aucun réglage n'est doublé (les niveaux se règlent au pupitre du Planspiel, Geschäftsführung seule) ;
//   · « Gleiches Ziel, vier Blickwinkel » (E1-394) : angestrebt / beste Woche / künftig berechnet / bei Störung ;
//   · l'entrée unique « Szenarien · Was willst du wissen? » (E1-380) ; neue Baustelle (szenario/neueBaustelle.js) ;
//   · les 4 modes du Digitaler Zwilling (E1-378, 379, 382) et le mode « Unternehmen ».
//  Les chiffres sortent des moteurs V2 (szenario/gesamt.js, krise.js, neueBaustelle.js) appliqués au monde d'exercice
//  DÉJÀ existant et marqué « erfunden » (kriseWelt.js, ch. 09). Aucune source → « nicht gemessen », jamais 0.
//  Aucune paie, aucune écriture, aucune lecture réseau.
// ============================================================
import { gesamtPruefen, variante } from "../../szenario/gesamt.js"; import { euroSatz } from "../../../../lib/format.js";
import { kriseVerstehen } from "../../szenario/krise.js";
import { neueBaustellePruefen, termineAusFenster } from "../../szenario/neueBaustelle.js";
import { stundenText as std } from "../../kern/index.js";
import { kriseWelt, TAG_TEXT } from "../kriseWelt.js";

export const UEBUNG_SATZ = "Simulation · keine Änderungen am Einsatzplan";
export const ERFUNDEN_SATZ = "Übung auf erfundenen Daten (Baustellen A, B, C) · nichts wird gespeichert, niemand wird benachrichtigt";
export const NICHT_GEMESSEN = "nicht gemessen";
const punkt = (t) => String(t || "").replace(/\.\.+/g, ".");

// ---------------------------------------------------------------- Zwilling-Steuerung : 4 choix
export const STEUERUNG_WAHL = Object.freeze([
  Object.freeze({ id: "ziele", titel: "Ziele", frage: "Was soll erreicht werden, und bis wann?", reiter: Object.freeze(["ziele", "fristen"]) }),
  Object.freeze({ id: "verantwortung", titel: "Verantwortliche und Vertretung", frage: "Wer ist zuständig, und wer springt ein?", reiter: Object.freeze(["glieder", "einstellen"]),
    hinweis: "Der Vertretungsplan selbst steht im Digitalen Zwilling unter „Vertretung“." }),
  Object.freeze({ id: "regeln", titel: "Handlungsregeln", frage: "Was darf Josan selbst tun, und ab welcher Schwelle?", reiter: Object.freeze(["autonomie", "schwellen", "planspiel"]),
    hinweis: "Die Stufen je Ablauf, Bereich und Kette und der Stopp je Bereich stehen am Steuerpult des Leitwerks; dort steht auch, wer sie einstellen darf. Hier wird nichts doppelt eingestellt." }),
  Object.freeze({ id: "kontrolle", titel: "Ergebniskontrolle", frage: "Was ist daraus geworden?", reiter: Object.freeze(["uebersicht", "verlauf", "vergleich"]),
    // l'écran V2 « Ergebniskontrolle » (fenêtre V2 : v2/ansicht/ergebnis/, clé concept:v2_ergebnis_1218, ancre v2.ergebnis) n'est pas
    // encore dans cette base : le lien est DÉSACTIVÉ et le dit, jusqu'à la fusion de son hôte V2ErgebnisTor.
    link: Object.freeze({ label: "Ergebnisse der V2", anker: "v2.ergebnis", verfuegbar: false }) }),
]);

/** Les 4 choix, limités aux onglets PRÉSENTS (`tabs` : [[clé, libellé], …] de l'hôte) ; un onglet absent est nommé. */
export function steuerungWahl(tabs = []) {
  const da = new Map((Array.isArray(tabs) ? tabs : []).filter(Array.isArray).map(([k, l]) => [k, l]));
  return STEUERUNG_WAHL.map((w) => ({
    id: w.id, titel: w.titel, frage: w.frage, hinweis: w.hinweis || null, link: w.link ? { ...w.link } : null,
    ziele: w.reiter.filter((k) => da.has(k)).map((k) => ({ tab: k, label: da.get(k) })),
  }));
}

// ---------------------------------------------------------------- Gleiches Ziel, vier Blickwinkel (E1-394)
export const STOERUNG = Object.freeze({ ohne: "S1", text: "S1 fällt aus" });

export function zielVergleich() {
  const w = kriseWelt();
  const k = kriseVerstehen(w, { fest: ["A", "B"], neu: ["C"] });
  const jetzt = gesamtPruefen(w).summe;
  const stoer = gesamtPruefen(variante(w, { ohneRessourcen: [STOERUNG.ohne] })).summe;
  return {
    ziel: "A, B und C vollständig besetzen · " + TAG_TEXT,
    spalten: [
      { id: "ziel", titel: "Angestrebt", wert: std(k.studiertMinuten), satz: "A, B und C mit vollständigen Teams.", gemessen: true },
      { id: "historisch", titel: "Beste vergleichbare Woche", wert: null, satz: "Keine Quelle angeschlossen: die bisher ausgewählten guten Wochen werden hier nicht gelesen.", gemessen: false },
      { id: "kuenftig", titel: "Künftig berechnet", wert: std(jetzt.minutenBereit), satz: punkt(jetzt.text), gemessen: true },
      { id: "stoerfall", titel: `Bei Störung · ${STOERUNG.text}`, wert: std(stoer.minutenBereit), satz: punkt(stoer.text), gemessen: true },
    ],
    uebung: true,
  };
}

// ---------------------------------------------------------------- Szenarien : une seule entrée (E1-380)
export const OFFEN_SATZ = "Der Rechenkern ist da; die Eingabe auf diesem Bildschirm ist noch nicht angeschlossen.";
export const FRAGEN = Object.freeze([
  Object.freeze({ id: "krise", frage: "Mehrere Störungen zugleich: was halten wir?", art: "bildschirm" }),
  Object.freeze({ id: "vergleich", frage: "Welcher Plan ist besser?", art: "reiter", tab: "vergleich" }),
  Object.freeze({ id: "neu", frage: "Schaffen wir eine neue Baustelle, und an welchem Tag?", art: "hier" }),
  Object.freeze({ id: "buero", frage: "Was bleibt liegen, wenn im Büro jemand fehlt?", art: "offen", kern: "szenario/profile.js · bueroZwilling" }),
  Object.freeze({ id: "ziel", frage: "Was brauchen wir, um ein Ziel zu erreichen?", art: "offen", kern: "ziel/varianten.js · zielSuche" }),
  Object.freeze({ id: "strategie", frage: "Lohnt sich in 30 oder 90 Tagen Einstellen, Schulen oder Mieten?", art: "offen", kern: "ziel/strategie.js · strategieVergleich" }),
]);

/** Les questions de l'entrée unique. `suite` (clé concept:v2_zwilling_suite_1218) : + Belastungsprobe et 16:40 (écrans de la
 *  crise complète, V2-TERRAIN), et « Ziel suchen » calculé ici ; sinon la liste D-2, la même. */
export function fragenListe(suite = false) {
  if (!suite) return FRAGEN;
  const out = [];
  for (const f of FRAGEN) {
    if (f.id === "ziel") out.push({ ...f, art: "hier", kern: undefined });
    else out.push(f);
    if (f.id === "krise") {
      out.push({ id: "belastung", frage: "Was wäre, wenn noch etwas ausfällt?", art: "krise-teil" });
      out.push({ id: "1640", frage: "Um 16:40 hat sich die Lage geändert: was jetzt?", art: "krise-teil" });
    }
  }
  return out;
}

/** Audit §09/§10 (clé concept:v2_audit_zwilling_1218) : la question « Drei Pläne nebeneinander » juste après la crise (9.3). */
export const PLAENE_FRAGE = Object.freeze({ id: "plaene", frage: "Drei Pläne nebeneinander: was kostet C wirklich?", art: "hier" });
export function fragenMitAudit(liste, audit = false) {
  if (!audit) return liste;
  const i = liste.findIndex((f) => f.id === "krise");
  return [...liste.slice(0, i + 1), PLAENE_FRAGE, ...liste.slice(i + 1)];
}

/** 9.3 — Les trois plans côte à côte (moteurs V2, prix de l'exemple « Testdaten ») et la lecture de direction : l'écart P1/P2 et
 *  le surcoût attribuable à C, sans imputer deux fois la référence. `vergleich` : `plaeneRechnen()` de krise/uebung.js. */
const DOMAENE = { personal: "Personal", fahrzeug: "Fahrzeug", bett: "Bett", material: "Material" };
export function plaeneNebeneinander(vergleich) {
  const z = Object.fromEntries((vergleich && Array.isArray(vergleich.zeilen) ? vergleich.zeilen : []).map((x) => [x.id, x]));
  const NAMEN = { P0: "A und B halten", P1: "C annehmen, günstigste bekannte Kosten", P2: "C annehmen, andere Verstärkung" };
  const spalten = ["P0", "P1", "P2"].map((id) => {
    const p = z[id];
    if (!p || !p.anwendbar) return { id, name: NAMEN[id], anwendbar: false };
    return { id, name: NAMEN[id], anwendbar: true, optionen: p.optionen,
      teams: Object.entries(p.teams).map(([e, r]) => `${e}: ${r.join(" + ")}`),
      fahrzeuge: Object.entries(p.fahrzeuge).map(([e, f]) => `${e}: ${f || "—"}`),
      stunden: std(p.volumenMinuten), kosten: p.kosten, gegenP0: id === "P0" ? null : p.gegenReferenz,
      offen: p.risiken.map((r) => { const [e, d] = r.split(":"); return `${e} · ${DOMAENE[d] || d}`; }) };
  });
  const [p0, p1, p2] = spalten;
  const ok = p0.anwendbar && p1.anwendbar && p2.anwendbar;
  const doppelt = vergleich && Array.isArray(vergleich.doppelt) ? vergleich.doppelt : [];
  return {
    spalten,
    lesung: ok ? [
      `P1 kostet ${euroSatz(p2.kosten - p1.kosten)} weniger als P2.`,
      `Die ${euroSatz(p0.kosten)} Verstärkung braucht es schon in P0, um A und B zu halten: sie werden C nicht ein zweites Mal angerechnet. Auf C entfallen ${euroSatz(p1.gegenP0)}.`,
      "Ohne Erlöse, volle Kosten und Verteilungsregel ist keine Aussage über die Marge von C möglich. P2 ist nicht von sich aus robuster: es hängt an Fristen, Zusagen und der anderen Verstärkung.",
    ] : ["Mindestens ein Plan ist mit den verfügbaren Optionen nicht anwendbar."],
    doppelt: doppelt.map((d) => `${d[0]} und ${d[1]} sind dieselbe Lösung, keine zwei Alternativen.`),
    uebung: true,
  };
}

/** Le lien Ergebniskontrolle : actif seulement si la suite ET l'écran V2 (concept:v2_ergebnis_1218) sont allumés. */
export const ergebnisLink = (link, { suite = false, ergebnis = false } = {}) => (link ? { ...link, verfuegbar: !!(suite && ergebnis) } : null);

export const NEU_VORLAGE = Object.freeze({ engagementId: "N", baustelle: "C", tage: 1,
  posten: Object.freeze([Object.freeze({ funktion: "R", anzahl: 1, pflicht: true }), Object.freeze({ funktion: "SI", anzahl: 1, pflicht: true })]) });
export const NEU_FENSTER = Object.freeze({ von: "2026-12-15", bis: "2026-12-18", uhrVon: "22:00", uhrBis: "06:00" });

const TAG_KURZ = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
export function tagText(iso) {
  const [y, m, d] = String(iso || "").split("-").map(Number);
  if (!y || !m || !d) return String(iso || "");
  return `${TAG_KURZ[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]} ${String(d).padStart(2, "0")}.${String(m).padStart(2, "0")}.`;
}

/** « Folgeauftrag auf Baustelle C » : un départ par colonne (nuit 22–6 Uhr), les engagements protégés recalculés. */
export function neueBaustelleBild() {
  const vorlage = JSON.parse(JSON.stringify(NEU_VORLAGE));
  const t = termineAusFenster(NEU_FENSTER.von, NEU_FENSTER.bis, NEU_FENSTER.uhrVon, NEU_FENSTER.uhrBis);
  const r = neueBaustellePruefen(kriseWelt(), vorlage, t);
  return {
    titel: "Folgeauftrag auf Baustelle C · ein Team R + SI · 22–6 Uhr",
    spalten: r.spalten.map((s) => ({ tag: s.tag, tagText: tagText(s.tag), zustand: s.zustand, text: punkt(s.text), aenderung: s.aenderung || null,
      verletzt: s.verletzt.map((v) => v.engagementId) })),
    moeglich: r.moeglicheTermine.map(tagText),
    kopie: true, schreibt: false,
  };
}

// ---------------------------------------------------------------- Digitaler Zwilling : 4 modes
export const MODI = Object.freeze([
  Object.freeze({ id: "unternehmen", titel: "Unternehmen", satz: "Dienste, einzelne Ausfallpunkte und was sich seit deinem letzten Besuch geändert hat." }),
  Object.freeze({ id: "karte", titel: "Karte und Abhängigkeiten", satz: "Orte, Einsätze und woran sie hängen. Kein GPS." }),
  Object.freeze({ id: "szenarien", titel: "Szenarien", satz: "Eine Frage stellen und auf einer Kopie durchrechnen." }),
  Object.freeze({ id: "organisation", titel: "Organisation", satz: "Berichte, Vertretung, Ziele, Abläufe: die bisherigen Reiter bleiben darunter unverändert." }),
]);

const ZUSTAND_RANG = { bereit: 0, zu_bestaetigen: 1, nicht_moeglich: 2 };

/** Mode « Unternehmen » : les services, les points uniques de rupture (retrait d'UNE ressource), l'empreinte. */
export function unternehmenBild() {
  const w = kriseWelt();
  const r = gesamtPruefen(w);
  const basis = new Map(r.jeEngagement.map((x) => [x.engagementId, x.zustand]));
  const dienste = r.jeEngagement.map((x) => ({ id: x.engagementId, baustelle: x.baustelle || x.engagementId, zeit: TAG_TEXT, zustand: x.zustand,
    bereit: std(x.minuten.bereit), gefordert: std(x.minuten.gefordert) }));
  const personen = [...new Set(r.zuteilungen.map((z) => z.ressourceId))].filter((id) => !String(id).startsWith("bett:"));
  const fahrzeuge = r.fahrzeug && Array.isArray(r.fahrzeug.verdikte) ? [...new Set(r.fahrzeug.verdikte.map((v) => v.fahrzeugId).filter(Boolean))] : [];
  const probe = (id, art) => {
    const x = gesamtPruefen(variante(w, art === "fahrzeug" ? { ohneFahrzeuge: [id] } : { ohneRessourcen: [id] }));
    const faellt = x.jeEngagement.filter((e) => ZUSTAND_RANG[e.zustand] > ZUSTAND_RANG[basis.get(e.engagementId)]).map((e) => e.engagementId);
    return faellt.length ? { id, art: art === "fahrzeug" ? "Fahrzeug" : "Person", faellt } : null;
  };
  const einzelpunkte = [...personen.map((id) => probe(id, "person")), ...fahrzeuge.map((id) => probe(id, "fahrzeug"))].filter(Boolean);
  return {
    dienste, einzelpunkte,
    fristen: { gemessen: false, satz: "Keine Fristen gelesen: die Optionen dieser Übung tragen kein Ablaufdatum." },
    abdruck: Object.fromEntries(dienste.map((d) => [d.id, d.zustand])),
    uebung: true,
  };
}

/** « Seit deinem letzten Besuch » : ce qui a changé entre deux empreintes. `vorher` absent → premier passage (null). */
export function seitBesuch(vorher, jetzt) {
  if (!vorher || typeof vorher !== "object") return null;
  const ids = [...new Set([...Object.keys(vorher), ...Object.keys(jetzt || {})])].sort();
  return ids.filter((id) => vorher[id] !== (jetzt || {})[id]).map((id) => ({ id, vorher: vorher[id] || "—", jetzt: (jetzt || {})[id] || "—" }));
}

export const besuchSchluessel = (profil) => `v2:zwilling_besuch_1218:${profil || "ohne"}`;

/** Karte : les lieux (Baustellen) et ce dont chaque engagement dépend ; aucune coordonnée, donc aucune distance. */
export function karteListe() {
  const r = gesamtPruefen(kriseWelt());
  return r.jeEngagement.map((x) => ({
    id: x.engagementId, ort: `Baustelle ${x.baustelle || x.engagementId}`, zustand: x.zustand,
    haengtAn: r.zuteilungen.filter((z) => z.engagementId === x.engagementId).map((z) => z.ressourceId),
    fahrzeug: r.fahrzeug && Array.isArray(r.fahrzeug.verdikte) ? ((r.fahrzeug.verdikte.find((v) => v.engagementId === x.engagementId) || {}).fahrzeugId || null) : null,
    trasse: "nicht berechenbar: keine Ortsdaten",
  }));
}
