// ============================================================
//  V2 · LOT C · « Warum? » — LE MODÈLE (PUR : aucun React, aucune lecture, aucune écriture, aucune horloge).
//  Étude V2·1 §16 lot C (E1-175 à 179, 239, 296, 374, 377). Sur la tranche 17.2 (copie, données inventées, mêmes ids que
//  la Lage, le Wochenplan et le Dossier) et par les moteurs V2 déjà en prod :
//   · les relations datées du dossier (dossier/beziehung.js) : Posten → Engagement, Posten → Person (besetzt, sur la copie),
//     Posten → Person (kandidat : qui pourrait le tenir) ; le graphe (dossier/graph.js) parcouru dans les deux sens ;
//   · « Warum? » : la chaîne Bedarf → Einsatz → Schicht → Team und Reserve → Bedingungen → Ausführung → LN → Freigabe →
//     Bilanz → Rechnung → Zahlung (concept l. 317-332) ; ce qui n'est pas encore arrivé dit « noch nicht », jamais un chiffre ;
//   · les trois listes de conditions d'une Schicht : geprüft · offen · unbekannt (beziehung.js PRUEFUNGEN) ;
//   · « Was hängt davon ab? » : depuis une ressource, tous les Posten qui en dépendent (graph.js wasHaengtAb), avec les MÊMES
//     ids de Schicht pour chaque service (E1-239) ;
//   · « zur Quelle » : le module et le contexte (Tag, Baustelle, Schicht) de chaque condition ; jamais la paie ;
//   · le Machbarkeitsnachweis pour la Disposition (szenario/nachweis.js, sur gesamtPruefen) ;
//   · un profil sans droit : rien de privé (ni nom, ni motif), seulement « nicht freigegeben ».
// ============================================================
import { dossier172, eingabe, VERSTAERKUNG } from "../tranche172.js";
import { beziehung, knoten } from "../../dossier/beziehung.js";
import { graphBauen, wasHaengtAb } from "../../dossier/graph.js";
import { gesamtPruefen } from "../../szenario/gesamt.js";
import { machbarkeitsNachweis, fingerabdruck } from "../../szenario/nachweis.js";

export const NICHT_FREIGEGEBEN = "nicht freigegeben";
const TAG_ISO = { normal: "2026-12-14", tausch: "2026-12-14", sonntag: "2026-12-13", quelle: "2026-12-14" };
const QUELLE_MODUL = Object.freeze({
  Wochenplan: { modul: "plan", text: "Im Wochenplan öffnen" },
  Qualifikationen: { modul: "stamm", text: "In den Stammdaten öffnen" },
  Abwesenheiten: { modul: "abwesenheiten", text: "In den Abwesenheiten öffnen" },
  Fahrzeuge: { modul: "fzteam", text: "Bei den Fahrzeugen öffnen" },
  Betten: { modul: "unterkunft", text: "In der Unterkunft öffnen" },
});

/** Le monde de la copie, dans la forme de gesamtPruefen (engagements + personal). */
export function welt172({ szenario = "normal", mitY = false } = {}) {
  const e = eingabe(szenario);
  const ressourcen = mitY ? [...e.ressourcen, { typ: "person", verfuegbar: [], ...VERSTAERKUNG, eigenschaften: { sperren: [], nein: [], unsicher: [], ...VERSTAERKUNG.eigenschaften } }] : e.ressourcen;
  return {
    engagements: e.bedarfe.map((b) => ({ engagementId: b.engagementId, baustelle: b.baustelle, segment: { ...b.segment }, geschuetzt: !!b.geschuetzt, posten: b.posten.map((p) => ({ ...p })) })),
    personal: { ressourcen, zuteilungen: [], quellen: { ...e.quellen }, pflichtQuellen: [...e.pflichtQuellen] },
    quellen: { ...e.quellen },
  };
}

/** La version d'un état de la copie : l'empreinte de ce que le dossier utilise (nachweis.js fingerabdruck). */
export const version172 = (o = {}) => fingerabdruck(welt172(o)).gesamt;

const postenKnoten = (baustelle, funktion) => knoten("posten", `${baustelle}|${funktion}`);
const qualifiziert = (r, f) => !!(r && r.eigenschaften && r.eigenschaften.funktionen && r.eigenschaften.funktionen[f]);

