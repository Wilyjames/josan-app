// ============================================================
//  HOTFIX-FLOTTE (11.11.2026, r28) — BUCHHALTUNG UNTERKUNFT.
//
//  Lecture et analyse SEULEMENT : aucune écriture, aucun montant de paie.
//  Tout part de ce que le module sait déjà :
//   · le COÛT d'une maison pour un mois = `sollKostenMonat` (le contrat actif
//     fait foi, sinon le `kostenMonat` legacy) — une seule lecture du loyer ;
//   · les NUITS = les séjours (`belegungen`) de la maison, une nuit par jour
//     couvert (bornes incluses, comme `deckt`) ;
//   · le coût d'un mois se RÉPARTIT sur les nuits-personnes de ce mois dans
//     cette maison ; un mois sans aucune nuit est du LEERSTAND (coût sans
//     personne, nommé à part, jamais réparti sur personne) ;
//   · le réel PAYÉ = l'Ist des échéances (`zahlungen`) + les paiements legacy
//     de la maison, par mois ;
//   · la PRÉVISION = le besoin du Wochenplan (`ukBedarf`, personnes avec
//     besoin d'un lit) × leurs nuits × le prix moyen par nuit mesuré sur la
//     période (sinon `regeln.prognosePreisNacht`, marqué « geschätzt »).
// ============================================================
import { clean } from "../../lib/format.js"; import { csvFeld } from "../../lib/export/datev.js";   // A6 23.12 : LE csvFeld de la maison (un nom qui commence par « = » n'est pas une formule)
import { berlinTagPlus, heuteIso } from "../../lib/dates.js";
import { kwAus, kwVon, kwSchluessel, kwVerschieben, kwLabel } from "../gemeinsam/modulNavigation.js";
import { sollKostenMonat, koepfeAm, monatsKostenAm } from "./logic.js";
import { ukBedarf, haeuserInDerNaehe, naeheSuchLink, routenLink } from "./ukBedarf.js";

const R2 = (x) => Math.round((+x || 0) * 100) / 100;
const tag = (x) => clean(x).slice(0, 10);

/** Les jours d'une période, bornes incluses (au plus 800, garde-fou). */
export function tageZwischen(von, bis) {
  const a = tag(von), b = tag(bis);
  if (!a || !b || b < a) return [];
  const out = [];
  for (let t = a, i = 0; t <= b && i < 800; i++, t = berlinTagPlus(t, 1)) out.push(t);
  return out;
}

const monateZwischen = (von, bis) => [...new Set(tageZwischen(von, bis).map((t) => t.slice(0, 7)))];

/** La première et la dernière journée d'un mois « AAAA-MM ». */
const monatTage = (m) => {
  const [j, mo] = m.split("-").map(Number);
  const letzter = new Date(Date.UTC(j, mo, 0)).getUTCDate();
  return tageZwischen(`${m}-01`, `${m}-${String(letzter).padStart(2, "0")}`);
};

const personVon = (b) => clean(b && (b.name || b.maId)) || "—";

/**
 * Les NUITS de la période, une ligne par personne et par nuit, avec leur part
 * du coût, et le LEERSTAND par maison et par mois.
 * @returns {{ naechte: Array<{datum,kw,monat,hausId,haus,baustelle,person,kosten}>,
 *             leerstand: Array<{hausId,haus,monat,kosten}>, soll: Object, ist: Object }}
 */
