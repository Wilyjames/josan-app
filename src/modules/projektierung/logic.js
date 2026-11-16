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
import { STANDARD, blaetter, spalte31, warngeberAnzahl } from "./regeln.js";
import { pruefen } from "./pruefungen.js";
import { gleisStatus } from "./schema.js";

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
    bemerkung = "kontinuierlich wandernde Arbeitsstelle\nwandernd der Arbeit, HFE werden dem Arbeitsfortschritt angepasst, ständige Kommunikation mit dem Sakra vor Ort.";
    laengeM = wandernd.laengeM;
    rot = "Punktuelle Warnung im Arbeitsbereich"
      + (fest && fest.laengeM != null && laengeM != null
        ? `\nArbeitsstelle wandernd ${m(laengeM)} m, Länge der festen Arbeitsstelle: ${m(fest.laengeM)} m`
        : laengeM != null ? ` ${m(laengeM)} m` : "");
  } else if (punktuell) {
    bemerkung = `punktuelle Arbeitsstelle (${punktuell.punkte.length} Arbeitsorte)\nHFE werden dem jeweiligen Arbeitsort angepasst, ständige Kommunikation mit dem Sakra vor Ort.`;
    laengeM = punktuell.laengeM;
    rot = `Punktuelle Warnung im Arbeitsbereich${laengeM != null ? ` ${m(laengeM)} m` : ""}`;
  } else if (fest) {
    bemerkung = "feste Arbeitsstelle";
    laengeM = fest.laengeM;
    rot = laengeM != null ? `Länge der festen Arbeitsstelle: ${m(laengeM)} m` : null;
  }
  return { art: wandernd ? "wandernd" : punktuell ? "punktuell" : fest ? "fest" : null, laengeM, bemerkung, rot, wandernd: Boolean(wandernd || punktuell) };
}

/**
 * @param {object} modell     rendu par siplaModell()
 * @param {object} optionen   planKmAbsteigend, abstandWarngeberM, eigenerName…
 */
export function planen(modell, optionen = {}) {
  const hinweise = [...(modell.hinweise || []), ...pruefen(modell, optionen)];
  const schluessel = (g) => `${g.art}${g.nr}`;

  const tabelle31 = modell.gleise.map((g) => ({ gleis: schluessel(g), name: g.name, ...spalte31(g, optionen) }));
  for (const s of tabelle31) if (s.fehler) hinweise.push({ code: s.fehler, gleis: s.gleis });

  const noetig = modell.gleise.some((g) => g.massnahme === 5);
  const absperrposten = modell.gleise.some((g) => g.massnahme === 8);
  const erstes = modell.abschnitte1[0] || {};
  const ort = arbeitsstelle(modell.abschnitte1);

  const abschnitt3 = {
    nebenDemGleis: modell.abschnitte1.some((a) => a.nebenDemGleis),
    "3.1": "siehe Tabelle nach Punkt 3.8",
    "3.2": modell.gleise.some((g) => g.unter && g.unter.warngeberAufMaschinen) ? null : "entfällt",
    "3.4": (modell.texte && modell.texte["2.10"]) || null,
    "3.5": noetig ? "Siehe Projektierung" : "",
    "3.6": "entfällt",
    "3.7": absperrposten ? "Asp mit direktem Zugriff auf die Versicherten" : "",
    "3.8": (modell.texte && modell.texte["2.11"]) || null,
    anlagen: noetig ? "Projektierung ATWS" : "",
    anlage9: noetig,
    signalZeile: SIGNAL_ZEILE[modell.kopf.ausgabe] || null,
  };

  let liste = [];
  if (noetig) {
    const r = blaetter(modell.gleise.map((g) => ({ ...g, name: g.name || schluessel(g) })), optionen);
    if (r.fehler) hinweise.push({ code: r.fehler, gleis: r.gleis });
    else {
      for (const h of r.hinweise) hinweise.push({ code: h });
      const abstand = optionen.abstandWarngeberM ?? STANDARD.abstandWarngeberM;
      const wg = ort.laengeM != null ? warngeberAnzahl(ort.laengeM, abstand) : null;
      if (!wg || wg.fehler) hinweise.push({ code: "warngeber_laenge_fehlt" });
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
        auftragsort: erstes.ort === "freie_strecke" ? "Freie Strecke" : erstes.betriebsstelle || null,
        strecke: erstes.strecke || null,
        arbeitsgleisbereich: (agl && agl.name) || erstes.strecke || null,
        vonNach: bornes,
        bemerkung: ort.bemerkung, roteZeile: ort.rot, wanderndeBaustelle: ort.wandernd,
        warngeber: wg && !wg.fehler ? wg : { jeRichtung: STANDARD.warngeberJeRichtung, gesamt: 2, abstandM: abstand, abdeckungM: 2 * abstand },
        zentrale: STANDARD.zentrale, einschaltung: STANDARD.einschaltung,
        warnsignal: STANDARD.warnsignal, warnsignalpegelDbA: STANDARD.warnsignalpegelDbA,
        stoerschallpegel: "siehe 1. Seite",
        besonderheiten: "Projektierung umfasst die Gesamtausdehnung der Baustelle, die Position der Einschaltstellen müssen unter Berücksichtigung der Annäherungsstrecke dem Arbeitsabschnitt angepasst werden",
      }));
    }
  }
  return { projektierungNoetig: noetig, tabelle31, abschnitt3, blaetter: liste, arbeitsstelle: ort, hinweise };
}
