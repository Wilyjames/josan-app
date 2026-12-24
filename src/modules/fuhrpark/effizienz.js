// ============================================================
//  FAHRZEUG-EFFIZIENZ — Konzept Optimierung 08.08 §4.1, logique PURE.
//
//  « Utiliser le bon véhicule au bon moment. » Chaque véhicule reçoit un
//  indicateur (utilisation, km, consommation, coût mensuel, coût au km,
//  pannes, entretien, capacité utilisée, immobilisation), et le module
//  détecte ce qui coûte pour rien : véhicule affecté mais peu utilisé,
//  une personne seule alors qu'une Fahrgemeinschaft est possible,
//  véhicule doublé sur une Baustelle, capacité largement inutilisée,
//  véhicule coûteux sans activité suffisante.
//
//  Rien n'est décidé ici : chaque constat porte une EMPFEHLUNG, et
//  l'attribution reste validée par le Fuhrpark (§4.1 in fine).
// ============================================================
import { clean, euro, anzahlText } from "../../lib/format.js"; import { berlinTag } from "../../lib/dates.js";

const R2 = (x) => Math.round((+x || 0) * 100) / 100;

/** Les seuils du score — réglables, jamais codés en dur ailleurs. */
export const EFFIZIENZ_REGELN_STANDARD = {
  auslastungNiedrig: 0.3,     // sous 30 % des jours de la période : peu utilisé
  auslastungHoch: 0.7,        // au-dessus : bien utilisé
  sitzeNiedrig: 0.4,          // moins de 40 % des sièges occupés : surdimensionné
  kmProTagNiedrig: 20,        // moins de 20 km/jour d'affectation : dort
  verbrauchAbweichung: 0.25,  // +25 % au-dessus de sa norme : à vérifier
  kostenProKmHoch: 1.2,       // 1,20 €/km : cher
  pannenViel: 2,              // 2 pannes ou plus sur la période
  // AUD-D10-304 (04.11.2026) : sous 7 jours observés, aucun verdict.
  mindestTage: 7,
};
export const effizienzRegelnMitStandard = (r) => ({ ...EFFIZIENZ_REGELN_STANDARD, ...(r || {}) });

/**
 * §4.1 — le score d'UN véhicule sur une période.
 *  fahrzeug : { id, kennzeichen, typ, sitze?, verbrauch? }
 *  daten    : { einsatzTage, periodeTage, km, liter, kostenMonat,
 *               pannen, wartungen, personenSchnitt, stillstandTage }
 *  Chaque chiffre absent ne se devine pas : le critère se tait.
 */
