// ============================================================
//  PLANSPIEL · WENN-EINS P1 (compte 2, 22.12.2026) — LE CALCUL d'une COMBINAISON d'événements sur la semaine lue.
//  Chargé par import() (clé planspiel:wenn_eins_1222 AN, à l'ouverture de l'onglet). AUCUN moteur neuf :
//   · lecture   : v2/anschluss/echt.js `laufVorbereiten` (le calendrier de Lage et du Wochenplan) ;
//   · copie     : v2/szenario/gesamt.js `variante` (JSON : l'état de l'app n'est jamais touché) ;
//   · calcul    : v2/szenario/gesamt.js `gesamtPruefen` — UN seul appel pour toute la combinaison : personnel (11 Std. de repos,
//                 équipe indivisible, retour sur les choix), véhicules, lits, matériel sur le même calendrier ;
//   · verdict   : v2/anschluss/echt.js `anzeigeEcht` — « vorher » est donc EXACTEMENT ce que l'app affiche déjà ;
//   · Nachweis  : les juges de la maison sans paie (juges/richter.js, juges/abdeckung.js) sur une copie des pièces ;
//   · Frist     : début de la Schicht − le Vorlauf choisi (une hypothèse de l'utilisateur, aucune donnée lue).
//  Pourquoi pas `szenarienEcht/modell.js#ausfall` : son moteur (resilienz/ersatz.js) attend `verfuegbar` rempli et `funktionen` en
//  liste ; la lecture réelle rend `verfuegbar: []` et `funktionen` en objet → il ne trouve jamais de remplaçant (banc ②).
//  La copie n'entre dans aucun cache (`laufAbschliessen` n'est jamais appelé) : la Neubewertung 16.8 ne voit pas une Probe.
//  Ce qui a déjà commencé ne change pas : seules les Schichten qui commencent après `jetzt` sont jouées et comparées.
//  DROITS : le filtre de la V2 (anschluss/sicht.js), le même que Lage et Wochenplan. Sans droit « plan » : rien n'est calculé ; sans
//  « fuhrpark » / « unterkunft » / « verwaltung » : la question correspondante reste fermée ; un chantier caché n'est jamais montré.
//  Non lu → « nicht gelesen », la question reste fermée ; rien n'est supposé. PUR : `jetzt` et `heute` sont passés.
// ============================================================
import { laufVorbereiten, anzeigeEcht, wocheWaehlen, montagVon } from "../../v2/anschluss/echt.js";
import { gesamtPruefen, variante } from "../../v2/szenario/gesamt.js";
import { personenEindeutig, vielleichtDa } from "../../v2/anschluss/personEindeutig1222.js";
import { v2Werkzeuge } from "../../v2/anschluss/werkzeugTor.js";
import { fahrerAusApp } from "../../v2/ressourcen/lesen/fahrzeugeLesen.js";
import { hausAktiv } from "../../v2/ressourcen/betten.js";
import { pruefungDeckt, qualifikationAm } from "../../v2/anschluss/juges/richter.js";   // pruefungDeckt par la porte connue du cercle (c2-cycles)
import { textFuer, verdiktFuerLeser, verweigertText } from "../../v2/anschluss/sicht.js";
import { namenTafel, namenFuer, EINE_PERSON } from "../../v2/anschluss/namenSicht.js";
import { mitJahr, funktionText, nichtGelesen, doppelt, ZUSTAND_WORT } from "../../v2/ansicht/szenarienEcht/modell.js";
import { arbzgArbeitsMinuten } from "../../../lib/pauseRegel.js";
import { berlinMinuten, berlinTeile, plusTage, schichtSegment, stundenText, istIsoTag, tagSegment } from "../../v2/kern/zeit.js";

export const NG = "nicht gelesen";
export const RANG = Object.freeze({ bereit: 0, zu_bestaetigen: 1, nicht_moeglich: 2 });
const liste = (x) => (Array.isArray(x) ? x : []);
const txt = (v) => (v == null ? "" : String(v)).trim();
const gleich = (a, b) => txt(a).toLowerCase() === txt(b).toLowerCase();
const WT = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
export const tagText = (iso) => (istIsoTag(iso) ? `${WT[new Date(`${iso}T12:00:00Z`).getUTCDay()]} ${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}` : "");
/** « Do 24.12.2026, 18:00 Uhr » (Berlin). */
export const uhrText = (min) => { if (!Number.isFinite(min)) return NG; const t = berlinTeile(min); return `${tagText(t.tag)}, ${t.uhr} Uhr`; };
/** Un séjour couvre-t-il la nuit de ce jour ? (von ≤ jour < bis ; un seul jour compte aussi) */
export const gleicherTag = (x, tag) => { const v = txt(x.von).slice(0, 10), e = txt(x.bis).slice(0, 10); return istIsoTag(v) && v <= tag && (!istIsoTag(e) || tag < e || v === e); };
export const tagAnfang = (iso) => tagSegment(iso).von;
export const zustandText = (z) => (z === "entfaellt" ? "fällt weg" : z === "neu" ? "gab es noch nicht" : ZUSTAND_WORT[z] || NG);