/** Les relations datées du dossier (sur la copie). */
export function beziehungen172({ szenario = "normal", mitY = false } = {}) {
  const d = dossier172({ szenario, mitY });
  const e = eingabe(d.szenario);
  const ressourcen = mitY ? [...e.ressourcen, VERSTAERKUNG] : e.ressourcen;
  const out = [];
  for (const b of e.bedarfe) {
    const seg = { von: b.segment.von, bis: b.segment.bis };
    const posten = d.bedarf.find((x) => x.id === b.engagementId).posten;
    for (const p of posten) {
      const von = { art: "posten", id: `${b.engagementId}|${p.funktion}` };
      out.push(beziehung({ von, nach: { art: "engagement", id: b.engagementId }, typ: "gehoert_zu", segment: seg, quelle: "Wochenplan", pruefung: "geprueft" }));
      // besetzt sur la copie : la qualification est lue, la Zusage n'existe pas (personne n'a été demandé) → « offen »
      if (p.wer) out.push(beziehung({ von, nach: { art: "person", id: p.wer }, typ: "besetzt_durch", segment: seg, quelle: "Wochenplan", pruefung: "offen", merkmale: { kopie: true } }));
      for (const r of ressourcen) {
        if (r.id === p.wer || !qualifiziert(r, p.funktion)) continue;
        if (r.eigenschaften && Array.isArray(r.eigenschaften.baustellen) && !r.eigenschaften.baustellen.includes(b.engagementId)) continue;
        out.push(beziehung({ von, nach: { art: "person", id: r.id }, typ: "kandidat", bindung: "alternativ", gruppe: `${b.engagementId}|${p.funktion}`, segment: seg, quelle: "Qualifikationen", pruefung: e.quellen.Abwesenheiten === "gelesen" ? "geprueft" : "unbekannt" }));
      }
    }
  }
  return out;
}

const ziel = (quelle, kontext) => (QUELLE_MODUL[quelle] ? { quelle, ...QUELLE_MODUL[quelle], kontext } : null);

/** Les trois listes de conditions d'une Schicht : { geprueft, offen, unbekannt }, chaque condition { text, quelle, ziel }. */
export function bedingungen(d, baustelle, { darf = true } = {}) {
  const b = d.bedarf.find((x) => x.id === baustelle);
  const v = d.verdikte[baustelle];
  if (!b || !v) return { geprueft: [], offen: [], unbekannt: [] };
  const kontext = { tag: TAG_ISO[d.szenario] || TAG_ISO.normal, baustelle, schicht: v.id };
  const name = (w) => (darf ? w : NICHT_FREIGEGEBEN);
  const geprueft = [{ text: `Einsatz fest: Baustelle ${baustelle}, ${d.tag}`, quelle: "Wochenplan", ziel: ziel("Wochenplan", kontext) }];
  const offen = [], unbekannt = [];
  for (const p of b.posten) {
    if (!p.wer) offen.push({ text: `Posten ${p.funktion} unbesetzt`, quelle: "Wochenplan", ziel: ziel("Wochenplan", kontext) });
    else if (p.funktion === "R") geprueft.push({ text: `Posten R: ${name(p.wer)}`, quelle: "Wochenplan", ziel: ziel("Wochenplan", kontext) });
    else {
      geprueft.push({ text: `Qualifikation ${p.funktion}: ${name(p.wer)}`, quelle: "Qualifikationen", ziel: ziel("Qualifikationen", kontext) });
      offen.push({ text: `Zusage von ${name(p.wer)} fehlt (nur auf der Kopie eingeteilt)`, quelle: "Wochenplan", ziel: ziel("Wochenplan", kontext) });
    }
  }
  for (const [q, s] of Object.entries(v.quellen)) {
    if (s === "gelesen") { if (q !== "Wochenplan") geprueft.push({ text: `${q}: gelesen`, quelle: q, ziel: ziel(q, kontext) }); }
    else unbekannt.push({ text: `${q}: nicht gelesen — Josan kann darüber nichts sagen`, quelle: q, ziel: ziel(q, kontext) });
  }
  return { geprueft, offen, unbekannt };
}

/** « Warum? » : la chaîne d'une Schicht, du besoin au paiement ; chaque maillon { schritt, titel, zustand, text, quelle }.
 *  zustand : geprueft | offen | unbekannt | noch_nicht (le maillon n'est pas encore arrivé : jamais un chiffre). */
