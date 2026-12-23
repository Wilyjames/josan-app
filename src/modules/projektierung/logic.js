// ============================================================
//  PROJEKTIERUNG · DU SIPLA LU À LA PROJEKTIERUNG (calcul pur)
//
//  Source : docs/KONZEPT-PROJEKTIERUNG-2026-11-16.md, sections 3 à 5.
//  Entrée : l'objet de siplaModell(). Sortie : la décision, le tableau 3.1,
//  les textes de l'Abschnitt 3, la ou les feuilles, et les contrôles.
//
//  Trois réponses du propriétaire (16.11.2026) sont appliquées ici :
//    · la vitesse vient TOUJOURS du plan (2.9), elle varie d'un plan à l'autre ;
//    · le Sicherheitszuschlag reste à 25 s ;
//    · le nombre de Warngeber se calcule : un tous les 30 m, ou tous les 27 m.
// ============================================================
import { EINSCHALTUNG_WORT, STANDARD, blaetter, gleisRechnung, spalte31, warngeberAnzahl, warngeberNachAnnaeherung } from "./regeln.js";
import { regelwerk } from "./regelwerk.js";
import { festeAbsperrung } from "./festeAbsperrung.js";
import { pruefen } from "./pruefungen.js";
import { gleisStatus, schemaGleise } from "./schema.js";
import * as W from "./blattWortlaut.js";
import { STANDARD_PROFIL, kettenAusschaltung, profilVon, systemPlanung } from "./systeme.js";
import { weitereVon } from "./weitereProjektierungen.js";
import { einschaltstellenVon } from "./weichen.js";
import { zentraleKmFuer } from "./zentraleKm.js";
import { raeumzeitLesen } from "./leseWerte.js";

const SIGNAL_ZEILE = { "2.0": "Ro 5", 2023: "Wa 2" };

