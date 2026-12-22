// ============================================================
//  PLANSPIEL · C2-KONZEPT-RESTE P9 (22.12.2026) — UNE DÉCISION QUI TOMBE EN PANNE, JOUÉE SUR LA COPIE (concept V2, R15 à R18 ; 14.3, 14.4).
//  Clé planspiel:uebung_panne_1222 (AUS : jamais chargé). AUCUN moteur neuf :
//   · la semaine lue, ses droits et ses noms : wennEinsModell1222.js `basisLesen` (le même filtre que Lage et Wochenplan) ;
//   · la décision et son exécution : v2/dossier/entscheidung.js, v2/ausfuehrung (vorpruefung, ausfuehren, wiederaufnahme) ;
//   · ce que la panne coûte et ce qui reste possible : SIM-KERN `rechnen`.
//  La porte des modules est ici une porte d'ÉCOLE, en mémoire : une réservation par clé de demande, une unité pour une seule
//  décision. Aucune porte réelle n'est importée : rien n'est réservé, envoyé ni enregistré. PUR : `jetzt` est passé.
// ============================================================
import { dossierOeffnen, varianteHinzufuegen, waehlen, uebergang, operationPlanen } from "../../v2/dossier/entscheidung.js";
import { ausfuehren, menschAntwort } from "../../v2/ausfuehrung/ausfuehren.js";
import { vorAnwendung } from "../../v2/ausfuehrung/vorpruefung.js";
import { teilStand } from "../../v2/ausfuehrung/wiederaufnahme.js";
import { berlinTeile, stundenText, ueberlappt } from "../../v2/kern/zeit.js";
import { auswahl, uhrText } from "./wennEinsModell1222.js";
import { rechnen } from "./plan1222/simkern/index.js";

const liste = (x) => (Array.isArray(x) ? x : []);
const txt = (v) => (v == null ? "" : String(v)).trim();
const gleich = (a, b) => txt(a).toLowerCase() === txt(b).toLowerCase();

export const PANNEN = Object.freeze([
  Object.freeze({ id: "weg", titel: "Das Fahrzeug fällt vorher weg", text: "Du hast entschieden. Kurz bevor es losgeht, ist das Fahrzeug nicht mehr da." }),
  Object.freeze({ id: "zwei", titel: "Zwei wollen dasselbe Fahrzeug", text: "Zwei Verantwortliche entscheiden gleichzeitig, beide für dasselbe Fahrzeug." }),
  Object.freeze({ id: "bett", titel: "Das Fahrzeug klappt, das Bett nicht", text: "Das Fahrzeug ist zugeteilt. Dann sagt die Unterkunft ab.", braucht: "haus" }),
  Object.freeze({ id: "netz", titel: "Die Verbindung bricht ab", text: "Die Zuteilung ist angekommen, aber die Antwort geht verloren." }),
]);