export function fahrzeugEffizienz(fahrzeug, daten = {}, regeln = null, { sitzeFn = null } = {}) {
  const R = effizienzRegelnMitStandard(regeln);
  const d = daten || {};
  const punkte = [];
  const add = (p, grund) => punkte.push({ p, grund });

  const periodeTage = +d.periodeTage || 0;
  const einsatzTage = +d.einsatzTage || 0;
  const auslastung = periodeTage > 0 ? Math.min(1, einsatzTage / periodeTage) : null;
  if (auslastung != null) {
    if (auslastung >= R.auslastungHoch) add(25, `gut ausgelastet (${Math.round(auslastung * 100)} % der Tage)`);
    else if (auslastung <= R.auslastungNiedrig) add(-25, `kaum genutzt (${Math.round(auslastung * 100)} % der Tage)`);
    else add(5, `mittlere Auslastung (${Math.round(auslastung * 100)} %)`);
  }

  const km = +d.km || 0;
  // N6 24.12 : Kilometer aus Tankanfragen sind nur ein Teil der Fahrten. Sie werden genannt, aber kein Urteil je Tag oder je km daraus gemacht.
  const teil = d.kmFahrten > 0; if (teil && km > 0) add(0, `${String(R2(km)).replace(".", ",")} km in ${anzahlText(d.kmFahrten, "erfassten Fahrt", "erfassten Fahrten")}`);
  const kmProTag = !teil && einsatzTage > 0 ? R2(km / einsatzTage) : null;
  if (kmProTag != null && km > 0) {
    if (kmProTag < R.kmProTagNiedrig) add(-10, `nur ${kmProTag} km je Einsatztag`);
    else add(5, `${kmProTag} km je Einsatztag`);
  }

  // La consommation : contre SA norme (fiche) — sinon on ne juge pas.
  const norm = +(fahrzeug && fahrzeug.verbrauch) || null;
  const echt = km > 0 && +d.liter > 0 ? R2((+d.liter / km) * 100) : null;
  if (norm && echt) {
    const abw = R2((echt - norm) / norm);
    if (abw >= R.verbrauchAbweichung) add(-20, `Verbrauch ${echt} l/100 statt ${norm} — ${Math.round(abw * 100)} % darüber`);
    else if (abw <= -0.1) add(10, `sparsam: ${echt} l/100 (Norm ${norm})`);
    else add(5, `Verbrauch im Rahmen (${echt} l/100)`);
  }

  const kostenMonat = +d.kostenMonat || 0;
  const kostenProKm = !teil && km > 0 && kostenMonat > 0 ? R2(kostenMonat / km) : null;
  if (kostenProKm != null) {
    if (kostenProKm > R.kostenProKmHoch) add(-20, `${euro(kostenProKm)} je km — über dem Richtwert`);
    else add(10, `${euro(kostenProKm)} je km`);
  } else if (kostenMonat > 0 && km === 0 && d.km != null) {
    // Lot G du 455 : « ohne einen gefahrenen Kilometer » n affirme une absence
    // que si le kilometrage a ete MESURE (`d.km` present). Un chiffre absent
    // ne s ecrit pas zero : le critere se tait.
    add(-30, `${euro(R2(kostenMonat))} im Monat ohne einen gefahrenen Kilometer`);
  }

  // La capacité réellement utilisée — le concept le nomme explicitement.
  const sitze = sitzeFn ? sitzeFn(fahrzeug) : +(fahrzeug && fahrzeug.sitze) || 0;
  const schnitt = +d.personenSchnitt || 0;
  const sitzQuote = sitze > 0 && schnitt > 0 ? R2(schnitt / sitze) : null;
  if (sitzQuote != null) {
    if (sitzQuote < R.sitzeNiedrig) add(-15, `im Schnitt ${schnitt} von ${sitze} Plätzen besetzt`);
    else add(10, `Plätze gut genutzt (${schnitt}/${sitze})`);
  }

  const pannen = +d.pannen || 0;
  if (pannen >= R.pannenViel) add(-20, `${pannen} Pannen in der Periode`);
  else if (pannen === 0 && einsatzTage > 0) add(5, "keine Panne");

  const stillstand = +d.stillstandTage || 0;
  if (stillstand > 0 && periodeTage > 0 && stillstand / periodeTage > 0.2)
    add(-15, `${anzahlText(stillstand, "Tag", "Tage")} stillgelegt oder in der Werkstatt`);

  const summe = punkte.reduce((s, x) => s + x.p, 0);
  // AUD-D10-304 (04.11.2026) — UN VÉHICULE CRÉÉ À L'INSTANT N'EST PAS
  // « UNWIRTSCHAFTLICH ». Mesuré : « −25 Punkte · kaum genutzt (0 % der Tage) »
  // sur la carte d'une voiture saisie une minute plus tôt. Sous `mindestTage`
  // jours observés (création → aujourd'hui), le score n'a pas de quoi juger :
  // il le dit (« Noch keine Bewertung ») au lieu de condamner.
  // BA-05 / R-03 (M2.audit-flotte) : « erst N Tage im Bestand » seulement pour un véhicule ARRIVÉ ce mois-ci ;
  // du 1er au 6 du mois, une voiture de 2025 n'est pas neuve (`neuImMonat: false`). Sans le drapeau : comme avant.
  if (periodeTage > 0 && periodeTage < R.mindestTage && d.neuImMonat !== false)
    return { fahrzeugId: fahrzeug && fahrzeug.id, kennzeichen: (fahrzeug && fahrzeug.kennzeichen) || "",
      punkte: [{ p: 0, grund: `erst ${anzahlText(periodeTage, "Tag", "Tage")} im Bestand` }], summe: 0, stufe: "neu",
      auslastung: null, kmProTag: null, verbrauchEcht: null, kostenProKm: null, sitzQuote: null };
  const stufe = summe >= 40 ? "wirtschaftlich" : summe >= 10 ? "in_ordnung"
    : summe >= -20 ? "pruefen" : "unwirtschaftlich";
  return { fahrzeugId: fahrzeug && fahrzeug.id, kennzeichen: (fahrzeug && fahrzeug.kennzeichen) || "",
    punkte, summe, stufe, auslastung, kmProTag, verbrauchEcht: echt, kostenProKm, sitzQuote };
}

