// ============================================================
//  PLANSPIEL · PLAN 1222 · profile/regelkreis.js — LA BOUCLE DESSINÉE de chacun des 15 profils (concept V1 ch. 2, 11 et 13) :
//  Soll → Abweichung → Maßnahme → Ist → nouvelle mesure ; la Störung entre de côté ; les Bedingungen = ce que les autres doivent livrer.
//  PUR. Aucun écart, aucune heure n'est calculé ici : `kreis` (kreise.js) et l'état commun de STUNDE. La file des cas (`faelle`) est celle du
//  profil lui-même : elle ne dit que le nombre et l'objet d'un cas, jamais une heure. Pas lue → « nicht gelesen », jamais « kein Fall ».
//  Une seule étape porte la couleur : celle où la boucle est arrêtée (`haengt`).
// ============================================================
import { regelVon } from "../../../../../lib/entscheidungen.js";
import { wahreOption } from "../../../../../lib/kohaerenz1216.js";
import { OPTION_ZEILE, zielHebel } from "../../../../zwillingRegler/q1Konzept/aktoren.js";
import { PROFIL_REGELKREISE } from "../../../../zwillingRegler/etape4/profilRegelkreis.js";
import { kopfVon, objektName } from "./schirme.js";
import { NICHT_GELESEN, GLIEDER, BEDINGUNGEN, nameVon, istZahl, stdText, zahlText, liste, txt, datumText } from "./daten.js";

const f = Object.freeze;
const S = (text, ...regeln) => f({ text, regeln: f(regeln) });
/** Ce qui frappe chaque boucle de l'extérieur (ch. 13), et les règles de l'app qui le voient. Sans règle : l'app ne le compte pas, c'est dit. */
export const STOERUNGEN = f({
  chefin: [S("Arbeitsunfall"), S("Neuer Auftrag"), S("Ein Projekt braucht mehr Stunden als bestellt", "lv_alarm", "stunden_ohne_lv"), S("Eine Schicht hat ein Problem", "schicht_problem", "problem_gemeldet", "ausfall")],
  teamleiter: [S("Eine Aufgabe ist blockiert", "aufgabe_blockiert"), S("Eine Frist ist vorbei", "aufgabe_ueberfaellig", "kette_schritt_wartet"), S("Jemand fällt aus", "abwesenheit_offen")],
  master: [S("Ein Dokument passt nicht zur Akte", "dokument_auffaelligkeit"), S("Jemand hat eine Aufgabe, aber kein Recht dafür", "traeger_ohne_recht"), S("Ein Fehler kommt immer wieder")],
  einsatzleiter: [S("Jemand fällt aus", "ausfall", "abwesenheit_offen"), S("Eine Schicht hat ein Problem", "schicht_problem", "problem_gemeldet"), S("Ein Nachweis läuft ab", "nachweis_laeuft_ab", "pflicht_vor_einsatz"), S("Die Sperrpause ändert sich")],
  lohn: [S("Die Stunden stimmen nicht mit dem Plan überein", "lohn_ist_abweichung"), S("Eine Abwesenheit ist nicht geklärt", "abwesenheit_offen"), S("Der Monat lässt sich nicht schließen", "monat_nicht_abschliessbar")],
  verwaltung: [S("Ein Nachweis läuft ab", "nachweis_laeuft_ab", "pflicht_vor_einsatz"), S("Eine neue Person fängt an"), S("Ein Dokument passt nicht zur Akte", "dokument_auffaelligkeit")],
  lnb: [S("Der Kunde lehnt ab oder will eine Korrektur", "ln_abgelehnt", "ln_korrektur_angefordert"), S("Eine Unterschrift fehlt", "ln_unterschrift_fehlt"), S("Der Plan ändert sich nach der Schicht"), S("Jemand fällt aus: der LN der Woche ändert sich")],
  projektmanager: [S("Neuer Auftrag"), S("Mehr Stunden als bestellt", "lv_alarm", "stunden_ohne_lv"), S("Eine Baustelle endet")],
  kraftstoff: [S("Eine Anfrage kommt vom Büro nicht zurück", "kraftstoff_offen"), S("Ein Beleg fehlt", "beleg_fehlt")],
  fuhrpark: [S("Ein TÜV läuft ab", "fahrzeug_tuev_laeuft_ab"), S("Ein Führerschein läuft ab", "fuehrerschein_laeuft_ab"), S("Der Plan braucht ein Fahrzeug mehr", "fahrzeug_bedarf"), S("Panne am Fahrzeug", "panne"), S("Schaden oder Arbeitsunfall")],
  material: [S("Der Bestand geht aus", "bestand_niedrig"), S("Eine Rückgabe kommt nicht", "material_rueckgabe_ueberfaellig"), S("Neuer Auftrag oder Baustellenende")],
  unterkunft: [S("Der Plan ändert sich: wer schläft wo?", "unterkunft_fehlt"), S("Jemand fällt aus: ein Bett wird frei"), S("Eine Baustelle endet: Buchungen laufen weiter")],
  fahrgemeinschaft: [S("Der Plan ändert sich", "fahrt_nach_planaenderung"), S("Der Fahrer fällt aus"), S("Ein Fahrzeug fällt aus")],
  qm: [S("Eine Kontrolle findet einen Fehler", "nk_bewertung_offen"), S("Eine Maßnahme kommt zu spät", "nk_frist_ueberschritten"), S("Jemand arbeitet ohne Einweisung", "einweisung_fehlt"), S("Arbeitsunfall")],
  statistiker: [S("Ein Projekt braucht mehr Stunden als bestellt", "lv_alarm", "stunden_ohne_lv"), S("Eine Rechnung fehlt oder ist überfällig", "rechnung_fehlt", "rechnung_ueberfaellig")],
});
/** Ce que chaque boucle attend des autres : Glied « gN » ou Bedingung « bed.<key> » ; « profile » : les boucles qui dévient (Leitung). */
export const BRAUCHT = f({
  chefin: ["profile"], teamleiter: ["bed.system", "g2"], master: [],
  einsatzleiter: ["g1", "bed.person_regel", "bed.einweisung", "bed.fahrzeug", "bed.fahrt", "bed.unterkunft", "bed.material"],
  lohn: ["g4", "g5"], verwaltung: ["bed.system"], lnb: ["g4", "bed.system"], projektmanager: ["g5", "g6"],
  kraftstoff: ["bed.fahrzeug"], fuhrpark: ["g2", "bed.person_regel"], material: ["g2"], unterkunft: ["g2"], fahrgemeinschaft: ["g2", "bed.fahrzeug"],
  qm: ["bed.person_regel", "g4"], statistiker: ["g5", "g6"],
});
export const MAX_BRAUCHT = 4;

