// ============================================================
//  PROJEKTIERUNG · SONDERFÄLLE (ce qu'une entreprise de sécurisation
//  rencontre en plus : BÜP, Weichenbereich, lieu sans Sicherheitsraum)
//
//  Calcul pur. Chaque bloc s'active dans le dossier (optionen.sonder.<id>.aktiv).
//  L'Annäherungsstrecke n'est JAMAIS recalculée ici : regeln.js la donne, avec
//  le procédé de la maison (tableau, palier ou formule). Ce qui n'a pas de
//  source publique chiffrée se saisit ; absent, il sort en Hinweis et le
//  résultat qui en dépend reste vide (null), jamais supposé.
//
//  Forme de optionen.sonder :
//    buep     { aktiv, vKmh, schliesszeitS, gleise, beideRichtungen, sichtweiteM, posten, mittel: [id] }
//    weiche   { aktiv, raeumzeitS, zweige: [{ name, vKmh }] }
//    ohneRaum { aktiv, ort, raeumort, vKmh, raeumzeitRegelS, raeumzeitS, wegM }
//    zwischenGleisen { aktiv, gleisabstandM, vEinsKmh, vZweiKmh }
//    rangier  { aktiv, vKmh, raeumzeitS, ankuendigungDurch, sichtweiteM }
//    stromschiene { aktiv, nennspannungV, abgeschaltet, abdeckungLaengeM, abdeckungElementM }
//    selbstsicherung { aktiv, versicherte, vKmh, raeumzeitS, sichtweiteM, kurzUndGering }
//  Les deux derniers blocs n'ont pas de calcul propre : ils appellent
//  gleisabstandPruefung() et selbstsicherung() de weitereProjektierungen.js.
// ============================================================
import { annaeherungsstrecke, sicherheitsfrist } from "./regeln.js";
import { regelwerk } from "./regelwerk.js";
import { gleisabstandPruefung, regelwerkWeitere, schutzabstand, selbstsicherung } from "./weitereProjektierungen.js";
import { SONDER_TEXT } from "./hinweisTextSonder.js";
import { BUEP_MITTEL, OHNE_RAUM_ORTE, PARAMETER_SONDER, SONDER_BLOECKE } from "./sonderfaelleDaten.js";

const istZahl = (x) => typeof x === "number" && Number.isFinite(x);
const pos = (x) => istZahl(x) && x > 0;
const text = (x) => (typeof x === "string" && x.trim() !== "" ? x.trim() : null);

/** Les réglages effectifs : ceux du plan calculé s'il y en a un, sinon ceux de la maison. */
function kontext(plan, haus) {
  const werte = (plan && plan.regelwerk && plan.regelwerk.werte) || regelwerk(haus).werte;
  return { werte, haus, as: { asVerfahren: werte.asVerfahren, stufeKmh: werte.stufeKmh } };
}

/** La plus grande vitesse de travail que le plan lu porte, ou null. */
export function vAusPlan(modell) {
  const v = ((modell && modell.gleise) || []).map((g) => g && g.vArbeitKmh).filter(pos);
  return v.length ? Math.max(...v) : null;
}

/** Une saisie contre les bornes de son paramètre : hors bornes, elle ne compte pas et se dit. */
function gepruefter(parameter, wert, hinweise) {
  if (!istZahl(wert)) return null;
  const p = PARAMETER_SONDER[parameter];
  if ((p.min != null && wert < p.min) || (p.max != null && wert > p.max)) { hinweise.push({ code: "sonder_wert_ausserhalb", parameter, wert }); return null; }
  return wert;
}

/** L'Annäherungsstrecke du module, ou null avec un Hinweis qui porte l'erreur de regeln.js. */
function strecke(vKmh, fristS, k, hinweise, code, mehr = {}) {
  if (!pos(vKmh) || !pos(fristS)) return null;
  const as = annaeherungsstrecke(vKmh, fristS, k.as);
  if (as.fehler) { hinweise.push({ code, fehler: as.fehler, ...mehr }); return null; }
  return as;
}

