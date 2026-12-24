// ============================================================
//  ZWILLING · « VERTEILUNG ÜBERNEHMEN » — LA CLÉ, LES GARDES, LA SIMULATION (M10-A4, 04.12, lot T16).
//  Clé CLIENT `zwilling:verteilung_1204` (en plus de `tagesbericht:netz`) ; clé SERVEUR `netz:verteilung_1204`
//  (20261204200500 : chaque fonction lève 55000 tant qu'elle n'est pas « an »). Seul « an » allume ; absente, « aus »,
//  « AN », carte illisible ou lecteur en panne : faux — l'app d'hier, octet pour octet, aucun appel.
//   · La LISTE est celle du serveur (netz_verteilung_lesen) : fermée, jugée élément par élément (anwendbar, schon, gesperrt,
//     nicht_anwendbar). Le client ne juge rien et n'ajoute rien : il montre, il simule, il tend le choix de la Leitung.
//   · verteilungSimulation : PURE, en mémoire (les modèles déjà lus par le Cockpit) — qui porte combien d'étapes avant et
//     après. Aucun appel, aucune écriture. Son résumé chiffré part avec « Übernehmen » (le serveur l'exige : 55000 sinon).
//   · Le jumeau n'écrit jamais : seul le geste « Übernehmen » de la Leitung appelle netz_verteilung_uebernehmen.
//  docs/schalter/zwilling-verteilung-1204.md, docs/schalter/netz-verteilung-1204.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { tagesberichtNetzAn, wasWaereDarf } from "./schalter.js";
import { verteilungNetzWirkung } from "./zwillingVerteilungNetz.js";   // repris de a611b3562d : cascades et absence (au clic)
import { lesbarerName } from "./netzCockpit.js";   // M40-V16 (04.12) porte visuelle : le même repli lisible que les autres écrans du jumeau
import { DROLE_LABEL } from "../../lib/roles.js";   // M40-V16 : le libellé d'Abteilung déjà affiché par l'app (jamais l'id brut)

export const VERTEILUNG_SCHALTER = "zwilling:verteilung_1204";
export const VERTEILUNG_TEILE = Object.freeze(["schritte", "aufgaben", "vertretungen", "abteilungen"]);

/** La clé du lot (et celle du réseau). */
export function verteilungAn() {
  try { return tagesberichtNetzAn() === true && schalterAn(VERTEILUNG_SCHALTER) === true; } catch { return false; }
}
/** La Leitung seule (le même juge que « Was wäre » : sonder.vollzugriff, GF, Administration) ; le serveur rejuge (42501). */
export function verteilungDarf(drole) { return wasWaereDarf(drole); }
/** La carte se monte-t-elle dans le Cockpit ? (droit de la Steuerung du Cockpit, clé ET rôle Leitung) */
export function verteilungHier(an, drole) { return !!an && an.steuerung === true && verteilungAn() && verteilungDarf(drole) && !katalogErsetzt(); }   // Z1 étape 8 (13.12) : sous zwilling:alt_rueckbau_1213 (+ catalogue AN), la carte qui double le catalogue se cache (rien d'effacé)

