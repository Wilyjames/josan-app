// ============================================================
//  V2 · L5 RÉSILIENCE (T-C, vague 2) · ruptur.js — REJEU DU RETRAIT DE CHAQUE VÉHICULE, CHAQUE LOGEMENT, CHAQUE TITULAIRE
//  (concept 8.3, 8.4, 12.1). Pour chaque ressource retirée : les engagements touchés, le dernier instant utile (avec les
//  Fristen fournies), les replis INDÉPENDANTS ; puis le classement « points de rupture », livré en DONNÉES pour l'écran futur.
//
//  Moteurs BRANCHÉS (vague 2) : la faisabilité véhicules et lits est celle de R-C (`v2/ressourcen/fahrzeug.js`
//  fahrzeugePruefen, `v2/ressourcen/betten.js` bettenPruefen) — L5 ne la recalcule pas, il la REJOUE sans la ressource.
//  Le bureau passe par `bueroAbwesenheit` (buero.js) avec la règle traegerAm INJECTÉE (elle atteint la paie).
//
//  « Un repli qui dépend de la même ressource n'est pas un repli » (8.3) : une ressource porte `eigenschaften.haengtAn`
//  (pour un véhicule, un logement) ou figure dans `abhaengig[profil]` (pour un relais de bureau). Quand on retire X, on
//  retire aussi (a) tout ce qui dépend de X, de proche en proche, et (b) tout ce qui partage une dépendance commune avec X
//  (même conducteur unique, même dépôt, même maison mère, même qualification portée par une seule personne). Ce qui n'est
//  sauvé que par (b) est listé `nurAbhaengigerErsatz` : visible, jamais compté comme repli.
//  Unités : véhicule → heures-personnes de l'équipe (union par engagement) ; logement → Personennächte ; bureau → tâches.
//  Aucun nom : seulement les identifiants reçus. PUR : kern + modell + buero + letzterMoment + moteurs R-C.
// ============================================================
import { dauer, stundenText, nacht, berlinMinuten } from "../kern/index.js";
import { liste, unbrauchbar, gemeinsameAbhaengigkeit } from "./modell.js";
import { letzterMoment } from "./letzterMoment.js";
import { bueroAbwesenheit } from "./buero.js";
import { fahrzeugePruefen } from "../ressourcen/fahrzeug.js";
import { bettenPruefen } from "../ressourcen/betten.js";

const txt = (v) => (v == null ? "" : String(v)).trim();
/** Une échéance « YYYY-MM-DD[THH:MM] » (heure de Berlin) en minutes ; sans heure : 00:00 du jour ; illisible : null. */
export function fristMinute(f) {
  const m = /^(\d{4}-\d{2}-\d{2})(?:[T ](\d{2}:\d{2}))?/.exec(txt(f));
  try { return m ? berlinMinuten(m[1], m[2] || "00:00") : null; } catch { return null; }
}

/** Ce que le retrait de `id` met hors jeu : dépendants (cascade) et ceux qui partagent une dépendance commune. */
export function wegMitGemeinsamen(ressourcen = [], id) {
  const weg = unbrauchbar(ressourcen, [id]);
  return { weg, gemeinsam: gemeinsameAbhaengigkeit(ressourcen, [id], weg) };
}

const frist = (o, engagementId) => liste(o.fristen).filter((f) => f && txt(f.engagementId) === txt(engagementId));
function moment(o, engagementId, beginn) {
  const stufen = (o.vorlauf && o.vorlauf[engagementId]) || [];
  const lm = letzterMoment({ beginn, stufen, fristen: frist(o, engagementId), jetzt: Number.isInteger(o.jetzt) ? o.jetzt : null });
  return { entscheidungBis: lm.entscheidungBis ?? null, margeMin: lm.margeMin ?? null, bindend: lm.bindend || null,
    vorlauf: stufen.length ? "gemessen" : "nicht gemessen", text: lm.text || lm.gruende };
}

