// ============================================================
//  V2 · MODELL · ebenen.js (compte 2, fenêtre C2-MODELL, 19.12.2026) — LES NIVEAUX DU MODÈLE (concept 5.1).
//  Les quatorze objets du tableau 5.1, dans l'ordre du concept : identité et faits à conserver, relation qui fait varier
//  la décision, et le moteur V2 qui en tient la règle. `ebenePruefen` dit, pour UN objet lu, ce qui est prouvé, ouvert ou
//  inconnu — jamais inventé : un champ d'identité absent = « nicht gelesen » (unbekannt), un fait absent = « offen ».
//  Règles propres du tableau, posées ici parce qu'aucun moteur ne les portait :
//   · Personne : le motif d'absence reste dans son module (seulement « abwesend ») ; aucune ville d'un Mitarbeiter ;
//   · Projet/lot : un lot ambigu (plusieurs rattachements possibles) reste « zu klären » ;
//   · Document : l'expiration rend une vacation future conditionnelle AVANT le jour de l'expiration (`dokumentBedingt`) ;
//   · Véhicule : un véhicule n'assure pas deux trajets incompatibles (`fahrzeugDoppelt`).
//  PUR : importe seulement le kern. Clé : concept:v2_modell_ebenen_1219 (modell/schalterEbenen.js), livrée AUS ;
//  aucun hôte ne l'appelle clé AUS → app identique à l'octet.
// ============================================================
import { istSegment, ueberlappt, berlinMinuten, istIsoTag } from "../kern/zeit.js";

const txt = (v) => (v == null ? "" : String(v)).trim();
const da = (v) => !(v == null || (typeof v === "string" && !v.trim()) || (Array.isArray(v) && !v.length));