export const EFFIZIENZ_WORT = {
  wirtschaftlich: "Wirtschaftlich", in_ordnung: "In Ordnung",
  pruefen: "Prüfen", unwirtschaftlich: "Unwirtschaftlich",
  neu: "Noch keine Bewertung",   // AUD-D10-304 (04.11.2026)
};

/**
 * §4.1 — LES VÉHICULES INUTILES : cinq motifs nommés par le concept.
 * `daten` : { [fahrzeugId]: { …comme ci-dessus, baustellenTage: {bs: n},
 *              alleinFahrten: n } }
 * Chaque constat porte son EMPFEHLUNG — le Fuhrpark décide.
 */
export function unnoetigeFahrzeuge(fahrzeuge = [], daten = {}, regeln = null, { sitzeFn = null } = {}) {
  const R = effizienzRegelnMitStandard(regeln);
  const out = [];
  const jeBaustelle = new Map();

  for (const f of fahrzeuge || []) {
    const d = daten[f.id] || {};
    const eff = fahrzeugEffizienz(f, d, R, { sitzeFn });
    const label = clean(f.kennzeichen) || f.id;

    // R33 — un vehicule A L'ATELIER ne roule pas parce qu'on le repare : ni
    // « kaum genutzt » ni « Kosten ohne Aktivität ». Sa facture de reparation
    // devenait une « economie » mensuelle (5 360 €/Monat dans la demo) et la
    // recommandation « abziehen » visait la voiture qu'on remet en etat.
    const inWerkstatt = f.status === "werkstatt";

    // ① affecté mais peu utilisé
    if (!inWerkstatt && eff.auslastung != null && eff.auslastung <= R.auslastungNiedrig && (+d.kostenMonat || 0) > 0)
      out.push({ typ: "kaum_genutzt", fahrzeugId: f.id, kennzeichen: label,
        ersparnisMonat: R2(+d.kostenMonat || 0),
        text: `${label}: ${Math.round(eff.auslastung * 100)} % genutzt, ${euro(R2(d.kostenMonat))}/Monat`,
        empfehlung: "abziehen oder einer anderen Baustelle zuordnen" });

    // ② une seule personne alors qu'une Fahrgemeinschaft est possible
    if ((+d.alleinFahrten || 0) > 0)
      out.push({ typ: "allein_gefahren", fahrzeugId: f.id, kennzeichen: label,
        anzahl: +d.alleinFahrten,
        text: `${label}: ${d.alleinFahrten} ${d.alleinFahrten === 1 ? "Fahrt" : "Fahrten"} mit einer einzigen Person`,
        empfehlung: "Fahrgemeinschaft prüfen" });

    // ④ capacité largement inutilisée
    if (eff.sitzQuote != null && eff.sitzQuote < R.sitzeNiedrig)
      out.push({ typ: "zu_gross", fahrzeugId: f.id, kennzeichen: label,
        text: `${label}: im Schnitt ${d.personenSchnitt} von ${sitzeFn ? sitzeFn(f) : f.sitze} Plätzen besetzt`,
        empfehlung: "kleineres Fahrzeug einsetzen" });

    // ⑤ coûteux sans activité suffisante
    if (!inWerkstatt && (+d.kostenMonat || 0) > 0 && d.km != null && (+d.km || 0) === 0)
      out.push({ typ: "kosten_ohne_aktivitaet", fahrzeugId: f.id, kennzeichen: label,
        ersparnisMonat: R2(+d.kostenMonat || 0),
        text: `${label}: ${euro(R2(d.kostenMonat))}/Monat ohne gefahrene Kilometer`,
        empfehlung: "stilllegen, abgeben oder umsetzen" });

    // ③ collecte pour le doublon par Baustelle
    for (const [bs, tage] of Object.entries(d.baustellenTage || {})) {
      const k = clean(bs).toLowerCase();
      if (!k || !(tage > 0)) continue;
      if (!jeBaustelle.has(k)) jeBaustelle.set(k, { name: bs, fahrzeuge: [] });
      jeBaustelle.get(k).fahrzeuge.push({ f, label, tage, personen: +d.personenSchnitt || 0,
        sitze: sitzeFn ? sitzeFn(f) : +f.sitze || 0 });
    }
  }

  // ③ deux véhicules sur la même Baustelle dont les gens tiendraient dans un
  for (const g of jeBaustelle.values()) {
    if (g.fahrzeuge.length < 2) continue;
    const personen = g.fahrzeuge.reduce((s, x) => s + x.personen, 0);
    const groesster = g.fahrzeuge.reduce((a, b) => (b.sitze > a.sitze ? b : a));
    if (personen > 0 && groesster.sitze > 0 && personen <= groesster.sitze)
      out.push({ typ: "doppelt_auf_baustelle", baustelle: g.name,
        fahrzeuge: g.fahrzeuge.map((x) => x.label),
        text: `${g.name}: ${g.fahrzeuge.length} Fahrzeuge für ${personen} Personen — ${groesster.label} (${groesster.sitze} Plätze) würde reichen`,
        empfehlung: "ein Fahrzeug abziehen, Fahrgemeinschaft bilden" });
  }
  return out.sort((a, b) => (b.ersparnisMonat || 0) - (a.ersparnisMonat || 0));
}