/**
 * (a) Bahnübergangsposten : la sécurisation technique du Bü est hors service,
 * des postes ferment le Bü. Le temps entre l'annonce et le Bü fermé et dégagé
 * se saisit (Anordnung) ; la distance d'annonce en sort avec la vitesse.
 * Une approche par voie et par sens est à surveiller ou à faire annoncer.
 */
export function buepPlanung(e = {}, k = kontext()) {
  const hinweise = [{ code: "buep_anordnung_massgebend" }];
  const vKmh = pos(e.vKmh) ? e.vKmh : null;
  if (vKmh == null) hinweise.push({ code: "buep_geschwindigkeit_fehlt" });
  const schliesszeitS = gepruefter("buepSchliesszeitS", e.schliesszeitS, hinweise);
  if (schliesszeitS == null) hinweise.push({ code: "buep_schliesszeit_fehlt" });
  const gleise = Number.isInteger(e.gleise) && e.gleise >= 1 ? e.gleise : null;
  if (gleise == null) hinweise.push({ code: "buep_gleise_fehlen" });
  // Sens non dit : on compte les deux (côté sûr) et on le dit.
  const richtungenJeGleis = e.beideRichtungen === false ? 1 : 2;
  if (e.beideRichtungen == null) hinweise.push({ code: "buep_richtungen_offen" });
  const as = strecke(vKmh, schliesszeitS, k, hinweise, "buep_strecke_nicht_berechenbar");
  const sichtweiteM = pos(e.sichtweiteM) ? e.sichtweiteM : null;
  let sichtReicht = null;
  if (as) {
    if (sichtweiteM == null) hinweise.push({ code: "buep_sichtweite_fehlt" });
    else { sichtReicht = sichtweiteM >= as.meter; if (!sichtReicht) hinweise.push({ code: "buep_sicht_reicht_nicht", fehltM: as.meter - sichtweiteM }); }
  }
  const posten = gepruefter("buepPosten", e.posten, hinweise);
  if (posten == null) hinweise.push({ code: "buep_posten_fehlen" });
  const gewaehlt = Array.isArray(e.mittel) ? e.mittel : [];
  const mittel = BUEP_MITTEL.filter((m) => gewaehlt.includes(m.id));
  if (!mittel.length) hinweise.push({ code: "buep_mittel_fehlen" });
  return {
    ergebnis: {
      vKmh, schliesszeitS, ankuendigungsstreckeM: as ? as.meter : null, verfahren: as ? as.verfahren : null, vStufeKmh: as ? as.vStufeKmh : null,
      gleise, richtungenJeGleis, annaeherungen: gleise == null ? null : gleise * richtungenJeGleis,
      sichtweiteM, sichtReicht, posten, mittel: mittel.map((m) => m.artikel),
    },
    hinweise,
  };
}

/**
 * (b) Weichenbereich : la voie de travail s'atteint par plusieurs itinéraires.
 * Une Annäherungsstrecke par branche ; la vitesse déterminante est la plus
 * grande des itinéraires possibles. Les vitesses par branche se saisissent.
 */