/** Les 14 niveaux (concept 5.1), dans l'ordre du tableau. `modul` : le fichier V2 qui tient la règle de décision. */
export const EBENEN = Object.freeze([
  { art: "unternehmen", titel: "Unternehmen", identitaet: ["id"], fakten: ["umfang", "ziele", "kalender", "regeln"],
    beziehung: "Bündelt die Einsätze und die geteilten Ressourcen.", modul: "ziel/mandat.js" },
  { art: "projekt", titel: "Projekt, Los und LV-Position", identitaet: ["id"], fakten: ["menge", "einheit", "gueltigkeit", "version"],
    beziehung: "Bestimmt Zuordnung und erlaubte Menge. Ein mehrdeutiges Los bleibt zu klären.", modul: "modell/lv.js" },
  { art: "baustelle", titel: "Baustelle", identitaet: ["id"], fakten: ["ort", "zugang"],
    beziehung: "Legt den Bedarf vor Ort und die Fahrbarkeit fest.", modul: "modell/auftrag.js" },
  { art: "einsatz", titel: "Einsatz", identitaet: ["id", "quelle"], fakten: ["prioritaet", "zeitraum", "menge", "handelsstand"],
    beziehung: "Trennt Bestehendes (zu schützen) von zusätzlicher Arbeit (zu prüfen).", modul: "modell/auftrag.js" },
  { art: "schicht", titel: "Schicht und Posten", identitaet: ["id", "beginn", "ende"], fakten: ["rolle", "anzahl", "pause", "bedarfVersion"],
    beziehung: "Bestimmt Gleichzeitigkeit, unverzichtbare Funktionen, teilbar oder nicht.", modul: "l0/regeln.js" },
  { art: "person", titel: "Person", identitaet: ["id"], fakten: ["qualifikationen", "verfuegbar", "bestaetigungen"],
    beziehung: "Begrenzt die Zuteilung. Der Abwesenheitsgrund bleibt im zuständigen Modul.", modul: "personal/motor.js" },
  { art: "buero", titel: "Bürofunktion", identitaet: ["profil"], fakten: ["inhaber", "vertretung", "rechte", "kapazitaet"],
    beziehung: "Bestimmt, wer eine Ausnahme vor ihrer Frist wirklich bearbeiten kann.", modul: "ressourcen/buero.js" },
  { art: "fahrzeug", titel: "Fahrzeug und Fahrt", identitaet: ["id"], fakten: ["verfuegbar", "plaetze", "fahrer", "abfahrt", "ankunft"],
    beziehung: "Ein Fahrzeug fährt nie zwei unvereinbare Fahrten. Mitfahrer teilen seine Abhängigkeit.", modul: "ressourcen/fahrzeug.js" },
  { art: "unterkunft", titel: "Unterkunft", identitaet: ["id"], fakten: ["betten", "belegung", "buchung", "status"],
    beziehung: "Jede nötige Nacht braucht einen Nachweis möglicher Belegung.", modul: "ressourcen/betten.js" },
  { art: "material", titel: "Material", identitaet: ["artikel"], fakten: ["menge", "ort", "zustand", "reservierung", "rueckgabe"],
    beziehung: "Zurückgegebenes Gerät kann vor Wiedereinsatz Prüfung oder Transport brauchen.", modul: "ressourcen/material.js" },
  { art: "dokument", titel: "Dokument oder Pflicht", identitaet: ["typ", "objekt"], fakten: ["aussteller", "gueltigBis", "pruefung", "nachweis"],
    beziehung: "Der Ablauf macht eine künftige Schicht schon vor dem Ablauftag bedingt.", modul: "modell/ebenen.js" },
  { art: "ausfuehrung", titel: "Ausführung und LN", identitaet: ["id"], fakten: ["messungen", "dokumentVersion", "unterschriften", "freigabe"],
    beziehung: "Verfolgt den Weg von der geplanten Leistung zu Nachweis und Freigabe.", modul: "ausfuehrung/index.js" },
  { art: "beleg", titel: "Wirtschaftlicher Beleg", identitaet: ["referenz"], fakten: ["zeitraum", "betragErlaubt", "status", "zuordnung"],
    beziehung: "Trennt geleistete Menge, Rechnung und tatsächlich erhaltene Zahlung.", modul: "gedaechtnis/kette.js" },
  { art: "entscheidung", titel: "Ereignis, Szenario und Entscheidung", identitaet: ["id", "ursprung", "zeit"], fakten: ["objekte", "varianten", "freigaben", "ergebnisse"],
    beziehung: "Erklärt, warum das Unternehmen von einem Zustand in den nächsten kam.", modul: "dossier/entscheidung.js" },
]);
export const EBENE = Object.freeze(Object.fromEntries(EBENEN.map((e) => [e.art, e])));

/** Champs jamais conservés dans le modèle (règles du Chef) : motif d'absence, ville d'un Mitarbeiter. */
const VERBOTEN = Object.freeze({ person: ["abwesenheitGrund", "grund", "ort", "stadt", "wohnort", "adresse"] });

/**
 * Un objet d'un niveau : ce qui est prouvé, ouvert, inconnu.
 * @returns { art, titel, zustand: "geprueft"|"offen"|"unbekannt", nichtGelesen: [champ], offen: [champ], hinweise: [text], objekt }
 *          `objekt` : la copie conservée (champs interdits retirés ; une absence ne dit que « abwesend »).
 */