const zaehl = (n, eins, viele) => `${zahlText(n)} ${n === 1 ? eins : viele}`;
/** Une durée longue se dit en jours. */
const dauerText = (h) => (h >= 48 ? `${zahlText(Math.round(h / 24))} Tage` : stdText(h));
const faelleText = (n) => zaehl(n, "Fall", "Fälle");
const anzahlVon = (x) => (istZahl(x.anzahl) && x.anzahl > 0 ? x.anzahl : 1);
/** Les événements du serveur qui ne sont pas une règle du Kompass, en mots ; jamais la raison d'une absence. */
const EREIGNIS = f({ ausfall: "Schicht ohne Besetzung", panne: "Panne am Fahrzeug" });
const benannt = (regel) => !!EREIGNIS[regel] || !!txt((regelVon(regel) || {}).text);
export const regelText = (regel) => EREIGNIS[regel] || txt((regelVon(regel) || {}).text) || "Offener Fall";

function stoerungenVon(profil, faelle, schirm, stand) {
  return (STOERUNGEN[profil] || []).map((s) => {
    if (!s.regeln.length) return { text: s.text, anzahl: null, zustand: "neutral", stand: "ohne_messung" };
    if (!faelle) return { text: s.text, anzahl: null, zustand: "ungelesen", stand: "nicht_gelesen" };
    const treffer = faelle.filter((x) => s.regeln.includes(x.regel));
    if (!treffer.some((x) => !x.nichtGemessen) && treffer.length) return { text: s.text, anzahl: null, zustand: "ungelesen", stand: "nicht_gelesen" };
    const n = treffer.filter((x) => !x.nichtGemessen).reduce((a, x) => a + anzahlVon(x), 0);
    // une perturbation vue par plusieurs règles : laquelle compte combien (60 = 56 + 4), comme les Maßnahmen dessous
    const je = s.regeln.map((r) => ({ regel: r, n: treffer.filter((x) => x.regel === r && !x.nichtGemessen).reduce((a, x) => a + anzahlVon(x), 0) })).filter((x) => x.n > 0);
    return { text: s.text, teile: je.length > 1 ? je.map((x) => `${regelText(x.regel)}: ${zahlText(x.n)}`).join(" · ") : null, anzahl: n, zustand: n ? "spaet" : "neutral", stand: n ? "trifft" : schirm && s.regeln.every((r) => schirm.belegt(r, stand)) ? "ruhig" : "still" };
  }).sort((a, b) => (b.anzahl || 0) - (a.anzahl || 0));
}
function brauchtVon(profil, stand, kreise) {
  const eins = (id) => {
    const bed = /^bed\.(.+)$/.exec(id), nr = /^g(\d)$/.exec(id), def = bed ? BEDINGUNGEN.find((x) => x.key === bed[1]) : GLIEDER.find((x) => x.nr === +nr[1]);
    const x = liste(stand && (bed ? stand.bedingungen : stand.glieder)).find((y) => (bed ? y.key === def.key : y.nr === def.nr)), m = x && x.messung;
    const da = !!m && !m.nichtGelesen && istZahl(m.ist), h = da && m.einheit && m.einheit !== "h" ? m.abstand : da ? m.abstandStunden : null;
    const basis = { id, label: def.label, profil: def.profile[0], name: nameVon(def.profile[0]) };
    if (da && !istZahl(h) && m.soll == null) return { ...basis, zustand: "ok", text: `${stdText(m.ist)}, ohne Soll` };
    if (!istZahl(h)) return { ...basis, zustand: "ungelesen", text: NICHT_GELESEN };
    if (h <= 0) return bed ? { ...basis, zustand: "neutral", text: "kein Fall gesehen" } : { ...basis, zustand: "ok", text: "geliefert" };   // une condition n'est vue que par les cas de cette liste
    const wert = m.einheit && m.einheit !== "h" ? faelleText(h) : stdText(h);
    return { ...basis, zustand: x.engpass ? "blockiert" : "spaet", text: bed ? `${wert} blockiert` : `${wert} fehlen` };
  };
  const ids = BRAUCHT[profil] || [];
  if (ids[0] !== "profile") return ids.map(eins);
  // la Geschäftsführung tient par les autres boucles : celles qui dévient, les plus lourdes d'abord ; les non lues en un seul compte
  const l = liste(kreise && kreise.kreise).filter((x) => x.profil !== profil);
  const ab = l.filter((x) => x.zustand === "orange" || x.zustand === "rot").sort((a, b) => (b.verlust || 0) - (a.verlust || 0));
  const rest = [...ab.slice(0, MAX_BRAUCHT).map((x) => ({ id: `prof.${x.profil}`, label: x.name, profil: x.profil, name: x.name, zustand: x.zustand === "rot" ? "blockiert" : "spaet", text: x.verlust > 0 ? x.verlustText : istZahl(x.abstand) && x.abstand > 0 ? x.abstandText : x.zieleText || x.zustandText }))];
  if (ab.length > MAX_BRAUCHT) rest.push({ id: "weitere", label: `${ab.length - MAX_BRAUCHT} weitere Regelkreise`, profil: null, name: null, zustand: "spaet", text: "weichen ab" });
  return [...rest, ...l.filter((x) => x.zustand === "nicht_gelesen").map((x) => ({ id: `prof.${x.profil}`, label: x.name, profil: x.profil, name: x.name, zustand: "ungelesen", text: NICHT_GELESEN }))];
}