export function weichenbereich(e = {}, k = kontext(), modell = null) {
  const hinweise = [{ code: "weiche_fahrwege_pruefen" }];
  const w = k.werte;
  const raeumzeitS = istZahl(e.raeumzeitS) && e.raeumzeitS >= 0 ? e.raeumzeitS : istZahl(w.raeumzeitAglS) ? w.raeumzeitAglS : null;
  if (raeumzeitS == null) hinweise.push({ code: "weiche_raeumzeit_fehlt" });
  const fristS = raeumzeitS == null ? null : sicherheitsfrist(raeumzeitS, w.sicherheitszuschlagS);
  const roh = (Array.isArray(e.zweige) ? e.zweige : []).filter((z) => z && (text(z.name) || istZahl(z.vKmh)));
  if (roh.length < 2) hinweise.push({ code: "weiche_zweige_fehlen" });
  const zweige = roh.map((z, i) => {
    const name = text(z.name) || `Fahrweg ${i + 1}`;
    const vKmh = pos(z.vKmh) ? z.vKmh : null;
    if (vKmh == null) hinweise.push({ code: "weiche_geschwindigkeit_fehlt", zweig: name });
    const as = strecke(vKmh, fristS, k, hinweise, "weiche_strecke_nicht_berechenbar", { zweig: name });
    return { name, vKmh, annaeherungsstreckeM: as ? as.meter : null, vStufeKmh: as ? as.vStufeKmh : null, massgebend: false };
  });
  const mitV = zweige.filter((z) => z.vKmh != null);
  const massgebendVKmh = mitV.length ? Math.max(...mitV.map((z) => z.vKmh)) : null;
  const mitM = zweige.filter((z) => z.annaeherungsstreckeM != null);
  const massgebendM = mitM.length ? Math.max(...mitM.map((z) => z.annaeherungsstreckeM)) : null;
  for (const z of zweige) z.massgebend = z.vKmh != null && z.vKmh === massgebendVKmh;
  const vPlanKmh = vAusPlan(modell);
  if (vPlanKmh != null && massgebendVKmh != null && massgebendVKmh > vPlanKmh) hinweise.push({ code: "weiche_v_ueber_plan", vPlanKmh, vKmh: massgebendVKmh });
  return { ergebnis: { raeumzeitS, zuschlagS: w.sicherheitszuschlagS, fristS, zweige, massgebendVKmh, massgebendM, vPlanKmh }, hinweise };
}

/**
 * (c) Lieu sans Sicherheitsraum latéral (pont, quai, mur) : on dégage vers un
 * lieu nommé, la Räumzeit s'allonge (saisie, 4.5.5 [R]). L'effet se montre :
 * Frist et Annäherungsstrecke avec la Räumzeit ordinaire, puis avec l'allongée.
 */
export function ohneSicherheitsraum(e = {}, k = kontext(), modell = null) {
  const hinweise = [];
  const w = k.werte;
  const ort = Object.hasOwn(OHNE_RAUM_ORTE, e.ort) ? e.ort : null;
  if (ort == null) hinweise.push({ code: "ohne_raum_ort_fehlt" });
  const raeumort = text(e.raeumort);
  if (raeumort == null) hinweise.push({ code: "ohne_raum_raeumort_fehlt" });
  const vPlan = vAusPlan(modell);
  const vKmh = pos(e.vKmh) ? e.vKmh : vPlan;
  const vHerkunft = pos(e.vKmh) ? "eingabe" : vPlan != null ? "plan" : null;
  if (vKmh == null) hinweise.push({ code: "ohne_raum_geschwindigkeit_fehlt" });
  const raeumzeitRegelS = istZahl(e.raeumzeitRegelS) && e.raeumzeitRegelS >= 0 ? e.raeumzeitRegelS : istZahl(w.raeumzeitAglS) ? w.raeumzeitAglS : null;
  if (raeumzeitRegelS == null) hinweise.push({ code: "ohne_raum_regel_raeumzeit_fehlt" });
  const raeumzeitS = gepruefter("ohneRaumRaeumzeitS", e.raeumzeitS, hinweise);
  if (raeumzeitS == null) hinweise.push({ code: "ohne_raum_raeumzeit_fehlt" });
  const zuschlagS = w.sicherheitszuschlagS;
  const fristRegelS = raeumzeitRegelS == null ? null : sicherheitsfrist(raeumzeitRegelS, zuschlagS);
  const fristS = raeumzeitS == null ? null : sicherheitsfrist(raeumzeitS, zuschlagS);
  const regel = strecke(vKmh, fristRegelS, k, hinweise, "ohne_raum_strecke_nicht_berechenbar", { fall: "regel" });
  const neu = strecke(vKmh, fristS, k, hinweise, "ohne_raum_strecke_nicht_berechenbar", { fall: "verlaengert" });
  if (raeumzeitS != null) {
    if (raeumzeitS > w.raeumzeitMaxAtwsS) hinweise.push({ code: "ohne_raum_raeumzeit_ueber_atws", maxS: w.raeumzeitMaxAtwsS });
    else if (raeumzeitS > w.raeumzeitMaxSipoS) hinweise.push({ code: "ohne_raum_raeumzeit_ueber_sipo", maxS: w.raeumzeitMaxSipoS });
    if (raeumzeitRegelS != null && raeumzeitS < raeumzeitRegelS) hinweise.push({ code: "ohne_raum_raeumzeit_kuerzer" });
  }
  return {
    ergebnis: {
      ort, raeumort, wegM: pos(e.wegM) ? e.wegM : null, vKmh, vHerkunft, zuschlagS,
      raeumzeitRegelS, fristRegelS, annaeherungsstreckeRegelM: regel ? regel.meter : null,
      raeumzeitS, fristS, annaeherungsstreckeM: neu ? neu.meter : null,
      mehrM: regel && neu ? neu.meter - regel.meter : null,
    },
    hinweise,
  };
}

