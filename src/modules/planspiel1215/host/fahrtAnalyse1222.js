// ============================================================
//  PLANSPIEL · C2-KONZEPT-RESTE P12 (22.12.2026) — LES PROPOSITIONS DE COVOITURAGE TIENNENT-ELLES ENCORE ? (concept V2, R58). Clé
//  planspiel:fahrt_analyse_1222 (AUS : jamais chargé). AUCUN moteur neuf : le calcul est celui de l'écran Fahrgemeinschaft
//  (`fgAnalyse`, `baustellenMitBedarf`), rejoué sur les données d'aujourd'hui. Ce fichier compare avec ce qui est enregistré :
//   · la dernière analyse enregistrée, son heure et qui l'a lancée (Verlauf) ; pas trouvé → « nicht gespeichert », jamais deviné ;
//   · le nouveau calcul, même si la Baustelle et le jour n'ont pas changé, et ce qui diffère : Fahrer, Mitfahrer, Fahrzeug ;
//   · une proposition n'est jamais une confirmation : les trajets confirmés viennent seulement de leur propre liste.
//  PUR : `heute` et les données sont passés ; rien n'est lu, écrit ni enregistré ici.
// ============================================================
import { baustellenMitBedarf, fgAnalyse } from "../../fahrgemeinschaft/logic.js";
import { slugig } from "../../fahrgemeinschaft/glocken.js";
import { baustellenAdresse } from "../../../lib/baustellen-adresse.js";

const liste = (x) => (Array.isArray(x) ? x : []);
const istObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const txt = (v) => (v == null ? "" : String(v)).trim();
const tag = (v) => (/^\d{4}-\d{2}-\d{2}/.test(txt(v)) ? txt(v).slice(0, 10) : "");
const plus = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
export const TAGE_VORAUS = 7;

/** Les personnes prévues ce jour-là, comme l'écran les prend (une Schicht annulée est écartée par `fgAnalyse`). */
export function tagEintraege(weeks, iso, { weekEinsaetze, tagIso }) {
  const out = [];
  for (const w of liste(weeks)) for (const e of weekEinsaetze(w)) if (txt(e.name) && tagIso(w.monday, e.tag) === iso) out.push({ name: e.name, baustelle: e.baustelle, von: e.von || "", bis: e.bis || "", status: e.status || "" });
  return out;
}

/** Les jours à venir où l'on roule à plusieurs, ou pour lesquels une proposition est enregistrée ; demain d'abord s'il en fait partie. */
export function fahrtTage(d, heute) {
  const vor = liste(d.wert && d.wert.vorschlaege).filter((v) => istObj(v) && txt(v.status || "Vorschlag") === "Vorschlag"), tage = [];
  for (let i = 0; i < TAGE_VORAUS; i += 1) {
    const t = plus(heute, i), orte = new Map();
    for (const b of baustellenMitBedarf({ weeks: d.weeks, datumIso: t })) orte.set(slugig(b.baustelle), b.baustelle);
    for (const v of vor) if (tag(v.datum) === t && txt(v.baustelle) && !orte.has(slugig(v.baustelle))) orte.set(slugig(v.baustelle), txt(v.baustelle));
    if (orte.size) tage.push({ tag: t, orte: [...orte.values()].sort() });
  }
  const morgen = plus(heute, 1);
  return { tage, start: (tage.find((x) => x.tag === morgen) || tage.find((x) => x.tag > heute) || tage[0] || { tag: null }).tag };
}

/** La dernière analyse enregistrée pour ce jour et cette Baustelle : { gab, zeit, ausloeser }. L'app garde qui a lancé l'analyse dans le Verlauf : pas trouvé → « nicht gespeichert », Verlauf non lu → « nicht gelesen ». */
export function letzteAnalyse(d, iso, ort) {
  const w = istObj(d.wert) ? d.wert : {}, staende = istObj(w.staende) ? w.staende : {}, eigene = liste(w.vorschlaege).filter((v) => istObj(v) && tag(v.datum) === iso && slugig(v.baustelle) === slugig(ort));
  const e = liste(d.verlauf).filter((x) => istObj(x) && x.aktion === "vorschlaege_berechnet" && istObj(x.details) && tag(x.details.datum) === iso && slugig(x.details.baustelle) === slugig(ort))
    .sort((a, b) => (Date.parse(b.ts) || 0) - (Date.parse(a.ts) || 0))[0] || null;
  const zeit = (e && e.ts) || staende[`${iso}|${slugig(ort)}`] || (eigene.map((v) => txt(v.ts)).filter(Boolean).sort().pop()) || null;
  return { gab: !!(e || zeit || eigene.length), zeit, ausloeser: (e && txt(e.akteur)) || (Array.isArray(d.verlauf) && !d.verlauf.unvollstaendig ? "nicht gespeichert" : "nicht gelesen") };
}

const wagen = (v) => ({ fahrer: { id: txt(v.fahrer && v.fahrer.maId), name: txt(v.fahrer && v.fahrer.name) }, mitfahrer: liste(v.mitfahrer).filter(istObj).map((m) => ({ id: txt(m.maId), name: txt(m.name) })), plaetze: Number(v.plaetze) > 0 ? Number(v.plaetze) : null, fahrzeugId: txt(v.fahrzeugId), kennzeichen: txt(v.kennzeichen), privat: v.fahrzeugArt === "privat" || v.fahrzeugId === "privat" });
const wer = (p) => p.id || p.name.toLowerCase();
const gleich = (a, b) => JSON.stringify([...a].sort()) === JSON.stringify([...b].sort());

