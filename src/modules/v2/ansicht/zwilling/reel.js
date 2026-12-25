// ============================================================
//  V2 · ÉCRANS · F28 C2-ZWILLING-REEL (compte 2, 19.12.2026) · reel.js — le modèle PUR des modes « Unternehmen » et
//  « Karte und Abhängigkeiten » du Digitaler Zwilling (concept 10.3, l. 779 et 781) sur la LECTURE RÉELLE existante,
//  sous la clé concept:v2_zwilling_reel_1219 (AUS : les deux modes restent l'exercice fictif, à l'octet).
//  Audit : docs/plan-1217/audit/AUDIT-09-10.md, lot P-E.
//
//  Sources, TOUTES déjà lues par l'app (aucune lecture réseau ici, aucune écriture) :
//   · le plan, les Stammdaten, les disponibilités, les parts du relais (Fuhrpark, Unterkünfte, Material…) : appStand()
//     (anschluss/appStand.js, clé concept:v2_echte_daten_1217) ;
//   · le calcul : anschluss/echt.js `lauf` (gesamtPruefen, tous domaines, juges SANS PAIE) — appelé, jamais modifié ;
//   · les échéances : la réponse de zwilling_buero_offen_lesen (migration 20261218510000, clé concept:v2_zwilling_echt_1218),
//     faits ouverts avec `frist` (date) — passée en argument ;
//   · les adresses de chantier : stammdaten.baustellenAdr / baustellenAdrFelder par lib/baustellen-adresse.js (pur).
//  Une source absente → « nicht gelesen » avec sa raison, jamais 0 ni une valeur supposée.
//  Jamais de ville ni d'adresse pour un Mitarbeiter : seules les adresses de CHANTIER et d'UNTERKUNFT sont lues ; les
//  champs d'adresse des fiches personnes ne sont jamais touchés. Jamais de paie, jamais de motif d'absence (sicht.js).
//  PUR : aucune horloge (`jetzt`, minute epoch, et `heute` sont passés par l'écran).
// ============================================================
import { lauf, anzeigeEcht, segmentText, montagVon } from "../../anschluss/echt.js";
import { verdiktFuerLeser, verweigertText } from "../../anschluss/sicht.js"; import { schalterAn } from "../../../../lib/schalterKarte.js";   // I160b : fix:sicht_reel_leser_1219 (AUS : la Karte d'avant, à l'octet)
export const SICHT_REEL_LESER = "fix:sicht_reel_leser_1219"; export const sichtReelLeserAn = () => { try { return schalterAn(SICHT_REEL_LESER) === true; } catch { return false; } };
import { gesamtPruefen, variante } from "../../szenario/gesamt.js";
import { hausAktiv } from "../../ressourcen/betten.js";
import { berlinTeile, plusTage, istIsoTag } from "../../kern/index.js";
import { baustellenAdresseFelder } from "../../../../lib/baustellen-adresse.js"; import { datumAnzeigeAn } from "../datumAnzeige.js"; import { anzeigeDatum } from "../../zeit/anzeigeDatum.js";   // I163e : fix:datum_anzeige_1219 (AUS : « Fr 18.12. » comme avant)

const txt = (v) => (v == null ? "" : String(v)).trim();
const liste = (v) => (Array.isArray(v) ? v : []);
const gleich = (a, b) => txt(a).toLowerCase() === txt(b).toLowerCase();
const RANG = { bereit: 0, zu_bestaetigen: 1, nicht_moeglich: 2 };
const schlechter = (a, b) => ((RANG[b] ?? 1) > (RANG[a] ?? 1) ? b : a);

// ---------------------------------------------------------------- valeurs par défaut (sources dans la fiche)
/** « Les services à tenir dans les prochaines heures » (10.3, l. 779) : un jour et une nuit, soit les deux Schichten
 *  types du plan (06–14 et 22–06). */
export const DIENSTE_STUNDEN = 24;
/** « Options expirant bientôt » : 48 Std., la règle de réponse de la maison (lib/antwortzeit.js ANTWORT_FRIST_WERKSTUNDEN). */
export const FRIST_BALD_STUNDEN = 48;

