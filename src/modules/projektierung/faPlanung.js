// ============================================================
//  PROJEKTIERUNG · LA PLANIFICATION D'UNE FESTE ABSPERRUNG (calcul pur)
//
//  Le plan (logic.js) dit sur quelle longueur la FA se pose. Ici, pour
//  chaque FA du plan et pour le système choisi (faSysteme.js) :
//    · tronçons, passages et extrémités (festeAbsperrung.js : faAbschnitte) ;
//    · champs, montants, Bahnerdungen (faMengen) ;
//    · distance à l'axe de la voie voisine : exigée selon la vitesse
//      (Gefahrenbereich, DGUV Regel 101-024 Anhang 1, moins 0,2 m « mit
//      Reduzierung » jusqu'à 120 km/h, jamais sous 1,90 m) contre la plage
//      de réglage du système (Lastenheft FA 2.2.1.1) ;
//    · vitesse de la voie voisine contre la vitesse de passage du système ;
//    · la liste de matériel `faMaterial` ;
//    · tout ce qui manque sort en Hinweis (hinweisTextFa.js), jamais deviné.
//
//  Entrée gardée au dossier : optionen.fa =
//    { system, betriebsanleitung, werte:{ champ de FA_FELDER: nombre },
//      erdung:true|false, jeGleis:{ [gleis]:{ abstandM, gleisabstandM,
//      mitReduzierung, gbm } }, durchgaenge:[{ gleis, km, breiteM }] }
// ============================================================
import { faAbschnitte, faMengen } from "./festeAbsperrung.js";
import { FA_FELDER, FA_QUELLEN, FA_REGELN, FA_STANDARD_PROFIL, faProfilVon, faWerte } from "./faSysteme.js";
import { regelwerk } from "./regelwerk.js";
import { gefahrenbereich } from "./weitereProjektierungen.js";

const EPS = 1e-9;
const istZahl = (x) => typeof x === "number" && Number.isFinite(x);
const rund2 = (x) => Math.round(x * 100) / 100;
const schluessel = (g) => `${g.art}${g.nr}`;

const PFOSTEN_ARTIKEL = Object.freeze({ magnet: "Pfosten mit Magnethalterung", klemmung: "Pfosten mit Klemmhalterung am Schienenfuß" });

/**
 * La liste de matériel d'UNE FA.
 * @param {{felder:number|null, pfosten:number|null, enden:number, erdungen:number|null}} zeile
 * @param {{holmeJeFeld?:number|null, endstueckeJeEnde?:number|null}} werte  nombres nus
 * @param {{befestigung?:string|null}} [profil]
 * @returns {Array<{code:string, artikel:string, menge:number, einheit:string}>}
 */
export function faMaterial(zeile, werte = {}, profil = null) {
  const liste = [];
  if (!zeile) return liste;
  const zu = (code, artikel, menge, einheit = "Stück") => { if (istZahl(menge) && menge > 0) liste.push({ code, artikel, menge, einheit }); };
  if (istZahl(zeile.felder)) {
    if (istZahl(werte.holmeJeFeld) && werte.holmeJeFeld > 0) zu("holm", "Holm", zeile.felder * werte.holmeJeFeld);
    else zu("feld", "Feld (Holme je Feld laut Betriebsanleitung)", zeile.felder);
  }
  zu("pfosten", PFOSTEN_ARTIKEL[profil && profil.befestigung] || "Pfosten mit Halterung am Schienenfuß", zeile.pfosten);
  if (istZahl(werte.endstueckeJeEnde) && werte.endstueckeJeEnde > 0) zu("endabschluss", "Endabschluss", zeile.enden * werte.endstueckeJeEnde);
  zu("erdung", "Erdungsgarnitur (Bahnerdung)", zeile.erdungen);
  return liste;
}

/** Additionne des listes de matériel, article par article. */
export function faMaterialSumme(listen) {
  const summe = new Map();
  for (const liste of listen || []) for (const m of liste || []) {
    const alt = summe.get(m.code);
    summe.set(m.code, alt ? { ...alt, menge: alt.menge + m.menge } : { ...m });
  }
  return [...summe.values()];
}

/**
 * La distance exigée entre la FA et l'axe de la voie voisine.
 * @returns {{gefahrenbereichM:number, reduzierungM:number, sollM:number} | {fehler:string}}
 */
export function faAbstandSoll(vKmh, mitReduzierung = false) {
  const g = gefahrenbereich(vKmh);
  if (g.fehler) return { fehler: g.fehler };
  const reduzierungM = mitReduzierung === true && vKmh <= FA_REGELN.vArbeitOhneWarnungKmh.wert ? FA_REGELN.reduzierungM.wert : 0;
  const minM = FA_REGELN.abstandGleisachseMinM.auch[0].wert;   // 1,90 m, Vordruck 2.2 Nr. 3
  return { gefahrenbereichM: g.bM, reduzierungM, sollM: rund2(Math.max(minM, g.bM - reduzierungM)) };
}

const zahlen = (werte) => Object.fromEntries(Object.entries(werte).map(([k, x]) => [k, x.wert]));