/**
 * (d) Entre deux voies : l'entraxe moins les deux Gefahrenbereiche (Anhang 1
 * [R], selon les vitesses) contre la largeur exigée pour s'y tenir. Le calcul
 * est gleisabstandPruefung() ; ce bloc le rend saisissable dans le dossier.
 */
export function zwischenGleisen(e = {}, k = kontext()) {
  const hinweise = [];
  const erforderlichM = regelwerkWeitere(k.haus).werte.sicherheitsraumZwischenGleisenM;
  const leer = { gleisabstandM: pos(e.gleisabstandM) ? e.gleisabstandM : null, vEinsKmh: pos(e.vEinsKmh) ? e.vEinsKmh : null, vZweiKmh: pos(e.vZweiKmh) ? e.vZweiKmh : null, bEinsM: null, bZweiM: null, zwischenraumM: null, erforderlichM, aufenthalt: null };
  if (leer.gleisabstandM == null) hinweise.push({ code: "zwischen_gleisabstand_fehlt" });
  if (leer.vEinsKmh == null || leer.vZweiKmh == null) hinweise.push({ code: "zwischen_geschwindigkeit_fehlt" });
  if (hinweise.length) return { ergebnis: leer, hinweise };
  const p = gleisabstandPruefung(leer.gleisabstandM, leer.vEinsKmh, leer.vZweiKmh, { haus: k.haus });
  if (p.fehler) return { ergebnis: leer, hinweise: [{ code: "zwischen_nicht_berechenbar", fehler: p.fehler }] };
  if (!p.aufenthaltZwischenGleisen) hinweise.push({ code: "zwischen_kein_aufenthalt", zwischenraumM: p.zwischenraumM, erforderlichM });
  return { ergebnis: { ...leer, bEinsM: p.bEinsM, bZweiM: p.bZweiM, zwischenraumM: p.zwischenraumM, aufenthalt: p.aufenthaltZwischenGleisen }, hinweise };
}

/**
 * (g) Kleinstarbeitsstelle : jusqu'à trois Versicherte dont l'un sécurise
 * (5.6 [R]). Les conditions d'admission sortent en liste (remplie, non
 * remplie, ouverte) ; le calcul est selbstsicherung() de weitereProjektierungen.js.
 * Travaux « courts et de faible ampleur » : cela ne se calcule pas, cela se dit.
 */