/** Les questions métier, dans l'ordre (concept 10.3 : « le premier choix est la question métier »). */
export const FRAGEN = Object.freeze([
  Object.freeze({ id: "person", frage: "Jemand fällt aus", wahl: "Wer fällt aus?", kurz: "Personen dieser Woche" }),
  Object.freeze({ id: "fahrzeug", frage: "Fahrzeug weg", wahl: "Welches Fahrzeug fällt weg?", kurz: "aus dem Fuhrpark" }),
  Object.freeze({ id: "baustelle", frage: "Baustelle weg", wahl: "Welche Baustelle fällt weg?", kurz: "Baustellen dieser Woche" }),
  Object.freeze({ id: "auftrag", frage: "Neuer Auftrag", wahl: "Was wird gebraucht?", kurz: "Tag, Uhrzeit, Posten" }),
  Object.freeze({ id: "nachweis", frage: "Nachweis läuft ab", wahl: "Welcher Nachweis läuft ab?", kurz: "je Person und Funktion" }),
  Object.freeze({ id: "bett", frage: "Bett fehlt", wahl: "Welche Unterkunft fällt weg?", kurz: "Häuser mit Baustelle" }),
  Object.freeze({ id: "frist", frage: "Frist", wahl: "Wie viel Vorlauf braucht ein Ersatz?", kurz: "bis wann entschieden sein muss" }),
]);
export const VORLAUF_STUNDEN = Object.freeze([2, 6, 12, 24, 48]);
export const UHRZEITEN = Object.freeze([Object.freeze({ id: "tag", text: "06:00–14:00", von: "06:00", bis: "14:00" }), Object.freeze({ id: "spaet", text: "14:00–22:00", von: "14:00", bis: "22:00" }), Object.freeze({ id: "nacht", text: "22:00–06:00", von: "22:00", bis: "06:00" })]);

// ------------------------------------------------------------
//  ① LA SEMAINE LUE
// ------------------------------------------------------------
/** Les semaines lues où il reste quelque chose à jouer : [{ montag, name }] (dans l'ordre du temps). */
export function wochenWahl(stand, { ab } = {}) {
  const m = [...new Set(liste(stand && stand.weeks).map((w) => { try { return montagVon(w); } catch { return ""; } }).filter((t) => istIsoTag(t) && tagSegment(plusTage(t, 6)).bis > ab))].sort();
  return m.map((t) => ({ montag: t, name: `${tagText(t).slice(3)} – ${tagText(plusTage(t, 6)).slice(3)}` }));
}
/** Le chantier est-il visible pour ce lecteur (concept:v2_sicht_baustelle_1220 ; sans elle : toujours) ? */
const ortSichtbar = (L) => { const m = new Map(); return (ort) => { if (!m.has(ort)) { const v = verdiktFuerLeser({ id: "ort", baustelle: ort, gruende: [], fehlend: [], zeile: "" }, L); m.set(ort, !!v && !v.verborgen); } return m.get(ort); }; };
/** P5 (R45) : « die anderen arbeiten weiter » — chaque poste compte seul (`teilbar` du moteur) ; sur une copie des listes. */
const teilbarMachen = (l) => ({ welt: { ...l.welt, engagements: l.welt.engagements.map((e) => ({ ...e, teilbar: true })) }, a: { ...l.a, eingabe: { ...l.a.eingabe, bedarfe: liste(l.a.eingabe.bedarfe).map((e) => ({ ...e, teilbar: true })) } } });
/** L'état déposé par l'app → la base de la Probe. `leser` : sicht.js `aktuellerLeser()` ; absent → refusé. `jetzt` : minute epoch ; absent → le début de `heute`. */
export function basisLesen(stand, { heute = "", jetzt = null, profil = null, selbst = null, montag = null, leser = null, teilbar = false, netto = false } = {}) {
  if (!(leser && leser.darf && leser.darf.plan)) return { gelesen: false, verweigert: verweigertText(leser) };
  if (!stand || !Array.isArray(stand.weeks) || !stand.weeks.length) return { gelesen: false };
  //  Une case sans id = la personne des Stammdaten qui porte ce nom (sinon elle serait proposée comme son propre Ersatz).
  const eindeutig = personenEindeutig(stand); stand = eindeutig.stand;
  //  La semaine : celle qu'on a choisie, sinon celle que l'app montre ; si elle est finie, la première où il reste des Schichten.
  const jetztAb = Number.isFinite(jetzt) ? jetzt : istIsoTag(heute) ? berlinMinuten(heute, "00:00") : 0, wochen = wochenWahl(stand, { ab: jetztAb });
  const gezeigt = (() => { try { return wocheWaehlen(stand, heute).von; } catch { return ""; } })(), da = (t) => wochen.some((x) => x.montag === t);
  const ziel = montag && da(montag) ? montag : da(gezeigt) ? gezeigt : wochen.length ? wochen[0].montag : gezeigt;
  if (ziel && ziel !== gezeigt) stand = { ...stand, week: stand.weeks.find((w) => montagVon(w) === ziel) };
  let v; try { v = laufVorbereiten(stand, { heute }); } catch { return { gelesen: false }; }
  const w = v.hit ? v.hit.wert : v;
  if (!w || !w.a || !w.a.eingabe || !w.von) return { gelesen: false };
  const l = { a: w.a, von: w.von, bis: w.bis, gelesen: true, pruef: w.pruef, welt: w.welt, v1: null, g: v.hit ? v.hit.wert.g : null };
  if (teilbar) Object.assign(l, teilbarMachen(l), { g: null });   // P5 (R45) : une AUTRE hypothèse, donc un autre « vorher » ; jamais le résultat déjà calculé
  //  Un nom porté par deux personnes : on ne sait pas qui travaille là ; aucune des deux n'est proposée à ce moment.
  const unklar = vielleichtDa(liste(l.a.eingabe.zuteilungen), eindeutig.mehrdeutig);
  if (unklar.length) Object.assign(l, { g: null, welt: { ...l.welt, personal: { ...l.welt.personal, ressourcen: l.welt.personal.ressourcen.map((r) => { const s = unklar.filter((x) => x.ressourceId === r.id).map((x) => x.segment);
    return s.length ? { ...r, eigenschaften: { ...r.eigenschaften, sperren: [...liste(r.eigenschaften.sperren), ...s] } } : r; }) } } });
  //  AU-7.6 : une Schicht planifiée compte pour le repos, même si la personne n'y est plus apte (motor.js `planZaehlt`). Le « vorher » déjà
  //  calculé reste bon quand le moteur y a gardé tout le plan ; sinon il est recalculé avec la même règle.
  const da0 = l.g && new Set(liste(l.g.personal.zuteilungen).map((z) => `${z.ressourceId}§${z.engagementId}`)), e0 = new Set(liste(l.welt.engagements).map((e) => e.engagementId)), plan0 = liste(l.welt.personal.zuteilungen).filter((z) => e0.has(z.engagementId));
  if (!da0 || plan0.some((z) => !da0.has(`${z.ressourceId}§${z.engagementId}`))) l.g = null;
  l.welt = { ...l.welt, personal: { ...l.welt.personal, regeln: { ...l.welt.personal.regeln, planZaehlt: true } } };
  const ab = jetztAb || berlinMinuten(w.von, "00:00");
  const b = { gelesen: true, unklar: unklar.length > 0, teilbar, netto, stand, wochen, heute, von: w.von, bis: w.bis, l, ab, profil, selbst, leser, sichtbar: ortSichtbar(leser), tafel: namenTafel(stand) };
  b.bedarfe = liste(l.a.eingabe.bedarfe).filter((x) => { const t = berlinTeile(x.segment.von).tag; return t >= b.von && t <= b.bis; });
  b.offeneBedarfe = b.bedarfe.filter((x) => x.segment.von >= ab);
  b.gezeigt = b.offeneBedarfe.filter((x) => b.sichtbar(x.baustelle));   // ce que ce lecteur peut choisir et lire ; le calcul prend tout
  b.ressource = new Map(liste(l.a.eingabe.ressourcen).map((r) => [r.id, r]));
  return b;
}