export const ECHT_SATZ = "Echter Plan, wie er in dieser Sitzung geladen ist · nur lesen, nichts wird geändert";
export const NICHT_GELADEN = "Nicht gelesen: der Wochenplan ist in dieser Sitzung nicht geladen. Öffne den Wochenplan, dann kommt diese Ansicht von selbst.";

/** Le plan est-il chargé ? */
export const planGeladen = (stand) => !!(stand && Array.isArray(stand.weeks) && stand.weeks.length);

/** La lecture entière de cette semaine, pour « Bestätigte Stunden » (StundenSeit1225.jsx) ; null : pas chargée. */
export { segmentText };
export const laufWoche = (stand, heute) => (planGeladen(stand) && istIsoTag(heute) ? laufHeute(stand, heute) : null);

/** La lecture de la semaine qui CONTIENT aujourd'hui (pas celle affichée au Wochenplan). */
function laufHeute(stand, heute) {
  return lauf({ ...stand, week: null }, { heute });
}

/** Les jours de [heute, bisTag] qu'aucune semaine chargée ne couvre (Berlin). */
function tageOhneWoche(weeks, heute, bisTag) {
  const mo = liste(weeks).map(montagVon).filter(Boolean);
  const out = [];
  for (let t = heute; t <= bisTag; t = plusTage(t, 1)) if (!mo.some((m) => m <= t && t <= plusTage(m, 6))) out.push(t);
  return out;
}

export const tagKurz = (iso) => { const [y, m, d] = String(iso).split("-"); return y && m && d ? `${["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"][new Date(Date.UTC(+y, m - 1, +d)).getUTCDay()]} ${datumAnzeigeAn() === true && /^\d{4}-\d{2}-\d{2}$/.test(String(iso)) ? anzeigeDatum(String(iso)) : `${d}.${m}.`}` : String(iso || ""); };   // I163e : AN → « Fr 18.12.2026 »

// ---------------------------------------------------------------- Unternehmen (l. 779)
/**
 * Les services des prochaines heures, les points uniques de rupture, l'empreinte « seit deinem letzten Besuch ».
 * @param stand  appStand() (ou null)
 * @param o.jetzt minute epoch ; o.heute « AAAA-MM-JJ » (Berlin) ; o.leser le lecteur (sicht.js) ; o.stunden l'horizon
 */