/** Les deux bornes de « Von und Nach », lues dans le libellé de 1.3. */
export function vonNach(text) {
  const t = String(text || "");
  let m = t.match(/\bv\.\s*(\S+)\s+n\.\s*(\S+)/);
  if (m) return [m[1], m[2]];
  m = t.match(/\bvon\s+(.+?)\s+nach\s+(.+?)(?:\s+und\b|\s*\(|$)/);
  if (m) return [m[1].trim(), m[2].trim()];
  m = t.match(/\bvon\s+(.+?)\s+bis\s+(.+?)(?:,|\s*\(|$)/);
  if (m) return [m[1].trim(), m[2].trim()];
  m = t.match(/zwischen den Signalen\s+(\S+)\s+und\s+(\S+)/);
  if (m) return [m[1], m[2]];
  // « Richtungsgleis NU-NHH » : deux abréviations de Betriebsstellen.
  m = t.match(/\bRichtungsgleis\s+([A-ZÄÖÜ]{2,6})\s*-\s*([A-ZÄÖÜ]{2,6})\b/);
  if (m) return [m[1], m[2]];
  // « Niederbrechen-Bad Camberg (inkl. …) » : deux noms de lieux en tête, sans chiffre.
  const ORT = "[A-ZÄÖÜ][a-zäöüß]+(?:\\s[A-ZÄÖÜ][a-zäöüß]+)*";
  m = t.match(new RegExp(`^\\s*(${ORT})\\s*-\\s*(${ORT})\\s*(?:\\(|,|$)`));
  if (m) return [m[1], m[2]];
  return null;
}

/**
 * Chaque nom de « Von und Nach » va du côté de SON kilomètre : le premier nom est
 * écrit au km « von » de 1.3, le second au km « bis ». Sans km lus, l'ordre lu reste.
 */
function vonNachDerSeiten(bornes, abschnitt, blatt) {
  if (!bornes) return bornes;
  const von = abschnitt && abschnitt.kmVon;
  const bis = abschnitt && abschnitt.kmBis;
  const links = blatt && blatt.links && blatt.links.km;
  if (typeof von !== "number" || typeof bis !== "number" || von === bis || typeof links !== "number") return bornes;
  return Math.abs(links - von) <= Math.abs(links - bis) ? bornes : [bornes[1], bornes[0]];
}

/** Ce que les Abschnitt 1 disent du chantier, ramené à une phrase par champ. */
export function arbeitsstelle(abschnitte1) {
  const fest = abschnitte1.find((a) => a.art === "fest");
  const wandernd = abschnitte1.find((a) => a.art === "wandernd");
  const punktuell = abschnitte1.find((a) => a.art === "punktuell");
  const m = (x) => (x == null ? null : String(x).replace(".", ","));
  let bemerkung = null;
  let rot = null;
  let laengeM = null;
  if (wandernd) {
    bemerkung = W.BEMERKUNG_WANDERND;
    laengeM = wandernd.laengeM;
    rot = W.ROT_PUNKTUELLE_WARNUNG
      + (fest && fest.laengeM != null && laengeM != null
        ? `\n${W.rotWanderndUndFest(m(laengeM), m(fest.laengeM))}`
        : laengeM != null ? ` ${m(laengeM)} m` : "");
  } else if (punktuell) {
    bemerkung = W.bemerkungPunktuell(punktuell.punkte.length);
    laengeM = punktuell.laengeM;
    rot = `${W.ROT_PUNKTUELLE_WARNUNG}${laengeM != null ? ` ${m(laengeM)} m` : ""}`;
  } else if (fest) {
    bemerkung = W.BEMERKUNG_FEST;
    laengeM = fest.laengeM;
    rot = laengeM != null ? W.rotFest(m(laengeM)) : null;
  }
  return { art: wandernd ? "wandernd" : punktuell ? "punktuell" : fest ? "fest" : null, laengeM, bemerkung, rot, wandernd: Boolean(wandernd || punktuell) };
}

/** Ce que le plan dit lui-même d'un réglage : la Räumzeit de l'Abschnitt 1
 *  vaut pour les voies de travail averties (la plus longue, s'il y en a
 *  plusieurs). */
export function erkannteWerte(modell) {
  // Une Räumzeit écrite mais illisible : la plus longue n'est pas connue, elle ne se remplace pas par l'autre.
  if ((modell.abschnitte1 || []).some((a) => a.raeumzeitS == null && raeumzeitLesen(a.raeumzeitText).unlesbar)) return {};
  const zeiten = (modell.abschnitte1 || []).map((a) => a.raeumzeitS).filter((x) => typeof x === "number");
  return zeiten.length ? { raeumzeitAglS: Math.max(...zeiten) } : {};
}

const istZahl = (x) => typeof x === "number" && Number.isFinite(x);
const BLATT_TRENNER = " / ";
/** La clé d'une feuille dans `optionen.blattWerte` : ses voies protégées, dans l'ordre de la feuille. */
export const blattSchluessel = (b) => (b && Array.isArray(b.schutzgleise) ? b.schutzgleise.join(BLATT_TRENNER) : "");
/**
 * Les voies d'une clé de feuille. Un nom de voie réel contient lui-même « / » (« NKN / Bf Kitzingen,
 * Gleis 22G101 ») : couper la clé au séparateur la casserait. On la décompose donc en noms CONNUS.
 * @returns {string[]|null} les noms, dans l'ordre de la clé ; `null` si la clé ne se décompose pas.
 */
export function blattGleise(schluessel, namen) {
  if (typeof schluessel !== "string" || !schluessel) return null;
  const liste = [...new Set(namen)].filter((n) => typeof n === "string" && n).sort((a, b) => b.length - a.length);
  const zerlegen = (rest) => {
    for (const n of liste) {
      if (rest === n) return [n];
      if (rest.startsWith(n + BLATT_TRENNER)) { const r = zerlegen(rest.slice(n.length + BLATT_TRENNER.length)); if (r) return [n, ...r]; }
    }
    return null;
  };
  return zerlegen(schluessel);
}
/** La valeur saisie d'un champ de feuille ({ wert, von, zeit }) ou undefined. */
const eingabe = (bw, feld) => (bw && bw[feld] && bw[feld].wert !== undefined && bw[feld].wert !== null ? bw[feld] : undefined);

/** Räumzeit et Sicherheitszuschlag saisis pour une feuille → sur chacune de ses voies. */
function blattWerteAufGleise(modell, blattWerte) {
  if (!blattWerte || typeof blattWerte !== "object" || !Array.isArray(modell.gleise)) return modell;
  const proGleis = new Map();
  const namen = modell.gleise.map((g) => g.name || `${g.art}${g.nr}`);
  for (const [k, bw] of Object.entries(blattWerte)) {
    for (const name of blattGleise(k, namen) || []) {
      const r = eingabe(bw, "raeumzeitS");
      const z = eingabe(bw, "zuschlagS");
      if (r || z) proGleis.set(name, { ...(r ? { raeumzeitS: r.wert } : {}), ...(z ? { zuschlagS: z.wert } : {}) });
    }
  }
  if (!proGleis.size) return modell;
  return { ...modell, gleise: modell.gleise.map((g) => ({ ...g, ...(proGleis.get(g.name || `${g.art}${g.nr}`) || {}) })) };
}

/** L'écart des Warngeber d'une feuille : la saisie de la feuille, sinon le réglage. */
function abstandVon(b, abstand, blattWerte) {
  const e = eingabe((blattWerte && blattWerte[blattSchluessel(b)]) || null, "abstandM");
  return e ? e.wert : abstand;
}

/** Les Warngeber sont-ils posés sur les machines ? La case de la mesure, ou le texte de la BzS (2.14) /
 *  du Sicherungsunternehmen (3.2) : « Warngeber … an den Gleisbaumaschinen », « Anbringung an der Stopfmaschine ». */
export function warngeberAufMaschinen(modell) {
  if ((modell.gleise || []).some((g) => g.unter && g.unter.warngeberAufMaschinen)) return true;
  const texte = [modell.texte && modell.texte["2.14"], modell.abschnitt3 && modell.abschnitt3["3.2"]].filter((t) => typeof t === "string");
  return texte.some((t) => /Warn(signal)?geber[^.]*\b(an|auf)\s+(den|der|dem)\s+[\wäöüÄÖÜß-]*maschine/i.test(t) || /Anbringung\s+(an|auf)\s+(den|der|dem)\s+[\wäöüÄÖÜß-]*maschine/i.test(t));
}

/** Le nombre de Warngeber d'une feuille selon le comptage réglé (avant les saisies par sens). */
function warngeberDesBlatts(b, zaehlung, abstand, laengeM, wg, ort = {}, aufMaschinen = false) {
  const as = { links: b.links.annaeherungsstreckeM, rechts: b.rechts.annaeherungsstreckeM };
  const nachAs = warngeberNachAnnaeherung(Math.max(as.links, as.rechts), abstand, laengeM, as);
  if (zaehlung === "annaeherung") return nachAs;
  // « punktuell » (défaut, les feuilles signées) : chantier mobile ou ponctuel sans Warngeber sur machine
  // → la Warnung est ponctuelle, 1 par sens ; sinon la longueur avertie ÷ Abstand.
  const einJeRichtung = zaehlung === "punktuell" && !aufMaschinen && (ort.art === "wandernd" || ort.art === "punktuell" || laengeM == null);
  const r = einJeRichtung ? null : laengeM != null ? warngeberAnzahl(laengeM, abstand, zaehlung === "punktuell" ? "haus" : zaehlung) : wg;
  const basis = r && !r.fehler ? r : { jeRichtung: STANDARD.warngeberJeRichtung, gesamt: 2, abstandM: abstand, abdeckungM: 2 * abstand };
  return {
    ...basis, richtung: { links: basis.jeRichtung, rechts: basis.jeRichtung },
    ...(zaehlung === "punktuell" ? { zaehlung: "punktuell", grund: einJeRichtung ? "punktuelle_warnung" : aufMaschinen ? "auf_maschinen" : "laenge", laengeM: laengeM ?? null, nachAnnaeherung: nachAs.fehler ? null : nachAs.gesamt, annaeherungsstreckeM: Math.max(as.links, as.rechts) } : {}),
  };
}

/** Champs d'une feuille saisis à la main (dossier.js, BLATT_FELDER) → ce qui passe devant le calcul. */
function blattMitEingaben(blatt, blattWerte, hinweise) {
  const bw = (blattWerte && blattWerte[blattSchluessel(blatt)]) || null;
  if (!bw) return blatt;
  const eingaben = {};
  for (const feld of Object.keys(bw)) if (eingabe(bw, feld)) eingaben[feld] = bw[feld];
  if (!Object.keys(eingaben).length) return blatt;
  const neu = { ...blatt, eingaben };
  const gleis = blattSchluessel(blatt);
  for (const [feld, e] of Object.entries(eingaben)) hinweise.push({ code: "blatt_wert_eingegeben", gleis, feld, wert: e.wert, von: e.von ? e.von.name : null, zeit: e.zeit || null });
  // (L'écart saisi est déjà entré dans le compte : abstandVon.)
  const links = eingaben.warngeberLinks;
  const rechts = eingaben.warngeberRechts;
  if (neu.warngeber && (links || rechts)) {
    const r = neu.warngeber.richtung || { links: neu.warngeber.jeRichtung, rechts: neu.warngeber.jeRichtung };
    const richtung = { links: links ? links.wert : r.links, rechts: rechts ? rechts.wert : r.rechts };
    const gesamt = richtung.links + richtung.rechts;
    neu.warngeber = {
      ...neu.warngeber, gesamt, jeRichtung: Math.max(richtung.links, richtung.rechts), richtung, abdeckungM: gesamt * neu.warngeber.abstandM,
      berechnet: neu.warngeber.gesamt, berechnetRichtung: r, zaehlung: "eingegeben",
    };
  }
  // Ce que le système donnait avant la saisie : l'écran le montre à côté de la valeur saisie.
  neu.systemWerte = { vonLinks: (blatt.vonNach && blatt.vonNach[0]) || null, nachRechts: (blatt.vonNach && blatt.vonNach[1]) || null, zentraleOrt: blatt.zentrale ?? null, wandernd: Boolean(blatt.wanderndeBaustelle), besonderheiten: blatt.besonderheiten ?? null };
  if (eingaben.zentraleOrt && blatt.blattArt === "warnsystem") neu.zentrale = String(eingaben.zentraleOrt.wert);
  if (eingaben.vonLinks || eingaben.nachRechts) {
    const vn = blatt.vonNach || ["", ""];
    neu.vonNach = [eingaben.vonLinks ? String(eingaben.vonLinks.wert) : vn[0], eingaben.nachRechts ? String(eingaben.nachRechts.wert) : vn[1]];
  }
  if (eingaben.wandernd) neu.wanderndeBaustelle = eingaben.wandernd.wert === true;
  if (eingaben.besonderheiten) neu.besonderheiten = String(eingaben.besonderheiten.wert);
  return neu;
}

/** Le nombre vient de la feuille (AS ou saisie) : la longueur avertie reste une mesure de la liste. */
function mitWarnlaenge(liste, laengeM) {
  if (!liste || !liste.warngeber || liste.warngeber.laengeM != null || !istZahl(laengeM)) return liste;
  return { ...liste, warngeber: { ...liste.warngeber, laengeM } };
}

/** Les profils de système que la maison a complétés avec ses notices (hausProfil()). */
const systemProfile = (haus) => (haus && haus.systemProfile && typeof haus.systemProfile === "object" ? haus.systemProfile : {});

/**
 * @param {object} modell     rendu par siplaModell()
 * @param {object} optionen   le dossier : planKmAbsteigend, einschaltungWahl,
 *                            eigenerName, et tout paramètre de regelwerk.js ;
 *                            `haus` = les réglages de la maison (même forme)
 */
/**
 * Le calcul d'un dossier SANS Projektierung de la Feste Absperrung (propriétaire, 17.11.2026 : « Il ne doit pas
 * avoir de Projektierung en ce qui concerne les FA. Seulement le Abschnitt 1, c'est tout. »).
 * Ce qui part : les longueurs, éléments et poteaux (`festeAbsperrungen`, `weitere.festeAbsperrungen`) et les
 * alertes que ce calcul avait levées. Ce qui reste : ce que le Sicherungsplan dit lui-même (tabelle31, le
 * procédé de chaque voie) et `faGleise`, les voies à Feste Absperrung — l'Abschnitt 1 (faAbschnitt1.js) en part.
 * Un calcul déjà passé par ici, ou sans Feste Absperrung, est rendu tel quel.
 * @param {object} plan  rendu par planen()
 */
export function ohneFaProjektierung(plan) {
  if (!plan || typeof plan !== "object" || Array.isArray(plan.faGleise)) return plan;
  const fa = Array.isArray(plan.festeAbsperrungen) ? plan.festeAbsperrungen : [];
  const reich = plan.weitere && Array.isArray(plan.weitere.festeAbsperrungen) ? plan.weitere.festeAbsperrungen : [];
  if (!fa.length && !reich.length) return plan;
  const eigene = new Set();
  for (const f of fa) for (const code of [f.fehler, ...(f.hinweise || [])]) if (code) eigene.add(`${f.gleis}|${code}`);
  const bleibt = (h) => !h || (h.typ !== "feste_absperrung" && !eigene.has(`${h.gleis}|${h.code}`));
  const gleise = new Map();
  for (const f of [...fa, ...reich]) if (f && f.gleis && !gleise.has(f.gleis)) gleise.set(f.gleis, { gleis: f.gleis, name: f.name || f.gleis });
  return {
    ...plan, festeAbsperrungen: [], faGleise: [...gleise.values()], hinweise: (plan.hinweise || []).filter(bleibt),
    ...(plan.weitere ? { weitere: { ...plan.weitere, festeAbsperrungen: [], hinweise: (plan.weitere.hinweise || []).filter(bleibt) } } : {}),
  };
}

export function planen(modellGelesen, optionen = {}) {
  // Trois étages, du plus général au plus précis : la maison, ce que le plan
  // dit lui-même, puis ce que le planificateur a réglé sur ce dossier.
  const { haus, ...dossier } = optionen;
  // Les saisies par feuille (dossier.js, blattWerte) : Räumzeit et Sicherheitszuschlag
  // de la feuille passent devant la règle pour chacune de ses voies.
  const modell = blattWerteAufGleise(modellGelesen, dossier.blattWerte);
  const rw = regelwerk(haus, erkannteWerte(modell), {
    sicherheitszuschlagS: dossier.zuschlagS, raeumzeitNglS: dossier.raeumzeitS, ...dossier,
  });
  const opt = { ...dossier, werte: rw.werte };
  const hinweise = [...(modell.hinweise || []), ...pruefen(modell, opt)];
  for (const v of rw.verstoesse) hinweise.push({ code: v.code, name: v.parameter });
  const schluessel = (g) => `${g.art}${g.nr}`;

  const rechnungen = modell.gleise.map((g) => ({ gleis: schluessel(g), ...gleisRechnung(g, opt) }));
  const tabelle31 = modell.gleise.map((g) => ({ gleis: schluessel(g), name: g.name, ...spalte31(g, opt) }));
  for (const s of tabelle31) if (s.fehler) hinweise.push({ code: s.fehler, gleis: s.gleis });
  for (const r of rechnungen) for (const code of r.hinweise || []) hinweise.push({ code, gleis: r.gleis });

  const noetig = rechnungen.some((r) => r.projektierung);
  const absperrposten = rechnungen.some((r) => r.verfahren === "absperrposten");
  const erstes = modell.abschnitte1[0] || {};
  const ort = arbeitsstelle(modell.abschnitte1);

  const festeAbsperrungen = modell.gleise
    .filter((g, i) => String(rechnungen[i].verfahren || "").startsWith("feste_absperrung"))
    .map((g) => ({ gleis: schluessel(g), name: g.name || schluessel(g), ...festeAbsperrung(g, opt) }));
  for (const f of festeAbsperrungen) {
    if (f.fehler) hinweise.push({ code: f.fehler, gleis: f.gleis });
    for (const code of f.hinweise || []) hinweise.push({ code, gleis: f.gleis });
  }

  const abschnitt3 = {
    nebenDemGleis: modell.abschnitte1.some((a) => a.nebenDemGleis),
    "3.1": W.A3_SIEHE_TABELLE,
    "3.2": modell.gleise.some((g) => g.unter && g.unter.warngeberAufMaschinen) ? null : W.A3_ENTFAELLT,
    "3.4": (modell.texte && modell.texte["2.10"]) || null,
    "3.5": noetig ? W.A3_SIEHE_PROJEKTIERUNG : "",
    "3.6": W.A3_ENTFAELLT,   // posé plus bas, quand on sait si une feuille d'avertissement sort (2.12)
    "3.7": absperrposten ? W.A3_ABSPERRPOSTEN : "",
    "3.8": (modell.texte && modell.texte["2.11"]) || null,
    anlagen: noetig ? W.A3_ANLAGE : "",
    anlage9: noetig,
    signalZeile: SIGNAL_ZEILE[modell.kopf.ausgabe] || null,
  };

  let liste = [];
  if (noetig) {
    const r = blaetter(modell.gleise.map((g) => ({ ...g, name: g.name || schluessel(g) })), opt);
    if (r.fehler) hinweise.push({ code: r.fehler, gleis: r.gleis });
    else {
      for (const h of r.hinweise) hinweise.push({ code: h });
      // Sur machine : l'écart de la machine (27 m), sauf si le dossier a réglé l'écart lui-même.
      const aufMaschinen = warngeberAufMaschinen(modell);
      const abstand = aufMaschinen && dossier.abstandWarngeberM == null ? rw.werte.abstandWarngeberMaschineM : rw.werte.abstandWarngeberM;
      const zaehlung = rw.werte.warngeberZaehlung;
      const wg = ort.laengeM != null ? warngeberAnzahl(ort.laengeM, abstand, zaehlung === "annaeherung" || zaehlung === "punktuell" ? "haus" : zaehlung) : null;
      const mitSystem = r.blaetter.some((b) => b.blattArt === "warnsystem");
      // Règle du propriétaire (défaut) : le nombre vient de l'Annäherungsstrecke, la longueur
      // du chantier n'y entre pas — ni « longueur manquante » ni « calculé d'après la longueur ».
      if (!mitSystem || zaehlung === "annaeherung" || zaehlung === "punktuell") { /* rien à dire ici : voir warngeber_andere_zaehlungen / warngeber_wie_blaetter */ } else if (!wg || wg.fehler) hinweise.push({ code: "warngeber_laenge_fehlt" });
      // Dès que le calcul sort de l'usage de la maison (1 + 1), le dire :
      // quatre feuilles signées gardent 1 + 1 pour 200 m de chantier mobile.
      else if (wg.jeRichtung > STANDARD.warngeberJeRichtung) hinweise.push({ code: "warngeber_berechnet", laengeM: ort.laengeM, abstandM: abstand, gesamt: wg.gesamt });
      // La feuille montre toujours l'autre chiffre (règle de pose ↔ règle de la maison).
      if (mitSystem && wg && !wg.fehler && zaehlung === "aufstellregel" && wg.nachHausregel !== wg.gesamt) hinweise.push({ code: "warngeber_hausregel_anders", aufstellregel: wg.gesamt, hausregel: wg.nachHausregel });
      const agl = modell.gleise.find((g) => g.art === "agl");
      const bornes = vonNach(erstes.gleis) || vonNach(erstes.strecke);
      const gleisbild = modell.gleise.map((g, i) => ({ gleis: schluessel(g), name: g.name || schluessel(g), art: g.art, status: gleisStatus(tabelle31[i]), einschaltung: rechnungen[i].einschaltung || null, verfahren: rechnungen[i].verfahren || null }));
      liste = r.blaetter.map((b) => blattMitEingaben({
        ...b,
        gleisbild,
        sicherungsplanNr: modell.kopf.nummer,
        gueltigVom: modell.kopf.inKraft, gueltigBis: modell.kopf.ausserKraft,
        auftragsort: erstes.ort === "freie_strecke" ? W.AUFTRAGSORT_FREIE_STRECKE : erstes.betriebsstelle || null,
        strecke: erstes.strecke || null,
        arbeitsgleisbereich: (agl && agl.name) || erstes.strecke || null,
        vonNach: vonNachDerSeiten(bornes, erstes, b),
        bemerkung: ort.bemerkung, roteZeile: ort.rot, wanderndeBaustelle: ort.wandernd,
        // Un plan de postes n'a ni centrale ni Warngeber : ces cases restent vides.
        // Règle du propriétaire (défaut) : ⌈Annäherungsstrecke ÷ Abstand⌉, sur la plus longue des deux.
        warngeber: b.blattArt !== "warnsystem" ? null : warngeberDesBlatts(b, zaehlung, abstandVon(b, abstand, dossier.blattWerte), ort.laengeM, wg, ort, aufMaschinen),
        zentrale: b.blattArt === "warnsystem" ? STANDARD.zentrale : null,
        einschaltung: EINSCHALTUNG_WORT[b.einschaltArt] || null,
        warnsignal: STANDARD.warnsignal, warnsignalpegelDbA: rw.werte.warnsignalpegelDbA,
        stoerschallpegel: W.STOERSCHALL_SIEHE_SEITE_1,
        besonderheiten: W.BESONDERHEITEN,
      }, dossier.blattWerte, hinweise));
      // Un seul Hinweis informatif par plan : les deux autres comptages, pour comparer.
      const gezaehlt = liste.filter((b) => b.warngeber && b.warngeber.zaehlung === "annaeherung");
      if (zaehlung === "annaeherung" && gezaehlt.length) {
        const summe = (f) => (gezaehlt.every((b) => istZahl(b.warngeber[f])) ? gezaehlt.reduce((a, b) => a + b.warngeber[f], 0) : null);
        hinweise.push({ code: "warngeber_andere_zaehlungen", gesamt: summe("gesamt"), hausregel: summe("nachHausregel"), aufstellregel: summe("nachAufstellregel") });
      }

      // Comptage des feuilles signées (défaut) : dire le nombre posé, pourquoi, et ce que donnerait la règle « AS ÷ Abstand ».
      const wieBlaetter = liste.filter((b) => b.warngeber && b.warngeber.zaehlung === "punktuell");
      if (zaehlung === "punktuell" && wieBlaetter.length) {
        const summe = (f) => (wieBlaetter.every((b) => istZahl(b.warngeber[f])) ? wieBlaetter.reduce((a, b) => a + b.warngeber[f], 0) : null);
        hinweise.push({ code: "warngeber_wie_blaetter", gesamt: summe("gesamt"), nachAnnaeherung: summe("nachAnnaeherung"), grund: wieBlaetter[0].warngeber.grund, abstandM: wieBlaetter[0].warngeber.abstandM });
      }

      // Le système posé (fabricant, gamme) : sa liste de matériel et ses limites.
      // Sans choix : le profil sans marque, qui ne contrôle aucune limite.
      const profil = profilVon(systemProfile(haus)[dossier.systemProfil] || dossier.systemProfil || STANDARD_PROFIL);
      const laerm = modell.abschnitte1.flatMap((a) => (a.maschinen || []).map((x) => x.dbA)).filter((x) => typeof x === "number");
      let ohneGrenzen = false;
      liste = liste.map((b, blattIndex) => {
        if (b.blattArt !== "warnsystem") return b;
        const vKmh = Math.max(...modell.gleise.filter((g) => b.schutzgleise.includes(g.name || schluessel(g))).map((g) => g.vArbeitKmh).filter((x) => typeof x === "number"), 0);
        // Le km de la Zentrale (zentraleKm.js) et les itinéraires par aiguilles (weichen.js) se posent sur la feuille :
        // la feuille, le Streckenband, l'Aufstellplan et l'Einweisung lisent les mêmes.
        const zentrale = zentraleKmFuer(dossier, blattIndex);
        if (zentrale.widerspruch) hinweise.push({ code: "zentrale_km_widerspruch", gleis: b.schutzgleise.join(" / "), km: zentrale.km, dossierKm: zentrale.dossierKm });
        const fahrwegPunkte = einschaltstellenVon(b, blattIndex, dossier.handschalter, { werte: rw.werte }).punkte;
        const s = systemPlanung(b, profil || dossier.systemProfil, {
          // Compté sur l'AS ou saisi : la liste de matériel reprend le nombre de la feuille.
          warnlaengeM: wg && !wg.fehler && !["annaeherung", "eingegeben"].includes((b.warngeber || {}).zaehlung) && (b.warngeber || {}).grund !== "punktuelle_warnung" ? ort.laengeM : undefined, abstandM: abstandVon(b, abstand, dossier.blattWerte), vKmh: vKmh || undefined,
          stoerschallDbA: laerm.length ? Math.max(...laerm) : undefined, pegelDbA: rw.werte.warnsignalpegelDbA,
          detektor: dossier.systemDetektor, zentraleKm: zentrale.km, ausschaltstellen: dossier.ausschaltstellen,
          katastermaschine: dossier.katastermaschine === true,
          // Les itinéraires par aiguilles (weichen.js) : leurs points d'enclenchement comptent dans la Stückliste.
          zusatzEinschaltstellen: fahrwegPunkte,
        });
        for (const h of s.hinweise) {
          // Le réglage allumé a déjà ajouté les 150 m : la question ne se pose plus.
          // La règle des 150 m se décide désormais dans regeln.js (verlaengerung150) : la question ne se pose plus.
          if (h.code === "handschalter_agl_150m_pruefen") continue;
          // Sans marque choisie, une seule ligne pour tout le plan, pas une par feuille.
          if (h.code === "system_ohne_grenzen_geprueft") { ohneGrenzen = true; continue; }
          hinweise.push({ ...h, gleis: h.gleis || b.schutzgleise.join(" / ") });
        }
        return { ...b, ...(zentrale.km != null ? { zentraleKm: zentrale.km } : {}), ...(fahrwegPunkte.length ? { fahrwegPunkte } : {}), system: profil ? { id: profil.id, hersteller: profil.hersteller || null, baureihe: profil.baureihe || null } : null, stueckliste: mitWarnlaenge(s.stueckliste, ort.laengeM) };
      });
      if (ohneGrenzen) hinweise.push({ code: "system_ohne_grenzen_geprueft" });
    }
  }

  // 2.12 → 3.6 : l'extinction de chaînes. Rien ne s'éteint (« entfällt ») : 3.6
  // reste « entfällt ». Sinon 3.6 attend le texte du planificateur — le module
  // n'invente aucune phrase — et l'Anlage 3 est due.
  const mitWarnsystem = liste.some((b) => b.blattArt === "warnsystem");
  const ketten = kettenAusschaltung(modell, { mitWarnsystem, kennzeichnung: dossier.kennzeichnung36 });
  abschnitt3["3.6"] = ketten.abschnitt36;
  abschnitt3.anlage3 = ketten.anlage3;
  for (const h of ketten.hinweise) hinweise.push(h);
  const ergebnis = {
    projektierungNoetig: noetig, tabelle31, abschnitt3, blaetter: liste, arbeitsstelle: ort, hinweise,
    festeAbsperrungen, rechnungen, regelwerk: { werte: rw.werte, herkunft: rw.herkunft },
    kettenAusschaltung: { art: ketten.art, text: ketten.text, anlage3: ketten.anlage3 },
  };
  // Tout ce qui se projette en dehors de la feuille d'avertissement : plan de
  // postes, Absperrposten, Feste Absperrung, signaux de voie fermée, caténaire,
  // tunnel, grande vitesse, Gefahrenbereich et Sicherheitsraum.
  const weitere = weitereVon(modell, ergebnis, optionen);
  for (const h of weitere.hinweise) {
    const { gleis, ...rest } = h;
    hinweise.push(gleis ? h : rest);
  }
  ergebnis.weitere = weitere;
  // Le schéma ne trace que cinq voies : la feuille dit quand elle en laisse.
  for (const b of liste) {
    const { weggelassen } = schemaGleise(b);
    if (weggelassen) hinweise.push({ code: "schema_gleisbild_gekuerzt", gleis: b.schutzgleise.join(" / "), gezeichnet: (b.gleisbild || []).length - weggelassen, weggelassen });
  }
  // Une Annäherungsstrecke qui commence avant le km 0 : ce km n'existe pas sur la voie, la feuille l'écrit quand même.
  for (const b of liste) for (const seite of ["links", "rechts"]) {
    const km = b[seite] && b[seite].beginnKm;
    if (typeof km === "number" && km < 0) hinweise.push({ code: "as_beginn_vor_null", gleis: (b.schutzgleise || []).join(" / "), seite, beginnKm: km });
  }
  // Une clé par Hinweis (elle sert à l'acquitter) : le côté entre dans la clé quand il
  // distingue deux alertes de la même feuille, et un doublon exact ne sort qu'une fois.
  // Deux alertes de même clé et de contenu différent (deux Abschnitt 1) restent deux : leur contenu entre dans la clé.
  const jeKlasse = new Map();
  for (const h of hinweise.map((x) => (x.seite && !x.feld ? { ...x, feld: x.seite } : x))) {
    const k = [h.code, h.gleis || h.abschnitt || h.name || h.maschine || (h.km != null ? String(h.km) : ""), typeof h.feld === "string" ? h.feld : ""].join("|");
    const inhalt = JSON.stringify(Object.keys(h).filter((f) => f !== "code" && h[f] !== undefined).sort().map((f) => [f, h[f]]));
    if (!jeKlasse.has(k)) jeKlasse.set(k, new Map());
    if (!jeKlasse.get(k).has(inhalt)) jeKlasse.get(k).set(inhalt, h);
  }
  ergebnis.hinweise = [...jeKlasse.values()].flatMap((m) => (m.size === 1 ? [...m.values()] : [...m].map(([inhalt, h]) => ({ ...h, inhalt }))));
  return ergebnis;
}