export function kleinstarbeitsstelle(e = {}, k = kontext(), modell = null) {
  const hinweise = [];
  const vPlan = vAusPlan(modell);
  const vKmh = pos(e.vKmh) ? e.vKmh : vPlan;
  const kurz = e.kurzUndGering === true ? true : e.kurzUndGering === false ? false : null;
  if (kurz == null) hinweise.push({ code: "selbst_umfang_offen" });
  else if (!kurz) hinweise.push({ code: "selbst_umfang_nicht_gering" });
  const r = selbstsicherung({ versicherte: e.versicherte, vKmh, raeumzeitS: e.raeumzeitS, sichtweiteM: e.sichtweiteM }, { haus: k.haus, werte: k.werte });
  const leer = { versicherte: null, vKmh, vHerkunft: pos(e.vKmh) ? "eingabe" : vPlan != null ? "plan" : null, raeumzeitS: null, fristS: null, annaeherungsstreckeM: null, gefahrenbereichM: null, sichtweiteM: pos(e.sichtweiteM) ? e.sichtweiteM : null };
  const bedingung = (id, erfuellt) => ({ id, erfuellt });
  if (r.fehler) {
    const code = `selbst_${r.fehler}`;
    hinweise.push(Object.hasOwn(SONDER_TEXT, code) ? { code } : { code: "selbst_nicht_berechenbar", fehler: r.fehler });
    return { ergebnis: { ...leer, bedingungen: [bedingung("kurz_und_gering", kurz)], zulaessig: kurz === false ? false : null }, hinweise };
  }
  for (const h of r.hinweise) { const code = `selbst_${h}`; hinweise.push(Object.hasOwn(SONDER_TEXT, code) ? { code } : { code: "selbst_pruefung_offen", ursprung: h }); }
  const hat = (c) => r.hinweise.includes(c);
  const bedingungen = [
    bedingung("hoechstens_drei", !hat("kleingruppe_mehr_als_drei")),
    bedingung("raeumzeit", !hat("kleingruppe_raeumzeit_ueber_5")),
    bedingung("geschwindigkeit", !hat("kleingruppe_ueber_200")),
    bedingung("sicht", hat("sichtweite_fehlt") ? null : !hat("sichtweite_reicht_nicht")),
    bedingung("kurz_und_gering", kurz),
  ];
  const zulaessig = bedingungen.some((b) => b.erfuellt === false) ? false : bedingungen.every((b) => b.erfuellt === true) ? true : null;
  return {
    ergebnis: { ...leer, versicherte: r.versicherte, raeumzeitS: r.raeumzeitS, fristS: r.fristS, annaeherungsstreckeM: r.annaeherungsstreckeM, gefahrenbereichM: r.gefahrenbereichM, bedingungen, zulaessig },
    hinweise,
  };
}

/**
 * (f) Rangierbetrieb, Nebengleise : la vitesse des manœuvres et celui qui les
 * annonce se saisissent (règles locales) ; l'Annäherungsstrecke en sort par la
 * formule du module. Sans annonce nommée, la vue doit couvrir la distance.
 */
export function rangierbetrieb(e = {}, k = kontext()) {
  const hinweise = [{ code: "rangier_oertlich_massgebend" }];
  const w = k.werte;
  const vKmh = gepruefter("rangierVKmh", e.vKmh, hinweise);
  if (vKmh == null) hinweise.push({ code: "rangier_geschwindigkeit_fehlt" });
  const raeumzeitS = istZahl(e.raeumzeitS) && e.raeumzeitS >= 0 ? e.raeumzeitS : istZahl(w.raeumzeitAglS) ? w.raeumzeitAglS : null;
  if (raeumzeitS == null) hinweise.push({ code: "rangier_raeumzeit_fehlt" });
  const fristS = raeumzeitS == null ? null : sicherheitsfrist(raeumzeitS, w.sicherheitszuschlagS);
  const as = strecke(vKmh, fristS, k, hinweise, "rangier_strecke_nicht_berechenbar");
  const ankuendigungDurch = text(e.ankuendigungDurch);
  const sichtweiteM = pos(e.sichtweiteM) ? e.sichtweiteM : null;
  let sichtReicht = null;
  if (as && sichtweiteM != null) sichtReicht = sichtweiteM >= as.meter;
  if (ankuendigungDurch == null) {
    hinweise.push({ code: "rangier_ankuendigung_fehlt" });
    if (as && sichtweiteM == null) hinweise.push({ code: "rangier_sichtweite_fehlt" });
  }
  if (sichtReicht === false) hinweise.push({ code: ankuendigungDurch == null ? "rangier_sicht_reicht_nicht" : "rangier_sicht_kurz_ankuendigung_noetig", fehltM: as.meter - sichtweiteM });
  return { ergebnis: { vKmh, raeumzeitS, zuschlagS: w.sicherheitszuschlagS, fristS, annaeherungsstreckeM: as ? as.meter : null, ankuendigungDurch, sichtweiteM, sichtReicht }, hinweise };
}

/**
 * (e) Stromschiene : hors tension ou non (saisi), Schutzabstand selon la
 * tension saisie (schutzabstand() de weitereProjektierungen.js, 3.3.27 [R]),
 * nombre de couvertures = longueur à couvrir / longueur d'un élément, les
 * deux saisies. Rien n'est supposé sur le réseau.
 */