export const VERTEILUNG_TEXT = Object.freeze({
  titel: "Verteilung übernehmen",
  was: "Der geprüfte Vorschlag zur Entlastung der Einsatzleitung: Schritte, Aufgaben, Vertretungen, Abteilungen. Der Zwilling ändert nichts — nur du übernimmst, nach dem Durchspielen.",
  lesen: "Vorschlag lesen",
  zu: "Schließen",
  nicht_gelesen: "nicht gelesen",
  server_aus: "Die Verteilung ist auf dem Server ausgeschaltet.",
  durchspielen: "Durchspielen",
  erst: "Erst durchspielen, dann übernehmen.",
  uebernehmen: "Übernehmen",
  verwerfen: "Verwerfen",
  verworfen: "Verworfen — nichts wurde geändert.",
  grund: "Grund (3–300 Zeichen)",
  grund_fehlt: "Der Grund ist zu lang (höchstens 300 Zeichen).",
  lohn: "Was zum Lohn geht, bleibt beim Lohn.",
  schutz: "Die Liste ist fest. Der Server prüft jedes Element und lehnt alles ab, was den Lohn berührt.",
  frei: "Ich bestätige: Diese Schritte bleiben „frei“ und laufen beim neuen Träger weiter automatisch.",
  frei_sonst: "Ohne Bestätigung gelten sie als neu und laufen höchstens auf Stufe 1, bis du sie neu einstufst.",
  neu: "Schritte ohne gültige Einstufung gelten nach dem Wechsel als neu (höchstens Stufe 1).",
  anker: "Ein verschobener Schritt verliert seine Verknüpfung zur Aufgabe der alten Funktion.",
  nichts: "Nichts ausgewählt.",
  konflikt: "Inzwischen geändert — bitte neu lesen und noch einmal durchspielen.",
  zurueck: "Zurücksetzen",
  zurueckgesetzt: "Zurückgesetzt — der Stand davor gilt wieder.",
  versionen: "Übernommene Versionen",
  keine_modelle: "Abläufe nicht gelesen — die Wirkung lässt sich nicht durchspielen.",
  netz: "Im Netz durchgespielt (ein Anstoß je Signal, ab Montag):",
});

const GRUND_TEXT = Object.freeze({
  lohn: "Bleibt, wo es ist: Was zum Lohn geht, bleibt beim Lohn.",
  vier_augen: "Nicht hier: Vier-Augen-Ausnahme. Bitte von Hand in Stamm › Zuordnungen.",
  geaendert: "Der Schritt wurde inzwischen geändert.",
  ablauf_fehlt: "Der Ablauf fehlt oder ist archiviert.",
  ziel_fehlt: "Die Zielfunktion fehlt oder ist archiviert.",
  nicht_gefunden: "Die Aufgabe wurde nicht gefunden.",
  mehrdeutig: "Mehrere Aufgaben tragen diesen Titel.",
  beginnt_erst: "Die Aufgabe beginnt erst.",
  kein_traeger: "Für die Vertreter-Funktion ist heute niemand hauptverantwortlich.",
  mehrere_traeger: "Mehrere Personen sind hauptverantwortlich — bitte von Hand in Stamm › Zuordnungen.",
  selbst: "Dieselbe Person führt schon beide Funktionen.",
  andere_abteilung: "Die Funktion hat schon eine andere Abteilung.",
});
/** Le texte d'un élément que le serveur ne laisse pas passer (jamais « in Ordnung » pour un état inconnu). */
export function verteilungGrundText(e) {
  if (!e || typeof e !== "object") return VERTEILUNG_TEXT.nicht_gelesen;
  if (e.zustand === "schon") return "Schon übernommen.";
  if (e.zustand === "anwendbar") return "";
  return GRUND_TEXT[e.grund] || "Nicht anwendbar.";
}

const liste0 = (l) => (l && typeof l === "object" && l.liste && typeof l.liste === "object" ? l.liste : {});
const teil = (l, t) => (Array.isArray(liste0(l)[t]) ? liste0(l)[t].filter((e) => e && typeof e === "object" && typeof e.id === "string") : []);
/** Tous les éléments de la lecture, à plat (avec leur partie). */
export function verteilungElemente(lesung) {
  return VERTEILUNG_TEILE.flatMap((t) => teil(lesung, t).map((e) => ({ ...e, teil: t })));
}
/** Les identifiants que la Leitung peut cocher : ceux que le serveur dit « anwendbar », rien d'autre. */
export function verteilungAnwendbar(lesung) {
  return verteilungElemente(lesung).filter((e) => e.zustand === "anwendbar").map((e) => e.id);
}