export function unterkunftNaechte({ von, bis, unterkuenfte = [], vertraege = [], zahlungen = [] } = {}) {
  const naechte = [], leerstand = [];
  const soll = {}, ist = {};
  const imZeitraum = new Set(tageZwischen(von, bis));
  for (const u of unterkuenfte || []) {
    if (!u || !u.id) continue;
    for (const m of monateZwischen(von, bis)) {
      const kosten = R2(sollKostenMonat(u, vertraege, m));
      const proTag = new Map();
      for (const t of monatTage(m))
        for (const b of u.belegungen || [])
          if (b && b.von && t >= tag(b.von) && (!b.bis || t <= tag(b.bis)))
            (proTag.get(t) || proTag.set(t, []).get(t)).push(b);
      const nn = [...proTag.values()].reduce((s, l) => s + l.length, 0);
      const anteil = nn ? kosten / nn : 0;
      // la part du mois qui tombe dans la période (le Soll se lit au prorata des jours)
      const tageImMonat = monatTage(m);
      const quote = tageImMonat.filter((t) => imZeitraum.has(t)).length / tageImMonat.length;
      soll[u.id + "|" + m] = R2(kosten * quote);
      if (!nn) { if (kosten > 0) leerstand.push({ hausId: u.id, haus: clean(u.name), monat: m, kosten: R2(kosten * quote) }); }
      for (const [t, liste] of proTag) {
        if (!imZeitraum.has(t)) continue;
        const kw = kwSchluessel(kwVon(t));
        for (const b of liste)
          naechte.push({ datum: t, kw, monat: m, hausId: u.id, haus: clean(u.name),
            baustelle: clean(b.baustelle || u.baustelle) || "—", person: personVon(b), kosten: anteil });
      }
      // AUDIT 1111 · aup-uk-02 (M1.ba-06) : la règle de `zahlungsStand` — dès que la clé
      // sœur tient le mois (une échéance existe), le paiement legacy de la fiche n'est plus
      // compté : un versement n'entre qu'une fois (avant : Ist doublé, 900 + 900).
      const neuZeilen = (zahlungen || []).filter((z) => z && z.unterkunftId === u.id && z.monat === m);
      const neu = neuZeilen.reduce((s, z) => s + (+z.betragIst || 0), 0);
      const legacy = neuZeilen.length ? 0
        : (u.zahlungen || []).filter((z) => z && z.monat === m).reduce((s, z) => s + (+z.betrag || 0), 0);
      if (legacy || neu) ist[u.id + "|" + m] = R2(legacy + neu);
    }
  }
  return { naechte, leerstand, soll, ist };
}

export const BUCHHALTUNG_ACHSEN = Object.freeze({
  woche: { feld: "kw", titel: "Woche" },
  monat: { feld: "monat", titel: "Monat" },
  baustelle: { feld: "baustelle", titel: "Baustelle" },
  haus: { feld: "haus", titel: "Unterkunft" },
  person: { feld: "person", titel: "Person" },
});

/**
 * Le récapitulatif sur un axe : nuits, personnes, lits (le plus grand nombre
 * de personnes une même nuit), coût, coût par nuit et par personne.
 */
export function gruppieren(naechte = [], achse = "monat") {
  const feld = (BUCHHALTUNG_ACHSEN[achse] || BUCHHALTUNG_ACHSEN.monat).feld;
  const je = new Map();
  for (const n of naechte) {
    const k = n[feld] || "—";
    const g = je.get(k) || { schluessel: k, naechte: 0, personen: new Set(), proNacht: new Map(), kosten: 0 };
    g.naechte += 1; g.personen.add(n.person); g.kosten += n.kosten;
    g.proNacht.set(n.datum, (g.proNacht.get(n.datum) || 0) + 1);
    je.set(k, g);
  }
  return [...je.values()].map((g) => ({
    schluessel: g.schluessel, naechte: g.naechte, personen: g.personen.size,
    betten: Math.max(0, ...g.proNacht.values()), kosten: R2(g.kosten),
    kostenProNacht: g.naechte ? R2(g.kosten / g.naechte) : null,
    kostenProPerson: g.personen.size ? R2(g.kosten / g.personen.size) : null,
  })).sort((a, b) => String(a.schluessel).localeCompare(String(b.schluessel), "de"));
}

/**
 * La PRÉVISION du Wochenplan contre le RÉEL, semaine par semaine.
 * Prévision = nuits des personnes avec besoin (statut ≠ « ohne_bedarf ») ×
 * prix moyen par nuit de la période ; sans nuit mesurée, `regeln.prognosePreisNacht`
 * (marqué « geschätzt »), sinon 0 (marqué « ohne Preis »).
 */