/** Les Schichten à venir qu'on peut prendre : { id, name, wann, segment, fahrzeug, haus, luecke }. `grund` quand il n'y en a pas. */
export function uebungsSchichten(b) {
  if (!b || !b.gelesen) return { grund: (b && b.verweigert) || "Wochenplan: nicht gelesen.", schichten: [] };
  const wagen = auswahl(b, "fahrzeug"), betten = auswahl(b, "bett"), F = b.l.welt.fahrzeug || {};
  if (!wagen.gelesen) return { grund: wagen.grund, schichten: [] };
  const team = new Map(); for (const z of liste(b.l.welt.personal && b.l.welt.personal.zuteilungen)) team.set(z.engagementId, (team.get(z.engagementId) || new Set()).add(z.ressourceId));
  const name = new Map(wagen.eintraege.map((x) => [x.id, x.name])), schichten = [];
  for (const x of b.gezeigt) {
    const T = team.get(x.engagementId) || new Set();
    const g = liste(F.belegt).find((r) => r.rolle !== "ausfall" && r.personId && T.has(r.personId) && name.has(r.ressourceId) && ueberlappt(r.segment, x.segment));
    if (!g) continue;
    const h = betten.gelesen ? betten.eintraege.find((e) => gleich(e.zusatz, x.baustelle)) : null;
    schichten.push({ id: x.engagementId, name: txt(x.baustelle), wann: uhrText(x.segment.von), segment: x.segment, fahrzeug: { id: g.ressourceId, name: name.get(g.ressourceId) }, haus: h ? { id: h.id, name: h.name } : null });
  }
  // une Schicht qui a déjà un trou mélangerait deux problèmes : les complètes d'abord
  let voll; try { const r = rechnen({ stand: b.stand, heute: b.heute, jetzt: b.ab }, [], { bis: b.bis }); voll = r.gelesen ? new Set(r.woche.filter((y) => y.zustand !== "offen").map((y) => y.schichtId)) : null; } catch { voll = null; }
  for (const s of schichten) s.luecke = voll ? !voll.has(s.id) : null;
  schichten.sort((a, c) => (a.luecke ? 1 : 0) - (c.luecke ? 1 : 0) || (c.haus ? 1 : 0) - (a.haus ? 1 : 0) || a.segment.von - c.segment.von);
  return { grund: schichten.length ? null : "In dieser Woche hat ab jetzt keine Schicht ein zugeteiltes Fahrzeug.", schichten, hausGrund: betten.gelesen ? null : betten.grund };
}

/** La porte d'école : une demande = une clé ; la même clé ne réserve qu'une fois ; une unité ne va qu'à une décision. `gesendet` compte les demandes du véhicule. */
export function schulTuer({ antwortWeg = false } = {}) {
  const reserviert = new Map(), halter = new Map(); let gesendet = 0;
  const hand = async ({ schluessel, ziel }) => {
    if (ziel.startsWith("fahrzeug:")) gesendet += 1;
    if (reserviert.has(schluessel)) return "ok";
    if (halter.has(ziel)) return "belegt";
    reserviert.set(schluessel, ziel); halter.set(ziel, schluessel);
    if (antwortWeg && ziel.startsWith("fahrzeug:")) throw new Error("Antwort verloren");
    return "ok";
  };
  return { hand, nachsehen: async (k) => (reserviert.has(k) ? "da" : "nicht_da"), stand: () => ({ gesendet, reserviert: [...reserviert.values()].filter((z) => z.startsWith("fahrzeug:")).length }) };
}

const QUELLEN = Object.freeze({ wochenplan: "gelesen", fuhrpark: "gelesen", unterkunft: "gelesen" });
// les clés de l'exercice, pas celles de l'app : la porte est d'école, l'exercice se joue même si l'exécution réelle est éteinte
const SCHUL_KARTE = Object.freeze({ "concept:v2_ausfuehrung_1216": "an", "zwilling:autopilot_1214": "an", "autopilot:res_1214": "an" });
const WAGEN = "res-fz-bedarf-zuordnen", FAHRT = "res-fg-analyse", ANREISE = "res-uk-nachfassen";