/**
 * §4.1 — L'ATTRIBUTION RECOMMANDÉE : le véhicule le plus adapté selon le
 * nombre de MA, la distance, la consommation, le matériel, la
 * disponibilité et l'état technique. Rend un CLASSEMENT motivé — la
 * décision reste au Fuhrpark.
 *  `bedarf` : { personen, distanzKm?, material? }
 *  `sperreFn` : la règle du Fuhrpark (TÜV/Werkstatt) — jamais recopiée.
 */
export function fahrzeugEmpfehlung(fahrzeuge = [], bedarf = {}, { sperreFn = null,
  sitzeFn = null, verbrauchFn = null, frei = null } = {}) {
  const personen = +bedarf.personen || 0;
  const km = +bedarf.distanzKm || 0;
  const out = [];
  for (const f of fahrzeuge || []) {
    const sperre = sperreFn ? sperreFn(f) : null;
    if (sperre) continue;                                   // ne peut pas rouler : hors course
    if (frei && !frei(f)) continue;                          // déjà pris sur la période
    const sitze = sitzeFn ? sitzeFn(f) : +f.sitze || 0;
    if (personen > 0 && sitze > 0 && sitze < personen) continue;   // ne rentre pas
    const verbrauch = verbrauchFn ? verbrauchFn(f) : +f.verbrauch || 0;
    const gruende = [];
    let punkte = 0;
    if (personen > 0 && sitze > 0) {
      const quote = personen / sitze;
      if (quote >= 0.6) { punkte += 25; gruende.push(`Größe passt (${personen}/${sitze})`); }
      else { punkte += 5; gruende.push(`größer als nötig (${personen}/${sitze})`); }
    }
    if (verbrauch > 0) {
      punkte += Math.max(0, 20 - verbrauch);                 // moins il boit, mieux c'est
      gruende.push(`${verbrauch} l/100`);
      if (km > 0) gruende.push(`~${R2(km * verbrauch / 100)} l für ${km} km`);
    }
    // Le matériel n'est pas un bonus de confort : c'est une APTITUDE.
    // Quand il faut charger, les véhicules capables passent devant —
    // ensuite seulement on compare la sobriété et la taille.
    const materialTauglich = clean(f.typ) === "bus" || sitze >= 6;
    if (bedarf.material) {
      if (materialTauglich) gruende.push("Platz für Material");
      else gruende.push("wenig Ladeplatz");
    }
    out.push({ fahrzeugId: f.id, kennzeichen: clean(f.kennzeichen) || f.id,
      sitze, verbrauch, punkte, gruende,
      materialTauglich: bedarf.material ? materialTauglich : null,
      text: `${clean(f.kennzeichen) || f.id}: ${gruende.join(" · ")}` });
  }
  return out.sort((a, b) =>
    (bedarf.material ? (b.materialTauglich === true) - (a.materialTauglich === true) : 0)
    || (b.punkte - a.punkte));
}

// ============================================================
//  LOT G DU 455 . LE SCORE A L ECRAN, AVEC SES SOURCES.
//
//  `fahrzeugEffizienz` n etait lu par aucun ecran. La Fahrzeugliste le montre
//  maintenant, vehicule par vehicule, et dit ce que le score ne sait PAS : un
//  critere dont la source est absente se tait et se nomme (« nicht gemessen »),
//  il ne vaut jamais zero.
//
//  Les chiffres viennent des sources OFFICIELLES du Fuhrpark, sur le mois :
//   . les jours d affectation (Zuordnungen), la seule « utilisation » sure ;
//   . les Ereignisse (pannes, couts) et les Kfz-Kosten du mois.
//  Le kilometrage, la consommation reelle et les places occupees n ont AUCUNE
//  source sure dans le Fuhrpark : ils ne sont pas declares.
// ============================================================