export function prognoseGegenIst({ von, bis, naechte = [], weeks = [], unterkuenfte = [], mitarbeiter = [],
  baustellenAdr = {}, regeln = null, heute = heuteIso() } = {}) {
  const alleKosten = naechte.reduce((s, n) => s + n.kosten, 0);
  const preis = naechte.length ? alleKosten / naechte.length : (+(regeln && regeln.prognosePreisNacht) || 0);
  const preisQuelle = naechte.length ? "gemessen" : preis ? "geschätzt" : "ohne Preis";
  const wochen = [];
  let k = kwVon(tag(von));
  const ende = kwSchluessel(kwVon(tag(bis)));
  for (let i = 0; k && i < 60; i++, k = kwVerschieben(k, 1)) {
    const s = kwSchluessel(k);
    const bed = ukBedarf({ kw: k, weeks, unterkuenfte, mitarbeiter, baustellenAdr, regeln });
    const planNaechte = bed.personen.filter((p) => p.status !== "ohne_bedarf")
      .reduce((a, p) => a + p.tage.filter((t) => t >= tag(von) && t <= tag(bis)).length, 0);   // A4 23.12 : la KW 49 ou 53 à cheval sur deux mois comparait 7 jours de plan à 4 jours de nuits
    const ist = naechte.filter((n) => n.kw === s);
    const istKosten = R2(ist.reduce((a, n) => a + n.kosten, 0));
    const prognose = R2(planNaechte * preis);
    wochen.push({ kw: s, label: kwLabel(k), planNaechte, prognose, istNaechte: ist.length, istKosten,
      // A4 23.12 : une semaine qui court ou qui vient n'a pas d'« Ist » : ses nuits sont réservées, pas passées — pas d'écart
      stand: bed.tage[0] > heute ? "kommt" : bed.tage[6] >= heute ? "laeuft" : "vorbei",
      abweichung: bed.tage[6] >= heute ? null : R2(istKosten - prognose),
      abweichungPz: bed.tage[6] >= heute ? null : prognose ? Math.round(((istKosten - prognose) / prognose) * 1000) / 10 : null });
    if (s === ende) break;
  }
  return { preisProNacht: R2(preis), preisQuelle, wochen };
}

/** Le besoin de la semaine et de la suivante, par Baustelle : personnes, nuits, lits ; couvert / ouvert. */
export function wochenBedarf({ kw, weeks = [], unterkuenfte = [], mitarbeiter = [], baustellenAdr = {}, regeln = null } = {}) {
  const k0 = kwAus(kw) || kwVon(kw) || kwVon(new Date());
  return [k0, kwVerschieben(k0, 1)].map((k) => {
    const bed = ukBedarf({ kw: k, weeks, unterkuenfte, mitarbeiter, baustellenAdr, regeln });
    const je = new Map();
    for (const p of bed.personen) {
      if (p.status === "ohne_bedarf") continue;
      const b = je.get(p.baustelle) || { baustelle: p.baustelle, adresse: p.baustellenAdresse || "", personen: 0, naechte: 0, proNacht: new Map(),
        gedeckt: 0, offen: 0, pruefen: 0 };
      b.personen += 1; b.naechte += p.naechte;
      for (const t of p.tage) b.proNacht.set(t, (b.proNacht.get(t) || 0) + 1);
      if (p.status === "versorgt") b.gedeckt += 1; else if (p.status === "pruefen") b.pruefen += 1; else b.offen += 1;
      je.set(p.baustelle, b);
    }
    const baustellen = [...je.values()].map((b) => ({ baustelle: b.baustelle, adresse: b.adresse, personen: b.personen, naechte: b.naechte,
      betten: Math.max(0, ...b.proNacht.values()), gedeckt: b.gedeckt, offen: b.offen, pruefen: b.pruefen,
      status: b.offen ? "offen" : b.pruefen ? "pruefen" : "gedeckt" }))
      .sort((a, b) => a.baustelle.localeCompare(b.baustelle, "de"));
    return { kw: bed.schluessel, label: bed.label, baustellen,
      summe: baustellen.reduce((s, b) => ({ personen: s.personen + b.personen, naechte: s.naechte + b.naechte,
        betten: s.betten + b.betten, offen: s.offen + b.offen }), { personen: 0, naechte: 0, betten: 0, offen: 0 }) };
  });
}

/** Freie Plätze eines Hauses über einen Zeitraum (kleinster Wert je Nacht). */
export function freiePlaetze(u, tage = [], zuordnungen = []) {
  const p = +(u && u.plaetze) || 0;
  return tage.length ? Math.max(0, Math.min(...tage.map((t) => p - koepfeAm(u, t, zuordnungen)))) : p;
}

const zahlDe = (x) => (x == null ? "" : String(R2(x)).replace(".", ","));