export function stromschiene(e = {}) {
  const hinweise = [{ code: "strom_betreiber_massgebend" }];
  const nennspannungV = gepruefter("stromschieneNennspannungV", e.nennspannungV, hinweise);
  if (nennspannungV == null) hinweise.push({ code: "strom_spannung_fehlt" });
  const sa = nennspannungV == null ? null : schutzabstand(nennspannungV / 1000);
  const schutzabstandM = sa && !sa.fehler ? sa.abstandM : null;
  const abgeschaltet = e.abgeschaltet === true ? true : e.abgeschaltet === false ? false : null;
  const laengeM = pos(e.abdeckungLaengeM) ? e.abdeckungLaengeM : null;
  const elementM = gepruefter("stromschieneAbdeckungElementM", e.abdeckungElementM, hinweise);
  if (abgeschaltet == null) hinweise.push({ code: "strom_abschaltung_offen" });
  else if (!abgeschaltet) { hinweise.push({ code: "strom_unter_spannung" }); if (laengeM == null) hinweise.push({ code: "strom_abdeckung_fehlt" }); }
  if (laengeM != null && elementM == null) hinweise.push({ code: "strom_element_fehlt" });
  const abdeckungen = laengeM != null && elementM != null ? Math.ceil(laengeM / elementM - 1e-9) : null;
  return { ergebnis: { nennspannungV, schutzabstandM, abgeschaltet, abdeckungLaengeM: laengeM, abdeckungElementM: elementM, abdeckungen }, hinweise };
}

const RECHNER = { buep: buepPlanung, weiche: weichenbereich, ohneRaum: ohneSicherheitsraum, zwischenGleisen, rangier: rangierbetrieb, stromschiene, selbstsicherung: kleinstarbeitsstelle };

/**
 * Tous les blocs actifs du dossier, chacun avec son résultat, ses Hinweise et
 * ses sources. `hinweise` les rassemble, chacun marqué de son bloc.
 * @returns {{bloecke: Array<{id:string, titel:string, ergebnis:object, hinweise:object[], quellen:string[]}>, hinweise: object[]}}
 */
export function sonderAuswerten(modell, plan, sonder, { haus } = {}) {
  const s = sonder && typeof sonder === "object" ? sonder : {};
  const k = kontext(plan, haus);
  const bloecke = [];
  for (const b of SONDER_BLOECKE) {
    const e = s[b.id];
    if (!e || typeof e !== "object" || e.aktiv !== true) continue;
    const r = RECHNER[b.id](e, k, modell || null);
    bloecke.push({ id: b.id, titel: b.titel, ergebnis: r.ergebnis, hinweise: r.hinweise, quellen: b.quellen });
  }
  return { bloecke, hinweise: bloecke.flatMap((b) => b.hinweise.map((h) => ({ ...h, block: b.id }))) };
}

/**
 * Ce que les blocs actifs demandent en personnes et en moyens : le BÜP (un
 * poste par poste saisi, une pièce de chaque moyen coché par poste) et la
 * Stromschiene (les couvertures comptées).
 * @returns {Array<{artikel:string, menge:number, einheit:string}>}
 */
export function sonderMaterial(modell, plan, sonder, { haus } = {}) {
  const bloecke = sonderAuswerten(modell, plan, sonder, { haus }).bloecke;
  const buep = bloecke.find((b) => b.id === "buep");
  const strom = bloecke.find((b) => b.id === "stromschiene");
  const liste = [];
  if (buep && buep.ergebnis.posten != null) {
    const n = buep.ergebnis.posten;
    liste.push({ artikel: "Bahnübergangsposten", menge: n, einheit: "Person" }, ...buep.ergebnis.mittel.map((artikel) => ({ artikel, menge: n, einheit: "Stück" })));
  }
  if (strom && strom.ergebnis.abdeckungen != null) liste.push({ artikel: "Stromschienenabdeckung", menge: strom.ergebnis.abdeckungen, einheit: "Stück" });
  return liste;
}