export function unternehmenEcht(stand, { jetzt, heute, leser = null, stunden = DIENSTE_STUNDEN, spaeter = false } = {}) {   // `spaeter` (proben1223.js) : les probes sont rendues à faire, pas faites
  if (!planGeladen(stand)) return { gelesen: false, grund: NICHT_GELADEN };
  if (!(leser && leser.darf && leser.darf.plan)) return { gelesen: true, verweigert: true, text: verweigertText(leser) };
  if (!Number.isInteger(jetzt) || !istIsoTag(heute)) return { gelesen: false, grund: "Nicht gelesen: die Uhrzeit fehlt." };
  const bis = jetzt + stunden * 60;
  const l = laufHeute(stand, heute);
  const bedarfe = liste(l.a.eingabe.bedarfe).filter((b) => b.segment && b.segment.bis > jetzt && b.segment.von < bis)
    .sort((x, y) => x.segment.von - y.segment.von || (x.baustelle < y.baustelle ? -1 : 1));
  const ids = new Set(bedarfe.map((b) => b.engagementId));
  const anzeige = new Map(liste(l.a.eingabe.ressourcen).map((x) => [x.id, (x.eigenschaften && x.eigenschaften.anzeige) || x.id]));
  const dienste = bedarfe.map((b) => {
    const v = l.r.verdikte.find((x) => x.engagementId === b.engagementId);
    const a = v ? verdiktFuerLeser(anzeigeEcht(v, l.a, b, l), leser) : null;
    return { id: b.engagementId, baustelle: txt(b.baustelle) || "—", zeit: segmentText(b.segment), zustand: a ? a.zustand : "zu_bestaetigen",
      zeile: a ? a.zeile : "nicht gelesen", fehlend: a ? a.fehlend : [], team: `Team ${b.posten.map((p) => p.funktion).join(" + ")}` };
  });
  // points uniques : une personne ou un véhicule de ces services retiré SEUL → un de ces services devient pire
  const basis = new Map(l.g.jeEngagement.map((x) => [x.engagementId, x.zustand]));
  const personen = [...new Set(liste(l.a.eingabe.zuteilungen).filter((z) => ids.has(z.engagementId) && !z.zweitfunktion).map((z) => z.ressourceId))].sort();
  const fzVerdikte = l.g.fahrzeug && Array.isArray(l.g.fahrzeug.verdikte) ? l.g.fahrzeug.verdikte : [];
  const fahrzeuge = leser.darf.fuhrpark ? [...new Set(fzVerdikte.filter((v) => ids.has(v.engagementId)).map((v) => v.fahrzeugId).filter(Boolean))].sort() : [];
  const fzName = (id) => { const f = liste(l.welt.fahrzeug && l.welt.fahrzeug.fahrzeuge).find((x) => x.id === id); return txt(f && (f.kennzeichen || f.name)) || id; };
  const weltOhne = (id, art) => variante(l.welt, art === "fahrzeug" ? { ohneFahrzeuge: [id] } : { ohneRessourcen: [id] });
  const urteil = (x, id, art) => {
    const faellt = x.jeEngagement.filter((e) => ids.has(e.engagementId) && RANG[e.zustand] > RANG[basis.get(e.engagementId)])
      .map((e) => txt((bedarfe.find((b) => b.engagementId === e.engagementId) || {}).baustelle) || e.engagementId);
    return faellt.length ? { id, name: art === "fahrzeug" ? fzName(id) : anzeige.get(id) || id, art: art === "fahrzeug" ? "Fahrzeug" : "Person", faellt: [...new Set(faellt)] } : null;
  };
  const auftraege = [...personen.map((id) => [id, "person"]), ...fahrzeuge.map((id) => [id, "fahrzeug"])];
  const einzelpunkte = spaeter ? null : auftraege.map(([id, art]) => urteil(gesamtPruefen(weltOhne(id, art)), id, art)).filter(Boolean);
  const ohneWoche = tageOhneWoche(stand.weeks, heute, berlinTeile(bis).tag);
  return {
    gelesen: true, stunden, dienste, einzelpunkte, ...(spaeter ? { proben: auftraege.map(([id, art]) => ({ welt: () => weltOhne(id, art), urteil: (x) => urteil(x, id, art) })) } : {}),
    nichtGelesen: ohneWoche.length ? `Nicht gelesen: ${ohneWoche.map(tagKurz).join(", ")} (Woche nicht geladen).` : null,
    fahrzeugeGeprueft: !!leser.darf.fuhrpark && !!l.welt.fahrzeug,
    abdruck: Object.fromEntries(dienste.map((d) => [d.id, d.zustand])),
    namen: Object.fromEntries(dienste.map((d) => [d.id, `${d.baustelle} · ${d.zeit}`])),
    kopie: true, schreibt: false,
  };
}

/** Les options (faits ouverts) dont l'échéance tombe dans les `stunden` prochaines heures ; les échues à part.
 *  @param antwort la réponse de zwilling_buero_offen_lesen, ou { fehler, code } ; null = pas encore lue. */
export function fristenEcht(antwort, { heute, stunden = FRIST_BALD_STUNDEN, fehlerText = () => "Nicht gelesen." } = {}) {
  if (antwort == null) return { gelesen: false, text: "Nicht gelesen." };
  if (antwort.fehler) return { gelesen: false, text: fehlerText(antwort) };
  const bisTag = plusTage(heute, Math.ceil(stunden / 24));
  const mit = liste(antwort.offen).filter((f) => f && istIsoTag(txt(f.frist).slice(0, 10)));
  const zeile = (f) => ({ id: f.id, titel: txt(f.titel), frist: txt(f.frist).slice(0, 10), schwere: f.schwere || "info" });
  const ord = (a, b) => (a.frist < b.frist ? -1 : a.frist > b.frist ? 1 : String(a.id) < String(b.id) ? -1 : 1);
  return {
    gelesen: true, stunden,
    bald: mit.filter((f) => { const d = txt(f.frist).slice(0, 10); return d >= heute && d <= bisTag; }).map(zeile).sort(ord),
    abgelaufen: mit.filter((f) => txt(f.frist).slice(0, 10) < heute).map(zeile).sort(ord),
    ohneFrist: liste(antwort.offen).length - mit.length,
    gelesenAm: antwort.gelesen_am || null,
  };
}