export function warumKette(d, baustelle, { darf = true, nachweis = null } = {}) {
  const b = d.bedarf.find((x) => x.id === baustelle);
  const v = d.verdikte[baustelle];
  if (!b || !v) return [];
  const bed = bedingungen(d, baustelle, { darf });
  const zeile = nachweis && nachweis.zeilen ? nachweis.zeilen.find((z) => z.baustelle === baustelle) : null;
  const reserve = zeile ? Object.entries(zeile.reserve).map(([f, n]) => `${f}: ${n}`).join(" · ") : null;
  const posten = b.posten.map((p) => `${p.funktion} · ${p.wer ? (darf ? p.wer : NICHT_FREIGEGEBEN) : "offen"}`).join(" · ");
  const NOCH = "Noch nicht: der Einsatz hat auf der Kopie nicht stattgefunden.";
  return [
    { schritt: "bedarf", titel: "Bedarf", zustand: "geprueft", text: `${b.team}, fest (geschützt)`, quelle: "Wochenplan" },
    { schritt: "einsatz", titel: "Einsatz", zustand: "geprueft", text: `Baustelle ${baustelle} · ${d.tag}`, quelle: "Wochenplan" },
    { schritt: "schicht", titel: "Schicht und Posten", zustand: "offen", text: posten, quelle: "Wochenplan" },
    { schritt: "team", titel: "Team und Reserve", zustand: reserve == null ? "unbekannt" : Object.values(zeile.reserve).some((n) => n === 0) ? "offen" : "geprueft", text: reserve == null ? "Reserve nicht gemessen" : `Reserve nach Einteilung · ${reserve}`, quelle: "Qualifikationen" },
    { schritt: "bedingungen", titel: "Bedingungen", zustand: bed.offen.length ? "offen" : bed.unbekannt.length ? "unbekannt" : "geprueft",
      text: `${bed.geprueft.length} geprüft · ${bed.offen.length} offen · ${bed.unbekannt.length} unbekannt`, quelle: null },
    ...[["ausfuehrung", "Ausführung"], ["ln", "Leistungsnachweis"], ["freigabe", "Freigabe"], ["bilanz", "Bilanz"], ["rechnung", "Rechnung"], ["zahlung", "Zahlungseingang"]]
      .map(([schritt, titel]) => ({ schritt, titel, zustand: "noch_nicht", text: NOCH, quelle: null })),
  ];
}

/** « Was hängt davon ab? » : les Posten qui dépendent d'une ressource (besetzt ou kandidat), avec l'id de leur Schicht. */
export function haengtAb(d, ressourceId, { szenario = d.szenario, mitY = false, darf = true } = {}) {
  const g = graphBauen(beziehungen172({ szenario, mitY }));
  const r = wasHaengtAb(g, knoten("person", ressourceId));
  const posten = r.betroffen.map((k) => {
    const [baustelle, funktion] = k.slice("posten:".length).split("|");
    const v = d.verdikte[baustelle];
    const typen = new Set(r.pfade[k].flat().map((id) => g.kanten.get(id).typ));
    return { knoten: k, baustelle, funktion, schicht: v ? v.id : null, kurz: v ? v.kurz : null, wie: typen.has("besetzt_durch") ? "eingeteilt (Kopie)" : "könnte einspringen" };
  }).sort((a, b) => (a.baustelle < b.baustelle ? -1 : a.baustelle > b.baustelle ? 1 : a.funktion < b.funktion ? -1 : 1));
  return { ressource: darf ? ressourceId : NICHT_FREIGEGEBEN, posten };
}

/** Les ressources dont on peut demander « Was hängt davon ab? » (celles que la copie connaît). */
export function ressourcen172({ mitY = false } = {}) {
  return [...eingabe("normal").ressourcen.map((r) => r.id), ...(mitY ? ["Y"] : [])];
}

// minute epoch → « Mo 14.12., 22:00 » à Berlin (même texte en UTC et à Berlin)
const BERLIN = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", weekday: "short", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
export const berlinZeit = (minute) => BERLIN.format(new Date(minute * 60000)).replace(/\.,? /, " ").replace(", ", " ");

/** Le Machbarkeitsnachweis de la copie (pour la Disposition) : une ligne par Einsatz, sans nom pour un profil sans droit. */
export function nachweis172({ szenario = "normal", mitY = false, darf = true } = {}) {
  const w = welt172({ szenario, mitY });
  const n = machbarkeitsNachweis(w, gesamtPruefen(w));
  const zeilen = n.zeilen.map((z) => ({
    engagementId: z.engagementId, baustelle: z.baustelle, zustand: z.zustand, gewissheit: z.gewissheit, warum: z.warum,
    mitWem: z.mitWem.map((p) => `${p.rolle} · ${darf ? p.ressourceId : NICHT_FREIGEGEBEN}`),
    reserve: z.reserve, stunden: z.stunden,
    ersteRisikoFrist: z.ersteRisikoFrist == null ? null : berlinZeit(z.ersteRisikoFrist),
    konflikt: z.konflikt ? { verschiedeneRessourcen: z.konflikt.verschiedeneRessourcen, alternative: z.konflikt.alternative.text, loest: z.konflikt.alternative.loest } : null,
  }));
  return { ...n, zeilen };
}