export const FIKTIV = "verstaerkung|";   // P2 : un renfort supposé (jamais une personne réelle)
export function nameVon(b, id) {
  if (String(id).startsWith(FIKTIV)) return `Verstärkung ${funktionText(String(id).split("|")[1])}`;
  const r = b.ressource.get(id), k = txt(r && r.eigenschaften && r.eigenschaften.anzeige);
  const wer = b.tafel.personen.get(String(id)) || b.tafel.personen.get(k);
  return wer ? namenFuer(wer, b.profil, b.selbst) : EINE_PERSON;
}
const nachName = (a, b) => a.name.localeCompare(b.name, "de");
const teamPlan = (b, id) => [...new Set(liste(b.l.a.eingabe.zuteilungen).filter((z) => z.engagementId === id && !z.zweitfunktion).map((z) => z.ressourceId))];

/** Ce qu'on peut choisir pour une question. → { gelesen, grund, eintraege: [{ id, name, zusatz? }] } */
export function auswahl(b, art) {
  if (!b.wahl) b.wahl = new Map();
  if (!b.wahl.has(art)) b.wahl.set(art, auswahlRoh(b, art));
  return b.wahl.get(art);
}
function auswahlRoh(b, art) {
  const offen = new Set(b.gezeigt.map((x) => x.engagementId)), e = b.l.a.eingabe, D = b.leser.darf;
  const zu = (was) => ({ gelesen: false, grund: `${was}: keine Berechtigung.`, eintraege: [] });
  const zut = liste(e.zuteilungen).filter((z) => offen.has(z.engagementId));
  if (art === "person") {
    const n = new Map(); for (const z of zut) if (!z.zweitfunktion) n.set(z.ressourceId, (n.get(z.ressourceId) || 0) + 1);
    return { gelesen: true, eintraege: [...n].map(([id, k]) => ({ id, name: nameVon(b, id), zusatz: `${k} ${k === 1 ? "Schicht" : "Schichten"}` })).sort(nachName), leer: "Ab jetzt ist in dieser Woche niemand mehr eingeplant." };
  }
  if (art === "fahrzeug") {
    if (!D.fuhrpark) return zu("Fuhrpark");
    const f = b.l.welt.fahrzeug && b.l.welt.fahrzeug.fahrzeuge;
    if (!Array.isArray(f)) return { gelesen: false, grund: `Fuhrpark: ${NG}.`, eintraege: [] };
    return { gelesen: true, eintraege: f.map((x) => ({ id: x.id, name: txt(x.eigenschaften.kennzeichen) && x.eigenschaften.kennzeichen !== x.id ? x.eigenschaften.kennzeichen : "Fahrzeug ohne Kennzeichen" })).sort(nachName), leer: "Im Fuhrpark ist kein Fahrzeug eingetragen." };
  }
  if (art === "baustelle") {
    const n = new Map(); for (const x of b.gezeigt) n.set(x.baustelle, (n.get(x.baustelle) || 0) + 1);
    return { gelesen: true, eintraege: [...n].map(([name, k]) => ({ id: name, name, zusatz: `${k} ${k === 1 ? "Schicht" : "Schichten"}` })).sort(nachName), leer: "Ab jetzt hat in dieser Woche keine Baustelle mehr eine Schicht." };
  }
  if (art === "nachweis") {
    if (!D.verwaltung && !D.personalakte) return zu("Qualifikationen");
    if (!Array.isArray(b.stand.qualis)) return { gelesen: false, grund: `Qualifikationen: ${NG}.`, eintraege: [] };
    const paare = new Map(); for (const z of zut) paare.set(`${z.ressourceId}|${z.rolle}`, z);
    const out = [];
    for (const [id, z] of paare) if (nachweiseVon(b, z.ressourceId, z.rolle).anzahl) out.push({ id, name: `${nameVon(b, z.ressourceId)} · ${funktionText(z.rolle)}` });
    return { gelesen: true, eintraege: out.sort(nachName), leer: "Für die eingeplanten Personen ist kein gültiger Nachweis erfasst, der ablaufen könnte." };
  }
  if (art === "bett") {
    if (!D.unterkunft) return zu("Unterkünfte");
    if (!Array.isArray(b.stand.unterkuenfte)) return { gelesen: false, grund: `Unterkünfte: ${NG}.`, eintraege: [] };
    const hier = b.stand.unterkuenfte.filter((u) => hausAktiv(u) && u.id != null && txt(u.baustelle) && b.gezeigt.some((x) => gleich(x.baustelle, u.baustelle)));
    return { gelesen: true, eintraege: hier.map((u) => ({ id: u.id, name: txt(u.name) || "Unterkunft ohne Namen", zusatz: txt(u.baustelle) })).sort(nachName), leer: "Keine Baustelle dieser Woche hat ab jetzt eine eigene Unterkunft." };
  }
  if (art === "frist") return { gelesen: true, eintraege: VORLAUF_STUNDEN.map((h) => ({ id: h, name: `${h} Std. vorher` })), leer: "" };
  return { gelesen: true, eintraege: [], leer: "" };
}