/** Même objet et même état : une seule ligne, avec son nombre (24.12. : trente lignes « Rechnung fehlt » poussaient tout le reste hors de l'écran).
 *  `jeTag` : par date aussi ; sinon la plus ancienne date. Le code interne en fin de titre, « (ln_fehlt) », ne se lit pas. */
export function fristenZusammen(zeilen, { jeTag = false } = {}) {
  const m = new Map();
  for (const z of zeilen) { const titel = z.titel.replace(/\s*\([a-z0-9]+(?:_[a-z0-9]+)+\)$/, ""), k = jeTag ? `${titel}|${z.frist}` : titel, da = m.get(k); if (da) { da.zahl += 1; if (z.frist < da.frist) da.frist = z.frist; } else m.set(k, { ...z, titel, zahl: 1 }); }
  return [...m.values()];
}

// ---------------------------------------------------------------- Karte und Abhängigkeiten (l. 781)
/** La distance enregistrée d'une Unterkunft (champ `entfernungKm` du module Unterkunft), sinon null. Jamais estimée. */
const kmVon = (u) => { const n = Number(String(u && u.entfernungKm != null ? u.entfernungKm : "").replace(",", ".")); return u && u.entfernungKm !== "" && u.entfernungKm != null && Number.isFinite(n) && n >= 0 ? n : null; };

/**
 * Les lieux de travail réels de la semaine, leurs points de départ (Unterkünfte rattachées, jamais un domicile) et les
 * trajets : distance enregistrée, sinon « nicht berechenbar » avec ce qui manque. Une liste d'abord (accessible).
 * @param o.heute « AAAA-MM-JJ » ; o.leser (sicht.js)
 */