/** Export CSV (Semikolon, Dezimalkomma) eines Récapitulatifs. */
export function buchhaltungCsv(zeilen = [], achse = "monat") {
  const titel = (BUCHHALTUNG_ACHSEN[achse] || BUCHHALTUNG_ACHSEN.monat).titel;
  const kopf = [titel, "Nächte", "Personen", "Betten", "Kosten €", "€ pro Nacht", "€ pro Person"];
  return [kopf, ...zeilen.map((z) => [achsenWort(z.schluessel, achse), z.naechte, z.personen, z.betten, zahlDe(z.kosten),
    zahlDe(z.kostenProNacht), zahlDe(z.kostenProPerson)])].map((r) => r.map((f) => csvFeld(f)).join(";")).join("\n") + "\n";
}

/** Der Schlüssel der Achse im Wort des Hauses : « 2026-W51 » → « KW 51 · … », « 2026-12 » → « 12.2026 ». */
export function achsenWort(k, achse) {
  if (achse === "woche") { const w = kwAus(k); return w ? kwLabel(w) : k; }
  const m = achse === "monat" && /^(\d{4})-(\d{2})$/.exec(k); return m ? `${m[2]}.${m[1]}` : k;
}

/** Export CSV der Prognose gegen Ist. */
export function prognoseCsv(prog) {
  const kopf = ["KW", "Plan-Nächte", "Prognose €", "Ist-Nächte", "Ist €", "Abweichung €", "Abweichung %"];
  return [kopf, ...(prog.wochen || []).map((w) => [achsenWort(w.kw, "woche"), w.planNaechte, zahlDe(w.prognose), w.istNaechte,
    zahlDe(w.istKosten), w.abweichung == null ? "" : zahlDe(w.abweichung), w.abweichungPz == null ? "" : zahlDe(w.abweichungPz)])]
    .map((r) => r.map((f) => csvFeld(f)).join(";")).join("\n") + "\n";
}

// ------------------------------------------------------------
//  HOTFIX-FLOTTE · LES OUTILS DE RECHERCHE d'un besoin, depuis l'adresse du
//  chantier (le Treffpunkt résolu, que l'appelant passe : baustellenOrt dès
//  qu'il est poussé, sinon einsatzAdresse). Aucun appel réseau ici : la
//  distance vient de `entfernung(haus)` (matrice de distances, injectée) ou
//  du champ `entfernungKm` de la maison ; le temps est ESTIMÉ (50 km/h de
//  moyenne, marqué « geschätzt »).
// ------------------------------------------------------------

export const SUCHE_KMH = 50;

/** Les maisons pour un besoin : distance (km, minutes), places libres sur la période, prix par nuit et par lit. */
export function unterkunftSuche({ baustelle = "", adresse = "", von = "", bis = "", unterkuenfte = [], zuordnungen = [],
  vertraege = [], entfernung = null, radiusKm = 30 } = {}) {
  const tage = tageZwischen(von, bis);
  const haeuser = haeuserInDerNaehe({ baustelle, adresse, von, bis, tage, unterkuenfte, zuordnungen }).map((h) => {
    const u = (unterkuenfte || []).find((x) => x && x.id === h.id) || {};
    const km = typeof entfernung === "function" ? entfernung(u) : h.entfernungKm;
    const kmZahl = Number.isFinite(+km) && km != null && km !== "" ? R2(+km) : null;
    const monat = monatsKostenAm(u, vertraege, tag(von) || new Date());
    const preisNachtBett = h.plaetze ? R2(monat / h.plaetze / 30) : null;
    return { ...h, km: kmZahl, minuten: kmZahl == null ? null : Math.round((kmZahl / SUCHE_KMH) * 60), zeitQuelle: "geschätzt",
      freiePlaetze: freiePlaetze(u, tage, zuordnungen), preisMonat: R2(monat), preisNachtBett,
      route: routenLink(adresse, h.adresse), imRadius: kmZahl == null ? null : kmZahl <= radiusKm };
  }).sort((a, b) => (a.km == null) - (b.km == null) || (a.km ?? 0) - (b.km ?? 0) || a.naehe - b.naehe || b.freiePlaetze - a.freiePlaetze);
  return { haeuser, radiusKm, suchLink: naeheSuchLink(adresse), radiusLink: radiusSuchLink(adresse, radiusKm) };
}

/** Recherche AUTOUR de l'adresse dans un rayon (lien seulement, aucun appel). */
export function radiusSuchLink(adresse, km = 30, wort = "Monteurzimmer") {
  const a = clean(adresse);
  return a ? `https://www.google.com/maps/search/${encodeURIComponent(`${wort} im Umkreis von ${km} km um ${a}`)}` : "";
}