/** Le formulaire « Neuer Auftrag » : les jours encore jouables et les fonctions que la lecture a jugées cette semaine. */
export function auftragVorgaben(b) {
  const tage = []; for (let t = b.von; t <= b.bis; t = plusTage(t, 1)) if (tagSegment(t).bis > b.ab) tage.push({ id: t, name: tagText(t) });
  const f = [...new Set(liste(b.l.a.eingabe.bedarfe).flatMap((x) => liste(x.posten).map((p) => txt(p.funktion))))].filter((c) => /^\d{3}$/.test(c)).sort();
  const fahrzeugZu = !b.leser.darf.fuhrpark ? "Fuhrpark: keine Berechtigung." : !Array.isArray(b.stand.fuhrpark && b.stand.fuhrpark.fahrzeuge) ? `Fuhrpark: ${NG}.` : null;
  return { tage, funktionen: f.map((id) => ({ id, name: funktionText(id) })), fahrzeugZu };
}
/** Les jours d'un Auftrag (P5 : plusieurs ; avant : un seul). */
export const auftragTage = (e) => (Array.isArray(e.tage) && e.tage.length ? e.tage : [e.tag]);
/** L'Auftrag commence-t-il après `jetzt`, chaque jour ? */
export const auftragMoeglich = (b, a) => { try { return auftragTage(a).every((t) => schichtSegment(t, a.uhr.von, a.uhr.bis).von >= b.ab); } catch { return false; } };

/** Les pièces qui prouvent aujourd'hui `funktion` pour la personne : titres du registre et Prüfungen du dossier (juges de la maison). */
function nachweiseVon(b, rid, funktion) {
  const ma = liste(b.stand.sd && b.stand.sd.mitarbeiter).find((m) => m && (String(m.id) === rid || (!m.id && `name:${txt(m.name).toLowerCase()}` === rid)));
  if (!ma) return { anzahl: 0, qualis: new Set(), docs: new Set() };
  const tag = berlinTeile(b.ab).tag, wer = { id: ma.id, name: ma.name };
  const q = liste(b.stand.qualis).filter((x) => x && qualifikationAm(wer, [x], funktion, tag) === "ja" && qualifikationAm(wer, [], funktion, tag) === "fehlt");
  const d = liste(b.stand.maDokumente).filter((x) => x && !x.deletedAt && String(x.mitarbeiterId) === String(ma.id) && pruefungDeckt([x], liste(b.stand.dokumentTypen), funktion, tag));
  return { anzahl: q.length + d.length, qualis: new Set(q), docs: new Set(d) };
}

// ------------------------------------------------------------
//  ② LES ÉVÉNEMENTS
// ------------------------------------------------------------
const zahlWort = (n, f) => `${n} × ${funktionText(f)}`;
/** Le nom lisible d'un événement (jamais un id). */
export function ereignisText(b, e) {
  if (e.art === "auftrag") return `Neuer Auftrag${e.ort ? ` für ${e.ort}` : ""}: ${auftragTage(e).map(tagText).join(", ")}, ${e.uhr.von}–${e.uhr.bis} Uhr, ${e.posten.map((p) => zahlWort(p.anzahl, p.funktion)).join(", ")}${e.fahrzeug ? ", mit Fahrzeug" : ""}`;
  if (e.art === "frist") return `Ersatz braucht ${e.ref} Std. Vorlauf (deine Annahme)`;
  const x = auswahl(b, e.art).eintraege.find((y) => y.id === e.ref), n = x ? x.name : NG;
  return { person: `${n} fällt ${e.tag ? `am ${tagText(e.tag)} ` : ""}aus`, fahrzeug: `${n} fällt weg`, baustelle: `${n} fällt weg`, nachweis: `${n}: Nachweis läuft ab`, bett: `Unterkunft ${n} fällt weg` }[e.art] || n;
}
/** Un événement (id stable : la même chose deux fois = une fois). */
export const ereignis = (art, ref, mehr = {}) => Object.freeze({ id: `${art}:${ref}`, art, ref, ...mehr });
/** Ajoute ou retire (bascule) ; une seule Frist à la fois. */
export function umschalten(alle, e) {
  if (liste(alle).some((x) => x.id === e.id)) return alle.filter((x) => x.id !== e.id);
  return [...liste(alle).filter((x) => !(e.art === "frist" && x.art === "frist")), e];
}

/** Après une relecture : seulement les événements qui désignent encore quelque chose de la semaine lue. */
export const nochGueltig = (b, alle) => liste(alle).filter((e) => (e.art === "auftrag" ? auftragMoeglich(b, e) : auswahl(b, e.art).eintraege.some((x) => x.id === e.ref)));

/** `eingriff` (P2, wennEinsOptionen1222.js) : ce qu'une option change EN PLUS sur la copie —
 *  { loesen: [{ rid, eid }], ohne: [{ rid, von }], setzen: [{ rid, eid, rolle }] (P8 : cette personne sur ce poste), verstaerkung: [Ressource], absagen: [engagementId] } ; absent : la combinaison seule. */
