// ============================================================
//  PROJEKTIERUNG · LES ITINÉRAIRES PAR AIGUILLES (« zulaufende Fahrwege »)
//  (calcul pur)
//
//  Ordre du propriétaire (16.11.2026) : « Les Handschalter ou TD dépendent
//  des Weichen. » De chaque côté du chantier, un train peut atteindre la voie
//  de travail par la voie elle-même ET par chaque voie qui s'y raccorde par
//  une aiguille. Règle : UN point d'enclenchement par itinéraire et par côté
//  (poste avec Handschalter = HFE, ou détecteur = TD, selon le plan), chacun
//  avec SA propre Annäherungsstrecke (vitesse de l'itinéraire, Räumzeit et
//  Sicherheitszuschlag de la feuille).
//
//  L'Annäherungsstrecke n'est PAS recalculée ici : le bloc « Weichenbereich »
//  de sonderfaelle.js (weichenbereich) la demande à regeln.js, une par
//  itinéraire ; ce fichier la reprend et y ajoute la géométrie :
//    · Beginn der AS = limite du chantier ∓ AS, mesuré LE LONG de l'itinéraire ;
//    · aiguille plus proche que l'AS : le reste (AS − distance jusqu'à
//      l'aiguille) se reporte sur la voie d'origine, à partir de l'aiguille ;
//    · aiguille plus loin que l'AS : le point tombe sur la voie de travail,
//      entre l'aiguille et le chantier ; s'il est couvert par le point de la
//      voie elle-même (même tronçon commun, AS au moins égale), il est commun.
//  Les km de la voie d'origine sont comptés comme ceux de la voie de travail
//  (continuité au droit de l'aiguille) : c'est dit en Hinweis, à vérifier.
//
//  Saisie : optionen.handschalter.fahrwege = [{ id, blatt, seite: "links"|"rechts",
//    name, vonNach, vKmh, weicheKm }]  (blatt = indice de la feuille, défaut 0).
// ============================================================
import { weichenbereich } from "./sonderfaelle.js";
import { regelwerk } from "./regelwerk.js";
import { A08_REGELN } from "./systeme.js";

const zahl = (x) => typeof x === "number" && Number.isFinite(x);
const rund3 = (x) => Math.round(x * 1000) / 1000;
const text = (x) => (typeof x === "string" && x.trim() !== "" ? x.trim() : null);
/** Tolérance de km : un mètre. */
const TOL_KM = 0.0015;

/** Les règles que ce fichier applique, avec leur source. */
export const WEICHEN_REGEL = Object.freeze({
  jeFahrweg: Object.freeze({ wert: 1, quelle: "Anordnung des Auftraggebers (16.11.2026): je zulaufendem Fahrweg und Seite eine Einschaltstelle (HFE oder TD); DGUV Regel 101-024, 4.5.7: Annäherungsstrecke je Fahrweg aus dessen Geschwindigkeit" }),
  vereinfachtMax: A08_REGELN.vereinfachtEinschaltstellenMax,
});

/** La saisie, nettoyée : les lignes sans nom ni vitesse tombent. */
export function fahrwegeLesen(eingaben) {
  const roh = eingaben && Array.isArray(eingaben.fahrwege) ? eingaben.fahrwege : [];
  return roh
    .filter((f) => f && typeof f === "object" && (text(f.name) || zahl(f.vKmh)))
    .map((f, i) => ({
      id: text(f.id) || `f${i + 1}`,
      blatt: Number.isInteger(f.blatt) && f.blatt >= 0 ? f.blatt : 0,
      seite: f.seite === "rechts" ? "rechts" : "links",
      name: text(f.name) || `Fahrweg ${i + 1}`,
      vonNach: text(f.vonNach),
      vKmh: zahl(f.vKmh) && f.vKmh > 0 ? f.vKmh : null,
      weicheKm: zahl(f.weicheKm) ? f.weicheKm : null,
    }));
}

/** Le contexte de calcul de sonderfaelle.js, avec la Frist de LA feuille. */
function kontextVon(blatt, werte) {
  const w = { ...(werte || regelwerk().werte) };
  if (zahl(blatt.zuschlagS)) w.sicherheitszuschlagS = blatt.zuschlagS;
  return { werte: w, as: { asVerfahren: w.asVerfahren, stufeKmh: w.stufeKmh } };
}