export function ebenePruefen(art, obj) {
  const e = EBENE[art];
  if (!e) return { art, titel: "", zustand: "unbekannt", nichtGelesen: [], offen: [], hinweise: ["Ebene unbekannt"], objekt: null };
  const o = obj && typeof obj === "object" ? obj : {};
  const objekt = {};
  // C2-RELECTURE : une Personne ne garde QUE ses champs connus (liste blanche) — un motif sous un autre nom ne sort jamais
  const erlaubt = art === "person" ? new Set([...e.identitaet, ...e.fakten, "name", "anzeige"]) : null;
  for (const [k, v] of Object.entries(o)) if (!(VERBOTEN[art] || []).includes(k) && (!erlaubt || erlaubt.has(k))) objekt[k] = v;
  const hinweise = [];
  if (art === "person" && (o.abwesend || da(o.abwesenheitGrund) || da(o.grund) || da(o.abwesenheit))) { objekt.abwesend = true; hinweise.push("abwesend"); }
  const nichtGelesen = e.identitaet.filter((f) => !da(o[f]));
  const offen = e.fakten.filter((f) => !da(o[f]));
  if (art === "projekt" && Array.isArray(o.losKandidaten) && o.losKandidaten.length > 1) {
    offen.push("los"); hinweise.push(`Los mehrdeutig (${o.losKandidaten.length} Möglichkeiten) – zu klären`);
  }
  const zustand = nichtGelesen.length ? "unbekannt" : offen.length ? "offen" : "geprueft";
  return { art, titel: e.titel, zustand, nichtGelesen, offen, hinweise, objekt };
}

/** Plusieurs objets : un résumé par niveau, dans l'ordre du concept. Un niveau sans objet lu : « nicht gelesen ». */
export function modellStand(objekte = []) {
  const liste = Array.isArray(objekte) ? objekte : [];
  return EBENEN.map((e) => {
    const r = liste.filter((x) => x && x.art === e.art).map((x) => ebenePruefen(e.art, x));
    const z = (s) => r.filter((x) => x.zustand === s).length;
    return { art: e.art, titel: e.titel, gelesen: r.length, geprueft: z("geprueft"), offen: z("offen"), unbekannt: z("unbekannt"),
      text: r.length ? `${e.titel}: ${z("geprueft")} geprüft · ${z("offen")} offen · ${z("unbekannt")} unbekannt` : `${e.titel}: nicht gelesen` };
  });
}

/**
 * Document ou obligation (5.1) : la vacation est conditionnelle dès qu'un document requis expire avant sa FIN — et cela se
 * sait avant le jour de l'expiration. `gueltigBis` : jour ISO, valable jusqu'à 24:00 Berlin de ce jour.
 * @returns { stand: "gueltig"|"bedingt"|"unbekannt", abJetzt: bool, text }
 */
export function dokumentBedingt(dokument, schicht, jetzt = null) {
  const bis = txt(dokument && dokument.gueltigBis);
  if (!istIsoTag(bis) || !istSegment(schicht)) return { stand: "unbekannt", abJetzt: false, text: "Gültigkeit nicht gelesen" };
  const ende = berlinMinuten(bis, "24:00");   // C2-RELECTURE : 24:00 Berlin réel (jours de 23 ou 25 Std. au changement d'heure)
  if (schicht.bis <= ende) return { stand: "gueltig", abJetzt: false, text: `gültig bis ${bis}` };
  const abJetzt = Number.isInteger(jetzt) ? jetzt < ende : false;
  return { stand: "bedingt", abJetzt, text: `bedingt: Dokument läuft am ${bis} ab, vor Schichtende` };
}

/** Véhicule (5.1) : les paires de trajets incompatibles du même véhicule (intervalles qui se recouvrent). */
export function fahrzeugDoppelt(fahrten = []) {
  const F = (Array.isArray(fahrten) ? fahrten : []).filter((f) => f && txt(f.id) && txt(f.fahrzeug) && istSegment(f.segment))
    .sort((a, b) => (a.id < b.id ? -1 : 1));
  const paare = [];
  for (let i = 0; i < F.length; i += 1) for (let j = i + 1; j < F.length; j += 1) {
    if (F[i].fahrzeug === F[j].fahrzeug && ueberlappt(F[i].segment, F[j].segment)) paare.push([F[i].id, F[j].id]);
  }
  const mitfahrer = (id) => F.filter((f) => f.fahrzeug === id).flatMap((f) => (f.mitfahrer || []).map(txt)).filter(Boolean);
  return { paare, konflikt: paare.length > 0, abhaengig: Object.fromEntries([...new Set(F.map((f) => f.fahrzeug))].map((v) => [v, [...new Set(mitfahrer(v))].sort()])) };
}