/** La copie du monde avec TOUS les événements. → { welt, a, pruef, weg:Set(engagementId), neu:[engagementId] } */
/** P6 : l'absence d'une personne. Sans `tag` : à partir de maintenant ; avec `tag` : ce seul jour. → [{ von, bis }] */
const weltEnde = (b) => tagSegment(plusTage(b.bis, 2)).bis;
const abwesendVon = (b, E, rid) => liste(E).filter((e) => e.art === "person" && e.ref === rid).map((e) => (e.tag ? { von: Math.max(b.ab, tagSegment(e.tag).von), bis: tagSegment(e.tag).bis } : { von: b.ab, bis: weltEnde(b) }));
const fehltAb = (b, E, rid, von) => abwesendVon(b, E, rid).some((s) => von >= s.von && (von < s.bis || s.bis === weltEnde(b)));
export function kopieMit(b, ereignisse, eingriff = null) {
  const X = eingriff || {}, loesen = new Set(liste(X.loesen).map((x) => `${x.rid}§${x.eid}`)), absagen = new Set(liste(X.absagen)), setzen = liste(X.setzen);
  const E = liste(ereignisse), je = (art) => E.filter((e) => e.art === art);
  let quelle = b.l;
  const nw = je("nachweis");
  if (nw.length) {   // les pièces expirent la veille ; le verdict reste celui des juges de l'app
    const q = new Set(), d = new Set(), gestern = plusTage(berlinTeile(b.ab).tag, -1);
    for (const e of nw) { const [rid, f] = String(e.ref).split("|"); const n = nachweiseVon(b, rid, f); n.qualis.forEach((x) => q.add(x)); n.docs.forEach((x) => d.add(x)); }
    const stand = { ...b.stand, qualis: liste(b.stand.qualis).map((x) => (q.has(x) ? { ...x, ablauf: gestern } : x)),
      ...(Array.isArray(b.stand.maDokumente) ? { maDokumente: b.stand.maDokumente.map((x) => (d.has(x) ? { ...x, ablaufAm: gestern } : x)) } : {}) };
    const v = laufVorbereiten(stand, { heute: b.heute });
    quelle = v.hit ? v.hit.wert : v;
    if (b.teilbar) quelle = { ...quelle, ...teilbarMachen(quelle) };
  }
  const offen = new Map(b.offeneBedarfe.map((x) => [x.engagementId, x]));
  const personen = new Set(je("person").map((e) => e.ref)), wagen = new Set(je("fahrzeug").map((e) => e.ref)), haeuser = new Set(je("bett").map((e) => e.ref)), orte = new Set(je("baustelle").map((e) => e.ref));
  const weg = new Set([...offen.values()].filter((x) => orte.has(x.baustelle) || absagen.has(x.engagementId)).map((x) => x.engagementId));
  const neu = je("auftrag").flatMap((e, i) => auftragTage(e).map((tag, d) => ({ engagementId: `wenn-neu|${i}|${d}`, baustelle: e.ort || `Neuer Auftrag${je("auftrag").length > 1 ? ` ${i + 1}` : ""}`, segment: { ...schichtSegment(tag, e.uhr.von, e.uhr.bis) }, ...(b.teilbar ? { teilbar: true } : {}),
    posten: e.posten.map((p) => ({ funktion: p.funktion, anzahl: p.anzahl, pflicht: true })), ...(e.fahrzeug && quelle.welt.fahrzeug ? { fahrzeug: {} } : {}), _ereignis: e.id })));
  for (const n of neu) if (absagen.has(n.engagementId)) weg.add(n.engagementId);
  const welt = variante(quelle.welt, { ohneEngagements: [...weg], plusEngagements: neu.filter((n) => !weg.has(n.engagementId)), plusRessourcen: liste(X.verstaerkung), aendern(w) {
    // une affectation d'un engagement retiré ou d'une personne absente (à partir de maintenant) n'existe plus sur la copie
    w.personal.zuteilungen = liste(w.personal.zuteilungen).filter((z) => !weg.has(z.engagementId) && !loesen.has(`${z.ressourceId}§${z.engagementId}`) && !(personen.has(z.ressourceId) && fehltAb(b, E, z.ressourceId, z.segment.von)));
    w.personal.regeln = { ...w.personal.regeln, planZaehlt: true };   // aussi quand la semaine est relue (Nachweis)
    for (const s of setzen) { const x = liste(w.engagements).find((y) => y.engagementId === s.eid); if (x) w.personal.zuteilungen.push({ ressourceId: s.rid, engagementId: s.eid, segment: { ...x.segment }, rolle: s.rolle }); }
    for (const r of w.personal.ressourcen) if (personen.has(r.id)) r.eigenschaften.sperren = [...liste(r.eigenschaften.sperren), ...abwesendVon(b, E, r.id)];
    for (const o of liste(X.ohne)) for (const r of w.personal.ressourcen) if (r.id === o.rid) r.eigenschaften.nein = [...liste(r.eigenschaften.nein), { von: o.von, bis: o.von + 1 }];   // « ohne diese Person » : jugé au début de la Schicht
    if (w.fahrzeug) {
      for (const f of liste(w.fahrzeug.fahrzeuge)) if (wagen.has(f.id)) f.verfuegbar = b.ab > 0 ? [{ von: 0, bis: b.ab }] : [];
      // la Zuordnung du véhicule à une personne absente ne le bloque plus (sinon son équipe resterait sans véhicule à tort)
      w.fahrzeug.belegt = liste(w.fahrzeug.belegt).filter((z) => !(z.personId && personen.has(z.personId) && (!E.some((e) => e.art === "person" && e.ref === z.personId && e.tag) || abwesendVon(b, E, z.personId).some((s) => z.segment.von < s.bis && s.von < z.segment.bis))));
    }
    if (w.betten && Array.isArray(w.betten.unterkuenfte)) w.betten.unterkuenfte = w.betten.unterkuenfte.filter((u) => !haeuser.has(u && u.id));
  } });
  // les outils (fonctions) ne survivent pas à la copie JSON : on remet ceux de la lecture
  if (welt.betten && quelle.welt.betten) welt.betten.werkzeuge = quelle.welt.betten.werkzeuge;
  const pruef = { ...quelle.pruef };
  for (const n of neu) pruef[n.engagementId] = { fahrzeug: n.fahrzeug ? { geprueft: true } : { geprueft: false, grund: "kein Fahrzeug angefragt" }, bett: { geprueft: false, grund: "keine Unterkunft angefragt" }, material: { geprueft: false, grund: "kein Material angefragt" } };
  return { welt, a: quelle.a, pruef, weg, neu, loesen: liste(X.loesen), absagen, setzen };
}