/**
 * Les points d'enclenchement des itinéraires d'UNE feuille.
 * @param {object} blatt   feuille de planen() (links, rechts, raeumzeitS, zuschlagS)
 * @param {number} index   indice de la feuille
 * @param {Array}  fahrwege  fahrwegeLesen(...)
 * @param {{werte?:object, zuschlagM?:number}} opt  `zuschlagM` : majoration de la feuille (150 m), reportée sur chaque itinéraire
 * @returns {{punkte:Array, hinweise:Array, jeSeite:{links:number, rechts:number}}}
 */
export function fahrwegPunkte(blatt, index, fahrwege, opt = {}) {
  const hinweise = [];
  const punkte = [];
  const jeSeite = { links: 1, rechts: 1 };
  if (!blatt || !blatt.links || !blatt.rechts || !zahl(blatt.links.km) || !zahl(blatt.rechts.km)) return { punkte, hinweise, jeSeite };
  const eigene = (fahrwege || []).filter((f) => f.blatt === index);
  if (!eigene.length) return { punkte, hinweise, jeSeite };
  const kmKlein = Math.min(blatt.links.km, blatt.rechts.km);
  const absteigend = blatt.links.km > blatt.rechts.km;
  const k = kontextVon(blatt, opt.werte);
  // Une AS par itinéraire : sonderfaelle.js (bloc Weichenbereich) → regeln.js.
  const wb = weichenbereich({ raeumzeitS: blatt.raeumzeitS, zweige: eigene.map((f) => ({ name: f.name, vKmh: f.vKmh })) }, k, null);
  const plus = zahl(opt.zuschlagM) ? opt.zuschlagM : 0;

  eigene.forEach((f, i) => {
    const s = blatt[f.seite];
    const klein = f.seite === (absteigend ? "rechts" : "links") || (s.km === kmKlein && blatt.links.km !== blatt.rechts.km);
    const vor = klein ? -1 : 1; // sens « vers l'extérieur » du chantier, en km
    const z = wb.ergebnis.zweige[i];
    const asM = z && zahl(z.annaeherungsstreckeM) ? z.annaeherungsstreckeM + plus : null;
    const basis = { id: `${index}_${f.seite}_${f.id}`, blatt: index, seite: f.seite, fahrweg: f.id, name: f.name, vonNach: f.vonNach, vKmh: f.vKmh, grenzeKm: s.km, weicheKm: f.weicheKm };
    if (f.vKmh == null) hinweise.push({ code: "weichen_geschwindigkeit_fehlt", blatt: index, fahrweg: f.name });
    if (asM == null) { punkte.push({ ...basis, annaeherungsstreckeM: null, beginnKm: null, lage: null, gemeinsam: false }); jeSeite[f.seite] += 1; if (f.vKmh != null) hinweise.push({ code: "weichen_as_nicht_berechenbar", blatt: index, fahrweg: f.name }); return; }
    const beginnKm = rund3(s.km + vor * asM / 1000);
    let weicheKm = f.weicheKm;
    if (weicheKm != null && (weicheKm - s.km) * vor < -TOL_KM) { hinweise.push({ code: "weichen_weiche_km_falsche_seite", blatt: index, fahrweg: f.name, km: weicheKm }); weicheKm = null; }
    if (weicheKm == null) {
      hinweise.push({ code: "weichen_weiche_km_fehlt", blatt: index, fahrweg: f.name });
      punkte.push({ ...basis, annaeherungsstreckeM: asM, vStufeKmh: z.vStufeKmh, beginnKm, lage: "unbekannt", restM: null, gemeinsam: false });
      jeSeite[f.seite] += 1;
      return;
    }
    const bisWeicheM = Math.round(Math.abs(weicheKm - s.km) * 1000);
    if (asM > bisWeicheM) {
      // Au-delà de l'aiguille : le reste se reporte sur la voie d'origine.
      const restM = asM - bisWeicheM;
      hinweise.push({ code: "weichen_km_zulaufgleis_pruefen", blatt: index, fahrweg: f.name, restM });
      punkte.push({ ...basis, annaeherungsstreckeM: asM, vStufeKmh: z.vStufeKmh, beginnKm: rund3(weicheKm + vor * restM / 1000), lage: "zulaufgleis", bisWeicheM, restM, gemeinsam: false });
      jeSeite[f.seite] += 1;
      return;
    }
    // Avant l'aiguille, sur le tronçon commun : le point de la voie elle-même couvre-t-il ?
    const hauptM = s.annaeherungsstreckeM;
    const gemeinsam = zahl(hauptM) && hauptM >= asM && hauptM <= bisWeicheM;
    punkte.push({ ...basis, annaeherungsstreckeM: asM, vStufeKmh: z.vStufeKmh, beginnKm: gemeinsam ? s.beginnKm ?? rund3(s.km + vor * hauptM / 1000) : beginnKm, lage: "arbeitsgleis", bisWeicheM, restM: 0, gemeinsam });
    if (gemeinsam) hinweise.push({ code: "weichen_gemeinsame_einschaltstelle", blatt: index, fahrweg: f.name });
    else jeSeite[f.seite] += 1;
  });
  return { punkte, hinweise, jeSeite };
}