/** Les règles que la main (hand/) règle d'ici : sur la personne (Bett, Fahrzeug, Fahrt, Material), sur la Baustelle (LN), sinon sur la Schicht. */
const AN_PERSON = f({ unterkunft_fehlt: "Unterkunft geben", fahrzeug_bedarf: "Fahrzeug geben", fahrt_nach_planaenderung: "Mitfahrt festlegen", material_nicht_bereit: "Material ausgeben" });
const AN_SCHICHT = f({ ausfall: "Ersatz einsetzen", schicht_problem: "Ersatz einsetzen", ma_nicht_planbar: "Ersatz einsetzen", abwesenheit_offen: "Ersatz einsetzen", pflicht_vor_einsatz: "Ersatz einsetzen", nachweis_laeuft_ab: "Ersatz einsetzen", einweisung_fehlt: "Ersatz einsetzen", schicht_unbestaetigt: "Schicht bestätigen" });
/**
 * L'objet que la main reçoit pour un cas, et le geste qu'elle fera : { objekt, geste } ; geste null = d'ici on ne peut que donner une tâche.
 * `zelle(cas)` → la case du plan lu, seulement si le cas en désigne une seule ; `person(nom)` → { id, name } de la Stammdatei, seulement si le nom y est une seule fois.
 */