/** Les conducteurs des équipes changées, relus avec les vrais permis. → true s'il faut recalculer. */
function fahrerNeu(b, k, g, betroffen) {
  if (!k.welt.fahrzeug) return false;
  let neu = false;
  for (const e of k.welt.engagements) {
    const ist = e.fahrzeug && Array.isArray(e.fahrzeug.fahrer);
    if (!e.fahrzeug || !betroffen.has(e.engagementId) || (!ist && !k.neu.some((n) => n.engagementId === e.engagementId))) continue;
    const team = [...new Set(g.personal.zuteilungen.filter((z) => z.engagementId === e.engagementId).map((z) => z.ressourceId))];
    if (!team.length) { e.fahrzeug.fahrer = [{ personId: null, fuehrerschein: "unbekannt" }]; neu = true; continue; }
    const fs = b.stand.fuehrerscheine && typeof b.stand.fuehrerscheine === "object" ? b.stand.fuehrerscheine : null;
    e.fahrzeug.fahrer = fahrerAusApp({ personIds: team, fuehrerscheine: fs, bis: e.segment.bis }, v2Werkzeuge()); neu = true;
  }
  return neu;
}

// ------------------------------------------------------------
//  ③ LE CALCUL (un générateur : il demande `gesamtPruefen(welt)` à celui qui le conduit — page, Worker ou banc)
// ------------------------------------------------------------
/** La durée d'une Schicht pour UNE personne. P6 (`netto`) : sans la Pause, comme SIM-KERN et « Baustellen » ; sinon la durée entière. */
export const dauerVon = (b, segment) => (b.netto ? arbzgArbeitsMinuten(segment.bis - segment.von) : segment.bis - segment.von);
const plaetze = (x) => liste(x.posten).reduce((s, p) => s + (Number(p.anzahl) || 0), 0), minutenJe = (b, x) => plaetze(x) * dauerVon(b, x.segment);
const fehltLesbar = (t) => (/: nicht freigegeben$/.test(t) ? txt(t).replace(/^\d+ × /, "") : txt(t)).replace(/ × (?:Unterkunft|Material|Fahrzeug): (?:zulässiges )?/, " × ").replace(/^(\d+) × (\d{3})$/, (_, n, c) => `${n} × ${funktionText(c)}`);

function* ablauf(b, ereignisse, eingriff = null) {
  const E = liste(ereignisse);
  if (!b.l.g) b.l.g = yield b.l.welt;                         // « vorher » : une fois par semaine lue
  const k = kopieMit(b, E, eingriff);
  const personen = new Set(E.filter((e) => e.art === "person").map((e) => e.ref));
  const planWeg = new Map(b.offeneBedarfe.map((x) => [x.engagementId, teamPlan(b, x.engagementId).filter((id) => personen.has(id) && fehltAb(b, E, id, x.segment.von))]));
  let g = yield k.welt;
  const geaendert = new Set([...[...planWeg].filter(([, l]) => l.length).map(([id]) => id), ...k.neu.map((n) => n.engagementId), ...k.loesen.map((x) => x.eid)]);
  if (fahrerNeu(b, k, g, geaendert)) g = yield k.welt;
  return auswerten(b, E, k, g, planWeg);
}

/** Qui resterait libre pour ce nouvel Auftrag une fois tout affecté : admissible pour un de ses postes, sans autre Schicht à moins de 11 Std. (C2-KONZEPT-RECHTE P3, §7.9) ; null = non lu. */
function reserveFuer(L, x) {
  const v = L.g.personal.verdikte.find((y) => y.engagementId === x.engagementId), teams = v && v.detail && v.detail.teams;
  if (!Array.isArray(teams)) return null;
  const ok = new Set(teams.flatMap((t) => liste(t.posten)).flatMap((p) => liste(p.kandidaten)).filter((c) => c.zulaessig).map((c) => c.ressourceId));
  for (const z of L.g.personal.zuteilungen) if (z.engagementId === x.engagementId || (z.segment.von < x.segment.bis + 660 && x.segment.von < z.segment.bis + 660)) ok.delete(z.ressourceId);
  return ok.size;
}