/**
 * LA FONCTION PRINCIPALE (règle 16) : par feuille d'avertissement, les
 * itinéraires et le nombre de points d'enclenchement, avec les contrôles
 * A08 (planification simplifiée : 2 au plus) et du profil (einschaltstellenMax).
 * @param {object} modell
 * @param {object} plan     planen() : blaetter, regelwerk.werte, rechnungen
 * @param {object} eingaben optionen.handschalter
 * @param {{haus?:object, einschaltstellenMax?:number|null}} [opt]
 */
export function weichenPlan(modell, plan, eingaben, opt = {}) {
  void modell;
  const fahrwege = fahrwegeLesen(eingaben);
  const werte = plan && plan.regelwerk && plan.regelwerk.werte ? plan.regelwerk.werte : regelwerk(opt.haus).werte;
  const hinweise = [];
  const blaetter = [];
  const rechnungen = plan && Array.isArray(plan.rechnungen) ? plan.rechnungen : [];
  ((plan && plan.blaetter) || []).forEach((b, i) => {
    if (!b || !["handschalter", "technisch"].includes(b.einschaltArt)) return;
    // La majoration de la feuille (150 m, regeln.js verlaengerung150) vaut pour chaque itinéraire.
    const seitenM = [b.links && b.links.annaeherungsstreckeM, b.rechts && b.rechts.annaeherungsstreckeM];
    const mit = rechnungen.find((r) => r && zahl(r.verlaengerungM) && r.verlaengerungM > 0 && r.as && seitenM.includes(r.as.meter));
    const zuschlagM = mit ? mit.verlaengerungM : 0;
    const r = fahrwegPunkte(b, i, fahrwege, { werte, zuschlagM });
    hinweise.push(...r.hinweise);
    const anzahl = r.jeSeite.links + r.jeSeite.rechts;
    if (!fahrwege.some((f) => f.blatt === i)) hinweise.push({ code: "weichen_nicht_erfasst", blatt: i });
    if (anzahl > WEICHEN_REGEL.vereinfachtMax.wert) hinweise.push({ code: "weichen_vereinfachte_planung_ueberschritten", blatt: i, anzahl, max: WEICHEN_REGEL.vereinfachtMax.wert });
    if (zahl(opt.einschaltstellenMax) && anzahl > opt.einschaltstellenMax) hinweise.push({ code: "weichen_ueber_systemgrenze", blatt: i, anzahl, max: opt.einschaltstellenMax });
    blaetter.push({ blatt: i, einschaltArt: b.einschaltArt, punkte: r.punkte, jeSeite: r.jeSeite, anzahl });
  });
  for (const f of fahrwege) if (!blaetter.some((b) => b.blatt === f.blatt)) hinweise.push({ code: "weichen_blatt_unbekannt", blatt: f.blatt, fahrweg: f.name });
  return { fahrwege, blaetter, anzahl: blaetter.reduce((n, b) => n + b.anzahl, 0), hinweise };
}

/** Le nombre de points d'enclenchement d'une feuille (pour systeme.js). */
export function einschaltstellenVon(blatt, index, eingaben, opt = {}) {
  const r = fahrwegPunkte(blatt, index, fahrwegeLesen(eingaben), opt);
  return { jeSeite: r.jeSeite, punkte: r.punkte.filter((p) => !p.gemeinsam) };
}