export function objektVon(fall, { zelle = () => null, person = () => null } = {}) {
  const z = zelle(fall), name = [regelText(fall.regel), fall.baustelle].map(txt).filter(Boolean).join(", ");
  if (AN_PERSON[fall.regel]) { const p = person(txt(fall.person) || (z && z.name)); if (p) return { objekt: { typ: "person", id: p.id, name: p.name, baustelle: txt(fall.baustelle) || undefined }, geste: AN_PERSON[fall.regel] }; }
  if (z && fall.regel === "ln_fehlt") return { objekt: { typ: "baustelle", id: String(z.id), name: txt(fall.baustelle) || name, weekTag: z.weekTag, block: z.block }, geste: "LN anfordern" };
  if (z && z.name && AN_SCHICHT[fall.regel]) return { objekt: { typ: "schicht", id: String(z.id), person: z.name, weekTag: z.weekTag, block: z.block, tag: z.tag, pi: z.pi, status: z.bestaetigt ? "bestaetigt" : undefined }, geste: AN_SCHICHT[fall.regel] };
  return { objekt: { typ: "signal", id: String(fall.id || fall.regel), name }, geste: null };
}
/** Le geste en un mot, pour les règles que la table de l'app (OPTION_ZEILE) ne nomme pas. */
const GESTE = f({
  ausfall: "Ersatz suchen", panne: "Ersatzfahrzeug stellen",
  pflicht_vor_einsatz: "Fehlende Pflicht nachholen",
  problem_gemeldet: "Problem ansehen", tausch_offen: "Schichttausch entscheiden", stunden_ohne_lv: "Stunden einer Position zuordnen", kette_schritt_wartet: "Nächsten Schritt erledigen",
  dokument_auffaelligkeit: "Dokument und Akte abgleichen", traeger_ohne_recht: "Recht geben oder neu zuweisen", lohn_ist_abweichung: "Stunden prüfen und freigeben", monat_nicht_abschliessbar: "Offene Punkte des Monats klären",
  lohn_abrechnung_ungesehen: "Abrechnung ansehen", bericht_kritisch: "Bericht ansehen", bg_anzeige_frist: "Unfall der BG melden", ln_freigabe_ohne_empfaenger: "Empfänger eintragen", ln_unterschrift_fehlt: "Unterschrift holen",
  ln_scan_ohne_zuordnung: "Scan der Schicht zuordnen", ln_zuordnung_abweichung: "Zuordnung prüfen", ln_ruecklauf_zu_pruefen: "Rücklauf prüfen", ln_korrektur_angefordert: "Korrektur machen und neu senden", beleg_fehlt: "Beleg anfordern",
  fahrzeug_tuev_laeuft_ab: "TÜV-Termin vereinbaren", fuehrerschein_laeuft_ab: "Führerschein erneuern lassen", fahrzeug_bedarf: "Fahrzeug zuordnen", bestand_niedrig: "Material nachbestellen", material_rueckgabe_ueberfaellig: "Rückgabe holen",
  nk_bewertung_offen: "Fehler bewerten", nk_frist_ueberschritten: "Maßnahme abschließen", nk_wirksamkeit_offen: "Wirkung prüfen", kontrolle_offen: "Kontrolle vervollständigen", rechnung_fehlt: "Rechnung stellen", rechnung_ueberfaellig: "Zahlung nachfassen",
});
/** Le geste proposé pour une règle : celui de l'app pour cette règle, sinon GESTE ; la ligne du catalogue seulement si l'objectif n'a qu'un levier. */
export function gesteVon(profil, regel, { definition = null, hebel = [] } = {}) {
  const o = Object.keys(OPTION_ZEILE[regel] || {})[0];
  if (o) return { text: GESTE[regel] || wahreOption(o), zeile: OPTION_ZEILE[regel][o] };
  const z = liste(definition && definition.ziele).find((x) => Array.isArray(x.regeln) && x.regeln.includes(regel));
  const h = z ? zielHebel(profil, z.id, { profilHebel: hebel, regeln: [] }) : [];
  return { text: GESTE[regel] || (h.length === 1 ? h[0].text : "Fall klären"), zeile: h.length === 1 ? h[0].katalog : null };
}
/** Un cas qui compte plusieurs objets (« 2 Schichten nicht bestätigt ») → un cas par objet nommé ; sinon tel quel. */
export function einzeln(fall) {
  // la file du serveur garde les objets en un mot (la Baustelle) ; celle de la fenêtre, en entier
  const o = fall.sid || !Array.isArray(fall.objekte) ? [] : fall.objekte.map((x) => (typeof x === "string" ? { baustelle: x } : x)).filter((x) => x && (x.sid || x.baustelle || x.name || x.person));
  if (o.length < anzahlVon(fall) && o.length < 2) return [o.length && !fall.baustelle ? { ...fall, baustelle: o[0].baustelle || o[0].name || null } : fall];
  return o.length ? o.map((x, i) => ({ ...fall, id: `${fall.id}.${i}`, anzahl: 1, objekte: [], sid: x.sid || null, baustelle: x.baustelle || fall.baustelle || null, tag: x.tag || fall.tag || null, person: x.person || (x.name && x.name !== x.baustelle ? x.name : null) || fall.person || null })) : [fall];
}
/** La file du serveur compte parfois sans nommer (« 2 Schichten nicht bestätigt ») : l'état commun, lui, connaît ces Schichten. */
const AUS_STAND = f({ schicht_unbestaetigt: (s) => s.besetzt && ["nein", "offen"].includes(s.stufen[3]), ln_fehlt: (s) => s.gezaehlt && s.stufen[5] === "nein" });
export function schichtenZu(regel, stand) {
  const passt = AUS_STAND[regel];
  return passt ? liste(stand && stand.schichten).filter((s) => s.stufen && passt(s)).sort((a, b) => txt(a.datum).localeCompare(txt(b.datum))).map((s) => ({ id: `${regel}.${s.id}`, regel, sid: String(s.id), baustelle: s.baustelle, tag: s.datum, anzahl: 1 })) : [];
}
/** À qui appartient une règle : les profils dont elle mesure un objectif ou qu'elle frappe (STOERUNGEN) ; ce qu'un autre décide n'est pas proposé ici. La Leitung voit tout. */
const GEHOERT = new Map(); for (const [p, l] of Object.entries(STOERUNGEN)) for (const s of l) for (const r of s.regeln) GEHOERT.set(r, [...(GEHOERT.get(r) || []), p]);
for (const [p, d] of Object.entries(PROFIL_REGELKREISE)) for (const z of d.ziele) for (const r of z.regeln) if (!(GEHOERT.get(r) || []).includes(p)) GEHOERT.set(r, [...(GEHOERT.get(r) || []), p]);
const LEITUNG = ["chefin", "teamleiter"];
export const fremd = (profil, regel, eigen = null) => !LEITUNG.includes(profil) && !(eigen && eigen.has(regel)) && GEHOERT.has(regel) && !GEHOERT.get(regel).includes(profil);
const eigeneRegeln = (profil, definition) => new Set([...liste(definition && definition.ziele).flatMap((z) => z.regeln || []), ...(STOERUNGEN[profil] || []).flatMap((x) => x.regeln)]);
/** Combien de sujets de sa liste un autre profil décide. */
export const fremdeZahl = ({ profil, aktionen, faelle, definition }) => new Set([...liste(aktionen), ...liste(faelle).filter((x) => !x.nichtGemessen)].map((x) => x.regel).filter((r) => benannt(r) && fremd(profil, r, eigeneRegeln(profil, definition)))).size;
/** Ces règles ne parlent que de travail fait : une Schicht à venir n'y a pas sa place. */
const NUR_GETAN = new Set(["rechnung_fehlt", "rechnung_ueberfaellig", "ln_fehlt", "ln_unterschrift_fehlt", "stunden_ohne_lv"]);
/**
 * Trois mesures au plus, une par règle (deux cas de la même règle = une mesure). D'abord les règles de CE profil (ses objectifs, ses Störungen),
 * puis celles que le catalogue envoie à tous ; à l'intérieur : les heures, puis l'ordre reçu.
 * Heures, toujours lues : les Schichten que les cas nomment, dans l'état commun ; sinon l'action de STUNDE ; sinon ce que la règle coûte au goulot
 * (`engpass.ursachen`) ; sinon le nombre de cas et la raison. Une partie seulement connue : « mindestens ».
 */