// M40-V16 (04.12) porte visuelle, défaut (a) : jamais un id translittéré à l'écran. Le nom du Stamm (funktionen[].name), sinon le repli
// lisible commun du jumeau (lesbarerName, comme entlastung.js / qvLesen.js) ; l'Ablauf : le nom envoyé par le serveur (a.name), sinon celui
// des modèles déjà lus par le Cockpit, sinon lesbarerName.
const nameVon = (funktionen) => {
  const m = new Map();
  for (const f of Array.isArray(funktionen) ? funktionen : []) if (f && typeof f.id === "string" && typeof f.name === "string" && f.name.trim()) m.set(f.id, f.name.trim());
  return (id) => m.get(id) || (id ? lesbarerName(id) : "—");
};
const ablaufVon = (e, modelle) => {
  if (typeof e.ablauf_name === "string" && e.ablauf_name.trim()) return e.ablauf_name.trim();
  const m = (Array.isArray(modelle) ? modelle : []).find((x) => x && x.id === e.ablauf_id);
  return m && typeof m.name === "string" && m.name.trim() ? m.name.trim() : lesbarerName(e.ablauf_id);
};
// « sicherungsplan#2 » → « <nom de l'Ablauf> · Schritt 2 » (M40-V16 : jamais l'id brut à l'écran)
const schrittVon = (x, modelle) => {
  const m = /^([a-z0-9_]+)#(\d+)$/.exec(String(x || ""));
  return m ? `${ablaufVon({ ablauf_id: m[1] }, modelle)} · Schritt ${m[2]}` : String(x || "");
};
/** Le libellé d'un élément (ids et titres seulement : aucune personne). */
export function verteilungZeile(e, funktionen, modelle) {
  const n = nameVon(funktionen);
  if (!e || typeof e !== "object") return { kopf: "—", wirkung: "" };
  if (e.teil === "schritte") {
    return { kopf: `${ablaufVon(e, modelle)} · Schritt ${e.nr}: ${e.titel_alt}`,
      wirkung: `von ${n(e.von)} an ${n(e.nach)}` + (e.titel_neu && e.titel_neu !== e.titel_alt ? ` · neuer Titel: ${e.titel_neu}` : "") };
  }
  if (e.teil === "aufgaben") {
    return { kopf: `Aufgabe „${e.titel}“ (${n(e.funktion_id)})`,
      wirkung: e.aktion === "verschieben" ? `wechselt zu ${n(e.nach)} (ab heute)` : "entfällt ab heute (Doppelung)" + (e.pruefen ? " — bitte vorher prüfen" : "") };
  }
  if (e.teil === "vertretungen") {
    return { kopf: `Vertretung für ${n(e.funktion_id)}`,
      wirkung: `wer ${n(e.traeger_von)} hauptverantwortlich führt` + (e.ausnahme ? ` · Ausnahme ${schrittVon(e.ausnahme, modelle)}: nie dieselbe Person` : "") };
  }
  return { kopf: `Abteilung für ${n(e.funktion_id)}`, wirkung: `Abteilung ${DROLE_LABEL[e.rolle] || e.rolle}` };
}

const zahl = (x) => (Number.isFinite(x) ? x : 0);
function zaehlen(modelle) {
  const m = new Map(); let frist = 0;
  for (const a of modelle) {
    if (!a || a.archiviert === true || !Array.isArray(a.schritte)) continue;
    for (const s of a.schritte) {
      if (!s || typeof s.funktion_id !== "string") continue;
      m.set(s.funktion_id, (m.get(s.funktion_id) || 0) + 1);
      if (s.funktion_id === "einsatzleitung") frist += zahl(Number(s.frist_werktage));
    }
  }
  return { je: m, frist };
}

/**
 * LA SIMULATION, pure : le choix de la Leitung joué sur les modèles en mémoire. Rien n'est appelé, rien n'est écrit.
 * @param {{ lesung: object, auswahl: string[], modelle?: Array, funktionen?: Array }} p
 * @returns {{ anzahl, je, gelesen, el, funktionen, frei, neu, bleibt, satz, ergebnis }}
 */