// ------------------------------------------------------------------ véhicules
function fahrzeugRejeu(f, o) {
  const basis = fahrzeugePruefen(f);
  const zust = (r, e) => (liste(r.verdikte).find((v) => v.engagementId === e) || {}).zustand || null;
  const fz = (r, e) => (liste(r.zuteilungen).find((z) => z.engagementId === e) || {}).ressourceId || null;
  const bed = new Map(liste(f.bedarfe).map((b) => [b.engagementId, b]));
  return liste(f.fahrzeuge).map((x) => {
    const { weg, gemeinsam } = wegMitGemeinsamen(f.fahrzeuge, x.id);
    const ohne = fahrzeugePruefen({ ...f, fahrzeuge: f.fahrzeuge.filter((r) => !weg.has(r.id) && !gemeinsam.has(r.id)) });
    const mitAbh = gemeinsam.size ? fahrzeugePruefen({ ...f, fahrzeuge: f.fahrzeuge.filter((r) => !weg.has(r.id)) }) : null;
    const betroffen = [];
    for (const b of liste(f.bedarfe)) {
      const e = b.engagementId, vorher = zust(basis, e), nachher = zust(ohne, e);
      const direkt = weg.has(fz(basis, e));
      const verdraengt = !direkt && vorher !== "nicht_moeglich" && nachher === "nicht_moeglich";
      if (!direkt && !verdraengt) continue;
      const ersatz = nachher !== "nicht_moeglich" ? fz(ohne, e) : null;
      const abh = !ersatz && mitAbh && zust(mitAbh, e) !== "nicht_moeglich" ? fz(mitAbh, e) : null;
      betroffen.push({ engagementId: e, art: direkt ? "direkt" : "verdraengt", vorher, nachher,
        ersatz, unabhaengig: !!ersatz, nurAbhaengigerErsatz: abh ? [abh] : [], gemeinsam: abh ? gemeinsam.get(abh) : [],
        minuten: dauer(b.segment) * Math.max(1, Number(bed.get(e).personen) || 1), moment: moment(o, e, b.segment.von) });
    }
    const umgestellt = liste(f.bedarfe).filter((b) => !betroffen.some((y) => y.engagementId === b.engagementId)
      && fz(basis, b.engagementId) && fz(ohne, b.engagementId) && fz(basis, b.engagementId) !== fz(ohne, b.engagementId)).map((b) => b.engagementId);
    return zeile("fahrzeug", x.id, betroffen, { umgestellt, einheit: "Personenstunden", weg: [...weg.keys()], gemeinsam: [...gemeinsam.keys()] });
  });
}

// ------------------------------------------------------------------ logements
function bettRejeu(bt, o) {
  const basis = bettenPruefen(bt);
  const pn = (r, e) => ((liste(r.verdikte).find((v) => v.engagementId === e) || {}).personenNaechte) || { nachgewiesen: 0, kapazitaet: 0, fehlt: 0 };
  const haeuser = liste(bt.unterkuenfte);
  return haeuser.map((u) => {
    const { weg, gemeinsam } = wegMitGemeinsamen(haeuser, u.id);
    const ohne = bettenPruefen({ ...bt, unterkuenfte: haeuser.filter((h) => !weg.has(h.id) && !gemeinsam.has(h.id)) });
    const mitAbh = gemeinsam.size ? bettenPruefen({ ...bt, unterkuenfte: haeuser.filter((h) => !weg.has(h.id)) }) : null;
    const betroffen = [];
    for (const b of liste(bt.bedarfe)) {
      const e = b.engagementId, v = pn(basis, e), n = pn(ohne, e);
      const verloren = v.nachgewiesen - n.nachgewiesen;
      const ohneBett = n.fehlt - v.fehlt;
      if (verloren <= 0 && ohneBett <= 0) continue;
      const abh = mitAbh ? Math.max(0, ohneBett - (pn(mitAbh, e).fehlt - v.fehlt)) : 0;
      const nacht1 = liste((liste(ohne.verdikte).find((x) => x.engagementId === e) || {}).naechte).find((z) => z.fehlt > 0 || z.nachgewiesen < z.benoetigt);
      betroffen.push({ engagementId: e, art: "direkt", verlorenNaechte: Math.max(0, verloren), ersatzNaechte: Math.max(0, n.kapazitaet - v.kapazitaet),
        ohneBettNaechte: Math.max(0, ohneBett), nurAbhaengigerErsatz: abh ? [`${abh} Personennächte`] : [],
        ersatz: ohneBett <= 0 ? "kapazitaet" : null, unabhaengig: ohneBett <= 0,
        nachher: ohneBett > 0 ? "nicht_moeglich" : "zu_bestaetigen",          // une capacité n'est jamais une preuve : à confirmer
        minuten: 0, moment: moment(o, e, nacht1 ? nacht(nacht1.iso).segment.von : null) });
    }
    return zeile("unterkunft", u.id, betroffen, { einheit: "Personennächte", weg: [...weg.keys()], gemeinsam: [...gemeinsam.keys()],
      naechte: betroffen.reduce((s, x) => s + x.verlorenNaechte, 0) });
  });
}