export function massnahmenVon({ profil, aktionen, faelle = null, stand = null, definition = null, hebel = [], zelle, person, heute = "" }) {
  if (!Array.isArray(aktionen)) return null;
  const eigen = eigeneRegeln(profil, definition), hier = (r) => benannt(r) && !fremd(profil, r, eigen);
  const je = new Map(), hol = (g) => je.get(g) || (je.set(g, { aktionen: [], faelle: [] }), je.get(g));
  for (const x of liste(aktionen)) if (hier(x.regel)) hol(x.regel).aktionen.push(x);
  for (const x of liste(faelle)) if (hier(x.regel) && !x.nichtGemessen) hol(x.regel).faelle.push(x);   // une règle inconnue de l'app n'a ni nom ni geste : elle reste dans la liste de la ville
  const schicht = new Map(liste(stand && stand.schichten).map((x) => [String(x.id), x.stunden])), ursachen = liste(stand && stand.engpass && stand.engpass.ursachen);
  return [...je].map(([regel, { aktionen: l, faelle: roh }], i) => {
    const alle = roh.flatMap(einzeln), genannt = heute && NUR_GETAN.has(regel) ? alle.filter((x) => !(txt(x.tag).slice(0, 10) > heute)) : alle, weg = alle.length - genannt.length;
    if (weg && !genannt.length) return null;
    const ausStand = genannt.some((x) => zelle && zelle(x)) ? [] : schichtenZu(regel, stand);
    // le nombre écrit est celui des objets nommés : l'état commun les nomme tous, la file seulement une partie
    const eigene = ausStand.length ? ausStand : genannt;
    const anzahl = ausStand.length ? ausStand.length : weg ? genannt.reduce((s, x) => s + anzahlVon(x), 0) : Math.max(roh.reduce((s, x) => s + anzahlVon(x), 0), l.reduce((s, x) => s + anzahlVon(x), 0));
    const sids = [...new Set(eigene.map((x) => (x.sid ? String(x.sid) : null)).filter((x) => x && istZahl(schicht.get(x))))], bekannt = l.filter((x) => istZahl(x.stunden));
    const u = ursachen.find((x) => x.regel === regel && istZahl(x.stunden) && x.stunden > 0);
    const summe = (z) => Math.round(z.reduce((s, x) => s + x, 0) * 10) / 10;
    const [stunden, ganz] = sids.length ? [summe(sids.map((x) => schicht.get(x))), eigene.every((x) => x.sid && istZahl(schicht.get(String(x.sid))))]
      : bekannt.length ? [summe(bekannt.map((x) => x.stunden)), bekannt.length === l.length && l.length >= roh.length] : u ? [u.stunden, true] : [null, true];
    const faelle1 = eigene.map((x) => ({ id: String(x.id), text: [x.baustelle, x.person].map(txt).filter(Boolean).join(" · ") || regelText(regel), tag: txt(x.tag || x.frist) || null, ...objektVon(x, { zelle, person }) })).sort((x, y) => !!y.geste - !!x.geste);
    const orte = [...new Set(faelle1.map((x) => [x.text, x.tag ? datumText(x.tag) : null].filter(Boolean).join(", ")).filter((x) => !x.startsWith(regelText(regel))))];
    const direkt = faelle1.length > 0 && faelle1[0].geste, g = direkt ? { text: direkt, zeile: null } : gesteVon(profil, regel, { definition, hebel });
    return { id: regel, regel, i, eigen: eigen.has(regel), direkt: !!direkt, text: g.text, zeile: g.zeile, fall: eigene.length && eigene[0].fallText && eigene.every((x) => x.fallText === eigene[0].fallText) ? eigene[0].fallText : regelText(regel), wo: orte.length ? `${orte.slice(0, 2).join("; ")}${orte.length > 2 ? ` und ${orte.length - 2} weitere` : ""}` : null, anzahl, anzahlText: faelleText(anzahl), stunden,
      geschaetzt: !sids.length && bekannt.some((x) => x.stundenArt === "geschaetzt" || x.geschaetzt === true),
      stundenText: stunden == null ? null : `betrifft ${ganz ? "" : "mindestens "}${stdText(stunden)}`,
      grund: stunden != null ? null : genannt.length > 0 && genannt.every((x) => !x.sid) ? "Der Fall nennt keine Schicht, darum keine Stunden." : "Für diesen Fall sind keine Stunden gelesen.", faelle: faelle1 };
  }).filter(Boolean).sort((x, y) => y.eigen - x.eigen || (y.stunden == null ? -1 : y.stunden) - (x.stunden == null ? -1 : x.stunden) || x.i - y.i).slice(0, 3);
}