/** Ce qui diffère entre l'enregistré et le nouveau calcul : ["Fahrer","Mitfahrer","Fahrzeug"]. Un véhicule que l'ancienne proposition ne nomme pas ne compte pas. */
export function unterschiede(alt, neu) {
  const out = [];
  if (!gleich(alt.map((x) => wer(x.fahrer)), neu.map((x) => wer(x.fahrer)))) out.push("Fahrer");
  if (!gleich(alt.flatMap((x) => x.mitfahrer.map(wer)), neu.flatMap((x) => x.mitfahrer.map(wer)))) out.push("Mitfahrer");
  if (alt.some((x) => { const n = x.fahrzeugId && neu.find((y) => wer(y.fahrer) === wer(x.fahrer)); return n && n.fahrzeugId && n.fahrzeugId !== x.fahrzeugId; })) out.push("Fahrzeug");
  return out;
}

/**
 * Le nouveau calcul d'un jour et d'une Baustelle, sur les données lues maintenant. `ohneFahrer` : personnes qui ne conduisent pas (l'essai) ;
 * elles restent passagers. → { letzte, alt, neu, anders, stand: "nie"|"gleich"|"anders", einzeln, gruppen, schonUnterwegs, versorgt (tous ont déjà un trajet), bestaetigt }
 */
export function fahrtRechnen(d, iso, ort, { ohneFahrer = [], regeln }) {
  const ist = (e) => txt(e.baustelle).toLowerCase() === txt(ort).toLowerCase(), scheine = { ...(istObj(d.fuehrerscheine) ? d.fuehrerscheine : {}) };
  for (const id of ohneFahrer) delete scheine[id];
  const fg = liste(d.fahrgemeinschaften).filter(istObj), fest = fg.filter((f) => f.status === "Bestätigt");
  const unterwegs = [...liste(d.fahrten), ...fest.map((f) => ({ datum: f.datum, baustelle: f.baustelle, fahrerId: f.fahrer && f.fahrer.maId, fahrerName: f.fahrer && f.fahrer.name, mitfahrer: f.mitfahrer || [] }))];
  const r = fgAnalyse({ datum: iso, baustelle: ort, baustellenAdr: baustellenAdresse(d.baustellenAdr, ort), eintraege: tagEintraege(d.weeks, iso, regeln).filter(ist), mitarbeiter: d.mitarbeiter, unterkuenfte: liste(d.unterkuenfte), fuehrerscheine: scheine,
    zuordnungen: liste(d.zuordnungen), fahrzeuge: liste(d.fahrzeuge), fahrten: unterwegs, regeln: d.fgRegeln, dist: typeof d.dist === "function" ? d.dist : () => null, sperreFn: regeln.sperre, fruehereFahrgemeinschaften: fg });
  const alt = liste(d.wert && d.wert.vorschlaege).filter((v) => istObj(v) && tag(v.datum) === iso && slugig(v.baustelle) === slugig(ort) && txt(v.status || "Vorschlag") === "Vorschlag").map(wagen);
  const neu = r.vorschlaege.map(wagen), letzte = letzteAnalyse(d, iso, ort), anders = letzte.gab ? unterschiede(alt, neu) : [];
  const einzeln = [...r.alleine, ...r.adressePruefen].map((p) => ({ name: txt(p.name), grund: txt(p.grund) })), gruppen = r.ohneFahrer.map((g) => ({ namen: g.mitglieder.map((m) => txt(m.name)), grund: txt(g.grund) }));
  return { letzte, alt, neu, anders, stand: !letzte.gab ? "nie" : anders.length ? "anders" : "gleich", einzeln, gruppen, schonUnterwegs: r.bereitsUnterwegs.length, versorgt: r.bereitsUnterwegs.length > 0 && !neu.length && !einzeln.length && !gruppen.length, bestaetigt: fest.filter((f) => tag(f.datum) === iso && slugig(f.baustelle) === slugig(ort)).length };
}

/** Le verdict en une phrase, le même dans l'ancienne ville et dans la page (planspielFassung/fahrt). */
export function fahrtSatz(r) {
  if (r.stand === "nie") return r.versorgt ? "Alle haben an diesem Tag schon eine Fahrt." : "Für diesen Tag wurde noch nichts gerechnet.";
  if (r.stand === "gleich") return "Der gespeicherte Vorschlag passt noch.";
  if (!r.neu.length) return `Der gespeicherte Vorschlag passt nicht mehr: ${r.versorgt ? "Alle haben schon eine Fahrt" : "Zurzeit ergibt sich keine gemeinsame Fahrt"}.`;
  if (!r.alt.length) return "Seit der letzten Analyse ist eine gemeinsame Fahrt möglich geworden.";
  return `Der gespeicherte Vorschlag passt nicht mehr: ${r.anders.join(" und ")} ${r.anders.length === 1 && r.anders[0] === "Fahrzeug" ? "hat" : "haben"} sich geändert.`;
}
