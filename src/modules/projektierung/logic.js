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
import { EINSCHALTUNG_WORT, STANDARD, blaetter, gleisRechnung, spalte31, warngeberAnzahl } from "./regeln.js";
import { regelwerk } from "./regelwerk.js";
import { festeAbsperrung } from "./festeAbsperrung.js";
import { pruefen } from "./pruefungen.js";
import { gleisStatus } from "./schema.js";
import * as W from "./blattWortlaut.js";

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
  return null;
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
  const zeiten = (modell.abschnitte1 || []).map((a) => a.raeumzeitS).filter((x) => typeof x === "number");
  return zeiten.length ? { raeumzeitAglS: Math.max(...zeiten) } : {};
}

/**
 * @param {object} modell     rendu par siplaModell()
 * @param {object} optionen   le dossier : planKmAbsteigend, einschaltungWahl,
 *                            eigenerName, et tout paramètre de regelwerk.js ;
 *                            `haus` = les réglages de la maison (même forme)
 */
export function planen(modell, optionen = {}) {
  // Trois étages, du plus général au plus précis : la maison, ce que le plan
  // dit lui-même, puis ce que le planificateur a réglé sur ce dossier.
  const { haus, ...dossier } = optionen;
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
    "3.6": W.A3_ENTFAELLT,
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
      const abstand = rw.werte.abstandWarngeberM;
      const wg = ort.laengeM != null ? warngeberAnzahl(ort.laengeM, abstand) : null;
      const mitSystem = r.blaetter.some((b) => b.blattArt === "warnsystem");
      if (!mitSystem) { /* des postes seuls : pas de Warngeber à compter */ } else if (!wg || wg.fehler) hinweise.push({ code: "warngeber_laenge_fehlt" });
      // Dès que le calcul sort de l'usage de la maison (1 + 1), le dire :
      // quatre feuilles signées gardent 1 + 1 pour 200 m de chantier mobile.
      else if (wg.jeRichtung > STANDARD.warngeberJeRichtung) hinweise.push({ code: "warngeber_berechnet", laengeM: ort.laengeM, abstandM: abstand, gesamt: wg.gesamt });
      const agl = modell.gleise.find((g) => g.art === "agl");
      const bornes = vonNach(erstes.gleis) || vonNach(erstes.strecke);
      const gleisbild = modell.gleise.map((g, i) => ({ gleis: schluessel(g), name: g.name || schluessel(g), art: g.art, status: gleisStatus(tabelle31[i]) }));
      liste = r.blaetter.map((b) => ({
        ...b,
        gleisbild,
        sicherungsplanNr: modell.kopf.nummer,
        gueltigVom: modell.kopf.inKraft, gueltigBis: modell.kopf.ausserKraft,
        auftragsort: erstes.ort === "freie_strecke" ? W.AUFTRAGSORT_FREIE_STRECKE : erstes.betriebsstelle || null,
        strecke: erstes.strecke || null,
        arbeitsgleisbereich: (agl && agl.name) || erstes.strecke || null,
        vonNach: bornes,
        bemerkung: ort.bemerkung, roteZeile: ort.rot, wanderndeBaustelle: ort.wandernd,
        // Un plan de postes n'a ni centrale ni Warngeber : ces cases restent vides.
        warngeber: b.blattArt !== "warnsystem" ? null
          : wg && !wg.fehler ? wg : { jeRichtung: STANDARD.warngeberJeRichtung, gesamt: 2, abstandM: abstand, abdeckungM: 2 * abstand },
        zentrale: b.blattArt === "warnsystem" ? STANDARD.zentrale : null,
        einschaltung: EINSCHALTUNG_WORT[b.einschaltArt] || null,
        warnsignal: STANDARD.warnsignal, warnsignalpegelDbA: rw.werte.warnsignalpegelDbA,
        stoerschallpegel: W.STOERSCHALL_SIEHE_SEITE_1,
        besonderheiten: W.BESONDERHEITEN,
      }));
    }
  }
  return {
    projektierungNoetig: noetig, tabelle31, abschnitt3, blaetter: liste, arbeitsstelle: ort, hinweise,
    festeAbsperrungen, rechnungen, regelwerk: { werte: rw.werte, herkunft: rw.herkunft },
  };
}