/** Une décision autorisée, prête à être exécutée : véhicule → trajet ; lit (un humain répond) → arrivée. */
function entscheidung(s, wer, jetzt) {
  let d = dossierOeffnen({ mandat: { objekt: `schicht:${s.id}`, verantwortlich: wer, ziel: "Schicht bereitstellen", geschuetzt: [], kostenGrenze: null }, ausgang: { stichtag: jetzt, versionen: {}, quellen: QUELLEN } });
  d = varianteHinzufuegen(d, { name: "Übung" });
  d = waehlen(d, { varianteId: d.varianten[0].id, autor: wer }).dossier;
  for (const p of ["autorisiert", "revalidierung", "in_ausfuehrung"]) d = uebergang(d, p, { zeit: jetzt }).dossier;
  const op = (schritt) => d.operationen.find((o) => o.schritt === schritt).id;
  d = operationPlanen(d, { schritt: "fahrzeug", modul: "fuhrpark", geste: WAGEN, art: "umkehrbar", ziel: `fahrzeug:${s.fahrzeug.id}` }).dossier;
  d = operationPlanen(d, { schritt: "fahrt", modul: "fahrgemeinschaft", geste: FAHRT, art: "vorbereitend", ziel: `fahrt:${s.id}`, abhaengig: [op("fahrzeug")] }).dossier;
  if (s.haus) {
    d = operationPlanen(d, { schritt: "bett", modul: "unterkunft", geste: "aufgabe", art: "zustimmungspflichtig", ziel: `haus:${s.haus.id}`, extern: true }).dossier;
    d = operationPlanen(d, { schritt: "anreise", modul: "unterkunft", geste: ANREISE, art: "umkehrbar", ziel: `anreise:${s.id}`, abhaengig: [op("bett")] }).dossier;
  }
  return d;
}
const lauf = async (d, tuer, jetzt, pruefung = vorAnwendung(d, { quellen: QUELLEN })) => ({ pruefung, ...(await ausfuehren(d, { lage: { karte: SCHUL_KARTE, stufen: { res: 4 }, jetzt }, haende: { [WAGEN]: tuer.hand, [FAHRT]: tuer.hand, [ANREISE]: tuer.hand },
  nachsehen: tuer.nachsehen, pruefung, rechte: Object.fromEntries(d.operationen.map((o) => [o.id, true])) })) });

/** L'état de chaque geste, en mots. `ungueltig` : les gestes que la relecture a arrêtés. */
function gesten(d, s, ungueltig = []) {
  const halt = new Set(ungueltig), aus = new Set(teilStand(d).ausgesetzt);
  const name = { fahrzeug: `Fahrzeug ${s.fahrzeug.name} zuteilen`, fahrt: "Fahrt des Teams planen", bett: s.haus ? `Bett in ${s.haus.name}` : "", anreise: "Anreise mit dem Haus klären" };
  return ["fahrzeug", "fahrt", "bett", "anreise"].map((k) => d.operationen.find((o) => o.schritt === k)).filter(Boolean).map((o) => {
    const [ton, wort] = o.status === "bestaetigt" ? ["gut", "erledigt"] : halt.has(o.id) ? ["rot", "gestoppt, neu entscheiden"] : o.status === "abgelehnt" ? ["rot", "abgelehnt"] : o.status === "ohne_antwort" ? ["warnt", "Antwort fehlt"]
      : aus.has(o.id) ? ["warnt", "wartet, bis das geklärt ist"] : o.nurMensch ? ["offen", "wartet auf die Antwort des Hauses"] : ["offen", "noch nicht gesendet"];
    return { key: o.schritt, name: name[o.schritt], ton, wort };
  });
}