/** Les criteres que le Fuhrpark ne mesure pas : le mot que l ecran affiche. */
export const EFFIZIENZ_LUECKEN = Object.freeze({
  km: "Kilometer",
  // AUD-D10-304 (04.11.2026) : « Verbrauch » nicht gemessen à côté d'un Verbrauch saisi —
  // ce qui manque, ce sont les LITRES réellement tankés, pas la norme de la fiche.
  liter: "getankte Liter",
  personenSchnitt: "besetzte Plätze",
  stillstandTage: "Stillstand",
});

/** Quels criteres manquent pour CE vehicule (`daten` tel que bati ci-dessous). */
export function effizienzLuecken(daten = {}) {
  const d = daten || {};
  return Object.keys(EFFIZIENZ_LUECKEN).filter((k) => d[k] === undefined).map((k) => EFFIZIENZ_LUECKEN[k]);
}
/** N6 24.12. — gelesen, aber nichts eingetragen (null) : ein anderes Wort als « nicht gelesen » (undefined). */
export const effizienzLeer = (daten = {}) => Object.keys(EFFIZIENZ_LUECKEN).filter((k) => (daten || {})[k] === null).map((k) => EFFIZIENZ_LUECKEN[k]);

// ============================================================
//  BUGS-947 S137-6 — UN JOUR D AFFECTATION N EST PAS UN MOIS ENTIER.
//
//  La lecture d avant posait `einsatzTage = periodeTage` des qu UNE Zuordnung
//  TOUCHAIT le mois : une voiture affectee le 30 comptait 100 % d utilisation,
//  exactement comme celle qui a roule les trente jours. Deux consequences, et
//  les deux faussent le conseil :
//    . « kaum genutzt » (−25 points, le seul critere qui dit de rendre une
//      voiture) ne pouvait PLUS JAMAIS se declencher pour un vehicule affecte ;
//    . et `periodeTage` valait 30 pour tous les mois — fevrier comme juillet —
//      donc le taux lui-meme etait faux.
//
//  On compte donc les jours du mois que les Zuordnungen COUVRENT reellement
//  (union : deux affectations qui se chevauchent ne comptent pas double), et
//  la periode est le vrai nombre de jours du mois. Sans mois lisible, rien ne
//  change : le parametre `periodeTage` reste le repli, et l absence de mois
//  rendait deja zero.
// ============================================================

/** Le nombre de jours d un mois `YYYY-MM`, ou `null` si ce n est pas un mois. */
export function monatsTage(monat) {
  const m = /^(\d{4})-(\d{2})$/.exec(String(monat || ""));
  if (!m) return null;
  const mm = +m[2];
  if (mm < 1 || mm > 12) return null;
  return new Date(Date.UTC(+m[1], mm, 0)).getUTCDate();
}

/** Les jours de `monat` couverts par au moins une Zuordnung de ce vehicule. */
export function einsatzTageImMonat(zuordnungen, fahrzeugId, monat, tageImMonat, abTag = 1) {   // MOD-FUHRPARK 3 : `abTag`..`tageImMonat` = la fenêtre observée
  const belegt = new Set();
  for (const z of zuordnungen || []) {
    if (!z || z.fahrzeugId !== fahrzeugId) continue;
    // R33 — le JOUR, pas l'horodatage : `von`/`bis` sont stockes en ISO
    // complet (`toISOString`), et "2026-10-15T00:00:00.000Z" > "2026-10-15"
    // ecartait le premier jour de chaque Zuordnung (meme lecture que `dtag`,
    // logic.js).
    const tagVon = (x) => { const s = String(x || ""); return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : (berlinTag(s) || s.slice(0, 10)); }; const von = tagVon(z.von);   // MOD-FUHRPARK 4 : le jour de Berlin, comme `dtag`
    // Une Zuordnung sans debut ne dit pas quand elle commence : on n invente
    // pas une couverture qu elle n affirme pas.
    if (!von) continue;
    const bis = tagVon(z.bis);
    for (let d = Math.max(1, +abTag || 1); d <= tageImMonat; d++) {
      const iso = `${monat}-${String(d).padStart(2, "0")}`;
      if (von > iso) continue;
      if (bis && bis < iso) continue;
      belegt.add(d);
    }
  }
  return belegt.size;
}

/**
 * Les `daten` de chaque vehicule pour un mois `YYYY-MM`.
 *  @returns {Object<string, {periodeTage, einsatzTage, kostenMonat, pannen}>}
 */