function auswerten(b, E, k, g, planWeg) {
  const vorL = b.l, nachL = { ...b.l, a: k.a, g, pruef: k.pruef, welt: k.welt };
  //  Ce qui manque VRAIMENT (gesamt.js `luecken`) : une place libre dans la maison n'est pas un lit manquant, seulement à attribuer.
  const mangel = (L, x) => { const je = L.g.jeEngagement.find((y) => y.engagementId === x.engagementId), v = verdikt(L, x), bett = je && liste(je.luecken).some((f) => f.domaene === "bett");
    return v ? [...new Set(v.fehlend.filter((t) => bett || !/ × Unterkunft: Bett$/.test(t)).map((t) => textFuer(t, b.leser)).filter(Boolean).map(fehltLesbar))] : []; };
  //  La réserve du moteur pour chaque remplaçant proposé (« Verfügbarkeit nicht erklärt », « kein Nachweis … erfasst ») : dite, jamais tue.
  const vorbehalt = (id, rid) => { const v = nachL.g.personal.verdikte.find((y) => y.engagementId === id);
    for (const t of liste(v && v.detail && v.detail.teams)) for (const p of t.posten) if (p.ressourceId === rid && (!p.fest || k.setzen.some((s) => s.rid === rid && s.eid === id))) { const k = p.kandidaten.find((y) => y.ressourceId === rid); return k ? txt(textFuer(k.text, b.leser)).replace("fiktiver Verstärker: ", "").replace(/für (\d{3})\b/g, (_, c) => `für ${funktionText(c)}`) : ""; }
    return ""; };
  const verdikt = (L, x) => { const v = L.g.personal.verdikte.find((y) => y.engagementId === x.engagementId); return v ? anzeigeEcht(v, L.a, x, L) : null; };
  const team = (G, id) => G.personal.zuteilungen.filter((z) => z.engagementId === id);
  const wagen = (G, id) => { const z = G.fahrzeug ? G.fahrzeug.zuteilungen.find((y) => y.engagementId === id) : null; return z ? z.ressourceId : null; };
  const frist = E.find((e) => e.art === "frist") || null, jeArt = (art) => E.filter((e) => e.art === art);
  //  Les heures qu'une Schicht impossible perd : toutes (équipe indivisible) ; P5, « die anderen arbeiten weiter » : seulement les postes vides, si rien d'autre ne manque.
  const ausfallMinuten = (L, x) => {
    const voll = minutenJe(b, x), je = b.teilbar && L.g.jeEngagement.find((y) => y.engagementId === x.engagementId); if (!je || je.blockiert.some((d) => d !== "personal")) return voll;
    const n = liste(je.luecken).filter((f) => f.domaene === "personal").reduce((s, f) => s + (Number(f.anzahl) || 0), 0); return n ? Math.min(voll, n * dauerVon(b, x.segment)) : voll;
  };
  const zeilen = [], roh = { g, k, je: new Map() }, neuFest = (z, eid) => z.fest && k.setzen.some((s) => s.eid === eid && s.rid === z.ressourceId);   // posé par l'option : un remplaçant comme un autre
  const alle = [...b.gezeigt, ...k.neu], verdeckt = b.offeneBedarfe.length - b.gezeigt.length;
  for (const x of alle) {
    const istNeu = !!x._ereignis, id = x.engagementId, vor = istNeu ? null : verdikt(vorL, x), minuten = minutenJe(b, x);
    const grund = { id, wo: x.baustelle, wann: mitJahr(x.segment), von: x.segment.von, minuten, vorher: istNeu ? "neu" : vor ? vor.zustand : null };
    if (k.weg.has(id)) { zeilen.push({ ...grund, nachher: "entfaellt", weg: [], ersatz: [], frei: teamPlan(b, id).filter((r) => !(planWeg.get(id) || []).includes(r)).map((r) => nameVon(b, r)), vorbehalt: [], fehlt: [], ursachen: [...jeArt("baustelle").filter((e) => e.ref === x.baustelle).map((e) => e.id), ...(istNeu ? [x._ereignis] : [])], entscheidung: null, fahrzeug: null, ...(k.absagen.has(id) ? { abgesagt: true } : {}) });
      roh.je.set(id, { segment: x.segment, weg: planWeg.get(id) || [], ersatz: [], wechselt: [], frei: teamPlan(b, id).filter((r) => !(planWeg.get(id) || []).includes(r)) }); continue; }
    const nach = verdikt(nachL, x); if (!nach) continue;
    let nachher = nach.zustand;
    const vorher = new Set(istNeu ? [] : team(vorL.g, id).map((z) => z.ressourceId)), dazu = [...new Set(team(g, id).filter((z) => !z.fest || neuFest(z, id)).map((z) => z.ressourceId))];
    //  Une personne DÉJÀ absente dans l'app : la lecture lui a déjà trouvé quelqu'un, avant même la Probe. Il compte comme son Ersatz (sinon « Fehlt » sans personne).
    const wegIds = planWeg.get(id) || [], rolleSchonWeg = new Set(liste(vorL.a.eingabe.zuteilungen).filter((z) => z.engagementId === id && wegIds.includes(z.ressourceId) && !vorher.has(z.ressourceId)).map((z) => String(z.rolle)));
    const schonErsetzt = (r) => rolleSchonWeg.size > 0 && team(g, id).some((z) => z.ressourceId === r && (!z.fest || neuFest(z, id)) && rolleSchonWeg.has(String(z.rolle)));
    const weg = wegIds, ersatzIds = dazu.filter((r) => !vorher.has(r) || schonErsetzt(r)), fehlt = mangel(nachL, x), da = new Set(team(g, id).map((z) => z.ressourceId)), wechselt = k.loesen.filter((y) => y.eid === id && !da.has(y.rid)).map((y) => y.rid), offenerPosten = dazu.length > 0 || fehlt.length > 0;
    const vw = istNeu ? null : wagen(vorL.g, id), nw = wagen(g, id), wagenNeu = !istNeu && vw !== nw && jeArt("fahrzeug").some((e) => e.ref === vw);
    let entscheidung = null;
    if (frist && (offenerPosten || wagenNeu)) {
      const bis = x.segment.von - frist.ref * 60;
      entscheidung = { bis, text: uhrText(bis), vorbei: bis < b.ab };
      if (entscheidung.vorbei) nachher = "nicht_moeglich";
    }
    const vorFehlt = istNeu ? [] : mangel(vorL, x), mehrFehlt = fehlt.some((t) => !vorFehlt.includes(t));   // un lit perdu laisse « zu bestätigen » : le manque se dit quand même
    const anders = istNeu || nachher !== grund.vorher || weg.length > 0 || wagenNeu || mehrFehlt || !!entscheidung || wechselt.length > 0;
    if (!anders) continue;
    const ursachen = [
      ...(istNeu ? [x._ereignis] : []),
      ...jeArt("person").filter((e) => weg.includes(e.ref)).map((e) => e.id),
      ...jeArt("nachweis").filter((e) => { const [r, f] = String(e.ref).split("|"); return liste(vorL.a.eingabe.zuteilungen).some((z) => z.engagementId === id && z.ressourceId === r && z.rolle === f); }).map((e) => e.id),
      ...jeArt("fahrzeug").filter((e) => e.ref === vw).map((e) => e.id),
      ...jeArt("bett").filter((e) => { const u = b.stand.unterkuenfte.find((y) => y && y.id === e.ref); return u && gleich(u.baustelle, x.baustelle); }).map((e) => e.id),
      ...(entscheidung ? [frist.id] : []),
    ];
    const fz = nw && k.welt.fahrzeug ? k.welt.fahrzeug.fahrzeuge.find((f) => f.id === nw) : null, kz = fz ? txt(fz.eigenschaften.kennzeichen) : "";
    const zeigtErsatz = weg.length > 0 || istNeu || wechselt.length > 0;
    roh.je.set(id, { segment: x.segment, weg, ersatz: zeigtErsatz || nachher !== grund.vorher ? ersatzIds : [], wechselt, frei: [] });
    zeilen.push({ ...grund, ...(istNeu ? { auftrag: x._ereignis, reserve: reserveFuer(nachL, x) } : {}), nachher, weg: weg.map((r) => nameVon(b, r)), ...(wechselt.length ? { wechselt: wechselt.map((r) => nameVon(b, r)) } : {}), ersatz: zeigtErsatz || nachher !== grund.vorher ? ersatzIds.map((r) => nameVon(b, r)) : [], frei: [],
      vorbehalt: zeigtErsatz ? ersatzIds.map((r) => [nameVon(b, r), vorbehalt(id, r)]).filter((y) => y[1]).map((y) => y.join(": ")) : [],
      fehlt, ursachen, ...(b.teilbar && nachher === "nicht_moeglich" && !(entscheidung && entscheidung.vorbei) && ausfallMinuten(nachL, x) < minuten ? { teil: { offen: ausfallMinuten(nachL, x), ganz: minuten } } : {}), folge: !ursachen.length, entscheidung, fahrzeug: wagenNeu ? (kz && kz !== nw ? kz : nw ? "ein anderes Fahrzeug" : null) : null });
  }
  zeilen.sort((x, y) => x.von - y.von || x.wo.localeCompare(y.wo, "de"));
  const nachVon = new Map(zeilen.map((z) => [z.id, z.nachher]));
  const summe = (feld) => {
    const s = { schichten: 0, minuten: 0, nichtMoeglich: 0, minutenNichtMoeglich: 0 };
    for (const x of feld === "vorher" ? b.gezeigt : alle) {
      const v = verdikt(vorL, x), z = feld === "vorher" ? (v ? v.zustand : null) : nachVon.get(x.engagementId) || (v ? v.zustand : null);
      if (z === "entfaellt") continue;
      s.schichten += 1; s.minuten += minutenJe(b, x);
      if (z === "nicht_moeglich") { s.nichtMoeglich += 1; s.minutenNichtMoeglich += ausfallMinuten(feld === "vorher" ? vorL : nachL, x); }
    }
    return { ...s, stunden: stundenText(s.minuten), stundenNichtMoeglich: stundenText(s.minutenNichtMoeglich) };
  };
  const w = { gelesen: true, von: b.von, bis: b.bis, l: b.l, tafel: b.tafel, profil: b.profil, selbst: b.selbst };
  const hinweise = [];
  if (!g.personal.suche.vollstaendig || !b.l.g.personal.suche.vollstaendig) hinweise.push("Die Suche wurde wegen der Größe abgebrochen: es kann noch bessere Lösungen geben.");
  if (verdeckt) hinweise.push("Baustellen ohne Berechtigung werden mitgerechnet, aber nicht gezeigt.");
  if (b.unklar) hinweise.push("Ein Name aus dem Plan steht mehrmals in den Stammdaten. Bitte im Wochenplan die richtige Person wählen. So lange wird für diese Zeit keine von beiden vorgeschlagen.");
  const d = doppelt(w).map((t) => textFuer(t, b.leser)).filter(Boolean); if (d.length) hinweise.push(`Im Plan ist jemand doppelt eingeteilt: ${d.join("; ")}. Nur eine Einteilung zählt.`);
  const erg = { ereignisse: E, zeilen, unveraendert: alle.length - zeilen.length, vorher: summe("vorher"), nachher: summe("nachher"), nichtGelesen: nichtGelesen(w), hinweise, schreibt: false, kopie: true };
  Object.defineProperty(erg, "roh", { enumerable: false, value: roh });   // pour les options (P2) : ids et résultat du moteur, jamais à l'écran
  return erg;
}