/** UNE FA du plan, contre le système. */
function zeileVon(fa, gleis, rechnung, w, profil, eingaben) {
  if (fa.fehler) return { gleis: fa.gleis, name: fa.name, fehler: fa.fehler, hinweise: ["faplan_plan_fehler"], material: [] };
  const hinweise = [];
  const z = zahlen(w);
  const je = ((eingaben.jeGleis || {})[fa.gleis]) || {};

  // Tronçons et quantités
  const schnitt = faAbschnitte(fa, (eingaben.durchgaenge || []).filter((d) => d && d.gleis === fa.gleis));
  hinweise.push(...schnitt.hinweise);
  if (schnitt.durchgaenge.some((d) => d.innerhalb)) hinweise.push("faplan_durchgang_sichern");
  const mengen = faMengen(schnitt.abschnitte, { elementLaengeM: z.elementLaengeM, pfostenAbstandM: z.pfostenAbstandM });
  if (z.elementLaengeM == null) hinweise.push("faplan_element_fehlt");
  else {
    if (z.elementLaengeM > FA_REGELN.holmLaengeMaxM.wert + EPS) hinweise.push("faplan_holm_ueber_3_20");
    if (z.pfostenAbstandM == null) hinweise.push("faplan_pfostenabstand_gleich_element");
    if (z.holmeJeFeld == null) hinweise.push("faplan_holme_je_feld_fehlt");
  }

  // Bahnerdung : exigée ou non, c'est une donnée (Holme métalliques, caténaire) ; l'écart vient de la notice.
  let erdungen = null;
  if (eingaben.erdung == null) hinweise.push("faplan_erdung_klaeren");
  else if (eingaben.erdung === true) {
    if (z.erdungAbstandM == null) hinweise.push("faplan_erdung_abstand_fehlt");
    else erdungen = schnitt.abschnitte.reduce((s, x) => s + Math.max(1, Math.ceil(x.laengeM / z.erdungAbstandM - EPS)), 0);
  } else erdungen = 0;

  // Hauteur
  if (z.hoeheUeberSoM != null) {
    if (z.hoeheUeberSoM < FA_REGELN.hoeheMinM.wert - EPS) hinweise.push("faplan_hoehe_unter_0_75");
    if (z.hoeheUeberSoM > FA_REGELN.hoechsterPunktUeberSoM.wert + EPS) hinweise.push("faplan_hoehe_ueber_0_76");
  }

  // Vitesse de la voie voisine et distance à son axe
  const vKmh = gleis && istZahl(gleis.vArbeitKmh) && gleis.vArbeitKmh > 0 ? gleis.vArbeitKmh : null;
  const mitAtws = String((rechnung || {}).verfahren || "") === "feste_absperrung_atws";
  const abstandIstM = istZahl(je.abstandM) ? je.abstandM : null;
  const gleisabstandM = istZahl(je.gleisabstandM) ? je.gleisabstandM : gleis && istZahl(gleis.gleisabstandM) ? gleis.gleisabstandM : null;
  // « mit / ohne Reduzierung » : la saisie du planificateur, sinon ce que le Sicherungsplan a coché (lecture élargie).
  const reduzierungLautPlan = gleis && typeof gleis.faMitReduzierung === "boolean" ? gleis.faMitReduzierung : null;
  const mitReduzierung = typeof je.mitReduzierung === "boolean" ? je.mitReduzierung : reduzierungLautPlan;
  let soll = null;
  let vImSystem = null;
  let abstandEinstellbar = null;
  if (vKmh == null) hinweise.push("faplan_geschwindigkeit_fehlt");
  else {
    if (vKmh > FA_REGELN.vArbeitMitWarnungKmh.wert) hinweise.push("faplan_v_ueber_160");
    if (z.vMaxKmh != null) { vImSystem = vKmh <= z.vMaxKmh; if (!vImSystem) hinweise.push("faplan_v_ueber_system"); }
    const s = faAbstandSoll(vKmh, mitReduzierung === true);
    if (!s.fehler) {
      soll = s;
      if (z.abstandMinM != null && z.abstandMaxM != null) {
        abstandEinstellbar = s.sollM >= z.abstandMinM - EPS && s.sollM <= z.abstandMaxM + EPS;
        // Plus près que le bord du Gefahrenbereich : la combinaison avec ATWS le permet, le système doit alors le régler.
        if (!abstandEinstellbar && !(mitAtws && s.sollM > z.abstandMaxM)) hinweise.push("faplan_abstand_nicht_einstellbar");
      }
    }
  }
  if (abstandIstM == null) hinweise.push("faplan_abstand_fehlt");
  else {
    if ((z.abstandMinM != null && abstandIstM < z.abstandMinM - EPS) || (z.abstandMaxM != null && abstandIstM > z.abstandMaxM + EPS)) hinweise.push("faplan_abstand_ausserhalb_system");
    if (soll && abstandIstM < soll.sollM - EPS && !mitAtws) hinweise.push("faplan_abstand_unter_soll");
  }
  if (gleisabstandM == null) hinweise.push("faplan_gleisabstand_fehlt");
  else if (je.gbm === true && gleisabstandM < FA_REGELN.gleisabstandGbmMinM.wert - EPS) hinweise.push("faplan_gbm_gleisabstand_unter_5");
  const bezug = abstandIstM ?? (soll ? soll.sollM : null);

  const zeile = {
    gleis: fa.gleis, name: fa.name, kmVon: fa.kmVon, kmBis: fa.kmBis,
    laengeM: fa.laengeM, ueberstandM: fa.ueberstandM, gesamtM: fa.gesamtM,
    abgesperrtM: schnitt.abgesperrtM, abschnitte: schnitt.abschnitte, durchgaenge: schnitt.durchgaenge,
    felder: mengen.felder, pfosten: mengen.pfosten, enden: mengen.enden, erdungen,
    vKmh, mitAtws, vImSystem,
    gefahrenbereichM: soll ? soll.gefahrenbereichM : null, reduzierungM: soll ? soll.reduzierungM : null,
    abstandSollM: soll ? soll.sollM : null, abstandIstM, abstandEinstellbar,
    gleisabstandM, abstandBisArbeitsgleisM: gleisabstandM != null && bezug != null ? rund2(gleisabstandM - bezug) : null,
    // Ces champs ne naissent que si le plan lu porte la valeur : sans lecture élargie, la ligne est celle d'avant.
    ...(reduzierungLautPlan != null ? { mitReduzierung: mitReduzierung === true, reduzierungLautPlan } : {}),
    ...(gleis && istZahl(gleis.gleisabstandM) ? { gleisabstandLautPlanM: gleis.gleisabstandM } : {}),
    hinweise: [...new Set(hinweise)],
  };
  zeile.material = faMaterial(zeile, z, profil);
  return zeile;
}