const TUN_PLATZ = f({ "bed.unterkunft": "Betten neu verteilen", "bed.fahrzeug": "Fahrzeug klären", "bed.material": "Material beschaffen", "bed.fahrt": "Fahrt klären", "bed.person_regel": "Nachweis klären", "bed.einweisung": "Einweisung klären", "bed.kraftstoff": "Fall klären", g2: "Person einteilen" });
/**
 * Une Abweichung n'est jamais laissée sans rien à faire : un constat des écrans que nulle règle ne porte, puis un objectif manqué dont le cas
 * n'est pas dans la liste, deviennent une mesure (la fenêtre où cela se règle, ou une tâche). Trois au plus, en tout.
 */
export function ergaenzen(l, { befunde = [], ziele = [], definition = null, hebel = [], fenster = null, profil = "" }) {
  if (!Array.isArray(l)) return l;
  const da = new Set(l.map((x) => x.regel)), gruppen = new Map();
  for (const b of befunde) if (!(b.regel && (da.has(b.regel) || benannt(b.regel)))) { const k = `${b.platz}|${kopfVon(b).replace(/^\d+ /, "")}`; gruppen.set(k, [...(gruppen.get(k) || []), b]); }
  const neu = [...gruppen].map(([k, bs]) => { const h = bs.every((b) => istZahl(b.stunden)) ? Math.round(bs.reduce((s, b) => s + b.stunden, 0) * 10) / 10 : null, name = (b) => objektName(b) || txt(b.titel);
    return { id: `ort.${k}`, regel: `ort.${k}`, eigen: true, direkt: false, text: TUN_PLATZ[bs[0].platz] || "Fall klären", zeile: null, fall: kopfVon(bs[0]), anzahl: bs.length, anzahlText: faelleText(bs.length), wo: bs[0].text || `${bs.slice(0, 2).map((b) => [name(b), b.frist ? datumText(b.frist) : null].filter(Boolean).join(", ")).join("; ")}${bs.length > 2 ? ` und ${bs.length - 2} weitere` : ""}`,
      stunden: h, geschaetzt: false, stundenText: h == null ? null : `betrifft ${stdText(h)}`, grund: h == null ? "Für diesen Fall sind keine Stunden gelesen." : null, ziel: bs[0].ziel, faelle: bs.map((b) => ({ id: b.id, text: name(b), tag: b.frist, objekt: { typ: "signal", id: b.id, name: b.titel }, geste: null })) }; });
  const regelnVon = new Map(liste(definition && definition.ziele).map((z) => [z.id, z.regeln || []])), orte = new Set(befunde.map((b) => b.regel).filter(Boolean));
  const offen = ziele.filter((z) => z.stand === "abweichung" && !(regelnVon.get(z.id) || []).some((r) => da.has(r) || orte.has(r) || (r === "schicht_problem" && neu.some((x) => x.regel.startsWith("ort.g2")))));
  const ausZiel = offen.map((z) => { const h = zielHebel(profil, z.id, { profilHebel: hebel, regeln: regelnVon.get(z.id) || [] }), n = z.anzahl || 1;
    return { id: `ziel.${z.id}`, regel: `ziel.${z.id}`, eigen: true, direkt: false, text: h.length === 1 ? h[0].text : "Fälle dieses Ziels klären", zeile: h.length === 1 ? h[0].katalog : null, fall: `Ziel verfehlt: ${z.text}`, anzahl: n, anzahlText: faelleText(n), wo: null, stunden: z.stunden, geschaetzt: z.geschaetzt === true,
      stundenText: istZahl(z.stunden) && z.stunden > 0 ? `betrifft ${stdText(z.stunden)}` : null, grund: null, ziel: fenster, faelle: [{ id: `ziel.${z.id}`, text: z.text, tag: null, objekt: { typ: "signal", id: `ziel.${z.id}`, name: z.text }, geste: null }] }; });
  const eigene = l.filter((x) => x.eigen), rest = l.filter((x) => !x.eigen);
  return [...neu.filter((x) => x.stunden != null), ...eigene, ...neu.filter((x) => x.stunden == null), ...ausZiel, ...rest].slice(0, 3);
}