/** Ce que la panne coûte à CETTE Schicht et ce que le moteur propose, sur la copie de la semaine lue. */
function folge(b, s, ereignis) {
  let r; try { r = rechnen({ stand: b.stand, heute: b.heute, jetzt: b.ab }, [ereignis]); } catch { r = null; }
  if (!r || !r.gelesen || r.abgelehnt.length) return { stunden: null, text: `Folge in Stunden: nicht gerechnet${r && (r.grund || (r.abgelehnt[0] && r.abgelehnt[0].grund)) ? ` (${r.grund || r.abgelehnt[0].grund})` : ""}.`, optionen: [] };
  const x = r.schichten.find((y) => y.schichtId === s.id), offen = r.woche.find((y) => y.schichtId === s.id), minuten = x ? (offen ? offen.minutenOffen : x.minuten) : 0;
  // seulement ce qui répare CETTE panne : un autre véhicule, une autre maison ; les autres trous de la Schicht ne se mélangent pas
  const feld = ereignis.art === "panne" ? "fahrzeugId" : "hausId", passt = (z) => z.schichtId === s.id && z[feld] != null && String(z[feld]) !== String(ereignis[feld]);
  const optionen = r.optionen.filter((o) => liste(o.schritte).some(passt)).map((o) => ({ titel: o.titel, text: [...new Set(o.schritte.filter(passt).map((z) => { const w = auswahl(b, feld === "hausId" ? "bett" : "fahrzeug").eintraege.find((e) => String(e.id) === String(z[feld])); return w ? `${w.name} statt ${feld === "hausId" ? s.haus.name : s.fahrzeug.name}` : z.text; }))].join(" · ") }));
  return { stunden: minuten, optionen, text: minuten ? `Ohne neue Lösung fehlen dieser Schicht ${stundenText(minuten)}.` : offen && offen.zustand === "offen" ? "Diese Schicht war schon vorher nicht vollständig besetzt. Die Panne kommt dazu." : "Diese Schicht verliert keine Stunde." };
}
const neuGerechnet = (f, sonst) => (f.optionen.length ? { titel: "Neu gerechnet", text: `Möglich ist: ${f.optionen[0].text}.`, ton: "gut" } : { titel: "Neu gerechnet", text: sonst, ton: "warnt" });

/**
 * Joue une panne. → { panne, schritte: [{ titel, text, ton }], gesten, gesendet, reserviert, folge, regel } ou null (panne impossible ici).
 * `ton` : gut | warnt | rot | offen.
 */