export function effizienzDatenJeFahrzeug({ fahrzeuge = [], ereignisse = [], kfzKosten = [],
  zuordnungen = [], monat = "", periodeTage = 30, heute = "" } = {}) {
  const daten = {};
  const tageImMonat = monatsTage(monat);
  // AUD-D10-308 (04.11.2026) : un Ereignis repris au ledger Kfz-Kosten (ereignisId)
  // ne compte pas une seconde fois — même règle que la Statistik (sammler.js, VT10F-G4-002).
  const imLedger = new Set((kfzKosten || []).map((k) => k && k.ereignisId).filter(Boolean));
  // AUD-D10-304 (04.11.2026) — LES JOURS OBSERVÉS, PAS LE MOIS ENTIER. La
  // période va du 1er (ou du jour de création du véhicule, s'il tombe dans le
  // mois) jusqu'à aujourd'hui (`heute`, ISO de Berlin) quand le mois est en
  // cours. Sans `heute`, le mois entier (lecture d'hier).
  const beobachtet = (f) => {
    if (!tageImMonat) return null;
    let von = 1, bis = tageImMonat;
    const heuteMonat = String(heute || "").slice(0, 7);
    if (heuteMonat === monat) bis = Math.min(bis, +String(heute).slice(8, 10) || bis);
    const ab = (f && f.createdAt && (berlinTag(f.createdAt) || String(f.createdAt).slice(0, 10))) || "";   // REV-FUHRPARK 10 (P069-01) : le jour de BERLIN, comme `heute` — créé à 00:33 se lisait « erst 2 Tage »
    if (ab.slice(0, 7) === monat) von = Math.max(von, +ab.slice(8, 10) || 1);
    else if (ab && ab.slice(0, 7) > monat) return { tage: 0, von: 1, bis: 0 };
    return { tage: Math.max(0, bis - von + 1), von, bis, neu: !ab || ab.slice(0, 7) === monat };   // BA-05 / R-03 : `neu` = créé dans CE mois (ou date inconnue, comme avant) ; MOD-FUHRPARK 3 (11.11.2026) : la fenêtre, pas seulement son compte
  };
  for (const f of fahrzeuge || []) {
    const eig = (ereignisse || []).filter((e) => e.fahrzeugId === f.id
      && String(e.datum || "").slice(0, 7) === monat);
    const eigKosten = eig.filter((e) => !imLedger.has(e.id));
    const kfz = (kfzKosten || []).filter((k) => k.fahrzeugId === f.id
      && String(k.datum || "").slice(0, 7) === monat);
    const kostenMonat = eigKosten.reduce((s, e) => s + (+e.kosten || 0), 0)
      + kfz.reduce((s, k) => s + (+k.betrag || 0), 0);
    const pannen = eig.filter((e) => e.typ === "panne").length;
    const b = beobachtet(f); daten[f.id] = tageImMonat
      ? { periodeTage: b.tage, neuImMonat: b.neu,   // MOD-FUHRPARK 3 : numérateur et dénominateur sur les MÊMES jours — affectée le 9, vue le 10, la voiture se lisait « 100 % der Tage » (22 jours à venir sur 10 observés)
        einsatzTage: einsatzTageImMonat(zuordnungen, f.id, monat, b.bis, b.von),
        kostenMonat, pannen }
      // Sans mois lisible on ne sait rien des jours : le repli d avant.
      : { periodeTage, einsatzTage: 0, kostenMonat, pannen };
  }
  return daten;
}

/** Le bloc d affichage d un vehicule : score, mot, raisons, trous. */
export function effizienzAnzeige(fahrzeug, daten, regeln = null, opt = {}) {
  // A4 23.12 : même loi que `unnoetigeFahrzeuge` (R33) — une voiture à l'atelier ne roule pas parce qu'on la répare. La carte
  // disait « Unwirtschaftlich · −25 Punkte · kaum genutzt » de la voiture qu'on remet en état.
  if (fahrzeug && fahrzeug.status === "werkstatt")
    return { fahrzeugId: fahrzeug.id, kennzeichen: fahrzeug.kennzeichen || "", punkte: [{ p: 0, grund: "steht in der Werkstatt" }], summe: 0, stufe: "werkstatt",
      auslastung: null, kmProTag: null, verbrauchEcht: null, kostenProKm: null, sitzQuote: null, wort: "Nicht bewertet", luecken: [], leer: [] };
  const e = fahrzeugEffizienz(fahrzeug, daten, regeln, opt);
  return { ...e, wort: EFFIZIENZ_WORT[e.stufe], luecken: effizienzLuecken(daten), leer: effizienzLeer(daten) };
}