export function karteEcht(stand, { heute, leser = null } = {}) {
  if (!planGeladen(stand)) return { gelesen: false, grund: NICHT_GELADEN };
  if (!(leser && leser.darf && leser.darf.plan)) return { gelesen: true, verweigert: true, text: verweigertText(leser) };
  const l = laufHeute(stand, heute);
  const anzeige = new Map(liste(l.a.eingabe.ressourcen).map((x) => [x.id, (x.eigenschaften && x.eigenschaften.anzeige) || x.id]));
  // le même état que partout (anzeigeEcht : une source obligatoire non lue → « zu bestätigen », jamais « bereit »)
  const zustand = new Map(l.r.verdikte.map((v) => [v.engagementId, sichtReelLeserAn() ? (verdiktFuerLeser(anzeigeEcht(v, l.a, null, l), leser) || {}).zustand : anzeigeEcht(v, l.a, null, l).zustand]));   // I160b (sicht-1218 ④) : clé AN → la Karte passe le MÊME filtre que les Dienste (verdiktFuerLeser), refusé → « zu_bestaetigen »
  const fzVerdikte = l.g.fahrzeug && Array.isArray(l.g.fahrzeug.verdikte) ? l.g.fahrzeug.verdikte : [];
  const fzName = (id) => { const f = liste(l.welt.fahrzeug && l.welt.fahrzeug.fahrzeuge).find((x) => x.id === id); return txt(f && (f.kennzeichen || f.name)) || id; };
  const haeuser = Array.isArray(stand.unterkuenfte) ? stand.unterkuenfte : null;
  const darfUk = !!leser.darf.unterkunft, darfFz = !!leser.darf.fuhrpark;
  const bedarfe = liste(l.a.eingabe.bedarfe).filter((b) => l.woche.has(b.engagementId));
  const namen = [...new Set(bedarfe.map((b) => txt(b.baustelle)).filter((x) => x && x !== "—"))].sort((a, b) => a.localeCompare(b, "de"));
  const orte = namen.map((name) => {
    const f = baustellenAdresseFelder(stand.sd || {}, name);
    const meine = bedarfe.filter((b) => gleich(b.baustelle, name)).sort((x, y) => x.segment.von - y.segment.von);
    // I24 : `personen` de CHAQUE Schicht (le graphe filtré par jour / service ne montre que ceux-là ; la liste ne le lit pas)
    const schichten = meine.map((b) => ({ id: b.engagementId, zeit: segmentText(b.segment), tag: berlinTeile(b.segment.von).tag,
      zustand: zustand.get(b.engagementId) || "zu_bestaetigen", funktionen: b.posten.map((p) => p.funktion),
      personen: [...new Set(liste(l.a.eingabe.zuteilungen).filter((z) => z.engagementId === b.engagementId && !z.zweitfunktion).map((z) => anzeige.get(z.ressourceId) || z.ressourceId))].sort((x, y) => x.localeCompare(y, "de")) }));
    const personen = [...new Set(liste(l.a.eingabe.zuteilungen).filter((z) => meine.some((b) => b.engagementId === z.engagementId) && !z.zweitfunktion).map((z) => z.ressourceId))]
      .map((id) => anzeige.get(id) || id).sort((a, b) => a.localeCompare(b, "de"));
    const fahrzeuge = darfFz && l.welt.fahrzeug ? [...new Set(fzVerdikte.filter((v) => meine.some((b) => b.engagementId === v.engagementId)).map((v) => v.fahrzeugId).filter(Boolean))].map(fzName).sort() : null;
    const startpunkte = !darfUk ? null : haeuser == null ? null : haeuser.filter((u) => hausAktiv(u) && gleich(u.baustelle, name)).map((u) => {
      const km = kmVon(u);
      // I175 C2-GRAPH-UK-ID (D-2) : `id` = l'id de l'Unterkunft (identité du nœud du graphe ; le nom n'identifie pas une maison)
      return { name: txt(u.name) || "Unterkunft", id: txt(u.id) || null, adresse: txt(u.adresse) || null,
        fahrt: !f.text ? "nicht berechenbar: Adresse der Baustelle fehlt" : km == null ? "nicht berechenbar: keine Entfernung bei der Unterkunft erfasst" : `${String(km).replace(".", ",")} km laut Unterkunft` };
    }).sort((a, b) => a.name.localeCompare(b.name, "de"));
    const naechste = schichten.find((s) => s.zustand !== "bereit") || null;
    return {
      id: name, ort: name, adresse: f.text || null, adresseStatus: !f.text ? "fehlt" : f.strasse && f.plz && f.ort ? "vollstaendig" : "unvollstaendig",
      schichten, zustand: schichten.reduce((s, x) => schlechter(s, x.zustand), "bereit"), personen,
      fahrzeuge, fahrzeugeText: !darfFz ? "Fahrzeug: nicht freigegeben" : !l.welt.fahrzeug ? "Fahrzeuge nicht gelesen" : null,
      startpunkte, startText: !darfUk ? "Unterkunft: nicht freigegeben" : haeuser == null ? "Unterkünfte nicht gelesen" : null,
      folge: naechste ? `${naechste.zeit}: ${naechste.zustand === "nicht_moeglich" ? "nicht möglich" : "zu bestätigen"}` : "keine offene Schicht diese Woche",
    };
  });
  return {
    gelesen: true, von: l.von, bis: l.bis, orte,
    ohneAdresse: orte.filter((o) => !o.adresse).map((o) => o.ort),
    tage: [...new Set(orte.flatMap((o) => o.schichten.map((s) => s.tag)))].sort(),
    funktionen: [...new Set(orte.flatMap((o) => o.schichten.flatMap((s) => s.funktionen)))].sort(),
    gps: false, kopie: true, schreibt: false,
  };
}

/** Le filtre de la Karte : par jour et / ou par service ; un lieu sans Schicht restante disparaît. */
export function karteFiltern(k, { tag = null, funktion = null } = {}) {
  if (!k || !k.gelesen || k.verweigert || (!tag && !funktion)) return k;
  const orte = k.orte.map((o) => ({ ...o, schichten: o.schichten.filter((s) => (!tag || s.tag === tag) && (!funktion || s.funktionen.includes(funktion))) }))
    .filter((o) => o.schichten.length);
  return { ...k, orte };
}