/**
 * La boucle d'un profil. kreis : profilKreise().kreise[i] ; massnahmen : massnahmenVon() | null (pas son compte) ; faelle : sa file | null.
 * → { ziel, schritte:[soll, abweichung, massnahme, ist], haengt, satz, stoerungen, stoertText, braucht, offenGelesen }
 */
export function regelkreisVon({ kreis: k, massnahmen = null, faelle = null, stand = null, kreise = null, schirm = null }) {
  if (!k) return null;
  const n = k.ziele.length, erreicht = k.ziele.filter((z) => z.stand === "erreicht").length, verfehlt = k.ziele.filter((z) => z.stand === "abweichung").length, gemessen = erreicht + verfehlt;
  const zahl = k.ist.wert != null, ab = zahl && k.abstand > 0, dehnt = ab || verfehlt > 0 || k.zustand === "orange" || k.zustand === "rot", voll = zahl || (gemessen > 0 && !k.haelt.length) || verfehlt > 0;
  const faellig = !(zahl && liste(stand && stand.glieder).some((g) => g.nochNichtFaellig && k.haelt.some((h) => h.nr === g.nr) && g.messung && g.messung.ist === k.ist.wert));
  // une condition mesure ce qui est bloqué : son Soll est 0, son Ist se dit « blockiert »
  const sperrt = zahl && k.haelt.length > 0 && k.haelt.every((h) => h.art === "bedingung"), einheitWort = k.einheit === "h" ? "blockiert" : "offen";
  const ohneSoll = zahl && k.abstand == null;
  // 23.12 : les heures sont égales, un objectif est manqué : les trois étapes comptent des objectifs, les heures passent à côté
  const mitEinheit = k.einheit === "h" ? "Stunden" : "Fälle", inZielen = zahl && !ab && !ohneSoll && verfehlt > 0;
  const soll = { id: "soll", name: "Soll", wert: inZielen ? zaehl(n, "Ziel", "Ziele") : zahl && !(ohneSoll && n) ? (faellig ? `${k.soll.text}${sperrt ? ` ${einheitWort}` : ""}` : "noch nicht fällig") : n ? zaehl(n, "Ziel", "Ziele") : NICHT_GELESEN, neben: inZielen ? `${mitEinheit}: ${k.soll.text}` : ohneSoll && n ? "Für die Stunden ist kein Soll festgelegt" : zahl ? k.soll.herkunft : null };
  const abweichung = { id: "abweichung", name: "Abweichung", wert: ab ? (sperrt ? `${k.einheit === "h" ? stdText(k.abstand) : faelleText(k.abstand)} zu viel` : k.abstandText) : verfehlt ? `${verfehlt} von ${n} Zielen verfehlt` : k.weichen ? `${zaehl(k.weichen, "Regelkreis weicht", "Regelkreise weichen")} ab` : k.befunde.length ? `${faelleText(k.befunde.length)} offen` : k.verlust > 0 ? k.verlustText : k.faelle > 0 ? `${faelleText(k.faelle)} offen` : zahl && k.abstand == null ? "ohne Soll nicht messbar" : zahl && k.abstandText !== "im Soll" ? k.abstandText : zahl ? "keine" : gemessen === n && n ? "keine" : "erst mit dem Ist", neben: ab && k.verlust > 0 ? k.verlustText : k.befunde.length ? k.befunde[0].titel : null };
  const hebel = k.hebel.length, m = massnahmen, h = m && m.length ? m[0].stunden : null;
  const massnahme = { id: "massnahme", name: "Maßnahme", wert: m ? (m.length ? `${m.length} bereit` : dehnt ? "keine bereit" : "keine nötig") : zaehl(hebel, "Hebel", "Hebel"), neben: m ? (m.length && h ? `die erste betrifft ${stdText(h)}` : null) : "entscheidet das Profil selbst" };
  const ist = { id: "ist", name: "Ist", wert: inZielen ? `${erreicht} von ${n} Zielen erreicht` : zahl && k.luecke && k.ist.wert === 0 ? "kein Fall gesehen" : zahl ? `${k.ist.text}${sperrt ? ` ${einheitWort}` : ""}` : gemessen && voll ? `${erreicht} von ${n} Zielen erreicht` : NICHT_GELESEN, neben: inZielen ? [`${mitEinheit}: ${k.ist.text}`, gemessen < n ? `${n - gemessen} nicht gemessen` : null].filter(Boolean).join(" · ") : zahl ? [k.gemessenBei ? `bei „${k.gemessenBei}“` : null, k.ist.geschaetzt ? "geschätzt" : null, k.ist.quelle, stand && stand.fenster && stand.fenster.text, k.unterwegs ? `dazu ${stdText(k.unterwegs)} unterwegs` : null, k.luecke ? `nicht gelesen: ${k.luecke}` : null].filter(Boolean).join(" · ") : gemessen && voll && gemessen < n ? `${n - gemessen} nicht gemessen` : null, zeit: k.ist.zeit };
  const eigene = m ? m.filter((x) => x.eigen).length : 0;
  const farbe = k.bremst ? "blockiert" : "spaet";
  const haengt = !voll ? "ist" : !dehnt ? (zahl && k.abstand == null ? "soll" : null) : m ? "massnahme" : "abweichung";
  const zustand = haengt === "ist" || haengt === "soll" ? "ungelesen" : haengt === "massnahme" && !eigene ? "blockiert" : haengt ? farbe : "ok";
  const satz = haengt === "ist" ? `Hier hängt es am Ist. Es fehlt: ${k.ist.nichtGelesen || "die Messung der Ziele"}.`
    : haengt === "soll" ? "Es gibt noch kein Soll. Ohne Soll gibt es keine Abweichung."
      : haengt === "massnahme" ? (eigene ? `Hier hängt es an der Entscheidung: ${zaehl(eigene, "Maßnahme wartet", "Maßnahmen warten")} auf ein Ja.` : "Hier hängt es an der Maßnahme: für diese Abweichung ist kein Fall in deiner Liste.")
        : haengt ? `Der Regelkreis ist offen: ${abweichung.wert}.` : k.luecke ? `Kein Fall zu sehen, aber nicht alles ist gelesen: ${k.luecke}.` : k.abstandText !== "im Soll" && zahl ? `Noch keine Abweichung: ${k.abstandText}.` : gemessen === n ? "Der Regelkreis ist geschlossen: das Ist trifft das Soll." : "Keine Abweichung zu sehen. Nicht jedes Ziel ist gemessen.";
  const stoerungen = stoerungenVon(k.profil, faelle, schirm, stand), trifft = stoerungen.filter((x) => x.anzahl > 0), lesbar = stoerungen.some((x) => x.stand !== "nicht_gelesen" && x.stand !== "ohne_messung");
  return { profil: k.profil, ziel: k.ziele.length ? k.ziele[0].text : null, schritte: [soll, abweichung, massnahme, ist].map((x) => ({ ...x, zustand: x.id === haengt ? zustand : null })), haengt, zustand, satz,
    stoerungen, stoerung: trifft.length ? { text: trifft[0].text, neben: `${faelleText(trifft[0].anzahl)} jetzt${trifft.length > 1 ? `, dazu ${zaehl(trifft.length - 1, "weitere", "weitere")}` : ""}`, zustand: "spaet" }
      : { text: lesbar ? "Gerade trifft keine" : stoerungen.length ? stoerungen[0].text : "", neben: lesbar ? null : "kann jederzeit kommen", zustand: "neutral" },
    braucht: brauchtVon(k.profil, stand, kreise), totzeit: k.totzeit && istZahl(k.totzeit.medianStunden) ? `Bis eine Schicht hier gemessen ist, dauert es meist ${dauerText(k.totzeit.medianStunden)}` : null };
}