/**
 * La Projektierung des Feste Absperrungen d'un plan.
 * @param {object|null} modell  plan lu (voies : art, nr, vArbeitKmh)
 * @param {object|null} plan  résultat de logic.js (festeAbsperrungen, rechnungen, regelwerk)
 * @param {object} [eingaben]  optionen.fa
 * @param {{haus?:object}} [kontext]
 * @returns {{noetig:boolean, system:string, profil:object, werte:object, zeilen:Array, material:Array,
 *   grenzen:Array<{feld:string, name:string, wert:number|null, einheit:string, herkunft:string|null, dokument:string|null, stand:string|null, stelle:string|null, url:string|null, vermerk:string|null}>,
 *   hinweise:Array<{code:string, gleis?:string}>}}
 */
export function faPlanung(modell, plan, eingaben, { haus } = {}) {
  const e = eingaben && typeof eingaben === "object" ? eingaben : {};
  const hinweise = [];
  let profil = faProfilVon(e.system);
  if (!profil) { hinweise.push({ code: "faplan_system_unbekannt" }); profil = faProfilVon(FA_STANDARD_PROFIL); }
  const rw = (plan && plan.regelwerk && plan.regelwerk.werte) || regelwerk(haus || {}).werte;
  const w = faWerte(profil, e.werte, { elementLaengeM: rw.faElementLaengeM, pfostenAbstandM: rw.faPfostenAbstandM });

  const gleise = (modell && modell.gleise) || [];
  const rechnungen = (plan && plan.rechnungen) || [];
  const zeilen = ((plan && plan.festeAbsperrungen) || []).map((fa) => zeileVon(fa,
    gleise.find((g) => schluessel(g) === fa.gleis) || null, rechnungen.find((r) => r.gleis === fa.gleis) || null, w, profil, e));
  for (const z of zeilen) for (const code of z.hinweise) hinweise.push({ code, gleis: z.gleis });

  const noetig = zeilen.length > 0;
  if (noetig) {
    if (profil.dbFreigabe !== true) hinweise.push({ code: "faplan_freigabe_pruefen" });
    const ausAnleitung = Object.values(w).some((x) => x.herkunft === "betriebsanleitung");
    if (ausAnleitung && !String(e.betriebsanleitung || "").trim()) hinweise.push({ code: "faplan_betriebsanleitung_nennen" });
  }

  const grenzen = Object.entries(w).map(([feld, x]) => {
    const q = x.quelle ? FA_QUELLEN[x.quelle] : null;
    const eigene = x.herkunft === "betriebsanleitung" ? String(e.betriebsanleitung || "").trim() || null : null;
    return {
      feld, name: FA_FELDER[feld].name, wert: x.wert, einheit: x.einheit, herkunft: x.herkunft,
      dokument: eigene || (q ? q.dokument : null), stand: q ? q.stand : null, stelle: x.stelle, url: q ? q.url : null, vermerk: x.vermerk,
    };
  });

  return {
    noetig, system: profil.id,
    profil: { id: profil.id, hersteller: profil.hersteller, baureihe: profil.baureihe, befestigung: profil.befestigung, dbFreigabe: profil.dbFreigabe },
    werte: w, zeilen, material: faMaterialSumme(zeilen.map((z) => z.material)), grenzen, hinweise,
  };
}