export function verteilungSimulation({ lesung, auswahl, modelle, funktionen } = {}) {
  const n = nameVon(funktionen);
  const alle = verteilungElemente(lesung);
  const wahl = new Set(Array.isArray(auswahl) ? auswahl : []);
  const gewaehlt = alle.filter((e) => wahl.has(e.id) && e.zustand === "anwendbar");
  const je = Object.fromEntries(VERTEILUNG_TEILE.map((t) => [t, gewaehlt.filter((e) => e.teil === t).length]));
  const gelesen = Array.isArray(modelle) && modelle.length > 0;
  const vor = zaehlen(gelesen ? modelle : []);
  const zug = new Map(gewaehlt.filter((e) => e.teil === "schritte").map((e) => [`${e.ablauf_id}#${e.nr}`, e]));
  const nachModelle = (gelesen ? modelle : []).map((a) => (!a || !Array.isArray(a.schritte) ? a : { ...a,
    schritte: a.schritte.map((s) => { const z = s && zug.get(`${a.id}#${s.nr}`); return z && s.funktion_id === z.von ? { ...s, funktion_id: z.nach } : s; }) }));
  const nach = zaehlen(nachModelle);
  const ids = [...new Set([...vor.je.keys(), ...nach.je.keys()])];
  const fz = ids.map((id) => ({ id, name: n(id), vorher: vor.je.get(id) || 0, nachher: nach.je.get(id) || 0 }))
    .filter((f) => f.vorher !== f.nachher).sort((a, b) => (a.nachher - a.vorher) - (b.nachher - b.vorher) || a.id.localeCompare(b.id));
  const el = gelesen ? { vorher: vor.je.get("einsatzleitung") || 0, nachher: nach.je.get("einsatzleitung") || 0, frist_vorher: vor.frist, frist_nachher: nach.frist } : null;
  const frei = gewaehlt.filter((e) => e.teil === "schritte" && e.klasse === "frei").map((e) => e.id);
  const neu = gewaehlt.filter((e) => e.teil === "schritte" && e.klasse === "neu").map((e) => e.id);
  const bleibt = alle.filter((e) => e.zustand !== "anwendbar" && e.zustand !== "schon").map((e) => ({ id: e.id, grund: e.grund || null }));
  const lohn = bleibt.filter((b) => b.grund === "lohn").length;
  const satz = !gewaehlt.length ? VERTEILUNG_TEXT.nichts
    : (el ? `Einsatzleitung: ${el.vorher} → ${el.nachher} Schritte. ` : "")
      + `${je.schritte} Schritte wechseln den Träger, ${je.aufgaben} Aufgaben, ${je.vertretungen} Vertretungen, ${je.abteilungen} Abteilungen.`
      + ` Kein Lohn-Schritt wird berührt` + (lohn ? ` (${lohn} bleiben gesperrt).` : ".");
  const stand = lesung && typeof lesung.stand === "string" ? lesung.stand : null;
  let netz = null;
  if (gelesen && gewaehlt.length) { try { netz = verteilungNetzWirkung(modelle, nachModelle); } catch { netz = null; } }
  return { anzahl: gewaehlt.length, je, gelesen, el, funktionen: fz, frei, neu, bleibt, satz, netz,
    ergebnis: { art: "verteilung", stand, anzahl: gewaehlt.length, stichtag: (lesung && lesung.heute) || null,
      schritte: je.schritte, aufgaben: je.aufgaben, vertretungen: je.vertretungen, abteilungen: je.abteilungen,
      el_vorher: el ? el.vorher : null, el_nachher: el ? el.nachher : null,
      ...(netz ? { el_last: [netz.vorher.el_last, netz.nachher.el_last], el_ausfall_blockiert: [netz.vorher.el_ausfall_blockiert, netz.nachher.el_ausfall_blockiert],
        el_2wochen_wartend: [netz.vorher.el_2wochen_wartend, netz.nachher.el_2wochen_wartend] } : {}) } };
}
// Z1 · étape 8 (13.12.2026, clé zwilling:alt_rueckbau_1213) : « Verteilung übernehmen » double le catalogue (qui reçoit
//  quelles étapes, Vertretungen, Abteilungen). Quand le catalogue seul distribue, la carte se cache ; AUS : comme hier.
import { rueckbauAn } from "../zwillingRegler/etape8/schalter.js";
import { verteilungAn as katalogVerteilungAn } from "../zwillingRegler/stand.js";
export function katalogErsetzt() { try { return rueckbauAn() && katalogVerteilungAn(); } catch { return false; } }