// ------------------------------------------------------------------ titulaires de bureau
function bueroRejeu(bu, o) {
  const z = liste(bu.welt && bu.welt.zuordnungen).filter((x) => x && (x.art ?? x.rolle) === "haupt" && !x.archiviert_am);
  const inhaber = [...new Set(z.map((x) => txt(x.profil_id)).filter(Boolean))].sort();
  const basis = bueroAbwesenheit({ ...bu, abwesend: [] });
  if (basis.fehler) return [];
  const traegerVon = (r) => new Map([...liste(r.uebernommen), ...liste(r.kapazitaet)].map((a) => [a.id, a.traeger]));
  const vorher = traegerVon(basis);
  return inhaber.map((p) => {
    // `abhaengig[q]` = ce dont q dépend. Absents avec p : ceux qui dépendent de p, et ceux qui partagent une dépendance de p.
    const dep = bu.abhaengig || {}, depP = liste(dep[p]).map(txt);
    const abh = Object.keys(dep).filter((q) => q !== p && liste(dep[q]).map(txt).some((x) => x === p || depP.includes(x))).sort();
    const r = bueroAbwesenheit({ ...bu, abwesend: [p, ...abh] });
    const nachherT = traegerVon(r);
    const betroffen = [];
    for (const a of r.faellig) {
      const war = vorher.get(a.id) === p || (basis.ohneEmpfaenger.every((x) => x.id !== a.id) && r.ohneEmpfaenger.some((x) => x.id === a.id));
      if (!war) continue;
      const neu = nachherT.get(a.id) || null;
      const ohne = r.ohneEmpfaenger.some((x) => x.id === a.id);
      const unbekannt = r.kapazitaet.some((x) => x.id === a.id);
      const fr = fristMinute(a.frist);
      betroffen.push({ engagementId: a.id, art: "direkt", ersatz: ohne ? null : neu, unabhaengig: !ohne,
        nachher: ohne ? "nicht_moeglich" : unbekannt ? "zu_bestaetigen" : "bereit", nurAbhaengigerErsatz: [], minuten: 0,
        moment: fr != null ? { entscheidungBis: fr, margeMin: Number.isInteger(o.jetzt) ? fr - o.jetzt : null, bindend: { art: "frist", name: a.titel }, vorlauf: "nicht gemessen" } : { entscheidungBis: null, margeMin: null, bindend: null, vorlauf: "nicht gemessen" } });
    }
    return zeile("titular", p, betroffen, { einheit: "Aufgaben", mitAbwesend: abh });
  });
}

function zeile(typ, ref, betroffen, extra) {
  const ohneErsatz = betroffen.filter((b) => !b.unabhaengig).length;
  const offen = betroffen.filter((b) => !b.unabhaengig && b.moment && Number.isInteger(b.moment.entscheidungBis)).sort((a, b) => a.moment.entscheidungBis - b.moment.entscheidungBis);
  const minuten = betroffen.filter((b) => !b.unabhaengig).reduce((s, b) => s + (b.minuten || 0), 0);
  return { typ, ref, betroffen, anzahlBetroffen: betroffen.length, ohneErsatz, minutenOhneErsatz: minuten, stundenOhneErsatz: minuten ? stundenText(minuten) : null,
    ersteEntscheidung: offen[0] ? { engagementId: offen[0].engagementId, bis: offen[0].moment.entscheidungBis } : null, ...extra };
}

/**
 * @param o.fahrzeug  { bedarfe, fahrzeuge, belegt, quellen } (forme R-C) ou null
 * @param o.betten    { bedarfe, unterkuenfte, werkzeuge, quellen } (forme R-C) ou null
 * @param o.buero     { aufgaben, welt, traeger, kapazitaet, von, bis, abhaengig?: { [profil]: [ce dont il dépend] } } ou null
 * @param o.fristen   [{ engagementId, name, bis (minute) }] ; o.vorlauf { [engagementId]: stufen } ; o.jetzt (minute)
 * @returns { zeilen, rangliste, quellen, vollstaendig }
 */
export function bruchstellen(o = {}) {
  const zeilen = [
    ...(o.fahrzeug ? fahrzeugRejeu(o.fahrzeug, o) : []),
    ...(o.betten ? bettRejeu(o.betten, o) : []),
    ...(o.buero ? bueroRejeu(o.buero, o) : []),
  ];
  const quellen = { ...(o.fahrzeug && o.fahrzeug.quellen), ...(o.betten && o.betten.quellen),
    fahrzeuge: o.fahrzeug ? (Array.isArray(o.fahrzeug.fahrzeuge) ? "gelesen" : "nicht gelesen") : "nicht gelesen",
    unterkuenfte: o.betten ? (Array.isArray(o.betten.unterkuenfte) ? "gelesen" : "nicht gelesen") : "nicht gelesen",
    vertretung: o.buero && typeof o.buero.traeger === "function" ? "gelesen" : "nicht gelesen" };
  const rangliste = zeilen.filter((z) => z.anzahlBetroffen > 0)
    .sort((a, b) => b.ohneErsatz - a.ohneErsatz || b.minutenOhneErsatz - a.minutenOhneErsatz || b.anzahlBetroffen - a.anzahlBetroffen
      || (a.typ + a.ref < b.typ + b.ref ? -1 : 1))
    .map((z, i) => ({ rang: i + 1, typ: z.typ, ref: z.ref, betroffen: z.anzahlBetroffen, ohneErsatz: z.ohneErsatz, einheit: z.einheit,
      stundenOhneErsatz: z.stundenOhneErsatz, naechte: z.naechte ?? null, ersteEntscheidung: z.ersteEntscheidung,
      einzelpunkt: z.ohneErsatz > 0, mehrere: z.ohneErsatz > 1 }));
  return { zeilen, rangliste, quellen, vollstaendig: Object.values(quellen).every((q) => q === "gelesen") };
}