/** P4 : l'état de chaque Schicht visible de la semaine lue, sans aucun événement — le même verdict que Lage, sans passer par le cache de `lauf`. */
export async function zustaendeAsync(b, rechnen) {
  if (!b.l.g) b.l.g = await rechnen(b.l.welt);
  return b.gezeigt.map((x) => { const v = b.l.g.personal.verdikte.find((y) => y.engagementId === x.engagementId), a = v ? anzeigeEcht(v, b.l.a, x, b.l) : null; return { wo: x.baustelle, wann: mitJahr(x.segment), zustand: a ? a.zustand : null }; });
}

const NICHT_RECHENBAR = "Für diese Auswahl kann die Simulation nicht rechnen. Nichts wird angenommen.";
/** Dans la page (bancs, petites semaines). */
export function durchspielen(b, ereignisse, { rechnen = gesamtPruefen, eingriff = null } = {}) {
  if (!b || !b.gelesen || !liste(ereignisse).length) return null;
  try { const it = ablauf(b, ereignisse, eingriff); let s = it.next(); while (!s.done) s = it.next(rechnen(s.value)); return s.value; } catch { return { fehler: NICHT_RECHENBAR, ereignisse, zeilen: [] }; }
}
/** Le même calcul, conduit par une fonction asynchrone (Worker) : l'écran reste libre. */
export async function durchspielenAsync(b, ereignisse, rechnen, eingriff = null) {
  if (!b || !b.gelesen || !liste(ereignisse).length) return null;
  try { const it = ablauf(b, ereignisse, eingriff); let s = it.next(); while (!s.done) s = it.next(await rechnen(s.value)); return s.value; } catch { return { fehler: NICHT_RECHENBAR, ereignisse, zeilen: [] }; }
}