export async function uebungSpielen(b, s, panneId, { jetzt = b.ab } = {}) {
  const tag = berlinTeile(s.segment.von).tag, wagenWeg = { art: "panne", fahrzeugId: s.fahrzeug.id, von: tag, bis: berlinTeile(s.segment.bis).tag };
  const d0 = entscheidung(s, "Einsatzleitung", jetzt), op = (d, k) => d.operationen.find((o) => o.schritt === k);
  const start = { titel: "Entschieden", text: `${s.name}, ${s.wann}: ${d0.operationen.length} Schritte sind freigegeben.`, ton: "offen" };
  if (panneId === "weg") {
    const tuer = schulTuer(), p = vorAnwendung(d0, { quellen: QUELLEN, aenderungen: [{ objekt: `fahrzeug:${s.fahrzeug.id}`, art: "verfuegbarkeit" }] });
    const r = await lauf(d0, tuer, jetzt, p), f = folge(b, s, wagenWeg), n = p.ungueltig.length;
    return { panne: panneId, gesten: gesten(r.dossier, s, p.ungueltig.map((u) => u.op)), ...tuer.stand(), folge: f, regel: "Vor jedem Schritt wird neu gelesen. Auf einen alten Stand wird nichts reserviert.", schritte: [start,
      { titel: "Direkt davor neu gelesen", text: `${s.fahrzeug.name} ist nicht mehr da.`, ton: "rot" },
      { titel: "Nur das Betroffene gestoppt", text: `${n} von ${d0.operationen.length} Schritten sind gestoppt: das Fahrzeug und was davon abhängt.${s.haus ? " Die Unterkunft läuft weiter." : ""}`, ton: "warnt" },
      neuGerechnet(f, "Es gibt für diese Schicht gerade kein anderes Fahrzeug, das passt. Jemand muss neu entscheiden.")] };
  }
  if (panneId === "zwei") {
    const tuer = schulTuer(), d2 = entscheidung(s, "Fuhrpark", jetzt);
    await lauf(d0, tuer, jetzt); const r2 = await lauf(d2, tuer, jetzt), f = folge(b, s, wagenWeg), konflikt = r2.protokoll.some((x) => x.op === op(d2, "fahrzeug").id && x.stand === "konflikt");
    return { panne: panneId, gesten: gesten(r2.dossier, s), ...tuer.stand(), folge: { stunden: 0, optionen: f.optionen, text: "Die erste Entscheidung gilt, sie verliert keine Stunde." }, regel: "Ein Fahrzeug gehört immer nur zu einer Entscheidung. Die zweite erfährt den Grund.", schritte: [
      { titel: "Zwei Entscheidungen", text: `Einsatzleitung und Fuhrpark wollen beide ${s.fahrzeug.name}, ${s.wann}.`, ton: "offen" },
      { titel: "Die erste kommt an", text: `${s.fahrzeug.name} ist der Einsatzleitung zugeteilt.`, ton: "gut" },
      { titel: "Die zweite wird abgewiesen", text: konflikt ? `${s.fahrzeug.name} ist schon vergeben. Es bleibt bei einer Reservierung.` : "Der Konflikt wurde nicht erkannt.", ton: konflikt ? "warnt" : "rot" },
      neuGerechnet(f, "Für die zweite Entscheidung ist gerade kein anderes passendes Fahrzeug da.")] };
  }
  if (panneId === "bett") {
    if (!s.haus) return null;
    const tuer = schulTuer(), r1 = await lauf(d0, tuer, jetzt);
    const nein = menschAntwort(r1.dossier, op(d0, "bett").id, { status: "abgelehnt", wer: "unterkunft", zeit: jetzt, text: "Kein Bett frei." }).dossier;
    const vorher = tuer.stand(), r2 = await lauf(nein, tuer, jetzt), T = teilStand(r2.dossier), f = folge(b, s, { art: "unterkunft_weg", hausId: s.haus.id });
    return { panne: panneId, gesten: gesten(r2.dossier, s), ...tuer.stand(), folge: f, regel: "Was geklappt hat, bleibt. Nur was am Bett hängt, wartet.", schritte: [start,
      { titel: "Das Fahrzeug ist zugeteilt", text: `${s.fahrzeug.name} steht bereit.`, ton: "gut" },
      { titel: "Die Unterkunft sagt ab", text: `${s.haus.name} hat kein Bett frei.`, ton: "rot" },
      { titel: "Teilweise erledigt", text: `Das Fahrzeug bleibt zugeteilt.${tuer.stand().gesendet === vorher.gesendet ? " Beim zweiten Durchlauf wird es nicht noch einmal angefragt." : ""}`, ton: "warnt" },
      ...T.vorschlaege.filter((v) => v.art === "alternative").map((v) => ({ titel: "So geht es weiter", text: v.text, ton: "offen" })),
      ...(f.optionen.length ? [neuGerechnet(f, "")] : [])] };
  }
  if (panneId === "netz") {
    const tuer = schulTuer({ antwortWeg: true }), r1 = await lauf(d0, tuer, jetzt), zwischen = gesten(r1.dossier, s).find((g) => g.key === "fahrzeug");
    const r2 = await lauf(r1.dossier, tuer, jetzt), da = r2.protokoll.some((x) => x.stand === "bestaetigt_nachgesehen");
    return { panne: panneId, gesten: gesten(r2.dossier, s), ...tuer.stand(), folge: { stunden: 0, optionen: [], text: "Diese Schicht verliert keine Stunde." }, regel: "Fehlt eine Antwort, wird erst nachgesehen und nie blind noch einmal gesendet.", schritte: [start,
      { titel: "Die Verbindung bricht ab", text: `Fahrzeug ${s.fahrzeug.name}: ${zwischen.wort}. Niemand weiß, ob es angekommen ist.`, ton: "rot" },
      { titel: "Erst nachsehen", text: da ? "Der Fuhrpark hat die Zuteilung schon." : "Der Fuhrpark kennt die Zuteilung nicht.", ton: "warnt" },
      { titel: "Bestätigt", text: da ? "Die Zuteilung zählt einmal. Danach geht es mit der Fahrt weiter." : "Die Zuteilung wird mit derselben Kennung wiederholt.", ton: "gut" }] };
  }
  return null;
}
